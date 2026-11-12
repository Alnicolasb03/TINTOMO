# DATA-02A — Supabase local: preparación y validación

Actualizado: 2026-11-10. Rama `data-02a-supabase`, creada desde `main` tras fusionar `data-01r-design-03a` por fast-forward (`15c9054`).

## 1. Dónde se ha probado cada cosa

| Entorno | Qué | Resultado |
|---|---|---|
| **Supabase local**: CLI 3.1.0, Docker 29.9.3, PostgreSQL 17.11 | 10 migraciones y seed desde base limpia (`db reset`) | Sin errores |
| | `supabase test db`: 3 archivos pgTAP | **36 de 36** |
| | `db advisors --type security --level info` | **0 avisos** |
| | `npm run api-check`: Auth y PostgREST con dos usuarios y acceso anónimo | **58 OK, 0 fallos, 1 omitida** |
| | Privilegios, propietarios y privilegios por defecto, consultados en el catálogo | Revisado; ver §3 |
| **PGlite 0.5.15 · PostgreSQL 18.6** | Migraciones, seed, pruebas en TypeScript y los 3 archivos pgTAP | 73 de 73 |
| **PGlite 0.3.15 · PostgreSQL 17.5** | Copia temporal en el scratchpad, sin pgTAP | 69 de 69 |
| **Supabase remoto `tintomo-dev`** (`mvaqaojtqvacdaxcahys`, eu-central-1, PostgreSQL 17.11) | `db push` de las migraciones 0100 a 1000, autorizado el 2026-11-12; sin seed ni roles | 10 aplicadas, historial correcto |
| | Objetos frente a lo declarado: 49 tablas, 1 vista, 24 disparadores, 79 políticas, 27 funciones y 108 claves ajenas | Coinciden |
| | `test db --remote` con `01_esquema` y `03_privilegios`; `02_rls` no, porque necesita el seed | **20 de 20**; sin rastro después (§3.5) |
| | `db advisors --remote` | **2 avisos de seguridad** sobre `follow_counts` (§3.4) y 94 informativos de rendimiento |
| | **Migración 1100**, autorizada el 2026-11-12, tras revisar la escalada de privilegios (§3.4) | Aplicada; historial con **11 migraciones** |
| | `test db --remote` tras la 1100: `01`, `03`, `04` y `05`; `02` no, porque necesita el seed | **56 de 56** (12 + 16 + 12 + 16); 0 usuarios y 0 datos restantes |
| | `db advisors --remote` tras la 1100 | **0 avisos de seguridad**; 93 informativos de rendimiento |
| | `npm run api-check:remote`: dos usuarios temporales y acceso anónimo | **47 OK, 0 fallos, 1 omitida** (sin catálogo; lo cubre `05`). Claves inventadas o ausentes rechazadas con **401** |
| Supabase local con la 1100 | 11 migraciones desde cero; `test db` con 5 archivos; advisor; API | 72 de 72; 0 avisos; 62 OK, 0 fallos, 1 omitida |

## 2. Entorno

| Elemento | Estado |
|---|---|
| Docker | Engine 29.9.3, contexto `desktop-linux`, Compose v5.7.0 y WSL 2. Antes de arrancar no había contenedores, volúmenes ni redes de otros proyectos. |
| Supabase CLI | 3.1.0, dependencia exacta de `tools/db-check`. Se usa con `npx supabase … --workdir ../..`. |
| Stack local | 12 contenedores `supabase_*_tintomo`: base en 54322, API en 54321, Studio en 54323 y Mailpit en 54324. |
| `supabase_vector` | Se reinicia en bucle porque no alcanza el socket de Docker en Windows. Solo recoge registros para Studio; no afecta a la base ni a la API. No se ha cambiado la configuración de Docker para arreglarlo. |
| `pg_graphql` | **No activado**: `/graphql/v1` responde «pg_graphql extension is not enabled». GraphQL no expone nada. Si se activa, habrá que repetir las pruebas por esa vía. |

## 3. Problemas encontrados y correcciones

### 3.1 Privilegios de más en `reading_events` y `review_revisions` (corregido)

**Qué se vio.** Al consultar los privilegios efectivos en Supabase:
- `anon` y `authenticated` tenían `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES` y `TRIGGER` sobre las dos tablas que crea la 0900;
- `anon`, además, tenía `SELECT` sobre `review_revisions`.

**Causa.**
- Supabase concede por defecto todo sobre las tablas nuevas de `public` a `anon` y `authenticated`.
- La 0900 crea esas tablas antes de cerrar los privilegios por defecto, que se cierran al final del mismo archivo.
- Solo añadía los `GRANT` previstos, sin revocar los heredados.

**Por qué no lo detectó DATA-01R.** PGlite tenía **el mismo defecto**: la imitación sí reproduce esos privilegios por defecto. Faltaba una prueba. Las existentes comprobaban comportamientos, y RLS frenaba las escrituras porque no hay políticas que las permitan. Ninguna miraba si había privilegios de más. **No es una diferencia entre PGlite y Supabase, sino un hueco de cobertura.**

**Riesgo.** Por la API no era explotable:
- RLS rechaza las escrituras;
- RLS deja `review_revisions` vacía para `anon`;
- PostgREST no ofrece `TRUNCATE`.

Pero `TRUNCATE` no pasa por RLS, y faltaba una de las dos barreras del diseño.

**Corrección.**
- Migración `20261110001000_data02a_privileges.sql`: revoca todo a `anon` y `authenticated` en las dos tablas y vuelve a conceder solo lo previsto. Queda así:
  - `reading_events`: `SELECT` para `anon`; `SELECT`, `INSERT`, `UPDATE` y `DELETE` para `authenticated`;
  - `review_revisions`: `SELECT` solo para `authenticated`.
- `supabase/tests/database/03_privilegios.test.sql` comprueba invariantes en vez de casos:
  - `anon` solo tiene `SELECT`, y `authenticated` no tiene `TRUNCATE`, `REFERENCES` ni `TRIGGER`;
  - `anon` no lee las tablas que solo tienen sentido con sesión;
  - las funciones de `public` que pueden ejecutar `anon` y `authenticated` son las previstas;
  - los privilegios por defecto de `postgres` están cerrados;
  - RLS está activado en todas las tablas;
  - `release_calendar` usa `security_invoker`.
- **Comprobación de que la prueba sirve.** Ejecutada antes de aplicar la migración, falló en las tres primeras aserciones, con 12, 6 y 7 privilegios de más. Después pasa, en Supabase y en PGlite.

### 3.2 La pasarela local no valida la clave de API (limitación del entorno)

**Qué se vio.** Una petición con una clave de API inventada, o sin clave, recibe 200.

**Causa.** El `kong.yml` del stack local:
- traduce a JWT solo las dos claves locales conocidas;
- reenvía las demás sin cambios;
- incluye el comentario `# TODO: validate apikey`.

PostgREST, sin JWT válido, atiende como `anon`. Así que es un comportamiento del entorno local, no del esquema.

**Qué se hizo.** No se relajó la prueba:
- **en local** se marca como omitida, con su motivo;
- **en local** se comprueba además que, sin clave o con una inventada, solo se obtiene lo que ve un anónimo: la lista privada da 0 filas;
- **contra un proyecto remoto**, el verificador sigue exigiendo un 401.

### 3.3 `results_eq` y la intercalación de `name` (corregido en la prueba)

`results_eq` fallaba en Supabase al comparar `proname` con un texto («could not determine which collation»). Ese fallo era de la propia prueba, no de la base. Se sustituyó por la comparación de un `array_agg` ordenado.

### 3.4 Advertencias de la nube sobre `follow_counts` (corregido: migración 1100, aplicada)

**Qué se vio.** El Security Advisor de la nube marca dos avisos sobre `public.follow_counts(uuid)`:
- `anon_security_definer_function_executable`;
- `authenticated_security_definer_function_executable`.

Es `SECURITY DEFINER`, su dueño es `postgres`, y la ejecutan `anon` y `authenticated` por `/rest/v1/rpc/follow_counts`. El advisor local no los daba porque su linter es más antiguo: es una diferencia real entre local y nube.

**Análisis.**
- **Lo que expone:** solo dos recuentos. De un perfil público, a cualquiera. De uno privado, solo a su dueño o a un seguidor autorizado. Nada si hay bloqueo, y nada si el perfil no existe, así que no sirve para saber si un perfil existe.
- **El problema real:** el recuento se ejecuta como `postgres`, que en Supabase tiene `BYPASSRLS`, es dueño de todas las tablas y puede crear roles.
- **Por qué no basta una envoltura:** una función `INVOKER` que delegue en otra `DEFINER` de `postgres` callaría el aviso, pero la cadena efectiva seguiría usando esos privilegios.
- **Restricción de Supabase:** `postgres` no puede conceder `USAGE` sobre el esquema `auth` a un rol nuevo, así que un rol mínimo no podría llamar a `auth.uid()`.

**Diseño de la 1100.**

| Función | Tipo | Dueño | La ejecutan | Hace |
|---|---|---|---|---|
| `public.follow_counts(uuid)` | INVOKER, antes DEFINER | `postgres` | `anon`, `authenticated` y `service_role`, como antes | Delega; misma firma y misma RPC |
| `private.follow_counts_for(uuid)` | DEFINER | **`tintomo_follow_counter`** | `anon`, `authenticated` y `service_role`; no está expuesta por la API | Cuenta en `follows` |
| `private.can_see_follow_counts(uuid)` | DEFINER | `postgres` | Solo `tintomo_follow_counter` y `service_role` | Devuelve un booleano: la regla de visibilidad de antes |

`tintomo_follow_counter` está muy acotado:
- no tiene inicio de sesión, `BYPASSRLS`, herencia, superusuario ni permiso para crear roles o bases;
- solo puede leer `follower_id` y `followee_id` de `follows`, mediante una política propia (`count_edges`), porque RLS sigue activa;
- no puede crear objetos;
- `postgres` conserva sobre él solo la pertenencia `ADMIN` que PostgreSQL 16+ da a quien crea un rol. No puede heredar sus privilegios ni actuar como él.

Las funciones nuevas de `private` se revocan a `PUBLIC` una a una, porque los privilegios por defecto solo se cerraron en `public`.

**Pruebas.**
- **`04_follow_counts.test.sql`, de comportamiento.** Crea sus datos dentro de la transacción y los deshace. Cubre:
  - perfil público para un anónimo;
  - perfil privado para un anónimo, para un seguidor sin autorizar, para uno autorizado y para su dueña;
  - identificador inexistente;
  - bloqueo en los dos sentidos;
  - que un anónimo no pueda llamar a la regla de visibilidad ni leer `follows`.
- **`03_privilegios.test.sql`, con 8 invariantes nuevas.**
  - Ninguna función `DEFINER` de `public` ejecutable por `anon` o `authenticated`. Es la regla del linter de la nube, y falló antes de aplicar la 1100.
  - El dueño del recuento, los atributos y los permisos exactos del rol mínimo.
  - Que `postgres` no herede el rol mínimo. En PGlite se omite, con su motivo, porque allí `postgres` es superusuario.
- **El verificador por API** comprueba ahora también los casos positivos: un anónimo ve los recuentos de un perfil público, y un seguidor autorizado y la propia dueña ven los de uno privado. Además comprueba que `follow_counts_for` no se puede invocar por la API.

**Resultados en Supabase local:**
- las 11 migraciones desde cero, sin errores;
- pgTAP 56 de 56;
- Security Advisor sin avisos;
- verificador por API: 62 OK, 0 fallos, 1 omitida.

**Para modificar o borrar esta función en el futuro** hará falta actuar como su dueño. `postgres` puede concederse de nuevo la pertenencia, porque conserva `ADMIN`; la propia 1100 muestra cómo hacerlo.

### 3.5 pgTAP en la nube: rol y `search_path` (corregido en las pruebas)

**Qué pasaba.** `supabase test db --remote` hace tres cosas:
1. instala `pgtap` en `extensions`;
2. ejecuta `pg_prove` como su rol temporal `cli_login_postgres`;
3. al terminar, ejecuta `drop extension pgtap`.

Ese rol no tiene `USAGE` sobre `extensions` ni el `search_path` de `postgres`, así que `plan()` «no existía». Se diagnosticó con un archivo temporal de solo lectura, fuera del repositorio.

**Corrección.** Cada archivo de prueba empieza con `set local role postgres; set local search_path = public, extensions;`. `cli_login_postgres` es miembro de `postgres`, así que puede hacerlo, y es como se ejecutan en local. En `02_rls`, `reset role` pasa a ser `set local role postgres`, porque en la nube `reset` volvería al rol temporal. No cambia ninguna expectativa.

**Sin rastro.** Se tomó una foto del estado remoto antes y otra después de cada ejecución:
- huella de los permisos de `public`;
- número de tablas, funciones y políticas;
- extensiones y usuarios;
- historial de migraciones.

Las dos fotos coinciden, y `pgtap` no queda instalada.

### 3.6 La CLI y las confirmaciones en remoto

- Desde Claude Code, la CLI 3.1.0 se niega a modificar un proyecto alojado sin `--yes` («Nothing was changed»). `--yes` se usó solo en los dos comandos autorizados: `db push --remote` y `test db --remote`. `SUPABASE_YES` no se ha configurado.
- Al conectarse, la CLI crea o renueva en remoto un rol temporal, `cli_login_postgres`, que caduca solo.
- La CLI llama `production` a la rama principal de cualquier proyecto. Se refiere a `tintomo-dev`.

### 3.7 Lo que no ha cambiado respecto a PGlite

En los dos entornos se cumple lo mismo:
- las 10 migraciones y el seed se aplican sin errores;
- `postgres` es dueño de las 49 tablas de `public`; en Supabase no es superusuario, pero tiene `BYPASSRLS`;
- las 14 funciones `security definer` son de `postgres` y tienen `search_path = ''`;
- `anon` solo puede ejecutar `follow_counts` entre las funciones de `public`;
- ninguna tabla de `public` está sin RLS;
- tras la ejecución del verificador no quedan usuarios de prueba en `auth.users`.

## 4. Migraciones

| Migración | Líneas | Tablas | Funciones | Disparadores | Vistas | Políticas | Otras órdenes |
|---|---|---|---|---|---|---|---|
| `20261109000100_base.sql` | 81 | 3 | 2 | 1 | 0 | 0 | 2 |
| `20261109000200_catalog.sql` | 404 | 21 | 4 | 10 | 0 | 0 | 0 |
| `20261109000300_taxonomy.sql` | 117 | 8 | 2 | 2 | 0 | 0 | 0 |
| `20261109000400_releases.sql` | 53 | 1 | 0 | 0 | 1 | 0 | 0 |
| `20261109000500_users.sql` | 184 | 11 | 2 | 7 | 0 | 0 | 0 |
| `20261109000600_recommendations.sql` | 46 | 3 | 0 | 0 | 0 | 0 | 0 |
| `20261109000700_security.sql` | 294 | 0 | 10 | 0 | 0 | 74 | 15 |
| `20261109000800_reference_data.sql` | 170 | 0 | 1 | 0 | 0 | 0 | 15 |
| `20261110000900_data01r_revision.sql` | 247 | 2 | 9 | 4 | 0 | 6 | 25 |
| `20261110001000_data02a_privileges.sql` | 13 | 0 | 0 | 0 | 0 | 0 | 4 |
| `20261112001100_data02a_follow_counts.sql` | 66 | 0 | 3 (2 nuevas y 1 sustituida) | 0 | 0 | 1 | Rol nuevo y concesiones |

- La 0800 inserta datos de referencia que también necesita producción: idiomas, países, taxonomías y secciones.
- El seed no forma parte de las migraciones.
- Ninguna migración crea extensiones.

## 5. Rendimiento (informativo, sin cambios)

`db advisors --type all --level info` da 85 avisos informativos, todos de rendimiento:
- **35 índices sin usar.** Es lo esperable en una base recién creada, sin consultas.
- **50 claves ajenas sin índice.** Casi todas apuntan a tablas de referencia pequeñas, como idiomas, países o fuentes.

Merece la pena valorar, antes de tener datos reales, las que afectan a datos de usuario y a borrados en cascada:
- `copy_notes.user_id`;
- `review_revisions.author_id`;
- `reading_logs.edition_id` y `reading_logs.publication_id`;
- `list_items.work_id`.

No se tocan en este hito: no son un fallo ni una diferencia de entorno.

## 6. Procedimiento local

```bash
cd tools/db-check
npx supabase start --workdir ../..
npx supabase db reset --workdir ../..
npx supabase test db --workdir ../..
npx supabase db advisors --type security --level info --workdir ../..
npx supabase stop --workdir ../..
```

- `db reset` es solo local: base limpia, migraciones y seed.
- Para el verificador de API, genera `tools/db-check/.env.local` a partir de `npx supabase status -o json`, con las claves locales; Git lo ignora. Después ejecuta `npm run api-check`.
- `supabase stop` conserva los datos; `--no-backup` los borra.
- **Nunca** añadas `--remote` a `db reset`.

### 3.8 Revisión de escalada antes de aplicar la 1100

Se revisó antes de aplicar la migración:
- **Pertenencias:** ni `anon`, ni `authenticated`, ni `authenticator` pueden usar o adoptar `tintomo_follow_counter` ni `postgres`. El único miembro del rol mínimo es `postgres`, con solo `ADMIN`: sin herencia y sin `SET`.
- **Creación de objetos:** ninguno de los tres roles puede crear objetos en `public` ni en `private`, así que no pueden suplantar funciones ni tablas.
- **Funciones de la cadena:** las seis son SQL, con `search_path` vacío y sin SQL dinámico.
- **Permisos del rol mínimo:** solo `SELECT` de dos columnas de `follows`, `EXECUTE` de las dos funciones de la cadena y su política.
- **Funciones de `private` ejecutables por `anon`:** lo son las `security definer` porque las políticas RLS las llaman en nombre de quien consulta. No están expuestas por la API, que solo publica `public` y `graphql_public`: el verificador comprueba `406` y `404`. Dos de ellas son de disparador y no se pueden invocar.

## 7. Estado en la nube y siguientes pasos

Hecho en `tintomo-dev`, todo el 2026-11-12 y con autorización expresa en cada paso:
- creación, en eu-central-1;
- vínculo y verificación de identidad;
- vista previa;
- `db push` de las migraciones 0100 a 1000 y, después, de la 1100;
- comprobación de objetos;
- pgTAP de `01`, `03`, `04` y `05`;
- Security Advisor, sin avisos de seguridad;
- verificador por API, 47 OK y 0 fallos.

Pendiente:
1. **`02_rls` en la nube.** Necesita el seed, que no se carga en remoto. Lo cubren `05_privacidad_personal` y el verificador por API.
2. **Avisos informativos de rendimiento:** 50 claves ajenas sin índice y 43 índices sin usar. Decidir con datos reales (§5).
3. **`expo-doctor`:** 19 de 20. Expo ha publicado parches del SDK 58 (`expo` 58.0.24 y otros seis paquetes) después de la última comprobación. Afecta a la app, no a DATA-02A; actualizar con `npx expo install --check` cuando se autorice.
4. **Revisar en el panel:**
   - los privilegios por defecto de `supabase_admin` siguen concediendo todo a `anon`, así que hay que crear tablas solo mediante migraciones;
   - la confirmación de correo, la URL del sitio y los límites de Auth;
   - las copias de seguridad del plan Free.
