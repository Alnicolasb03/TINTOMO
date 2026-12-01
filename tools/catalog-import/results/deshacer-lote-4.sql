-- Deshacer la importación del catálogo real.
-- Solo toca filas creadas por el importador y solo si no hay dependencias legítimas.
-- Si alguien tiene una lectura, un ejemplar, una lista o una reseña, la obra NO se borra:
-- se retira del catálogo, y su dueño conserva su registro.

begin;

create temporary table import_works (id uuid primary key) on commit drop;
insert into import_works (id) select unnest(array['3d2c238a-2922-509c-8b84-1f1c4ff3aadb', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d', '4898e18d-a553-5bcb-8c0a-35c13bbd5022', '3e558940-d64b-5ee4-b979-06652b30453a']::uuid[]);

create temporary table import_editions (id uuid primary key) on commit drop;
insert into import_editions (id) select unnest(array['2df16c49-31e3-5483-ba22-483ca62bd17b', '699f8ea9-3656-51b3-8505-6a42a29d24c9', '544b4237-d8ef-5d8d-8ee3-c86eff45f1e7', '87779b2d-ec42-5c52-a150-d4ee2bb9a2ff', '9e6111ee-9362-54a6-8c76-071e871e9d08']::uuid[]);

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
where p.id = any(array['4b775b4d-b038-5105-94e9-5b4547d28f98', 'cbd4860e-d658-548f-b9fe-6b7111e4f3d2', '7ee4a5b2-4ed3-5297-a25e-a175b1c1cab0', '2e9f550b-3732-5b07-a581-691e676e6950', '7f0fc636-9488-5d02-9534-c73dd47502a8']::uuid[])
  and not exists (select 1 from public.editions ed where ed.publication_id = p.id)
  and not exists (select 1 from public.publication_contents pc where pc.publication_id = p.id);

delete from public.series s
where s.id = any(array['d1f22698-f5ac-557c-980a-1493bf9ec8f3', '1998e630-8f46-5c8a-a364-d4dc743cfb0f', '585924f1-a42b-5838-9693-0135b730529c', '58ce9033-8b95-52b9-975f-56f1d248d1cf', '76a1954c-36cc-5341-933b-b114ccce61d3']::uuid[])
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
where ex.person_id = any(array['9da501d3-903c-5b6a-9029-5ab35d447649', 'd89664f3-abe1-51c4-b3b0-e922dbca5e6a', '2742a7cf-0205-57aa-b148-d37b360b1043', '30b6327f-e0c9-5f5d-81bb-0cc1ca16ea16', '121abbc0-1d45-5682-92f2-b5e55be56d2f', '9b361b41-528e-5d6b-a122-ab057d8ef5af', '142ee32c-0e01-583b-b796-70b4a911c7e7']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = ex.person_id);

delete from public.people p
where p.id = any(array['9da501d3-903c-5b6a-9029-5ab35d447649', 'd89664f3-abe1-51c4-b3b0-e922dbca5e6a', '2742a7cf-0205-57aa-b148-d37b360b1043', '30b6327f-e0c9-5f5d-81bb-0cc1ca16ea16', '121abbc0-1d45-5682-92f2-b5e55be56d2f', '9b361b41-528e-5d6b-a122-ab057d8ef5af', '142ee32c-0e01-583b-b796-70b4a911c7e7']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = p.id)
  and not exists (select 1 from public.person_aliases a where a.person_id = p.id);

delete from public.publishers pub
where pub.id = any(array['45f391d1-3416-5a79-8373-30659a2a29e7', '69e355c8-04a8-5725-a906-370f4004b25d', '3ec695a2-7b49-5484-af5a-f89245b9bdb3', '151ae394-9e06-5a13-bf45-66adb990aab7']::uuid[])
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
