-- TINTOMO · DATA-02A · invariantes de privilegios
-- Ninguna prueba de comportamiento detecta un privilegio de más si RLS lo tapa. Estas sí:
-- miran los privilegios efectivos de anon y authenticated sobre todo lo que expone public.
begin;
create extension if not exists pgtap with schema extensions;
-- En la nube, `supabase test db --remote` entra como cli_login_postgres, sin USAGE en extensions ni el
-- search_path de postgres. Se actúa como postgres, igual que en local, durante la transacción.
set local role postgres;
set local search_path = public, extensions;
select plan(16);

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

-- ─── Funciones con privilegios elevados (migración 1100) ───
select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.prosecdef
     and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))),
  0, 'ninguna función SECURITY DEFINER de public la ejecutan anon ni authenticated');

select is(
  (select pg_get_userbyid(p.proowner)::text from pg_proc p where p.oid = 'private.follow_counts_for(uuid)'::regprocedure),
  'tintomo_follow_counter', 'el recuento lo hace el rol mínimo, no postgres');

select ok(
  (select not r.rolcanlogin and not r.rolbypassrls and not r.rolsuper and not r.rolcreaterole and not r.rolcreatedb and not r.rolinherit
   from pg_roles r where r.rolname = 'tintomo_follow_counter'),
  'tintomo_follow_counter: sin login, sin BYPASSRLS, sin superusuario, sin crear roles ni bases y sin herencia');

select is(
  (select array_agg(table_name || '.' || privilege_type order by 1)::text from information_schema.role_table_grants
   where grantee = 'tintomo_follow_counter'),
  null, 'tintomo_follow_counter no tiene privilegios sobre tablas completas');

select is(
  (select array_agg(table_name || '.' || column_name || '.' || privilege_type order by 1)::text
   from information_schema.column_privileges where grantee = 'tintomo_follow_counter'),
  '{follows.followee_id.SELECT,follows.follower_id.SELECT}',
  'tintomo_follow_counter solo lee follower_id y followee_id de follows');

select ok(
  not has_schema_privilege('tintomo_follow_counter', 'public', 'create')
  and not has_schema_privilege('tintomo_follow_counter', 'private', 'create'),
  'tintomo_follow_counter no puede crear objetos');

-- PostgreSQL 16+ deja a quien crea un rol una pertenencia con solo ADMIN (sin heredar ni actuar como él),
-- concedida por supabase_admin. Lo que importa es que postgres no pueda usar los privilegios del rol mínimo.
-- En PGlite postgres es superusuario y pg_has_role siempre es verdadero: allí se omite, con su motivo.
select case when (select rolsuper from pg_roles where rolname = 'postgres')
  then skip('postgres es superusuario en esta base (PGlite): solo aplica en Supabase', 1)
  else ok(
    not pg_has_role('postgres', 'tintomo_follow_counter', 'usage')
    and not pg_has_role('postgres', 'tintomo_follow_counter', 'set'),
    'postgres no hereda ni puede actuar como el rol mínimo (la pertenencia temporal se retiró)')
end;

select ok(
  not has_function_privilege('anon', 'private.can_see_follow_counts(uuid)', 'execute')
  and not has_function_privilege('authenticated', 'private.can_see_follow_counts(uuid)', 'execute'),
  'la regla de visibilidad no la ejecutan anon ni authenticated');

select * from finish();
rollback;
