# Registro de decisiones

- 2026-10-21: mercado español primero, público general de narrativa gráfica, estética oscura editorial; Android primero, iOS después.
- 2026-10-28: versión gratuita generosa; funciones básicas de biblioteca, lectura, listas, reseñas y comunidad sin límites comerciales artificiales.
- 2026-11-05: arquitectura propuesta y aprobada para este arranque: React Native + Expo + TypeScript para app; Node.js + TypeScript para auditoría; Supabase/PostgreSQL futuro, sin despliegue inicial. Conservar proyecto anterior sin modificar.

Pendientes: nombre y registro de marca, fuentes/licencias del catálogo, MVP detallado, backend y precios Premium.

## Decisiones técnicas del arranque (2026-11-05)

- Expo SDK 58: versión instalada por el generador oficial y `latest` en npm. Funciona en emulador con Expo Go 58.0.5.
- Pestañas con `Tabs` de Expo Router en lugar de la plantilla `NativeTabs`: un solo componente para Android y web, sin duplicar código.
- Tipografía del sistema (serif, sans y mono): evita dependencias de fuentes hasta definir la marca. Sustituida en UI-02B1.
- Cubiertas tipográficas generadas: la interfaz no depende de ninguna portada con derechos.
- Se eliminaron de `mobile/` archivos y dependencias de ejemplo de la plantilla recién generada; no se tocó ningún archivo previo del proyecto.
- `catalog-audit` sin dependencias de ejecución: usa `fetch` y `node:test`.
- La auditoría mide solo referencias verificadas, y las evidencias no pueden proceder de las fuentes auditadas.
- User-Agent sin datos personales: el contacto es opcional y lo define quien ejecuta la herramienta.
- DILVE es un marcador sin implementación: sin acceso real no se puede comprobar su formato.
- Las cifras del gate cuentan referencias verificadas. Las obras distintas se informan aparte (`npm run review`) para no confundir tomos o ediciones con obras.
- Una coincidencia por contención de título exige contener todas las palabras del título corto.

## Decisiones de UX-01 (2026-11-06)

Aprobadas por producto:

- Nombre comercial provisional TINTOMO, sin renombrar carpetas, paquetes ni identificadores técnicos.
- Biblioteca dividida en Mis lecturas y Mi colección. Estados de lectura: leído, leyendo, pendiente de leer, en pausa y abandonado.
- Modelo social de seguir, sin amistad recíproca, con vistas Siguiendo y Explorar.
- Visibilidad: Público, Solo seguidores autorizados y Solo yo. Las lecturas y colecciones privadas no se publican solas.

Técnicas:

- "Deseado adquirir" es una entidad propia (`WishlistEntry`), no un estado de lectura. Se muestra dentro de Mi colección, pero no cuenta como ejemplar.
- Solo seguidores autorizados está diseñado, pero se comporta como oculto: `canView` falla cerrado hasta que existan permisos. Véase `UX_01_MODELO_SOCIAL.md`.
- Las estadísticas de un perfil ajeno solo cuentan datos visibles para quien mira.
- Las pantallas leen `SocialSource` mediante `useDemoSession`; los datos ficticios entran solo por `data/demo.ts`. Un servicio real deberá entregar esa forma, aunque tendrá que añadir carga asíncrona y errores.
- El estado de sesión vive en memoria y se pierde al cerrar la app: no se simula persistencia.
- Los perfiles de UX-01 son de quienes publican reseñas y listas. Producto confirma que las fichas de creadores de cómic (dibujantes, guionistas) son independientes y se abordarán dentro del catálogo.
- *Sustituida en UI-02B2:* las etiquetas de la barra inferior crecen como máximo un 115 %, para que las cinco midan lo mismo y quepan en 360 dp. El texto del resto de la app sigue el tamaño del sistema. Los iconos y los nombres para lectores de pantalla no cambian.
- *Sustituida en UI-02B2:* detalles fuera de las pestañas como rutas ocultas de `Tabs`, con `tabBarItemStyle: display none`. `href: null` redirige a la primera pestaña en Expo Router 58. Una `Stack` raíz con grupo `(tabs)` sería más limpia, pero exige mover archivos.
- Avatar generado por iniciales y color: no se añadió selector de fotos para no incorporar dependencias ni almacenamiento.

## Decisiones de UI-02 (2026-11-06)

Aprobadas por producto:

- Dirección «imprenta nocturna»: elegante, oscura y editorial, con los tokens de `UI_02_SISTEMA_VISUAL.md`.
- Newsreader para títulos y elementos editoriales; IBM Plex Sans para interfaz y lectura funcional.
- Portadas en proporción 2:3.
- Navegación: Inicio, Explorar, Biblioteca, Social y Perfil. Aplicada en UI-02B2.
- Biblioteca futura: Mis lecturas, Mi colección y Deseados. Aún sin aplicar.
- Barra adaptable: todas las etiquetas si es posible; solo la activa si el texto lo exige. Aplicada en UI-02B2.
- Las fichas de autores y creadores son independientes de los perfiles de usuario.
- Los recursos de IA se incorporarán después: seis cubiertas, una cabecera y dos avatares.

Técnicas de UI-02B1:

- Tipografía del sistema sustituida por archivos oficiales sin modificar, en `mobile/assets/fonts/`, con licencia OFL 1.1 y procedencia. Carga con `useFonts`; si falla, la app sigue con la fuente del sistema.
- Instancias estáticas de Newsreader a 16 pt para todos los títulos: un solo tamaño óptico, por peso de archivo.
- Tokens antiguos retirados en toda la app: las demás pantallas heredan color, fuente y tamaños sin rediseñarse.
- Sin topes de texto en Inicio. Título de cubierta e iniciales de avatar no escalan porque son dibujos; el texto real va aparte. `TabLabel` conserva su tope hasta B2.
- `PressArea` centraliza la respuesta táctil de todo lo pulsable.
- Manifiesto vacío a propósito. Un recurso de IA nunca puede ser portada de una obra real: lo impide `validateAsset`.
- La selección editorial de Inicio es una lista demo fijada y lo dice en pantalla.
- Trabajo en la rama `ui-02b1-fundamentos`, con la etiqueta `hito-ui-02a` como punto de recuperación. `main` no cambia.
- `EXPO_PUBLIC_DEBUG_METRICS=1` registra el tamaño y la escala que ve React Native.

Técnicas de UI-02B2 (2026-11-07):

- `Stack` raíz con grupo `(tabs)`. Las cinco pestañas se movieron con `git mv`; ninguna URL cambia. Las fichas se abren encima, a pantalla completa y sin barra.
- `unstable_settings.anchor = '(tabs)'`: un enlace directo deja las pestañas debajo. `initialRouteName` está obsoleto en Expo Router 58.
- Volver usa `router.back()` y, sin historial, `router.replace('/')`.
- Barra propia como `tabBar`, sin dependencias. Decide el modo con el ancho medido de las etiquetas y de la barra, no con constantes de escala ni de idioma.
- Etiquetas sin tope ni reducción automática. Si no caben, cambia el modo; si la activa no cabe, pasa a dos líneas.
- Ancho explícito por pestaña también en modo normal: con `flex: 1`, Android conservaba anchos del modo anterior y partía etiquetas.
- Pulsación larga en una pestaña sin etiqueta: muestra su nombre encima.
- «Social» en la barra y «Comunidad» como encabezado. La ruta sigue en `comunidad.tsx` y `/comunidad`.
- `backBehavior="history"` se mantiene entre pestañas, como antes.
- `TabLabel` se reutiliza para la nueva barra; no se borra ningún archivo.
- Trabajo en la rama `ui-02b2-navegacion`, sin fusionar.

Técnicas de UI-02B3 (2026-11-07):

- Biblioteca en tres vistas de primer nivel: Mis lecturas, Mi colección y Deseados. Cada una lee su propio registro (`ReadingLog`, `Copy`, `WishlistEntry`).
- Progreso con unidad `chapters` además de tomos y páginas.
- Sin contadores grandes: el recuento va en los filtros. Explicación de una o dos líneas por vista, al final con texto ampliado.
- Mi colección en rejilla de dos portadas con texto normal y en filas con texto ampliado, para no partir palabras.
- Estado de Biblioteca elevado a la pantalla: se conserva al cambiar de vista, abrir una ficha o cambiar de pestaña.
- Bocetos de cubierta con estado `prototype`, solo para obras ficticias y solo en la etapa `demo`. Nunca pasan la validación de `release`.
- Las copias para la app recortan la franja de géneros y el marco, a 2:3 y 360 × 540 JPEG. Los originales quedan sin tocar.
- Procedencia desconocida registrada como `null`, no inventada.
- `EXPO_PUBLIC_DEMO_ART` (`off` o `broken`) para probar sin imágenes o con fallo de carga.
- Umbral de texto con margen de 0,01: Android informa 130 % como 1,2999999.

## Decisiones de PRODUCT-03 y DATA-01 (2026-11-09)

Aprobadas por producto (encargo):

- Gran apartado «Cómics»; «cómic americano», «cómic europeo» y «novela gráfica» dejan de ser categorías principales y quedan como metadatos.
- Accesos destacados a Marvel, DC e Image Comics como editoriales, no como géneros.
- Manga con demografías (shōnen, seinen, shōjo, josei, kodomo) separadas de géneros y temáticas; varias etiquetas por obra.
- Manhwa, manhua y webtoon clasificados correctamente y sin enumeraciones rígidas.

Técnicas, con consecuencias difíciles de revertir (detalle en `DATA_01_MODELO_RELACIONAL.md`, apartado 5):

- Esquema PostgreSQL para Supabase en `supabase/migrations/` (ocho migraciones) y datos ficticios en `supabase/seed.sql`, que solo se aplica en local.
- UUID internos en catálogo y contenido personal. ISBN en `edition_identifiers`, no único y nunca clave.
- Lectura → obra; ejemplar → edición; deseo → obra (o edición). Tres tablas independientes.
- Taxonomías como datos: cinco esquemas (tradición, demografía, género, temática, formato), términos con etiquetas por idioma, secciones de interfaz definidas por reglas sobre términos.
- Manhwa y manhua no son manga: sección propia, preparada y oculta hasta que producto decida.
- Editorial original (`work_publishers`) separada de la española (`editions`).
- Novedades: estado consolidado en `editions` e historial de anuncios por fuente en `release_announcements` con verificación y fecha de comprobación. Sin fuentes conectadas.
- Recomendaciones: solo estructura. Consentimiento por tipo de dato, desactivado por defecto; motivos guardados para explicar; afinidades entre personas siempre agregadas.
- Seguridad: privilegios retirados y concedidos de forma explícita más RLS en todas las tablas. Catálogo solo escribible con `service_role` desde servidor. Visibilidad en una única función `private.can_view`. Contenido personal privado por defecto (favoritos, públicos por ser escaparate).
- Una reseña por persona y obra.
- Sin `force row level security`: las funciones `security definer` deben poder leer.
- Verificación local con PGlite (`tools/db-check`, Apache-2.0) y una imitación de Supabase, porque en esta máquina no hay Docker, WSL ni PostgreSQL. No sustituye a probar en Supabase.
- Capa de repositorios en la app (`mobile/src/data/repositories`), con implementación demo; las pantallas aún no la usan.
- En la app, `Work.format` se sustituye por `tradition` y `workFormats`, con los mismos slugs que la base de datos.

## Decisiones de DATA-01R (2026-11-10)

- Correcciones en una migración nueva (0900), sin reescribir las ocho anteriores. Consolidar antes del primer push queda como opción de producto.
- Demografía y tradición sin límite por obra; un único término principal por esquema, con certeza y prioridad.
- Reseña principal única por persona y obra, con historial de versiones; relecturas como nuevos registros de lectura y diario de eventos con fecha.
- Favoritos con unicidad diferida y función atómica `set_favorite_works`.
- Perfiles privados (`is_public`): lo público pasa a ser solo para seguidores autorizados.
- Novedades con estado de fecha (estimada, anunciada o confirmada) y cancelación.
- Privilegios por defecto de `public` cerrados para `anon` y `authenticated`: toda tabla o función nueva debe concederse explícitamente.
- `seed.sql` con salvaguarda contra bases con cuentas reales.
- Borrado de cuenta en cascada, sin anonimización; se ejecuta desde el servidor.
- Pruebas pgTAP en `supabase/tests/database/`, ejecutadas también en PGlite con `@electric-sql/pglite-pgtap` (Apache-2.0).
- La imagen de referencia con material comercial queda excluida en `.gitignore`.
- Login recomendado para DATA-02: correo con código o enlace mágico. Pendiente de confirmar.
- Cada barrera de escritura se prueba por separado: el disparador de propietario como `service_role` (sin RLS) y RLS con una fila visible donde el disparador no salta. Una prueba que acepte «cualquiera de las dos» no cuenta como prueba de ninguna.
- Las escaladas de rol se comprueban con `pg_has_role`, no con `set role`, porque este último se valida contra el usuario de la sesión.

## Decisiones de DESIGN-03A (2026-11-10)

- Dirección B, «Biblioteca nocturna», aprobada por producto. Se pilota solo en Inicio y Biblioteca.
- El sistema B vive en `theme/nocturne.ts`, separado de `tokens.ts`, para que convivan ambos sin contagio. Una prueba impide que lo importen las pantallas sin migrar.
- Se añade `line.control` (`#6F8A86`, ≥ 3:1) para contornos de controles. `line.subtle` queda para separadores decorativos.
- Filtros seleccionados con marca de verificación además del color.
- Las filas cortas de filtros saltan de línea; las largas se desplazan.
- La barra inferior adopta la paleta de la pestaña activa: se acepta un cambio de tono entre pestañas a cambio de no mezclar paletas en una misma pantalla.
- Capturas del hito en JPEG de calidad 85 y las individuales a mitad de resolución, para limitar el peso del repositorio.

## Decisiones de DATA-02A (2026-11-10)

- Supabase CLI fijada a 3.1.0 como dependencia de desarrollo de `tools/db-check`, no global ni en la raíz.
- Supabase local con PostgreSQL 17, como fija `config.toml`; la compatibilidad se comprueba también con PGlite 17.
- Los permisos por la API se verifican con `fetch` directo a Auth y PostgREST, sin dependencias, para ver estados y códigos reales.
- El verificador solo se ejecuta en local salvo autorización explícita y nominal del proyecto `tintomo-dev`.
- Proyecto remoto en una organización propia de desarrollo, plan Free y región de la UE; nunca seed ni `db reset` en remoto.
- Los privilegios se prueban como invariantes sobre el catálogo (`03_privilegios.test.sql`), no solo con casos de comportamiento, porque RLS puede tapar un `GRANT` de más.
- Corrección de privilegios en una migración nueva (1000), sin reescribir la 0900.
- La comprobación de clave de API inválida solo es exigible en la nube: la pasarela local no la valida.
- Índices de claves ajenas: sin cambios hasta decidirlo con datos; candidatas en `DATA_02A_SUPABASE.md` §5.
- Ninguna función `SECURITY DEFINER` en `public` ejecutable por `anon` o `authenticated`. Lo que necesite saltarse RLS vive en `private` y lo ejecuta un rol con el mínimo permiso (1100: `tintomo_follow_counter`). Una envoltura `INVOKER` que delegue en una función de `postgres` no cuenta como corrección.
- Las pruebas pgTAP actúan como `postgres` (`set local role`), tanto en local como en la nube, donde la CLI entra con un rol temporal.
- En la nube, `02_rls` no se ejecuta: necesita el seed. Su comportamiento lo cubre el verificador por API.
- Claves del verificador remoto en `tools/db-check/.env.remote`, que Git ignora; las escribe producto, y la salida del verificador las oculta.
- Las pruebas pgTAP que deben correr en la nube crean sus propios datos ficticios dentro de la transacción (`04` y `05`), en vez de depender del seed.
- La 1100 se aplica en `tintomo-dev` solo después de revisar la escalada de privilegios de toda la cadena (`DATA_02A_SUPABASE.md` §3.8).

## Decisiones de DATA-02B1 (2026-11-12)

- **Expo SDK 58:** solo parches de mantenimiento con `npx expo install --fix` (`expo` 58.0.24 y seis paquetes más). No se fuerza `npm audit fix`, que cambiaría versiones mayores; las vulnerabilidades moderadas ya existían y bajan de 31 a 30.
- **Cliente oficial** `@supabase/supabase-js`, con `expo-sqlite/localStorage` y `react-native-url-polyfill`, como en la guía de Supabase para Expo. Renovación del token solo en primer plano.
- **Variables de la app:** solo `EXPO_PUBLIC_SUPABASE_URL` y `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. El cliente rechaza claves secretas, y una prueba de Jest vigila `mobile/`.
- **Sin las dos variables**, la app sigue en modo demostración. Con ellas, solo Mis lecturas pasa a la cuenta; colección, deseos y lo social siguen en la demo y lo indican.
- **Acceso solo con correo y contraseña**, con confirmación de correo. Sin proveedores sociales.
- **Sesión caducada:** clave de almacenamiento fija (`tintomo-auth`) para distinguir «sesión caducada» de «sin sesión».
- **Enlaces del correo:** en Expo Go se construyen con `Constants.expoGoConfig`, porque Expo Go del SDK 58 se presenta como `bare`. En compilaciones propias, `comicapp://auth/callback`.
- **Perfil privado y genérico** (`lector_…`, «Lector») creado por la app antes de la primera lectura. El perfil público se decide en DATA-02B2.
- **Añadir una lectura pide confirmación expresa:** tocar una obra en el catálogo no guarda nada. Y una lectura se puede quitar, con confirmación, usando solo la sesión del usuario. `delete_own` ya existía: no hizo falta migración.
- **Los filtros tienen 48 dp de zona táctil y 40 dp de píldora visible.** El `hitSlop` no servía: dentro de una tira que se desplaza, Android no entrega los toques de fuera del padre. Comprobado en el emulador, no supuesto.
- **Una escritura solo es un éxito si el servidor devuelve la fila.** Un `UPDATE` filtrado por RLS (cero filas) es un error de permisos.
- **Catálogo de prueba de `tintomo-dev`** en `supabase/dev-data/`, fuera de migraciones y seed: dos obras marcadas `is_fictional_demo`, con identificadores fijos, aplicadas a mano y con autorización.
- **Supabase local con confirmación de correo** y retornos `exp://127.0.0.1:8082/**` y `comicapp://**`, para probar los enlaces como en la nube.

## Decisiones de CAT-02 (2026-11-13)

Aprobada por producto:

- **El catálogo visible de TINTOMO contiene publicaciones reales.** Las obras ficticias quedan para la demostración, las pruebas locales y las pruebas automáticas. **El catálogo ficticio de `supabase/dev-data/` no se aplicará a `tintomo-dev`.**

Técnicas, propuestas en `CAT_02A_FUENTES.md` y `CAT_02B_PRIMER_CATALOGO.md`:

- **Primer catálogo por verificación manual, no por conector.** Ninguna fuente abierta cubre las ediciones españolas, así que las 29 obras salen de la muestra verificada de CAT-01, de decisiones editoriales y de Wikidata.
- **Wikidata es la única fuente automática aprobada hoy**, por ser CC0. Solo aporta año de primera publicación, identificador y editorial original, y **solo si coincide algún autor**.
- **Un dato no verificado se importa vacío.** Nunca se inventa un ISBN, un año ni una fecha. Un ISBN-10 no se convierte a ISBN-13.
- **El importador no escribe en ninguna base**: genera `importar.sql` y `deshacer.sql`, que se aplican a mano y con autorización.
- **Identificadores UUID v5 deterministas** desde una clave natural, con `on conflict do nothing`: repetir la importación no duplica nada.
- **El deshacer nunca borra datos de personas.** Una obra con lectura, favorito, reseña, deseado, ejemplar o lista se retira (`withdrawn`), no se borra.
- **Sin cubiertas de terceros y sin bocetos de IA en obras reales.** Respaldo tipográfico con el título real hasta que haya derechos documentados.
- **Correcciones a CAT-01:** GCD rige bajo CC BY-SA 4.0, no CC BY-NC-SA; Google Books prohíbe crear bases permanentes, no mezclar resultados; **ECC Ediciones está en concurso y liquidación**; Metron no tiene ninguna editorial española.
- **Tarifas de DILVE (2026-11-14):** su página general `web.dilve.es/tarifas/` publica **3.600 € al año por explotación comercial de datos**, **400 €** para otros consumidores con ánimo de lucro y «consultar condiciones» para desarrolladores. **No se sabe cuál corresponde a TINTOMO**, y la diferencia es de nueve veces. Las condiciones reales no son públicas: **hasta tener contrato escrito, DILVE no se contrata ni se usan sus datos.**
- **Tres clases de contenido, que no se mezclan:** hechos bibliográficos verificados, datos tomados con licencia, y material protegido como sinopsis y cubiertas. **De lo tercero no entra nada** en el catálogo.
- **Un solo `.env.local` en `mobile/`**, porque en Expo SDK 58 gana sobre `.env.development`. Las dos configuraciones se guardan en archivos que Expo no lee (`.env.local.supabase-local` y `.env.local.tintomo-dev`) y las copia `npm run app-env:usar` en `tools/db-check`, que rechaza claves secretas y cualquier proyecto que no sea `tintomo-dev`.
- **La serie no es el tomo.** `series.title` y `publications.title` son campos distintos: la serie es «Marvel Essentials» y el tomo, «Marvel Essentials 34. Increíbles Spiderman y Lobezno».
- **Un ISBN-13 calculado desde un ISBN-10 no se guarda** salvo que una fuente lo publique. El ISBN-10 se guarda en su propio esquema.

## Decisiones de DEMO-01 (2026-11-24)

- **El año de una edición se guarda con la precisión de su fecha, no en una columna de año.** `released_on` lleva ahora `released_precision`, igual que `expected_on` lleva `expected_precision`: «2007» es 2007-01-01 con precisión `year`. Una columna de año aparte duplicaría el mismo hecho y abriría la posibilidad de que las dos se contradigan. Dos restricciones impiden que una precisión de año esconda un día inventado.
- **Las tres vistas de Biblioteca van contra Supabase.** Mi colección y Deseados dejan de ser demostración; cuando hay sesión, ninguna pantalla cae a datos ficticios, ni siquiera al fallar: dice qué ha pasado y ofrece reintentar.
- **Elegir no guarda.** En ejemplares, deseos y lecturas, tocar una obra solo la selecciona; solo escribe el botón de confirmar.
- **Una escritura cuenta solo si el servidor devuelve la fila.** Un `insert` o `delete` que RLS filtre se trata como error de permisos, nunca como éxito silencioso.

## Portadas (DEMO-01 etapa C, 2026-12-04)

Investigación completa en `docs/COVER_RIGHTS.md`. **Opción 2 elegida el 2026-12-04:** se enlazan las portadas de Open Library que pasan el filtro de calidad.

- **Enlazar no es redistribuir, y el esquema lo distingue.** `cover_assets` gana `source_url` y el origen `external_link`, con `storage_path` ya opcional y tres restricciones que impiden confundir un enlace con un archivo propio. Meter una URL en `storage_path` habría borrado justo la diferencia que importa.
- **Ninguna portada de tercero viaja en el repositorio ni en el APK**, ni se guarda en disco. La caché en memoria de `Image`, que se vacía al cerrar la app, es el límite.
- **Ninguna portada generada por IA sobre una obra real.** Ya lo impedía el disparador `check_cover_subject`; ahora hay prueba que lo vigila.
- **Una portada se muestra solo aprobada y con su base de uso escrita en la fila**, con titular y fecha. Lo exige `approved_needs_rights` y lo refuerza la política RLS, que solo deja ver las aprobadas.
- **Lo que no tenga base comprobada se queda con la cubierta tipográfica**, que no imita ninguna portada ajena. Son al menos 10 de las 34 obras, porque Open Library no tiene imagen para ellas.
- **Una portada mala es peor que ninguna, y eso se decide con una regla, no con una lista.** Se descarta lo que mida menos de 150 px de ancho o cuya proporción caiga fuera de 1,2–1,8. Así cayeron Watchmen, Batman: Año Uno —un cuadrado con el título escrito, que no es la cubierta de nadie— y Haikyû!!.
- **La app solo muestra portadas https de los hosts que reconoce.** El catálogo lo decide el servidor, pero una URL inesperada no se pinta. Y `SHOW_LINKED_COVERS = false` las retira todas sin tocar la base de datos.
- **Las portadas van en su propia consulta**, no encajadas en la de obras: si fallan, el catálogo se sigue viendo.
- **Si TINTOMO deja de ser una demo sin ánimo de lucro, esto se revisa desde cero:** el amparo de la jurisprudencia del TJUE sobre enlaces depende de la ausencia de lucro.

## Pendientes tras CAT-01

Sin aprobar. Propuestas en `CAT_01_RECOMENDACIONES.md`.

1. Autorizar el contacto con la FGEE sobre DILVE.
2. Revisión legal de ShareAlike, bases de datos y cubiertas.
3. Autorizar consultas a Open Library y GCD.
4. Decidir si se miden Metron y Google Books.
5. Definir contacto para el User-Agent.
6. Hecho el 2026-11-06: primer commit `eab63ab`.
7. Instalar un JDK actual para compilar de forma nativa.

## Explorar y ficha de obra (DEMO-01 etapa D, 2026-12-05)

- **Manhwa y manhua tienen sección propia y visible.** Resuelve el punto 1 de
  `PRODUCT_03_TAXONOMIAS.md` §6. **Siguen sin ser manga**: la sección es suya. Estaba
  preparada y oculta desde `20261109000800`; con Solo Leveling, Tower of God y Hierba en
  el catálogo, tenerla oculta dejaba tres obras reales sin apartado en Explorar y
  etiquetadas «Otros».
- **Las secciones las trae el catálogo, no las escribe la app.** `listSections()` lee
  `catalog_sections`, `catalog_section_labels` y `catalog_section_terms`. Sacar una
  sección a la luz o cambiar qué tradiciones entran en ella es cambiar una fila, no
  publicar una versión. Las constantes de `domain/taxonomy.ts` quedan solo para los datos
  demo y para cuando no hay catálogo; una prueba comprueba que no se separen de la
  migración de datos de referencia.
- **Explorar no pide sesión.** El catálogo publicado es legible sin cuenta y quien decide
  qué se ve es RLS, no un filtro de la pantalla.
- **La búsqueda es del cliente, y está dicho.** Sobre decenas de obras es inmediata y
  honesta; con miles habría que llevarla a `websearch_to_tsquery` en PostgreSQL. Vive en
  `domain/search.ts`, aparte de la pantalla, para poder cambiarla sin tocar la interfaz.
  Perdona mayúsculas y tildes: «persepolis» encuentra «Persépolis».
- **La ficha de obra escribe en la cuenta de verdad**, con la misma regla de las demás
  pantallas: elegir no guarda, solo el botón de confirmar; y una escritura cuenta solo si
  el servidor devuelve la fila. Sin sesión se mira, pero no se guarda, y lo dice.
- **Las obras de los datos demo siguen abriéndose**, porque Inicio y Comunidad enlazan a
  ellas, pero la ficha avisa de que no se pueden guardar en la cuenta. No se simula un
  guardado que no existe.
- **«No existe» no es «cargando».** Un identificador que no está ni en el catálogo ni en
  los datos demo lo dice; no deja la pantalla girando.

## DEMO-01 · Etapa E: Inicio y Perfil

- **Inicio no finge un feed.** Se quitan «Novedades» y la selección editorial: no hay
  ninguna fuente de novedades conectada ni recomendador, y una estantería rellenada con
  lo que hubiera a mano sería mentira. En su lugar, una línea dice qué no hay y de dónde
  sale lo que se ve.
- **La migración `20261205000200` no arregló nada: corregido el 2026-12-07.** Se escribió
  creyendo que `profiles` no tenía permiso de escritura de columna, pero
  `20261109000700_security.sql` ya lo concedía desde el principio. El diagnóstico se dio
  por bueno sin comprobarlo y sin haber visto fallar un guardado. La migración se queda
  —está aplicada y anotada en el historial, y un `grant` repetido no cambia nada— con el
  aviso escrito dentro. Lo que sí se conserva por útil es la prueba de `db-check` que
  fija qué columnas puede escribir `authenticated`, con `id`, `created_at` y `updated_at`
  fuera: avisa si alguien concede de más.
- **Un diagnóstico no comprobado no se cuenta como hallazgo.** Si no se ha visto fallar,
  se dice que es una sospecha, y se comprueba antes de escribir una migración.
- **Las cifras del perfil las cuenta el servidor**, con `count: 'exact'` sobre las tablas
  de la cuenta. No se estiman en la app ni se guardan desnormalizadas.
- **Las cinco favoritas se guardan enteras**, con `set_favorite_works` en una
  transacción: no hay un instante con la lista a medias ni dos obras en la misma
  posición. Es `security invoker`: manda la RLS de quien llama.
- **Dos botones no pueden llamarse igual.** El de la sección de favoritas pasa a
  «Guardar favoritas»: con TalkBack, dos «Guardar cambios» en la misma pantalla no se
  distinguen.
- **Sin sesión no se dibuja un perfil cualquiera.** Perfil pide entrar, y un fallo de
  carga se cuenta tal cual; nunca se cae a los datos de demostración.


## DEMO-01 · Etapa F (2026-12-07)

- **Seguir a otras personas no entra en DEMO-01, y se dice en la pantalla.** La base de la
  demostración tiene una sola cuenta: un botón de seguir no se podría comprobar, y un
  contador de seguidores sería inventado. Comunidad lo explica en una línea. Lo que no
  entra se declara como limitación, no se simula.
- **Comunidad no es un muro de actividad.** Enseña dos cosas comprobables: lo que alguien
  ha hecho público y lo que es tuyo.
- **Las listas nacen privadas.** Publicarlas es una decisión aparte, dentro de la lista.
  Igual que en el resto de la app: elegir no guarda; solo escribe el botón de confirmar.
- **Las obras de una lista van en el orden en que se añadieron.** `list_items` tiene
  `unique (list_id, position)`, así que intercambiar posiciones desde el cliente choca con
  la restricción a mitad de camino. Reordenar pide una función en el servidor, como
  `set_favorite_works`. Mientras no esté, la pantalla dice cómo se ordenan.
- **Antes de escribir código se comprobaron los permisos.** `lists`, `list_items` y
  `reviews` ya tenían las cuatro operaciones concedidas desde `20261109000700`: ninguna
  migración nueva. Es la lección de la etapa E aplicada en la etapa siguiente.
- **Lo que se enseña se vuelve a pedir al servidor cuando algo cambia.**
  `src/state/social-revision.ts` es un contador compartido, no una caché: quien escribe
  avisa, quien muestra recarga. Nació de un fallo visto en Android, no de una sospecha.

## DEMO-01 · Etapa G (2026-12-07)

- **Una carga que falla siempre ofrece reintentar, y siempre igual.** El aviso y el botón
  viven en `components/load-error.tsx`. Con la sesión caducada no se ofrece: reintentar
  volvería a fallar y lo que toca es volver a entrar.
- **La accesibilidad se comprueba leyendo el árbol, no mirando capturas.**
  `tools/android-check` pregunta al emulador qué hay en pantalla y qué nombre tiene cada
  cosa. Lo que no se puede comprobar así —si el recorrido se entiende de oído— se dice que
  falta, en vez de darlo por bueno.
- **Lo cortado por el borde no se cuenta como fallo.** `uiautomator` recorta los límites al
  marco: una fila que asoma se mediría como un botón diminuto. Esos casos se listan aparte
  para mirarlos a mano. Un aviso falso repetido enseña a ignorar los avisos.
- **Una cifra se anuncia con su rótulo.** «Leídas: 0», no «0» por un lado y «Leídas» por
  otro. Lo mismo para un ajuste y su valor.
- **Una propiedad que no hace nada no se queda en el código.** El rótulo de un campo se
  anuncia y el campo lo repite; se intentó callarlo de dos maneras y en este React Native
  ninguna llega a la vista nativa. Se deshizo el intento y la redundancia queda escrita en
  `docs/DEMO_01_CALIDAD.md`.
- **Un instrumento que se equivoca se arregla antes de arreglar la app.** El primer volcado
  parecía mostrar que cada fila se anunciaba dos veces; era el lector del árbol, que no
  seguía el anidamiento. El arreglo de la app se deshizo y se corrigió el instrumento.

## DEMO-01 · Etapa H · El repositorio que se enseña

- **Biblioteca dice el identificador, no el correo.** Es la pantalla que más se captura y
  más se enseña. `@identificador` basta para saber de quién es la sesión; el correo solo
  aparece en «Tu cuenta», donde hace falta.
- **Sin licencia abierta.** `LICENSE` reserva todos los derechos: el repositorio se lee y se
  enseña, no se reutiliza. Los materiales de terceros —nombres, portadas enlazadas— quedan
  fuera de la licencia y con su procedencia documentada.
- **TINTOMO solo en lo que se ve.** Cambia el `name` de `app.json`. Carpetas, paquete e
  identificadores conservan el nombre técnico: renombrarlos rompería sesiones y enlaces de
  retorno sin ganar nada.
- **El APK no se dio por hecho.** Se intentó compilar aquí cinco veces y se documentó el
  fallo con los números en vez de prometer un instalable. El límite de 260 caracteres de
  Windows no se salva desde la configuración de este proyecto.
- **El caso práctico cuenta el error, no solo el resultado.** Lo que mejor enseña de esta
  fase es el instrumento de accesibilidad que inventó un defecto y las 25 pruebas que rompió
  el arreglo de un problema inexistente.
- **Un sitio, un nombre: Comunidad.** La pestaña decía «Social» y la pantalla que abría se
  titulaba «Comunidad». Dos nombres para el mismo sitio obligan al lector a deducir que son
  lo mismo. Se queda «Comunidad», que es como lo llaman el resto de los textos de la app.
- **El APK se compiló aquí, con el taller fuera del repositorio.** El límite de rutas de
  Windows obliga a compilar desde `C:	` con un `ninja` más moderno. La copia y las carpetas
  de compilación viven fuera de la carpeta de trabajo y se pueden tirar; lo que se guarda es
  la receta, escrita en `docs/DEMO_01_INSTALABLE.md`.
- **El APK no entra en el control de versiones.** 55 MB que se regeneran en tres minutos no
  son historia que merezca la pena guardar, y publicarlo es una decisión aparte.

