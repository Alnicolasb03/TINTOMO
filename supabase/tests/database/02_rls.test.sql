-- TINTOMO · pgTAP · Row Level Security con identidades distintas
-- Necesita los datos ficticios de supabase/seed.sql (supabase db reset en local).
-- Inés: a…001 · Bruno: a…002 · Leo: a…003 · Noa: a…004.
begin;
create extension if not exists pgtap with schema extensions;
-- En la nube, `supabase test db --remote` entra como cli_login_postgres, sin USAGE en extensions ni el
-- search_path de postgres. Se actúa como postgres, igual que en local, durante la transacción.
set local role postgres;
set local search_path = public, extensions;
select plan(16);

-- ─── Anónimo ───────────────────────────────────────────────────────────────────────────────
set local role anon;
set local request.jwt.claims to '{"role":"anon"}';

select is((select count(*)::int from public.works), 12, 'anon ve solo las obras publicadas');
select is((select count(*)::int from public.wishlist_entries), 0, 'anon no ve deseos privados');
select is((select count(*)::int from public.reviews where id = '90000000-0000-4000-8000-000000000002'), 0,
  'anon no ve una reseña para seguidores');
select throws_ok($$ insert into public.works (canonical_title) values ('Intrusa') $$, '42501', null,
  'anon no escribe en el catálogo');

-- ─── Bruno ─────────────────────────────────────────────────────────────────────────────────
set local role postgres;
set local role authenticated;
set local request.jwt.claims to '{"sub":"a0000000-0000-4000-8000-000000000002","role":"authenticated"}';

select is((select count(*)::int from public.reading_logs where user_id = 'a0000000-0000-4000-8000-000000000001'), 1,
  'Bruno solo ve la lectura pública de Inés');
select is((select count(*)::int from public.copy_notes), 0, 'Bruno no ve notas de ejemplares');
select throws_ok(
  $$ insert into public.reading_logs (user_id, work_id, status)
     values ('a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000005', 'reading') $$,
  '42501', null, 'Bruno no crea lecturas a nombre de Inés');

-- Una actualización bloqueada por RLS no falla: afecta a cero filas. Se comprueba el resultado.
update public.reviews set body = 'cambiada' where id = '90000000-0000-4000-8000-000000000003';
-- Escalada de rol: `set role` se valida contra el usuario de la sesión (aquí, el de pruebas), así que
-- no sirve para comprobarlo. Lo que importa es que authenticated y anon no pertenezcan a service_role;
-- en Supabase, además, el rol sale de un JWT firmado que la app no puede fabricar.
select ok(
  not pg_has_role('authenticated', 'service_role', 'member') and not pg_has_role('anon', 'service_role', 'member'),
  'ni authenticated ni anon pertenecen a service_role');

-- ─── Inés ──────────────────────────────────────────────────────────────────────────────────
set local role postgres;
set local role authenticated;
set local request.jwt.claims to '{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}';

select is((select body from public.reviews where id = '90000000-0000-4000-8000-000000000003'), null,
  'la actualización de Bruno sobre la reseña privada de Inés no cambió nada');
select is((select count(*)::int from public.reading_logs where user_id = 'a0000000-0000-4000-8000-000000000001'), 5,
  'Inés ve sus cinco lecturas');
select is((select count(*)::int from public.reviews where id = '90000000-0000-4000-8000-000000000002'), 1,
  'Inés, seguidora autorizada de Leo, ve su reseña para seguidores');
select lives_ok($$ select public.set_favorite_works(array[
  '10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000001']::uuid[]) $$,
  'Inés reordena sus favoritos en una sola operación');
select results_eq(
  $$ select work_id from public.favorite_works where user_id = 'a0000000-0000-4000-8000-000000000001' order by position $$,
  $$ values ('10000000-0000-4000-8000-000000000003'::uuid), ('10000000-0000-4000-8000-000000000001'::uuid) $$,
  'el nuevo orden de favoritos se guarda');
select throws_ok($$ select public.set_favorite_works(array[
  gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid(), gen_random_uuid()]) $$,
  '23514', null, 'no admite más de cinco favoritos');

-- ─── Perfil privado ────────────────────────────────────────────────────────────────────────
set local role postgres;
update public.profiles set is_public = false where id = 'a0000000-0000-4000-8000-000000000001';
set local role anon;
set local request.jwt.claims to '{"role":"anon"}';
select is((select count(*)::int from public.profiles where id = 'a0000000-0000-4000-8000-000000000001'), 0,
  'anon no ve un perfil privado');
select is((select count(*)::int from public.reading_logs where user_id = 'a0000000-0000-4000-8000-000000000001'), 0,
  'lo público de un perfil privado deja de verse');

set local role postgres;
select * from finish();
rollback;
