-- DEMO-01 etapa E: que cada cual pueda editar su propio perfil.
--
-- La política `update_own` existe desde 20261109000700 y ya dice lo correcto: solo
-- el dueño cambia su fila. Lo que faltaba era el permiso de columna. `20261109000700`
-- concedió `select, insert` sobre `profiles`, y `20261110000900` añadió
-- `update (is_public)`; el resto de columnas no tenía permiso de escritura, así que
-- nadie podía cambiar ni su nombre. Una política sin GRANT no basta.
--
-- Se conceden una a una, y a propósito quedan fuera:
--   · `id`, que ata el perfil a la cuenta de auth,
--   · `created_at`, que es historia,
--   · `updated_at`, que lo pone el disparador `profiles_touch`.

grant update (
  handle,
  display_name,
  bio,
  ink,
  show_header,
  favorites_visibility,
  collection_visibility,
  locale
) on public.profiles to authenticated;
