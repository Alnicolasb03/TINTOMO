-- TINTOMO · DATA-01 · 0200 catálogo
-- Obra ≠ serie ≠ publicación ≠ edición. Un ejemplar y una lectura (0500) apuntan aquí, nunca al revés.
-- Todas las claves son UUID internos. ISBN y demás identificadores externos viven en tablas propias.

-- Editoriales, sellos y marcas. Marvel, DC o Image son filas, no código.
create table public.publishers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  kind text not null default 'publisher' check (kind in ('publisher', 'imprint', 'brand')),
  -- Un sello o una marca pertenece a una editorial.
  parent_id uuid references public.publishers (id) on delete restrict,
  country_code char(2) references public.countries (code),
  website text,
  is_fictional_demo boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint publisher_not_own_parent check (parent_id is null or parent_id <> id),
  constraint imprint_has_parent check (kind = 'publisher' or parent_id is not null)
);
create unique index publishers_name_country on public.publishers (lower(name), coalesce(country_code, '--'));
create index publishers_parent on public.publishers (parent_id);

create table public.people (
  id uuid primary key default gen_random_uuid(),
  display_name text not null check (length(trim(display_name)) > 0),
  sort_name text,
  native_name text,
  country_code char(2) references public.countries (code),
  is_fictional_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index people_display_name on public.people (lower(display_name));

create table public.person_aliases (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people (id) on delete cascade,
  name text not null,
  language_code text references public.languages (code),
  unique (person_id, name)
);

-- Roles de crédito como datos: guion, dibujo, color, rotulación, traducción...
create table public.credit_roles (
  id text primary key check (id ~ '^[a-z][a-z_]*$'),
  name_es text not null,
  -- Dónde tiene sentido el rol: un traductor pertenece a una edición, no a la obra.
  applies_to text[] not null check (applies_to <@ array['work', 'publication', 'edition'])
);

create table public.works (
  id uuid primary key default gen_random_uuid(),
  -- Título canónico para administración; los visibles salen de work_titles.
  canonical_title text not null check (length(trim(canonical_title)) > 0),
  original_language text references public.languages (code),
  country_of_origin char(2) references public.countries (code),
  first_published_year smallint check (first_published_year between 1800 and 2200),
  status text check (status in ('ongoing', 'completed', 'hiatus', 'cancelled')),
  synopsis text,
  catalog_state public.catalog_state not null default 'draft',
  is_fictional_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index works_state on public.works (catalog_state);

-- Títulos originales, localizados, alternativos y romanizados.
create table public.work_titles (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  language_code text not null references public.languages (code),
  kind text not null check (kind in ('original', 'localized', 'alternative', 'romanized')),
  is_primary boolean not null default false,
  unique (work_id, language_code, title)
);
-- Un único título principal por idioma.
create unique index work_titles_primary on public.work_titles (work_id, language_code) where is_primary;
create index work_titles_search on public.work_titles (lower(title));

create table public.work_relations (
  from_work_id uuid not null references public.works (id) on delete cascade,
  to_work_id uuid not null references public.works (id) on delete cascade,
  kind text not null check (kind in ('sequel_of', 'prequel_of', 'spin_off_of', 'adaptation_of', 'shares_universe_with')),
  primary key (from_work_id, to_work_id, kind),
  constraint work_relation_not_self check (from_work_id <> to_work_id)
);
create index work_relations_to on public.work_relations (to_work_id);

-- Editoriales de origen de una obra (pueden cambiar con el tiempo). Las españolas van en editions.
create table public.work_publishers (
  work_id uuid not null references public.works (id) on delete cascade,
  publisher_id uuid not null references public.publishers (id) on delete restrict,
  role text not null default 'original' check (role in ('original', 'original_imprint', 'serialized_in')),
  from_year smallint,
  to_year smallint,
  primary key (work_id, publisher_id, role),
  constraint work_publisher_years check (to_year is null or from_year is null or to_year >= from_year)
);
create index work_publishers_publisher on public.work_publishers (publisher_id);

-- Capítulos u otras unidades de serialización de una obra (manga, webtoon).
create table public.chapters (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works (id) on delete cascade,
  number_label text not null,
  number_sort numeric not null,
  title text,
  first_released_on date,
  unique (work_id, number_label)
);
create index chapters_order on public.chapters (work_id, number_sort);

-- Serie editorial: una colección de una editorial en un mercado, con su numeración.
create table public.series (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0),
  publisher_id uuid references public.publishers (id) on delete restrict,
  country_code char(2) references public.countries (code),
  language_code text references public.languages (code),
  status text check (status in ('announced', 'ongoing', 'completed', 'cancelled', 'hiatus')),
  start_year smallint,
  end_year smallint,
  catalog_state public.catalog_state not null default 'draft',
  is_fictional_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint series_years check (end_year is null or start_year is null or end_year >= start_year)
);
create index series_publisher on public.series (publisher_id);

-- Tipos de publicación como datos: número, tomo, integral, ómnibus, álbum, one-shot...
create table public.publication_kinds (
  id text primary key check (id ~ '^[a-z][a-z_]*$'),
  name_es text not null,
  is_collection boolean not null default false
);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  series_id uuid references public.series (id) on delete restrict,
  kind_id text not null references public.publication_kinds (id),
  -- Etiqueta, no número: «3», «3.5», «Especial», «0».
  number_label text,
  number_sort numeric,
  title text,
  catalog_state public.catalog_state not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint numbered_needs_sort check (number_label is null or number_sort is not null)
);
create unique index publications_number on public.publications (series_id, number_label)
  where series_id is not null and number_label is not null;
create index publications_series_order on public.publications (series_id, number_sort);

-- Qué contiene una publicación: obras enteras o tramos de capítulos. Así se representan
-- tomos, integrales, recopilatorios y antologías sin duplicar obras.
create table public.publication_contents (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publications (id) on delete cascade,
  work_id uuid not null references public.works (id) on delete restrict,
  position smallint not null check (position > 0),
  chapter_from_id uuid references public.chapters (id) on delete restrict,
  chapter_to_id uuid references public.chapters (id) on delete restrict,
  part_label text,
  is_complete_work boolean not null default false,
  unique (publication_id, position),
  constraint contents_range check (
    (chapter_from_id is null) = (chapter_to_id is null) and not (is_complete_work and chapter_from_id is not null)
  )
);
create index publication_contents_work on public.publication_contents (work_id);

-- Los capítulos de un tramo deben pertenecer a la obra que se declara.
create function private.check_content_chapters() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.chapter_from_id is not null and exists (
    select 1 from public.chapters c
    where c.id in (new.chapter_from_id, new.chapter_to_id) and c.work_id <> new.work_id
  ) then
    raise exception 'los capítulos del tramo no pertenecen a la obra %', new.work_id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger publication_contents_chapters before insert or update on public.publication_contents
  for each row execute function private.check_content_chapters();

-- Formatos físicos o digitales de una edición, como datos.
create table public.edition_formats (
  id text primary key check (id ~ '^[a-z][a-z_]*$'),
  name_es text not null,
  is_digital boolean not null default false
);

-- Edición: manifestación concreta de una publicación en un mercado.
create table public.editions (
  id uuid primary key default gen_random_uuid(),
  publication_id uuid not null references public.publications (id) on delete restrict,
  publisher_id uuid references public.publishers (id) on delete restrict,
  imprint_id uuid references public.publishers (id) on delete restrict,
  country_code char(2) references public.countries (code),
  language_code text references public.languages (code),
  format_id text references public.edition_formats (id),
  edition_label text,
  page_count smallint check (page_count > 0),
  price_cents integer check (price_cents >= 0),
  currency char(3) check (currency ~ '^[A-Z]{3}$'),
  is_original_edition boolean not null default false,
  -- Novedades (0400): estado y fechas consolidados; el historial de anuncios está en release_announcements.
  release_status text not null default 'published'
    check (release_status in ('announced', 'published', 'postponed', 'cancelled')),
  expected_on date,
  expected_precision public.date_precision,
  released_on date,
  catalog_state public.catalog_state not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint price_needs_currency check ((price_cents is null) = (currency is null)),
  constraint expected_needs_precision check ((expected_on is null) = (expected_precision is null)),
  -- Una edición anunciada aún no tiene fecha real.
  constraint announced_not_released check (release_status not in ('announced', 'postponed') or released_on is null)
);
create index editions_publication on public.editions (publication_id);
create index editions_publisher on public.editions (publisher_id);
create index editions_upcoming on public.editions (expected_on) where release_status in ('announced', 'postponed');
create index editions_released on public.editions (released_on desc) where released_on is not null;

-- Sello y editorial deben ser coherentes: el sello pertenece a la editorial de la edición.
create function private.check_edition_imprint() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.imprint_id is not null and not exists (
    select 1 from public.publishers p where p.id = new.imprint_id and p.parent_id is not distinct from new.publisher_id
  ) then
    raise exception 'el sello % no pertenece a la editorial %', new.imprint_id, new.publisher_id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger editions_imprint before insert or update on public.editions
  for each row execute function private.check_edition_imprint();

-- Identificadores de una edición. Un ISBN puede repetirse por error entre tiradas: no es único,
-- se indexa para detectar conflictos y revisarlos a mano.
create table public.edition_identifiers (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.editions (id) on delete cascade,
  scheme text not null check (scheme in ('isbn13', 'isbn10', 'ean13', 'issn', 'upc', 'other')),
  value text not null,
  source_id text references public.metadata_sources (id),
  unique (edition_id, scheme, value),
  constraint isbn13_checksum check (scheme <> 'isbn13' or private.isbn13_valid(value)),
  constraint isbn10_shape check (scheme <> 'isbn10' or value ~ '^[0-9]{9}[0-9X]$')
);
create index edition_identifiers_lookup on public.edition_identifiers (scheme, value);

create table public.edition_relations (
  from_edition_id uuid not null references public.editions (id) on delete cascade,
  to_edition_id uuid not null references public.editions (id) on delete cascade,
  kind text not null check (kind in ('reprint_of', 'translation_of', 'variant_of', 'reissue_of')),
  primary key (from_edition_id, to_edition_id, kind),
  constraint edition_relation_not_self check (from_edition_id <> to_edition_id)
);

-- Créditos: persona y rol sobre exactamente una obra, publicación o edición.
create table public.credits (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references public.people (id) on delete restrict,
  role_id text not null references public.credit_roles (id),
  work_id uuid references public.works (id) on delete cascade,
  publication_id uuid references public.publications (id) on delete cascade,
  edition_id uuid references public.editions (id) on delete cascade,
  position smallint not null default 1,
  credited_as text,
  constraint credit_one_target check (num_nonnulls(work_id, publication_id, edition_id) = 1)
);
create index credits_person on public.credits (person_id);
create index credits_work on public.credits (work_id) where work_id is not null;
create index credits_edition on public.credits (edition_id) where edition_id is not null;
create unique index credits_unique on public.credits
  (person_id, role_id, coalesce(work_id, publication_id, edition_id));

create function private.check_credit_role() returns trigger
language plpgsql set search_path = '' as $$
declare
  target text := case
    when new.work_id is not null then 'work'
    when new.publication_id is not null then 'publication'
    else 'edition' end;
begin
  if not exists (select 1 from public.credit_roles r where r.id = new.role_id and target = any (r.applies_to)) then
    raise exception 'el rol % no se aplica a %', new.role_id, target using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger credits_role before insert or update on public.credits
  for each row execute function private.check_credit_role();

-- Identificadores en fuentes externas (Wikidata, Open Library, GCD...), para cualquier entidad.
create table public.external_ids (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references public.metadata_sources (id),
  external_id text not null,
  url text,
  work_id uuid references public.works (id) on delete cascade,
  person_id uuid references public.people (id) on delete cascade,
  publisher_id uuid references public.publishers (id) on delete cascade,
  series_id uuid references public.series (id) on delete cascade,
  publication_id uuid references public.publications (id) on delete cascade,
  edition_id uuid references public.editions (id) on delete cascade,
  constraint external_one_target check (
    num_nonnulls(work_id, person_id, publisher_id, series_id, publication_id, edition_id) = 1
  )
);
create unique index external_ids_unique on public.external_ids
  (source_id, external_id, coalesce(work_id, person_id, publisher_id, series_id, publication_id, edition_id));
create index external_ids_lookup on public.external_ids (source_id, external_id);

-- Procedencia por campo: de dónde salió cada dato y con qué licencia. Permite retirar o atribuir.
create table public.field_provenance (
  id uuid primary key default gen_random_uuid(),
  source_id text not null references public.metadata_sources (id),
  field_name text not null,
  external_ref text,
  retrieved_at timestamptz not null default now(),
  work_id uuid references public.works (id) on delete cascade,
  person_id uuid references public.people (id) on delete cascade,
  publisher_id uuid references public.publishers (id) on delete cascade,
  series_id uuid references public.series (id) on delete cascade,
  publication_id uuid references public.publications (id) on delete cascade,
  edition_id uuid references public.editions (id) on delete cascade,
  constraint provenance_one_target check (
    num_nonnulls(work_id, person_id, publisher_id, series_id, publication_id, edition_id) = 1
  )
);
create index field_provenance_source on public.field_provenance (source_id);
create index field_provenance_work on public.field_provenance (work_id) where work_id is not null;
create index field_provenance_edition on public.field_provenance (edition_id) where edition_id is not null;

-- Portadas: recurso con derechos propios, nunca un campo de la edición.
create table public.cover_assets (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid references public.editions (id) on delete cascade,
  -- Arte de una obra sin edición concreta (bocetos de la demo).
  work_id uuid references public.works (id) on delete cascade,
  storage_path text not null,
  width integer not null check (width > 0),
  height integer not null check (height > 0),
  alt_text text not null check (length(trim(alt_text)) > 0),
  origin text not null check (origin in ('licensed', 'publisher_provided', 'own', 'ai_generated')),
  rights_holder text,
  usage_basis text,
  usage_documented_on date,
  source_id text references public.metadata_sources (id),
  status text not null default 'pending' check (status in ('pending', 'prototype', 'approved', 'rejected', 'withdrawn')),
  created_at timestamptz not null default now(),
  constraint cover_one_target check (num_nonnulls(edition_id, work_id) = 1),
  -- Aprobar exige base de uso documentada.
  constraint approved_needs_rights check (
    status <> 'approved' or (usage_basis is not null and usage_documented_on is not null and rights_holder is not null)
  )
);
create index cover_assets_edition on public.cover_assets (edition_id) where edition_id is not null;
create index cover_assets_work on public.cover_assets (work_id) where work_id is not null;

-- Arte propio o generado nunca puede ser portada de una obra real.
create function private.check_cover_subject() returns trigger
language plpgsql set search_path = '' as $$
declare
  all_fictional boolean;
begin
  if new.origin not in ('own', 'ai_generated') then
    return new;
  end if;
  if new.work_id is not null then
    select w.is_fictional_demo into all_fictional from public.works w where w.id = new.work_id;
  else
    select coalesce(bool_and(w.is_fictional_demo), false) into all_fictional
    from public.editions e
    join public.publication_contents pc on pc.publication_id = e.publication_id
    join public.works w on w.id = pc.work_id
    where e.id = new.edition_id;
  end if;
  if not coalesce(all_fictional, false) then
    raise exception 'arte % asignado a una obra real', new.origin using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger cover_assets_subject before insert or update on public.cover_assets
  for each row execute function private.check_cover_subject();

create trigger publishers_touch before update on public.publishers for each row execute function private.touch_updated_at();
create trigger people_touch before update on public.people for each row execute function private.touch_updated_at();
create trigger works_touch before update on public.works for each row execute function private.touch_updated_at();
create trigger series_touch before update on public.series for each row execute function private.touch_updated_at();
create trigger publications_touch before update on public.publications for each row execute function private.touch_updated_at();
create trigger editions_touch before update on public.editions for each row execute function private.touch_updated_at();
