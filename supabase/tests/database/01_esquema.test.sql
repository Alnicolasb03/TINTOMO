-- TINTOMO · pgTAP · estructura y privilegios
-- Se ejecuta con `supabase test db` (local, con Docker) o con tools/db-check (PGlite).
begin;
create extension if not exists pgtap with schema extensions;
-- En la nube, `supabase test db --remote` entra como cli_login_postgres, sin USAGE en extensions ni el
-- search_path de postgres. Se actúa como postgres, igual que en local, durante la transacción.
set local role postgres;
set local search_path = public, extensions;
select plan(12);

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0, 'todas las tablas de public tienen RLS');

select has_table('public', 'reading_events', 'existe el diario de lectura');
select has_table('public', 'review_revisions', 'existe el historial de reseñas');
select col_not_null('public', 'work_terms', 'certainty', 'la certeza de un término es obligatoria');

-- Escritura del catálogo: nadie desde la app.
select ok(not has_table_privilege('authenticated', 'public.works', 'insert'), 'authenticated no inserta obras');
select ok(not has_table_privilege('anon', 'public.works', 'update'), 'anon no modifica obras');
select ok(not has_table_privilege('authenticated', 'public.taxonomy_terms', 'delete'), 'authenticated no borra términos');
select ok(not has_table_privilege('authenticated', 'public.release_announcements', 'insert'), 'authenticated no inserta novedades');

-- Notas de ejemplar: anónimo ni siquiera puede consultarlas.
select ok(not has_table_privilege('anon', 'public.copy_notes', 'select'), 'anon no lee notas de ejemplares');

-- Una tabla nueva de public nace sin permisos para la app.
create table public.tabla_de_prueba (id int);
select ok(not has_table_privilege('anon', 'public.tabla_de_prueba', 'select'), 'una tabla nueva no se concede a anon');
select ok(not has_table_privilege('authenticated', 'public.tabla_de_prueba', 'insert'), 'una tabla nueva no se concede a authenticated');

-- La función de favoritos no la ejecuta un anónimo.
select ok(not has_function_privilege('anon', 'public.set_favorite_works(uuid[])', 'execute'), 'anon no ejecuta set_favorite_works');

select * from finish();
rollback;
