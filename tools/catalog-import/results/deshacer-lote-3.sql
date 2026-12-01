-- Deshacer la importación del catálogo real.
-- Solo toca filas creadas por el importador y solo si no hay dependencias legítimas.
-- Si alguien tiene una lectura, un ejemplar, una lista o una reseña, la obra NO se borra:
-- se retira del catálogo, y su dueño conserva su registro.

begin;

create temporary table import_works (id uuid primary key) on commit drop;
insert into import_works (id) select unnest(array['1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', 'd4b20140-0b93-5c36-a71a-567bcd1c0474', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9', 'd427e830-57df-547c-9d74-cfa79ba9afd4', '80590e85-52e6-5c03-8463-469619ead3fc', '77e7c32b-b740-562b-b9ed-6274a18d3799', 'd817efb7-2062-50a9-a3b4-83526a41e788', '79e22793-2417-59da-bf48-c54710f879ae', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df']::uuid[]);

create temporary table import_editions (id uuid primary key) on commit drop;
insert into import_editions (id) select unnest(array['4b14b03d-685a-55d8-8f54-12055e908ca3', '4fac335e-aca3-5495-b8a1-f6619dc37d6c', 'df19e768-3253-5055-9684-244a7d27f6a3', 'afed3726-930f-5985-894b-f9af2f65f06b', '823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9', 'f901f1c5-9188-577e-b9bd-8fd6872b233c', '270cc1ce-1ce7-5dcd-a857-3720bf609dfc', '7f511225-45f1-5375-8781-6828587bb0d0', 'e2d079a6-b33c-5676-b54c-cf0994b37bdf', '23bcec35-1d03-503b-ac85-7dc3fbe40cf2']::uuid[]);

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
where p.id = any(array['ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', 'faae1286-2fa7-594a-948e-3f53bc92a62a', '0a863491-1182-5fde-81a4-5ecf581d3f37', '49522cb5-fde1-5ee7-9456-f5e409564ead', '826955df-d14e-5287-8321-9f9f5a3c5213', '375c4f80-b3b8-52d3-9e4f-944f7eecb431', '3d98dbd9-dbe2-5a6f-babc-757dd773ff0e', 'fc245594-505c-5676-9cbf-6ca1cebb0336', '1200eef0-9f04-5e21-8c0b-a0c064be4e24', 'f357996e-835c-592b-85f0-dd25ac5eb0e1']::uuid[])
  and not exists (select 1 from public.editions ed where ed.publication_id = p.id)
  and not exists (select 1 from public.publication_contents pc where pc.publication_id = p.id);

delete from public.series s
where s.id = any(array['0298dda6-e325-56a6-b95b-3f0938b165d7', '1269f0b3-f694-547f-ac2b-5eda5285a43f', '351d0bb0-fb51-5670-89de-610a3d7d7c46', 'ad12d9c3-52b4-5085-99d2-8449cba0a89a', '6009c8f4-5d8f-5016-b9fd-52a983536b23', 'fbe12d6e-d7b2-51b4-b457-a2f2dba096c2', '13bffbf9-38c6-5bf8-8be4-f7938b0cc6ce', '1a9cee26-f2e0-5c47-ad2b-d311572c3cee', '5d158c16-ad02-5492-b1c2-59314f3255b1', 'b9f56ed0-0259-569e-b836-0f11c3197db1']::uuid[])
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
where ex.person_id = any(array['7d91164b-2ad7-5bb5-84aa-13102275167b', '78dab918-68de-5049-8001-991e0610f4ca', '046306c4-ea3d-5abd-8001-410a0b6bdb8e', '4196f054-1686-59ce-afb1-44eae43119f7', 'a2b1696f-2076-5e45-8fa6-f1eed8267055', 'f0af5a86-e437-5db0-9526-036096296de2', '950420a2-655b-54df-ac87-166f42f73e92', 'e1f7ab37-bddb-56ce-b164-9c246157da8f', '71dc3d08-7da1-50fc-bb82-1132a71d8443', '19abdde3-b5f6-5c34-98c1-88ad2172b37b', '0a6b0db7-130f-54e0-afc4-46940d5b7193', '20bd4892-86eb-56fe-9a48-0648dd80e58a', 'f49d5e9d-5a09-53e5-a40e-ced592947d80', 'f1ffa205-2689-5b5d-869b-ad75156deb53', '671bfdf2-6bee-5790-86a8-0337056cc4ed']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = ex.person_id);

delete from public.people p
where p.id = any(array['7d91164b-2ad7-5bb5-84aa-13102275167b', '78dab918-68de-5049-8001-991e0610f4ca', '046306c4-ea3d-5abd-8001-410a0b6bdb8e', '4196f054-1686-59ce-afb1-44eae43119f7', 'a2b1696f-2076-5e45-8fa6-f1eed8267055', 'f0af5a86-e437-5db0-9526-036096296de2', '950420a2-655b-54df-ac87-166f42f73e92', 'e1f7ab37-bddb-56ce-b164-9c246157da8f', '71dc3d08-7da1-50fc-bb82-1132a71d8443', '19abdde3-b5f6-5c34-98c1-88ad2172b37b', '0a6b0db7-130f-54e0-afc4-46940d5b7193', '20bd4892-86eb-56fe-9a48-0648dd80e58a', 'f49d5e9d-5a09-53e5-a40e-ced592947d80', 'f1ffa205-2689-5b5d-869b-ad75156deb53', '671bfdf2-6bee-5790-86a8-0337056cc4ed']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = p.id)
  and not exists (select 1 from public.person_aliases a where a.person_id = p.id);

delete from public.publishers pub
where pub.id = any(array['c83b7e52-010e-5fae-8d1b-dfb75e65432f', '5c2736e9-2834-5e0f-af7a-cfeee87073c9', '88959a9d-9d36-5c06-8acc-a4b0f00726b8', '69e355c8-04a8-5725-a906-370f4004b25d', '195d4f1f-f67f-52aa-b90a-3bded1c8af1a', '10af2176-9607-5016-93e6-a22541adaf4f']::uuid[])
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
