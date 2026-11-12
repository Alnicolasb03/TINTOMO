-- TINTOMO · DATA-02A · recuentos de seguimiento (migración 1100)
-- Datos propios dentro de la transacción: no necesita el seed y no deja nada (rollback).
begin;
create extension if not exists pgtap with schema extensions;
-- En la nube, `supabase test db --remote` entra como cli_login_postgres, sin USAGE en extensions ni el
-- search_path de postgres. Se actúa como postgres, igual que en local, durante la transacción.
set local role postgres;
set local search_path = public, extensions;
select plan(12);

-- Xavi: perfil público. Yara: perfil privado. Zoe: sigue a las dos. Xavi y Yara se siguen entre sí.
insert into auth.users (id, email) values
  ('f0000000-0000-4000-8000-00000000000a', 'xavi-pgtap@demo.invalid'),
  ('f0000000-0000-4000-8000-00000000000b', 'yara-pgtap@demo.invalid'),
  ('f0000000-0000-4000-8000-00000000000c', 'zoe-pgtap@demo.invalid');
insert into public.profiles (id, handle, display_name, is_public) values
  ('f0000000-0000-4000-8000-00000000000a', 'xavi_pgtap', 'Xavi', true),
  ('f0000000-0000-4000-8000-00000000000b', 'yara_pgtap', 'Yara', false),
  ('f0000000-0000-4000-8000-00000000000c', 'zoe_pgtap', 'Zoe', true);
insert into public.follows (follower_id, followee_id, approved_for_restricted) values
  ('f0000000-0000-4000-8000-00000000000c', 'f0000000-0000-4000-8000-00000000000a', false),
  ('f0000000-0000-4000-8000-00000000000c', 'f0000000-0000-4000-8000-00000000000b', false),
  ('f0000000-0000-4000-8000-00000000000a', 'f0000000-0000-4000-8000-00000000000b', true),
  ('f0000000-0000-4000-8000-00000000000b', 'f0000000-0000-4000-8000-00000000000a', false);

-- ─── Anónimo ───
set local role anon;
set local request.jwt.claims to '{"role":"anon"}';
select results_eq(
  $$ select followers, following from public.follow_counts('f0000000-0000-4000-8000-00000000000a') $$,
  $$ values (2::bigint, 1::bigint) $$,
  'anónimo: recuentos de un perfil público');
select is((select count(*)::int from public.follow_counts('f0000000-0000-4000-8000-00000000000b')), 0,
  'anónimo: nada de un perfil privado');
select is((select count(*)::int from public.follow_counts('f0000000-0000-4000-8000-0000000000ff')), 0,
  'anónimo: nada de un perfil inexistente, igual que de uno privado');
select throws_ok($$ select private.can_see_follow_counts('f0000000-0000-4000-8000-00000000000a') $$, '42501', null,
  'anónimo no puede llamar a la regla de visibilidad');
select throws_ok($$ select count(*) from public.follows $$, '42501', null,
  'anónimo no lee follows directamente');

-- ─── Zoe: sigue a Yara sin autorización ───
set local role postgres;
set local role authenticated;
set local request.jwt.claims to '{"sub":"f0000000-0000-4000-8000-00000000000c","role":"authenticated"}';
select is((select count(*)::int from public.follow_counts('f0000000-0000-4000-8000-00000000000b')), 0,
  'seguidora sin autorizar: nada de un perfil privado');

-- ─── Xavi: seguidor autorizado de Yara ───
set local role postgres;
set local role authenticated;
set local request.jwt.claims to '{"sub":"f0000000-0000-4000-8000-00000000000a","role":"authenticated"}';
select results_eq(
  $$ select followers, following from public.follow_counts('f0000000-0000-4000-8000-00000000000b') $$,
  $$ values (2::bigint, 1::bigint) $$,
  'seguidor autorizado: recuentos del perfil privado');

-- ─── Yara: su propio perfil privado ───
set local role postgres;
set local role authenticated;
set local request.jwt.claims to '{"sub":"f0000000-0000-4000-8000-00000000000b","role":"authenticated"}';
select results_eq(
  $$ select followers, following from public.follow_counts('f0000000-0000-4000-8000-00000000000b') $$,
  $$ values (2::bigint, 1::bigint) $$,
  'su dueña ve los recuentos de su perfil privado');

-- ─── Bloqueo: Xavi bloquea a Zoe ───
set local role postgres;
insert into public.blocks (blocker_id, blocked_id) values
  ('f0000000-0000-4000-8000-00000000000a', 'f0000000-0000-4000-8000-00000000000c');
set local role authenticated;
set local request.jwt.claims to '{"sub":"f0000000-0000-4000-8000-00000000000c","role":"authenticated"}';
select is((select count(*)::int from public.follow_counts('f0000000-0000-4000-8000-00000000000a')), 0,
  'bloqueada: nada del perfil público de quien la bloquea');
set local request.jwt.claims to '{"sub":"f0000000-0000-4000-8000-00000000000a","role":"authenticated"}';
select is((select count(*)::int from public.follow_counts('f0000000-0000-4000-8000-00000000000c')), 0,
  'el bloqueo actúa en los dos sentidos');

-- El bloqueo borró el seguimiento de Zoe a Xavi: el recuento lo refleja para un tercero.
set local role anon;
set local request.jwt.claims to '{"role":"anon"}';
select results_eq(
  $$ select followers, following from public.follow_counts('f0000000-0000-4000-8000-00000000000a') $$,
  $$ values (1::bigint, 1::bigint) $$,
  'tras el bloqueo, el seguimiento borrado deja de contar');

set local role postgres;
select is(
  (select count(*)::int from public.follows
   where 'f0000000-0000-4000-8000-00000000000c' in (follower_id, followee_id)
     and 'f0000000-0000-4000-8000-00000000000a' in (follower_id, followee_id)),
  0, 'el bloqueo eliminó el seguimiento entre ambas');

select * from finish();
rollback;
