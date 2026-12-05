# PRODUCT-03 — Clasificación del catálogo

Actualizado: 2026-11-09. Implementado como datos en `supabase/migrations/20261109000300_taxonomy.sql` (estructura) y `20261109000800_reference_data.sql` (valores). En la app, `mobile/src/domain/taxonomy.ts` reproduce las reglas para los datos demo.

## 1. Principios

- **Nada es una enumeración del código.** Tradición, demografía, género, temática y formato son *esquemas*, y sus valores son *términos* en tablas. Añadir o renombrar uno es insertar o actualizar filas.
- **Un término pertenece a un solo esquema.** Shōnen es una demografía y nunca un género, así que no se pueden confundir. Un término hijo debe ser de su mismo esquema, y la base de datos lo impide si no.
- **Una obra puede tener muchos términos.** Los esquemas con límite son la tradición (una) y la demografía (una), también comprobados por la base de datos.
- **Etiquetas traducibles.** Cada término tiene etiquetas por idioma en `taxonomy_term_labels`.
- **Lo que ve la interfaz son secciones**, definidas también con datos: una obra está en una sección si tiene alguna de sus tradiciones.

## 2. Secciones de la interfaz

| Sección | Visible | Tradiciones incluidas | Accesos destacados |
|---|---|---|---|
| **Cómics** | Sí | Cómic estadounidense, bande dessinée, cómic español, fumetto, cómic británico, historieta latinoamericana, otros cómics | Marvel, DC, Image Comics |
| **Manga** | Sí | Manga (Japón) | Shōnen, Seinen, Shōjo, Josei, Kodomo |
| **Manhwa y manhua** | No | Manhwa (Corea), manhua (China, Taiwán, Hong Kong) | — |

- «Cómic americano», «cómic europeo» y «novela gráfica» dejan de ser categorías principales. El origen queda en la **tradición** y en `country_of_origin`, y la novela gráfica en el **formato** de la obra.
- Manhwa y manhua **no se clasifican como manga**. Su sección está preparada pero oculta (`catalog_sections.is_visible = false`), porque mostrarla es una decisión de producto pendiente. Mientras tanto, esas obras no aparecen en Cómics ni en Manga.
- El webtoon es un **formato** (lectura vertical), no una tradición. Un manhwa en webtoon tiene la tradición `manhwa` y el formato `webtoon`.

## 3. Esquemas y términos iniciales

| Esquema | Máximo por obra | Términos |
|---|---|---|
| `tradition` (tradición editorial) | 1 | comic_us, bande_dessinee, comic_spanish, fumetto, comic_british, comic_latin_american, comic_other, manga, manhwa, manhua |
| `demography` (demografía editorial) | 1 | shonen, seinen, shojo, josei, kodomo |
| `genre` (género) | Sin límite | acción, aventura, comedia, drama, fantasía › isekai, ciencia ficción › mecha, terror, misterio, policíaco y noir, romance, slice of life, deportes (spokon), superhéroes, histórico, bélico, western |
| `theme` (temática) | Sin límite | ambiente escolar, familia, gastronomía, música, sobrenatural, mundo laboral, postapocalíptico |
| `work_format` (formato de la obra) | Sin límite | serie regular, miniserie, novela gráfica, historia única, antología, webtoon, tira de prensa, yonkoma |

**La demografía es editorial**: la marca la revista o el sello de origen, no el público real ni el contenido. No se deduce del género.

## 4. Editoriales, sellos y marcas

- `publishers.kind`: `publisher`, `imprint` (sello) o `brand` (marca). Un sello o una marca cuelgan de una editorial (`parent_id`).
- **Editorial original ≠ editorial española.**
  - La original de una obra está en `work_publishers` (rol `original`, `original_imprint` o `serialized_in`), con años si cambió.
  - La española está en cada edición (`editions.publisher_id` e `imprint_id`), junto con su país e idioma.
- Marvel, DC e Image Comics son **editoriales**, no géneros. Están como filas mínimas (nombre y país, sin datos importados), y sus accesos son filas de `catalog_shortcuts`. Añadir otra editorial destacada es insertar dos filas.

## 5. En la app (ya aplicado)

- **Explorar:** ahora tiene dos apartados, Cómics y Manga.
- **Biblioteca:** el filtro de formato pasa a «Cómics y manga / Cómics / Manga».
- **Ficha de obra:** muestra la sección, la tradición y el formato, por ejemplo «Cómic · Cómic español · Novela gráfica».
- **Tarjetas:** la línea secundaria dice «Cómic» o «Manga».
- **Datos demo:** cada obra tiene `tradition` y `workFormats` con los mismos slugs que la base de datos. Una prueba comprueba que las tradiciones de Cómics coinciden con las de la migración.

Pendiente de interfaz: accesos destacados, filtros por demografía o género, y la sección de manhwa y manhua.

## 6. Decisiones pendientes de producto

1. ~~¿Se muestra la sección «Manhwa y manhua», o esas obras van como filtro dentro de otra sección?~~
   **Resuelto el 2026-12-05: sección propia y visible** (DEMO-01 etapa D, migración
   `20261205000100_demo01_manhwa_visible.sql`). Manhwa y manhua siguen sin ser manga.
   Estaba oculta desde `20261109000800`; con Solo Leveling, Tower of God y Hierba en el
   catálogo, tenerla oculta dejaba esas obras sin apartado en Explorar.
2. ¿Bastan las listas iniciales de géneros y temáticas? Ampliarlas es solo cuestión de datos.
3. ¿Quién mantiene las taxonomías? Hará falta una herramienta de administración con `service_role`.
4. ¿Se admiten demografías en manhwa o manhua? El esquema no lo impide; hoy solo se usan en manga.
