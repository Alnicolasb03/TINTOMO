# Estado verificable

Actualizado: 2026-12-07.

- [x] Decisiones de mercado, público, estética y política freemium registradas.
- [x] Stack de arranque definido.
- [x] Repositorio Git local en `main`. Primer hito en el commit `eab63ab`; UX-01 en `43a8564`.
- [x] Copia de seguridad en GitHub, repositorio **privado** `Alnicolasb03/TINTOMO`, remoto `origin` por HTTPS. Subidas el 2026-11-13 `main` (`c63e273`) y `data-02b1-auth-lecturas` (`d6d1aea`), con rama remota asociada y sin reescribir el historial. Auditoría previa sin secretos; los `.env` reales y la imagen de referencia protegida siguen fuera del repositorio.
- [x] Expo TypeScript creado y ejecutado en emulador Android mediante Expo Go.
- [x] **Compilación nativa Android:** APK de 55 MB (`arm64-v8a` y `x86_64`) compilado con el JDK 25 de Android Studio e instalado en el emulador. Hacen falta tres ajustes por el límite de rutas de Windows: `docs/DEMO_01_INSTALABLE.md`.
- [ ] Prueba en dispositivo físico o en iOS: no realizada.
- [x] Pruebas automáticas de scaffold ejecutadas.
- [x] Investigación de APIs y licencias con fuentes citadas, con páginas bloqueadas señaladas en `CAT_01_FUENTES.md`.
- [ ] Muestra de 100 referencias verificada: 83 verificadas, 13 parciales, 4 pendientes.
- [x] CAT-01 evaluado con resultados reales y revisión de cierre, sin alcanzar los objetivos.
- [x] UX-01: Biblioteca, Comunidad y Perfil renovadas con datos locales y probadas en emulador. Completado como prototipo funcional.
- [x] UI-02, preparación: auditoría visual en `docs/UI_02_AUDITORIA_VISUAL.md`.
- [x] UI-02A: propuesta de sistema visual, pantallas y recursos en `docs/UI_02_SISTEMA_VISUAL.md`, `UI_02_PANTALLAS.md` y `UI_02_RECURSOS_IA.md`.
- [x] UI-02A: aprobada por producto.
- [x] UI-02B1: fundamentos, tipografías, componentes esenciales e Inicio.
- [x] UI-02B2: `Stack` raíz, grupo `(tabs)` y barra adaptable de dos modos. Detalle en `docs/UI_02B2_NAVEGACION.md`.
- [x] UI-02B3: Biblioteca en tres vistas y bocetos de cubierta para seis obras demo. Detalle en `docs/UI_02B3_BIBLIOTECA.md`.
- [x] PRODUCT-03: clasificación Cómics y Manga, demografías y géneros separados, editoriales destacadas como datos. Detalle en `docs/PRODUCT_03_TAXONOMIAS.md`.
- [x] DATA-01: esquema PostgreSQL, RLS, datos ficticios y pruebas en local con PGlite. Detalle en `docs/DATA_01_*.md`.
- [ ] DATA-01 en Supabase real (local con Docker o proyecto de desarrollo): no aplicado. Necesita acción de producto.
- [x] DATA-01R: revisión del modelo y la seguridad con migración correctiva y pruebas pgTAP. Detalle en `docs/DATA_01R_REVISION.md`.
- [x] DESIGN-03A: piloto «Biblioteca nocturna» en Inicio y Biblioteca. Detalle en `docs/DESIGN_03_PILOTO.md`.
- [ ] DESIGN-03B: extender el sistema B a Explorar, Social, Perfil y fichas. Sin empezar; necesita autorización.
- [x] DATA-02A, preparación: Supabase CLI 3.1.0, `supabase/config.toml`, compatibilidad con PostgreSQL 17 y verificador de API preparado. Detalle en `docs/DATA_02A_SUPABASE.md`.
- [x] DATA-02A en Supabase local: 10 migraciones desde base limpia, pgTAP 36 de 36, Security Advisor sin avisos y verificador de API con 58 OK, 0 fallos y 1 omitida. Se corrigieron privilegios de más con la migración 1000.
- [x] DATA-02A en `tintomo-dev`: migraciones 0100 a 1000 aplicadas el 2026-11-12 con autorización, sin seed; pgTAP remoto 20 de 20.
- [x] DATA-02A en `tintomo-dev`, verificador por API: 47 OK, 0 fallos; claves inválidas rechazadas con 401; usuarios de prueba borrados.
- [x] Migración 1100 (`follow_counts` con privilegios mínimos) aplicada en `tintomo-dev`: 11 migraciones en el historial y Security Advisor sin avisos de seguridad.
- [x] DATA-02B1 con Supabase local: acceso con correo y contraseña, confirmación y recuperación por enlace, sesión persistente y caducada, y Mis lecturas persistente. Probado en el emulador. Detalle en `docs/DATA_02B1_*.md`.
- [x] **DATA-02B1 SUPERADO en `tintomo-dev`**, el 2026-11-16: registro con correo real, confirmación por enlace, sesión, catálogo real, Berserk añadido con progreso y persistencia tras cerrar la app, verificado en la base. Aislamiento 62 de 62, catálogo por API pública 10 de 10, accesibilidad 72 de 72 en seis tamaños.
- [x] CAT-02A: condiciones de uso de once fuentes, consultadas el 2026-11-13, con correcciones a CAT-01. Detalle en `docs/CAT_02A_FUENTES.md`. Ninguna cubre ediciones españolas con licencia clara; DILVE sigue sin contrato a la vista.
- [x] CAT-02B: primer catálogo de **29 obras reales** con edición española verificada, e importador reproducible en `tools/catalog-import/`. Probado en Supabase local, con deshacer que conserva las obras que alguien usa. Detalle en `docs/CAT_02B_PRIMER_CATALOGO.md`.
- [x] **Primera importación real en `tintomo-dev`**, el 2026-11-14: nueve obras con su serie, publicación, edición e ISBN. Idempotente, verificada por la API pública (10 comprobaciones, 0 fallos) y sin tocar ningún dato de personas.
- [x] **DEMO-01 · Etapa A:** Biblioteca completa con la cuenta. Mi colección y Deseados dejan de ser demostración: ejemplares con edición, ISBN, formato y nota, y deseos de una edición o de cualquiera. Tener, leer y desear comprobados como independientes en `tintomo-dev`. Detalle en `docs/DEMO_01_BIBLIOTECA.md`.
- [x] **DEMO-01 · Año de la edición**, aplicado en `tintomo-dev` el 2026-11-24: migración `20261124001200` y los nueve años verificados. Guarda `released_precision` junto a `released_on`, no una columna de año. 12 migraciones en el historial, API pública 10 de 10, idempotente, y el año en pantalla en Android. Detalle en `docs/DEMO_01_BIBLIOTECA.md`.
- [x] **Rama `demo-01` en GitHub**, subida el 2026-11-30 al repositorio privado: 16 commits, con seguimiento, sin fusionar en `main` y sin reescribir el historial. Contiene también los 13 commits de `data-02b1-auth-lecturas`.
- [x] **DEMO-01 · Etapa B:** catálogo real de **34 obras** en `tintomo-dev`, en cuatro lotes, todas con edición española, ISBN y año. Siete tradiciones. API pública 10 de 10, importación idempotente y las 34 vistas en la app. Detalle en `docs/DEMO_01_CATALOGO.md`.
- [x] **DEMO-01 · Etapa C:** veintiuna portadas reales enlazadas desde Open Library, ninguna imagen guardada en el repositorio ni en el APK. Derechos investigados y escritos en `docs/COVER_RIGHTS.md`.
- [x] **DEMO-01 · Etapa D:** Explorar sobre el catálogo real con búsqueda y filtro por sección, y ficha de obra con sus ediciones y acciones reales. Migración `20261205000100` **aplicada en `tintomo-dev` el 2026-12-05**: 14 migraciones, las tres secciones visibles y las 34 obras repartidas 19 · 12 · 3, ninguna en «Otros». Probado en Android. Detalle en `docs/DEMO_01_EXPLORAR.md`.
- [x] **DEMO-01 · Etapa E:** Inicio y Perfil sobre datos reales. Inicio con «Continúa leyendo» de la cuenta y el catálogo por sección, sin novedades ni selección editorial inventadas. Perfil con identidad, cinco favoritas, cifras contadas por el servidor y privacidad. Migración `20261205000200` aplicada en `tintomo-dev` el 2026-12-07: 15 migraciones y las nueve columnas de `profiles` con permiso de escritura, sin `id`, `created_at` ni `updated_at`. **Esa migración no arregló nada**: el permiso ya estaba concedido desde `20261109000700`, y el diagnóstico contrario fue un error mío, corregido el 2026-12-07 (ver `docs/DEMO_01_PERFIL.md` §4). Biografía y favoritas (Akira 1, Arrugas 2) guardadas desde Android y leídas de vuelta en la base. **Las cinco pestañas leen datos auténticos.** Detalle en `docs/DEMO_01_PERFIL.md`.
- [x] **DEMO-01 · Etapa F:** listas y reseñas sobre datos reales. Comunidad enseña las listas y reseñas públicas de la base y tus propias listas; pantallas nuevas de lista (`/lista/[id]`) y de reseña (`/resena/[workId]`), y las reseñas en la ficha de obra. **Sin migración**: los `GRANT` de `lists`, `list_items` y `reviews` ya estaban desde `20261109000700`, comprobado antes de escribir código. Seguir a otras personas **no está** y la pantalla lo dice: la base tiene una sola cuenta y no se podría comprobar; reordenar listas tampoco, por `unique (list_id, position)`. Probado en Android con la cuenta real: lista «Novela grafica espanola» pública con 2 obras y reseña de Arrugas 4,0 pública, ambas leídas de vuelta en `tintomo-dev`. Detalle en `docs/DEMO_01_SOCIAL.md`.
- [x] **DEMO-01 · Etapa G:** calidad y accesibilidad. Una carga que falla se puede reintentar en toda la app, con un bloque único (`components/load-error.tsx`); con la sesión caducada no se ofrece. Instrumento nuevo `tools/android-check`: lee el árbol de accesibilidad del emulador y comprueba las cinco pestañas en los seis tamaños (360 y 411 dp × 100, 130 y 200 %): **30 pantallas, 0 fallos**. `npm run narrate` dejó por escrito lo que anunciaría un lector de pantalla y destapó tres fallos reales, corregidos: las cifras del perfil separadas de sus rótulos, un ajuste separado de su valor y la visibilidad de una lista que no se anunciaba. Comprobado sin conexión y al volver la red. **Escuchar TalkBack sigue pendiente**: no se puede hacer de oído desde aquí. Detalle en `docs/DEMO_01_CALIDAD.md`.
- [ ] DATA-02B2: sin empezar; necesita autorización.
- [ ] UI-02B4: sin empezar; necesita autorización.
- [ ] Prueba manual con TalkBack: aplazada desde UI-02B2, pendiente.

## Estado de gates

- **BOOTSTRAP: SUPERADO.** App ejecutada en emulador Android, cinco pestañas probadas y comprobaciones en verde. Salvedad: Expo Go, sin compilación nativa.
- **CAT-01: PARCIAL.** Obra 85,5 % (71/83; objetivo 90 %), edición española 68,7 % (57/83; objetivo 75 %), 83 de 100 referencias, y DILVE, Metron y Google Books sin medir. En obras distintas: 57 de 68 (83,8 %).

- **UX-01: SUPERADO como prototipo local.** Salvedades: Expo Go, sin persistencia, sin fotografía real y sin dispositivo físico. Capturas en `docs/capturas/ux-01/`. Producto lo da por completado.
- **UI-02A: APROBADO.**
- **UI-02B1: SUPERADO** en emulador con Expo Go, a 360 y 411 dp reales y texto al 100 %, 130 % y 200 %. Salvedades: TalkBack y móvil físico sin probar. Fusionado en `main` por fast-forward (`ca1d3a1`). Capturas en `docs/capturas/ui-02b1/`.
- **UI-02B2: SUPERADO** en emulador con Expo Go, a 360 y 411 dp reales y texto al 100 %, 130 % y 200 %. Salvedades: recorrido de TalkBack no ejecutado (ignora la entrada inyectada por `adb`), sin móvil físico ni iOS. Fusionado en `main` por fast-forward (`17029f6`). Capturas en `docs/capturas/ui-02b2/`.
- **UI-02B3: SUPERADO** en emulador con Expo Go, a 360 y 411 dp reales y texto al 100 %, 130 % y 200 %, con imágenes, sin imágenes y con fallo de carga. Salvedades: cubiertas en estado de boceto, TalkBack, móvil físico e iOS sin probar. Fusionado en `main` por fast-forward (`3f9f53c`). Capturas en `docs/capturas/ui-02b3/`.
- **PRODUCT-03: SUPERADO** como clasificación y modelo de datos, con la interfaz adaptada a Cómics y Manga. Pendientes de interfaz: accesos destacados y filtros por demografía o género.
- **DATA-01: PARCIAL.** Migraciones, RLS y 52 pruebas superadas en PostgreSQL 18.6 (PGlite) con una imitación de Supabase. Falta aplicarlas y repetir las pruebas en Supabase real. Fusionado en `main` por fast-forward (`8c967c1`).
- **DATA-02B1: SUPERADO** el 2026-11-16.
  - **Contra `tintomo-dev`:** registro con correo real, confirmación por enlace, sesión, catálogo real de nueve obras, Berserk «Leyendo» con tomo 3 de 42, persistencia tras cerrar la app del todo, y fila verificada en la base.
  - Aislamiento entre cuentas: **62 de 62**. Catálogo por API pública: **10 de 10**. Accesibilidad con cuenta real: **72 de 72** en seis tamaños.
  - Antes, contra Supabase local: 10 recorridos obligatorios, recuperación y caducidad; 6 tamaños con 16 de 16; navegación sin fallos.
  - Jest: 143 de 143.
  - **Cierre de calidad del 2026-11-16:** añadir pide confirmación expresa y ya no guarda al primer toque; se puede quitar una lectura con confirmación, usando solo la sesión del usuario; los filtros tienen 48 dp de zona táctil real, comprobada tocando el emulador.
  - Accesibilidad con las pantallas nuevas: **90 comprobaciones, 0 fallos** en seis tamaños. Expo Doctor **20 de 20**. Jest **146 de 146**.
  - **Salvedades:** cierre de sesión, recuperación, caducidad, sin conexión y catálogo vacío se probaron en local y no se repitieron en la nube; **la persistencia está verificada en los dos casos**, cerrar la aplicación y reiniciar el dispositivo sin borrar datos; **TalkBack sigue sin escucharse a mano**, con el guion en `docs/DATA_02B1_TALKBACK.md`; iOS, móvil físico y compilación nativa siguen sin probar.
- **DEMO-01 etapa C: SUPERADA** en `tintomo-dev` y en Android el 2026-12-05. Opción 2: portadas enlazadas desde Open Library.
  - Investigación en `docs/COVER_RIGHTS.md`. Ninguna editorial concede licencia; Open Library invita a enlazar pero no concede licencia sobre las imágenes.
  - **21 portadas enlazadas y 13 cubiertas tipográficas.** De las 24 disponibles se descartaron tres por calidad, con regla objetiva y prueba: Watchmen (100 px), Batman: Año Uno (cuadrado con el título escrito) y Haikyû!! (143 px).
  - **Ninguna imagen se descarga ni se guarda.** Solo viaja la URL, y vive en el catálogo.
  - Interruptor `SHOW_LINKED_COVERS` y lista de hosts admitidos: la app solo muestra https de `covers.openlibrary.org`.
  - **En la nube:** 21 filas, todas aprobadas y enlazadas, 0 alojadas, 0 sin base de uso. Segunda pasada con 0 filas nuevas. API pública: 21 filas y 21 obras distintas, sin hosts ajenos.
  - **En Android:** las portadas se ven, las 13 restantes mantienen la cubierta tipográfica y el crédito a Open Library aparece al pie. Capturas 09 y 10.
  - La cuenta no se movió: 1 lectura, 1 ejemplar y 1 deseado.
- **DATA-02A: SUPERADO**, en local y en `tintomo-dev`.
  - En la nube: 11 migraciones; pgTAP 56 de 56 con `01`, `03`, `04` y `05`; Security Advisor sin avisos de seguridad; verificador por API con 47 OK, 0 fallos y 1 omitida (cubierta por `05`).
  - Pendientes que no bloquean: `02_rls` en la nube (necesita el seed), avisos informativos de rendimiento y parches de Expo.
- **DATA-02A: SUPERADO en Supabase local** (CLI 3.1.0, PostgreSQL 17.11). Defecto de privilegios en `reading_events` y `review_revisions` encontrado y corregido (migración 1000 y `03_privilegios.test.sql`). La pasarela local no valida claves de API: queda por confirmar en la nube. `tintomo-dev` no se ha creado ni modificado.
- **DESIGN-03A: SUPERADO como piloto** en emulador con Expo Go, a 360 y 411 dp y texto al 100 %, 130 % y 200 %, con imágenes, sin imágenes y con fallo de carga: 285 comprobaciones, 0 fallos. Salvedades: dos paletas conviven hasta migrar el resto; TalkBack, móvil físico e iOS sin probar. Fusionado en `main` por fast-forward (`15c9054`). Capturas en `docs/capturas/design-03a/`.
- **DATA-01R: SUPERADO en local.** 72 de 72 pruebas en `tools/db-check`, incluidos 2 archivos pgTAP con 28 aserciones, y pruebas separadas para el disparador de propietario y para RLS (`62ea296`, `af8af9b`). Supabase real sigue sin probar: lista de comprobaciones en `docs/DATA_01R_REVISION.md`, apartado 5 bis.

## Última comprobación

| Área | Comando | Resultado |
|---|---|---|
| `tools/catalog-import/` | `npm test` | **38 de 38**, con la regla de calidad y la lectura de medidas JPEG |
| `tools/catalog-import/` | `check-covers --tamano L` contra Open Library | **24 con portada, 10 sin portada, 0 limitados**; ninguna imagen descargada |
| `tools/catalog-import/` | `build-cover-sql` | **21 portadas, 13 descartadas**, con su deshacer |
| `tools/db-check/` | `npm test` con la migración de portadas | **90 de 90**, con 6 pruebas nuevas de `cover_assets` |
| `tools/db-check/` | `pg_constraint` de `cover_assets` en `tintomo-dev` | **0 filas** en la tabla antes de tocar nada |
| `mobile/` | `npm test` | **167 de 167**, con 7 pruebas nuevas de portada enlazada |
| Raíz | Consulta de portadas por la API pública de `tintomo-dev` | **21 filas, 21 obras distintas**, 0 hosts no admitidos, 0 sin https |
| Raíz | Segunda pasada de `importar-portadas.sql` | **0 filas nuevas**: idempotente |
| `tools/db-check/` | `npm run catalog-check:remote` | **10 OK, 0 fallos** |
| Android | Expo Go, selector del catálogo y Mis lecturas | Portadas visibles, respaldo tipográfico donde no hay, crédito al pie |
| Revisión a ojo | Las 24 portadas en tamaño L, una a una | 3 descartadas; las 21 restantes corresponden a su edición española |
| `mobile/` | `npm run typecheck` | Sin errores |
| `mobile/` | `npm run lint` | Sin errores |
| `mobile/` | `npm test` | 160 de 160 |
| `mobile/` | `npx expo-doctor` | **20 de 20** el 2026-11-16, tras subir `expo` a 58.0.25 y `expo-sqlite` a 58.0.17 |
| `mobile/` | Emulador con Supabase local (DATA-02B1) | 302 comprobaciones correctas; los 2 fallos reales se corrigieron y se repitieron. Véase `DATA_02B1_PRUEBAS.md` |
| `mobile/` | `npx expo export --platform android` | Bundle generado |
| `mobile/` | Emulador Pixel_7, Android 16, Expo Go | Piloto DESIGN-03A en diez combinaciones, 285 comprobaciones sin fallos; véase `DESIGN_03_PILOTO.md` |
| `tools/db-check/` | `npm test` | 75 de 75 (integridad 31, permisos 21, revisión 17, pgTAP 6), PGlite 0.5.15 |
| `tools/db-check/` | `npm run typecheck` | Sin errores |
| `tools/db-check/` | Copia en el scratchpad con PGlite 0.3.15 (PostgreSQL 17.5) | 69 de 69, sin pgTAP, con 10 migraciones |
| `tools/db-check/` | `npx supabase --version` | 3.1.0 |
| `tools/db-check/` | `npx supabase db reset` (local) | 10 migraciones y seed sin errores, PostgreSQL 17.11 |
| `tools/db-check/` | `npx supabase test db` (local, 11 migraciones) | 5 archivos, 72 de 72 |
| `tools/db-check/` | `npx supabase test db --remote --yes` (`01`, `03`, `04` y `05`) | 56 de 56 en `tintomo-dev` |
| `tools/db-check/` | `npx supabase db advisors --remote` | 0 avisos de seguridad; 93 informativos de rendimiento |
| `tools/db-check/` | `npm run api-check:remote` | 47 OK, 0 fallos, 1 omitida; 401 con claves inválidas |
| `tools/db-check/` | `npx supabase db advisors --type security --level info` (local) | Sin avisos |
| `tools/db-check/` | `npm run api-check` (local, con la 1100) | 62 OK, 0 fallos, 1 omitida (la pasarela local no valida claves de API) |
| `tools/catalog-audit/` | `npm run typecheck` | Sin errores |
| `tools/catalog-audit/` | `npm test` | 53 de 53 |
| `tools/catalog-audit/` | `npm run validate` | 96 referencias, 0 problemas |
| `tools/catalog-audit/` | `npm run audit -- --providers=openlibrary,wikidata` | Repetida en el cierre: 239 peticiones, 0 errores; solo cambia USA-021 |
| `tools/catalog-audit/` | `npm run review` | Recuento coincidente, 0 incidencias de integridad |
| `tools/catalog-import/` | `npm test` | 29 de 29 |
| `tools/catalog-import/` | `importar-primera-importacion.sql` en local | 9 obras, 13 personas, 7 editoriales y 9 ediciones; segunda pasada con 0 filas nuevas |
| `tools/catalog-import/` | Serie frente a tomo, e ISBN por edición | 9 series con título propio; 9 ISBN colgados de la edición, ninguno de la obra |
| `tools/db-check/` | `npm test` | 83 de 83, con 8 pruebas del selector de entorno |
| `tools/db-check/` | `npm run catalog-check:remote` | **10 OK, 0 fallos** en `tintomo-dev`: nueve obras visibles, cadena completa hasta el ISBN, y catálogo de solo lectura para quien no tiene sesión |
| `tools/db-check/` | `supabase db query --remote` del lote, dos veces | Recuentos idénticos: idempotente también en la nube |
| `tools/catalog-import/` | `npm run typecheck` | Sin errores |
| `tools/catalog-import/` | `importar.sql` en Supabase local | 29 obras, 41 personas, 12 editoriales y 29 ediciones, en una transacción |
| `tools/catalog-import/` | Segunda pasada de `importar.sql` | 0 filas nuevas: idempotente |
| `tools/catalog-import/` | `deshacer.sql` con una lectura de por medio | Conserva y retira esa obra, borra las otras 28, lecturas intactas |
| `tools/catalog-import/` | `deshacer.sql` completo | La base vuelve exactamente a su estado inicial |
| Raíz | Auditoría de secretos en los 17 commits y en los archivos actuales | 0 hallazgos; los valores reales de los tres `.env` no aparecen en el historial |
| Raíz | `git ls-remote --heads origin` | `main` `c63e273` y `data-02b1-auth-lecturas` `d6d1aea`, idénticos a los locales; 0 commits pendientes |
| Raíz | API de GitHub sin sesión sobre `Alnicolasb03/TINTOMO` | HTTP 404 antes y después de la subida: el repositorio no es público |

| `mobile/` | `npx tsc --noEmit` | Sin errores |
| `mobile/` | `npx expo lint` | 0 errores, 0 avisos |
| `mobile/` | `npx jest` | **200 de 200**, con 32 pruebas nuevas de etapa D (búsqueda, secciones, Explorar y ficha) |
| `tools/db-check/` | `npm test` | **90 de 90**, con la sección manhwa visible y 14 migraciones |
| Android | Explorar sobre `tintomo-dev` | **34 obras**, portadas reales, chips de sección traídos del catálogo |
| Android | Búsqueda sin tildes: `persepolis` | 1 de 34 obras: Persépolis |
| Android | Búsqueda sin resultados: `persepolissolo` | 0 de 34 y aviso, no pantalla en blanco |
| Android | Ficha de Persépolis | Portada, Cómics · Bande dessinée, edición Tapa dura · Reservoir Books · 2020 e ISBN 9788417910143 |
| Android | Añadir a Mis lecturas | Elegir no guarda; confirmar sí: «Guardado en tu cuenta» y «Pendiente de leer» |
| `tintomo-dev` | Lectura leída de vuelta en la base | Persépolis `pending` y `private`: la escritura llegó al servidor |
| Android | Sección manhwa **antes** de la migración | Solo Leveling sale como «Otros» y no hay chip propio |
| `tintomo-dev` | `db push --remote`, lanzado por producto | 14 migraciones, local y remoto idénticos |
| `tintomo-dev` | Las tres secciones | `comics`, `manga` y `manhwa_manhua`, las tres visibles |
| `tintomo-dev` | Obras por sección | 19 · 12 · 3 = **34**: ninguna obra se queda sin sección |
| Android | Sección manhwa **después** | Chip «Manhwa y manhua» y 3 de 34: Solo Leveling, Tower of God y Hierba, cada una con su sección |
| `mobile/` | `npx jest` tras la etapa F | **227 de 227**, con 18 pruebas de etapa F (Comunidad, lista, reseña y mapeadores) |
| `tintomo-dev` | `GRANT` de `lists`, `list_items` y `reviews` | `select`, `insert`, `update` y `delete` ya concedidos: **ninguna migración nueva** |
| Android | Comunidad vacía | «Todavía no hay ninguna lista pública» y «…ninguna reseña pública», sin rellenar con demo |
| Android | Lista creada y publicada | «Novela grafica espanola», Arrugas y El sulfato atómico añadidas del catálogo real |
| `tintomo-dev` | La lista, leída de vuelta | `public` y 2 filas en `list_items` |
| Android | Reseña de Arrugas | 4 de 5 estrellas, texto propio, pública |
| `tintomo-dev` | La reseña, leída de vuelta | `rating 4.0`, `visibility public`, `has_spoilers false`, 2026-12-07 11:27:24+00 |
| Android | Comunidad tras escribir | Lista y reseña visibles, también tras cerrar y abrir la app |
| `mobile/` | `npx jest` tras la etapa G | **232 de 232**, con 5 pruebas de reintento |
| `tools/android-check/` | `npm test` | 15 de 15, sin emulador |
| Emulador | `npm run check` en los seis tamaños | **30 pantallas, 0 fallos**; 9 casos dudosos, todos recortes de borde |
| Emulador | Chip a 360 dp y 200 %, medido a mano | 144 px = **48 dp**: el objetivo táctil es el que dice el código |
| Emulador | `npm run narrate` | Secuencia escrita de las cinco pestañas; tres fallos de anuncio encontrados y corregidos |
| Emulador | Red apagada | Explorar y Comunidad dicen «Sin conexión» y ofrecen «Reintentar»; Inicio y Perfil mantienen lo cargado |
| Emulador | Red de vuelta y «Reintentar» | Comunidad se recupera entera |
| `mobile/` | `npx jest` tras la etapa H | **234 de 234**, con 2 pruebas nuevas de privacidad en Biblioteca |
| `mobile/` | `npm run typecheck` y `npm run lint` | Sin errores |
| `tools/db-check/` | `npm test` | **91 de 91** |
| `tools/android-check/` | `npm test` | **15 de 15** |
| Emulador | Biblioteca tras el cambio | «Sesión iniciada como @lector_1e88817a732d»: el correo ya no se ve (captura 32) |
| Emulador | Pantalla de carga de Expo Go | Dice **TINTOMO**: el nombre visible ya es el comercial |
| Emulador | Barra inferior en 360 dp a 200 % y 411 dp a 130 % | «Comunidad» se escribe entera, sin recorte (captura 33) |
| `C:	ndroid` | `gradlew assembleRelease`, sexto intento | **BUILD SUCCESSFUL** en 3 min 19 s: `app-release.apk`, 55 MB, `arm64-v8a` y `x86_64` |
| Emulador | `adb install -r` y abierto sin Expo Go ni servidor | Arranca, lee las 34 obras de `tintomo-dev` con sus portadas y pide entrar (captura 34) |

## Versiones

Node 22.19.0, npm 10.9.3, Git 2.45.2. Expo SDK 58 (`expo` 58.0.23, CLI 58.1.19), React Native 0.88.1, React 19.3.0, Expo Router 58.0.30, TypeScript 6.0.3 en `mobile/`, Jest 30.5.2, ESLint 9.39.5. Expo Go 58.0.5 en emulador. TypeScript 7.0.2 y tsx 4.23.15 en `tools/catalog-audit/`.

## Avisos conocidos

- `npm audit --omit=dev` en `mobile/`: 22 avisos, 21 moderados y 1 bajo, ninguno alto ni crítico. Con desarrollo: 31 avisos, 30 moderados y 1 bajo. Causas: `glob`, `minimatch` y `deepmerge`, en la cadena de herramientas de Expo y Jest. npm propone bajar a `expo` 52 y `jest` 29; no se aplicó porque rompería el SDK. No se ha analizado si alguna llega al paquete final de la app.
- `npm audit` en `tools/catalog-audit/`: 0 avisos.
- `tools/catalog-audit/` no tiene ESLint: solo `tsc` estricto y pruebas.
- Icono y pantalla de inicio son provisionales. El nombre visible de la app ya es **TINTOMO** (`name` de `app.json`); carpetas, paquetes e identificadores conservan el nombre técnico.
- **El APK se compila en local, pero no con la configuración por defecto.** El límite de 260 caracteres por ruta de Windows obliga a tres ajustes a la vez: `ninja` 1.13.2 en vez del 1.10.2 del SDK, el proyecto copiado a `C:\t` y la carpeta de compilación nativa en `C:\c\<clave>`. Receta en `docs/DEMO_01_INSTALABLE.md`.
- La pestaña y la pantalla se llaman las dos **Comunidad**. A 411 dp y 130 % el rótulo cabe con 0,4 dp de margen, menos que «Biblioteca»; a 200 % se sale de su celda sin tocar los iconos vecinos, igual que ya hacía antes.
- La barra inferior ya no limita el texto: con 130 % en 360 dp o 200 % en cualquier ancho, solo la pestaña activa muestra su nombre. A 411 dp y 130 %, «Biblioteca» cabe con 2,3 dp de margen.
- Resuelto en B3 para Biblioteca: sin contadores ni títulos limitados. Perfil aún limita los títulos de favoritos a 200 %.
- Los bocetos de cubierta son de baja resolución, llevan títulos generados con erratas y no tienen derechos documentados: solo valen para la demo.
- Resuelto en B2: los nombres de pestaña ya no llevan coma inicial. Falta escucharlos con TalkBack.
- `tsc` depende de los tipos de rutas de `.expo/types`, que genera `expo start`. Tras crear rutas o en un clon limpio, ejecuta Expo una vez antes de `npm run typecheck`.
