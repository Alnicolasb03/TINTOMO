-- Importación del primer catálogo real de TINTOMO.
-- Conjunto de datos 0.1.0, generado el 2026-12-01.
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

-- ── From Hell (from-hell) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('3d2c238a-2922-509c-8b84-1f1c4ff3aadb', 'From Hell', 'en', 'GB', 1989, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('694049a8-6cae-5d54-bee0-1acad4a3de6e', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb', 'From Hell', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('848351d7-7ddf-571c-a785-5e467c63e62b', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb', 'From Hell', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('9da501d3-903c-5b6a-9029-5ab35d447649', 'Alan Moore', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('3b5cd7f0-ec05-58d1-a341-56a53617cc76', '9da501d3-903c-5b6a-9029-5ab35d447649', 'writer', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('d89664f3-abe1-51c4-b3b0-e922dbca5e6a', 'Eddie Campbell', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('9ffc5c0e-1ee4-5524-a08e-9f6cfac4f4bf', 'd89664f3-abe1-51c4-b3b0-e922dbca5e6a', 'artist', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3d2c238a-2922-509c-8b84-1f1c4ff3aadb'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_british'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3d2c238a-2922-509c-8b84-1f1c4ff3aadb'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'terror'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3d2c238a-2922-509c-8b84-1f1c4ff3aadb'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3d2c238a-2922-509c-8b84-1f1c4ff3aadb'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'misterio'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('24ac4196-1878-5852-9940-fabf4cfc208e', 'wikidata', 'Q513101', 'https://www.wikidata.org/wiki/Q513101', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c84f9dcf-82ff-526d-bfb7-6843f447168b', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-from-hell-nueva-edicion/387775', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('2bf3849d-7ded-5a3f-a526-4c9d18e49eca', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-from-hell-nueva-edicion/387775', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9f3ffed7-a741-5b1f-ba0e-4756c5671c04', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-from-hell-nueva-edicion/387775', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a43e8af2-fbb5-5721-bd78-205549e07b4a', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-from-hell-nueva-edicion/387775', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('bbc454ec-0c59-5fea-8de7-2dc1da55c1f6', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-from-hell-nueva-edicion/387775', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9d4835b3-b89d-51ed-8fd5-9266b55fa2fb', 'wikidata', 'firstPublishedYear', 'Q513101', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('97b54674-4218-5960-8a27-7a2156b82a74', 'wikidata', 'wikidata', 'Q513101', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f3fa603c-4557-56af-a736-51aa37e3e3bf', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-from-hell-nueva-edicion/387775', '2026-12-01T00:00:00Z', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('45f391d1-3416-5a79-8373-30659a2a29e7', 'Planeta Cómic', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('d1f22698-f5ac-557c-980a-1493bf9ec8f3', 'From Hell (nueva edición)', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('4b775b4d-b038-5105-94e9-5b4547d28f98', 'd1f22698-f5ac-557c-980a-1493bf9ec8f3', 'integral', null, null, 'From Hell (nueva edición)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('736a5613-f651-5a55-841b-af073aae65b0', '4b775b4d-b038-5105-94e9-5b4547d28f98', '3d2c238a-2922-509c-8b84-1f1c4ff3aadb', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('2df16c49-31e3-5483-ba22-483ca62bd17b', '4b775b4d-b038-5105-94e9-5b4547d28f98', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2024-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2024-01-01', released_precision = 'year' where id = '2df16c49-31e3-5483-ba22-483ca62bd17b' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('0afd263c-4b77-5a59-88e1-f6a2d0fcebfc', '2df16c49-31e3-5483-ba22-483ca62bd17b', 'isbn13', '9788411611398', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('22ac29c0-f4e7-59b0-bac9-66593cd27ac0', 'tintomo-editorial', 'isbn,publisher,year,title,pages,binding', 'https://www.planetadelibros.com/libro-from-hell-nueva-edicion/387775', '2026-12-01T00:00:00Z', '2df16c49-31e3-5483-ba22-483ca62bd17b') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('276f5ad7-7c21-590e-984e-89bdb8b80580', 'tintomo-editorial', 'isbn,publisher,year,title,pages,binding', 'https://www.todostuslibros.com/libros/from-hell-nueva-edicion_9788411611398', '2026-12-01T00:00:00Z', '2df16c49-31e3-5483-ba22-483ca62bd17b') on conflict (id) do nothing;

-- ── Haikyû!! (haikyu) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29', 'Haikyû!!', 'ja', 'JP', 2012, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('ee7b99f4-b4b9-52fe-a062-b41e60e29649', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29', 'ハイキュー!!', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('439b2333-96a5-5978-bb4d-1c551957ba2b', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29', 'Haikyû!!', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('2742a7cf-0205-57aa-b148-d37b360b1043', 'Haruichi Furudate', '古舘 春一', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('ef453634-353e-5d6c-a85c-432d40f38734', '2742a7cf-0205-57aa-b148-d37b360b1043', 'creator', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shonen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'deportes'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'comedia'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('a0676a25-b581-5741-ae19-78d48a44abc7', 'wikidata', 'Q326642', 'https://www.wikidata.org/wiki/Q326642', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('2ab8ac55-c2d2-5a12-b129-0f66ec343910', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('59719d6a-e3ea-5d3d-bf82-cf4158faa22e', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1660d1d9-b963-5f86-b36a-a708c74156fd', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f1e16fe8-6c60-5080-8b7d-fe5baeb6d019', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8aac646b-3bcf-5d0e-83ce-089bf163f233', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('612d9e80-29c2-58c1-bde6-7e18f765424e', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4040198c-7fc2-5ba1-a1eb-e69463532d72', 'wikidata', 'firstPublishedYear', 'Q326642', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('82969b01-22d9-5c12-83bd-b3dd79c214bd', 'wikidata', 'wikidata', 'Q326642', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9ad6b29b-4485-5739-ba78-c84c95803c12', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('45f391d1-3416-5a79-8373-30659a2a29e7', 'Planeta Cómic', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('1998e630-8f46-5c8a-a364-d4dc743cfb0f', 'Haikyû!!', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('cbd4860e-d658-548f-b9fe-6b7111e4f3d2', '1998e630-8f46-5c8a-a364-d4dc743cfb0f', 'volume', 'nº 01/45', 1, 'Haikyû!! nº 01/45', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('52adcf3d-51b5-5781-8b87-83ee5c2b6727', 'cbd4860e-d658-548f-b9fe-6b7111e4f3d2', '3b3c20ba-bf58-59c3-88fe-0e3b4c2c5c29', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('699f8ea9-3656-51b3-8505-6a42a29d24c9', 'cbd4860e-d658-548f-b9fe-6b7111e4f3d2', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2021-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2021-01-01', released_precision = 'year' where id = '699f8ea9-3656-51b3-8505-6a42a29d24c9' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('9e514a2b-c848-5e6b-86ed-65da6b20033e', '699f8ea9-3656-51b3-8505-6a42a29d24c9', 'isbn13', '9788413426259', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('fd44c9e5-d40e-5515-a4e5-d0db96d24927', 'tintomo-editorial', 'isbn,publisher,year,title,pages,binding,creators', 'https://www.planetadelibros.com/libro-haikyu-n-0145/334581', '2026-12-01T00:00:00Z', '699f8ea9-3656-51b3-8505-6a42a29d24c9') on conflict (id) do nothing;

-- ── L'Incal (el-incal) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('a9a6ffa8-5921-5a62-8138-3df1a3eabb5d', 'L''Incal', 'fr', 'FR', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('ceeb9c48-433d-594f-8010-95a49b7568de', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d', 'L''Incal', 'fr', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('116f0165-3c55-54a2-aafb-c94aebbf82aa', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d', 'El Incal', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('30b6327f-e0c9-5f5d-81bb-0cc1ca16ea16', 'Alejandro Jodorowsky', null, null, false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('77ba054e-c977-5a22-9f52-40d3017fbb42', '30b6327f-e0c9-5f5d-81bb-0cc1ca16ea16', 'writer', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('121abbc0-1d45-5682-92f2-b5e55be56d2f', 'Mœbius', null, 'FR', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('960a9ccc-8cdf-53dd-950e-ded2b75b036c', '121abbc0-1d45-5682-92f2-b5e55be56d2f', 'artist', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'bande_dessinee'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'ciencia_ficcion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d2855f4e-de9c-529e-8318-60c05f0ac37e', 'tintomo-editorial', 'canonicalTitle', 'https://www.polifemo.com/libros/el-incal-integral/207922/', '2026-12-01T00:00:00Z', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('176135d3-3ada-5f6a-8728-3ea851bac75d', 'tintomo-editorial', 'titles', 'https://www.polifemo.com/libros/el-incal-integral/207922/', '2026-12-01T00:00:00Z', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('95ee4f39-2038-5a65-b5b1-f48bcbfbb068', 'tintomo-editorial', 'credits', 'https://www.polifemo.com/libros/el-incal-integral/207922/', '2026-12-01T00:00:00Z', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f51a440a-3597-5995-890a-720db1c7ed27', 'tintomo-editorial', 'tradition', 'https://www.polifemo.com/libros/el-incal-integral/207922/', '2026-12-01T00:00:00Z', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('2b9277de-885f-51d5-833d-08ba330f2914', 'tintomo-editorial', 'genres', 'https://www.polifemo.com/libros/el-incal-integral/207922/', '2026-12-01T00:00:00Z', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0bc3da40-8356-55c6-bb9b-399267d96ad4', 'tintomo-editorial', 'spanishEdition', 'https://www.polifemo.com/libros/el-incal-integral/207922/', '2026-12-01T00:00:00Z', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('69e355c8-04a8-5725-a906-370f4004b25d', 'Reservoir Books', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('585924f1-a42b-5838-9693-0135b730529c', 'El Incal (Integral)', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('7ee4a5b2-4ed3-5297-a25e-a175b1c1cab0', '585924f1-a42b-5838-9693-0135b730529c', 'integral', null, null, 'El Incal (Integral)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('419d5585-8a12-5996-a7d1-75bf425cbb6c', '7ee4a5b2-4ed3-5297-a25e-a175b1c1cab0', 'a9a6ffa8-5921-5a62-8138-3df1a3eabb5d', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('544b4237-d8ef-5d8d-8ee3-c86eff45f1e7', '7ee4a5b2-4ed3-5297-a25e-a175b1c1cab0', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2017-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2017-01-01', released_precision = 'year' where id = '544b4237-d8ef-5d8d-8ee3-c86eff45f1e7' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('13a4ac16-2d24-53f7-ad29-c58098b84365', '544b4237-d8ef-5d8d-8ee3-c86eff45f1e7', 'isbn13', '9788416709298', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('65cc93c2-1aa1-5de0-a8e3-7c8b6cb30944', 'tintomo-editorial', 'isbn,publisher,year,title,pages,binding', 'https://www.polifemo.com/libros/el-incal-integral/207922/', '2026-12-01T00:00:00Z', '544b4237-d8ef-5d8d-8ee3-c86eff45f1e7') on conflict (id) do nothing;

-- ── Le Lotus bleu (tintin-loto-azul) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('4898e18d-a553-5bcb-8c0a-35c13bbd5022', 'Le Lotus bleu', 'fr', 'BE', 1936, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('8d3d8b18-3fdd-579b-9ea8-aac809705161', '4898e18d-a553-5bcb-8c0a-35c13bbd5022', 'Le Lotus bleu', 'fr', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('d0c09e10-6928-5d80-8a5c-515f71073cb6', '4898e18d-a553-5bcb-8c0a-35c13bbd5022', 'El loto azul', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('9b361b41-528e-5d6b-a122-ab057d8ef5af', 'Hergé', null, 'BE', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('e5c72d87-152d-5072-9a4e-62f002754080', '9b361b41-528e-5d6b-a122-ab057d8ef5af', 'creator', '4898e18d-a553-5bcb-8c0a-35c13bbd5022', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '4898e18d-a553-5bcb-8c0a-35c13bbd5022'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'bande_dessinee'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '4898e18d-a553-5bcb-8c0a-35c13bbd5022'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '4898e18d-a553-5bcb-8c0a-35c13bbd5022'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'misterio'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('35698725-38a0-5987-abd1-97a9d78b4d54', 'wikidata', 'Q76210', 'https://www.wikidata.org/wiki/Q76210', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('18b52db4-3390-5f9e-9f16-fa2410f79be8', 'tintomo-editorial', 'canonicalTitle', 'https://www.polifemo.com/libros/el-loto-azul-las-aventuras-de-tintin-5/265006/', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4ef36c46-db86-59ad-8bf2-496f8805fc02', 'tintomo-editorial', 'titles', 'https://www.polifemo.com/libros/el-loto-azul-las-aventuras-de-tintin-5/265006/', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ab3d0208-f17b-5a33-90c1-c5fca98f8c8f', 'tintomo-editorial', 'credits', 'https://www.polifemo.com/libros/el-loto-azul-las-aventuras-de-tintin-5/265006/', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e2c62535-c98a-5b72-a76b-a97e42b59696', 'tintomo-editorial', 'tradition', 'https://www.polifemo.com/libros/el-loto-azul-las-aventuras-de-tintin-5/265006/', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('170913d4-778b-5761-9fc8-8f21183b4bfa', 'tintomo-editorial', 'genres', 'https://www.polifemo.com/libros/el-loto-azul-las-aventuras-de-tintin-5/265006/', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8f336939-bdd5-57dd-a822-84ead43ae358', 'wikidata', 'firstPublishedYear', 'Q76210', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9ca37826-d1e6-58b5-89d1-f6b01d50f956', 'wikidata', 'wikidata', 'Q76210', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f13c5337-70da-5851-a841-da37e78aca09', 'tintomo-editorial', 'spanishEdition', 'https://www.polifemo.com/libros/el-loto-azul-las-aventuras-de-tintin-5/265006/', '2026-12-01T00:00:00Z', '4898e18d-a553-5bcb-8c0a-35c13bbd5022') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('3ec695a2-7b49-5484-af5a-f89245b9bdb3', 'Editorial Juventud', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('58ce9033-8b95-52b9-975f-56f1d248d1cf', 'Las aventuras de Tintín', '3ec695a2-7b49-5484-af5a-f89245b9bdb3', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('2e9f550b-3732-5b07-a581-691e676e6950', '58ce9033-8b95-52b9-975f-56f1d248d1cf', 'album', '5', 5, 'El loto azul', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('795925ab-516c-530b-a50c-7c0783835008', '2e9f550b-3732-5b07-a581-691e676e6950', '4898e18d-a553-5bcb-8c0a-35c13bbd5022', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('87779b2d-ec42-5c52-a150-d4ee2bb9a2ff', '2e9f550b-3732-5b07-a581-691e676e6950', '3ec695a2-7b49-5484-af5a-f89245b9bdb3', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2024-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2024-01-01', released_precision = 'year' where id = '87779b2d-ec42-5c52-a150-d4ee2bb9a2ff' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('c1f9f8ed-b723-54d5-8cf8-cb583ca7fbc3', '87779b2d-ec42-5c52-a150-d4ee2bb9a2ff', 'isbn13', '9788426109262', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('cea02cd6-b14b-58ba-917d-c5c0605cb49b', 'tintomo-editorial', 'isbn,publisher,year,title,pages,binding,collection', 'https://www.polifemo.com/libros/el-loto-azul-las-aventuras-de-tintin-5/265006/', '2026-12-01T00:00:00Z', '87779b2d-ec42-5c52-a150-d4ee2bb9a2ff') on conflict (id) do nothing;

-- ── 신의 탑 (tower-of-god) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('3e558940-d64b-5ee4-b979-06652b30453a', '신의 탑', 'ko', 'KR', 2010, 'ongoing', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('42b13f9b-4a39-51db-aae8-0d04f397b5b3', '3e558940-d64b-5ee4-b979-06652b30453a', '신의 탑', 'ko', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('790b5548-9878-58bc-8a93-db890aa4a3ff', '3e558940-d64b-5ee4-b979-06652b30453a', 'Tower of God', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('142ee32c-0e01-583b-b796-70b4a911c7e7', 'SIU', null, 'KR', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('3e772481-16fb-571a-89c4-43acef62f077', '142ee32c-0e01-583b-b796-70b4a911c7e7', 'creator', '3e558940-d64b-5ee4-b979-06652b30453a', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3e558940-d64b-5ee4-b979-06652b30453a'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manhwa'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3e558940-d64b-5ee4-b979-06652b30453a'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3e558940-d64b-5ee4-b979-06652b30453a'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3e558940-d64b-5ee4-b979-06652b30453a'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('830f98f2-c71e-5a1c-9b9a-0e61342b83c1', 'wikidata', 'Q487202', 'https://www.wikidata.org/wiki/Q487202', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f6b10478-9070-57c3-a39d-3802cec89054', 'tintomo-editorial', 'canonicalTitle', 'https://www.todostuslibros.com/libros/tower-of-god-1_9788411019422', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('31f61352-876f-5ce1-87e9-c65c4b6c5e98', 'tintomo-editorial', 'titles', 'https://www.todostuslibros.com/libros/tower-of-god-1_9788411019422', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7e770705-adab-53c3-aede-b1c17b75a3aa', 'tintomo-editorial', 'credits', 'https://www.todostuslibros.com/libros/tower-of-god-1_9788411019422', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('feba0b90-bb4b-5190-8a25-a3809efb9e50', 'tintomo-editorial', 'tradition', 'https://www.todostuslibros.com/libros/tower-of-god-1_9788411019422', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('779362cc-bda5-5f2a-b9ac-adaf39ba3469', 'tintomo-editorial', 'genres', 'https://www.todostuslibros.com/libros/tower-of-god-1_9788411019422', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('485e3edb-944a-5872-bc88-7276abf7425a', 'wikidata', 'firstPublishedYear', 'Q487202', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('fedca70c-c7cd-5274-a51a-790f94a746c6', 'wikidata', 'wikidata', 'Q487202', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4f105a49-2562-57bd-8628-b30b01ed16b4', 'tintomo-editorial', 'spanishEdition', 'https://www.todostuslibros.com/libros/tower-of-god-1_9788411019422', '2026-12-01T00:00:00Z', '3e558940-d64b-5ee4-b979-06652b30453a') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('151ae394-9e06-5a13-bf45-66adb990aab7', 'Panini España', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('76a1954c-36cc-5341-933b-b114ccce61d3', 'Tower of God', '151ae394-9e06-5a13-bf45-66adb990aab7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('7f0fc636-9488-5d02-9534-c73dd47502a8', '76a1954c-36cc-5341-933b-b114ccce61d3', 'volume', '1', 1, 'Tower of God 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('b3bc26ec-ffc0-533f-bdef-f58b042a7d65', '7f0fc636-9488-5d02-9534-c73dd47502a8', '3e558940-d64b-5ee4-b979-06652b30453a', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('9e6111ee-9362-54a6-8c76-071e871e9d08', '7f0fc636-9488-5d02-9534-c73dd47502a8', '151ae394-9e06-5a13-bf45-66adb990aab7', 'ES', 'es', 'paperback', 'Reedición', false, 'published', 'published', '2022-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2022-01-01', released_precision = 'year' where id = '9e6111ee-9362-54a6-8c76-071e871e9d08' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('917f90bd-6b9a-54d1-a866-9f05feb14a5d', '9e6111ee-9362-54a6-8c76-071e871e9d08', 'isbn13', '9788411019422', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('779f7299-2009-5631-95ed-ad875588fdec', 'tintomo-editorial', 'isbn,publisher,year,title,pages,binding,creators', 'https://www.todostuslibros.com/libros/tower-of-god-1_9788411019422', '2026-12-01T00:00:00Z', '9e6111ee-9362-54a6-8c76-071e871e9d08') on conflict (id) do nothing;

commit;
