-- TINTOMO · DATA-02A · invariantes de privilegios
-- Ninguna prueba de comportamiento detecta un privilegio de más si RLS lo tapa. Estas sí:
-- miran los privilegios efectivos de anon y authenticated sobre todo lo que expone public.
begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'public' and grantee = 'anon' and privilege_type <> 'SELECT'),
  0, 'anon solo tiene SELECT en public: nada de INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES ni TRIGGER');

select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'public' and grantee = 'authenticated' and privilege_type in ('TRUNCATE', 'REFERENCES', 'TRIGGER')),
  0, 'authenticated no tiene TRUNCATE, REFERENCES ni TRIGGER en public');

select is(
  (select count(*)::int from information_schema.role_table_grants
   where table_schema = 'public' and grantee = 'anon' and table_name in ('review_revisions', 'copy_notes', 'follows', 'blocks',
     'recommendations', 'recommendation_reasons', 'recommendation_consents')),
  0, 'anon no lee tablas que solo tienen sentido con sesión');

select is(
  (select array_agg(p.proname::text order by p.proname::text) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')),
  array['follow_counts'],
  'anon solo ejecuta follow_counts entre las funciones de public');

select is(
  (select array_agg(p.proname::text order by p.proname::text) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and has_function_privilege('authenticated', p.oid, 'execute')),
  array['follow_counts', 'set_favorite_works'],
  'authenticated solo ejecuta follow_counts y set_favorite_works entre las funciones de public');

select is(
  (select count(*)::int from pg_default_acl d
   join pg_namespace n on n.oid = d.defaclnamespace
   cross join lateral aclexplode(d.defaclacl) a
   where n.nspname = 'public' and pg_get_userbyid(d.defaclrole) = 'postgres'
     and pg_get_userbyid(a.grantee) in ('anon', 'authenticated')),
  0, 'lo que cree postgres en public nace sin permisos para anon y authenticated');

select is(
  (select count(*)::int from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity),
  0, 'todas las tablas de public tienen RLS activado');

select ok(
  (select coalesce('security_invoker=true' = any (c.reloptions), false) from pg_class c
   join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relname = 'release_calendar'),
  'release_calendar usa los permisos de quien consulta');

select * from finish();
rollback;
