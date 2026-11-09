-- TINTOMO · DATA-01 · 0800 datos de referencia
-- Datos que necesita también producción: idiomas, países, roles, tipos, taxonomías, secciones
-- y fuentes conocidas. Nada de esto es una obra ni una novedad: no se inventa catálogo.
-- Los datos ficticios de demostración están en supabase/seed.sql, que solo se aplica en local.

insert into public.languages (code, name_es) values
  ('es', 'Español'), ('ca', 'Catalán'), ('eu', 'Euskera'), ('gl', 'Gallego'),
  ('en', 'Inglés'), ('fr', 'Francés'), ('it', 'Italiano'), ('de', 'Alemán'), ('pt', 'Portugués'),
  ('ja', 'Japonés'), ('ko', 'Coreano'), ('zh-Hans', 'Chino simplificado'), ('zh-Hant', 'Chino tradicional');

insert into public.countries (code, name_es) values
  ('ES', 'España'), ('US', 'Estados Unidos'), ('CA', 'Canadá'), ('GB', 'Reino Unido'),
  ('FR', 'Francia'), ('BE', 'Bélgica'), ('IT', 'Italia'), ('DE', 'Alemania'), ('PT', 'Portugal'),
  ('AR', 'Argentina'), ('MX', 'México'), ('JP', 'Japón'), ('KR', 'Corea del Sur'),
  ('CN', 'China'), ('TW', 'Taiwán'), ('HK', 'Hong Kong');

insert into public.credit_roles (id, name_es, applies_to) values
  ('creator', 'Creación', array['work']),
  ('writer', 'Guion', array['work', 'publication']),
  ('artist', 'Dibujo', array['work', 'publication']),
  ('penciller', 'Lápiz', array['work', 'publication']),
  ('inker', 'Entintado', array['work', 'publication']),
  ('colorist', 'Color', array['work', 'publication', 'edition']),
  ('letterer', 'Rotulación', array['work', 'publication', 'edition']),
  ('cover_artist', 'Portada', array['publication', 'edition']),
  ('original_story', 'Obra original', array['work']),
  ('translator', 'Traducción', array['edition']),
  ('editor', 'Edición', array['publication', 'edition']);

insert into public.publication_kinds (id, name_es, is_collection) values
  ('issue', 'Número (grapa)', false),
  ('volume', 'Tomo', true),
  ('album', 'Álbum', false),
  ('one_shot', 'Número único', false),
  ('graphic_novel', 'Novela gráfica', false),
  ('integral', 'Integral', true),
  ('omnibus', 'Ómnibus', true),
  ('anthology', 'Antología', true),
  ('digital_episode', 'Episodio digital', false);

insert into public.edition_formats (id, name_es, is_digital) values
  ('hardcover', 'Tapa dura (cartoné)', false),
  ('paperback', 'Rústica', false),
  ('paperback_flaps', 'Rústica con solapas', false),
  ('staple', 'Grapa', false),
  ('digital', 'Digital', true);

insert into public.metadata_sources (id, name, url, license, license_url, requires_attribution, share_alike, status, terms_reviewed_on, notes) values
  ('tintomo-editorial', 'Equipo editorial de TINTOMO', null, 'Datos propios', null, false, false, 'approved', '2026-11-09',
   'Datos introducidos y revisados a mano por el equipo.'),
  ('wikidata', 'Wikidata', 'https://www.wikidata.org', 'CC0 1.0 (espacios Main, Property, Lexeme y EntitySchema)',
   'https://www.wikidata.org/wiki/Wikidata:Licensing', false, false, 'pending_review', null,
   'Según CAT-01. Sin conector aprobado.'),
  ('openlibrary', 'Open Library', 'https://openlibrary.org', 'CC0 para contribuciones; API no destinada a backend comercial',
   'https://openlibrary.org/developers/api', false, false, 'pending_review', null,
   'Según CAT-01. No usar como backend de un servicio comercial.'),
  ('gcd', 'Grand Comics Database', 'https://www.comics.org', 'CC BY-SA 4.0 (confirmación indirecta, con contradicción en los volcados)',
   null, true, true, 'pending_review', null,
   'Según CAT-01. Pendiente de confirmación escrita y revisión legal del efecto ShareAlike.'),
  ('metron', 'Metron', 'https://metron.cloud', 'CC BY-SA 4.0, sin portadas',
   'https://metron-project.github.io/blog/commercial-api-use', true, true, 'pending_review', null,
   'Según CAT-01. Una cuenta por usuario; portadas excluidas.');

-- ─── Taxonomías ─────────────────────────────────────────────────────────────────────────────

insert into public.taxonomy_schemes (id, name_es, description, max_per_work, sort) values
  ('tradition', 'Tradición editorial', 'Origen editorial y cultural: cómic estadounidense, bande dessinée, manga, manhwa...', 1, 1),
  ('demography', 'Demografía editorial', 'Público al que se dirige la revista o el sello de origen. Solo manga y afines.', 1, 2),
  ('genre', 'Género', 'Géneros narrativos. Una obra puede tener varios.', null, 3),
  ('theme', 'Temática', 'Temas y ambientes que no son un género.', null, 4),
  ('work_format', 'Formato de la obra', 'Forma de publicación de la obra, no de una edición concreta.', null, 5);

create function pg_temp.term(scheme text, slug text, label text, parent text default null, sort_order int default 0)
returns void language plpgsql as $$
declare
  new_id uuid;
begin
  insert into public.taxonomy_terms (scheme_id, slug, parent_id, sort)
  values (scheme, slug, (select t.id from public.taxonomy_terms t where t.scheme_id = scheme and t.slug = parent), sort_order)
  returning id into new_id;
  insert into public.taxonomy_term_labels (term_id, language_code, label) values (new_id, 'es', label);
end;
$$;

select pg_temp.term('tradition', 'comic_us', 'Cómic estadounidense', null, 1);
select pg_temp.term('tradition', 'bande_dessinee', 'Bande dessinée (franco-belga)', null, 2);
select pg_temp.term('tradition', 'comic_spanish', 'Cómic español', null, 3);
select pg_temp.term('tradition', 'fumetto', 'Fumetto (italiano)', null, 4);
select pg_temp.term('tradition', 'comic_british', 'Cómic británico', null, 5);
select pg_temp.term('tradition', 'comic_latin_american', 'Historieta latinoamericana', null, 6);
select pg_temp.term('tradition', 'comic_other', 'Otros cómics', null, 7);
select pg_temp.term('tradition', 'manga', 'Manga (Japón)', null, 10);
select pg_temp.term('tradition', 'manhwa', 'Manhwa (Corea)', null, 11);
select pg_temp.term('tradition', 'manhua', 'Manhua (China, Taiwán, Hong Kong)', null, 12);

select pg_temp.term('demography', 'shonen', 'Shōnen', null, 1);
select pg_temp.term('demography', 'seinen', 'Seinen', null, 2);
select pg_temp.term('demography', 'shojo', 'Shōjo', null, 3);
select pg_temp.term('demography', 'josei', 'Josei', null, 4);
select pg_temp.term('demography', 'kodomo', 'Kodomo', null, 5);

select pg_temp.term('genre', 'accion', 'Acción', null, 1);
select pg_temp.term('genre', 'aventura', 'Aventura', null, 2);
select pg_temp.term('genre', 'comedia', 'Comedia', null, 3);
select pg_temp.term('genre', 'drama', 'Drama', null, 4);
select pg_temp.term('genre', 'fantasia', 'Fantasía', null, 5);
select pg_temp.term('genre', 'isekai', 'Isekai', 'fantasia', 6);
select pg_temp.term('genre', 'ciencia_ficcion', 'Ciencia ficción', null, 7);
select pg_temp.term('genre', 'mecha', 'Mecha', 'ciencia_ficcion', 8);
select pg_temp.term('genre', 'terror', 'Terror', null, 9);
select pg_temp.term('genre', 'misterio', 'Misterio', null, 10);
select pg_temp.term('genre', 'policiaco', 'Policíaco y noir', null, 11);
select pg_temp.term('genre', 'romance', 'Romance', null, 12);
select pg_temp.term('genre', 'slice_of_life', 'Slice of life', null, 13);
select pg_temp.term('genre', 'deportes', 'Deportes (spokon)', null, 14);
select pg_temp.term('genre', 'superheroes', 'Superhéroes', null, 15);
select pg_temp.term('genre', 'historico', 'Histórico', null, 16);
select pg_temp.term('genre', 'belico', 'Bélico', null, 17);
select pg_temp.term('genre', 'western', 'Western', null, 18);

select pg_temp.term('theme', 'escolar', 'Ambiente escolar', null, 1);
select pg_temp.term('theme', 'familia', 'Familia', null, 2);
select pg_temp.term('theme', 'gastronomia', 'Gastronomía', null, 3);
select pg_temp.term('theme', 'musica', 'Música', null, 4);
select pg_temp.term('theme', 'sobrenatural', 'Sobrenatural', null, 5);
select pg_temp.term('theme', 'trabajo', 'Mundo laboral', null, 6);
select pg_temp.term('theme', 'postapocaliptico', 'Postapocalíptico', null, 7);

select pg_temp.term('work_format', 'serie_regular', 'Serie regular', null, 1);
select pg_temp.term('work_format', 'miniserie', 'Miniserie', null, 2);
select pg_temp.term('work_format', 'novela_grafica', 'Novela gráfica', null, 3);
select pg_temp.term('work_format', 'one_shot', 'Historia única', null, 4);
select pg_temp.term('work_format', 'antologia', 'Antología', null, 5);
select pg_temp.term('work_format', 'webtoon', 'Webtoon (lectura vertical)', null, 6);
select pg_temp.term('work_format', 'tira', 'Tira de prensa', null, 7);
select pg_temp.term('work_format', 'yonkoma', 'Yonkoma', null, 8);

-- ─── Secciones de la interfaz ───────────────────────────────────────────────────────────────

insert into public.catalog_sections (id, sort, is_visible) values
  ('comics', 1, true),
  ('manga', 2, true),
  -- Manhwa y manhua no son manga. Sección preparada y oculta hasta que producto decida.
  ('manhwa_manhua', 3, false);

insert into public.catalog_section_labels (section_id, language_code, label) values
  ('comics', 'es', 'Cómics'), ('manga', 'es', 'Manga'), ('manhwa_manhua', 'es', 'Manhwa y manhua');

insert into public.catalog_section_terms (section_id, term_id)
select 'comics', id from public.taxonomy_terms
where scheme_id = 'tradition' and slug in ('comic_us', 'bande_dessinee', 'comic_spanish', 'fumetto', 'comic_british', 'comic_latin_american', 'comic_other');
insert into public.catalog_section_terms (section_id, term_id)
select 'manga', id from public.taxonomy_terms where scheme_id = 'tradition' and slug = 'manga';
insert into public.catalog_section_terms (section_id, term_id)
select 'manhwa_manhua', id from public.taxonomy_terms where scheme_id = 'tradition' and slug in ('manhwa', 'manhua');

-- Accesos destacados de Cómics. Son editoriales, no géneros. Solo se registra el nombre y el país:
-- ninguna obra ni dato importado. Añadir otras es insertar filas.
insert into public.publishers (name, kind, country_code, notes) values
  ('Marvel', 'publisher', 'US', 'Entrada mínima para el acceso destacado; sin datos importados.'),
  ('DC', 'publisher', 'US', 'Entrada mínima para el acceso destacado; sin datos importados.'),
  ('Image Comics', 'publisher', 'US', 'Entrada mínima para el acceso destacado; sin datos importados.');

insert into public.catalog_shortcuts (section_id, publisher_id, sort)
select 'comics', id, case name when 'Marvel' then 1 when 'DC' then 2 else 3 end
from public.publishers where name in ('Marvel', 'DC', 'Image Comics') and country_code = 'US';

-- Accesos destacados de Manga: las cinco demografías.
insert into public.catalog_shortcuts (section_id, term_id, sort)
select 'manga', id, sort from public.taxonomy_terms where scheme_id = 'demography';
