-- TINTOMO · DATA-01 · 0100 base
-- Esquema privado para funciones auxiliares (no expuesto por la API), dominios,
-- utilidades de integridad y tablas de referencia: idiomas, países y fuentes de metadatos.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

-- Visibilidad de contenido personal. Dominio sobre texto, no enum: se puede ampliar sin reescribir tablas.
create domain public.visibility as text
  check (value in ('public', 'followers', 'private'));

-- Estado editorial de un registro del catálogo. Solo `published` es visible fuera de la administración.
create domain public.catalog_state as text
  check (value in ('draft', 'published', 'withdrawn'));

-- Precisión de una fecha prevista: «marzo de 2027» no es «15 de marzo de 2027».
create domain public.date_precision as text
  check (value in ('day', 'month', 'quarter', 'year'));

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ISBN-13 con dígito de control correcto. Solo valida forma; nunca identifica una obra.
create function private.isbn13_valid(value text) returns boolean
language plpgsql immutable set search_path = '' as $$
declare
  total int := 0;
  digit int;
begin
  if value !~ '^97[89][0-9]{10}$' then
    return false;
  end if;
  for i in 1..12 loop
    digit := substr(value, i, 1)::int;
    total := total + digit * (case when i % 2 = 0 then 3 else 1 end);
  end loop;
  return (10 - total % 10) % 10 = substr(value, 13, 1)::int;
end;
$$;

-- Idiomas en BCP 47 (es, ja, ko, zh-Hans, en...). Tabla, no enum: se añaden sin migrar tipos.
create table public.languages (
  code text primary key check (code ~ '^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$'),
  name_es text not null
);

-- Países ISO 3166-1 alfa-2.
create table public.countries (
  code char(2) primary key check (code ~ '^[A-Z]{2}$'),
  name_es text not null
);

-- Fuente de un dato de catálogo y sus condiciones. Nada se publica de una fuente no aprobada.
create table public.metadata_sources (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9_-]*$'),
  name text not null,
  url text,
  license text not null,
  license_url text,
  attribution_text text,
  requires_attribution boolean not null default true,
  share_alike boolean not null default false,
  allows_redistribution boolean,
  terms_reviewed_on date,
  status text not null default 'pending_review'
    check (status in ('approved', 'pending_review', 'blocked')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Una fuente aprobada debe tener sus condiciones revisadas.
  constraint approved_needs_review check (status <> 'approved' or terms_reviewed_on is not null)
);

create trigger metadata_sources_touch before update on public.metadata_sources
  for each row execute function private.touch_updated_at();
