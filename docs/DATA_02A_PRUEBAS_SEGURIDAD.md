# DATA-02A — Pruebas de seguridad

Actualizado: 2026-11-10.

## 1. Estado por entorno

| Entorno | Nivel | Resultado |
|---|---|---|
| Supabase local (PostgreSQL 17.11) | API: `npm run api-check` contra Auth y PostgREST, con dos usuarios temporales y acceso anónimo | **58 OK, 0 fallos, 1 omitida** (§3) |
| Supabase local | SQL: `supabase test db`, 3 archivos pgTAP | **36 de 36** |
| Supabase local | `db advisors --type security --level info` | **0 avisos** |
| PGlite (PostgreSQL 18.6 y 17.5) | SQL: roles simulados con `set role` y sesión con `request.jwt.claims` | 73 de 73 y 69 de 69 |
| **Supabase remoto `tintomo-dev`** | SQL: `test db --remote` con `01_esquema` y `03_privilegios` | **20 de 20**; foto del estado idéntica antes y después |
| Supabase remoto | `db advisors --remote` | Antes de la 1100: 2 avisos de seguridad sobre `follow_counts`. **Después: 0** |
| Supabase remoto, tras la 1100 | SQL: `01`, `03`, `04` y `05` | **56 de 56**; sin datos ni usuarios restantes |
| Supabase remoto | API: `npm run api-check:remote`, con dos usuarios temporales | **47 OK, 0 fallos, 1 omitida**. Las claves inventadas o ausentes reciben **401**. Usuarios borrados |
| Supabase local con la 1100 | SQL: 5 archivos pgTAP; API | 72 de 72; 62 OK, 0 fallos, 1 omitida |

Las dos sesiones son reales: Auth emite los JWT de dos usuarios creados con la API de administración, y PostgREST los valida. Al terminar, el verificador borra ambos usuarios; se comprobó que no queda ninguno en `auth.users`.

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

Columna «PGlite»: la prueba de `tools/db-check` que cubre el caso a nivel SQL. Columna «API»: la comprobación de `check-api.ts` y su resultado **obtenido en Supabase local**. En todas las filas coincide con el esperado salvo donde se indica.

| Área | Caso | PGlite | API en Supabase local |
|---|---|---|---|
| Sesión | Token con firma falsa y el id de A | — | `sesion` (401, `PGRST301`) |
| Sesión | Token sin formato JWT | — | `sesion` |
| Sesión | Clave de API inventada o ausente | — | **Omitida en local**: la pasarela local no valida la clave (§3.2 de `DATA_02A_SUPABASE.md`); allí solo da acceso anónimo. **En la nube: 401 en ambos casos** |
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
| `public.follow_counts(uuid)` | `security definer` hasta la 1000; **`security invoker` con la 1100** | **Sí**, RPC para `anon` y `authenticated` | Solo recuentos; vacío si hay bloqueo o el perfil es privado sin acceso. La nube avisa mientras sea `definer`; ver `DATA_02A_SUPABASE.md` §3.4 |
| `private.follow_counts_for(uuid)` (1100) | `security definer`, dueño **`tintomo_follow_counter`** | No | El rol dueño solo lee dos columnas de `follows` |
| `private.can_see_follow_counts(uuid)` (1100) | `security definer`, dueño `postgres` | No; tampoco la ejecutan `anon` ni `authenticated` | Solo devuelve un booleano |
| `public.set_favorite_works(uuid[])` | `security invoker` | Sí, solo `authenticated` | Pasa por RLS; exige sesión, máximo cinco y sin repetidos |

**Vista:** `public.release_calendar` usa `security_invoker = true`, así que aplica la RLS de quien consulta. Una vista sin esa opción se ejecutaría con los permisos de su dueño y se saltaría RLS.

## 5. Privilegios efectivos (nuevo en DATA-02A)

El verificador por API no detecta un privilegio de más que RLS tape. Por eso `03_privilegios.test.sql` comprueba invariantes sobre el catálogo de PostgreSQL. Gracias a él se encontró y se corrigió que `reading_events` y `review_revisions` concedían `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES` y `TRIGGER` a `anon` y `authenticated`. La corrección está en la migración 1000; el detalle, en §3.1 de `DATA_02A_SUPABASE.md`.

| Invariante | Antes de la 1000 | Después |
|---|---|---|
| `anon` solo tiene `SELECT` en `public` | 12 privilegios de más | 0 |
| `authenticated` sin `TRUNCATE`, `REFERENCES` ni `TRIGGER` | 6 de más | 0 |
| `anon` no lee tablas que solo tienen sentido con sesión | 7 de más | 0 |
| Funciones de `public` para `anon`: solo `follow_counts` | Cumple | Cumple |
| Funciones de `public` para `authenticated`: `follow_counts` y `set_favorite_works` | Cumple | Cumple |
| Privilegios por defecto de `postgres` cerrados | Cumple | Cumple |
| RLS en todas las tablas | Cumple | Cumple |
| `release_calendar` con `security_invoker` | Cumple | Cumple |

## 6. Recuentos de seguimiento (`04_follow_counts.test.sql`, con la 1100)

| Quién | Perfil | Resultado esperado y obtenido en local |
|---|---|---|
| Anónimo | Público | Recuentos correctos (2 y 1) |
| Anónimo | Privado o inexistente | Nada, sin distinguir entre ambos |
| Seguidora sin autorizar | Privado | Nada |
| Seguidor autorizado | Privado | Recuentos correctos |
| Su dueña | Privado | Recuentos correctos |
| Bloqueada, en cualquier sentido | Cualquiera | Nada |
| Anónimo | `private.can_see_follow_counts` o `select` en `follows` | `42501` |

## 7. Privacidad personal en la nube (`05_privacidad_personal.test.sql`)

El verificador por API omite lecturas, colección y deseos cuando no hay catálogo publicado, y en la nube no lo hay. `05` crea dentro de su transacción una obra, una edición y tres personas ficticias, y lo deshace al terminar. Comprueba:
- anónimo: no ve lecturas privadas ni de seguidores, y no puede fijar favoritos;
- otra persona: no ve lecturas, deseos ni colección; no escribe a nombre ajeno (RLS); su `UPDATE` no cambia nada;
- seguidora autorizada: ve la lectura de seguidores pero no la privada; no ve deseos privados; ve la colección solo cuando se comparte, y nunca las notas;
- dueña: lo ve todo y fija sus favoritos;
- bloqueo: oculta lecturas, colección y favoritos.

Resultado: 16 de 16 en local y en `tintomo-dev`.

## 8. Pendiente para la nube

1. `02_rls` necesita el seed; en la nube lo sustituyen `05` y el verificador por API.
2. Confirmar que una clave de API inventada recibe 401.
3. Los privilegios por defecto de `supabase_admin` en `public` conceden todo a `anon`; en local se ha visto que es así. Hay que crear tablas solo con migraciones y repetir `03_privilegios` tras cualquier cambio hecho desde el panel.
4. Si se activa `pg_graphql`, repetir los casos por GraphQL.
