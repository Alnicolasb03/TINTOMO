# DATA-01R — Revisión del modelo y la seguridad antes de Supabase

Actualizado: 2026-11-10. Cambios en `supabase/migrations/20261110000900_data01r_revision.sql`; pruebas en `tools/db-check/` y `supabase/tests/database/`.

**Alcance:** revisión y endurecimiento en local. No se ha conectado Supabase, ni se ha creado proyecto, ni se ha instalado Docker. Las pruebas se ejecutan en PostgreSQL 18.6 (PGlite) con una imitación de Supabase: **no certifican el backend real**.

## 1. Cómo se ha corregido

Con una **migración correctiva** (0900) en lugar de reescribir las ocho anteriores. Consolidar el historial sería técnicamente seguro, porque nada se ha aplicado en un proyecto, pero se ha preferido no hacerlo:

- el historial queda lineal y auditable;
- es lo que habrá que hacer de todos modos cuando exista un proyecto;
- la diferencia de coste es nula.

Si producto prefiere un historial limpio antes del primer `db push`, puede consolidarse en una migración inicial única. Es una decisión pendiente.

## 2. Hallazgos y cambios

| Área | Hallazgo | Cambio |
|---|---|---|
| **Demografía y tradición** | Limitadas a una por obra: no admite cambios de revista, ediciones en dos sellos ni coproducciones | Sin límite. Cada término lleva `certainty` (confirmada, probable o disputada) y `priority`. Solo puede haber **un término principal por esquema** |
| **Diario** | Las relecturas existían (`read_number`), pero no había fechas por evento | Nueva `reading_events`: empezar, avanzar, pausar, retomar, terminar y abandonar, con fecha propia. Sigue la visibilidad de su lectura |
| **Reseñas** | Una por persona y obra, sin historial | Se mantiene una reseña principal, porque una relectura no obliga a publicar otra. Al editarla se guarda la versión anterior en `review_revisions`, visible solo para su autoría. Autoría y obra no pueden cambiar |
| **Recopilatorios** | Un integral no podía decir qué números recoge | `publication_contents.source_publication_id` |
| **Favoritos** | Intercambiar dos posiciones fallaba, porque la unicidad se comprobaba fila a fila | Unicidad de posición `deferrable initially deferred`. Nueva función `set_favorite_works(uuid[])`: sustituye en bloque, como máximo cinco y sin repetidos, con bloqueo por persona frente a llamadas simultáneas y RLS aplicado |
| **Perfiles** | No existían perfiles privados | `profiles.is_public`. En un perfil privado, lo marcado como público solo lo ven seguidores autorizados; anónimo no ve el perfil. Con sesión se ve la identidad mínima para poder seguir. Los recuentos se ocultan a quien no tiene acceso |
| **Novedades** | No distinguía fecha estimada, anunciada y confirmada, ni tenía fecha de cancelación ni editorial del anuncio | `editions.expected_status` (estimada, anunciada o confirmada) y `cancelled_on`, con restricciones. `release_announcements` gana `publisher_id` y el estado de fecha notificado |
| **Privilegios por defecto** | Las tablas y funciones nuevas de `public` nacían concedidas a `anon` y `authenticated`, como hace Supabase | Revocados los privilegios por defecto del rol `postgres`: lo nuevo nace cerrado y cada migración concede de forma explícita. Lo comprueba pgTAP |
| **Seed** | Nada impedía ejecutarlo en una base real | Salvaguarda: si hay alguna cuenta cuyo correo no termina en `@demo.invalid`, se detiene sin insertar nada |
| **Escalada de rol** | La prueba prevista (`set role service_role`) no demuestra nada: PostgreSQL valida contra el usuario de la sesión | Se comprueba que `anon` y `authenticated` no son miembros de `service_role`. En Supabase la protección real es el JWT firmado y el rol `authenticator` |
| **Cero filas** | Un `update` o `delete` denegado por RLS no da error, solo afecta a 0 filas | Las pruebas comprueban con `service_role` que el dato **no cambió** |
| **Claims** | — | No se usa ningún claim editable (`user_metadata`, `role`) para autorizar. La administración del catálogo depende solo de `service_role` |

### Revisado y sin cambios
- **Obra, publicación, edición, ejemplar e ISBN.** Las series abiertas, tomos, recopilatorios, integrales y números sueltos ya estaban cubiertos. Un ISBN repetido se admite y se detecta. Las variantes de un mismo número son ediciones de una publicación. Un «vol. 2 #1» es otra serie, así que la unicidad (serie, número) es correcta.
- **Recomendaciones.** Consentimiento desactivado por defecto, motivos guardados y afinidades sin nombres. Sigue sin algoritmo.
  - **Pendiente:** cuando exista, el motivo `followed_rated` solo debe usar contenido visible para quien recibe la recomendación. La base de datos no puede imponerlo; lo deberá respetar el proceso de servidor.
- **`release_calendar`** ya era `security_invoker`.
- **Funciones `security definer`.**
  - Todas tienen el `search_path` vacío y su propietario es `postgres`.
  - Las de `private` no son accesibles por la API. La única en `public` es `follow_counts`, de solo lectura.
  - `set_favorite_works` es `security invoker` y solo la ejecuta `authenticated`.

## 3. Borrado de cuenta y retención

El borrado se hace desde el servidor (API de administración de Supabase Auth o Edge Function con `service_role`), nunca desde la app con la clave pública. Al borrar en `auth.users`:

| Se borra en cascada | Se conserva |
|---|---|
| Perfil, lecturas y su diario, ejemplares y notas, deseos, favoritos, listas y elementos, reseñas y su historial, seguimientos (en ambos sentidos), bloqueos, consentimientos y recomendaciones | El catálogo (obras, ediciones…) y los datos agregados que no identifican a nadie |

No hay anonimización: lo personal desaparece. Si en el futuro hubiera que conservar reseñas públicas de cuentas borradas, haría falta una decisión de producto y una migración. Los plazos legales de conservación (por ejemplo, de moderación) están pendientes de revisión jurídica.

## 4. Pruebas ejecutadas

| Batería | Resultado |
|---|---|
| `tools/db-check` · integridad | 31 de 31 |
| `tools/db-check` · permisos | 21 de 21 |
| `tools/db-check` · revisión DATA-01R | 17 de 17 |
| `supabase/tests/database/*.test.sql` (pgTAP, ejecutado en PGlite con `@electric-sql/pglite-pgtap`) | 2 archivos, 28 aserciones, todas superadas |
| **Total** `npm test` en `tools/db-check` | **72 de 72** |

**Migraciones aplicadas en cada ejecución:** las nueve de `supabase/migrations/` (0100 a 0800 y la correctiva 0900), en orden, sobre una base vacía, seguidas de `seed.sql`. Una prueba comprueba además que, sin seed, no queda ninguna obra.

**pgTAP ejecutado de verdad (en PGlite):**
- `01_esquema.test.sql`, 12 aserciones: RLS en todas las tablas, tablas nuevas, privilegios del catálogo, notas privadas, privilegios por defecto y la función de favoritos.
- `02_rls.test.sql`, 16 aserciones: anónimo, Bruno e Inés con JWT simulado; actualización a cero filas; favoritos; perfil privado.

### Disparador y RLS: pruebas independientes

Varias tablas tienen dos barreras: un disparador de integridad (el evento o la nota deben ser de quien posee la lectura o el ejemplar) y una política RLS (solo se escribe lo propio). Una prueba anterior aceptaba cualquiera de los dos rechazos y no demostraba cuál funcionaba. Ahora cada mecanismo tiene su prueba:

| Barrera | Cómo se aísla | Tabla |
|---|---|---|
| **Solo el disparador** | Se escribe como `service_role`, que se salta RLS: si hay rechazo, viene del disparador | `reading_events`, `copy_notes` |
| **Solo RLS** | Bruno escribe a nombre de Inés sobre una lectura **pública** o un ejemplar de colección **pública**: el disparador los ve, encuentra autoría coherente y no se opone. El rechazo solo puede venir de la política | `reading_events`, `copy_notes` |
| **Las dos a la vez** | Con una lectura **privada** ajena frena primero el disparador, porque corre con los permisos de quien escribe y RLS le oculta la lectura. Se documenta como comportamiento esperado | `reading_events` |

**Limitación:** `check_content_chapters`, `check_edition_imprint`, `check_credit_role` y `check_cover_subject` protegen tablas de catálogo que la app no puede escribir. Ahí no hay dos barreras que separar: el privilegio impide escribir y el disparador se prueba como `postgres`.

Los archivos pgTAP son los que ejecutará `supabase test db`. **Se han ejecutado en PGlite, pero no en Supabase.** El segundo necesita los datos de `seed.sql` (`supabase db reset` en local).

## 5. Diferencias con Supabase real que quedan por verificar

| Aspecto | Imitación local | Qué puede cambiar |
|---|---|---|
| Versión | PostgreSQL 18.6 | Supabase usa 15 o 17. No se usan funciones exclusivas de la 18, pero hay que comprobarlo |
| Auth y JWT | `auth.uid()` lee `request.jwt.claims`; los roles se fijan con `set role` | Tokens firmados reales, caducidad, `authenticator`, PostgREST |
| Privilegios | Roles y privilegios por defecto reproducidos a mano | Roles reales (`supabase_admin`, `authenticator`), propietario real de las tablas y privilegios por defecto de `supabase_admin` |
| API | No hay PostgREST | Esquemas expuestos, RPC, cabeceras, límites |
| Storage | No existe | Buckets y políticas para portadas y avatares |
| Migraciones | Se aplican con `exec` en una sesión | `supabase db push` en transacción por archivo y registro en `supabase_migrations` |
| pgTAP | Paquete PGlite | Extensión de Supabase en `extensions` |

## 5 bis. Permisos y políticas que deben verificarse en Supabase

Probados aquí con `set role` y un JWT simulado. Hay que repetirlos en `tintomo-dev` con **dos cuentas reales con sesión**, a través de la API (PostgREST) y no solo con SQL:

1. Los privilegios efectivos de `anon` y `authenticated` sobre cada tabla tras `db push`, incluidos los que concede `supabase_admin`, que la migración 0900 no puede revocar.
2. Lectura de catálogo publicado frente a borrador, y portadas no aprobadas, como anónimo.
3. Lecturas, ejemplares, notas, deseos, listas y reseñas privados de la cuenta A, invisibles para la cuenta B, y `update` y `delete` de B sobre A con resultado de cero filas sin cambios.
4. Contenido de seguidores con seguidor autorizado y sin autorizar, y que solo quien es seguido concede la autorización.
5. Bloqueo en los dos sentidos.
6. Perfil privado (`is_public = false`) para anónimo, para una cuenta con sesión y para un seguidor autorizado.
7. `set_favorite_works` por RPC: sesión obligatoria, máximo de cinco, sin repetidos y dos llamadas simultáneas.
8. `follow_counts` y `release_calendar` por la API, con su visibilidad.
9. Recomendaciones: solo lectura y descarte de las propias.
10. Que un JWT con `role` manipulado se rechace por firma. Esto no puede probarse fuera de Supabase.
11. Los avisos del Security Advisor tras el primer push.

## 6. Rendimiento de RLS

- **Índices.** Las políticas usan índices existentes: `reading_logs(user_id)`, `copies(user_id)`, `follows` (clave primaria y `followee_id`), `blocks` (clave primaria y `blocked_id`), `lists(owner_id)` y `reviews` (clave única por autor).
- **Coste por fila.** `can_view` cuesta como mucho tres búsquedas por índice. Con miles de filas visibles por consulta, conviene filtrar por propietario en la consulta, que lo hará la app, y paginar.
- **Catálogo.** La comprobación encadena edición → publicación → serie. Con volumen real puede compensar una columna desnormalizada de «visible» mantenida por disparador.
- **Medición.** Debe hacerse con `explain analyze` en el proyecto de desarrollo con datos sintéticos (DATA-02).

## 7. Instrucciones para DATA-02

1. **Proyecto `tintomo-dev`** en una región de la UE, creado por producto. La contraseña de la base de datos no se comparte.
2. **Login recomendado:** correo con código de un solo uso (OTP) o enlace mágico, con verificación. Apple y Google, más adelante. **A confirmar por producto.**
3. **Antes de cualquier `db push`:**
   ```bash
   npx supabase migration list
   ```
   ```bash
   npx supabase db push --dry-run
   ```
   No ejecutar `supabase init` sin revisar antes: crea `config.toml`, pero conviene comprobar que no toca `migrations/`, `seed.sql` ni `tests/`.
4. **Plan de vuelta atrás:** copia (`supabase db dump`) antes de aplicar. Si algo falla, migración correctora, nunca editar una aplicada.
5. **Repetir en el proyecto** las pruebas de permisos con **dos identidades auténticas** (dos cuentas de prueba con sesión real), no solo con `set role`.
6. **Nunca aplicar `seed.sql` en remoto.** Si se quiere demo en desarrollo, en una base sin cuentas reales; la salvaguarda lo impide en caso contrario.
7. **Security Advisor** del panel tras el primer push.

## 8. Recomendaciones de limpieza del repositorio

Sin borrar nada (requiere permiso):

- **`mobile/assets/demo-covers/*.png`** son los seis bocetos originales, unos 2,5 MB con texto generado erróneo, y la app no los usa: usa las copias de `app/`. Recomendación: sacarlos de Git, a un almacén de originales o con Git LFS, y dejar solo las copias optimizadas. Exige `git rm` y, para que no ocupen en el historial, reescribirlo, cosa que **no se ha hecho**.
- **`docs/referencias/tintomo_referencia_visual.png`** contiene material comercial. Nunca ha estado en Git; ahora `.gitignore` lo excluye explícitamente.
- **`docs/TINTOMO_DESIGN_03_BIBLIOTECA_NOCTURNA.md`**: el encargo lo cita como `docs/DESIGN_03_BIBLIOTECA_NOCTURNA.md`. Se ha mantenido el nombre original; renombrarlo queda a tu criterio.

## Nota posterior (DATA-02A, 2026-11-10)

Al inspeccionar Supabase local se vio que la 0900 dejaba `reading_events` y `review_revisions` con todos los privilegios por defecto para `anon` y `authenticated`: crea esas tablas antes de cerrar los privilegios por defecto. RLS impedía las escrituras, pero faltaba la barrera de privilegios. Se corrige en `20261110001000_data02a_privileges.sql` y lo vigila `supabase/tests/database/03_privilegios.test.sql`. Detalle en `docs/DATA_02A_SUPABASE.md` §3.1.
