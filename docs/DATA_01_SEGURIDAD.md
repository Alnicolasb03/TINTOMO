# DATA-01 — Seguridad y Row Level Security

Actualizado: 2026-11-09. **Ampliado en DATA-01R:** perfiles privados, privilegios por defecto cerrados, diario e historial de reseñas, salvaguarda del seed y pruebas pgTAP (ver `DATA_01R_REVISION.md`). Implementado en `supabase/migrations/20261109000700_security.sql`. Pruebas en `tools/db-check/src/security.test.ts`.

**Verificado en:** PostgreSQL 18.6 (PGlite) con los roles `anon`, `authenticated` y `service_role`, `auth.uid()` y los privilegios por defecto de Supabase reproducidos en `tools/db-check/sql/supabase-shim.sql`. **Falta repetirlo en una instancia real de Supabase.**

## 1. Dos barreras

1. **Privilegios.** Supabase concede por defecto todo sobre `public` a `anon` y `authenticated`. La migración lo **retira** y vuelve a conceder solo lo necesario:
   - Catálogo y referencia: solo `select`.
   - Contenido personal: `select`, `insert`, `update` y `delete` para `authenticated`. Anónimo solo lee lo que puede ser público.
   - Por columnas: de un perfil no se cambian ni `id` ni las fechas. De un seguimiento solo cambia `approved_for_restricted`. De una recomendación, solo `dismissed_at`.
2. **RLS activado en todas las tablas de `public`.** Una prueba falla si alguna tabla queda sin él.

Aunque una política fallara, la primera barrera impide escribir el catálogo desde la app. Y aunque faltara un `grant`, RLS sigue filtrando filas.

## 2. Roles

| Rol | Quién | Puede |
|---|---|---|
| `anon` | App sin sesión | Leer catálogo publicado, perfiles y contenido público |
| `authenticated` | App con sesión | Lo anterior, más lo visible por seguimiento autorizado y escribir **solo lo propio** |
| `service_role` | **Solo servidor**: ingesta y administración del catálogo | Todo; se salta RLS. Su clave nunca va en la app ni en el repositorio |

## 3. Regla de visibilidad

`private.can_view(dueño, nivel)` es la regla única, equivalente a `canView` de la app:

1. Quien es dueño lo ve siempre.
2. Si hay un bloqueo en cualquier sentido, no se ve.
3. `public`: lo ve todo el mundo, también sin sesión.
4. `followers`: solo seguidores **autorizados** por el dueño.
5. `private` o desconocido: no se ve. Ante la duda, se oculta.

Las funciones de `private` son `security definer` con `search_path` vacío. Solo devuelven booleanos y viven en un esquema que la API no expone. La única función `security definer` pública es `follow_counts`, que da recuentos sin revelar quién sigue a quién.

## 4. Políticas por tabla

| Tabla | Leer | Escribir |
|---|---|---|
| Catálogo (`works`, `series`, `publications`, `editions` y dependientes) | Solo `catalog_state = 'published'`, y sus hijos solo si el padre lo está | Nadie desde la app |
| `cover_assets` | Solo `approved` (con base de uso documentada) y de algo publicado | Nadie desde la app |
| `release_announcements`, `release_calendar` | De ediciones publicadas; los anuncios retirados no se ven | Nadie desde la app |
| Referencia y taxonomías | Todo, salvo términos inactivos y secciones o accesos ocultos | Nadie desde la app |
| `profiles` | Todos, salvo bloqueo | Crear y editar el propio |
| `follows` | Las dos partes | Seguir como uno mismo y sin autorizarse; autorizar solo quien es seguido; borrar cualquiera de las partes |
| `blocks` | Quien bloquea | Quien bloquea |
| `reading_logs`, `wishlist_entries`, `lists`, `reviews` | `can_view(dueño, visibility)` | Solo el dueño |
| `copies` | `can_view(dueño, collection_visibility del perfil)` | Solo el dueño |
| `copy_notes` | Solo el dueño, también con la colección compartida | Solo el dueño |
| `favorite_works` | `can_view(dueño, favorites_visibility)` | Solo el dueño |
| `list_items` | Si se puede ver la lista | Solo el dueño de la lista |
| `recommendation_consents` | Solo el dueño | Solo el dueño |
| `recommendations`, `recommendation_reasons` | Solo el dueño | Solo el servidor; la persona solo descarta |

## 5. Pruebas de permisos ejecutadas

Resultado: **21 de 21** en `security.test.ts`. Personas ficticias del seed: Inés, Bruno, Leo, Noa y Teo, más anónimo y `service_role`.

- **Catálogo:**
  - Anónimo y usuarios ven 12 obras publicadas y no el borrador; `service_role` ve 13.
  - Anónimo y usuarios **no pueden** insertar ni modificar obras, ni borrar términos, accesos o fuentes. Todos esos intentos fallan con `permission denied`.
  - Una portada en estado `prototype` no se ve.
  - El calendario de novedades sitúa la novedad ficticia en Manga y la oculta si la edición pasa a borrador.
- **Datos personales:**
  - Inés ve sus 5 lecturas. Bruno y anónimo solo ven la pública.
  - Colección compartida visible y no compartida oculta. Las notas no se ven nunca y anónimo ni siquiera puede consultar esa tabla.
  - Un perfil nuevo nace con colección privada, y los deseos son privados.
  - Bruno no puede modificar, borrar ni apropiarse de registros de Inés.
  - Nadie puede crear lecturas, deseos, reseñas ni favoritos en nombre de otra persona.
  - Nadie edita perfiles ajenos, cambia su `id` ni crea un perfil con el `id` de otra persona.
- **Social:**
  - Reseña pública visible y privada oculta.
  - El contenido `followers` lo ve Inés, seguidora autorizada de Leo, pero no Noa ni anónimo.
  - Seguir no da acceso: quien sigue no puede autorizarse ni al crear el seguimiento ni después. Leo autoriza a Teo y entonces Teo ve el contenido.
  - Nadie ve los seguimientos de otra persona, pero los recuentos son públicos.
  - Una lista privada y sus elementos no se ven ni por id. Inés no puede añadir obras a la lista de Bruno.
  - El bloqueo oculta perfil, reseñas y colección en ambos sentidos, impide volver a seguir y no revela quién te bloqueó.
- **Recomendaciones:** cada persona ve solo las suyas y sus motivos, no puede crearlas ni cambiar su puntuación, solo descartarlas. El consentimiento empieza desactivado y es de cada persona.
- **Funciones:** todas las `security definer` fijan `search_path`, y en `public` solo está `follow_counts`.

**Prueba de mutación:** se abrió temporalmente la política de lectura de `reading_logs` a todo el mundo, y fallaron 2 pruebas. Después se restauró el archivo (comprobado byte a byte).

## 6. Secretos

- **No hay ninguna clave** en el repositorio ni en la app.
- La app solo usará la URL del proyecto y la clave pública (`anon` o «publishable»), que son públicas por diseño. Irán en `mobile/.env` como `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_ANON_KEY`, y `mobile/.env.example` las tendrá vacías.
- La clave `service_role` (o «secret») **nunca** entra en `mobile/`: todo lo que empiece por `EXPO_PUBLIC_` acaba en el paquete de la app.

## 7. Pendiente

- Repetir las pruebas en Supabase real: local con Docker o un proyecto de desarrollo. Opcionalmente, pasarlas a pgTAP para `supabase test db`.
- Ejecutar el *Security Advisor* de Supabase sobre el proyecto de desarrollo.
- Bloqueo frente a contenido ya cacheado en la app, denuncias, moderación y límites de abuso: fases posteriores.
- Políticas de Storage para portadas y avatares.
- El seguimiento autorizado necesita interfaz para conceder y retirar acceso: hoy solo existe en la base de datos.
