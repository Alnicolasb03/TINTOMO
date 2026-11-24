-- Deshacer la importación del catálogo real.
-- Solo toca filas creadas por el importador y solo si no hay dependencias legítimas.
-- Si alguien tiene una lectura, un ejemplar, una lista o una reseña, la obra NO se borra:
-- se retira del catálogo, y su dueño conserva su registro.

begin;

create temporary table import_works (id uuid primary key) on commit drop;
insert into import_works (id) select unnest(array['ca51555a-fe27-5a99-89f2-e340acca94d4', '440de1d4-822c-5577-9501-1e1716995abf', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88', '5c663c96-8798-55d2-8cb0-227ed53157cf', '54a37981-1448-53c1-aab4-1f8a509fad68', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', '867a7888-09d2-55da-8bc8-fc9b50e3018c', 'd4b20140-0b93-5c36-a71a-567bcd1c0474', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', '3168225e-8fba-5e28-9768-177455a2e9bb', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9', '5b05822b-e584-502b-9806-13e70c96dc11', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', 'd427e830-57df-547c-9d74-cfa79ba9afd4', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 'b0b393bb-6724-5cc6-b967-646910ca2ae0', '6596f60e-de54-5307-8b4a-5896fc492006', '9c72c0c5-c6a0-5a3c-8901-954192296599', '1a643b3d-36ab-56bf-b974-6d504525a6e4', '80590e85-52e6-5c03-8463-469619ead3fc', '77e7c32b-b740-562b-b9ed-6274a18d3799', 'd817efb7-2062-50a9-a3b4-83526a41e788', '9d4cf996-3010-51d7-9fe8-28402f646c31', '879e4e75-8941-5c83-9f6c-a5b377468e05', '79e22793-2417-59da-bf48-c54710f879ae', '9ee993c3-e29b-522d-a968-ac65bea5edba', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df']::uuid[]);

create temporary table import_editions (id uuid primary key) on commit drop;
insert into import_editions (id) select unnest(array['afe44bb4-bbf1-57fb-a615-54a907369a9b', 'af569253-2236-51bd-a3e1-3f1e503711fe', 'df6debc4-2a8c-5ceb-adda-d5f5e7bce89e', 'ae28a93e-9786-5999-8032-53f8bbad677a', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b', '4b14b03d-685a-55d8-8f54-12055e908ca3', 'be0f41cf-7f58-5b64-a670-fa196f4724a6', '4fac335e-aca3-5495-b8a1-f6619dc37d6c', 'df19e768-3253-5055-9684-244a7d27f6a3', 'd84d7080-e0fb-56d7-bf63-3a2a41b5ddd1', 'afed3726-930f-5985-894b-f9af2f65f06b', 'fe65ebe5-ae8a-501d-99aa-63625989c5a4', 'beafcab5-3153-5ef0-804e-2e7074dc9e9f', 'a84232cf-625d-53f8-9196-f1a888b26bd0', 'e4c78ade-3c46-59c1-b917-22c98d2d6aaa', '823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9', 'fbf9a0c7-b98d-527f-9e99-f2adddd65918', '1c0741f3-42a8-502f-97a1-ee54162ad301', '5d8c4d76-2e60-5576-a488-21d7fe314482', '8a26df0d-4f5e-5d80-8621-b47c87203a38', 'a9594005-f227-55ba-8296-4c82a51f17b8', 'f901f1c5-9188-577e-b9bd-8fd6872b233c', '270cc1ce-1ce7-5dcd-a857-3720bf609dfc', '7f511225-45f1-5375-8781-6828587bb0d0', 'e5882c31-d043-5181-a329-404d3ab114f0', 'e0ecd871-f3ea-549f-a5bd-af739f8cc06a', 'e2d079a6-b33c-5676-b54c-cf0994b37bdf', '714d36e0-dacc-53ea-b49c-8c7a7ad0d404', '23bcec35-1d03-503b-ac85-7dc3fbe40cf2']::uuid[]);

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
where p.id = any(array['1dda20a6-a0ab-53fb-aa29-1cf84f83ab8c', 'fe670397-0a7b-5c6a-a7cd-ee9c4d04c463', '040c963e-4f45-582a-8eca-fce6bfdb9eb2', '73a91c49-9f33-58f8-ac1f-570cd01fdf3f', '4c052432-c172-55ed-bda7-0e3b8775c01f', 'ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', 'a373ed88-75db-553f-bb3a-274e5862e38a', 'faae1286-2fa7-594a-948e-3f53bc92a62a', '0a863491-1182-5fde-81a4-5ecf581d3f37', '21e89393-8ef8-5ae2-9e92-c99038725d03', '49522cb5-fde1-5ee7-9456-f5e409564ead', '080a7285-65da-5fac-a444-d8a2f0a585bf', '997e1c2b-06e1-526f-ac2d-6db228ac41a7', 'dbe3a0e8-2b66-59bb-a833-a1b4240526b3', '641903e0-4480-5e81-8372-96a67f1fa678', '826955df-d14e-5287-8321-9f9f5a3c5213', '6ec50b3a-ff0b-58ef-b62d-b8e2ab9dbb39', 'bc23d30d-76f0-5950-b785-646e2d2de83c', '30a8507e-3da3-50ab-8ea9-90b16417a3c8', '719502cf-e89a-5c63-a97b-d2222f7e4196', '69d49639-e707-54eb-9ff4-663fdd752aeb', '375c4f80-b3b8-52d3-9e4f-944f7eecb431', '3d98dbd9-dbe2-5a6f-babc-757dd773ff0e', 'fc245594-505c-5676-9cbf-6ca1cebb0336', '6d29217c-8871-5b0d-a723-6fd82e7ca9bf', '5975899e-9c52-59aa-bd29-c555fa3dd01d', '1200eef0-9f04-5e21-8c0b-a0c064be4e24', '80dad6ad-811f-5e94-b7a2-a18c5649c014', 'f357996e-835c-592b-85f0-dd25ac5eb0e1']::uuid[])
  and not exists (select 1 from public.editions ed where ed.publication_id = p.id)
  and not exists (select 1 from public.publication_contents pc where pc.publication_id = p.id);

delete from public.series s
where s.id = any(array['0bcbbe9c-98ba-5dc5-a07f-fbf4a17f75c6', 'ed859df4-eb5d-5827-b82f-ade93f673269', '24e074e1-c7e3-5565-8389-1988799e8920', 'b6d3b043-6456-563d-be78-272a73a2c934', '6c456a73-f175-56f9-96fb-98d8aa73bed3', '0298dda6-e325-56a6-b95b-3f0938b165d7', '22694d37-f44d-54a3-b188-ef785bbd1a47', '1269f0b3-f694-547f-ac2b-5eda5285a43f', '351d0bb0-fb51-5670-89de-610a3d7d7c46', '56a97aaa-3017-5263-8756-2f442f720fbf', 'ad12d9c3-52b4-5085-99d2-8449cba0a89a', 'b321d0d6-77c3-59f6-b623-294c71730c85', 'bebf41d1-c38a-53c4-b8cf-27eb5b2ee221', '96deea51-317c-50c4-8ca8-e566cefb29de', '61130261-7286-5c05-8cff-9dbd749188c9', '6009c8f4-5d8f-5016-b9fd-52a983536b23', '64450a4c-8a4a-5585-8515-ee5cc2fc2100', 'c7b90ebd-9eec-5fb2-a517-53454062a3a4', 'f1eb6710-baa9-5f45-ba0f-0a8265c65be0', '2922a74f-64e8-5135-9f77-61ee3642ab3c', '8c1394e2-0b68-544a-a62c-d7bacaf2573b', 'fbe12d6e-d7b2-51b4-b457-a2f2dba096c2', '13bffbf9-38c6-5bf8-8be4-f7938b0cc6ce', '1a9cee26-f2e0-5c47-ad2b-d311572c3cee', '64b860ad-55a4-51d4-90cf-243553f0033a', '8396ab7a-fb75-592d-84bf-0edb0b01b8a7', '5d158c16-ad02-5492-b1c2-59314f3255b1', 'b28c2fbc-86ab-5ad9-910c-0c537308bdca', 'b9f56ed0-0259-569e-b836-0f11c3197db1']::uuid[])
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
where ex.person_id = any(array['9fa8abe0-7e05-52f8-af73-7e55cb3ccb21', 'f0810f37-89cc-5580-958b-fed197a280b0', '2a638a3c-6dd1-5ce0-bcda-6eb03eb927ce', 'f8cefef7-79ec-56e5-b288-ecf47229eb34', '8966cab4-4418-5ca1-a9ab-29e32e3340f1', '7d91164b-2ad7-5bb5-84aa-13102275167b', '773b64aa-1fd4-515f-8e78-49585a8584e7', '78dab918-68de-5049-8001-991e0610f4ca', '046306c4-ea3d-5abd-8001-410a0b6bdb8e', 'fe2c2ad6-5284-56cf-b104-50be1eb99b29', '4196f054-1686-59ce-afb1-44eae43119f7', '8b814b54-8011-5527-8f49-b1cd964d87a7', 'bebb62c4-23f9-55df-86c3-ca2b69846c61', 'c70bba05-4645-5ff6-9aad-e7357f69d90f', '50ca9930-0328-5002-bda5-69fff217983c', '5372eae4-0e48-5ace-96c8-d8f7799fb82b', '7bb132fc-52e4-562a-abef-807a352ce3ab', '9da501d3-903c-5b6a-9029-5ab35d447649', '259ea3dd-1634-5de1-95db-d96a4b04d92a', 'a2b1696f-2076-5e45-8fa6-f1eed8267055', 'f0af5a86-e437-5db0-9526-036096296de2', '5714970f-3d20-580f-98d6-f7ce5ab31b43', 'b84f7975-5add-50a6-97e4-f6b901eb7b9d', 'b9473084-1c92-5556-9d20-4c719529dc0b', '1eb1a0d6-1f6a-5a86-b54e-d98b4020e934', '2fc0d474-5b4d-5db5-8270-257cd45e8731', '4b499d7f-6bfc-5557-bd88-f553dc9e44e2', '18641bb2-70bb-5bdb-ab37-def088246522', '57a8b1b2-1eb5-5ee6-8c9d-845867ddd7b7', '950420a2-655b-54df-ac87-166f42f73e92', 'e1f7ab37-bddb-56ce-b164-9c246157da8f', '71dc3d08-7da1-50fc-bb82-1132a71d8443', '19abdde3-b5f6-5c34-98c1-88ad2172b37b', '0a6b0db7-130f-54e0-afc4-46940d5b7193', '20bd4892-86eb-56fe-9a48-0648dd80e58a', '65112435-31af-579d-b08b-e60d57ba0b4b', '687fe119-4a1f-5826-ab90-171940841293', 'f49d5e9d-5a09-53e5-a40e-ced592947d80', 'b5c3ccd2-dbe0-535d-873b-2c355a6c6d0e', 'f1ffa205-2689-5b5d-869b-ad75156deb53', '671bfdf2-6bee-5790-86a8-0337056cc4ed']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = ex.person_id);

delete from public.people p
where p.id = any(array['9fa8abe0-7e05-52f8-af73-7e55cb3ccb21', 'f0810f37-89cc-5580-958b-fed197a280b0', '2a638a3c-6dd1-5ce0-bcda-6eb03eb927ce', 'f8cefef7-79ec-56e5-b288-ecf47229eb34', '8966cab4-4418-5ca1-a9ab-29e32e3340f1', '7d91164b-2ad7-5bb5-84aa-13102275167b', '773b64aa-1fd4-515f-8e78-49585a8584e7', '78dab918-68de-5049-8001-991e0610f4ca', '046306c4-ea3d-5abd-8001-410a0b6bdb8e', 'fe2c2ad6-5284-56cf-b104-50be1eb99b29', '4196f054-1686-59ce-afb1-44eae43119f7', '8b814b54-8011-5527-8f49-b1cd964d87a7', 'bebb62c4-23f9-55df-86c3-ca2b69846c61', 'c70bba05-4645-5ff6-9aad-e7357f69d90f', '50ca9930-0328-5002-bda5-69fff217983c', '5372eae4-0e48-5ace-96c8-d8f7799fb82b', '7bb132fc-52e4-562a-abef-807a352ce3ab', '9da501d3-903c-5b6a-9029-5ab35d447649', '259ea3dd-1634-5de1-95db-d96a4b04d92a', 'a2b1696f-2076-5e45-8fa6-f1eed8267055', 'f0af5a86-e437-5db0-9526-036096296de2', '5714970f-3d20-580f-98d6-f7ce5ab31b43', 'b84f7975-5add-50a6-97e4-f6b901eb7b9d', 'b9473084-1c92-5556-9d20-4c719529dc0b', '1eb1a0d6-1f6a-5a86-b54e-d98b4020e934', '2fc0d474-5b4d-5db5-8270-257cd45e8731', '4b499d7f-6bfc-5557-bd88-f553dc9e44e2', '18641bb2-70bb-5bdb-ab37-def088246522', '57a8b1b2-1eb5-5ee6-8c9d-845867ddd7b7', '950420a2-655b-54df-ac87-166f42f73e92', 'e1f7ab37-bddb-56ce-b164-9c246157da8f', '71dc3d08-7da1-50fc-bb82-1132a71d8443', '19abdde3-b5f6-5c34-98c1-88ad2172b37b', '0a6b0db7-130f-54e0-afc4-46940d5b7193', '20bd4892-86eb-56fe-9a48-0648dd80e58a', '65112435-31af-579d-b08b-e60d57ba0b4b', '687fe119-4a1f-5826-ab90-171940841293', 'f49d5e9d-5a09-53e5-a40e-ced592947d80', 'b5c3ccd2-dbe0-535d-873b-2c355a6c6d0e', 'f1ffa205-2689-5b5d-869b-ad75156deb53', '671bfdf2-6bee-5790-86a8-0337056cc4ed']::uuid[])
  and not exists (select 1 from public.credits c where c.person_id = p.id)
  and not exists (select 1 from public.person_aliases a where a.person_id = p.id);

delete from public.publishers pub
where pub.id = any(array['45f391d1-3416-5a79-8373-30659a2a29e7', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', '4c1ebfab-9ce2-572a-a3de-11a5a3b4a381', '57c670d1-be55-530c-bfa1-9bdf32fe356c', 'dd58b8de-402b-598d-bb22-f7258e8be7c5', 'dbb74f62-8098-57b3-82b0-1f9868f63bfd', '5c2736e9-2834-5e0f-af7a-cfeee87073c9', '151ae394-9e06-5a13-bf45-66adb990aab7', '69e355c8-04a8-5725-a906-370f4004b25d', '88959a9d-9d36-5c06-8acc-a4b0f00726b8', '195d4f1f-f67f-52aa-b90a-3bded1c8af1a', 'afca7a22-0f92-5946-ba62-dc1070b8bfd9', '10af2176-9607-5016-93e6-a22541adaf4f']::uuid[])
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
