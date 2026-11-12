# Estado verificable

Actualizado: 2026-11-10.

- [x] Decisiones de mercado, público, estética y política freemium registradas.
- [x] Stack de arranque definido.
- [x] Repositorio Git local en `main`. Primer hito en el commit `eab63ab`; UX-01 en `43a8564`.
- [x] Expo TypeScript creado y ejecutado en emulador Android mediante Expo Go.
- [ ] Compilación nativa Android (APK o `expo run:android`): no probada, no hay JDK actual.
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
- [ ] DATA-02A en `tintomo-dev`, verificador por API: pendiente de que producto ponga las claves en `tools/db-check/.env.remote`.
- [ ] Migración 1100 (`follow_counts` con privilegios mínimos): probada en local y **pendiente de autorización** para aplicarla en remoto.
- [ ] DATA-02B: sin empezar; necesita autorización.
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
- **DATA-02A en la nube: PARCIAL.** `tintomo-dev` tiene las migraciones 0100 a 1000, con pgTAP 20 de 20 y estado idéntico antes y después. El Security Advisor avisa dos veces de `follow_counts`; la migración 1100 lo corrige y está pendiente de aprobación. Falta el verificador por API.
- **DATA-02A: SUPERADO en Supabase local** (CLI 3.1.0, PostgreSQL 17.11). Defecto de privilegios en `reading_events` y `review_revisions` encontrado y corregido (migración 1000 y `03_privilegios.test.sql`). La pasarela local no valida claves de API: queda por confirmar en la nube. `tintomo-dev` no se ha creado ni modificado.
- **DESIGN-03A: SUPERADO como piloto** en emulador con Expo Go, a 360 y 411 dp y texto al 100 %, 130 % y 200 %, con imágenes, sin imágenes y con fallo de carga: 285 comprobaciones, 0 fallos. Salvedades: dos paletas conviven hasta migrar el resto; TalkBack, móvil físico e iOS sin probar. Fusionado en `main` por fast-forward (`15c9054`). Capturas en `docs/capturas/design-03a/`.
- **DATA-01R: SUPERADO en local.** 72 de 72 pruebas en `tools/db-check`, incluidos 2 archivos pgTAP con 28 aserciones, y pruebas separadas para el disparador de propietario y para RLS (`62ea296`, `af8af9b`). Supabase real sigue sin probar: lista de comprobaciones en `docs/DATA_01R_REVISION.md`, apartado 5 bis.

## Última comprobación

| Área | Comando | Resultado |
|---|---|---|
| `mobile/` | `npm run typecheck` | Sin errores |
| `mobile/` | `npm run lint` | Sin errores |
| `mobile/` | `npm test` | 108 de 108 |
| `mobile/` | `npx expo-doctor` | 20 de 20 |
| `mobile/` | `npx expo export --platform android` | Bundle generado |
| `mobile/` | Emulador Pixel_7, Android 16, Expo Go | Piloto DESIGN-03A en diez combinaciones, 285 comprobaciones sin fallos; véase `DESIGN_03_PILOTO.md` |
| `tools/db-check/` | `npm test` | 74 de 74 (integridad 31, permisos 21, revisión 17, pgTAP 5), PGlite 0.5.15 |
| `tools/db-check/` | `npm run typecheck` | Sin errores |
| `tools/db-check/` | Copia en el scratchpad con PGlite 0.3.15 (PostgreSQL 17.5) | 69 de 69, sin pgTAP, con 10 migraciones |
| `tools/db-check/` | `npx supabase --version` | 3.1.0 |
| `tools/db-check/` | `npx supabase db reset` (local) | 10 migraciones y seed sin errores, PostgreSQL 17.11 |
| `tools/db-check/` | `npx supabase test db` (local, 11 migraciones) | 4 archivos, 56 de 56 |
| `tools/db-check/` | `npx supabase test db --remote --yes` (`01` y `03`) | 20 de 20 en `tintomo-dev` |
| `tools/db-check/` | `npx supabase db advisors --remote` | 2 avisos de seguridad (`follow_counts`) y 94 informativos de rendimiento |
| `tools/db-check/` | `npx supabase db advisors --type security --level info` (local) | Sin avisos |
| `tools/db-check/` | `npm run api-check` (local, con la 1100) | 62 OK, 0 fallos, 1 omitida (la pasarela local no valida claves de API) |
| `tools/catalog-audit/` | `npm run typecheck` | Sin errores |
| `tools/catalog-audit/` | `npm test` | 53 de 53 |
| `tools/catalog-audit/` | `npm run validate` | 96 referencias, 0 problemas |
| `tools/catalog-audit/` | `npm run audit -- --providers=openlibrary,wikidata` | Repetida en el cierre: 239 peticiones, 0 errores; solo cambia USA-021 |
| `tools/catalog-audit/` | `npm run review` | Recuento coincidente, 0 incidencias de integridad |

## Versiones

Node 22.19.0, npm 10.9.3, Git 2.45.2. Expo SDK 58 (`expo` 58.0.23, CLI 58.1.19), React Native 0.88.1, React 19.3.0, Expo Router 58.0.30, TypeScript 6.0.3 en `mobile/`, Jest 30.5.2, ESLint 9.39.5. Expo Go 58.0.5 en emulador. TypeScript 7.0.2 y tsx 4.23.15 en `tools/catalog-audit/`.

## Avisos conocidos

- `npm audit --omit=dev` en `mobile/`: 22 avisos, 21 moderados y 1 bajo, ninguno alto ni crítico. Con desarrollo: 31 avisos, 30 moderados y 1 bajo. Causas: `glob`, `minimatch` y `deepmerge`, en la cadena de herramientas de Expo y Jest. npm propone bajar a `expo` 52 y `jest` 29; no se aplicó porque rompería el SDK. No se ha analizado si alguna llega al paquete final de la app.
- `npm audit` en `tools/catalog-audit/`: 0 avisos.
- `tools/catalog-audit/` no tiene ESLint: solo `tsc` estricto y pruebas.
- Icono, pantalla de inicio y nombre de la app son provisionales. TINTOMO es el nombre comercial provisional: carpetas, paquetes e identificadores conservan el nombre técnico.
- La barra inferior ya no limita el texto: con 130 % en 360 dp o 200 % en cualquier ancho, solo la pestaña activa muestra su nombre. A 411 dp y 130 %, «Biblioteca» cabe con 2,3 dp de margen.
- Resuelto en B3 para Biblioteca: sin contadores ni títulos limitados. Perfil aún limita los títulos de favoritos a 200 %.
- Los bocetos de cubierta son de baja resolución, llevan títulos generados con erratas y no tienen derechos documentados: solo valen para la demo.
- Resuelto en B2: los nombres de pestaña ya no llevan coma inicial. Falta escucharlos con TalkBack.
- `tsc` depende de los tipos de rutas de `.expo/types`, que genera `expo start`. Tras crear rutas o en un clon limpio, ejecuta Expo una vez antes de `npm run typecheck`.
