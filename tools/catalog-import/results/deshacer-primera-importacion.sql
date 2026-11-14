-- Deshacer la importación del catálogo real.
-- Solo toca filas creadas por el importador y solo si no hay dependencias legítimas.
-- Si alguien tiene una lectura, un ejemplar, una lista o una reseña, la obra NO se borra:
-- se retira del catálogo, y su dueño conserva su registro.

begin;

create temporary table import_works (id uuid primary key) on commit drop;
insert into import_works (id) select unnest(array['867a7888-09d2-55da-8bc8-fc9b50e3018c', '3168225e-8fba-5e28-9768-177455a2e9bb', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 'b0b393bb-6724-5cc6-b967-646910ca2ae0', '6596f60e-de54-5307-8b4a-5896fc492006', '9ee993c3-e29b-522d-a968-ac65bea5edba', '879e4e75-8941-5c83-9f6c-a5b377468e05', '5b05822b-e584-502b-9806-13e70c96dc11']::uuid[]);

create temporary table import_editions (id uuid primary key) on commit drop;
insert into import_editions (id) select unnest(array['be0f41cf-7f58-5b64-a670-fa196f4724a6', 'd84d7080-e0fb-56d7-bf63-3a2a41b5ddd1', 'e4c78ade-3c46-59c1-b917-22c98d2d6aaa', 'fbf9a0c7-b98d-527f-9e99-f2adddd65918', '1c0741f3-42a8-502f-97a1-ee54162ad301', '5d8c4d76-2e60-5576-a488-21d7fe314482', '714d36e0-dacc-53ea-b49c-8c7a7ad0d404', 'e0ecd871-f3ea-549f-a5bd-af739f8cc06a', 'fe65ebe5-ae8a-501d-99aa-63625989c5a4']::uuid[]);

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
where p.id = any(array['a373ed88-75db-553f-bb3a-274e5862e38a', '21e89393-8ef8-5ae2-9e92-c99038725d03', '641903e0-4480-5e81-8372-96a67f1fa678', '6ec50b3a-ff0b-58ef-b62d-b8e2ab9dbb39', 'bc23d30d-76f0-5950-b785-646e2d2de83c', '30a8507e-3da3-50ab-8ea9-90b16417a3c8', '80dad6ad-811f-5e94-b7a2-a18c5649c014', '5975899e-9c52-59aa-bd29-c555fa3dd01d', '080a7285-65da-5fac-a444-d8a2f0a585bf']::uuid[])
  and not exists (select 1 from public.editions ed where ed.publication_id = p.id)
  and not exists (select 1 from public.publication_contents pc where pc.publication_id = p.id);

delete from public.series s
where s.id = any(array['22694d37-f44d-54a3-b188-ef785bbd1a47', '56a97aaa-3017-5263-8756-2f442f720fbf', '61130261-7286-5c05-8cff-9dbd749188c9', '64450a4c-8a4a-5585-8515-ee5cc2fc2100', 'c7b90ebd-9eec-5fb2-a517-53454062a3a4', 'f1eb6710-baa9-5f45-ba0f-0a8265c65be0', 'b28c2fbc-86ab-5ad9-910c-0c537308bdca', '8396ab7a-fb75-592d-84bf-0edb0b01b8a7', 'b321d0d6-77c3-59f6-b623-294c71730c85']::uuid[])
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
where ex.person_id = any(array['773b64aa-1fd4-515f-8e78-49585a8584e7', 'fe2c2ad6-5284-56cf-b104-50be1eb99b29', '9da501d3-903c-5b6a-9029-5ab35d447649', '259ea3dd-1634-5de1-95db-d96a4b04d92a', '5714970f-3d20-580f-98d6-f7ce5ab31b43', 'b84f7975-5add-50a6-97e4-f6b901eb7b9d', 'b9473084-1c92-5556-9d20-4c719529dc0b', '1eb1a0d6-1f6a-5a86-b54e-d98b4020e934', '2fc0d474-5b4d-5db5-8270-257cd45e8731', 'b5c3ccd2-dbe0-535d-873b-2c355a6c6d0e', '687fe119-4a1f-5826-ab90-171940841293', '8b814b54-8011-5527-8f49-b1cd964d87a7', 'bebb62c4-23f9-55df-86c3-ca2b69846c61']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = ex.person_id);

delete from public.people p
where p.id = any(array['773b64aa-1fd4-515f-8e78-49585a8584e7', 'fe2c2ad6-5284-56cf-b104-50be1eb99b29', '9da501d3-903c-5b6a-9029-5ab35d447649', '259ea3dd-1634-5de1-95db-d96a4b04d92a', '5714970f-3d20-580f-98d6-f7ce5ab31b43', 'b84f7975-5add-50a6-97e4-f6b901eb7b9d', 'b9473084-1c92-5556-9d20-4c719529dc0b', '1eb1a0d6-1f6a-5a86-b54e-d98b4020e934', '2fc0d474-5b4d-5db5-8270-257cd45e8731', 'b5c3ccd2-dbe0-535d-873b-2c355a6c6d0e', '687fe119-4a1f-5826-ab90-171940841293', '8b814b54-8011-5527-8f49-b1cd964d87a7', 'bebb62c4-23f9-55df-86c3-ca2b69846c61']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = p.id)
  and not exists (select 1 from public.person_aliases a where a.person_id = p.id);

delete from public.publishers pub
where pub.id = any(array['4c1ebfab-9ce2-572a-a3de-11a5a3b4a381', '57c670d1-be55-530c-bfa1-9bdf32fe356c', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', '151ae394-9e06-5a13-bf45-66adb990aab7', '69e355c8-04a8-5725-a906-370f4004b25d', 'afca7a22-0f92-5946-ba62-dc1070b8bfd9', 'dd58b8de-402b-598d-bb22-f7258e8be7c5']::uuid[])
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
