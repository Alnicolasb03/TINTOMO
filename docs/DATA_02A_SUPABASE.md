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
| **Supabase remoto (`tintomo-dev`)** | Nada: no existe y no se ha creado | **No ejecutado** |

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

### 3.4 Lo que no ha cambiado respecto a PGlite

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

## 7. Antes de usar Supabase en la nube

Pasos de creación, credenciales y comprobaciones en `DATA_02A_GUIA_USUARIO.md`.

1. Crear `tintomo-dev` en una organización de desarrollo, con plan Free y región de la UE.
2. Vista previa con `migration list --remote` y `db push --remote --dry-run`. Deben salir **las 10 migraciones**, sin seed ni roles.
3. **Aprobación expresa** antes de `db push --remote`.
4. En la nube:
   - repetir `test db --remote` y `db advisors --remote`;
   - ejecutar el verificador con `API_CHECK_ALLOW_REMOTE=tintomo-dev`, que crea y borra dos usuarios de prueba;
   - confirmar que una clave inventada recibe 401 (§3.2).
5. Revisar en el panel lo que no se puede probar en local:
   - los privilegios por defecto de `supabase_admin` siguen concediendo todo a `anon`, como se ve en local;
   - por eso no deben crearse tablas desde el panel, sino solo mediante migraciones; o, si se crean, revisar sus permisos;
   - la confirmación de correo, la URL del sitio y los límites de Auth;
   - las copias de seguridad del plan Free.
6. Decidir los índices de §5.
