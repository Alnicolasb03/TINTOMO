-- TINTOMO · datos de DEMOSTRACIÓN. Todo es ficticio: obras, personas, editoriales, cuentas y fechas.
-- Supabase solo aplica este archivo en local (`supabase db reset`). Nunca debe llegar a producción.
-- Son los mismos datos que usa la app en mobile/src/data, con UUID fijos para las pruebas.
-- Ninguna edición lleva ISBN: no se inventan identificadores.

-- Salvaguarda: si la base ya tiene alguna cuenta que no sea de la demo, no se aplica nada.
do $$
begin
  if exists (select 1 from auth.users where email is null or email not like '%@demo.invalid') then
    raise exception 'seed.sql es de demostración: esta base tiene cuentas que no son ficticias. No se aplica.';
  end if;
end;
$$;

insert into public.metadata_sources (id, name, license, requires_attribution, status, terms_reviewed_on, notes) values
  ('tintomo-demo', 'Datos de demostración (ficticios)', 'Datos propios ficticios', false, 'approved', '2026-11-09',
   'Solo para desarrollo local.');

-- ─── Editoriales y personas ficticias ───────────────────────────────────────────────────────
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values
  ('30000000-0000-4000-8000-000000000001', 'Ediciones Albor (ficticia)', 'publisher', 'ES', true),
  ('30000000-0000-4000-8000-000000000002', 'Sello Trama (ficticio)', 'publisher', 'ES', true),
  ('30000000-0000-4000-8000-000000000004', 'Kōbunsha Tsuki (ficticia)', 'publisher', 'JP', true);
-- Un sello pertenece a una editorial.
insert into public.publishers (id, name, kind, parent_id, country_code, is_fictional_demo) values
  ('30000000-0000-4000-8000-000000000003', 'Albor Oriente (ficticio)', 'imprint', '30000000-0000-4000-8000-000000000001', 'ES', true);

insert into public.people (id, display_name, is_fictional_demo) values
  ('20000000-0000-4000-8000-000000000001', 'Nerea Prados', true),
  ('20000000-0000-4000-8000-000000000002', 'Iván Lorca', true),
  ('20000000-0000-4000-8000-000000000003', 'Aoi Hanamura', true),
  ('20000000-0000-4000-8000-000000000004', 'Dana Whitlock', true),
  ('20000000-0000-4000-8000-000000000005', 'Marta Bellver', true),
  ('20000000-0000-4000-8000-000000000006', 'Ren Tachibana', true),
  ('20000000-0000-4000-8000-000000000007', 'Lucía Ferrer', true),
  ('20000000-0000-4000-8000-000000000008', 'Pol Andreu', true),
  ('20000000-0000-4000-8000-000000000009', 'Sam Okafor', true),
  ('20000000-0000-4000-8000-000000000010', 'Clara Sanz', true),
  ('20000000-0000-4000-8000-000000000011', 'Mei Takara', true),
  ('20000000-0000-4000-8000-000000000012', 'Hugo Vidal', true),
  ('20000000-0000-4000-8000-000000000013', 'Ada Lindqvist', true),
  ('20000000-0000-4000-8000-000000000014', 'Elena Ruiz (traductora ficticia)', true);

-- ─── Obras (d1…d12 en la app) ───────────────────────────────────────────────────────────────
insert into public.works (id, canonical_title, original_language, country_of_origin, status, catalog_state, is_fictional_demo) values
  ('10000000-0000-4000-8000-000000000001', 'La cartógrafa de tinta', 'es', 'ES', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000002', 'Mareas de óxido', 'es', 'ES', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000003', 'El último tranvía de Kōfu', 'ja', 'JP', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000004', 'Capitana Vértigo', 'en', 'US', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000005', 'Faro de papel', 'es', 'ES', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000006', 'Jardín de ceniza', 'ja', 'JP', 'ongoing', 'published', true),
  ('10000000-0000-4000-8000-000000000007', 'Ciudad sin eco', 'es', 'ES', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000008', 'Noche de grúas', 'en', 'US', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000009', 'El herbario mudo', 'es', 'ES', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000010', 'Hijas del monzón', 'ja', 'JP', 'ongoing', 'published', true),
  ('10000000-0000-4000-8000-000000000011', 'Los relojes de sal', 'es', 'ES', 'completed', 'published', true),
  ('10000000-0000-4000-8000-000000000012', 'Sótano azul', 'en', 'US', 'completed', 'published', true),
  -- Borrador: no debe verse fuera de la administración.
  ('10000000-0000-4000-8000-000000000099', 'Obra en borrador (ficticia)', 'es', 'ES', null, 'draft', true);

insert into public.work_titles (work_id, title, language_code, kind, is_primary)
select id, canonical_title, 'es', case when original_language = 'es' then 'original' else 'localized' end, true
from public.works;
insert into public.work_titles (work_id, title, language_code, kind, is_primary) values
  ('10000000-0000-4000-8000-000000000003', 'Kōfu no saishū densha', 'ja', 'romanized', false),
  ('10000000-0000-4000-8000-000000000004', 'Captain Vertigo', 'en', 'original', true);

insert into public.credits (person_id, role_id, work_id)
select p.id, 'creator', w.id
from (values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000006'),
  ('20000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000008'),
  ('20000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000009'),
  ('20000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000010'),
  ('20000000-0000-4000-8000-000000000012', '10000000-0000-4000-8000-000000000011'),
  ('20000000-0000-4000-8000-000000000013', '10000000-0000-4000-8000-000000000012')
) as v (person, work)
join public.people p on p.id = v.person::uuid
join public.works w on w.id = v.work::uuid;
insert into public.credits (person_id, role_id, work_id) values
  ('20000000-0000-4000-8000-000000000007', 'writer', '10000000-0000-4000-8000-000000000007'),
  ('20000000-0000-4000-8000-000000000008', 'artist', '10000000-0000-4000-8000-000000000007');

-- Editorial de origen de las obras japonesas (ficticia), distinta de la española.
insert into public.work_publishers (work_id, publisher_id, role) values
  ('10000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000004', 'original'),
  ('10000000-0000-4000-8000-000000000006', '30000000-0000-4000-8000-000000000004', 'original'),
  ('10000000-0000-4000-8000-000000000010', '30000000-0000-4000-8000-000000000004', 'original');

-- Clasificación ficticia de la demo: una tradición por obra; demografía solo en manga.
create function pg_temp.tag(work text, scheme text, slug text, primary_term boolean default false) returns void
language sql as $$
  insert into public.work_terms (work_id, term_id, is_primary, source_id)
  select work::uuid, t.id, primary_term, 'tintomo-demo' from public.taxonomy_terms t
  where t.scheme_id = scheme and t.slug = tag.slug
$$;
select pg_temp.tag('10000000-0000-4000-8000-000000000001', 'tradition', 'comic_spanish', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000001', 'work_format', 'novela_grafica');
select pg_temp.tag('10000000-0000-4000-8000-000000000001', 'genre', 'fantasia');
select pg_temp.tag('10000000-0000-4000-8000-000000000002', 'tradition', 'comic_spanish', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000002', 'genre', 'ciencia_ficcion');
select pg_temp.tag('10000000-0000-4000-8000-000000000002', 'theme', 'postapocaliptico');
select pg_temp.tag('10000000-0000-4000-8000-000000000003', 'tradition', 'manga', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000003', 'demography', 'seinen');
select pg_temp.tag('10000000-0000-4000-8000-000000000003', 'genre', 'slice_of_life');
select pg_temp.tag('10000000-0000-4000-8000-000000000003', 'genre', 'drama');
select pg_temp.tag('10000000-0000-4000-8000-000000000004', 'tradition', 'comic_us', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000004', 'genre', 'superheroes');
select pg_temp.tag('10000000-0000-4000-8000-000000000004', 'genre', 'aventura');
select pg_temp.tag('10000000-0000-4000-8000-000000000005', 'tradition', 'comic_spanish', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000005', 'genre', 'drama');
select pg_temp.tag('10000000-0000-4000-8000-000000000006', 'tradition', 'manga', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000006', 'demography', 'shonen');
select pg_temp.tag('10000000-0000-4000-8000-000000000006', 'genre', 'fantasia');
select pg_temp.tag('10000000-0000-4000-8000-000000000006', 'genre', 'accion');
select pg_temp.tag('10000000-0000-4000-8000-000000000007', 'tradition', 'comic_spanish', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000007', 'work_format', 'novela_grafica');
select pg_temp.tag('10000000-0000-4000-8000-000000000008', 'tradition', 'comic_us', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000008', 'genre', 'policiaco');
select pg_temp.tag('10000000-0000-4000-8000-000000000009', 'tradition', 'comic_spanish', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000009', 'work_format', 'novela_grafica');
select pg_temp.tag('10000000-0000-4000-8000-000000000010', 'tradition', 'manga', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000010', 'demography', 'josei');
select pg_temp.tag('10000000-0000-4000-8000-000000000010', 'genre', 'romance');
select pg_temp.tag('10000000-0000-4000-8000-000000000011', 'tradition', 'bande_dessinee', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000011', 'genre', 'misterio');
select pg_temp.tag('10000000-0000-4000-8000-000000000012', 'tradition', 'comic_us', true);
select pg_temp.tag('10000000-0000-4000-8000-000000000012', 'genre', 'terror');

-- Capítulos de Kōfu: el tomo 1 en español recoge los capítulos 1 a 3.
insert into public.chapters (id, work_id, number_label, number_sort) values
  ('70000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', '1', 1),
  ('70000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000003', '2', 2),
  ('70000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', '3', 3),
  ('70000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003', '4', 4);

-- ─── Series, publicaciones y ediciones ──────────────────────────────────────────────────────
insert into public.series (id, title, publisher_id, country_code, language_code, status, catalog_state, is_fictional_demo) values
  ('40000000-0000-4000-8000-000000000001', 'Mareas de óxido', '30000000-0000-4000-8000-000000000002', 'ES', 'es', 'completed', 'published', true),
  ('40000000-0000-4000-8000-000000000002', 'El último tranvía de Kōfu', '30000000-0000-4000-8000-000000000002', 'ES', 'es', 'ongoing', 'published', true),
  ('40000000-0000-4000-8000-000000000003', 'Jardín de ceniza', '30000000-0000-4000-8000-000000000002', 'ES', 'es', 'ongoing', 'published', true),
  ('40000000-0000-4000-8000-000000000004', 'Hijas del monzón', '30000000-0000-4000-8000-000000000002', 'ES', 'es', 'ongoing', 'published', true);

insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values
  ('50000000-0000-4000-8000-000000000001', null, 'graphic_novel', null, null, 'La cartógrafa de tinta', 'published'),
  ('50000000-0000-4000-8000-000000000002', '40000000-0000-4000-8000-000000000001', 'album', '1', 1, 'Mareas de óxido 1', 'published'),
  ('50000000-0000-4000-8000-000000000003', null, 'omnibus', null, null, 'Costa Norte. Recopilatorio', 'published'),
  ('50000000-0000-4000-8000-000000000004', '40000000-0000-4000-8000-000000000002', 'volume', '1', 1, null, 'published'),
  ('50000000-0000-4000-8000-000000000005', null, 'integral', null, null, 'Capitana Vértigo. Integral', 'published'),
  ('50000000-0000-4000-8000-000000000007', '40000000-0000-4000-8000-000000000003', 'volume', '1', 1, null, 'published'),
  ('50000000-0000-4000-8000-000000000008', null, 'graphic_novel', null, null, 'Ciudad sin eco', 'published'),
  ('50000000-0000-4000-8000-000000000009', null, 'graphic_novel', null, null, 'El herbario mudo', 'published'),
  ('50000000-0000-4000-8000-000000000010', '40000000-0000-4000-8000-000000000004', 'volume', '1', 1, null, 'published'),
  -- Tomo 2 de Kōfu: novedad anunciada (ficticia).
  ('50000000-0000-4000-8000-000000000011', '40000000-0000-4000-8000-000000000002', 'volume', '2', 2, null, 'published');

insert into public.publication_contents (publication_id, work_id, position, is_complete_work, chapter_from_id, chapter_to_id) values
  ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 1, true, null, null),
  ('50000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 1, false, null, null),
  -- Recopilatorio: una publicación, dos obras completas.
  ('50000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', 1, true, null, null),
  ('50000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000005', 2, true, null, null),
  ('50000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003', 1, false,
   '70000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000003'),
  ('50000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000004', 1, true, null, null),
  ('50000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000006', 1, false, null, null),
  ('50000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000007', 1, true, null, null),
  ('50000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000009', 1, true, null, null),
  ('50000000-0000-4000-8000-000000000010', '10000000-0000-4000-8000-000000000010', 1, false, null, null),
  ('50000000-0000-4000-8000-000000000011', '10000000-0000-4000-8000-000000000003', 1, false,
   '70000000-0000-4000-8000-000000000004', '70000000-0000-4000-8000-000000000004');

insert into public.editions (id, publication_id, publisher_id, imprint_id, country_code, language_code, format_id, released_on, released_precision, release_status, expected_on, expected_precision, expected_status, catalog_state) values
  ('60000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', null, 'ES', 'es', 'hardcover', '2023-05-10', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000002', '50000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002', null, 'ES', 'es', 'paperback', '2021-03-02', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000003', '50000000-0000-4000-8000-000000000003', '30000000-0000-4000-8000-000000000001', null, 'ES', 'es', 'hardcover', '2024-10-01', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000004', '50000000-0000-4000-8000-000000000004', '30000000-0000-4000-8000-000000000002', null, 'ES', 'es', 'paperback', '2022-09-15', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000005', '50000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000001', null, 'ES', 'es', 'hardcover', '2020-11-20', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000006', '50000000-0000-4000-8000-000000000005', '30000000-0000-4000-8000-000000000001', null, 'ES', 'es', 'digital', '2022-02-01', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000007', '50000000-0000-4000-8000-000000000007', '30000000-0000-4000-8000-000000000002', null, 'ES', 'es', 'digital', '2024-04-04', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000008', '50000000-0000-4000-8000-000000000008', '30000000-0000-4000-8000-000000000002', null, 'ES', 'es', 'hardcover', '2025-01-21', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000009', '50000000-0000-4000-8000-000000000009', '30000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000003', 'ES', 'es', 'paperback', '2019-06-12', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000010', '50000000-0000-4000-8000-000000000010', '30000000-0000-4000-8000-000000000002', null, 'ES', 'es', 'paperback', '2023-07-07', 'day', 'published', null, null, null, 'published'),
  ('60000000-0000-4000-8000-000000000011', '50000000-0000-4000-8000-000000000011', '30000000-0000-4000-8000-000000000002', null, 'ES', 'es', 'paperback', null, null, 'announced', '2027-03-01', 'month', 'announced', 'published');

-- La edición digital es variante de la integral en papel.
insert into public.edition_relations (from_edition_id, to_edition_id, kind) values
  ('60000000-0000-4000-8000-000000000006', '60000000-0000-4000-8000-000000000005', 'variant_of');
-- La traducción pertenece a la edición, no a la obra.
insert into public.credits (person_id, role_id, edition_id) values
  ('20000000-0000-4000-8000-000000000014', 'translator', '60000000-0000-4000-8000-000000000004');

insert into public.release_announcements (edition_id, source_id, publisher_id, announced_on, expected_on, expected_precision, reported_status, reported_expected_status, verification, notes) values
  ('60000000-0000-4000-8000-000000000011', 'tintomo-demo', '30000000-0000-4000-8000-000000000002', '2026-10-15', '2027-03-01', 'month', 'announced', 'announced', 'source_confirmed',
   'Anuncio ficticio para probar el calendario.');

-- ─── Cuentas y perfiles ficticios ───────────────────────────────────────────────────────────
insert into auth.users (id, email) values
  ('a0000000-0000-4000-8000-000000000001', 'ines@demo.invalid'),
  ('a0000000-0000-4000-8000-000000000002', 'bruno@demo.invalid'),
  ('a0000000-0000-4000-8000-000000000003', 'leo@demo.invalid'),
  ('a0000000-0000-4000-8000-000000000004', 'noa@demo.invalid'),
  ('a0000000-0000-4000-8000-000000000005', 'teo@demo.invalid');

insert into public.profiles (id, handle, display_name, bio, ink, collection_visibility) values
  ('a0000000-0000-4000-8000-000000000001', 'ines_demo', 'Inés Arrieta', 'Perfil ficticio de demostración.', 'yellow', 'public'),
  ('a0000000-0000-4000-8000-000000000002', 'bruno_demo', 'Bruno Salas', 'Perfil ficticio de demostración.', 'cyan', 'public'),
  ('a0000000-0000-4000-8000-000000000003', 'leo_demo', 'Leo Márquez', 'Perfil ficticio de demostración.', 'magenta', 'private'),
  ('a0000000-0000-4000-8000-000000000004', 'noa_demo', 'Noa Ibarra', 'Perfil ficticio de demostración.', 'cyan', 'private'),
  ('a0000000-0000-4000-8000-000000000005', 'teo_demo', 'Teo Garrido', 'Perfil ficticio de demostración.', 'yellow', 'private');

insert into public.follows (follower_id, followee_id, approved_for_restricted) values
  ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', false),
  ('a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000003', true),
  ('a0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', false),
  ('a0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000001', false);

insert into public.favorite_works (user_id, work_id, position) values
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 1),
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 2);

insert into public.reading_logs (user_id, work_id, edition_id, status, progress_unit, progress_current, progress_total, visibility) values
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', '60000000-0000-4000-8000-000000000004', 'reading', 'volume', 4, 12, 'private'),
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000008', null, 'reading', 'page', 62, 148, 'private'),
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', null, 'finished', null, null, null, 'public'),
  -- Leída en una edición que no posee: la lectura apunta a la obra, no al ejemplar.
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000009', null, 'finished', null, null, null, 'private'),
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000011', null, 'paused', 'chapter', 7, 14, 'private'),
  ('a0000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000006', null, 'finished', null, null, null, 'followers');

insert into public.copies (id, user_id, edition_id, medium) values
  ('80000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000001', 'physical'),
  ('80000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000003', 'physical'),
  ('80000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003', '60000000-0000-4000-8000-000000000007', 'digital');
insert into public.copy_notes (copy_id, user_id, note) values
  ('80000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Firmado en una feria (nota privada ficticia)');

insert into public.wishlist_entries (user_id, work_id, edition_id) values
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000010', '60000000-0000-4000-8000-000000000010'),
  ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000012', null);

insert into public.reviews (id, author_id, work_id, rating, body, has_spoilers, visibility) values
  ('90000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000005', 5, 'Reseña ficticia pública.', true, 'public'),
  ('90000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000006', 4, 'Reseña ficticia para seguidores autorizados.', false, 'followers'),
  ('90000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000009', 3.5, null, false, 'private');

insert into public.lists (id, owner_id, title, description, visibility) values
  ('91000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'Para recomendar en la librería', 'Lista ficticia pública.', 'public'),
  ('91000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000004', 'Devoluciones pendientes', 'Lista ficticia privada.', 'private');
insert into public.list_items (list_id, work_id, position) values
  ('91000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 1),
  ('91000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', 2),
  ('91000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000012', 1);
