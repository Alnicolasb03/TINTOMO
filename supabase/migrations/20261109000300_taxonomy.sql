-- TINTOMO · DATA-01 · 0300 taxonomías
-- Clasificaciones como datos, nunca como enum: tradición, demografía, género, temática y formato
-- son esquemas distintos, así que una demografía no puede confundirse con un género.
-- Las secciones de la interfaz (Cómics, Manga...) se definen con reglas sobre esos términos.

create table public.taxonomy_schemes (
  id text primary key check (id ~ '^[a-z][a-z_]*$'),
  name_es text not null,
  description text,
  -- Máximo de términos de este esquema por obra; null = sin límite.
  max_per_work smallint check (max_per_work > 0),
  sort smallint not null default 0
);

create table public.taxonomy_terms (
  id uuid primary key default gen_random_uuid(),
  scheme_id text not null references public.taxonomy_schemes (id) on delete restrict,
  slug text not null check (slug ~ '^[a-z0-9][a-z0-9_-]*$'),
  -- Jerarquía dentro del mismo esquema (isekai dentro de fantasía).
  parent_id uuid references public.taxonomy_terms (id) on delete restrict,
  sort smallint not null default 0,
  is_active boolean not null default true,
  unique (scheme_id, slug),
  constraint term_not_own_parent check (parent_id is null or parent_id <> id)
);

-- El padre debe ser del mismo esquema: un género no cuelga de una demografía.
create function private.check_term_parent() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.parent_id is not null and not exists (
    select 1 from public.taxonomy_terms t where t.id = new.parent_id and t.scheme_id = new.scheme_id
  ) then
    raise exception 'el término padre debe pertenecer al esquema %', new.scheme_id using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger taxonomy_terms_parent before insert or update on public.taxonomy_terms
  for each row execute function private.check_term_parent();

-- Nombres visibles por idioma: preparado para i18n.
create table public.taxonomy_term_labels (
  term_id uuid not null references public.taxonomy_terms (id) on delete cascade,
  language_code text not null references public.languages (code),
  label text not null check (length(trim(label)) > 0),
  description text,
  primary key (term_id, language_code)
);

create table public.work_terms (
  work_id uuid not null references public.works (id) on delete cascade,
  term_id uuid not null references public.taxonomy_terms (id) on delete restrict,
  is_primary boolean not null default false,
  source_id text references public.metadata_sources (id),
  primary key (work_id, term_id)
);
create index work_terms_term on public.work_terms (term_id);

-- Respeta el máximo por esquema (por ejemplo, una sola tradición por obra).
create function private.check_work_term_limit() returns trigger
language plpgsql set search_path = '' as $$
declare
  scheme text;
  limit_per_work smallint;
  current_count int;
begin
  select t.scheme_id, s.max_per_work into scheme, limit_per_work
  from public.taxonomy_terms t join public.taxonomy_schemes s on s.id = t.scheme_id
  where t.id = new.term_id;
  if limit_per_work is null then
    return new;
  end if;
  select count(*) into current_count
  from public.work_terms wt join public.taxonomy_terms t on t.id = wt.term_id
  where wt.work_id = new.work_id and t.scheme_id = scheme and wt.term_id <> new.term_id;
  if current_count >= limit_per_work then
    raise exception 'la obra ya tiene % término(s) de %', limit_per_work, scheme using errcode = 'check_violation';
  end if;
  return new;
end;
$$;
create trigger work_terms_limit before insert or update on public.work_terms
  for each row execute function private.check_work_term_limit();

-- Secciones de la interfaz. Cambiar qué entra en «Cómics» o «Manga» es cambiar datos.
create table public.catalog_sections (
  id text primary key check (id ~ '^[a-z][a-z_]*$'),
  sort smallint not null default 0,
  is_visible boolean not null default true
);

create table public.catalog_section_labels (
  section_id text not null references public.catalog_sections (id) on delete cascade,
  language_code text not null references public.languages (code),
  label text not null,
  primary key (section_id, language_code)
);

-- Una obra está en una sección si tiene alguno de sus términos.
create table public.catalog_section_terms (
  section_id text not null references public.catalog_sections (id) on delete cascade,
  term_id uuid not null references public.taxonomy_terms (id) on delete restrict,
  primary key (section_id, term_id)
);

-- Accesos destacados de una sección: editoriales o marcas (Marvel, DC, Image) o términos.
create table public.catalog_shortcuts (
  id uuid primary key default gen_random_uuid(),
  section_id text not null references public.catalog_sections (id) on delete cascade,
  publisher_id uuid references public.publishers (id) on delete cascade,
  term_id uuid references public.taxonomy_terms (id) on delete cascade,
  sort smallint not null default 0,
  is_visible boolean not null default true,
  constraint shortcut_one_target check (num_nonnulls(publisher_id, term_id) = 1)
);
create unique index catalog_shortcuts_unique on public.catalog_shortcuts (section_id, coalesce(publisher_id, term_id));
