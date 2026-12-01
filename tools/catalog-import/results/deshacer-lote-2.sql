-- Deshacer la importación del catálogo real.
-- Solo toca filas creadas por el importador y solo si no hay dependencias legítimas.
-- Si alguien tiene una lectura, un ejemplar, una lista o una reseña, la obra NO se borra:
-- se retira del catálogo, y su dueño conserva su registro.

begin;

create temporary table import_works (id uuid primary key) on commit drop;
insert into import_works (id) select unnest(array['ca51555a-fe27-5a99-89f2-e340acca94d4', '440de1d4-822c-5577-9501-1e1716995abf', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88', '5c663c96-8798-55d2-8cb0-227ed53157cf', '54a37981-1448-53c1-aab4-1f8a509fad68', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2', '9c72c0c5-c6a0-5a3c-8901-954192296599', '1a643b3d-36ab-56bf-b974-6d504525a6e4', '9d4cf996-3010-51d7-9fe8-28402f646c31']::uuid[]);

create temporary table import_editions (id uuid primary key) on commit drop;
insert into import_editions (id) select unnest(array['afe44bb4-bbf1-57fb-a615-54a907369a9b', 'af569253-2236-51bd-a3e1-3f1e503711fe', 'df6debc4-2a8c-5ceb-adda-d5f5e7bce89e', 'ae28a93e-9786-5999-8032-53f8bbad677a', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b', 'beafcab5-3153-5ef0-804e-2e7074dc9e9f', 'a84232cf-625d-53f8-9196-f1a888b26bd0', '8a26df0d-4f5e-5d80-8621-b47c87203a38', 'a9594005-f227-55ba-8296-4c82a51f17b8', 'e5882c31-d043-5181-a329-404d3ab114f0']::uuid[]);

-- 1. Obras con dependencias de personas: se retiran, no se borran.
create temporary table keep_works (id uuid primary key) on commit drop;
insert into keep_works (id)
select w.id from import_works w
where exists (select 1 from public.reading_logs r where r.work_id = w.id)
   or exists (select 1 from public.favorite_works f where f.work_id = w.id)
   or exists (select 1 from public.reviews rv where rv.work_id = w.id)
   or exists (select 1 from public.wishlist_entries e where e.work_id = w.id)
   or exists (
        select 1 from public.publication_contents pc
        join public.editions ed on ed.publication_id = pc.publication_id
        join public.copies c on c.edition_id = ed.id
        where pc.work_id = w.id)
   or exists (select 1 from public.list_items li where li.work_id = w.id);

update public.works set catalog_state = 'withdrawn'
where id in (select id from keep_works) and catalog_state <> 'withdrawn';

-- 2. El resto se borra en orden, de lo dependiente a lo principal.
delete from public.edition_identifiers
where edition_id in (
  select e.id from import_editions e
  join public.editions ed on ed.id = e.id
  join public.publication_contents pc on pc.publication_id = ed.publication_id
  where pc.work_id not in (select id from keep_works));

delete from public.field_provenance
where edition_id in (select id from import_editions)
   or work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.editions ed
where ed.id in (select id from import_editions)
  and not exists (select 1 from public.copies c where c.edition_id = ed.id)
  and exists (
    select 1 from public.publication_contents pc
    where pc.publication_id = ed.publication_id and pc.work_id not in (select id from keep_works));

delete from public.publication_contents pc
where pc.work_id in (select id from import_works where id not in (select id from keep_works))
  and not exists (select 1 from public.editions ed where ed.publication_id = pc.publication_id);

delete from public.publications p
where p.id = any(array['1dda20a6-a0ab-53fb-aa29-1cf84f83ab8c', 'fe670397-0a7b-5c6a-a7cd-ee9c4d04c463', '040c963e-4f45-582a-8eca-fce6bfdb9eb2', '73a91c49-9f33-58f8-ac1f-570cd01fdf3f', '4c052432-c172-55ed-bda7-0e3b8775c01f', '997e1c2b-06e1-526f-ac2d-6db228ac41a7', 'dbe3a0e8-2b66-59bb-a833-a1b4240526b3', '719502cf-e89a-5c63-a97b-d2222f7e4196', '69d49639-e707-54eb-9ff4-663fdd752aeb', '6d29217c-8871-5b0d-a723-6fd82e7ca9bf']::uuid[])
  and not exists (select 1 from public.editions ed where ed.publication_id = p.id)
  and not exists (select 1 from public.publication_contents pc where pc.publication_id = p.id);

delete from public.series s
where s.id = any(array['0bcbbe9c-98ba-5dc5-a07f-fbf4a17f75c6', 'ed859df4-eb5d-5827-b82f-ade93f673269', '24e074e1-c7e3-5565-8389-1988799e8920', 'b6d3b043-6456-563d-be78-272a73a2c934', '6c456a73-f175-56f9-96fb-98d8aa73bed3', 'bebf41d1-c38a-53c4-b8cf-27eb5b2ee221', '96deea51-317c-50c4-8ca8-e566cefb29de', '2922a74f-64e8-5135-9f77-61ee3642ab3c', '8c1394e2-0b68-544a-a62c-d7bacaf2573b', '64b860ad-55a4-51d4-90cf-243553f0033a']::uuid[])
  and not exists (select 1 from public.publications p where p.series_id = s.id);

delete from public.external_ids
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.work_terms
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.credits
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.work_titles
where work_id in (select id from import_works where id not in (select id from keep_works));

delete from public.works
where id in (select id from import_works where id not in (select id from keep_works));

-- 3. Personas y editoriales creadas por el importador, solo si quedan sin usar.
delete from public.external_ids ex
where ex.person_id = any(array['9fa8abe0-7e05-52f8-af73-7e55cb3ccb21', 'f0810f37-89cc-5580-958b-fed197a280b0', '2a638a3c-6dd1-5ce0-bcda-6eb03eb927ce', 'f8cefef7-79ec-56e5-b288-ecf47229eb34', '8966cab4-4418-5ca1-a9ab-29e32e3340f1', 'c70bba05-4645-5ff6-9aad-e7357f69d90f', '50ca9930-0328-5002-bda5-69fff217983c', '5372eae4-0e48-5ace-96c8-d8f7799fb82b', '7bb132fc-52e4-562a-abef-807a352ce3ab', '4b499d7f-6bfc-5557-bd88-f553dc9e44e2', '18641bb2-70bb-5bdb-ab37-def088246522', '57a8b1b2-1eb5-5ee6-8c9d-845867ddd7b7', '65112435-31af-579d-b08b-e60d57ba0b4b']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = ex.person_id);

delete from public.people p
where p.id = any(array['9fa8abe0-7e05-52f8-af73-7e55cb3ccb21', 'f0810f37-89cc-5580-958b-fed197a280b0', '2a638a3c-6dd1-5ce0-bcda-6eb03eb927ce', 'f8cefef7-79ec-56e5-b288-ecf47229eb34', '8966cab4-4418-5ca1-a9ab-29e32e3340f1', 'c70bba05-4645-5ff6-9aad-e7357f69d90f', '50ca9930-0328-5002-bda5-69fff217983c', '5372eae4-0e48-5ace-96c8-d8f7799fb82b', '7bb132fc-52e4-562a-abef-807a352ce3ab', '4b499d7f-6bfc-5557-bd88-f553dc9e44e2', '18641bb2-70bb-5bdb-ab37-def088246522', '57a8b1b2-1eb5-5ee6-8c9d-845867ddd7b7', '65112435-31af-579d-b08b-e60d57ba0b4b']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = p.id)
  and not exists (select 1 from public.person_aliases a where a.person_id = p.id);

delete from public.publishers pub
where pub.id = any(array['45f391d1-3416-5a79-8373-30659a2a29e7', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'dbb74f62-8098-57b3-82b0-1f9868f63bfd', '69e355c8-04a8-5725-a906-370f4004b25d']::uuid[])
  and not exists (select 1 from public.editions e where e.publisher_id = pub.id or e.imprint_id = pub.id)
  and not exists (select 1 from public.series s where s.publisher_id = pub.id)
  and not exists (select 1 from public.work_publishers wp where wp.publisher_id = pub.id);

do $$
declare restantes integer;
begin
  select count(*) into restantes from public.works w
  where w.id in (select id from import_works) and w.catalog_state = 'withdrawn';
  if restantes > 0 then
    raise notice '% obra(s) conservadas y retiradas porque alguien las usa.', restantes;
  end if;
end;
$$;

commit;
