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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e1bd047f-7a97-59f8-a928-4f41f096fbb6', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('096a17d2-311d-5da8-9f56-9d3b102355c8', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f592e4d2-f5bf-540a-a8ce-6e2aa78c4328', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('16f14ec0-e123-50ef-8e07-c6b6a91e74ca', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('78633e80-02ab-512e-a47d-2d024c42c59a', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8203f1d9-15ed-5b37-8180-9c4be853b229', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('cc7fe003-2b0a-5c41-a8a2-fa8b59c54223', 'wikidata', 'firstPublishedYear', 'Q28667972', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('687c5522-eb77-541f-a19b-d8c4f4efea59', 'wikidata', 'wikidata', 'Q28667972', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('58319c4f-0f73-5821-b2a6-878f85e24ba0', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-one-piece-n-001/56029', '2026-12-01T00:00:00Z', 'ca51555a-fe27-5a99-89f2-e340acca94d4') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b26031de-55ac-52b5-af60-d97998d74a32', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0faa1e26-e6fc-5924-b009-3b0edad60772', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0b89aebd-0fb8-551a-9bc0-6aa01001870d', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1de39a6d-781c-521c-97ef-11b8a3ff4d02', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('134f6606-01aa-5dc0-b25e-425d7475c449', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('88bfcb36-ca05-5f0d-a82c-4b23909d4436', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7075f085-57f7-5fe8-8f8c-b9513c138ddf', 'wikidata', 'firstPublishedYear', 'Q2020', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0cff9470-707b-591d-a6a5-400154c9d018', 'wikidata', 'wikidata', 'Q2020', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7db9910b-04df-5975-aba1-b49d28d9ccb3', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-dragon-ball-serie-roja-n-212/222158', '2026-12-01T00:00:00Z', '440de1d4-822c-5577-9501-1e1716995abf') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6c2b7231-abff-592d-8c01-b3f00c022d9d', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-12-01T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c28e4e7d-4ce3-5be3-98a3-41e02a71c598', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-12-01T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('48291733-7f4c-559d-8cd8-45035f34ef4f', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-12-01T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1cd673cb-419c-5324-b5a4-c172b5fbf9f4', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-12-01T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('de54aaaf-21de-56df-9551-00f2cf87a0ba', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-12-01T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c30c64ca-a1a2-5772-a2f5-e22e76ce3188', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-12-01T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('579ffdf3-ac82-5644-a1c8-5837d2c9517b', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-monster-kanzenban-n-0109/57393', '2026-12-01T00:00:00Z', '1daa8eb3-f98c-5eed-8e5e-b83dd6bd1d88') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7ebc4c9c-54b8-5e1c-8000-05cbe3f86979', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('364f9f0e-e723-5a8c-a952-a3994f9a7fa7', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('732b83f2-509a-56d6-b5f0-4976739408eb', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ff03c34a-014f-5f65-99d5-4094dc06dcfe', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('59f7d7a7-ef6f-5a6d-bb9a-46d004536c8a', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6b252aae-11a0-5ed7-884f-17c0bd8ebdca', 'tintomo-editorial', 'demography', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ec7869d-ae1b-510b-af93-6dadfdb57dc7', 'wikidata', 'firstPublishedYear', 'Q423658', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('dec17c0f-240a-537f-a687-64ce4d772ea3', 'wikidata', 'wikidata', 'Q423658', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f9974066-1bf2-5094-a80b-06faa4f57cd5', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-nana-n-0107/409176', '2026-12-01T00:00:00Z', '5c663c96-8798-55d2-8cb0-227ed53157cf') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('dd5e82c3-5ff0-5c1e-ac2d-d2170d556a60', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('69bcfb15-77b3-5106-8799-681d18fe86d0', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4d6f87ca-7a98-5264-95b8-181355acb7eb', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9d3ede55-d1c5-55fa-bc52-03c4d4f01e73', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0b71a7cb-8b70-5b16-8ce7-b59108c875c3', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a43dac9e-3df7-5be2-8514-23f94d0bc3c8', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('250cdcaa-d5ec-5f43-862f-dc438d6d04f6', 'wikidata', 'firstPublishedYear', 'Q1643098', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('04fd222c-11c6-58eb-baa9-5301022ec4fc', 'wikidata', 'wikidata', 'Q1643098', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('53738004-54d6-5b65-b368-e38cf08a286a', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-12-01T00:00:00Z', '54a37981-1448-53c1-aab4-1f8a509fad68') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('6c456a73-f175-56f9-96fb-98d8aa73bed3', 'SAILOR MOON 01', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('4c052432-c172-55ed-bda7-0e3b8775c01f', '6c456a73-f175-56f9-96fb-98d8aa73bed3', 'album', 'Nº 01', 1, 'SAILOR MOON 01', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('cc6fb944-3552-5acc-8cb0-ae3211a30ea4', '4c052432-c172-55ed-bda7-0e3b8775c01f', '54a37981-1448-53c1-aab4-1f8a509fad68', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('f5ea650c-8f96-5556-ae96-9dfa1774c15b', '4c052432-c172-55ed-bda7-0e3b8775c01f', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', 'Reedición', false, 'published', 'published', '2012-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2012-01-01', released_precision = 'year' where id = 'f5ea650c-8f96-5556-ae96-9dfa1774c15b' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('1e097240-4e49-521d-a30f-3653c4e2e002', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b', 'isbn13', '9788467908688', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('5fb58538-39f9-5c7f-a4b1-4d5874369f39', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/sailor-moon/sailor-moon/sailor-moon-01', '2026-11-05T00:00:00Z', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('e2f592d6-ba93-5c98-83a6-36acabbbfcdd', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/sailor_moon_2012_norma_-pretty_guardian-_1.html', '2026-11-05T00:00:00Z', 'f5ea650c-8f96-5556-ae96-9dfa1774c15b') on conflict (id) do nothing;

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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d095eec9-68d9-5dad-932d-0bc53c9a0f63', 'tintomo-editorial', 'canonicalTitle', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-12-01T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5318f8e0-6bbd-58bf-bb53-bd8fcd09ecfb', 'tintomo-editorial', 'titles', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-12-01T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8de10a90-6ce8-51d4-b58d-4cec6d7d5ee8', 'tintomo-editorial', 'credits', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-12-01T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b3a78909-bc9e-576c-9747-101d6deba350', 'tintomo-editorial', 'tradition', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-12-01T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('22dbaec3-7f54-571e-bd7d-e4c1747657f2', 'tintomo-editorial', 'genres', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-12-01T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e8e2fb86-d335-5389-8e1f-cc329e3b3e38', 'tintomo-editorial', 'spanishEdition', 'https://www.planetadelibros.com/libro-the-walking-dead-n-0108/415194', '2026-12-01T00:00:00Z', 'f1f7c6e2-9cf6-5494-a65f-32024ec24a7f') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ee6ecd27-b695-56bd-a4e7-4dd9ef986888', 'tintomo-editorial', 'canonicalTitle', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-12-01T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4a898ae9-713a-555d-8536-cf44f4c1559e', 'tintomo-editorial', 'titles', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-12-01T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a969a2f4-948c-52e7-a9b7-822d6a7d7e78', 'tintomo-editorial', 'credits', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-12-01T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('165eb50e-8a9d-5413-8cb0-8ad416919dde', 'tintomo-editorial', 'tradition', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-12-01T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5ccf5bf4-d7fb-5952-a403-0f792b320554', 'tintomo-editorial', 'genres', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-12-01T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('2cac2983-9a3a-5e4e-b00c-2252f6df0c71', 'tintomo-editorial', 'spanishEdition', 'https://www.cultura.gob.es/webISBN/tituloSimpleFilter.do?cache=init&prev_layout=busquedaisbn&layout=busquedaisbn&language=es', '2026-12-01T00:00:00Z', 'feafc378-9c21-5743-bc8b-5ff51cf01fa2') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6eebad40-d8e2-597e-ae9f-203c5b454fef', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b9566566-a8c9-5642-b608-a317a221f27b', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0595f178-5e4f-5ae0-8c38-050e0a5dff5a', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7755d3e8-a1fa-58d6-a7fe-518a98a2ac69', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('bec41814-d39b-54c6-8ad6-7a6e03f0d3a1', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a51be986-ab52-5f16-93af-03a3fcdd91d7', 'wikidata', 'firstPublishedYear', 'Q29626', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d6a8ce5a-93b0-55f9-addf-3f30c455e145', 'wikidata', 'wikidata', 'Q29626', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('a6a394f9-629e-5532-8aa6-de5e5132e619', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/comic-europeo/blacksad/blacksad/blacksad-01-un-lugar-entre-las-sombras', '2026-12-01T00:00:00Z', '9c72c0c5-c6a0-5a3c-8901-954192296599') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('43b37c04-536d-53f2-b7b3-680e71ac103a', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-12-01T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('94f5e8b1-fc66-55f5-94d5-f81acd9e7b7a', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-12-01T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1f769f58-eb76-5787-9357-2f575394118a', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-12-01T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('43f56900-3b9b-5930-a88c-2de2baca26aa', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-12-01T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6840a6ac-b15a-5040-b591-88322f475f78', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-12-01T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d2c5379e-5d9c-5f69-b1e5-645e7adcc3be', 'wikidata', 'wikidata', 'Q3206375', '2026-12-01T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('cdc04772-ca52-51ac-b273-3c795924c70b', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-12-01T00:00:00Z', '1a643b3d-36ab-56bf-b974-6d504525a6e4') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('8c1394e2-0b68-544a-a62c-d7bacaf2573b', 'Corto Maltés 01: La balada del mar salado', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('69d49639-e707-54eb-9ff4-663fdd752aeb', '8c1394e2-0b68-544a-a62c-d7bacaf2573b', 'album', 'Tomo 1', 1, 'Corto Maltés 01: La balada del mar salado', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('4f5d5ab5-2345-56fc-aa92-f43d9c71e1db', '69d49639-e707-54eb-9ff4-663fdd752aeb', '1a643b3d-36ab-56bf-b974-6d504525a6e4', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('a9594005-f227-55ba-8296-4c82a51f17b8', '69d49639-e707-54eb-9ff4-663fdd752aeb', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'hardcover', 'Reedición', false, 'published', 'published', '2019-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2019-01-01', released_precision = 'year' where id = 'a9594005-f227-55ba-8296-4c82a51f17b8' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('e9f887f2-53d6-5b06-82f8-0f310ae216cb', 'a9594005-f227-55ba-8296-4c82a51f17b8', 'isbn13', '9788467935820', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('168c07fd-d5f7-5ab9-92cb-41056299cbb1', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/comic-europeo/corto-maltes-2/corto-maltes-nueva-etapa-edicion-blanco-y-negro/corto-maltes-01-la-balada-del-mar-salado-2', '2026-11-05T00:00:00Z', 'a9594005-f227-55ba-8296-4c82a51f17b8') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('ca0b94a8-1545-5e0d-840e-a64accb14704', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-corto-maltes-la-balada-del-mar-salado-ed-blanco-y-negro/9788467935820/9207070', '2026-11-05T00:00:00Z', 'a9594005-f227-55ba-8296-4c82a51f17b8') on conflict (id) do nothing;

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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('bb0ba6a8-7140-5892-b8cb-a223c724073d', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('417f51b7-88a0-5599-aef5-8ce74abef150', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('cc76e017-3b71-5540-9370-9e62467c3790', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d8a86733-a3d6-5219-b30b-5bd1e1dea9aa', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('54186607-bbde-5326-bc36-8770c6d02484', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4bc8f100-b9d5-5860-9735-5ed5f7ff066a', 'wikidata', 'firstPublishedYear', 'Q3363218', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b1bb992b-42d1-5e76-b61d-9d525864429c', 'wikidata', 'wikidata', 'Q3363218', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3902626f-f947-5fd1-9f57-5f8499205e33', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-12-01T00:00:00Z', '9d4cf996-3010-51d7-9fe8-28402f646c31') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('69e355c8-04a8-5725-a906-370f4004b25d', 'Reservoir Books', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('64b860ad-55a4-51d4-90cf-243553f0033a', 'Paracuellos (edición total)', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('6d29217c-8871-5b0d-a723-6fd82e7ca9bf', '64b860ad-55a4-51d4-90cf-243553f0033a', 'integral', null, null, 'Paracuellos (edición total)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('019ebc6d-84fc-5872-957f-c1fcabce8626', '6d29217c-8871-5b0d-a723-6fd82e7ca9bf', '9d4cf996-3010-51d7-9fe8-28402f646c31', 1, true) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('e5882c31-d043-5181-a329-404d3ab114f0', '6d29217c-8871-5b0d-a723-6fd82e7ca9bf', '69e355c8-04a8-5725-a906-370f4004b25d', 'ES', 'es', null, 'Reedición', false, 'published', 'published', '2025-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = 'e5882c31-d043-5181-a329-404d3ab114f0' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('ee32b598-6bba-544d-8e3e-b3d704117d4d', 'e5882c31-d043-5181-a329-404d3ab114f0', 'isbn13', '9788410352681', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('2e67b692-e7cf-5c97-9dd1-60b915507327', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/paracuellos_2025_reservoir_-edicion_total-.html', '2026-11-05T00:00:00Z', 'e5882c31-d043-5181-a329-404d3ab114f0') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('0d5d8cf8-5dab-5f9b-9eb1-de87fcfc4ecf', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-paracuellos-edicion-total/9788410352681/16801526', '2026-11-05T00:00:00Z', 'e5882c31-d043-5181-a329-404d3ab114f0') on conflict (id) do nothing;

commit;
