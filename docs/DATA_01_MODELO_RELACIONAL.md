# DATA-01 — Modelo relacional

Actualizado: 2026-11-09. **Revisado en DATA-01R (2026-11-10): ver `DATA_01R_REVISION.md`**, que cambia demografías, diario, reseñas, favoritos, perfiles privados y novedades. Sustituye la propuesta conceptual de `CAT_01_MODELO_DATOS.md` como referencia. Esquema en `supabase/migrations/`; datos ficticios en `supabase/seed.sql`.

**Estado:** las migraciones se han aplicado y probado en PostgreSQL 18.6 (PGlite, WebAssembly) con un entorno que imita a Supabase. **No se han aplicado todavía en Supabase**, ni en local con su CLI ni en un proyecto. Véase el apartado 6.

## 1. Principios

- **Claves internas estables.** Todas las claves primarias son UUID (`gen_random_uuid()`), excepto las tablas de referencia, que usan códigos legibles (`es`, `ES`, `volume`, `tradition`).
- **Identificadores externos aparte.** ISBN y similares van en `edition_identifiers`; Wikidata, GCD y demás, en `external_ids`. **El ISBN no es clave de nada** y puede repetirse: hay índice para detectar conflictos.
- **Obra ≠ serie ≠ publicación ≠ edición ≠ ejemplar ≠ lectura.**
- **Sin enumeraciones de producto.** Tipos de publicación, formatos, roles, esquemas y términos son tablas. Los `check` se reservan para estados internos estables.
- **Integridad en la base**, no solo en la app: claves foráneas, `check` y disparadores para las reglas que cruzan tablas.
- **Procedencia** por campo (`field_provenance`) y fuente con su licencia (`metadata_sources`).

## 2. Diagrama

```mermaid
erDiagram
  works ||--o{ work_titles : "títulos"
  works ||--o{ work_terms : "clasificación"
  taxonomy_schemes ||--o{ taxonomy_terms : ""
  taxonomy_terms ||--o{ work_terms : ""
  taxonomy_terms ||--o{ taxonomy_term_labels : "i18n"
  catalog_sections ||--o{ catalog_section_terms : "reglas"
  catalog_sections ||--o{ catalog_shortcuts : "accesos"
  works ||--o{ work_relations : "secuela, adaptación"
  works ||--o{ work_publishers : "editorial original"
  works ||--o{ chapters : ""
  publishers ||--o{ publishers : "sello de"
  publishers ||--o{ series : ""
  series ||--o{ publications : "número, tomo"
  publication_kinds ||--o{ publications : ""
  publications ||--o{ publication_contents : "contiene"
  works ||--o{ publication_contents : "aparece en"
  chapters ||--o{ publication_contents : "tramo"
  publications ||--o{ editions : ""
  publishers ||--o{ editions : "editorial española"
  editions ||--o{ edition_identifiers : "ISBN, EAN"
  editions ||--o{ edition_relations : "reedición, variante"
  people ||--o{ credits : ""
  credit_roles ||--o{ credits : ""
  works ||--o{ credits : ""
  editions ||--o{ credits : "traducción"
  metadata_sources ||--o{ field_provenance : ""
  metadata_sources ||--o{ external_ids : ""
  editions ||--o{ cover_assets : "derechos propios"
  editions ||--o{ release_announcements : "novedades"
  metadata_sources ||--o{ release_announcements : ""
  profiles ||--o{ reading_logs : ""
  works ||--o{ reading_logs : "lectura de obra"
  editions |o--o{ reading_logs : "opcional"
  profiles ||--o{ copies : ""
  editions ||--o{ copies : "ejemplar de edición"
  copies ||--o| copy_notes : "siempre privada"
  profiles ||--o{ wishlist_entries : ""
  works ||--o{ wishlist_entries : ""
  profiles ||--o{ favorite_works : "hasta 5"
  profiles ||--o{ lists : ""
  lists ||--o{ list_items : ""
  profiles ||--o{ reviews : ""
  works ||--o{ reviews : ""
  profiles ||--o{ follows : "sigue"
  profiles ||--o{ blocks : "bloquea"
  profiles ||--o| recommendation_consents : ""
  profiles ||--o{ recommendations : ""
  recommendations ||--o{ recommendation_reasons : "por qué"
```

## 3. Tablas

### Referencia (0100, 0800)
`languages` (BCP 47), `countries` (ISO 3166-1), `metadata_sources` (licencia, ShareAlike, atribución, estado y fecha de revisión), `credit_roles`, `publication_kinds`, `edition_formats`.

### Catálogo (0200)

| Tabla | Qué es | Notas |
|---|---|---|
| `works` | Identidad creativa | `catalog_state` (borrador, publicada o retirada), idioma y país de origen, `is_fictional_demo` |
| `work_titles` | Títulos originales, localizados, alternativos y romanizados | Un único principal por idioma |
| `work_relations` | Secuela, precuela, spin-off, adaptación, universo compartido | Sin autorrelación |
| `work_publishers` | Editorial original (puede cambiar con los años) | Distinta de la española |
| `chapters` | Capítulos o episodios de una obra | Etiqueta («12.5») y orden numérico |
| `publishers`, `people`, `person_aliases` | Editoriales, sellos, marcas y personas | Un sello exige editorial madre |
| `series` | Colección editorial en un mercado | Numeración propia: la serie española no es la japonesa |
| `publications` | Número, tomo, integral, ómnibus, álbum, antología... | Número como etiqueta y orden; único por serie |
| `publication_contents` | Qué obras, o qué tramo de capítulos, contiene una publicación | Así se resuelven tomos, integrales y recopilatorios sin duplicar obras |
| `editions` | Manifestación concreta: editorial, sello, país, idioma, formato, precio y fechas | Estado de publicación y fechas prevista y real |
| `edition_identifiers` | ISBN-13 (con dígito de control), ISBN-10, EAN, ISSN... | No único entre ediciones |
| `edition_relations` | Reimpresión, traducción, variante, reedición | |
| `credits` | Persona + rol sobre una obra, publicación o edición (exactamente una) | El rol debe admitir ese destino: la traducción va en la edición |
| `external_ids`, `field_provenance` | Identificadores externos y procedencia por campo | Exactamente una entidad de destino |
| `cover_assets` | Portada con derechos propios | Arte propio o generado solo para obras ficticias; aprobar exige base de uso |

### Taxonomías (0300)
`taxonomy_schemes`, `taxonomy_terms` (jerarquía dentro del esquema), `taxonomy_term_labels`, `work_terms`, `catalog_sections`, `catalog_section_labels`, `catalog_section_terms` y `catalog_shortcuts`. Detalle en `PRODUCT_03_TAXONOMIAS.md`.

### Novedades (0400)
- **`editions`** guarda el estado consolidado: `release_status` (anunciada, publicada, aplazada o cancelada), `expected_on` con su precisión (día, mes, trimestre o año) y `released_on`.
- **`release_announcements`** guarda cada aviso de una fuente: fecha de anuncio, fecha prevista, estado notificado, `last_checked_at` y `verification` (sin verificar, confirmada por la fuente, confirmada por la editorial, contradicha o retirada).
- **`release_calendar`** (vista con permisos de quien consulta) une ediciones con su sección (Cómics, Manga), su fecha de calendario y si están verificadas.
- **Sin fuentes conectadas**: las editoriales no tienen licencia confirmada. La única novedad del seed es ficticia.

### Usuarios (0500)

| Tabla | Visibilidad por defecto | Notas |
|---|---|---|
| `profiles` | Pública (identidad) | Ligado a `auth.users`; `@usuario` único sin distinguir mayúsculas |
| `follows` | Las dos partes | Seguir es unilateral; `approved_for_restricted` solo lo concede quien es seguido |
| `blocks` | Quien bloquea | Rompe el seguimiento en ambos sentidos |
| `favorite_works` | Pública (`favorites_visibility`) | Hasta 5, en orden |
| `reading_logs` | **Privada** | De una obra; edición o publicación opcionales; progreso por tomo, capítulo o página; relecturas numeradas |
| `copies` | **Privada** (`collection_visibility`) | Siempre de una edición |
| `copy_notes` | Siempre privada | Tabla aparte para que compartir la colección no exponga notas |
| `wishlist_entries` | **Privada** | Obra, o edición concreta; no implica lectura ni posesión |
| `lists`, `list_items` | **Privada** | Ordenables |
| `reviews` | **Privada** | Valoración de 0,5 a 5 en medios, texto o ambas; una por persona y obra; spoilers |

Al borrar la cuenta en `auth.users` se borran en cascada todos sus datos personales; el catálogo no se toca.

### Recomendaciones (0600, solo estructura)

| Tabla | Para qué |
|---|---|
| `recommendation_consents` | Qué datos acepta cada persona que se usen: historial de lectura, valoraciones, favoritos, actividad de quien sigue. **Todo desactivado al empezar.** |
| `recommendations` | Recomendación calculada en el servidor, con puntuación, versión del algoritmo, caducidad y descarte |
| `recommendation_reasons` | Los motivos que la explican: término compartido, autoría, obra relacionada, lectores afines u obra valorada por quien sigue |

Las afinidades entre personas se explican de forma agregada («lectores afines») y una restricción impide nombrar a nadie. No hay algoritmo ni modelos de IA.

## 4. Casos difíciles

| Caso | Representación |
|---|---|
| Recopilatorio de dos obras | Una publicación con dos filas en `publication_contents`; cada obra existe una vez |
| Tomo de manga con capítulos 1 a 3 | `publication_contents` con `chapter_from_id` y `chapter_to_id`; un disparador exige que sean de la obra |
| Integral y tomos sueltos | Publicaciones distintas que contienen la misma obra |
| Edición digital de una integral | Otra edición de la misma publicación, enlazada como `variant_of` |
| Mismo ISBN en dos ediciones | Se admite y se detecta con el índice `(scheme, value)` |
| Grapa sin ISBN | Sin identificador; serie + número + fecha |
| Leído sin tener el ejemplar | `reading_logs` apunta a la obra; no hay `copies` |
| Deseado sin estar pendiente | `wishlist_entries` sin `reading_logs` |
| Obra japonesa publicada en España | Editorial original en `work_publishers` (JP); española en `editions` (ES) |
| Traducción | Crédito `translator` en la edición, nunca en la obra |
| Novedad aplazada | `editions.release_status = 'postponed'` y un nuevo `release_announcements` con su fecha de comprobación |

## 5. Decisiones difíciles de revertir

1. **UUID como clave de todo el catálogo y del contenido personal.** Cambiar a otra estrategia exigiría migrar todas las claves foráneas.
2. **Lectura apunta a obra; ejemplar apunta a edición.** Es la base de la biblioteca dual.
3. **Una reseña por persona y obra** (`unique (author_id, work_id)`). Un diario de relecturas con varias reseñas exigiría otra tabla.
4. **Visibilidad como dominio de texto con tres valores**, compartido por todas las tablas personales.
5. **Taxonomías como datos con esquemas separados.** Los slugs (`manga`, `comic_us`...) pasan a ser identificadores estables: renombrarlos rompe referencias en la app.
6. **Perfil ligado a `auth.users`** con borrado en cascada. Cambiar de proveedor de autenticación afectaría a todas las tablas personales.
7. **Escrituras de catálogo solo con `service_role`.** Una herramienta editorial dentro de la app necesitaría políticas nuevas.

## 6. Instalación y recuperación

### Estructura
```
supabase/
├── migrations/   ocho migraciones, formato AAAAMMDDHHMMSS_nombre.sql de la CLI de Supabase
└── seed.sql      solo datos ficticios; Supabase lo aplica en local, nunca con db push
tools/db-check/   verificación local con PGlite: `npm install` y `npm test`
```

### Verificar sin instalar nada en el sistema
```bash
cd tools/db-check
npm install
npm test
```
Crea en memoria un PostgreSQL con la imitación de Supabase (`tools/db-check/sql/supabase-shim.sql`), aplica las migraciones en orden y el seed, y ejecuta las pruebas. No conecta con ningún servidor.

### Con la CLI de Supabase (necesita Docker; no instalado en esta máquina)
```bash
npx supabase init          # crea supabase/config.toml; conserva migrations/ y seed.sql
npx supabase start         # instancia local en Docker
npx supabase db reset      # aplica migraciones y seed desde cero (solo local)
```

### Recuperación
- **Local:** `supabase db reset` recrea todo desde las migraciones. PGlite parte de cero en cada prueba.
- **Proyecto remoto:**
  - Las migraciones se aplican con `supabase db push` y no se editan una vez aplicadas: los cambios van en una migración nueva.
  - Antes de cada migración en producción hay que hacer copia: copias del plan de Supabase o `supabase db dump`.
  - `seed.sql` nunca se aplica en remoto.
- **Volver atrás:** no hay migraciones de bajada. Se escribe una migración correctora. Es la práctica de Supabase.

## 7. Pendiente

- Aplicar en Supabase local o en un proyecto de desarrollo, y repetir allí las pruebas de permisos.
- Búsqueda: `pg_trgm` y `unaccent` sobre `work_titles`. Requiere habilitar extensiones; se decidirá en DATA-02.
- Almacenamiento de portadas (`storage_path` apunta a Supabase Storage, sin buckets ni políticas todavía).
- Herramienta de administración del catálogo con `service_role` en un entorno de servidor.
- Generar los tipos TypeScript del esquema con la CLI.
