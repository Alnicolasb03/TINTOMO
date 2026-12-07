-- DEMO-01 etapa E: permiso de escritura del perfil propio.
--
-- AVISO, escrito el 2026-12-07 al descubrir el error: esta migración **no arregló
-- nada**, porque no había nada roto. `20261109000700_security.sql` ya concedía desde el
-- principio el `update` de estas mismas columnas a `authenticated`, y
-- `20261110000900` añadió `is_public`. Se escribió creyendo que faltaba el permiso de
-- columna, sin comprobarlo: el grant original ocupa dos líneas y la búsqueda que se hizo
-- no lo encontró. Nadie llegó a ver fallar un guardado, porque la pantalla de edición
-- todavía no escribía en ningún sitio.
--
-- Se queda tal cual, y no se borra, por dos razones: ya está aplicada en `tintomo-dev` y
-- anotada en el historial de migraciones, y borrarla separaría el repositorio de la base.
-- Un `grant` repetido no cambia nada: concede lo que ya estaba concedido.
--
-- Lo que sí vale de aquí es la lista explícita de columnas y lo que deja fuera:
--   · `id`, que ata el perfil a la cuenta de auth,
--   · `created_at`, que es historia,
--   · `updated_at`, que lo pone el disparador `profiles_touch`.
-- Una prueba de `tools/db-check` comprueba esa lista, y esa prueba sí es útil: avisa si
-- alguien concede de más.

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
