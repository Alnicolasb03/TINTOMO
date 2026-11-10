# DATA-02A — Preparación y validación de Supabase

Actualizado: 2026-11-10. Rama `data-02a-supabase`, creada desde `main` tras fusionar `data-01r-design-03a` por fast-forward (`15c9054`).

## 1. Dónde se ha probado cada cosa

| Entorno | Qué | Resultado |
|---|---|---|
| **PGlite 0.5.15 · PostgreSQL 18.6** | 9 migraciones, seed, 69 pruebas en TypeScript y 2 archivos pgTAP (28 aserciones) | 72 de 72 |
| **PGlite 0.3.15 · PostgreSQL 17.5** | Las mismas migraciones, el seed y las 69 pruebas en TypeScript; sin pgTAP, porque su extensión solo existe para PGlite 0.5 | 69 de 69 |
| **Supabase local (CLI + Docker)** | Nada: no hay Docker, Podman ni WSL en esta máquina | **No ejecutado** |
| **Supabase remoto (`tintomo-dev`)** | Nada: el proyecto no existe y no hay credenciales | **No ejecutado** |

PGlite no reproduce Supabase: lo imita con `tools/db-check/sql/supabase-shim.sql`. No incluye los roles reales, la propiedad de los esquemas `auth` y `storage`, PostgREST, GoTrue, la pasarela de claves de API, `pg_graphql` ni los privilegios por defecto de `supabase_admin`. Todo lo que dependa de eso sigue sin verificar.

La prueba con PostgreSQL 17 importa porque `supabase/config.toml` fija `major_version = 17`, mientras que hasta ahora todo se había probado en la 18. En la revisión estática no aparece sintaxis exclusiva de la 18. La más reciente que se usa es `unique nulls not distinct`, que existe desde la 15, y `security_invoker` en vistas, también desde la 15.

## 2. Entorno revisado

| Elemento | Estado |
|---|---|
| Supabase CLI | **3.1.0**, la última en npm el 2026-11-10. Instalada como dependencia de desarrollo exacta de `tools/db-check` con `npm install supabase --save-dev`, un método documentado. Se ejecuta con `npx supabase … --workdir ../..`. |
| Node.js | 22.19.0. La CLI por npm exige Node 20 o superior. |
| Docker Desktop | **No instalado.** `supabase start` responde: «docker: command not found (podman also not found)». |
| WSL | No instalado. Docker Desktop en Windows lo usa como motor. |
| Virtualización | Activada en firmware; hipervisor presente. |
| Recursos | 31,9 GB de RAM y 264 GB libres en C:, suficientes para el stack local. |

No se fue a la raíz del repositorio porque, con un `node_modules` en la raíz, Metro podría empezar a resolver desde allí.

## 3. Archivos añadidos

- `supabase/config.toml`, generado por `supabase init` tras comprobar en una copia que solo añade este archivo, `supabase/.gitignore` y `.temp/`, sin tocar migraciones ni seed.
  - Único cambio: `project_id = "tintomo"`.
  - Valores relevantes: PostgreSQL 17; API con los esquemas `public` y `graphql_public` (el esquema `private` no se expone); el seed `./seed.sql` solo se aplica en un `db reset` local.
- `supabase/.gitignore`, de la CLI, que ignora `.temp`, `.branches` y archivos `.env` locales.
- `tools/db-check/src/api/check-api.ts`, el verificador de permisos a través de la API, con `npm run api-check`. Se describe en `DATA_02A_PRUEBAS_SEGURIDAD.md`. **Preparado, comprobado su tipado y su freno de destino; no ejecutado contra Supabase.**
- `tools/db-check/.env.example`, sin secretos.

## 4. Migraciones

Orden lexicográfico por marca de tiempo, el mismo que usa la CLI. Ninguna se ha aplicado en ningún proyecto.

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

«Otras órdenes» agrupa `alter table`, `insert`, `grant`, `revoke`, `drop policy` y `alter default privileges`. La 0800 inserta datos de referencia (idiomas, países, taxonomías y secciones), que también necesita producción; no son obras ni novedades. **El seed no forma parte de las migraciones.**

### Dependencias de Supabase

- Esquema `auth` con `auth.users` y `auth.uid()`.
- Roles `anon`, `authenticated` y `service_role`.
- La extensión `pgtap`, solo para las pruebas.

No se crea ninguna extensión en las migraciones: `gen_random_uuid()` es nativa desde PostgreSQL 13.

### Riesgos al aplicar en Supabase real

1. **Privilegios por defecto de `supabase_admin`.** La 0900 cierra los de `postgres`. Si algo se crea desde el panel como `supabase_admin`, puede nacer con permisos para `anon`. Hay que comprobarlo tras aplicar.
2. **Propiedad y `BYPASSRLS`.** Las funciones `security definer` de `private` cuentan con que `postgres` sea dueño de las tablas sin `FORCE ROW LEVEL SECURITY`. En Supabase, `postgres` no es superusuario, así que hay que confirmarlo con los recuentos y las pruebas pgTAP.
3. **`pg_graphql`.** Expone `public` con los mismos permisos y RLS. No se ha probado por GraphQL.

## 5. Procedimiento local, cuando haya Docker

```bash
cd tools/db-check
npx supabase start --workdir ../..
npx supabase db reset --workdir ../..
npx supabase test db --workdir ../..
npx supabase db advisors --workdir ../..
npx supabase status --workdir ../..
npm run api-check
npx supabase stop --workdir ../..
```

- `db reset` es local por defecto: base limpia, migraciones y seed.
- Antes de `npm run api-check`, copia `.env.example` como `.env.local` con la URL y las claves que imprime `status`.

**Nunca** añadas `--remote` a `db reset`.

## 6. Proyecto remoto `tintomo-dev`

Pasos para crearlo, credenciales y comprobaciones previas en `DATA_02A_GUIA_USUARIO.md`.

### Vista previa: qué se aplicaría

Al no existir el proyecto, estarían pendientes **las nueve migraciones** de la tabla anterior, en ese orden, y nada más:
- **ni el seed:** solo se carga con `--include-seed`, que no se usará;
- **ni roles:** solo se crean con `--include-roles`;
- **ni datos de usuario.**

La vista previa real del proyecto se obtendrá con dos órdenes, que no escriben nada:

```bash
npx supabase migration list --remote --workdir ../..
npx supabase db push --remote --dry-run --workdir ../..
```

**La aplicación real exige tu aprobación expresa:** `npx supabase db push --remote --workdir ../..`. Sin `--yes` ni `SUPABASE_YES`, la CLI pide confirmación antes de cambiar un proyecto alojado.

## 7. Lo que no se ha hecho

- No se ha instalado Docker ni WSL, porque requiere tu autorización, permisos de administrador y, probablemente, reiniciar.
- No se ha creado ni vinculado ningún proyecto remoto, ni se ha iniciado sesión en Supabase.
- No se ha tocado la app ni ninguna pantalla.
