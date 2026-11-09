# db-check

Verificación local del esquema de `supabase/` sin servidor, sin Docker y sin red.

Usa [PGlite](https://github.com/electric-sql/pglite) (Apache-2.0): PostgreSQL 18 compilado a WebAssembly, en memoria y dentro de Node. Antes de las migraciones aplica `sql/supabase-shim.sql`, que reproduce lo que estas necesitan de Supabase:

- los roles `anon`, `authenticated` y `service_role`;
- `auth.users` y `auth.uid()`;
- los privilegios por defecto de `public`.

```bash
npm install
npm test        # integridad, relaciones y permisos
npm run typecheck
```

- `src/harness.ts`: crea la base, aplica migraciones y seed, y ejecuta consultas como anónimo, como una persona (`set role` + JWT) o como `service_role`.
- `src/integrity.test.ts`: migraciones, claves, restricciones, recopilatorios, taxonomías, portadas y biblioteca.
- `src/security.test.ts`: privilegios y RLS con intentos de acceso no autorizado.

**Límite:** es una imitación. Antes de dar el esquema por bueno en producción hay que repetir las pruebas en Supabase (`supabase start` y `supabase db reset`, o un proyecto de desarrollo).
