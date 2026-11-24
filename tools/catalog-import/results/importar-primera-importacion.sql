-- Importación del primer catálogo real de TINTOMO.
-- Conjunto de datos 0.1.0, generado el 2026-11-24.
-- Generado por tools/catalog-import. No editar a mano.

begin;

-- Frenos antes de tocar nada.
do $$
declare demo integer;
begin
  -- 1. Las dos obras del catálogo ficticio de desarrollo nunca conviven con el real.
  if exists (
    select 1 from public.works
    where id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002')
      and catalog_state = 'published'
  ) then
    raise exception 'El catálogo ficticio de desarrollo está publicado aquí: retíralo antes de importar obras reales.';
  end if;
  -- 2. En una base con demostración (la local) se avisa, pero no se impide.
  select count(*) into demo from public.works where is_fictional_demo and catalog_state = 'published';
  if demo > 0 then
    raise notice 'Hay % obra(s) de demostración publicadas junto al catálogo real (normal en local).', demo;
  end if;
end;
$$;

-- ── Berserk (berserk) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('867a7888-09d2-55da-8bc8-fc9b50e3018c', 'Berserk', 'ja', 'JP', 1989, 'ongoing', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('a349c46a-53f3-586d-a152-4e6fa0aa8279', '867a7888-09d2-55da-8bc8-fc9b50e3018c', 'ベルセルク', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('5a90c51f-89ba-5813-a504-7fe99af4be2c', '867a7888-09d2-55da-8bc8-fc9b50e3018c', 'Berserk', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('773b64aa-1fd4-515f-8e78-49585a8584e7', 'Kentaro Miura', '三浦 建太郎', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('8070a8f1-b0f7-5ab8-8232-0725dface05f', '773b64aa-1fd4-515f-8e78-49585a8584e7', 'creator', '867a7888-09d2-55da-8bc8-fc9b50e3018c', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '867a7888-09d2-55da-8bc8-fc9b50e3018c'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '867a7888-09d2-55da-8bc8-fc9b50e3018c'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'seinen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '867a7888-09d2-55da-8bc8-fc9b50e3018c'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '867a7888-09d2-55da-8bc8-fc9b50e3018c'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '867a7888-09d2-55da-8bc8-fc9b50e3018c'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'terror'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('5c5f4b28-a10d-5086-9a56-b84812b18e2d', 'wikidata', 'Q18558978', 'https://www.wikidata.org/wiki/Q18558978', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('eb1a9d06-0d98-5c2a-9d8f-2cd19cb30f5e', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5356d8ae-5875-531d-9940-5775af5f9fd4', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f3e637aa-b46a-5440-95d4-c36914d5658e', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3b0a563d-6b47-54bb-b3b1-8f7fd03f7e2c', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7c24a64e-1b4f-5751-96be-639c9455b842', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('51ee2fc0-9e7b-5ba8-95e3-cd1ed03c3834', 'tintomo-editorial', 'demography', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('fe55db75-6d21-5e78-9a0d-1265ae737202', 'wikidata', 'firstPublishedYear', 'Q18558978', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d22a1c09-400c-576a-a8cf-f512349bf658', 'wikidata', 'wikidata', 'Q18558978', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7f51d83e-723e-5c6c-b754-330ab8467572', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-24T00:00:00Z', '867a7888-09d2-55da-8bc8-fc9b50e3018c') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('4c1ebfab-9ce2-572a-a3de-11a5a3b4a381', 'Panini Manga', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('22694d37-f44d-54a3-b188-ef785bbd1a47', 'Berserk Maximum', '4c1ebfab-9ce2-572a-a3de-11a5a3b4a381', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('a373ed88-75db-553f-bb3a-274e5862e38a', '22694d37-f44d-54a3-b188-ef785bbd1a47', 'integral', 'Nº 1', 1, 'Berserk Maximum 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('84369066-3d3d-5c40-a49e-cfe3958c2cb0', 'a373ed88-75db-553f-bb3a-274e5862e38a', '867a7888-09d2-55da-8bc8-fc9b50e3018c', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('be0f41cf-7f58-5b64-a670-fa196f4724a6', 'a373ed88-75db-553f-bb3a-274e5862e38a', '4c1ebfab-9ce2-572a-a3de-11a5a3b4a381', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2017-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2017-01-01', released_precision = 'year' where id = 'be0f41cf-7f58-5b64-a670-fa196f4724a6' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('f532d4d3-2717-56b4-aa0c-f4381a0a1d22', 'be0f41cf-7f58-5b64-a670-fa196f4724a6', 'isbn13', '9788491670155', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('f039d6c8-3d90-5a5a-ba24-28bb5f7053aa', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/berserk_2017_panini_manga_-maximum-_1.html', '2026-11-05T00:00:00Z', 'be0f41cf-7f58-5b64-a670-fa196f4724a6') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('de0d3ed8-d520-5785-878a-4990946df2ba', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.agapea.com/Kentarou-Miura/Berserk-Maximum-9788491670155-i.htm', '2026-11-05T00:00:00Z', 'be0f41cf-7f58-5b64-a670-fa196f4724a6') on conflict (id) do nothing;

-- ── Slam Dunk (slam-dunk) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('3168225e-8fba-5e28-9768-177455a2e9bb', 'Slam Dunk', 'ja', 'JP', 1990, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('f3a6eb57-9733-5d5e-a5c9-9289b3e8ecd9', '3168225e-8fba-5e28-9768-177455a2e9bb', 'スラムダンク', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('0f875d23-da25-5c85-850e-daee13c056de', '3168225e-8fba-5e28-9768-177455a2e9bb', 'Slam Dunk', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('fe2c2ad6-5284-56cf-b104-50be1eb99b29', 'Takehiko Inoue', '井上 雄彦', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('9ed4237f-5a02-5c2f-8332-4cd419676bf0', 'fe2c2ad6-5284-56cf-b104-50be1eb99b29', 'creator', '3168225e-8fba-5e28-9768-177455a2e9bb', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3168225e-8fba-5e28-9768-177455a2e9bb'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3168225e-8fba-5e28-9768-177455a2e9bb'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shonen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3168225e-8fba-5e28-9768-177455a2e9bb'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'deportes'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3168225e-8fba-5e28-9768-177455a2e9bb'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'comedia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3168225e-8fba-5e28-9768-177455a2e9bb'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('af63bf37-6655-5a88-955d-b28958fd2c4f', 'wikidata', 'Q714760', 'https://www.wikidata.org/wiki/Q714760', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('cbb851ec-4dad-5237-a88b-741916ed8788', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1c93780c-ada6-5fb3-a83b-c33543580f6e', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('84d266aa-f46c-5b47-becf-c15bf23ffcfb', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b4e5be6c-551e-5c53-8173-3f8cb6a2d770', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('863677b9-af65-53f8-869b-feef9ded7f8a', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f828eabe-0edb-5b4b-ac08-e908f5aebd7b', 'tintomo-editorial', 'demography', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('67f2caa5-8e54-5cae-a790-5c1665cd5eeb', 'wikidata', 'firstPublishedYear', 'Q714760', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ad188999-e90d-5506-b03d-144d56112c9d', 'wikidata', 'wikidata', 'Q714760', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0eb15a7d-6cbc-5950-9e00-294725a0d639', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-24T00:00:00Z', '3168225e-8fba-5e28-9768-177455a2e9bb') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('57c670d1-be55-530c-bfa1-9bdf32fe356c', 'Editorial Ivrea', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('56a97aaa-3017-5263-8756-2f442f720fbf', 'Slam Dunk Kanzenban', '57c670d1-be55-530c-bfa1-9bdf32fe356c', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('21e89393-8ef8-5ae2-9e92-c99038725d03', '56a97aaa-3017-5263-8756-2f442f720fbf', 'integral', 'Nº 1', 1, 'Slam Dunk Kanzenban 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('e2e45672-8eba-5b46-a81c-b34cb94dbe62', '21e89393-8ef8-5ae2-9e92-c99038725d03', '3168225e-8fba-5e28-9768-177455a2e9bb', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('d84d7080-e0fb-56d7-bf63-3a2a41b5ddd1', '21e89393-8ef8-5ae2-9e92-c99038725d03', '57c670d1-be55-530c-bfa1-9bdf32fe356c', 'ES', 'es', 'paperback', 'Reedición', false, 'published', 'published', '2010-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2010-01-01', released_precision = 'year' where id = 'd84d7080-e0fb-56d7-bf63-3a2a41b5ddd1' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('ec77ca16-f5cd-5af3-8f30-bea571024455', 'd84d7080-e0fb-56d7-bf63-3a2a41b5ddd1', 'isbn13', '9788492905102', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('569d806e-46f5-576a-a3d0-f12e5c7b9e76', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/slam_dunk_2010_ivrea_-kanzenban-_1.html', '2026-11-05T00:00:00Z', 'd84d7080-e0fb-56d7-bf63-3a2a41b5ddd1') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('3b3c33aa-0e89-5179-bdb0-3f32d3515b1b', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.agapea.com/libros/Slam-Dunk-Kanzenban-01-9788492905102-i.htm', '2026-11-05T00:00:00Z', 'd84d7080-e0fb-56d7-bf63-3a2a41b5ddd1') on conflict (id) do nothing;

-- ── Watchmen (watchmen) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', 'Watchmen', 'en', 'US', 1986, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('4091fa80-b9ec-5a83-963c-7d07a5aeb816', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', 'Watchmen', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('ee722ded-9062-51a5-8870-4e7a28e14eeb', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', 'Watchmen', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('9da501d3-903c-5b6a-9029-5ab35d447649', 'Alan Moore', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('f6ca070b-fb9b-5350-9009-804e33b5de63', '9da501d3-903c-5b6a-9029-5ab35d447649', 'writer', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('259ea3dd-1634-5de1-95db-d96a4b04d92a', 'Dave Gibbons', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('88ab2912-4019-5bfb-b850-63249ad6d775', '259ea3dd-1634-5de1-95db-d96a4b04d92a', 'artist', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'superheroes'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'ciencia_ficcion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'misterio'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('8d11b4be-c338-517c-829a-37fb57e4c5a6', 'wikidata', 'Q128444', 'https://www.wikidata.org/wiki/Q128444', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('70a3c65d-a45e-5e3f-9ea1-b20abf0757af', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/colecciones/watchmen_2000_norma.html', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('eee44302-94b3-5e53-91e4-2c416821384e', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/colecciones/watchmen_2000_norma.html', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b43d4f53-71ef-5875-bbe8-993aeac811d1', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/colecciones/watchmen_2000_norma.html', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c91d3354-feb7-5651-98e6-8ed695664e8a', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/colecciones/watchmen_2000_norma.html', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b820384a-d8b4-5583-96f5-6146bcff49ff', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/colecciones/watchmen_2000_norma.html', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3b34449f-8099-5c2e-8e20-0d5359bd366a', 'wikidata', 'firstPublishedYear', 'Q128444', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d130ffc4-cc38-5300-ab04-d29e0287bd2b', 'wikidata', 'wikidata', 'Q128444', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0cd011e6-cbbb-5553-9b5d-212ecab0c353', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/colecciones/watchmen_2000_norma.html', '2026-11-24T00:00:00Z', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('61130261-7286-5c05-8cff-9dbd749188c9', 'Watchmen', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('641903e0-4480-5e81-8372-96a67f1fa678', '61130261-7286-5c05-8cff-9dbd749188c9', 'album', null, null, 'Watchmen', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('cc84e55b-f301-5644-9a13-b5f10525ffe5', '641903e0-4480-5e81-8372-96a67f1fa678', '5d2202bf-f755-5f3f-b8e4-cc7abcc1b6f5', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('e4c78ade-3c46-59c1-b917-22c98d2d6aaa', '641903e0-4480-5e81-8372-96a67f1fa678', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2000-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2000-01-01', released_precision = 'year' where id = 'e4c78ade-3c46-59c1-b917-22c98d2d6aaa' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('028e09e0-f8b9-587a-b6c2-bc3cda7216ce', 'e4c78ade-3c46-59c1-b917-22c98d2d6aaa', 'isbn13', '9788484311393', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('0994d8a8-ffec-5def-b95e-a691364933be', 'tintomo-editorial', 'isbn,publisher,year,title', 'https://www.tebeosfera.com/colecciones/watchmen_2000_norma.html', '2026-11-05T00:00:00Z', 'e4c78ade-3c46-59c1-b917-22c98d2d6aaa') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('4c10d0be-1956-5957-a194-ad4ecfe01b93', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.agapea.com/libros/x-9788484311393-i.htm', '2026-11-05T00:00:00Z', 'e4c78ade-3c46-59c1-b917-22c98d2d6aaa') on conflict (id) do nothing;

-- ── Batman (Scott Snyder y Greg Capullo) (batman-snyder-capullo) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 'Batman (Scott Snyder y Greg Capullo)', 'en', 'US', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('6f747969-aa7d-5470-9187-2cb6bd82fd00', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 'Batman', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('790e887e-d35a-5709-8fab-7bb7eb083d03', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 'Batman de Scott Snyder', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('5714970f-3d20-580f-98d6-f7ce5ab31b43', 'Scott Snyder', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('0d27d5b5-47b4-5f83-903c-33d1d4aef17b', '5714970f-3d20-580f-98d6-f7ce5ab31b43', 'writer', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('b84f7975-5add-50a6-97e4-f6b901eb7b9d', 'Greg Capullo', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('61ccb3eb-0e75-5653-9e0b-d22d5e2728ce', 'b84f7975-5add-50a6-97e4-f6b901eb7b9d', 'artist', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'superheroes'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'terror'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('32ac5356-ab83-517a-a9db-c7935bf56fd7', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/batman_2025_panini_-scott_snyder-_1.html', '2026-11-24T00:00:00Z', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b5b41cc3-b4b6-568f-88f5-22bb08810114', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/batman_2025_panini_-scott_snyder-_1.html', '2026-11-24T00:00:00Z', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('91b80ddd-df35-584c-a1e0-1878cca1380b', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/batman_2025_panini_-scott_snyder-_1.html', '2026-11-24T00:00:00Z', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7c35f5e7-c645-5d2a-952e-767db11af123', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/batman_2025_panini_-scott_snyder-_1.html', '2026-11-24T00:00:00Z', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('df00cb39-3f00-527f-ae00-a200514ba9cf', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/batman_2025_panini_-scott_snyder-_1.html', '2026-11-24T00:00:00Z', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8e889aad-3a8c-56a6-9525-80f6990a3818', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/batman_2025_panini_-scott_snyder-_1.html', '2026-11-24T00:00:00Z', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('151ae394-9e06-5a13-bf45-66adb990aab7', 'Panini España', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('64450a4c-8a4a-5585-8515-ee5cc2fc2100', 'Batman de Scott Snyder y Greg Capullo: la colección completa', '151ae394-9e06-5a13-bf45-66adb990aab7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('6ec50b3a-ff0b-58ef-b62d-b8e2ab9dbb39', '64450a4c-8a4a-5585-8515-ee5cc2fc2100', 'integral', '1', 1, 'Batman de Scott Snyder y Greg Capullo: la colección completa 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('0d9565e2-a3a4-5211-89f7-b691a2a4745b', '6ec50b3a-ff0b-58ef-b62d-b8e2ab9dbb39', '6e4ce91b-0a74-5c6e-a0da-d6eaa7960a49', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('fbf9a0c7-b98d-527f-9e99-f2adddd65918', '6ec50b3a-ff0b-58ef-b62d-b8e2ab9dbb39', '151ae394-9e06-5a13-bf45-66adb990aab7', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2025-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = 'fbf9a0c7-b98d-527f-9e99-f2adddd65918' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('b027dec2-07df-5120-a499-8c6675303b43', 'fbf9a0c7-b98d-527f-9e99-f2adddd65918', 'isbn13', '9788410497528', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('17449a44-c397-5acb-bf19-254dc9279a8d', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/batman_2025_panini_-scott_snyder-_1.html', '2026-11-05T00:00:00Z', 'fbf9a0c7-b98d-527f-9e99-f2adddd65918') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('77f750d3-bf29-5232-a71b-c1d95d0be890', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.agapea.com/libros/x-9788410497528-i.htm', '2026-11-05T00:00:00Z', 'fbf9a0c7-b98d-527f-9e99-f2adddd65918') on conflict (id) do nothing;

-- ── Astonishing Spider-Man & Wolverine (astonishing-spiderman-wolverine) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('b0b393bb-6724-5cc6-b967-646910ca2ae0', 'Astonishing Spider-Man & Wolverine', 'en', 'US', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('96df6722-ec9c-592c-90db-61725915a151', 'b0b393bb-6724-5cc6-b967-646910ca2ae0', 'Astonishing Spider-Man & Wolverine', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('97c1b4cc-ad52-5bd0-88a6-b63e25dab345', 'b0b393bb-6724-5cc6-b967-646910ca2ae0', 'Increíbles Spiderman y Lobezno', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('b9473084-1c92-5556-9d20-4c719529dc0b', 'Jason Aaron', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('8bbd4ffc-4b60-5136-b1fb-9318b8f3efa8', 'b9473084-1c92-5556-9d20-4c719529dc0b', 'writer', 'b0b393bb-6724-5cc6-b967-646910ca2ae0', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('1eb1a0d6-1f6a-5a86-b54e-d98b4020e934', 'Adam Kubert', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('cb8265d7-9e9c-5a3e-8e40-725dc2b739f8', '1eb1a0d6-1f6a-5a86-b54e-d98b4020e934', 'artist', 'b0b393bb-6724-5cc6-b967-646910ca2ae0', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'b0b393bb-6724-5cc6-b967-646910ca2ae0'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'b0b393bb-6724-5cc6-b967-646910ca2ae0'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'superheroes'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'b0b393bb-6724-5cc6-b967-646910ca2ae0'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('63cb6288-e087-5c23-b162-25c278cb234f', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/marvel_essentials_2024_panini_34.html', '2026-11-24T00:00:00Z', 'b0b393bb-6724-5cc6-b967-646910ca2ae0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a88c1bb8-1ebe-51a8-a6d7-c3c819757426', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/marvel_essentials_2024_panini_34.html', '2026-11-24T00:00:00Z', 'b0b393bb-6724-5cc6-b967-646910ca2ae0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a4ce5936-1904-5446-bcf3-2189ad5c5f7d', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/marvel_essentials_2024_panini_34.html', '2026-11-24T00:00:00Z', 'b0b393bb-6724-5cc6-b967-646910ca2ae0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('750949a3-253b-5af6-a848-435f3a402e76', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/marvel_essentials_2024_panini_34.html', '2026-11-24T00:00:00Z', 'b0b393bb-6724-5cc6-b967-646910ca2ae0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a37c3c32-f760-5d1f-8691-140f7a213f43', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/marvel_essentials_2024_panini_34.html', '2026-11-24T00:00:00Z', 'b0b393bb-6724-5cc6-b967-646910ca2ae0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('85fb897d-5e90-53ae-9fa7-67e3a9ba81b7', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/marvel_essentials_2024_panini_34.html', '2026-11-24T00:00:00Z', 'b0b393bb-6724-5cc6-b967-646910ca2ae0') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('151ae394-9e06-5a13-bf45-66adb990aab7', 'Panini España', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('c7b90ebd-9eec-5fb2-a517-53454062a3a4', 'Marvel Essentials', '151ae394-9e06-5a13-bf45-66adb990aab7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('bc23d30d-76f0-5950-b785-646e2d2de83c', 'c7b90ebd-9eec-5fb2-a517-53454062a3a4', 'omnibus', '34', 34, 'Marvel Essentials 34. Increíbles Spiderman y Lobezno', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('04f12e6d-2ef0-535c-8c81-16ce5813489a', 'bc23d30d-76f0-5950-b785-646e2d2de83c', 'b0b393bb-6724-5cc6-b967-646910ca2ae0', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('1c0741f3-42a8-502f-97a1-ee54162ad301', 'bc23d30d-76f0-5950-b785-646e2d2de83c', '151ae394-9e06-5a13-bf45-66adb990aab7', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2025-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = '1c0741f3-42a8-502f-97a1-ee54162ad301' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('a38cc364-ea0c-57e3-b73f-2628032d11d1', '1c0741f3-42a8-502f-97a1-ee54162ad301', 'isbn13', '9791370132446', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('af76287c-c049-58e9-b215-e7fd663a634a', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/marvel_essentials_2024_panini_34.html', '2026-11-05T00:00:00Z', '1c0741f3-42a8-502f-97a1-ee54162ad301') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('0da005f8-7b29-5863-ac57-f6ff08982a84', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.agapea.com/libros/x-9791370132446-i.htm', '2026-11-05T00:00:00Z', '1c0741f3-42a8-502f-97a1-ee54162ad301') on conflict (id) do nothing;

-- ── Maus (maus) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('6596f60e-de54-5307-8b4a-5896fc492006', 'Maus', 'en', 'US', 1980, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('20eb13b7-b5cf-57f9-a6c0-48a2ecbf89ce', '6596f60e-de54-5307-8b4a-5896fc492006', 'Maus: A Survivor''s Tale', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('703eec40-9605-5416-95e2-617a72fdde4a', '6596f60e-de54-5307-8b4a-5896fc492006', 'Maus', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('2fc0d474-5b4d-5db5-8270-257cd45e8731', 'Art Spiegelman', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('88a2e0c0-23b3-5338-97d7-194364dcc28a', '2fc0d474-5b4d-5db5-8270-257cd45e8731', 'creator', '6596f60e-de54-5307-8b4a-5896fc492006', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '6596f60e-de54-5307-8b4a-5896fc492006'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '6596f60e-de54-5307-8b4a-5896fc492006'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '6596f60e-de54-5307-8b4a-5896fc492006'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'belico'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '6596f60e-de54-5307-8b4a-5896fc492006'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('517fb7a9-3f45-5d19-afc0-35a10d4f01ea', 'wikidata', 'Q59696', 'https://www.wikidata.org/wiki/Q59696', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('64c42f07-883a-5d2b-8f66-3df38d21285d', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/maus_2007_reservoir.html', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ce579481-3976-5bfc-b6c7-43df32fd9b67', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/maus_2007_reservoir.html', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9aeb4109-2236-5017-a707-1e26ec663cf0', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/maus_2007_reservoir.html', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e5229ab2-f826-5765-921d-c516dc05ec67', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/maus_2007_reservoir.html', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b14b9ebe-dfd7-5e40-b8f4-34704588310b', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/maus_2007_reservoir.html', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5040baaf-2e65-5701-b6c4-b919d12d5736', 'wikidata', 'firstPublishedYear', 'Q59696', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('14cb21ab-efe7-5890-ab46-a56765d47b6d', 'wikidata', 'wikidata', 'Q59696', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5203eabc-6aa7-5b0f-95a9-7753a9a27ac1', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/maus_2007_reservoir.html', '2026-11-24T00:00:00Z', '6596f60e-de54-5307-8b4a-5896fc492006') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('69e355c8-04a8-5725-a906-370f4004b25d', 'Reservoir Books', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('f1eb6710-baa9-5f45-ba0f-0a8265c65be0', 'Maus', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('30a8507e-3da3-50ab-8ea9-90b16417a3c8', 'f1eb6710-baa9-5f45-ba0f-0a8265c65be0', 'album', null, null, 'Maus', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('e016505a-4e4e-5a19-bd8b-2b9e91fb32df', '30a8507e-3da3-50ab-8ea9-90b16417a3c8', '6596f60e-de54-5307-8b4a-5896fc492006', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('5d8c4d76-2e60-5576-a488-21d7fe314482', '30a8507e-3da3-50ab-8ea9-90b16417a3c8', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2007-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2007-01-01', released_precision = 'year' where id = '5d8c4d76-2e60-5576-a488-21d7fe314482' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('e64bde76-7d65-55c1-ab27-3efeaeec39d1', '5d8c4d76-2e60-5576-a488-21d7fe314482', 'isbn13', '9788439720713', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('8b47186d-edb5-5808-a55c-2744062808bf', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/maus_2007_reservoir.html', '2026-11-05T00:00:00Z', '5d8c4d76-2e60-5576-a488-21d7fe314482') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('3f50b99e-57d1-580d-90f5-087840d92fb8', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.marcialpons.es/libros/maus/9788439720713/', '2026-11-05T00:00:00Z', '5d8c4d76-2e60-5576-a488-21d7fe314482') on conflict (id) do nothing;

-- ── 풀 (hierba) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('9ee993c3-e29b-522d-a968-ac65bea5edba', '풀', 'ko', 'KR', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('96c3268a-89e0-5ea2-a0c7-1da01c3c2d7a', '9ee993c3-e29b-522d-a968-ac65bea5edba', '풀', 'ko', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('6100cb06-aff4-5b37-9a6d-9338db481d58', '9ee993c3-e29b-522d-a968-ac65bea5edba', 'Pul', 'ko', 'romanized', false) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('f8aa79da-267d-52df-8bd8-c0fd27666388', '9ee993c3-e29b-522d-a968-ac65bea5edba', 'Hierba', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('b5c3ccd2-dbe0-535d-873b-2c355a6c6d0e', 'Keum Suk Gendry-Kim', null, 'KR', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('7f4a8061-0e89-5568-86e6-8ab22b65562e', 'b5c3ccd2-dbe0-535d-873b-2c355a6c6d0e', 'creator', '9ee993c3-e29b-522d-a968-ac65bea5edba', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9ee993c3-e29b-522d-a968-ac65bea5edba'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manhwa'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9ee993c3-e29b-522d-a968-ac65bea5edba'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9ee993c3-e29b-522d-a968-ac65bea5edba'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a200cc2e-7c45-51bd-a157-da9f89d858a9', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/hierba_reservoir_2022.html', '2026-11-24T00:00:00Z', '9ee993c3-e29b-522d-a968-ac65bea5edba') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8d9d7724-62ac-50dc-9c83-8c9ba4f8c5a8', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/hierba_reservoir_2022.html', '2026-11-24T00:00:00Z', '9ee993c3-e29b-522d-a968-ac65bea5edba') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f6435369-0405-5803-81b3-826528c70810', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/hierba_reservoir_2022.html', '2026-11-24T00:00:00Z', '9ee993c3-e29b-522d-a968-ac65bea5edba') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('72db19b8-d606-55f9-ba85-81a2e614f6cc', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/hierba_reservoir_2022.html', '2026-11-24T00:00:00Z', '9ee993c3-e29b-522d-a968-ac65bea5edba') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ff126152-7aa1-53d1-93bd-411a78dc7f66', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/hierba_reservoir_2022.html', '2026-11-24T00:00:00Z', '9ee993c3-e29b-522d-a968-ac65bea5edba') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('acbe34fd-0c0c-5d3f-8203-c4eba93ac017', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/hierba_reservoir_2022.html', '2026-11-24T00:00:00Z', '9ee993c3-e29b-522d-a968-ac65bea5edba') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('69e355c8-04a8-5725-a906-370f4004b25d', 'Reservoir Books', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('b28c2fbc-86ab-5ad9-910c-0c537308bdca', 'Hierba', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('80dad6ad-811f-5e94-b7a2-a18c5649c014', 'b28c2fbc-86ab-5ad9-910c-0c537308bdca', 'graphic_novel', null, null, 'Hierba', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('d5d5d31e-50d2-5867-b062-96a69f879c47', '80dad6ad-811f-5e94-b7a2-a18c5649c014', '9ee993c3-e29b-522d-a968-ac65bea5edba', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('714d36e0-dacc-53ea-b49c-8c7a7ad0d404', '80dad6ad-811f-5e94-b7a2-a18c5649c014', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2022-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2022-01-01', released_precision = 'year' where id = '714d36e0-dacc-53ea-b49c-8c7a7ad0d404' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('2fb68a11-3344-58f8-aa76-cd9201da94b2', '714d36e0-dacc-53ea-b49c-8c7a7ad0d404', 'isbn13', '9788418052071', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('152d0f2d-4306-5aae-9c4a-b533892ff153', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/hierba_reservoir_2022.html', '2026-11-05T00:00:00Z', '714d36e0-dacc-53ea-b49c-8c7a7ad0d404') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('2e639b8e-02db-5a9c-88df-43f8404b8b86', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-hierba/9788418052071/12662383', '2026-11-05T00:00:00Z', '714d36e0-dacc-53ea-b49c-8c7a7ad0d404') on conflict (id) do nothing;

-- ── Arrugas (arrugas) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('879e4e75-8941-5c83-9f6c-a5b377468e05', 'Arrugas', 'es', 'ES', 2008, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('a3967922-f3f3-5701-be4d-07d353b5b812', '879e4e75-8941-5c83-9f6c-a5b377468e05', 'Arrugas', 'es', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('687fe119-4a1f-5826-ab90-171940841293', 'Paco Roca', null, 'ES', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('64fdae63-03e4-5881-905a-70cdb98a97a2', '687fe119-4a1f-5826-ab90-171940841293', 'creator', '879e4e75-8941-5c83-9f6c-a5b377468e05', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '879e4e75-8941-5c83-9f6c-a5b377468e05'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_spanish'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '879e4e75-8941-5c83-9f6c-a5b377468e05'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '879e4e75-8941-5c83-9f6c-a5b377468e05'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'slice_of_life'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('160693f2-d9a7-5b70-9632-90c4d9d46f3a', 'wikidata', 'Q3431724', 'https://www.wikidata.org/wiki/Q3431724', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8efc1ea1-b1e3-5e8a-beae-d783668cdf8a', 'tintomo-editorial', 'canonicalTitle', 'https://www.astiberri.com/products/arrugas', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d8979746-09ad-5d88-ba3f-23d566a7d07b', 'tintomo-editorial', 'titles', 'https://www.astiberri.com/products/arrugas', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a8eb63ca-99de-5bc0-9eee-34db1c61643d', 'tintomo-editorial', 'credits', 'https://www.astiberri.com/products/arrugas', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('864d4d84-a03c-505e-8879-69e16699118e', 'tintomo-editorial', 'tradition', 'https://www.astiberri.com/products/arrugas', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6f0a4406-b8b5-5108-8146-001ef3705425', 'tintomo-editorial', 'genres', 'https://www.astiberri.com/products/arrugas', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('07e34c0c-83b8-51ad-9d4a-7f466a74008e', 'wikidata', 'firstPublishedYear', 'Q3431724', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3935d6d5-a5d2-57d4-8d64-a6b573efd853', 'wikidata', 'wikidata', 'Q3431724', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a34f0b1e-de46-5c37-8ec2-eee98b1555d2', 'tintomo-editorial', 'spanishEdition', 'https://www.astiberri.com/products/arrugas', '2026-11-24T00:00:00Z', '879e4e75-8941-5c83-9f6c-a5b377468e05') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('afca7a22-0f92-5946-ba62-dc1070b8bfd9', 'Astiberri Ediciones', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('8396ab7a-fb75-592d-84bf-0edb0b01b8a7', 'Arrugas', 'afca7a22-0f92-5946-ba62-dc1070b8bfd9', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('5975899e-9c52-59aa-bd29-c555fa3dd01d', '8396ab7a-fb75-592d-84bf-0edb0b01b8a7', 'graphic_novel', null, null, 'Arrugas', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('a8646df7-4fd1-5d4b-98b1-70d02142ef92', '5975899e-9c52-59aa-bd29-c555fa3dd01d', '879e4e75-8941-5c83-9f6c-a5b377468e05', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('e0ecd871-f3ea-549f-a5bd-af739f8cc06a', '5975899e-9c52-59aa-bd29-c555fa3dd01d', 'afca7a22-0f92-5946-ba62-dc1070b8bfd9', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2007-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2007-01-01', released_precision = 'year' where id = 'e0ecd871-f3ea-549f-a5bd-af739f8cc06a' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('385323c8-2bf1-5621-bbd4-c1b1011af94d', 'e0ecd871-f3ea-549f-a5bd-af739f8cc06a', 'isbn13', '9788496815391', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('1dbfc3d9-8f6f-5760-b188-6bc05c88e764', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.astiberri.com/products/arrugas', '2026-11-05T00:00:00Z', 'e0ecd871-f3ea-549f-a5bd-af739f8cc06a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('39c6e07b-7ec1-5db9-9705-78555aec69d9', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/arrugas_2007_astiberri.html', '2026-11-05T00:00:00Z', 'e0ecd871-f3ea-549f-a5bd-af739f8cc06a') on conflict (id) do nothing;

-- ── Saga (saga) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('5b05822b-e584-502b-9806-13e70c96dc11', 'Saga', 'en', 'US', 2012, 'ongoing', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('056a94f1-519e-52b5-afc5-8de1517029fe', '5b05822b-e584-502b-9806-13e70c96dc11', 'Saga', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('9d0e8345-d9e0-53d2-b436-bf328080d81a', '5b05822b-e584-502b-9806-13e70c96dc11', 'Saga', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('8b814b54-8011-5527-8f49-b1cd964d87a7', 'Brian K. Vaughan', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('9bd4a48f-c155-52fd-991c-723ecaad6e77', '8b814b54-8011-5527-8f49-b1cd964d87a7', 'writer', '5b05822b-e584-502b-9806-13e70c96dc11', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('bebb62c4-23f9-55df-86c3-ca2b69846c61', 'Fiona Staples', null, 'CA', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('f94b21d2-c6ed-5ba0-8c35-2418d737b2df', 'bebb62c4-23f9-55df-86c3-ca2b69846c61', 'artist', '5b05822b-e584-502b-9806-13e70c96dc11', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5b05822b-e584-502b-9806-13e70c96dc11'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5b05822b-e584-502b-9806-13e70c96dc11'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'ciencia_ficcion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5b05822b-e584-502b-9806-13e70c96dc11'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5b05822b-e584-502b-9806-13e70c96dc11'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9e314f4b-3079-5b26-94b0-647d04f14293', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-24T00:00:00Z', '5b05822b-e584-502b-9806-13e70c96dc11') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7fd64ea6-60d4-5e4e-95f6-ddf95f3f50e9', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-24T00:00:00Z', '5b05822b-e584-502b-9806-13e70c96dc11') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('58c50da6-fe8c-55ac-841b-52c4a4ea775d', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-24T00:00:00Z', '5b05822b-e584-502b-9806-13e70c96dc11') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('84481ccc-df75-5371-81b5-30560c9d70ac', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-24T00:00:00Z', '5b05822b-e584-502b-9806-13e70c96dc11') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('36193e40-76a3-53aa-a357-a76397cee0bd', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-24T00:00:00Z', '5b05822b-e584-502b-9806-13e70c96dc11') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c4e56dd8-2355-55a6-9efb-6ee5a4bb1a09', 'tintomo-editorial', 'firstPublishedYear', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-24T00:00:00Z', '5b05822b-e584-502b-9806-13e70c96dc11') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ba970daa-82d6-52c5-9a9b-88064121ec79', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-24T00:00:00Z', '5b05822b-e584-502b-9806-13e70c96dc11') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('dd58b8de-402b-598d-bb22-f7258e8be7c5', 'Planeta DeAgostini', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('b321d0d6-77c3-59f6-b623-294c71730c85', 'Saga', 'dd58b8de-402b-598d-bb22-f7258e8be7c5', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('080a7285-65da-5fac-a444-d8a2f0a585bf', 'b321d0d6-77c3-59f6-b623-294c71730c85', 'volume', 'nº 01', 1, 'Saga nº 01', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('bdd7f6a8-c9a4-54f2-9b8b-e542af9c7651', '080a7285-65da-5fac-a444-d8a2f0a585bf', '5b05822b-e584-502b-9806-13e70c96dc11', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('fe65ebe5-ae8a-501d-99aa-63625989c5a4', '080a7285-65da-5fac-a444-d8a2f0a585bf', 'dd58b8de-402b-598d-bb22-f7258e8be7c5', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2012-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2012-01-01', released_precision = 'year' where id = 'fe65ebe5-ae8a-501d-99aa-63625989c5a4' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('9c9b024b-c9b5-5669-b5f1-8cc155647205', 'fe65ebe5-ae8a-501d-99aa-63625989c5a4', 'isbn13', '9788468478876', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('30ee6a24-a114-5632-b53a-0ce5d5ddf65d', 'tintomo-editorial', 'title,publisher,year,isbn,creators,format', 'https://www.planetadelibros.com/libro-saga-n-01/70014', '2026-11-14T00:00:00Z', 'fe65ebe5-ae8a-501d-99aa-63625989c5a4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('162b96a7-c124-5849-8933-6e65c94293b3', 'tintomo-editorial', 'title,publisher,year,isbn,creators,format,contents', 'https://www.tebeosfera.com/numeros/saga_2012_planeta-deagostini_planeta_comic_1.html', '2026-11-14T00:00:00Z', 'fe65ebe5-ae8a-501d-99aa-63625989c5a4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('dc9f3a6c-5cd0-5561-9426-b7ee6faae86f', 'tintomo-editorial', 'original_title,original_publisher,first_published', 'https://imagecomics.com/comics/releases/saga-1', '2026-11-14T00:00:00Z', 'fe65ebe5-ae8a-501d-99aa-63625989c5a4') on conflict (id) do nothing;

commit;
