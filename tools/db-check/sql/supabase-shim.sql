-- Solo para pruebas locales con PGlite. NUNCA se aplica en Supabase, que ya trae todo esto.
-- Reproduce lo que las migraciones de TINTOMO necesitan de una base Supabase:
-- roles anon, authenticated y service_role; esquema auth con users y auth.uid();
-- y los privilegios por defecto del esquema public, que en Supabase conceden todo a esos roles.
-- Por eso las migraciones revocan explícitamente lo que no debe poder hacerse: igual que en Supabase.

create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;

-- Supabase instala las extensiones (pgTAP incluida) en el esquema extensions.
create schema extensions;
grant usage on schema extensions to anon, authenticated, service_role;

create schema auth;
grant usage on schema auth to anon, authenticated, service_role;

create table auth.users (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  created_at timestamptz not null default now()
);

-- Misma lógica que la función de Supabase: el sujeto del JWT de la petición.
create function auth.uid() returns uuid
language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;

create function auth.role() returns text
language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
  )::text
$$;

grant execute on function auth.uid(), auth.role() to anon, authenticated, service_role;

grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
