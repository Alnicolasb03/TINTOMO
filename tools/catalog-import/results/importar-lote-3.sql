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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c1eceb22-c505-5ac1-b747-672df5c1b606', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8c93bc90-b549-58ad-89b1-55625398f0b7', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('60835ee0-8e10-54ac-98b9-32a96f8cabbe', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0b07302e-0d27-5dce-a3b4-6d04ed0fee87', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0dd48c04-ef7b-5942-b39e-3847386ac52c', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('379cd9a7-3e5f-5c66-8767-3c831d33a977', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('71d026db-0c1e-51a0-ae00-33410691c7b2', 'wikidata', 'firstPublishedYear', 'Q91486', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3f1f3465-a2ca-5f40-811a-db8fbbeba116', 'wikidata', 'wikidata', 'Q91486', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('daf7009e-7126-5937-bc69-add5758c539f', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-12-01T00:00:00Z', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('0298dda6-e325-56a6-b95b-3f0938b165d7', 'AKIRA 1. EDICIÓN ORIGINAL', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', '0298dda6-e325-56a6-b95b-3f0938b165d7', 'album', 'Nº 1', 1, 'AKIRA 1. EDICIÓN ORIGINAL', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('9c5016e6-d298-511b-8a31-0d0d6cebf560', 'ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', '1b0ee80d-94fe-5eea-bbd3-e805c98cceb3', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('4b14b03d-685a-55d8-8f54-12055e908ca3', 'ca6a99a2-c65b-5e83-8e90-3e90a1fc64a7', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', 'Reedición', false, 'published', 'published', '2019-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2019-01-01', released_precision = 'year' where id = '4b14b03d-685a-55d8-8f54-12055e908ca3' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('f3a0fde5-7b6f-531e-ad79-415fcaa516e6', '4b14b03d-685a-55d8-8f54-12055e908ca3', 'isbn13', '9788467932560', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('727ffe15-a156-583f-af97-2f6b010cb008', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/katsuhiro-otomo/akira-edicion-original/akira-1-edicion-original', '2026-11-05T00:00:00Z', '4b14b03d-685a-55d8-8f54-12055e908ca3') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('e845f4c1-ee68-5ea7-8910-064fb0855cc9', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.tebeosfera.com/numeros/akira_2019_norma_1.html', '2026-11-05T00:00:00Z', '4b14b03d-685a-55d8-8f54-12055e908ca3') on conflict (id) do nothing;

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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b1f69444-281f-5c93-9a7d-110dbedbe675', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('97ad221b-ff01-584e-b95f-bf0ef7b1fe07', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('867c6e1e-8f91-55df-9f47-f721406db95c', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d1a7fb8a-6280-5c98-9d01-1c829299e8d0', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0e1d9a5c-d802-530d-87ca-10ff1536fadd', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ca1ccaf-1847-56b5-a54b-e34f11732479', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9260947a-104d-59ff-9587-2792058313c3', 'wikidata', 'firstPublishedYear', 'Q65240543', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8b6bb6c0-45cb-55d2-9c7f-016525a2da1e', 'wikidata', 'wikidata', 'Q65240543', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('2532bbb9-945a-5c63-b872-d3189bee6bac', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/chainsaw-man-1', '2026-12-01T00:00:00Z', 'd4b20140-0b93-5c36-a71a-567bcd1c0474') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c3e50eaa-68ca-5e65-8125-26c9a7912caf', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('bcb26cc7-a790-5867-b6a0-131929f639ce', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('732fbede-748c-52a0-a6a8-32fb60d77852', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('08697717-60c1-5b16-96cd-c21895c339d9', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('75ec9ee4-91d3-5624-a8d2-a88f51300c62', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('c74bbf60-0b49-56f7-932a-ff8a9675ad97', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('64a7ba50-077c-5772-a3cd-cbceabde8487', 'wikidata', 'firstPublishedYear', 'Q24862683', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b91901f3-07b0-576a-9f1c-60f6db3bedb7', 'wikidata', 'wikidata', 'Q24862683', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('571a8649-a149-5ca0-b408-210fc435392b', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/guardianes-de-la-noche/guardianes-de-la-noche-1', '2026-12-01T00:00:00Z', '17027b5c-64e4-5b9f-86cb-30d0e4f65a7d') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('d3f8c6a1-2ab2-553d-b4eb-f0ec187a7e74', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b517a1f3-6021-5fa9-bddc-57a8fdac6a44', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('11ef9ffe-8275-5434-bb44-abebe4d5440b', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('37211e59-55c4-5e0d-b6ef-c6d2e2097473', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('08a5dfb8-4077-51e6-ae6f-2fac4471f31a', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1d2d7785-929c-5364-9081-e521fd337f62', 'tintomo-editorial', 'demography', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ceeec914-a319-5d78-a146-c978e066234a', 'wikidata', 'firstPublishedYear', 'Q216204', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b5b5736d-8e5a-5ca2-beb8-87a09bd501cd', 'wikidata', 'wikidata', 'Q216204', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('57907dc5-b030-5a66-88a7-da2b98e5d6b5', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-12-01T00:00:00Z', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'Norma Editorial', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('ad12d9c3-52b4-5085-99d2-8449cba0a89a', 'FRUITS BASKET ED. COLECCIONISTA 1', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('49522cb5-fde1-5ee7-9456-f5e409564ead', 'ad12d9c3-52b4-5085-99d2-8449cba0a89a', 'volume', 'Nº 1', 1, 'FRUITS BASKET ED. COLECCIONISTA 1', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('3f263561-0adf-5190-be62-716e2846ddff', '49522cb5-fde1-5ee7-9456-f5e409564ead', '3408aab9-2922-5c7e-81c2-e7c7e728b6c9', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('afed3726-930f-5985-894b-f9af2f65f06b', '49522cb5-fde1-5ee7-9456-f5e409564ead', 'c83b7e52-010e-5fae-8d1b-dfb75e65432f', 'ES', 'es', 'paperback', null, false, 'published', 'published', '2017-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2017-01-01', released_precision = 'year' where id = 'afed3726-930f-5985-894b-f9af2f65f06b' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('24244c1d-7185-541d-9a04-bba5533d1a33', 'afed3726-930f-5985-894b-f9af2f65f06b', 'isbn13', '9788467928150', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('4f6452ed-c09e-5027-8469-86252647489d', 'tintomo-editorial', 'isbn,publisher,creators,title', 'https://www.normaeditorial.com/ficha/manga/fruits-basket/fruits-basket/fruits-basket-ed-coleccionista-1', '2026-11-05T00:00:00Z', 'afed3726-930f-5985-894b-f9af2f65f06b') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('8259dc32-c0ac-56d8-bfdd-7a5fb1178e1e', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.casadellibro.com/libro-fruits-basket-ed-coleccionista-1/9788467928150/5803431', '2026-11-05T00:00:00Z', 'afed3726-930f-5985-894b-f9af2f65f06b') on conflict (id) do nothing;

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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b66032b5-0cd2-55cf-ba26-49af11d383f5', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('df8c4dfa-7770-5920-a43e-0b4cdeab1a28', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('965bca15-dc71-5ab6-8f12-9a9e4d6ebaeb', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('fcaf14a0-1497-5bf5-8841-d82b4ed87488', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('55fbcb66-1499-54bc-8658-cb1cd10ac242', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4fa00563-21be-5b7a-bd9b-65642a2b81a3', 'wikidata', 'firstPublishedYear', 'Q383811', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3aab6468-d161-55df-8c92-c48cefa9d160', 'wikidata', 'wikidata', 'Q383811', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('22aa3537-1e46-5282-9f01-443d8809511f', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/batman_2017_ecc_-ano_uno_deluxe-.html', '2026-12-01T00:00:00Z', 'd427e830-57df-547c-9d74-cfa79ba9afd4') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ec32cc0-3128-5ee4-83e3-07033e947408', 'tintomo-editorial', 'canonicalTitle', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ed3f91c9-1829-552b-a362-550b09d88c94', 'tintomo-editorial', 'titles', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('62042a66-8472-5c19-9b4b-bdeb557826cc', 'tintomo-editorial', 'credits', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('453e62bc-bc2f-536a-b385-06b1f6336439', 'tintomo-editorial', 'tradition', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('217d8323-926a-56f3-9255-95265894aa7a', 'tintomo-editorial', 'genres', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('f1070d14-d705-5630-86f7-23ee963b7a7a', 'wikidata', 'firstPublishedYear', 'Q42490', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('5074665a-e3e2-51e5-b199-17bcee2e29d8', 'wikidata', 'wikidata', 'Q42490', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e8d97fc0-1993-5339-8b8e-ea241a012f96', 'tintomo-editorial', 'spanishEdition', 'https://www.pasajeslibros.com/libros/asterix-el-galo/9788469642863/', '2026-12-01T00:00:00Z', '80590e85-52e6-5c03-8463-469619ead3fc') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('67d270fe-038d-5a0a-b680-133c897832db', 'tintomo-editorial', 'canonicalTitle', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('82397a98-cb38-51b3-b860-f9e9beafb8e9', 'tintomo-editorial', 'titles', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('4ddb08c7-8f7a-5ddc-afea-70a065dec01d', 'tintomo-editorial', 'credits', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9f2c0a92-f4e9-5f25-84ec-4dd5163b0210', 'tintomo-editorial', 'tradition', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3a8d6c0c-5177-5529-b3cf-caf56e74b747', 'tintomo-editorial', 'genres', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('42dd6548-acbf-5994-9800-63a3563c85b3', 'wikidata', 'firstPublishedYear', 'Q756604', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('36e30ef7-7ba3-51a0-ac53-0b534c5db879', 'wikidata', 'wikidata', 'Q756604', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ce25ee41-4467-52b2-b22b-ea71c1a090ad', 'tintomo-editorial', 'spanishEdition', 'https://www.tebeosfera.com/numeros/persepolis_2020_reservoir.html', '2026-12-01T00:00:00Z', '77e7c32b-b740-562b-b9ed-6274a18d3799') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('97aa2283-d687-5463-97fe-03a4f398279b', 'tintomo-editorial', 'canonicalTitle', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-12-01T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ba55298-f1fa-54d8-a755-28206692e171', 'tintomo-editorial', 'titles', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-12-01T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ba9263f9-9bc1-5e44-be4c-cd0a7e8777b7', 'tintomo-editorial', 'credits', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-12-01T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('733780e9-82d9-52d6-85ab-9e36c3477776', 'tintomo-editorial', 'tradition', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-12-01T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('e20b205e-86ad-557c-826a-bcbf4e8c2a08', 'tintomo-editorial', 'genres', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-12-01T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('3ffe0b8c-5067-51a7-9d7a-9b18264ac3a7', 'tintomo-editorial', 'spanishEdition', 'https://dolmeneditorial.com/tienda/juez-dredd-dredd-vs-muerte/', '2026-12-01T00:00:00Z', 'd817efb7-2062-50a9-a3b4-83526a41e788') on conflict (id) do nothing;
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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('0ad2afaa-7a32-5ac8-aa81-296861f15d10', 'tintomo-editorial', 'canonicalTitle', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('95c89a38-7f2d-5ecb-9152-f23fed3cdb8c', 'tintomo-editorial', 'titles', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('543a7e5a-1899-529e-8d55-98c67b218e48', 'tintomo-editorial', 'credits', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('525d67ed-fe9c-5bf9-b58f-ee6e4f59528e', 'tintomo-editorial', 'tradition', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('b743b699-7839-51da-9b23-0e314463e3ac', 'tintomo-editorial', 'genres', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('6590237d-25fb-59ce-ab76-82d77cb22433', 'wikidata', 'firstPublishedYear', 'Q3729233', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('8e151c1d-c7f0-59cc-b597-74421acda024', 'wikidata', 'wikidata', 'Q3729233', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ea17c3d2-ee54-595c-bcae-46a1c07d9cee', 'tintomo-editorial', 'spanishEdition', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-12-01T00:00:00Z', '79e22793-2417-59da-bf48-c54710f879ae') on conflict (id) do nothing;
insert into public.publishers (id, name, kind, country_code, is_fictional_demo) values ('10af2176-9607-5016-93e6-a22541adaf4f', 'Bruguera', 'publisher', 'ES', false) on conflict (id) do nothing;
insert into public.series (id, title, publisher_id, country_code, language_code, catalog_state, is_fictional_demo) values ('5d158c16-ad02-5492-b1c2-59314f3255b1', 'Mortadelo y Filemón. El sulfato atómico (Magos del Humor 1)', '10af2176-9607-5016-93e6-a22541adaf4f', 'ES', 'es', 'published', false) on conflict (id) do nothing;
insert into public.publications (id, series_id, kind_id, number_label, number_sort, title, catalog_state) values ('1200eef0-9f04-5e21-8c0b-a0c064be4e24', '5d158c16-ad02-5492-b1c2-59314f3255b1', 'album', 'Magos del Humor 1', 1, 'Mortadelo y Filemón. El sulfato atómico (Magos del Humor 1)', 'published') on conflict (id) do nothing;
insert into public.publication_contents (id, publication_id, work_id, position, is_complete_work) values ('b944648d-4402-5a40-a3ef-20c866e0e141', '1200eef0-9f04-5e21-8c0b-a0c064be4e24', '79e22793-2417-59da-bf48-c54710f879ae', 1, false) on conflict (publication_id, position) do nothing;
insert into public.editions (id, publication_id, publisher_id, country_code, language_code, format_id, edition_label, is_original_edition, release_status, catalog_state, released_on, released_precision) values ('e2d079a6-b33c-5676-b54c-cf0994b37bdf', '1200eef0-9f04-5e21-8c0b-a0c064be4e24', '10af2176-9607-5016-93e6-a22541adaf4f', 'ES', 'es', 'hardcover', null, false, 'published', 'published', '2023-01-01', 'year') on conflict (id) do nothing;
update public.editions set released_on = '2023-01-01', released_precision = 'year' where id = 'e2d079a6-b33c-5676-b54c-cf0994b37bdf' and released_on is null;
insert into public.edition_identifiers (id, edition_id, scheme, value, source_id) values ('b954f038-a20e-5efa-9770-adbb2dc9aec5', 'e2d079a6-b33c-5676-b54c-cf0994b37bdf', 'isbn13', '9788402429308', 'tintomo-editorial') on conflict (edition_id, scheme, value) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, edition_id) values ('84b08b99-f709-5d26-bb0a-42fbe9ae6168', 'tintomo-editorial', 'isbn,publisher,year,creators,title', 'https://www.penguinlibros.com/es/libros-infantiles-a-partir-de-7-anos/333655-libro-mortadelo-y-filemon-el-sulfato-atomico-magos-del-humor-1-9788402429308', '2026-11-05T00:00:00Z', 'e2d079a6-b33c-5676-b54c-cf0994b37bdf') on conflict (id) do nothing;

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
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('1802a7d7-b702-5ea2-9851-0d557271b6ec', 'tintomo-editorial', 'canonicalTitle', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('64d37c89-28f8-533e-b0a1-416dbf6d2665', 'tintomo-editorial', 'titles', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('441070a9-718a-5a71-895f-6caca5c7c322', 'tintomo-editorial', 'credits', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9d40d259-5ac1-5e01-99b7-0e4c93193e2a', 'tintomo-editorial', 'tradition', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('9f7c419d-0a07-5164-bd13-c7d71945f439', 'tintomo-editorial', 'genres', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('ded4180e-080f-553e-8be3-f470df20987d', 'wikidata', 'firstPublishedYear', 'Q65551313', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('eb4405f0-867e-5a78-a89b-e8d60d0d613f', 'wikidata', 'wikidata', 'Q65551313', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
insert into public.field_provenance (id, source_id, field_name, external_ref, retrieved_at, work_id) values ('7ee5b94f-1820-54f6-98ee-f8a1bc87b47c', 'tintomo-editorial', 'spanishEdition', 'https://www.normaeditorial.com/ficha/manga/solo-leveling/solo-leveling-1', '2026-12-01T00:00:00Z', '05cd2d9a-f51e-51c2-98ea-9c41e25e36df') on conflict (id) do nothing;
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
