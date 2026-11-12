-- TINTOMO · DATA-02A · privacidad de lecturas, colección, deseos y favoritos
-- Datos propios dentro de la transacción (obra, edición y tres personas ficticias): no necesita el seed
-- y no deja nada (rollback). Cubre en la nube lo que el verificador por API omite sin catálogo.
begin;
create extension if not exists pgtap with schema extensions;
-- En la nube, `supabase test db --remote` entra como cli_login_postgres, sin USAGE en extensions ni el
-- search_path de postgres. Se actúa como postgres, igual que en local, durante la transacción.
set local role postgres;
set local search_path = public, extensions;
select plan(16);

-- Mara: dueña. Nico: sin relación. Olga: seguidora autorizada de Mara.
insert into auth.users (id, email) values
  ('e0000000-0000-4000-8000-00000000000a', 'mara-pgtap@demo.invalid'),
  ('e0000000-0000-4000-8000-00000000000b', 'nico-pgtap@demo.invalid'),
  ('e0000000-0000-4000-8000-00000000000c', 'olga-pgtap@demo.invalid');
insert into public.profiles (id, handle, display_name) values
  ('e0000000-0000-4000-8000-00000000000a', 'mara_pgtap', 'Mara'),
  ('e0000000-0000-4000-8000-00000000000b', 'nico_pgtap', 'Nico'),
  ('e0000000-0000-4000-8000-00000000000c', 'olga_pgtap', 'Olga');
insert into public.follows (follower_id, followee_id, approved_for_restricted) values
  ('e0000000-0000-4000-8000-00000000000c', 'e0000000-0000-4000-8000-00000000000a', true);

-- Catálogo mínimo y ficticio, publicado solo dentro de esta transacción.
insert into public.works (id, canonical_title, catalog_state, is_fictional_demo) values
  ('e1000000-0000-4000-8000-000000000001', 'Obra de prueba pgTAP (ficticia)', 'published', true);
insert into public.publications (id, kind_id, catalog_state) values
  ('e2000000-0000-4000-8000-000000000001', 'volume', 'published');
insert into public.editions (id, publication_id, catalog_state) values
  ('e3000000-0000-4000-8000-000000000001', 'e2000000-0000-4000-8000-000000000001', 'published');

-- Lo de Mara: una lectura privada, otra para seguidores, un deseo privado, un ejemplar y su nota.
insert into public.reading_logs (id, user_id, work_id, status, visibility, read_number) values
  ('e4000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-00000000000a', 'e1000000-0000-4000-8000-000000000001', 'reading', 'private', 1),
  ('e4000000-0000-4000-8000-000000000002', 'e0000000-0000-4000-8000-00000000000a', 'e1000000-0000-4000-8000-000000000001', 'finished', 'followers', 2);
insert into public.wishlist_entries (user_id, work_id) values
  ('e0000000-0000-4000-8000-00000000000a', 'e1000000-0000-4000-8000-000000000001');
insert into public.copies (id, user_id, edition_id, medium) values
  ('e5000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-00000000000a', 'e3000000-0000-4000-8000-000000000001', 'physical');
insert into public.copy_notes (copy_id, user_id, note) values
  ('e5000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-00000000000a', 'nota privada');

-- ─── Anónimo ───
set local role anon;
set local request.jwt.claims to '{"role":"anon"}';
select is((select count(*)::int from public.reading_logs where user_id = 'e0000000-0000-4000-8000-00000000000a'), 0,
  'anónimo: no ve lecturas privadas ni de seguidores');
select throws_ok($$ select public.set_favorite_works(array['e1000000-0000-4000-8000-000000000001']::uuid[]) $$, '42501', null,
  'anónimo: no puede fijar favoritos');

-- ─── Nico: sin relación con Mara ───
set local role postgres;
set local role authenticated;
set local request.jwt.claims to '{"sub":"e0000000-0000-4000-8000-00000000000b","role":"authenticated"}';
select is((select count(*)::int from public.reading_logs where user_id = 'e0000000-0000-4000-8000-00000000000a'), 0,
  'otra persona: no ve las lecturas de Mara');
select is((select count(*)::int from public.wishlist_entries where user_id = 'e0000000-0000-4000-8000-00000000000a'), 0,
  'otra persona: no ve sus deseos');
select is((select count(*)::int from public.copies where user_id = 'e0000000-0000-4000-8000-00000000000a'), 0,
  'otra persona: no ve su colección privada');
update public.reading_logs set status = 'abandoned' where id = 'e4000000-0000-4000-8000-000000000001';
select throws_ok(
  $$ insert into public.reading_logs (user_id, work_id, status, read_number)
     values ('e0000000-0000-4000-8000-00000000000a', 'e1000000-0000-4000-8000-000000000001', 'pending', 3) $$,
  '42501', null, 'otra persona: no registra lecturas a nombre de Mara (RLS)');
select throws_ok(
  $$ insert into public.wishlist_entries (user_id, work_id, priority)
     values ('e0000000-0000-4000-8000-00000000000a', 'e1000000-0000-4000-8000-000000000001', 1) $$,
  '42501', null, 'otra persona: no añade deseos a nombre de Mara (RLS)');

-- ─── Olga: seguidora autorizada ───
set local role postgres;
set local role authenticated;
set local request.jwt.claims to '{"sub":"e0000000-0000-4000-8000-00000000000c","role":"authenticated"}';
select results_eq(
  $$ select id from public.reading_logs where user_id = 'e0000000-0000-4000-8000-00000000000a' $$,
  $$ values ('e4000000-0000-4000-8000-000000000002'::uuid) $$,
  'seguidora autorizada: ve la lectura de seguidores, no la privada');
select is((select count(*)::int from public.wishlist_entries where user_id = 'e0000000-0000-4000-8000-00000000000a'), 0,
  'seguidora autorizada: no ve deseos privados');
select is((select count(*)::int from public.copies where user_id = 'e0000000-0000-4000-8000-00000000000a'), 0,
  'seguidora autorizada: no ve la colección mientras sea privada');

-- Mara comparte su colección con seguidores.
set local role postgres;
update public.profiles set collection_visibility = 'followers' where id = 'e0000000-0000-4000-8000-00000000000a';
set local role authenticated;
select is((select count(*)::int from public.copies where user_id = 'e0000000-0000-4000-8000-00000000000a'), 1,
  'seguidora autorizada: ve la colección compartida con seguidores');
select is((select count(*)::int from public.copy_notes where copy_id = 'e5000000-0000-4000-8000-000000000001'), 0,
  'seguidora autorizada: nunca ve las notas del ejemplar');

-- ─── Mara: lo suyo completo, y la actualización ajena no cambió nada ───
set local request.jwt.claims to '{"sub":"e0000000-0000-4000-8000-00000000000a","role":"authenticated"}';
select is((select status from public.reading_logs where id = 'e4000000-0000-4000-8000-000000000001'), 'reading',
  'la actualización de otra persona no cambió la lectura de Mara');
select is(
  (select count(*)::int from public.reading_logs where user_id = 'e0000000-0000-4000-8000-00000000000a')
  + (select count(*)::int from public.wishlist_entries where user_id = 'e0000000-0000-4000-8000-00000000000a')
  + (select count(*)::int from public.copy_notes where user_id = 'e0000000-0000-4000-8000-00000000000a'),
  4, 'Mara ve sus dos lecturas, su deseo y su nota');
select lives_ok($$ select public.set_favorite_works(array['e1000000-0000-4000-8000-000000000001']::uuid[]) $$,
  'Mara fija su favorito');

-- ─── Bloqueo: Mara bloquea a Olga ───
set local role postgres;
insert into public.blocks (blocker_id, blocked_id) values
  ('e0000000-0000-4000-8000-00000000000a', 'e0000000-0000-4000-8000-00000000000c');
set local role authenticated;
set local request.jwt.claims to '{"sub":"e0000000-0000-4000-8000-00000000000c","role":"authenticated"}';
select is(
  (select count(*)::int from public.reading_logs where user_id = 'e0000000-0000-4000-8000-00000000000a')
  + (select count(*)::int from public.copies where user_id = 'e0000000-0000-4000-8000-00000000000a')
  + (select count(*)::int from public.favorite_works where user_id = 'e0000000-0000-4000-8000-00000000000a'),
  0, 'bloqueada: deja de ver lecturas, colección y favoritos de Mara');

select * from finish();
rollback;
