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

-- ── One Piece (one-piece) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('ca51555a-fe27-5a99-89f2-e340acca94d4', 'One Piece', 'ja', 'JP', 1997, 'ongoing', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('8eaed0fe-edd4-5422-a5a5-75bdc483f7e2', 'ca51555a-fe27-5a99-89f2-e340acca94d4', 'ワンピース', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('dd228b52-f88c-5917-8b29-a5b2e40cdc09', 'ca51555a-fe27-5a99-89f2-e340acca94d4', 'One Piece', 'ja', 'romanized', false) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('ef4a00b5-5597-53f0-8c53-5d9d892fb7a8', 'ca51555a-fe27-5a99-89f2-e340acca94d4', 'One Piece', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('9fa8abe0-7e05-52f8-af73-7e55cb3ccb21', 'Eiichiro Oda', '尾田 栄一郎', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('d1a157ae-8386-5d45-bef0-c9e2fcc49412', '9fa8abe0-7e05-52f8-af73-7e55cb3ccb21', 'creator', 'ca51555a-fe27-5a99-89f2-e340acca94d4', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'ca51555a-fe27-5a99-89f2-e340acca94d4'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'ca51555a-fe27-5a99-89f2-e340acca94d4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shonen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'ca51555a-fe27-5a99-89f2-e340acca94d4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'ca51555a-fe27-5a99-89f2-e340acca94d4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'ca51555a-fe27-5a99-89f2-e340acca94d4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('78b6593c-b763-55fd-8d6d-92771ead8256', 'wikidata', 'Q28667972', 'https://www.wikidata.org/wiki/Q28667972', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e1bd047f-7a97-59f8-a928-4f41f096fbb6', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('096a17d2-311d-5da8-9f56-9d3b102355c8', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f592e4d2-f5bf-540a-a8ce-6e2aa78c4328', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('16f14ec0-e123-50ef-8e07-c6b6a91e74ca', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('78633e80-02ab-512e-a47d-2d024c42c59a', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8203f1d9-15ed-5b37-8180-9c4be853b229', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('cc7fe003-2b0a-5c41-a8a2-fa8b59c54223', 'wikidata', 'firstPublishedYear', 'Q28667972', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('687c5522-eb77-541f-a19b-d8c4f4efea59', 'wikidata', 'wikidata', 'Q28667972', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('58319c4f-0f73-5821-b2a6-878f85e24ba0', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-24T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('45f391d1-3416-5a79-8373-30659a2a29e7', 'Planeta Cómic', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('0bcbbe9c-98ba-5dc5-a07f-fbf4a17f75c6', 'One Piece nº 001', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('1dda20a6-a0ab-53fb-aa29-1cf84f83ab8c', '0bcbbe9c-98ba-5dc5-a07f-fbf4a17f75c6', 'volume', 'Nº 001', 1, 'One Piece nº 001', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('30bfdd05-a60e-5f44-9ba7-1b599fa8cb22', '1dda20a6-a0ab-53fb-aa29-1cf84f83ab8c', 'ca51555a-fe27-5a99-89f2-e340acca94d4', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('afe44bb4-bbf1-57fb-a615-54a907369a9b', '1dda20a6-a0ab-53fb-aa29-1cf84f83ab8c', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2004-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2004-01-01', released_precision = 'year' where id = 'afe44bb4-bbf1-57fb-a615-54a907369a9b' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('f1fa65ae-becb-584b-88af-e94971438156', 'afe44bb4-bbf1-57fb-a615-54a907369a9b', 'isbn13', '9788468471525', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('b38407a6-f784-55e3-9a12-3f720b6511b8', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-11-05T00:00:00Z', 'afe44bb4-bbf1-57fb-a615-54a907369a9b') on conflict (id) do nothing;

-- ── Dragon Ball (dragon-ball) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('440de1d4-822c-5577-9501-1e1716995abf', 'Dragon Ball', 'ja', 'JP', 1984, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('b4988f05-573f-5ac8-ad68-f4228a974782', '440de1d4-822c-5577-9501-1e1716995abf', 'ドラゴンボール', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('f20691bd-8e83-541c-8e43-703c9d9af4e9', '440de1d4-822c-5577-9501-1e1716995abf', 'Dragon Ball', 'ja', 'romanized', false) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('1642093a-4bdf-5558-970c-aa5da2818a0e', '440de1d4-822c-5577-9501-1e1716995abf', 'Dragon Ball', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('e24d09e5-b2d1-5b15-a5a0-f88eecbff909', '440de1d4-822c-5577-9501-1e1716995abf', 'Dragon Ball Serie Roja', 'es', 'alternative', false) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('f0810f37-89cc-5580-958b-fed197a280b0', 'Akira Toriyama', '鳥山 明', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('d6878166-dac6-5d23-85a4-bc1e21ac01b8', 'f0810f37-89cc-5580-958b-fed197a280b0', 'creator', '440de1d4-822c-5577-9501-1e1716995abf', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '440de1d4-822c-5577-9501-1e1716995abf'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '440de1d4-822c-5577-9501-1e1716995abf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shonen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '440de1d4-822c-5577-9501-1e1716995abf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '440de1d4-822c-5577-9501-1e1716995abf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '440de1d4-822c-5577-9501-1e1716995abf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'comedia'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('b4c09c07-0e63-57ac-b237-da8246c6d4a8', 'wikidata', 'Q2020', 'https://www.wikidata.org/wiki/Q2020', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b26031de-55ac-52b5-af60-d97998d74a32', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0faa1e26-e6fc-5924-b009-3b0edad60772', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0b89aebd-0fb8-551a-9bc0-6aa01001870d', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1de39a6d-781c-521c-97ef-11b8a3ff4d02', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('134f6606-01aa-5dc0-b25e-425d7475c449', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('88bfcb36-ca05-5f0d-a82c-4b23909d4436', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7075f085-57f7-5fe8-8f8c-b9513c138ddf', 'wikidata', 'firstPublishedYear', 'Q2020', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0cff9470-707b-591d-a6a5-400154c9d018', 'wikidata', 'wikidata', 'Q2020', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7db9910b-04df-5975-aba1-b49d28d9ccb3', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-24T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('45f391d1-3416-5a79-8373-30659a2a29e7', 'Planeta Cómic', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('ed859df4-eb5d-5827-b82f-ade93f673269', 'Dragon Ball Serie Roja nº 212', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('fe670397-0a7b-5c6a-a7cd-ee9c4d04c463', 'ed859df4-eb5d-5827-b82f-ade93f673269', 'issue', 'Nº 212', 212, 'Dragon Ball Serie Roja nº 212', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('6771cc83-5d66-50d3-8901-c86482b14175', 'fe670397-0a7b-5c6a-a7cd-ee9c4d04c463', '440de1d4-822c-5577-9501-1e1716995abf', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('af569253-2236-51bd-a3e1-3f1e503711fe', 'fe670397-0a7b-5c6a-a7cd-ee9c4d04c463', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2019-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2019-01-01', released_precision = 'year' where id = 'af569253-2236-51bd-a3e1-3f1e503711fe' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('ea300ade-26cf-52d9-9c44-23645e1f4843', 'af569253-2236-51bd-a3e1-3f1e503711fe', 'isbn13', '9788416889631', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('9bfec090-413a-5d81-a4ae-9c97c9f10432', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-11-05T00:00:00Z', 'af569253-2236-51bd-a3e1-3f1e503711fe') on conflict (id) do nothing;

-- ── Monster (monster) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88', 'Monster', 'ja', 'JP', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('09db7231-e0f6-5d92-8a89-598f6e27ea76', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88', 'MONSTER', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('6641fd39-46ce-5491-b5d0-8c5e9e997540', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88', 'Monster', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('2a638a3c-6dd1-5ce0-bcda-6eb03eb927ce', 'Naoki Urasawa', '浦沢 直樹', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('67029805-c91b-5f6f-a9fd-ac4cc59e27e7', '2a638a3c-6dd1-5ce0-bcda-6eb03eb927ce', 'creator', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'seinen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'misterio'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'policiaco'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6c2b7231-abff-592d-8c01-b3f00c022d9d', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-24T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c28e4e7d-4ce3-5be3-98a3-41e02a71c598', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-24T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('48291733-7f4c-559d-8cd8-45035f34ef4f', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-24T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1cd673cb-419c-5324-b5a4-c172b5fbf9f4', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-24T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('de54aaaf-21de-56df-9551-00f2cf87a0ba', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-24T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c30c64ca-a1a2-5772-a2f5-e22e76ce3188', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-24T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('579ffdf3-ac82-5644-a1c8-5837d2c9517b', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-24T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('45f391d1-3416-5a79-8373-30659a2a29e7', 'Planeta Cómic', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('24e074e1-c7e3-5565-8389-1988799e8920', 'Monster Kanzenban nº 01/09', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('040c963e-4f45-582a-8eca-fce6bfdb9eb2', '24e074e1-c7e3-5565-8389-1988799e8920', 'integral', 'Nº 01/09', 1, 'Monster Kanzenban nº 01/09', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('638d8e18-5f1c-5e08-80a1-8ddbf8f7a639', '040c963e-4f45-582a-8eca-fce6bfdb9eb2', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('df6debc4-2a8c-5ceb-adda-d5f5e7bce89e', '040c963e-4f45-582a-8eca-fce6bfdb9eb2', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2009-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2009-01-01', released_precision = 'year' where id = 'df6debc4-2a8c-5ceb-adda-d5f5e7bce89e' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('2f2187f3-a89c-5f81-9aba-c254538486d1', 'df6debc4-2a8c-5ceb-adda-d5f5e7bce89e', 'isbn13', '9788467476613', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('640ede4e-0546-527d-9833-3e27d3b70e98', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-11-05T00:00:00Z', 'df6debc4-2a8c-5ceb-adda-d5f5e7bce89e') on conflict (id) do nothing;

-- ── Nana (nana) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('5c663c96-8798-55d2-8cb0-227ed53157cf', 'Nana', 'ja', 'JP', 2000, 'hiatus', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('7661dc56-6ac9-5ee9-90b1-c1c0238df422', '5c663c96-8798-55d2-8cb0-227ed53157cf', 'NANA', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('ca9b76d8-bbf7-53d5-8ecd-5fad84af2ed4', '5c663c96-8798-55d2-8cb0-227ed53157cf', 'Nana', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('f8cefef7-79ec-56e5-b288-ecf47229eb34', 'Ai Yazawa', '矢沢 あい', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('dd39b3c2-2957-5d5a-89e5-f008ef54c5b6', 'f8cefef7-79ec-56e5-b288-ecf47229eb34', 'creator', '5c663c96-8798-55d2-8cb0-227ed53157cf', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5c663c96-8798-55d2-8cb0-227ed53157cf'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5c663c96-8798-55d2-8cb0-227ed53157cf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shojo'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5c663c96-8798-55d2-8cb0-227ed53157cf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'romance'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5c663c96-8798-55d2-8cb0-227ed53157cf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '5c663c96-8798-55d2-8cb0-227ed53157cf'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'slice_of_life'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('0e195840-928a-5d81-ab38-18bd8e896a78', 'wikidata', 'Q423658', 'https://www.wikidata.org/wiki/Q423658', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7ebc4c9c-54b8-5e1c-8000-05cbe3f86979', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('364f9f0e-e723-5a8c-a952-a3994f9a7fa7', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('732b83f2-509a-56d6-b5f0-4976739408eb', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ff03c34a-014f-5f65-99d5-4094dc06dcfe', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('59f7d7a7-ef6f-5a6d-bb9a-46d004536c8a', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6b252aae-11a0-5ed7-884f-17c0bd8ebdca', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ec7869d-ae1b-510b-af93-6dadfdb57dc7', 'wikidata', 'firstPublishedYear', 'Q423658', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('dec17c0f-240a-537f-a687-64ce4d772ea3', 'wikidata', 'wikidata', 'Q423658', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f9974066-1bf2-5094-a80b-06faa4f57cd5', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-24T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('45f391d1-3416-5a79-8373-30659a2a29e7', 'Planeta Cómic', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('b6d3b043-6456-563d-be78-272a73a2c934', 'Nana nº 01/07', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('73a91c49-9f33-58f8-ac1f-570cd01fdf3f', 'b6d3b043-6456-563d-be78-272a73a2c934', 'album', 'Nº 01/07', 1, 'Nana nº 01/07', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('aae673e7-2885-52b4-9b4c-014802ce5444', '73a91c49-9f33-58f8-ac1f-570cd01fdf3f', '5c663c96-8798-55d2-8cb0-227ed53157cf', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('ae28a93e-9786-5999-8032-53f8bbad677a', '73a91c49-9f33-58f8-ac1f-570cd01fdf3f', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'paperback', 'Reedición', false, 'published', 'published', '2025-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = 'ae28a93e-9786-5999-8032-53f8bbad677a' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('030dc086-4c2e-5966-9191-b5df6e8a08b2', 'ae28a93e-9786-5999-8032-53f8bbad677a', 'isbn13', '9788411618250', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('92695e57-e887-5857-bf5e-06949b44fe05', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-11-05T00:00:00Z', 'ae28a93e-9786-5999-8032-53f8bbad677a') on conflict (id) do nothing;

-- ── Bishōjo Senshi Sailor Moon (sailor-moon) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('54a37981-1448-53c1-aab4-1f8a509fad68', 'Bishōjo Senshi Sailor Moon', 'ja', 'JP', 1991, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('dc8454a5-6391-5e24-b8e3-ad424b010b16', '54a37981-1448-53c1-aab4-1f8a509fad68', '美少女戦士セーラームーン', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('32da58bf-a9b0-53a5-904a-a89079ce1d91', '54a37981-1448-53c1-aab4-1f8a509fad68', 'Bishōjo Senshi Sailor Moon', 'ja', 'romanized', false) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('fe499206-64b0-5786-8e40-31a656a936d2', '54a37981-1448-53c1-aab4-1f8a509fad68', 'Sailor Moon', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('8966cab4-4418-5ca1-a9ab-29e32e3340f1', 'Naoko Takeuchi', '武内 直子', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('724c11cd-5de0-5f37-8d12-f077d87a0c56', '8966cab4-4418-5ca1-a9ab-29e32e3340f1', 'creator', '54a37981-1448-53c1-aab4-1f8a509fad68', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '54a37981-1448-53c1-aab4-1f8a509fad68'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '54a37981-1448-53c1-aab4-1f8a509fad68'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shojo'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '54a37981-1448-53c1-aab4-1f8a509fad68'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '54a37981-1448-53c1-aab4-1f8a509fad68'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '54a37981-1448-53c1-aab4-1f8a509fad68'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'romance'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('e748590c-db9c-52ee-af2c-973aadb0da7f', 'wikidata', 'Q1643098', 'https://www.wikidata.org/wiki/Q1643098', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('dd5e82c3-5ff0-5c1e-ac2d-d2170d556a60', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('69bcfb15-77b3-5106-8799-681d18fe86d0', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4d6f87ca-7a98-5264-95b8-181355acb7eb', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9d3ede55-d1c5-55fa-bc52-03c4d4f01e73', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0b71a7cb-8b70-5b16-8ce7-b59108c875c3', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a43dac9e-3df7-5be2-8514-23f94d0bc3c8', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('250cdcaa-d5ec-5f43-862f-dc438d6d04f6', 'wikidata', 'firstPublishedYear', 'Q1643098', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('04fd222c-11c6-58eb-baa9-5301022ec4fc', 'wikidata', 'wikidata', 'Q1643098', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('53738004-54d6-5b65-b368-e38cf08a286a', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-24T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('6c456a73-f175-56f9-96fb-98d8aa73bed3', 'SAILOR MOON 01', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('4c052432-c172-55ed-bda7-0e3b8775c01f', '6c456a73-f175-56f9-96fb-98d8aa73bed3', 'album', 'Nº 01', 1, 'SAILOR MOON 01', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('cc6fb944-3552-5acc-8cb0-ae3211a30ea4', '4c052432-c172-55ed-bda7-0e3b8775c01f', '54a37981-1448-53c1-aab4-1f8a509fad68', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('f5ea650c-8f96-5556-ae96-9dfa1774c15b', '4c052432-c172-55ed-bda7-0e3b8775c01f', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', 'Reedición', false, 'published', 'published', '2012-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2012-01-01', released_precision = 'year' where id = 'f5ea650c-8f96-5556-ae96-9dfa1774c15b' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('1e097240-4e49-521d-a30f-3653c4e2e002', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b', 'isbn13', '9788467908688', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('5fb58538-39f9-5c7f-a4b1-4d5874369f39', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-05T00:00:00Z', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('e2f592d6-ba93-5c98-83a6-36acabbbfcdd', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/sailor_moon_2012_norma_-pretty_guardian-_1.html', '2026-11-05T00:00:00Z', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b') on conflict (id) do nothing;

-- ── Akira (akira) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', 'Akira', 'ja', 'JP', 1988, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('4d275513-c15b-5cb8-b061-769edc771d13', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', 'アキラ', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('9d25bf57-b7c0-55c7-b864-34d3f0fd33c5', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', 'Akira', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('7d91164b-2ad7-5bb5-84aa-13102275167b', 'Katsuhiro Otomo', '大友 克洋', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('a9843053-fdf7-5b7a-93fb-e0cdac90b2d9', '7d91164b-2ad7-5bb5-84aa-13102275167b', 'creator', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'seinen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'ciencia_ficcion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('b83eb185-b358-5eb2-83e2-255cb2cda3bc', 'wikidata', 'Q91486', 'https://www.wikidata.org/wiki/Q91486', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c1eceb22-c505-5ac1-b747-672df5c1b606', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8c93bc90-b549-58ad-89b1-55625398f0b7', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('60835ee0-8e10-54ac-98b9-32a96f8cabbe', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0b07302e-0d27-5dce-a3b4-6d04ed0fee87', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0dd48c04-ef7b-5942-b39e-3847386ac52c', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('379cd9a7-3e5f-5c66-8767-3c831d33a977', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('71d026db-0c1e-51a0-ae00-33410691c7b2', 'wikidata', 'firstPublishedYear', 'Q91486', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3f1f3465-a2ca-5f40-811a-db8fbbeba116', 'wikidata', 'wikidata', 'Q91486', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('daf7009e-7126-5937-bc69-add5758c539f', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-24T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('0298dda6-e325-56a6-b95b-3f0938b165d7', 'AKIRA 1. EDICIÓN ORIGINAL', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', '0298dda6-e325-56a6-b95b-3f0938b165d7', 'album', 'Nº 1', 1, 'AKIRA 1. EDICIÓN ORIGINAL', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('9c5016e6-d298-511b-8a31-0d0d6cebf560', 'ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('4b14b03d-685a-55d8-8f54-12055e908ca3', 'ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', 'Reedición', false, 'published', 'published', '2019-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2019-01-01', released_precision = 'year' where id = '4b14b03d-685a-55d8-8f54-12055e908ca3' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('f3a0fde5-7b6f-531e-ad79-415fcaa516e6', '4b14b03d-685a-55d8-8f54-12055e908ca3', 'isbn13', '9788467932560', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('727ffe15-a156-583f-af97-2f6b010cb008', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-05T00:00:00Z', '4b14b03d-685a-55d8-8f54-12055e908ca3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('e845f4c1-ee68-5ea7-8910-064fb0855cc9', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/akira_2019_norma_1.html', '2026-11-05T00:00:00Z', '4b14b03d-685a-55d8-8f54-12055e908ca3') on conflict (id) do nothing;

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

-- ── Chainsaw Man (chainsaw-man) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('d4b20140-0b93-5c36-a71a-567bcd1c0474', 'Chainsaw Man', 'ja', 'JP', 2018, 'ongoing', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('8653427b-ad40-534a-83ff-12e579933779', 'd4b20140-0b93-5c36-a71a-567bcd1c0474', 'チェンソーマン', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('4ed16a83-7dac-5de5-84ba-31c307940547', 'd4b20140-0b93-5c36-a71a-567bcd1c0474', 'Chainsaw Man', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('78dab918-68de-5049-8001-991e0610f4ca', 'Tatsuki Fujimoto', '藤本 タツキ', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('364b63a0-be6f-522f-8e61-31d634c1ba09', '78dab918-68de-5049-8001-991e0610f4ca', 'creator', 'd4b20140-0b93-5c36-a71a-567bcd1c0474', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd4b20140-0b93-5c36-a71a-567bcd1c0474'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd4b20140-0b93-5c36-a71a-567bcd1c0474'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shonen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd4b20140-0b93-5c36-a71a-567bcd1c0474'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd4b20140-0b93-5c36-a71a-567bcd1c0474'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'terror'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd4b20140-0b93-5c36-a71a-567bcd1c0474'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('852cacca-4ccb-50e6-b4c1-647f46bd8249', 'wikidata', 'Q65240543', 'https://www.wikidata.org/wiki/Q65240543', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b1f69444-281f-5c93-9a7d-110dbedbe675', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('97ad221b-ff01-584e-b95f-bf0ef7b1fe07', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('867c6e1e-8f91-55df-9f47-f721406db95c', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d1a7fb8a-6280-5c98-9d01-1c829299e8d0', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0e1d9a5c-d802-530d-87ca-10ff1536fadd', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ca1ccaf-1847-56b5-a54b-e34f11732479', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9260947a-104d-59ff-9587-2792058313c3', 'wikidata', 'firstPublishedYear', 'Q65240543', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8b6bb6c0-45cb-55d2-9c7f-016525a2da1e', 'wikidata', 'wikidata', 'Q65240543', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('2532bbb9-945a-5c63-b872-d3189bee6bac', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-24T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('1269f0b3-f694-547f-ac2b-5eda5285a43f', 'CHAINSAW MAN 1', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('faae1286-2fa7-594a-948e-3f53bc92a62a', '1269f0b3-f694-547f-ac2b-5eda5285a43f', 'volume', 'Nº 1', 1, 'CHAINSAW MAN 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('296d68f7-6580-5e87-8233-8f2ee486512e', 'faae1286-2fa7-594a-948e-3f53bc92a62a', 'd4b20140-0b93-5c36-a71a-567bcd1c0474', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('4fac335e-aca3-5495-b8a1-f6619dc37d6c', 'faae1286-2fa7-594a-948e-3f53bc92a62a', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2020-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2020-01-01', released_precision = 'year' where id = '4fac335e-aca3-5495-b8a1-f6619dc37d6c' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('12949c52-759e-5b82-a060-cfab2f541213', '4fac335e-aca3-5495-b8a1-f6619dc37d6c', 'isbn13', '9788467941159', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('a94aded7-4ef6-5aa7-b7bf-1ebad76c5c2a', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-11-05T00:00:00Z', '4fac335e-aca3-5495-b8a1-f6619dc37d6c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('7c027007-500a-5a93-9865-fabe1a5756bb', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/chainsaw_man_2020_norma_1.html', '2026-11-05T00:00:00Z', '4fac335e-aca3-5495-b8a1-f6619dc37d6c') on conflict (id) do nothing;

-- ── Kimetsu no Yaiba (kimetsu-no-yaiba) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', 'Kimetsu no Yaiba', 'ja', 'JP', 2016, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('73b03f96-4d02-5677-a21c-da41b8dd7318', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', '鬼滅の刃', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('74197afa-1145-5ff5-8e9a-b5ec30cadbf2', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', 'Kimetsu no Yaiba', 'ja', 'romanized', false) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('4cecc1cd-9170-5b06-af2b-624811e87c11', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', 'Guardianes de la noche', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('046306c4-ea3d-5abd-8001-410a0b6bdb8e', 'Koyoharu Gotouge', '吾峠 呼世晴', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('4c2af4a9-b320-5c5b-a723-79d877d4b88d', '046306c4-ea3d-5abd-8001-410a0b6bdb8e', 'creator', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shonen'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('d145ae71-9f8a-54f2-b5f0-706443a222e8', 'wikidata', 'Q24862683', 'https://www.wikidata.org/wiki/Q24862683', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c3e50eaa-68ca-5e65-8125-26c9a7912caf', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('bcb26cc7-a790-5867-b6a0-131929f639ce', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('732fbede-748c-52a0-a6a8-32fb60d77852', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('08697717-60c1-5b16-96cd-c21895c339d9', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('75ec9ee4-91d3-5624-a8d2-a88f51300c62', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c74bbf60-0b49-56f7-932a-ff8a9675ad97', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('64a7ba50-077c-5772-a3cd-cbceabde8487', 'wikidata', 'firstPublishedYear', 'Q24862683', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b91901f3-07b0-576a-9f1c-60f6db3bedb7', 'wikidata', 'wikidata', 'Q24862683', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('571a8649-a149-5ca0-b408-210fc435392b', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-24T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('351d0bb0-fb51-5670-89de-610a3d7d7c46', 'GUARDIANES DE LA NOCHE 1', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('0a863491-1182-5fde-81a4-5ecf581d3f37', '351d0bb0-fb51-5670-89de-610a3d7d7c46', 'volume', 'Nº 1', 1, 'GUARDIANES DE LA NOCHE 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('9b5f6105-2951-57ea-9103-6ea2bae1dc5f', '0a863491-1182-5fde-81a4-5ecf581d3f37', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('df19e768-3253-5055-9684-244a7d27f6a3', '0a863491-1182-5fde-81a4-5ecf581d3f37', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2023-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2023-01-01', released_precision = 'year' where id = 'df19e768-3253-5055-9684-244a7d27f6a3' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('f17465af-1002-5593-9830-e6a8873a4f24', 'df19e768-3253-5055-9684-244a7d27f6a3', 'isbn13', '9788467960969', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('fbfe97fc-a7a9-5168-9af2-a933f1837704', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-11-05T00:00:00Z', 'df19e768-3253-5055-9684-244a7d27f6a3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('66b0b2ea-b4fc-5af6-aff1-9b19081866e5', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.agapea.com/Koyoharu-Gotouge/GUARDIANES-DE-LA-NOCHE-01-CAMBIO-PVP--9788467960969-i.htm', '2026-11-05T00:00:00Z', 'df19e768-3253-5055-9684-244a7d27f6a3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('37f741a3-a8be-56fe-9872-a3db5a673c8a', 'tintomo-editorial', 'publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/guardianes_de_la_noche_2019_norma_1.html', '2026-11-05T00:00:00Z', 'df19e768-3253-5055-9684-244a7d27f6a3') on conflict (id) do nothing;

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

-- ── Fruits Basket (fruits-basket) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('3408aab9-2922-5c7e-81c2-e7c7e728b6c9', 'Fruits Basket', 'ja', 'JP', 1998, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('400ece2b-0403-5a0e-a303-48533eace3a2', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9', 'フルーツバスケット', 'ja', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('333a5789-197e-59b9-914c-30cbb730e581', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9', 'Fruits Basket', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('4196f054-1686-59ce-afb1-44eae43119f7', 'Natsuki Takaya', '高屋 奈月', 'JP', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('cb5175a8-3f29-5c20-b9a0-d69f8ef31ba5', '4196f054-1686-59ce-afb1-44eae43119f7', 'creator', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3408aab9-2922-5c7e-81c2-e7c7e728b6c9'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manga'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3408aab9-2922-5c7e-81c2-e7c7e728b6c9'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'demography' and t.slug = 'shojo'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3408aab9-2922-5c7e-81c2-e7c7e728b6c9'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'romance'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3408aab9-2922-5c7e-81c2-e7c7e728b6c9'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '3408aab9-2922-5c7e-81c2-e7c7e728b6c9'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'comedia'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('e4424417-d622-5d04-bf80-5bdd127c5e15', 'wikidata', 'Q216204', 'https://www.wikidata.org/wiki/Q216204', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d3f8c6a1-2ab2-553d-b4eb-f0ec187a7e74', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b517a1f3-6021-5fa9-bddc-57a8fdac6a44', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('11ef9ffe-8275-5434-bb44-abebe4d5440b', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('37211e59-55c4-5e0d-b6ef-c6d2e2097473', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('08a5dfb8-4077-51e6-ae6f-2fac4471f31a', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1d2d7785-929c-5364-9081-e521fd337f62', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ceeec914-a319-5d78-a146-c978e066234a', 'wikidata', 'firstPublishedYear', 'Q216204', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b5b5736d-8e5a-5ca2-beb8-87a09bd501cd', 'wikidata', 'wikidata', 'Q216204', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('57907dc5-b030-5a66-88a7-da2b98e5d6b5', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-24T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('ad12d9c3-52b4-5085-99d2-8449cba0a89a', 'FRUITS BASKET ED. COLECCIONISTA 1', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('49522cb5-fde1-5ee7-9456-f5e409564ead', 'ad12d9c3-52b4-5085-99d2-8449cba0a89a', 'volume', 'Nº 1', 1, 'FRUITS BASKET ED. COLECCIONISTA 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('3f263561-0adf-5190-be62-716e2846ddff', '49522cb5-fde1-5ee7-9456-f5e409564ead', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('afed3726-930f-5985-894b-f9af2f65f06b', '49522cb5-fde1-5ee7-9456-f5e409564ead', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2017-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2017-01-01', released_precision = 'year' where id = 'afed3726-930f-5985-894b-f9af2f65f06b' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('24244c1d-7185-541d-9a04-bba5533d1a33', 'afed3726-930f-5985-894b-f9af2f65f06b', 'isbn13', '9788467928150', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('4f6452ed-c09e-5027-8469-86252647489d', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-05T00:00:00Z', 'afed3726-930f-5985-894b-f9af2f65f06b') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('8259dc32-c0ac-56d8-bfdd-7a5fb1178e1e', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-fruits-basket-ed-coleccionista-1/9788467928150/5803431', '2026-11-05T00:00:00Z', 'afed3726-930f-5985-894b-f9af2f65f06b') on conflict (id) do nothing;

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

-- ── The Walking Dead (the-walking-dead) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 'The Walking Dead', 'en', 'US', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('98223cd0-e085-535e-9855-03eb5cd7fefb', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 'The Walking Dead', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('f373b404-8f7e-56f4-83d5-3cc6395350dc', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 'The Walking Dead', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('c70bba05-4645-5ff6-9aad-e7357f69d90f', 'Robert Kirkman', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('de5347bb-fd51-525b-a82a-a9abcc770bae', 'c70bba05-4645-5ff6-9aad-e7357f69d90f', 'writer', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('50ca9930-0328-5002-bda5-69fff217983c', 'Tony Moore', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('daa565eb-98fa-57d0-a430-ee7b19aae197', '50ca9930-0328-5002-bda5-69fff217983c', 'artist', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 2) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('5372eae4-0e48-5ace-96c8-d8f7799fb82b', 'Charlie Adlard', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('89ed9c26-e04b-5d78-8fbb-28f66b831ee0', '5372eae4-0e48-5ace-96c8-d8f7799fb82b', 'artist', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 3) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'terror'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d095eec9-68d9-5dad-932d-0bc53c9a0f63', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-11-24T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5318f8e0-6bbd-58bf-bb53-bd8fcd09ecfb', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-11-24T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8de10a90-6ce8-51d4-b58d-4cec6d7d5ee8', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-11-24T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b3a78909-bc9e-576c-9747-101d6deba350', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-11-24T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('22dbaec3-7f54-571e-bd7d-e4c1747657f2', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-11-24T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e8e2fb86-d335-5389-8e1f-cc329e3b3e38', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-11-24T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('45f391d1-3416-5a79-8373-30659a2a29e7', 'Planeta Cómic', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('bebf41d1-c38a-53c4-b8cf-27eb5b2ee221', 'The Walking Dead nº 01/08', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('997e1c2b-06e1-526f-ac2d-6db228ac41a7', 'bebf41d1-c38a-53c4-b8cf-27eb5b2ee221', 'integral', 'nº 01/08', 1, 'The Walking Dead nº 01/08', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('4c49a35e-0b49-55c3-b0a9-d58aac56f28d', '997e1c2b-06e1-526f-ac2d-6db228ac41a7', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('beafcab5-3153-5ef0-804e-2e7074dc9e9f', '997e1c2b-06e1-526f-ac2d-6db228ac41a7', '45f391d1-3416-5a79-8373-30659a2a29e7', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2025-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = 'beafcab5-3153-5ef0-804e-2e7074dc9e9f' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('e2b1e908-580d-5827-a31a-1b7949c35938', 'beafcab5-3153-5ef0-804e-2e7074dc9e9f', 'isbn13', '9788410471108', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('acec8620-b9ad-5d06-ae48-8280f8a8ba51', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-11-05T00:00:00Z', 'beafcab5-3153-5ef0-804e-2e7074dc9e9f') on conflict (id) do nothing;

-- ── Invincible (invincible) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('feafc378-9c21-5743-bc8b-5ff51cf01fa2', 'Invincible', 'en', 'US', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('1090099e-d22b-558c-ad00-466e6c3b865c', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2', 'Invincible', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('c298daba-8e05-5bf8-be78-71fff0887dec', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2', 'Invencible', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('c70bba05-4645-5ff6-9aad-e7357f69d90f', 'Robert Kirkman', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('43730b92-128e-5c68-a4b1-09ae5ba15b2e', 'c70bba05-4645-5ff6-9aad-e7357f69d90f', 'writer', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('7bb132fc-52e4-562a-abef-807a352ce3ab', 'Ryan Ottley', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('27d8237a-4230-5000-9487-f3826070c1ae', '7bb132fc-52e4-562a-abef-807a352ce3ab', 'artist', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'feafc378-9c21-5743-bc8b-5ff51cf01fa2'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'feafc378-9c21-5743-bc8b-5ff51cf01fa2'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'superheroes'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'feafc378-9c21-5743-bc8b-5ff51cf01fa2'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ee6ecd27-b695-56bd-a4e7-4dd9ef986888', 'tintomo-editorial', 'canonicalTitle', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-11-24T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4a898ae9-713a-555d-8536-cf44f4c1559e', 'tintomo-editorial', 'titles', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-11-24T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a969a2f4-948c-52e7-a9b7-822d6a7d7e78', 'tintomo-editorial', 'credits', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-11-24T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('165eb50e-8a9d-5413-8cb0-8ad416919dde', 'tintomo-editorial', 'tradition', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-11-24T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5ccf5bf4-d7fb-5952-a403-0f792b320554', 'tintomo-editorial', 'genres', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-11-24T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('2cac2983-9a3a-5e4e-b00c-2252f6df0c71', 'tintomo-editorial', 'spanishEdition', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-11-24T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('dbb74f62-8098-57b3-82b0-1f9868f63bfd', 'Aleta Ediciones', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('96deea51-317c-50c4-8ca8-e566cefb29de', 'Invencible', 'dbb74f62-8098-57b3-82b0-1f9868f63bfd', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('dbe3a0e8-2b66-59bb-a833-a1b4240526b3', '96deea51-317c-50c4-8ca8-e566cefb29de', 'volume', 'nº 6', 6, 'Invencible 6. El primero de la clase', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('08e87b83-b890-5ac6-8bdf-a59fbe4508e4', 'dbe3a0e8-2b66-59bb-a833-a1b4240526b3', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('a84232cf-625d-53f8-9196-f1a888b26bd0', 'dbe3a0e8-2b66-59bb-a833-a1b4240526b3', 'dbb74f62-8098-57b3-82b0-1f9868f63bfd', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2007-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2007-01-01', released_precision = 'year' where id = 'a84232cf-625d-53f8-9196-f1a888b26bd0' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('fdd066c1-92e2-5377-85b1-c3c4288c63f1', 'a84232cf-625d-53f8-9196-f1a888b26bd0', 'isbn13', '9788496587465', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('30f6a06b-9bc0-56f4-a22d-f05f6c21d274', 'a84232cf-625d-53f8-9196-f1a888b26bd0', 'isbn10', '8496587460', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('a16d6b74-8ca5-532d-bef3-1a03efd48c57', 'tintomo-editorial', 'isbn13,isbn10,title,publisher,year,format', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-11-14T00:00:00Z', 'a84232cf-625d-53f8-9196-f1a888b26bd0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('672bcf52-51a3-57da-9def-01702e9f29cb', 'tintomo-editorial', 'title,publisher,creators,original_title', 'https://catalogo.bne.es/discovery/search?vid=34BNE_INST:CATALOGO', '2026-11-14T00:00:00Z', 'a84232cf-625d-53f8-9196-f1a888b26bd0') on conflict (id) do nothing;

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

-- ── Batman: Year One (batman-year-one) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('d427e830-57df-547c-9d74-cfa79ba9afd4', 'Batman: Year One', 'en', 'US', 1987, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('69608f7c-8ec4-55b3-adbd-67f1a3fad08f', 'd427e830-57df-547c-9d74-cfa79ba9afd4', 'Batman: Year One', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('1d9d4586-ebbc-5b83-82c8-d04f160f1072', 'd427e830-57df-547c-9d74-cfa79ba9afd4', 'Batman: Año Uno', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('a2b1696f-2076-5e45-8fa6-f1eed8267055', 'Frank Miller', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('ec0aeb33-931c-5291-906e-838961b4ba14', 'a2b1696f-2076-5e45-8fa6-f1eed8267055', 'writer', 'd427e830-57df-547c-9d74-cfa79ba9afd4', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('f0af5a86-e437-5db0-9526-036096296de2', 'David Mazzucchelli', null, 'US', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('b26e888c-f630-5a75-be88-6a89c7cb7710', 'f0af5a86-e437-5db0-9526-036096296de2', 'artist', 'd427e830-57df-547c-9d74-cfa79ba9afd4', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd427e830-57df-547c-9d74-cfa79ba9afd4'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_us'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd427e830-57df-547c-9d74-cfa79ba9afd4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'superheroes'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd427e830-57df-547c-9d74-cfa79ba9afd4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'policiaco'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('73949def-91b3-586b-9936-92fed9c48b6a', 'wikidata', 'Q383811', 'https://www.wikidata.org/wiki/Q383811', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b66032b5-0cd2-55cf-ba26-49af11d383f5', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('df8c4dfa-7770-5920-a43e-0b4cdeab1a28', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('965bca15-dc71-5ab6-8f12-9a9e4d6ebaeb', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('fcaf14a0-1497-5bf5-8841-d82b4ed87488', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('55fbcb66-1499-54bc-8658-cb1cd10ac242', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4fa00563-21be-5b7a-bd9b-65642a2b81a3', 'wikidata', 'firstPublishedYear', 'Q383811', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3aab6468-d161-55df-8c92-c48cefa9d160', 'wikidata', 'wikidata', 'Q383811', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('22aa3537-1e46-5282-9f01-443d8809511f', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-11-24T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('5c2736e9-2834-5e0f-af7a-cfeee87073c9', 'ECC Ediciones', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('6009c8f4-5d8f-5016-b9fd-52a983536b23', 'Batman: Año Uno (Edición Deluxe)', '5c2736e9-2834-5e0f-af7a-cfeee87073c9', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('826955df-d14e-5287-8321-9f9f5a3c5213', '6009c8f4-5d8f-5016-b9fd-52a983536b23', 'album', null, null, 'Batman: Año Uno (Edición Deluxe)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('99d4103a-792e-56dc-8665-ad9e1b34dbf9', '826955df-d14e-5287-8321-9f9f5a3c5213', 'd427e830-57df-547c-9d74-cfa79ba9afd4', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9', '826955df-d14e-5287-8321-9f9f5a3c5213', '5c2736e9-2834-5e0f-af7a-cfeee87073c9', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2017-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2017-01-01', released_precision = 'year' where id = '823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('6bb6c4c6-8b3f-5b04-92d3-55cc99462382', '823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9', 'isbn13', '9788417176136', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('597fcef8-59c1-5851-8972-747971c1e225', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-11-05T00:00:00Z', '823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('35795589-c3f1-5f8d-bb59-5dbabadc9d08', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-batman-ano-uno-edicion-deluxe/9788417176136/5752059', '2026-11-05T00:00:00Z', '823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('fec2803d-6866-5f6e-b54a-fa3bbe3e6b92', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.agapea.com/libros/x-9788417176136-i.htm', '2026-11-05T00:00:00Z', '823ac228-1aaf-5c5a-b1b2-cdf5334bb8e9') on conflict (id) do nothing;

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

-- ── Blacksad (blacksad) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('9c72c0c5-c6a0-5a3c-8901-954192296599', 'Blacksad', 'fr', 'FR', 2000, 'ongoing', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('6dafe9a3-bbb1-519b-8dff-68923a3111a0', '9c72c0c5-c6a0-5a3c-8901-954192296599', 'Blacksad', 'fr', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('c59144d1-55a0-52dc-89b6-40bd09c8908f', '9c72c0c5-c6a0-5a3c-8901-954192296599', 'Blacksad', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('4b499d7f-6bfc-5557-bd88-f553dc9e44e2', 'Juan Díaz Canales', null, 'ES', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('4649d4b3-8649-5591-be7f-0ce585ab6ec3', '4b499d7f-6bfc-5557-bd88-f553dc9e44e2', 'writer', '9c72c0c5-c6a0-5a3c-8901-954192296599', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('18641bb2-70bb-5bdb-ab37-def088246522', 'Juanjo Guarnido', null, 'ES', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('43aeca46-8767-5f16-aabb-42fc31fa4d15', '18641bb2-70bb-5bdb-ab37-def088246522', 'artist', '9c72c0c5-c6a0-5a3c-8901-954192296599', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9c72c0c5-c6a0-5a3c-8901-954192296599'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'bande_dessinee'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9c72c0c5-c6a0-5a3c-8901-954192296599'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'policiaco'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9c72c0c5-c6a0-5a3c-8901-954192296599'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('85562086-c7b3-55fe-94cd-26d74ec50a03', 'wikidata', 'Q29626', 'https://www.wikidata.org/wiki/Q29626', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6eebad40-d8e2-597e-ae9f-203c5b454fef', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b9566566-a8c9-5642-b608-a317a221f27b', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0595f178-5e4f-5ae0-8c38-050e0a5dff5a', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7755d3e8-a1fa-58d6-a7fe-518a98a2ac69', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('bec41814-d39b-54c6-8ad6-7a6e03f0d3a1', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a51be986-ab52-5f16-93af-03a3fcdd91d7', 'wikidata', 'firstPublishedYear', 'Q29626', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d6a8ce5a-93b0-55f9-addf-3f30c455e145', 'wikidata', 'wikidata', 'Q29626', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a6a394f9-629e-5532-8aa6-de5e5132e619', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-11-24T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('2922a74f-64e8-5135-9f77-61ee3642ab3c', 'Blacksad 01: Un lugar entre las sombras', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('719502cf-e89a-5c63-a97b-d2222f7e4196', '2922a74f-64e8-5135-9f77-61ee3642ab3c', 'album', 'Tomo 1', 1, 'Blacksad 01: Un lugar entre las sombras', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('2dc4e376-3cc5-5295-a5d5-411b8d77f327', '719502cf-e89a-5c63-a97b-d2222f7e4196', '9c72c0c5-c6a0-5a3c-8901-954192296599', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('8a26df0d-4f5e-5d80-8621-b47c87203a38', '719502cf-e89a-5c63-a97b-d2222f7e4196', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2023-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2023-01-01', released_precision = 'year' where id = '8a26df0d-4f5e-5d80-8621-b47c87203a38' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('9de9e6a8-37d1-5bcf-a11c-4c96d1c26a1d', '8a26df0d-4f5e-5d80-8621-b47c87203a38', 'isbn13', '9788467961898', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('14fac800-bdf7-5199-8c03-8efe22e8a018', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-11-05T00:00:00Z', '8a26df0d-4f5e-5d80-8621-b47c87203a38') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('22bc7a99-1d09-5033-8999-1e2c1d104853', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com.co/libro-blacksad-1-un-lugar-entre-las-sombras/9788467961898/13691468', '2026-11-05T00:00:00Z', '8a26df0d-4f5e-5d80-8621-b47c87203a38') on conflict (id) do nothing;

-- ── Una ballata del mare salato (corto-maltes-balada) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('1a643b3d-36ab-56bf-b974-6d504525a6e4', 'Una ballata del mare salato', 'it', 'IT', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('39057670-8ef4-54dc-bdfd-814aef5a6199', '1a643b3d-36ab-56bf-b974-6d504525a6e4', 'Una ballata del mare salato', 'it', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('b36a7e6c-09bf-529c-9360-0e99806bc0d7', '1a643b3d-36ab-56bf-b974-6d504525a6e4', 'Corto Maltés. La balada del mar salado', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('57a8b1b2-1eb5-5ee6-8c9d-845867ddd7b7', 'Hugo Pratt', null, 'IT', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('691afee3-171c-5dba-89c4-1a807ded543a', '57a8b1b2-1eb5-5ee6-8c9d-845867ddd7b7', 'creator', '1a643b3d-36ab-56bf-b974-6d504525a6e4', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1a643b3d-36ab-56bf-b974-6d504525a6e4'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'fumetto'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1a643b3d-36ab-56bf-b974-6d504525a6e4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '1a643b3d-36ab-56bf-b974-6d504525a6e4'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('c7c34e73-1feb-5d10-83d7-98afe4df2b2f', 'wikidata', 'Q3206375', 'https://www.wikidata.org/wiki/Q3206375', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('43b37c04-536d-53f2-b7b3-680e71ac103a', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-24T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('94f5e8b1-fc66-55f5-94d5-f81acd9e7b7a', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-24T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1f769f58-eb76-5787-9357-2f575394118a', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-24T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('43f56900-3b9b-5930-a88c-2de2baca26aa', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-24T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6840a6ac-b15a-5040-b591-88322f475f78', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-24T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d2c5379e-5d9c-5f69-b1e5-645e7adcc3be', 'wikidata', 'wikidata', 'Q3206375', '2026-11-24T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('cdc04772-ca52-51ac-b273-3c795924c70b', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-24T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('8c1394e2-0b68-544a-a62c-d7bacaf2573b', 'Corto Maltés 01: La balada del mar salado', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('69d49639-e707-54eb-9ff4-663fdd752aeb', '8c1394e2-0b68-544a-a62c-d7bacaf2573b', 'album', 'Tomo 1', 1, 'Corto Maltés 01: La balada del mar salado', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('4f5d5ab5-2345-56fc-aa92-f43d9c71e1db', '69d49639-e707-54eb-9ff4-663fdd752aeb', '1a643b3d-36ab-56bf-b974-6d504525a6e4', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('a9594005-f227-55ba-8296-4c82a51f17b8', '69d49639-e707-54eb-9ff4-663fdd752aeb', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2019-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2019-01-01', released_precision = 'year' where id = 'a9594005-f227-55ba-8296-4c82a51f17b8' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('e9f887f2-53d6-5b06-82f8-0f310ae216cb', 'a9594005-f227-55ba-8296-4c82a51f17b8', 'isbn13', '9788467935820', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('168c07fd-d5f7-5ab9-92cb-41056299cbb1', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-05T00:00:00Z', 'a9594005-f227-55ba-8296-4c82a51f17b8') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('ca0b94a8-1545-5e0d-840e-a64accb14704', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-corto-maltes-la-balada-del-mar-salado-ed-blanco-y-negro/9788467935820/9207070', '2026-11-05T00:00:00Z', 'a9594005-f227-55ba-8296-4c82a51f17b8') on conflict (id) do nothing;

-- ── Astérix le Gaulois (asterix-le-gaulois) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('80590e85-52e6-5c03-8463-469619ead3fc', 'Astérix le Gaulois', 'fr', 'FR', 1959, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('acf3ab0a-7ae6-57b7-85a9-ea79ac79793f', '80590e85-52e6-5c03-8463-469619ead3fc', 'Astérix le Gaulois', 'fr', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('25685d42-2c4a-504d-9ef6-1f86a5aec686', '80590e85-52e6-5c03-8463-469619ead3fc', 'Astérix el galo', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('950420a2-655b-54df-ac87-166f42f73e92', 'René Goscinny', null, 'FR', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('1102ba0c-0d4e-5cb4-b35c-b63092ac30dc', '950420a2-655b-54df-ac87-166f42f73e92', 'writer', '80590e85-52e6-5c03-8463-469619ead3fc', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('e1f7ab37-bddb-56ce-b164-9c246157da8f', 'Albert Uderzo', null, 'FR', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('4c393b82-ff8e-58ee-adab-41f14a91f07f', 'e1f7ab37-bddb-56ce-b164-9c246157da8f', 'artist', '80590e85-52e6-5c03-8463-469619ead3fc', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '80590e85-52e6-5c03-8463-469619ead3fc'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'bande_dessinee'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '80590e85-52e6-5c03-8463-469619ead3fc'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'comedia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '80590e85-52e6-5c03-8463-469619ead3fc'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '80590e85-52e6-5c03-8463-469619ead3fc'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('3b0c19a0-c8cb-50cf-8014-e4e5b88e72e2', 'wikidata', 'Q42490', 'https://www.wikidata.org/wiki/Q42490', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ec32cc0-3128-5ee4-83e3-07033e947408', 'tintomo-editorial', 'canonicalTitle', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ed3f91c9-1829-552b-a362-550b09d88c94', 'tintomo-editorial', 'titles', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('62042a66-8472-5c19-9b4b-bdeb557826cc', 'tintomo-editorial', 'credits', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('453e62bc-bc2f-536a-b385-06b1f6336439', 'tintomo-editorial', 'tradition', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('217d8323-926a-56f3-9255-95265894aa7a', 'tintomo-editorial', 'genres', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f1070d14-d705-5630-86f7-23ee963b7a7a', 'wikidata', 'firstPublishedYear', 'Q42490', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5074665a-e3e2-51e5-b199-17bcee2e29d8', 'wikidata', 'wikidata', 'Q42490', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e8d97fc0-1993-5339-8b8e-ea241a012f96', 'tintomo-editorial', 'spanishEdition', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-11-24T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('88959a9d-9d36-5c06-8acc-a4b0f00726b8', 'Salvat', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('fbe12d6e-d7b2-51b4-b457-a2f2dba096c2', 'Astérix el galo (Edición 2024)', '88959a9d-9d36-5c06-8acc-a4b0f00726b8', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('375c4f80-b3b8-52d3-9e4f-944f7eecb431', 'fbe12d6e-d7b2-51b4-b457-a2f2dba096c2', 'album', 'Tomo 1', 1, 'Astérix el galo (Edición 2024)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('869994a5-caf3-5569-978e-0001440da509', '375c4f80-b3b8-52d3-9e4f-944f7eecb431', '80590e85-52e6-5c03-8463-469619ead3fc', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('f901f1c5-9188-577e-b9bd-8fd6872b233c', '375c4f80-b3b8-52d3-9e4f-944f7eecb431', '88959a9d-9d36-5c06-8acc-a4b0f00726b8', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2024-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2024-01-01', released_precision = 'year' where id = 'f901f1c5-9188-577e-b9bd-8fd6872b233c' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('61225bd9-5e8c-5d7c-b54e-c01847b919cb', 'f901f1c5-9188-577e-b9bd-8fd6872b233c', 'isbn13', '9788469642863', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('9d889853-6c6e-5ccf-9d41-edc98b860d25', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-11-05T00:00:00Z', 'f901f1c5-9188-577e-b9bd-8fd6872b233c') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('42ba5f70-02f8-5354-a2cf-e3b503687eb1', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.polifemo.com/libros/asterix-el-galo-edicion-2024-asterix-1/283137/', '2026-11-05T00:00:00Z', 'f901f1c5-9188-577e-b9bd-8fd6872b233c') on conflict (id) do nothing;

-- ── Persepolis (persepolis) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('77e7c32b-b740-562b-b9ed-6274a18d3799', 'Persepolis', 'fr', 'FR', 2000, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('c57a7708-ce98-5f7e-8d01-756a5e5fc9bd', '77e7c32b-b740-562b-b9ed-6274a18d3799', 'Persepolis', 'fr', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('3bf44d5d-5568-50cc-aa50-9195e08a5f50', '77e7c32b-b740-562b-b9ed-6274a18d3799', 'Persépolis', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('71dc3d08-7da1-50fc-bb82-1132a71d8443', 'Marjane Satrapi', null, null, false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('1f3e4529-eb81-5e62-93a5-8ffae6ef759f', '71dc3d08-7da1-50fc-bb82-1132a71d8443', 'creator', '77e7c32b-b740-562b-b9ed-6274a18d3799', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '77e7c32b-b740-562b-b9ed-6274a18d3799'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'bande_dessinee'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '77e7c32b-b740-562b-b9ed-6274a18d3799'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '77e7c32b-b740-562b-b9ed-6274a18d3799'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('37530820-bfc7-5e6d-ac26-e0b1658d66ac', 'wikidata', 'Q756604', 'https://www.wikidata.org/wiki/Q756604', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('67d270fe-038d-5a0a-b680-133c897832db', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('82397a98-cb38-51b3-b860-f9e9beafb8e9', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4ddb08c7-8f7a-5ddc-afea-70a065dec01d', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9f2c0a92-f4e9-5f25-84ec-4dd5163b0210', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3a8d6c0c-5177-5529-b3cf-caf56e74b747', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('42dd6548-acbf-5994-9800-63a3563c85b3', 'wikidata', 'firstPublishedYear', 'Q756604', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('36e30ef7-7ba3-51a0-ac53-0b534c5db879', 'wikidata', 'wikidata', 'Q756604', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ce25ee41-4467-52b2-b22b-ea71c1a090ad', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-11-24T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('69e355c8-04a8-5725-a906-370f4004b25d', 'Reservoir Books', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('13bffbf9-38c6-5bf8-8be4-f7938b0cc6ce', 'Persépolis', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('3d98dbd9-dbe2-5a6f-babc-757dd773ff0e', '13bffbf9-38c6-5bf8-8be4-f7938b0cc6ce', 'integral', null, null, 'Persépolis', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('815cc02b-801b-50b2-a938-f2b776125768', '3d98dbd9-dbe2-5a6f-babc-757dd773ff0e', '77e7c32b-b740-562b-b9ed-6274a18d3799', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('270cc1ce-1ce7-5dcd-a857-3720bf609dfc', '3d98dbd9-dbe2-5a6f-babc-757dd773ff0e', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2020-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2020-01-01', released_precision = 'year' where id = '270cc1ce-1ce7-5dcd-a857-3720bf609dfc' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('145c60a3-3dbf-5e0a-bc52-793de6e53981', '270cc1ce-1ce7-5dcd-a857-3720bf609dfc', 'isbn13', '9788417910143', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('0f8c0f39-9f43-5bd7-9120-89b2152398d5', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-11-05T00:00:00Z', '270cc1ce-1ce7-5dcd-a857-3720bf609dfc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('6c873102-cd6b-5c24-8a03-ee2c98aa1d48', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.marcialpons.es/libros/persepolis/9788417910143/', '2026-11-05T00:00:00Z', '270cc1ce-1ce7-5dcd-a857-3720bf609dfc') on conflict (id) do nothing;

-- ── Judge Dredd: Dredd vs. Death (judge-dredd-vs-death) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('d817efb7-2062-50a9-a3b4-83526a41e788', 'Judge Dredd: Dredd vs. Death', 'en', 'GB', null, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('1d6fd759-d44f-55a1-a870-a7a619a9a7cb', 'd817efb7-2062-50a9-a3b4-83526a41e788', 'Judge Dredd: Dredd vs. Death', 'en', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('9416744f-d602-5edd-b408-5cfbe3064e34', 'd817efb7-2062-50a9-a3b4-83526a41e788', 'Juez Dredd: Dredd vs Muerte', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('19abdde3-b5f6-5c34-98c1-88ad2172b37b', 'John Wagner', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('ba0a3402-7014-54c3-8ec5-a68fa8218dc2', '19abdde3-b5f6-5c34-98c1-88ad2172b37b', 'writer', 'd817efb7-2062-50a9-a3b4-83526a41e788', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('0a6b0db7-130f-54e0-afc4-46940d5b7193', 'Alan Grant', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('07a111c0-a2ec-5acf-8ca6-5b142288cf75', '0a6b0db7-130f-54e0-afc4-46940d5b7193', 'writer', 'd817efb7-2062-50a9-a3b4-83526a41e788', 2) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('20bd4892-86eb-56fe-9a48-0648dd80e58a', 'Brian Bolland', null, 'GB', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('71136683-83f5-578d-ba18-785fd84bade4', '20bd4892-86eb-56fe-9a48-0648dd80e58a', 'artist', 'd817efb7-2062-50a9-a3b4-83526a41e788', 3) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd817efb7-2062-50a9-a3b4-83526a41e788'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_british'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd817efb7-2062-50a9-a3b4-83526a41e788'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'ciencia_ficcion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select 'd817efb7-2062-50a9-a3b4-83526a41e788'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('97aa2283-d687-5463-97fe-03a4f398279b', 'tintomo-editorial', 'canonicalTitle', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-11-24T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ba55298-f1fa-54d8-a755-28206692e171', 'tintomo-editorial', 'titles', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-11-24T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ba9263f9-9bc1-5e44-be4c-cd0a7e8777b7', 'tintomo-editorial', 'credits', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-11-24T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('733780e9-82d9-52d6-85ab-9e36c3477776', 'tintomo-editorial', 'tradition', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-11-24T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e20b205e-86ad-557c-826a-bcbf4e8c2a08', 'tintomo-editorial', 'genres', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-11-24T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ffe0b8c-5067-51a7-9d7a-9b18264ac3a7', 'tintomo-editorial', 'spanishEdition', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-11-24T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('195d4f1f-f67f-52aa-b90a-3bded1c8af1a', 'Dolmen Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('1a9cee26-f2e0-5c47-ad2b-d311572c3cee', 'Juez Dredd: Dredd vs Muerte', '195d4f1f-f67f-52aa-b90a-3bded1c8af1a', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('fc245594-505c-5676-9cbf-6ca1cebb0336', '1a9cee26-f2e0-5c47-ad2b-d311572c3cee', 'omnibus', null, null, 'Juez Dredd: Dredd vs Muerte', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('b6242a8a-170a-5727-bad4-8a23e246d655', 'fc245594-505c-5676-9cbf-6ca1cebb0336', 'd817efb7-2062-50a9-a3b4-83526a41e788', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('7f511225-45f1-5375-8781-6828587bb0d0', 'fc245594-505c-5676-9cbf-6ca1cebb0336', '195d4f1f-f67f-52aa-b90a-3bded1c8af1a', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2023-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2023-01-01', released_precision = 'year' where id = '7f511225-45f1-5375-8781-6828587bb0d0' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('8e85ea98-52bc-5643-8955-212d18e6dfcf', '7f511225-45f1-5375-8781-6828587bb0d0', 'isbn13', '9788419740885', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('5b7738ea-f12e-5a46-b6fb-b79e0f385090', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-11-05T00:00:00Z', '7f511225-45f1-5375-8781-6828587bb0d0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('ae2e0e03-4c88-5c00-82cd-2eb5a87bb675', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/juez_dredd_2023_dolmen_-vs_muerte-.html', '2026-11-05T00:00:00Z', '7f511225-45f1-5375-8781-6828587bb0d0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('5b7ae484-fbbf-5836-85db-bc6dbee87fb5', 'tintomo-editorial', 'isbn,year,creators,title', 'https://www.casadellibro.com/libro-juez-dredd-dredd-vs-muerte/9788419740885/14331571', '2026-11-05T00:00:00Z', '7f511225-45f1-5375-8781-6828587bb0d0') on conflict (id) do nothing;

-- ── Paracuellos (paracuellos) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('9d4cf996-3010-51d7-9fe8-28402f646c31', 'Paracuellos', 'es', 'ES', 1975, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('33904f11-2e06-5e33-aa2c-025861d65051', '9d4cf996-3010-51d7-9fe8-28402f646c31', 'Paracuellos', 'es', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('65112435-31af-579d-b08b-e60d57ba0b4b', 'Carlos Giménez', null, 'ES', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('854b0ce7-267f-5786-8b99-4a306d7ebee5', '65112435-31af-579d-b08b-e60d57ba0b4b', 'creator', '9d4cf996-3010-51d7-9fe8-28402f646c31', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9d4cf996-3010-51d7-9fe8-28402f646c31'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_spanish'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9d4cf996-3010-51d7-9fe8-28402f646c31'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'historico'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '9d4cf996-3010-51d7-9fe8-28402f646c31'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'drama'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('3aafc944-869f-5544-8cae-0e509afc1ad2', 'wikidata', 'Q3363218', 'https://www.wikidata.org/wiki/Q3363218', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('bb0ba6a8-7140-5892-b8cb-a223c724073d', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('417f51b7-88a0-5599-aef5-8ce74abef150', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('cc76e017-3b71-5540-9370-9e62467c3790', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d8a86733-a3d6-5219-b30b-5bd1e1dea9aa', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('54186607-bbde-5326-bc36-8770c6d02484', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4bc8f100-b9d5-5860-9735-5ed5f7ff066a', 'wikidata', 'firstPublishedYear', 'Q3363218', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b1bb992b-42d1-5e76-b61d-9d525864429c', 'wikidata', 'wikidata', 'Q3363218', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3902626f-f947-5fd1-9f57-5f8499205e33', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-24T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('69e355c8-04a8-5725-a906-370f4004b25d', 'Reservoir Books', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('64b860ad-55a4-51d4-90cf-243553f0033a', 'Paracuellos (edición total)', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('6d29217c-8871-5b0d-a723-6fd82e7ca9bf', '64b860ad-55a4-51d4-90cf-243553f0033a', 'integral', null, null, 'Paracuellos (edición total)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('019ebc6d-84fc-5872-957f-c1fcabce8626', '6d29217c-8871-5b0d-a723-6fd82e7ca9bf', '9d4cf996-3010-51d7-9fe8-28402f646c31', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('e5882c31-d043-5181-a329-404d3ab114f0', '6d29217c-8871-5b0d-a723-6fd82e7ca9bf', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', null, 'Reedición', false, 'published', 'published', '2025-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = 'e5882c31-d043-5181-a329-404d3ab114f0' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('ee32b598-6bba-544d-8e3e-b3d704117d4d', 'e5882c31-d043-5181-a329-404d3ab114f0', 'isbn13', '9788410352681', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('2e67b692-e7cf-5c97-9dd1-60b915507327', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-05T00:00:00Z', 'e5882c31-d043-5181-a329-404d3ab114f0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('0d5d8cf8-5dab-5f9b-9eb1-de87fcfc4ecf', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-paracuellos-edicion-total/9788410352681/16801526', '2026-11-05T00:00:00Z', 'e5882c31-d043-5181-a329-404d3ab114f0') on conflict (id) do nothing;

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

-- ── El sulfato atómico (mortadelo-sulfato-atomico) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('79e22793-2417-59da-bf48-c54710f879ae', 'El sulfato atómico', 'es', 'ES', 1969, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('a63fc74d-b4b9-56e1-8e05-7b849263387c', '79e22793-2417-59da-bf48-c54710f879ae', 'El sulfato atómico', 'es', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('729768f4-c39b-5190-b387-844632b709b6', '79e22793-2417-59da-bf48-c54710f879ae', 'Mortadelo y Filemón. El sulfato atómico', 'es', 'alternative', false) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('f49d5e9d-5a09-53e5-a40e-ced592947d80', 'Francisco Ibáñez', null, 'ES', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('8dfb03d9-e57d-5a98-9b10-24bb21d651a9', 'f49d5e9d-5a09-53e5-a40e-ced592947d80', 'creator', '79e22793-2417-59da-bf48-c54710f879ae', 1) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '79e22793-2417-59da-bf48-c54710f879ae'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'comic_spanish'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '79e22793-2417-59da-bf48-c54710f879ae'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'comedia'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '79e22793-2417-59da-bf48-c54710f879ae'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'aventura'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('70cc54cf-f4a7-594c-be07-8077a916a684', 'wikidata', 'Q3729233', 'https://www.wikidata.org/wiki/Q3729233', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0ad2afaa-7a32-5ac8-aa81-296861f15d10', 'tintomo-editorial', 'canonicalTitle', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('95c89a38-7f2d-5ecb-9152-f23fed3cdb8c', 'tintomo-editorial', 'titles', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('543a7e5a-1899-529e-8d55-98c67b218e48', 'tintomo-editorial', 'credits', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('525d67ed-fe9c-5bf9-b58f-ee6e4f59528e', 'tintomo-editorial', 'tradition', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b743b699-7839-51da-9b23-0e314463e3ac', 'tintomo-editorial', 'genres', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6590237d-25fb-59ce-ab76-82d77cb22433', 'wikidata', 'firstPublishedYear', 'Q3729233', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8e151c1d-c7f0-59cc-b597-74421acda024', 'wikidata', 'wikidata', 'Q3729233', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ea17c3d2-ee54-595c-bcae-46a1c07d9cee', 'tintomo-editorial', 'spanishEdition', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-24T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('10af2176-9607-5016-93e6-a22541adaf4f', 'Bruguera', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('5d158c16-ad02-5492-b1c2-59314f3255b1', 'Mortadelo y Filemón. El sulfato atómico (Magos del Humor 1)', '10af2176-9607-5016-93e6-a22541adaf4f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('1200eef0-9f04-5e21-8c0b-a0c064be4e24', '5d158c16-ad02-5492-b1c2-59314f3255b1', 'album', 'Magos del Humor 1', 1, 'Mortadelo y Filemón. El sulfato atómico (Magos del Humor 1)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('b944648d-4402-5a40-a3ef-20c866e0e141', '1200eef0-9f04-5e21-8c0b-a0c064be4e24', '79e22793-2417-59da-bf48-c54710f879ae', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('e2d079a6-b33c-5676-b54c-cf0994b37bdf', '1200eef0-9f04-5e21-8c0b-a0c064be4e24', '10af2176-9607-5016-93e6-a22541adaf4f', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2023-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2023-01-01', released_precision = 'year' where id = 'e2d079a6-b33c-5676-b54c-cf0994b37bdf' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('b954f038-a20e-5efa-9770-adbb2dc9aec5', 'e2d079a6-b33c-5676-b54c-cf0994b37bdf', 'isbn13', '9788402429308', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('84b08b99-f709-5d26-bb0a-42fbe9ae6168', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-05T00:00:00Z', 'e2d079a6-b33c-5676-b54c-cf0994b37bdf') on conflict (id) do nothing;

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

-- ── Solo Leveling (solo-leveling) ─────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, first_published_year, status, catalog_state, is_fictional_demo) values ('05cd2d9a-f51e-51c2-98ea-9c41e25e36df', 'Solo Leveling', 'ko', 'KR', 2016, 'completed', 'published', false) on conflict (id) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('f2cf017e-852a-5c02-9f05-89940d0c480e', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df', '나 혼자만 레벨업', 'ko', 'original', true) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('d5b3c1fd-c5b3-57a9-bd4d-2812c3ae4b0c', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df', 'Na Honjaman Level Up', 'ko', 'romanized', false) on conflict (work_id, language_code, title) do nothing;
insert into public.work_titles (id, work_id, title, language_code, kind, is_primary) values ('600a8702-8c7a-5b3b-951f-931b272e6f9e', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df', 'Solo Leveling', 'es', 'localized', true) on conflict (work_id, language_code, title) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('f1ffa205-2689-5b5d-869b-ad75156deb53', 'Chugong', null, 'KR', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('51d3590c-c847-56d0-b07a-bd97254c2685', 'f1ffa205-2689-5b5d-869b-ad75156deb53', 'original_story', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df', 1) on conflict (id) do nothing;
insert into public.people (id, display_name, native_name, country_code, is_fictional_demo) values ('671bfdf2-6bee-5790-86a8-0337056cc4ed', 'Dubu', null, 'KR', false) on conflict (id) do nothing;
insert into public.credits (id, person_id, role_id, work_id, position) values ('7ba3045d-1117-5991-b338-999bc24c40a0', '671bfdf2-6bee-5790-86a8-0337056cc4ed', 'artist', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df', 2) on conflict (id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '05cd2d9a-f51e-51c2-98ea-9c41e25e36df'::uuid, t.id, true
from public.taxonomy_terms t where t.scheme_id = 'tradition' and t.slug = 'manhwa'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '05cd2d9a-f51e-51c2-98ea-9c41e25e36df'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'accion'
on conflict (work_id, term_id) do nothing;
insert into public.work_terms (work_id, term_id, is_primary)
select '05cd2d9a-f51e-51c2-98ea-9c41e25e36df'::uuid, t.id, false
from public.taxonomy_terms t where t.scheme_id = 'genre' and t.slug = 'fantasia'
on conflict (work_id, term_id) do nothing;
insert into public.external_ids (id, source_id, external_id, url, work_id) values ('ad882fb5-0c7f-53bc-bd58-a32f0db1c60c', 'wikidata', 'Q65551313', 'https://www.wikidata.org/wiki/Q65551313', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1802a7d7-b702-5ea2-9851-0d557271b6ec', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('64d37c89-28f8-533e-b0a1-416dbf6d2665', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('441070a9-718a-5a71-895f-6caca5c7c322', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9d40d259-5ac1-5e01-99b7-0e4c93193e2a', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9f7c419d-0a07-5164-bd13-c7d71945f439', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ded4180e-080f-553e-8be3-f470df20987d', 'wikidata', 'firstPublishedYear', 'Q65551313', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('eb4405f0-867e-5a78-a89b-e8d60d0d613f', 'wikidata', 'wikidata', 'Q65551313', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7ee5b94f-1820-54f6-98ee-f8a1bc87b47c', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-11-24T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('b9f56ed0-0259-569e-b836-0f11c3197db1', 'Solo Leveling 1', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('f357996e-835c-592b-85f0-dd25ac5eb0e1', 'b9f56ed0-0259-569e-b836-0f11c3197db1', 'volume', 'Tomo 1', 1, 'Solo Leveling 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('6692d235-1394-5651-9c5d-3a249cabc571', 'f357996e-835c-592b-85f0-dd25ac5eb0e1', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('23bcec35-1d03-503b-ac85-7dc3fbe40cf2', 'f357996e-835c-592b-85f0-dd25ac5eb0e1', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback_flaps', null, false, 'published', 'published', '2021-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2021-01-01', released_precision = 'year' where id = '23bcec35-1d03-503b-ac85-7dc3fbe40cf2' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('587cbdc5-11b7-54a8-b8b9-d91f507765cd', '23bcec35-1d03-503b-ac85-7dc3fbe40cf2', 'isbn13', '9788467945850', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('e1582c96-0930-560b-8aa9-fcc6eb8ff6b3', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-11-05T00:00:00Z', '23bcec35-1d03-503b-ac85-7dc3fbe40cf2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('ed8f5b0b-83e9-538e-b2e1-d645e4fcb282', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/solo_leveling_2021_norma_1.html', '2026-11-05T00:00:00Z', '23bcec35-1d03-503b-ac85-7dc3fbe40cf2') on conflict (id) do nothing;

commit;
