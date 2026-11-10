# DATA-02A — Pruebas de seguridad

Actualizado: 2026-11-10.

## 1. Estado por entorno

- **PGlite, nivel SQL:**
  - ejecutado en PostgreSQL 18.6 (72 de 72) y en 17.5 (69 de 69, sin pgTAP);
  - los roles se simulan con `set role` y la sesión con `request.jwt.claims`.
- **Supabase local, nivel API:** preparado en `tools/db-check/src/api/check-api.ts` y **no ejecutado**, porque no hay Docker.
- **Supabase remoto:** nada.

Ninguna fila de este documento cuenta como verificada en Supabase hasta que `npm run api-check` y `supabase test db` se ejecuten contra un stack real.

## 2. Cómo se distingue un privilegio SQL de RLS

| Señal | Causa | Ejemplo por la API |
|---|---|---|
| Error `42501` con «permission denied for table/function/column» | Falta un `GRANT`: el rol no puede ni intentarlo | Anónimo hace `POST /lists` |
| Error `42501` con «new row violates row-level security policy» | Hay privilegio, pero `WITH CHECK` rechaza la fila | B crea una lista con `owner_id` de A |
| Respuesta 2xx con **cero filas** en `GET`, `PATCH` o `DELETE` | Hay privilegio, pero `USING` oculta la fila; no hay error | B intenta borrar la lista privada de A |
| 401, código `PGRST30x` o error de JWT o de clave | La sesión o la clave no son válidas; no llega a la base | Token con firma falsa |
| 404 o 406, código `PGRST106`, `PGRST202` o `PGRST205` | El objeto no está expuesto por la API | Llamar a `private.can_view` |
| Código `23xxx` | Restricción de datos: `check`, `unique` o clave ajena | Seis favoritos |

PostgREST responde 401 a `anon` y 403 a `authenticated` ante el mismo `42501`. Por eso el verificador clasifica por código y mensaje, no solo por estado HTTP.

## 3. Matriz

Columna «PGlite»: la prueba de `tools/db-check` que cubre el caso a nivel SQL. Columna «API»: la comprobación de `check-api.ts` y el resultado esperado.

| Área | Caso | PGlite (ejecutado) | API (preparado, sin ejecutar) |
|---|---|---|---|
| Sesión | Token con firma falsa y el id de A | — | `sesion` (401) |
| Sesión | Token sin formato JWT | — | `sesion` |
| Sesión | Clave de API inventada | — | `sesion` |
| Perfiles | Crear el perfil de otra persona | «no se pueden crear registros en nombre de otra persona» | `rls` |
| Perfiles | Anónimo crea un perfil | Privilegios de `anon` | `privilegio` |
| Perfiles | Cambiar `created_at` (columna sin `GRANT`) | «un perfil solo lo edita su dueño, y nunca cambia su id» | `privilegio` |
| Perfiles | B edita el perfil de A | Ídem | `filtrado`, 0 filas |
| Perfiles privados | Anónimo deja de ver el perfil y lo público de A | «lo público de un perfil privado solo lo ven sus seguidores autorizados» | `filtrado`, 0 filas |
| Seguidores | Seguirse con autorización ya concedida | «seguir no da acceso…» | `rls` |
| Seguidores | Autorizarse a uno mismo | Ídem | `filtrado`, 0 filas |
| Seguidores | Autorizado ve lo público y lo de seguidores | «solo seguidores autorizados ven el contenido de seguidores» | `ok`, 2 filas |
| Recuentos | `follow_counts` de un perfil privado, anónimo o bloqueado | «quién sigue a quién solo lo ven las dos partes…» | `ok`, 0 filas |
| Listas | Propietaria ve 3; otro y anónimo, solo la pública | «una lista privada y sus elementos no se ven…» | `ok`, 3, 1 y 1 filas |
| Listas | B edita o borra la privada de A | «nadie lee ni cambia lo privado de otra persona» | `filtrado`, 0 filas |
| Listas | B crea una lista a nombre de A | «no se pueden crear registros en nombre de otra persona» | `rls` |
| Listas | Anónimo crea una lista | Privilegios de `anon` | `privilegio` |
| Lecturas | B, aun autorizado, no ve ni cambia una lectura privada | «lecturas privadas: solo las ve su dueña» | `filtrado`, 0 filas |
| Lecturas | B escribe una lectura a nombre de A | Pruebas separadas de RLS y disparador (DATA-01R) | `rls` |
| Deseos | Privados por defecto | «deseos privados por defecto» | `filtrado`, 0 filas |
| Colección | Privada; visible al compartirla con seguidores; notas nunca | «colección: privada por defecto…» | `filtrado`, luego `ok` y notas con 0 filas |
| Favoritos | `set_favorite_works` sin sesión, seis obras o una | «set_favorite_works sustituye en bloque…» | `privilegio`, `restriccion` y `ok` |
| Catálogo | Usuario con sesión escribe en `works` | «nadie desde la app escribe en el catálogo» | `privilegio` |
| Vistas | `release_calendar` no muestra ediciones que `editions` oculta | «el calendario de novedades … respeta lo publicado» | Ninguna edición de más |
| Funciones | El esquema `private` no se expone y `can_view` no se puede invocar | «las funciones security definer fijan search_path y viven fuera de la API» | `no_expuesto` |
| Bloqueo | Borra el seguimiento y oculta perfil, listas y recuentos; impide volver a seguir | «el bloqueo oculta en ambos sentidos» | `filtrado` y `rls` |
| Clave secreta | Lee lo privado: salta RLS | Rol `service_role` | `ok`, 1 fila. Prueba que la clave nunca debe ir en la app |

Por diseño, las lecturas, la colección, los deseos y los favoritos necesitan una obra publicada. En un proyecto remoto sin seed, el verificador las marca como **omitidas** en lugar de inventar catálogo.

## 4. Funciones con privilegios elevados

Todas fijan `search_path = ''`.

| Función | Tipo | ¿Expuesta por la API? | Riesgo comprobado |
|---|---|---|---|
| `private.is_blocked_between`, `can_view`, `collection_visible`, `favorites_visible`, `profile_is_public`, `is_approved_follower` | `security definer`, solo lectura | No: esquema `private` | Solo devuelven booleanos; las usan las políticas |
| `private.work_visible`, `series_visible`, `publication_visible`, `edition_visible`, `target_visible` | `security definer`, solo lectura | No | Ídem |
| `private.drop_follows_on_block` | `security definer`, disparador | No | Solo borra seguimientos entre bloqueador y bloqueado |
| `private.keep_review_revision` | `security definer`, disparador | No | Copia la versión anterior de una reseña propia |
| `public.follow_counts(uuid)` | `security definer` | **Sí**, RPC para `anon` y `authenticated` | Solo recuentos; vacío si hay bloqueo o el perfil es privado sin acceso |
| `public.set_favorite_works(uuid[])` | `security invoker` | Sí, solo `authenticated` | Pasa por RLS; exige sesión, máximo cinco y sin repetidos |

**Vista:** `public.release_calendar` usa `security_invoker = true`, así que aplica la RLS de quien consulta. Una vista sin esa opción se ejecutaría con los permisos de su dueño y se saltaría RLS.

## 5. Pendiente para Supabase real

1. Ejecutar `supabase test db` (pgTAP) y `npm run api-check` en local.
2. Ejecutar `supabase db advisors` y revisar el Security Advisor.
3. Revisar los privilegios efectivos de `anon` y `authenticated`, incluidos los objetos que cree `supabase_admin`.
4. Probar GraphQL (`pg_graphql`) con los mismos casos que la API.
5. Repetir lo anterior en `tintomo-dev`, solo tras tu aprobación. En remoto, el verificador crea y borra dos usuarios de prueba con la clave secreta.
