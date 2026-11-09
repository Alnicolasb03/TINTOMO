# DATA-01 — Plan de integración de la app con Supabase

Actualizado: 2026-11-09. **Nada está conectado.** La app sigue con datos demo en memoria; no hay cuentas, red ni claves.

## 1. Arquitectura propuesta

```
Pantallas y componentes
   │  hooks de datos (DATA-02): useWork, useMyLibrary, useProfile...
   ▼
Repositorios  ── mobile/src/data/repositories/types.ts (contratos)
   ├── demo.ts      implementación en memoria (hecha, probada)
   └── supabase.ts  implementación real (DATA-02, no escrita)
          │  supabase-js con la clave pública; la sesión decide quién es quien mira
          ▼
       Supabase: PostgREST + RLS (supabase/migrations)
```

- **Contratos asíncronos** (`CatalogRepository`, `LibraryRepository` y `SocialRepository`): las pantallas no sabrán de dónde vienen los datos.
- **La seguridad no está en la app.**
  - Los repositorios no filtran permisos por id: lo hace RLS en el servidor.
  - `canView` se queda como ayuda de interfaz.
  - La implementación demo reproduce las mismas reglas para que la app se comporte igual.
- **Conversión de filas.** `mappers.ts` traduce filas del esquema a tipos de la app (`workFromRow`, `readingLogFromRow`) y tiene pruebas. Cuando exista el proyecto, sus tipos se generarán con `supabase gen types typescript`.
- **Taxonomía.** `domain/taxonomy.ts` reproduce las secciones con los mismos slugs que la base de datos, y una prueba vigila que coincidan. Con Supabase, las reglas llegarán de `catalog_sections` y `catalog_section_terms`.

## 2. Hecho en este hito

| Archivo | Qué |
|---|---|
| `data/repositories/types.ts` | Contratos |
| `data/repositories/demo.ts` | Implementación demo, sin persistencia |
| `data/repositories/mappers.ts` | Filas → dominio |
| `domain/taxonomy.ts` | Secciones Cómics y Manga |
| `domain/catalog.ts` | `format` sustituido por `tradition` y `workFormats` |
| Explorar, Biblioteca, ficha de obra y tarjetas | Clasificación «Cómics / Manga» en la interfaz |

Las pantallas **siguen usando `useDemoSession`**. No se ha cambiado su forma de obtener datos.

## 3. Componentes que habrá que adaptar (DATA-02)

| Componente | Hoy | Con Supabase |
|---|---|---|
| `state/demo-session.tsx` | Estado global en memoria y persona fija | Proveedor de sesión (Supabase Auth) más repositorios; estados de carga y error |
| `app/(tabs)/index.tsx` | Lecturas y catálogo demo | `library.myReadingLogs` y novedades de `release_calendar` |
| `app/(tabs)/explorar.tsx` | Filtra la lista demo | `catalog.listWorks({ section })` paginado; búsqueda |
| `app/(tabs)/biblioteca.tsx` | Calcula todo en memoria | `myReadingLogs`, `myCopies` y `myWishlist`; filtros en consulta |
| `app/(tabs)/comunidad.tsx` | Feeds calculados en memoria | Consultas de reseñas y listas visibles; actividad (diseño pendiente) |
| `app/(tabs)/perfil.tsx`, `components/profile/profile-view.tsx` | Perfil demo | `profiles`, `favorite_works`, `follow_counts` |
| `app/obra/[id].tsx` | Obra y ediciones demo | `getWork`, `editionsOfWork`, reseñas públicas, portada aprobada |
| `app/usuario/[handle].tsx` | Busca por handle en memoria | `profileByHandle`; 404 si no existe o hay bloqueo |
| `app/lista/[id].tsx`, `app/coleccion/[handle].tsx` | Comprueban visibilidad en la app | RLS decide; si no hay filas, «no disponible» |
| `app/editar-perfil.tsx` | Cambia el estado en memoria | `update` de `profiles` con las columnas permitidas |
| `components/community/social-cards.tsx` | Seguir y visibilidad en memoria | `follow` y `unfollow`; cambios de visibilidad con `update` |
| `components/cover-art.tsx`, `visual/*` | Manifiesto local | Además, `cover_assets` aprobadas desde Storage; los bocetos siguen locales |

Además hará falta: estados de carga, vacío y error; caché y reintentos; paginación; y modo sin conexión (decisión pendiente).

## 4. Qué tienes que hacer para crear el proyecto de desarrollo

Esto requiere tu cuenta y tu aprobación. Yo no lo he hecho.

1. **Crear el proyecto** en https://supabase.com/dashboard: proyecto `tintomo-dev`, región en la UE (por ejemplo, Frankfurt o París), plan gratuito si basta.
2. **Guardar la contraseña de la base de datos** en tu gestor de contraseñas. No me la pases por chat.
3. **Instalar Docker Desktop** si quieres Supabase en local (`supabase start`). Es opcional: sin Docker se puede trabajar directamente contra el proyecto de desarrollo.
4. **Enlazar y aplicar**, desde la raíz del repositorio y en tu terminal:
   ```bash
   npx supabase login
   ```
   ```bash
   npx supabase init
   ```
   ```bash
   npx supabase link --project-ref <ref-del-proyecto>
   ```
   ```bash
   npx supabase db push
   ```
   `db push` aplica `supabase/migrations/` y **no** aplica `seed.sql`. Si quieres los datos ficticios en desarrollo, puedes pegar `seed.sql` en el editor SQL del panel. Contiene usuarios inventados en `auth.users`.
5. **Pasarme solo valores públicos**: la URL del proyecto y la clave pública (`anon` o «publishable»), en `mobile/.env`, que Git ignora. **Nunca** la clave `service_role` o «secret».
6. **Autenticación**: decidir el método (correo con enlace mágico, contraseña, Apple o Google). Está pendiente.
7. **Revisar el *Security Advisor*** del panel después del `db push`.

Con eso, DATA-02 puede: repetir las pruebas de permisos contra el proyecto, generar tipos, escribir `supabase.ts` e integrar pantallas de una en una.

## 5. Riesgos

- **Verificación parcial.** Las migraciones se han probado en PGlite con una imitación de Supabase, no en Supabase. Diferencias posibles: versión de PostgreSQL (18 frente a 15 o 17 en Supabase), privilegios reales del rol `postgres` y extensiones. No se usa nada exclusivo de PostgreSQL 18, pero hay que comprobarlo.
- **Rendimiento de RLS.**
  - Las funciones de visibilidad se ejecutan por fila. Con volumen real habrá que medir con `explain analyze` y, si hace falta, añadir índices o reescribir políticas.
  - Las de catálogo encadenan comprobaciones: edición → publicación → serie.
- **Seed en producción.** `seed.sql` crea usuarios ficticios: no debe aplicarse nunca en un proyecto con personas reales.
- **Cambio de `format` en la app.** Los datos y las pruebas se han adaptado. Las capturas anteriores muestran aún «Cómic americano».
