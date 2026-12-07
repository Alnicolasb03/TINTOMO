# Handoff entre sesiones

Lee `CLAUDE.md` y `docs/ESTADO.md`. Tras cada sesión escribe: cambios reales, comandos de pruebas y resultados, limitaciones, archivos editados, decisiones pendientes y siguiente paso sugerido. Nunca atribuyas a una prueba resultados que no ejecutaste.

## Sesión 2026-12-07 — el APK, en el sexto intento

El APK existe y está comprobado. Lo que había escrito antes —que la ruta corta bastaría, y luego que no había salida local— era incompleto las dos veces.

### Qué hizo falta

Tres cosas a la vez; ninguna basta sola:

1. **`ninja` 1.13.2** en lugar del 1.10.2 que trae el SDK. El del SDK no declara `longPathAware` en su ejecutable, así que el límite de 260 caracteres le aplica aunque el registro de Windows diga lo contrario. Se le pasa a CMake con `-DCMAKE_MAKE_PROGRAM=…` y el complemento de Android lo hereda.
2. **El proyecto copiado a `C:\t`**, no por la ruta absoluta sino porque **ninja comprueba la ruta relativa** al directorio de compilación y la rechaza en seco a partir de 260, haya o no rutas largas. Esa relativa pasa de 284 a 253.
3. **La carpeta de compilación nativa en `C:\c\<clave>`**, aplicada **tanto a `com.android.library` como a `com.android.application`**. El primer intento solo cubría las librerías y falló en el módulo de la app, que también compila código nativo.

### Comprobado

| Qué | Resultado |
|---|---|
| `gradlew assembleRelease` en `C:\t\android` | **BUILD SUCCESSFUL** en 3 min 19 s |
| El archivo | `app-release.apk`, 55 MB, `arm64-v8a` y `x86_64`, versión 1.0.0 |
| `adb install -r` en el emulador | Success |
| Abierto sin Expo Go y sin servidor de desarrollo | Arranca, lee las 34 obras de `tintomo-dev` con sus portadas y pide entrar. Captura 34 |

### Cuidado

- **Está firmado con la clave de depuración** que genera Expo. Vale para instalar a mano; no vale para Play Store. Para eso hace falta un almacén de claves propio, y guardarlo donde no se pierda.
- **El APK no está en el repositorio**: `.gitignore` excluye `*.apk`. La copia local es `tintomo-demo.apk`, en la raíz. Publicarlo es otra decisión.
- **Fuera de la carpeta de trabajo quedan `C:\t` y `C:\c`**, el taller donde se compiló. Se pueden borrar sin perder nada.
- El ajuste de Gradle vive solo en el proyecto generado de `C:\t`, que no está bajo control de versiones. La receta entera está en `docs/DEMO_01_INSTALABLE.md`.

## Corrección 2026-12-07 — la ruta corta, por sí sola, no arreglaba el APK

*(Escrito antes del intento que sí funcionó; se queda porque las medidas son correctas y explican por qué hizo falta lo demás.)*

En la etapa H escribí que copiar el proyecto a `C:\t\` permitiría compilar el APK. **No es cierto, y no lo había comprobado.**

- Hice la cuenta contra la ruta de `reanimated`, que mide 254 caracteres y sí cabía. Después apareció la de `gesture-handler`, mucho más larga, y no rehíce la cuenta antes de escribir la salida.
- Medido ahora: la peor ruta de objeto son **363** caracteres en la ubicación actual, **315** con el proyecto en `C:\t\mobile` y **301** con el proyecto en `C:\t`. El límite es 260.
- De esos 301, **253 no dependen de dónde viva el proyecto**: los ponen el nombre del objetivo que genera la generación de código de React Native, el complemento de Android y la posición del archivo dentro de `node_modules`.
- No se copió nada: la cuenta se hizo antes de mover un solo archivo.

Queda una vía local sin probar —un `ninja` más moderno que declare compatibilidad con rutas largas; el del SDK es el 1.10.2 y no la declara, y no hay otro en el equipo— y la nube con EAS, que pide cuenta de Expo. `docs/DEMO_01_INSTALABLE.md` lo recoge con la tabla de medidas.

## Sesión 2026-12-07 — DEMO-01 · Etapa H: el repositorio que se enseña

Cierra DEMO-01. El repositorio pasa de «carpeta de trabajo» a algo que se puede enseñar: README de verdad, licencia, caso práctico y un APK que no se pudo compilar y se cuenta como tal.

### Lo que cambió

- **Biblioteca dice el identificador, no el correo.** `account-readings.tsx` y `account-collection.tsx` leen `useMyProfile` y escriben «Sesión iniciada como @identificador»; sin perfil cargado, solo «Sesión iniciada». El correo sigue en «Tu cuenta», que es donde hace falta. Dos pruebas nuevas en `data02b1.test.tsx` lo fijan.
- **El nombre visible es TINTOMO** (`name` de `app.json`). `slug`, `scheme`, carpetas y paquete conservan el nombre técnico.
- **`README.md` reescrito entero.** El anterior era del primer día y decía que Supabase estaba «aún sin conectar».
- **`LICENSE`**: todos los derechos reservados, con los materiales de terceros fuera de la licencia.
- **`docs/CASO_PRACTICO.md`**: qué se construyó, el modelo de datos en diagrama, las ocho etapas, las tres reglas que se impusieron solas y el error del instrumento de accesibilidad.
- **`docs/DEMO_01_INSTALABLE.md`**: los cinco intentos de APK y por qué ninguno sirve.
- **El correo personal fuera de `docs/HANDOFF.md`.** Sigue en los metadatos de los commits.

### Pruebas

| Dónde | Orden | Resultado |
|---|---|---|
| `mobile/` | `npx jest` | **234 de 234** |
| `mobile/` | `npm run typecheck`, `npm run lint` | Sin errores |
| `tools/db-check/` | `npm test` | **91 de 91** |
| `tools/android-check/` | `npm test` | **15 de 15** |
| Emulador | Biblioteca recargada | «Sesión iniciada como @lector_1e88817a732d», captura 32 |

### Lo que no se ha hecho

- **No hay APK.** Cinco intentos, todos contra el límite de 260 caracteres por ruta de Windows. Las dos salidas que quedan —copiar el repositorio a una ruta corta fuera de la carpeta de trabajo, o compilar en la nube con EAS— **necesitan autorización**.
- **Escuchar TalkBack** sigue pendiente, igual que tras la etapa G.

### Decisiones pendientes

- Subir los 15 commits de `demo-01` a GitHub: **no autorizado todavía**.
- Hacer público el repositorio: **no autorizado**. El correo del autor seguirá visible en los commits.
- Segunda cuenta de prueba en `tintomo-dev` para que Comunidad tenga contenido de otra persona.
- Borrar `mobile/src/components/profile/profile-view.tsx`, que ya solo usan las pruebas.

### Añadido después: la pestaña se llama «Comunidad»

Producto eligió «Comunidad». La pestaña decía «Social» y la pantalla que abría se titulaba «Comunidad»: ahora las dos dicen lo mismo. Cambia `strings.tabs.social` por `strings.tabs.community`, y con ella `tab-items.ts`, `navigation.test.tsx` y las listas de pestañas de `tools/android-check`.

Comprobado en el emulador a 411 dp con 130 % y a 360 dp con 200 %: el rótulo se escribe entero, sin recorte. El margen a 130 % es de 0,4 dp, menos que los 2,3 dp de «Biblioteca»; a 200 % el rótulo se sale de su celda sin tocar los iconos vecinos, que es lo que ya hacía con el nombre anterior. Captura 33.

`npm run check` no pudo pasar los seis tamaños de una vez: tras el primero (360 dp, 100 %, cinco pantallas leídas) Expo Go se recarga al cambiar la densidad y la herramienta pierde la app. Los dos tamaños críticos se midieron a mano.

### Siguiente paso sugerido

Decidir si se sube a GitHub y con qué visibilidad.

## Corrección 2026-12-07 — la migración del permiso no arreglaba nada

Al empezar la etapa F comprobé el esquema para lo social y descubrí que **el hallazgo de la etapa E era falso**. Lo dejo escrito antes que nada, porque está en el commit `e9708b8`, en DECISIONES y en el mensaje que le di a producto.

- Conté que `profiles` tenía la política `update_own` pero no el permiso de columna, y que por eso «nadie podía cambiar ni su nombre».
- **No era cierto.** `20261109000700_security.sql` concede desde el 2026-11-09 el `update` de `handle`, `display_name`, `bio`, `ink`, `show_header`, `favorites_visibility`, `collection_visibility` y `locale`; `20261110000900` añadió `is_public`. El `grant` ocupa dos líneas, con `on public.profiles` en la segunda, y la búsqueda que hice no lo encontró.
- **Nunca vi fallar un guardado.** La pantalla de edición no escribía todavía, así que no había nada que probar: afirmé el diagnóstico sin comprobarlo, y sobre esa base pedí aplicar una migración en la nube.
- `20261205000200` es, por tanto, un `grant` repetido: concede lo que ya estaba concedido. **Se queda** —aplicada y anotada en el historial; borrarla separaría el repositorio de la base— con el aviso escrito dentro del propio archivo.
- Lo que sí vale es la prueba de `db-check` que fija qué columnas puede escribir `authenticated`: avisa si alguien concede de más.
- Lo demás de la etapa E no cambia: Inicio y Perfil sobre datos reales, y la escritura comprobada de vuelta en la base, siguen siendo ciertos.

## Sesión 2026-12-07 — DEMO-01 · Etapa G: calidad y accesibilidad

Una carga que falla se puede reintentar en toda la app, y la accesibilidad pasa a comprobarse leyendo el árbol del emulador en los seis tamaños.

### Cambios reales

- `mobile/src/components/load-error.tsx`: el aviso y el botón de reintentar, en un solo sitio. Usado por Inicio, Comunidad, Perfil, ficha de obra, lista, reseña y perfil ajeno.
- Anuncios corregidos: cifras del perfil («Leídas: 0»), ajustes de privacidad («Perfil público: No») y la visibilidad en la fila de una lista.
- `strings.profile.socialPending` decía que listas y reseñas llegarían «en una etapa posterior»: dejó de ser cierto en la etapa F.
- Instrumento nuevo `tools/android-check/` (Node + TypeScript, por `adb`): `npm run check`, `npm run narrate`, `npm test`.
- `mobile/src/__tests__/demo01g.test.tsx`: 5 pruebas del camino de reintento.
- `.gitignore`: las capturas que genera el instrumento no entran en el repositorio.

### Pruebas ejecutadas

- `npx jest` en `mobile/`: 232 de 232. `npx tsc --noEmit` y `npx expo lint`: limpios.
- `npm test` en `tools/db-check`: 91 de 91. En `tools/android-check`: 15 de 15.
- `npm run check` en el emulador: **30 pantallas, 0 fallos**. Los 9 casos dudosos son recortes de borde; el único con pinta de fallo se midió a mano: 48 dp.
- Red apagada: Explorar y Comunidad avisan y ofrecen reintentar; al volver la red, se recuperan.

### Lo que no se ha hecho

- **Escuchar TalkBack**: sigue pendiente, y no se puede hacer de oído desde aquí. Lo que hay es la secuencia escrita de lo que anunciaría.
- El rótulo de un campo se anuncia y el campo lo repite: no se pudo callar en este React Native (dos intentos, los dos deshechos).
- El correo de la cuenta se ve en Biblioteca: conviene decidir qué hacer antes de enseñar la demo. (Resuelto en la etapa H.)

### Siguiente paso sugerido

Etapa H: APK, README, capturas y caso práctico. Antes de hacer público el repositorio: README de verdad, LICENSE y quitar el correo personal de este documento.

## Sesión 2026-12-07 — DEMO-01 · Etapa F: listas y reseñas

Comunidad deja de ser un muro inventado. Listas y reseñas escriben y leen de `tintomo-dev`; el seguimiento entre personas no está y la pantalla lo dice.

### Cambios reales

- Pantallas nuevas: `src/app/lista/[id].tsx` y `src/app/resena/[workId].tsx`. Reescritas: `src/app/(tabs)/comunidad.tsx`, `src/app/obra/[id].tsx` (bloque de reseñas) y `src/app/usuario/[handle].tsx`.
- `createSupabaseSocial` en `src/data/repositories/supabase.ts`, con mapeadores `reviewFromRow` y `listFromRow`.
- `src/state/social-revision.ts`: contador compartido para recargar tras escribir.
- `src/__tests__/demo01f.test.tsx`: 18 pruebas.

### Sin migración, y comprobado antes

Los `GRANT` de `lists`, `list_items` y `reviews` para `authenticated` ya estaban desde `20261109000700_security.sql`: las cuatro operaciones. Se consultó la nube antes de escribir una línea. No se tocó el esquema.

### Pruebas ejecutadas

- `npx jest`: 227 de 227, 11 suites.
- `npx tsc --noEmit`: sin errores. `npx expo lint`: sin avisos.
- `npm test` en `tools/db-check`: 91 de 91.
- Android (Pixel 7, Expo Go, cuenta real): lista «Novela grafica espanola» pública con Arrugas y El sulfato atómico; reseña de Arrugas 4 de 5, pública. Las dos leídas de vuelta con `supabase db query --remote`.

### Un fallo encontrado al comprobarlo

Al volver de la lista, Comunidad seguía enseñando «0 obras · Solo tú» para una lista que ya era pública y tenía dos obras: se cargaba una sola vez. Corregido con `social-revision.ts` y cubierto por una prueba con ese caso exacto.

### Limitaciones declaradas

- Seguir a otras personas: no está. Una sola cuenta en la base.
- Reordenar las obras de una lista: no está, por `unique (list_id, position)`.
- `src/components/profile/profile-view.tsx` ya solo lo usan las pruebas: código muerto, a la espera de autorización para borrarlo.

### Decisión pendiente

¿Se crea una segunda cuenta en `tintomo-dev` para que Comunidad tenga contenido de otra persona? Necesita tu autorización.

### Siguiente paso sugerido

Etapa G: calidad y accesibilidad, con la prueba manual de TalkBack que lleva aplazada desde UI-02B2.

## Sesión 2026-12-07 — DEMO-01 · Etapa E: Inicio y Perfil

Inicio y Perfil dejan de ser demostración. Con esto **las cinco pestañas leen datos auténticos**, que era la entrega de la etapa E. Escritura de perfil comprobada de extremo a extremo en `tintomo-dev`.

### Aplicado en la nube el 2026-12-07

Producto lanzó `npx supabase db push --remote --yes` (el clasificador me lo bloquea). Aplicó `20261205000200_demo01_perfil_editable.sql`: un `grant update` columna a columna sobre `public.profiles` para `authenticated`. Para deshacerlo, `revoke update ... on public.profiles from authenticated`.

- **15 migraciones** en el historial; la última, `20261205000200`.
- Columnas con permiso de escritura: `bio`, `collection_visibility`, `display_name`, `favorites_visibility`, `handle`, `ink`, `is_public`, `locale`, `show_header`. **Fuera**: `id`, `created_at` y `updated_at`.
- Comprobado desde Android: biografía guardada, `updated_at > created_at` (disparador `profiles_touch`), y `favorite_works` con Akira en 1 y Arrugas en 2.

### Hecho
- **El fallo que apareció al empezar:** `profiles` tenía la política `update_own` desde noviembre, pero sin GRANT de columna. Una política sin GRANT no permite escribir: **nadie podía cambiar ni su nombre**. De ahí la migración.
- **Inicio reescrito:** «Continúa leyendo» de `useMyReadings` con sesión, estantería «Del catálogo» por sección con `listWorks()` + `listSections()`, y «Ver todo en Explorar». Sin sesión, invitación a entrar. **Se quitan «Novedades», la selección editorial y el aviso de cubiertas provisionales**: no hay fuente de novedades ni recomendador, y el aviso al pie lo dice.
- **Perfil reescrito** sobre `createSupabaseProfile`: identidad, biografía, cinco favoritas con portada, cifras contadas por el servidor (leídas, leyendo, reseñas, media) y privacidad. Sin sesión pide entrar; un fallo se cuenta y nunca cae a la demo.
- **Editar perfil reescrito:** manda solo las columnas cambiadas, valida identificador (`^[a-z0-9_]{3,30}$`) y nombre, traduce el choque de clave única a «ese identificador ya lo usa otra cuenta», y guarda las favoritas aparte con `set_favorite_works`, con reordenar, quitar y buscador del catálogo real.
- **`mobile/src/state/my-profile.tsx`**, nuevo, con el mismo criterio que Mis lecturas y Mi colección: carga con el id de su dueño, nada de demo ante un fallo.
- **El botón de favoritas pasa a llamarse «Guardar favoritas»**: había dos «Guardar cambios» en la misma pantalla, indistinguibles en voz alta.
- **Perfil y editar perfil pasan al sistema visual B.** Solo queda Comunidad con el antiguo.

### Pruebas ejecutadas

| Comando | Resultado |
| --- | --- |
| `npx tsc --noEmit` | Sin errores |
| `npx expo lint` | 0 errores, 0 avisos |
| `npx jest` | 214 de 214 (15 nuevas en `demo01e.test.tsx`) |
| `npm --prefix tools/db-check test` | 91 de 91, con 15 migraciones y la lista de columnas del GRANT |

Se reescribieron las pruebas que describían el Inicio y el Perfil de demostración: ya no existen esos bloques, y mantenerlas habría sido describir una pantalla que no está.

### Limitaciones
- Tras guardar las favoritas la pantalla se recarga y vuelve arriba: el aviso de confirmación queda fuera de la vista. Se ve el resultado en Perfil, pero conviene arreglarlo.
- Las reseñas de la ficha de obra siguen saliendo de los datos demo; listas y seguimiento no existen. Etapa F.
- TalkBack sigue sin escucharse a mano. Durante esta sesión estuvo activado en el emulador por error y se desactivó con `adb settings`.
- Sin fotografía de perfil: el avatar es una inicial con color.

### Siguiente paso sugerido
Etapa F: la parte social (listas, reseñas y seguimiento) sobre datos reales, y con ella Comunidad al sistema visual B.

## Sesión 2026-12-05 — DEMO-01 · Etapa D: Explorar y ficha de obra

Explorar y la ficha de obra van ya contra el catálogo real, con búsqueda, filtro por sección y acciones que escriben en la cuenta. La sección «Manhwa y manhua» se aplicó en `tintomo-dev` el mismo día y se comprobó en Android: **etapa D completa**.

### Aplicado en la nube el 2026-12-05

Producto lanzó `npx supabase db push --remote --yes`, que el clasificador de permisos bloquea para mí. Aplicó `20261205000100_demo01_manhwa_visible.sql`, una sola línea: `catalog_sections.is_visible = true` para `manhwa_manhua`. Para deshacerlo, la misma fila con `false`.

- **14 migraciones** en el historial, local y remoto idénticos.
- Las **tres secciones visibles**: `comics`, `manga` y `manhwa_manhua` con su etiqueta en español y sus términos (7, 1 y 2).
- **Obras por sección: 19 · 12 · 3 = 34.** Ninguna obra se queda fuera de una sección.
- **En Android:** aparece el chip «Manhwa y manhua» y, al tocarlo, 3 de 34: Solo Leveling, Tower of God y Hierba, cada una etiquetada con su sección en vez de «Otros». Capturas 17 y 18.

### Hecho
- **La sección «Manhwa y manhua» se hace visible** (migración de arriba). Resuelve el punto 1 de `PRODUCT_03_TAXONOMIAS.md` §6. **Manhwa y manhua siguen sin ser manga.**
- **Las secciones las trae el catálogo:** `listSections()` lee `catalog_sections`, sus etiquetas y sus términos. La app deja de escribirlas: sacar una a la luz es cambiar una fila. Las constantes de `domain/taxonomy.ts` quedan para los datos demo, y una prueba comprueba que no se separen de la migración de referencia.
- **`mobile/src/domain/search.ts`:** búsqueda en el cliente por título y autoría, sin mayúsculas ni tildes, todas las palabras han de aparecer. Está escrito que con miles de obras habría que llevarla a `websearch_to_tsquery`.
- **Explorar reescrita** sobre `listWorks()` + `listSections()`: caja de búsqueda, chips de sección, recuento, estados de carga, error con reintento, vacío y sin resultados. **No pide sesión.**
- **Ficha de obra reescrita** sobre `getWork()` + `editionsOfWork()`: portada, autoría, sección y tradición, tu lectura con barra de progreso, tus ejemplares, las ediciones con encuadernación, editorial, año e ISBN, y reseñas. Acciones reales: añadir a lecturas, tener un ejemplar y desearlo, **cada una tras confirmar**.
- Las obras de los datos demo (`d1`…`d12`), a las que enlazan Inicio y Comunidad, se siguen abriendo, pero la ficha avisa de que no se pueden guardar en la cuenta.
- **Explorar y la ficha pasan al sistema visual B**, y la barra inferior adopta su paleta también en Explorar. Quedan Comunidad y Perfil.

### Comprobado
- `tsc` sin errores, `expo lint` sin avisos, **Jest 200 de 200** (32 nuevas), **db-check 90 de 90**.
- **En Android, contra `tintomo-dev`:** Explorar con 34 obras y portadas reales; `persepolis` encuentra Persépolis (1 de 34); una búsqueda imposible dice que no hay nada; la ficha de Persépolis muestra Tapa dura · Reservoir Books · 2020 e ISBN 9788417910143.
- **Elegir no guarda:** el botón solo abre la confirmación. Al confirmar, «Guardado en tu cuenta», y la fila se leyó de vuelta en la base: Persépolis `pending`, `private`.
- Capturas 11 a 16 en `docs/capturas/demo-01/`. Ninguna lleva datos personales.

### Cuidado
- La captura `16-manhwa-como-otros-antes.png` es el estado **anterior** a la migración, con esas tres obras como «Otros». Se guarda a propósito, para que se vea qué cambió.
- **La app se cayó al arrancar con «Cannot find native module 'ExpoSQLite'».** Era otra vez la caché de Metro: `npx expo start -c`. Si el puerto sigue ocupado por un Metro anterior, hay que matar el proceso de node que escucha en el 8082.
- Las reseñas de la ficha siguen saliendo de los datos demo: la parte social es la etapa F.
- La búsqueda es del cliente. Con 34 obras va sobrada; no es una promesa para miles.

## Sesión 2026-12-04 — DEMO-01 · Etapa C: portadas

**Opción 2 autorizada por producto: enlazar desde Open Library.** Investigación, esquema, datos y app hechos. **Falta aplicarlo a la nube**, que son dos comandos, y comprobarlo en Android. **No se ha descargado ninguna imagen en ningún momento.**

### Hecho
- **`docs/COVER_RIGHTS.md`:** los cuatro usos que no son lo mismo, lo que dice cada fuente con su enlace, la jurisprudencia del TJUE sobre enlazar, la revisión a ojo y lo que se hizo.
- **`tools/catalog-import`:** `covers.ts` con `check-covers` y `build-cover-sql`. Pregunta por cada ISBN, lee las medidas de la cabecera JPEG en memoria y **descarta el cuerpo de la respuesta**.
- **La calidad se decide con una regla**, `coverQuality`: fuera lo que mida menos de 150 px de ancho o se salga de la proporción 1,2–1,8.
- **`supabase/migrations/20261204001300_demo01_cover_link.sql`**, aplicada en local y **no en la nube**: `source_url`, origen `external_link` y tres restricciones.
- **`mobile/src/visual/covers.ts`:** interruptor `SHOW_LINKED_COVERS`, hosts admitidos y enlace de cortesía. `CoverArt` prefiere la portada enlazada; `CoverCredit` acredita a Open Library; el selector de lecturas ya muestra portada junto al título.

### Comprobado
- **24 de 34 con portada**, **21 aprobadas** tras descartar Watchmen, Batman: Año Uno y Haikyû!!.
- Importador **38 de 38**, `db-check` **90 de 90**, app **167 de 167**. Typecheck y lint limpios.
- **La consulta de portadas contra el PostgREST real de `tintomo-dev` responde HTTP 200**: la forma del encadenado es válida contra el esquema real. Devuelve `[]` porque la tabla está vacía.
- `cover_assets` tenía **0 filas** antes de tocar nada.

### Aplicado y comprobado el 2026-12-05
Producto lanzó `db push --remote` y el archivo de portadas, que el clasificador de permisos vuelve a bloquear para mí.

- **21 filas** en `cover_assets`, todas aprobadas y enlazadas, **0 alojadas**, **0 sin titular, base de uso o fecha**.
- **Segunda pasada: 0 filas nuevas.** `catalog-check:remote`: **10 OK, 0 fallos**.
- **Por la API pública:** 21 filas, 21 obras distintas, ningún host ajeno, todo https.
- **En Android:** Akira, Arrugas, Berserk, Invencible, Guardianes de la Noche, El Incal, El loto azul, Maus, Monster, Nana, Saga, Slam Dunk, Corto Maltés, Tower of God y Hierba con su portada; Astérix, Spiderman y Lobezno, los dos Batman, Haikyû!!, Juez Dredd, The Walking Dead, Solo Leveling y Watchmen con cubierta tipográfica. **«Portada: Open Library» al pie de la lista.**
- **La cuenta no se movió:** 1 lectura, 1 ejemplar y 1 deseado.
- Capturas `09-portadas-selector.png` y `10-portadas-credito.png`.

Para deshacer: `tools/catalog-import/results/deshacer-portadas.sql` retira las 21 filas y no toca nada más. `SHOW_LINKED_COVERS = false` las apaga sin tocar la base.

### Cuidado
- **El permiso de Open Library es del operador, no de los titulares.** Internet Archive avisa de que puede haber problemas de derechos en algunas aportaciones. El amparo depende de que esto no tenga ánimo de lucro.
- Open Library limita a **100 peticiones por IP cada 5 minutos** el acceso por ISBN. En un móvil, cada aparato tiene su propia IP.
- **13 obras siguen sin portada.** Casi todas españolas y francobelgas. El único camino para ellas es pedir permiso a su editorial.
- **Solo Leveling, Tower of God y Hierba se siguen etiquetando «Otros»** en la lista: la sección solo distingue cómic y manga. Pendiente de la etapa D, y ahora se nota más porque esas tres sí tienen portada.
- La captura de Mis lecturas muestra el correo de la cuenta, así que **no se ha guardado en el repositorio**. Las dos que sí están no llevan datos personales.

## Sesión 2026-12-01 — DEMO-01 · Etapa B: el catálogo a 34 obras

Autorizada lote a lote por producto. **Tres escrituras de catálogo en la nube, ninguna destructiva.**

### Hecho
- **Lotes 2 y 3:** las veinte obras que quedaban de CAT-02B. El catálogo pasa de 9 a 29.
- **Lote 4:** cinco obras nuevas verificadas fuera de la muestra de CAT-01 —From Hell, Haikyû!!, El Incal, El loto azul y Tower of God—, que lo dejan en **34**.
- **El importador admite obras sin `sampleId`** cuando traen su propia edición española con procedencia. Antes toda obra tenía que estar en la muestra de CAT-01.
- `docs/DEMO_01_CATALOGO.md`.

### Comprobado
- Validación **0 errores** en los tres lotes; ninguno de los identificadores existía ya en la nube.
- **Idempotencia:** segunda pasada de los lotes 2 y 4, 0 filas nuevas.
- **API pública 10 de 10**, con la clave publicable y sin sesión.
- **En la app:** el selector lista las **34** con título en español y autoría; «From Hell (nueva edición) · Planeta Cómic · 2024 · ISBN 9788411611398» en el paso de elegir edición. Capturas 06, 07 y 08.
- **La cuenta no se tocó:** 1 lectura, 1 ejemplar y 1 deseado antes y después de cada lote.
- Importador 32 de 32, `db-check` 84 de 84.
- Tres fichas verificadas a mano antes de importar (One Piece, Nana, Astérix). La sospecha sobre el año de One Piece era infundada.

### Cuidado
- **El fumetto se queda con una sola obra.** Dylan Dog se descartó: la web de Aleta rechaza la conexión y la de Panini rompe el lector de páginas. No se importa nada sin fuente legible.
- **El invierno del dibujante, descartado por datos contradictorios:** Astiberri da 144 páginas y «edición 10», Marcial Pons 139 y «7ª ed.», y solo una da año.
- **El Incal entró sin identificador de Wikidata ni año de primera publicación:** el candidato no acreditaba a sus autores.
- **Los manhwa se muestran como «Otros»** en la app: la sección no los distingue. Etapa D.
- Sin cubiertas: etapa C.

### Siguiente decisión
- Etapa C: portadas, con la investigación de derechos por delante.

## Sesión 2026-11-30 — `demo-01` subida a GitHub

Autorizada por producto. **Solo subida: sin fusionar, sin `--force` y sin reescribir el historial.**

### Hecho
- **`git push --set-upstream origin demo-01`.** Rama nueva en el repositorio privado, en `195724d`, con seguimiento configurado.
- **16 commits** que solo estaban en el portátil, del importador del catálogo real al año de la edición.

### Comprobado
- `origin` apunta solo a `https://github.com/Alnicolasb03/TINTOMO.git`.
- `git ls-remote`: tres ramas, y `demo-01` en el mismo commit que la local.
- **Sin claves en ningún fichero versionado.** Solo marcadores `sb_publishable_…` en la documentación y los tres `.env.example`.
- Árbol de trabajo limpio antes y después.

### Cuidado
- **`data-02b1-auth-lecturas` figura «13 por delante» de su rama remota.** No falta nada por guardar: `demo-01` contiene esos trece commits y ya están en GitHub. Es solo que el puntero antiguo de esa rama no se movió.
- **Las capturas llevan el correo personal** en la cabecera de Biblioteca. Resuelto en la etapa H: Biblioteca dice `@identificador` y el correo solo aparece en «Tu cuenta». Ninguna captura guardada lo muestra. Lo que queda es el correo del autor en los metadatos de los commits.
- **El README es del primer día** y dice que Supabase está «aún sin conectar». Resuelto en la etapa H.
- **No hay licencia.** Resuelto en la etapa H: `LICENSE`, todos los derechos reservados.
- Nada fusionado en `main`.

### Siguiente decisión
- Etapa B: ampliar el catálogo a 30-50 obras.

## Sesión 2026-11-24 (tarde) — DEMO-01 · El año de la edición

Producto autorizó la migración del año y, después, su aplicación. **Aplicada en `tintomo-dev`.**

### Hecho
- **Migración `20261124001200_demo01_edition_year.sql`.** No añade una columna de año: añade `released_precision` y reutiliza el patrón que el esquema ya usa para `expected_on`. «2007» se guarda como 2007-01-01 con precisión `year`.
  - `released_needs_precision`: fecha y precisión van juntas o no van.
  - `released_precision_start_of_unit`: con precisión de año, día y mes son 1. Una precisión de año no puede esconder un día inventado.
  - Las fechas que ya había quedan con precisión `day`: son completas.
- **`supabase/seed.sql`:** las once ediciones ficticias llevan su precisión.
- **Importador:** las inserciones de edición ya escriben las dos columnas, y para las ediciones importadas antes se emite un `update ... and released_on is null` por edición, idempotente y que nunca pisa una fecha más precisa. Nuevo helper `fillIfNull`.
- **`results/anadir-anio-primera-importacion.sql`:** las nueve sentencias del año, en una transacción, para las ediciones que ya están en la nube.
- **La app no necesitó cambios:** el dominio solo expone `year`, así que ninguna pantalla puede imprimir un 1 de enero sin verificar.

### Comprobado
- `db-check` **84 de 84** (migraciones y seed sobre PGlite), con tres comprobaciones nuevas: fecha sin precisión rechazada, precisión de año con día concreto rechazada, año legítimo aceptado.
- `catalog-import` **32 de 32**, con tres pruebas nuevas del SQL del año.
- App **160 de 160**. Tipos y lint limpios en los dos paquetes tocados y en la app.
- `db push --remote --dry-run`: aplicaría **solo** la migración nueva.
- Lectura previa de `tintomo-dev`: **9 ediciones, 0 con fecha.** La migración no puede alterar ningún dato existente.

### Aplicado en `tintomo-dev`
- `db push --remote`: **12 migraciones** en el historial.
- `anadir-anio-primera-importacion.sql`: **9 de 9 ediciones con precisión `year`**; antes había 0 fechas, así que la migración no pudo alterar ningún dato.
- **Segunda pasada: 0 filas cambiadas.** Idempotente en la nube.
- Las dos restricciones existen, leídas de `pg_constraint`.
- **API pública 10 de 10**, con la clave publicable y sin sesión.
- La consulta exacta de la app devuelve año y precisión en las nueve.
- **En pantalla, en Android:** «Astiberri Ediciones · 2007» en el ejemplar y «Panini Manga · 2017» al elegir edición. Capturas 04 y 05.
- Recuentos de la cuenta iguales antes y después: 1 ejemplar, 1 deseado, 1 lectura.

### Cuidado
- El año se decidió **sin columna propia**: lo que producto aprobó como «añadir el año» se resolvió con precisión de fecha, que no duplica el dato. Si prefiere una columna `release_year`, se revierte con otra migración.
- **`field_provenance.retrieved_at` guarda la fecha en que se genera el SQL**, no la fecha en que se comprobó la fuente, que está en la evidencia de cada ficha. Las filas ya escritas conservan 2026-11-14. Sin arreglar: cambia la semántica de un dato ya escrito.
- **La nota del ejemplar de Arrugas dice «Comprado en la librarian de»**, un resto de la prueba de escritura en el emulador. Es dato de producto; no se toca.
- Los ficheros del catálogo completo (`importar.sql`, `deshacer.sql`, `plan.json`) estaban generados el 13 de noviembre, antes de Saga y de separar serie y tomo. Regenerados. **No estaban aplicados en ninguna base.**

### Siguiente decisión
- Etapa B: ampliar el catálogo a 30-50 obras.

## Sesión 2026-11-24 — DEMO-01 · Fase 0 y Etapa A

Nueva fase aprobada: conseguir una demo completa y creíble para portfolio. Rama **`demo-01`**, abierta desde `data-02b1-auth-lecturas`. **Sin fusionar y sin push.**

### Hecho
- **`docs/DEMO_01_PLAN.md`:** auditoría y plan en ocho etapas, con riesgos y criterios de aceptación.
- **Etapa A, Biblioteca completa:** Mi colección y Deseados dejan de ser demostración.
  - `createSupabaseCollection`: ejemplares y deseos, con sus escrituras.
  - `editionsOfWork` y `editionsByIds` en el repositorio de catálogo.
  - `MyCollectionProvider`, hermano de `MyReadingsProvider`.
  - `AccountCollection` y `AccountWishlist`.
  - Cuatro pantallas: añadir y editar ejemplar, añadir y quitar deseado.

### Comprobado
- Jest **160 de 160**, con 14 pruebas nuevas. Tipos y lint limpios. Los otros tres paquetes sin fallos.
- **Recorrido en Android contra `tintomo-dev`**, con verificación en la base de cada paso.
- **Los tres conjuntos son independientes:** Berserk leída sin tener, Arrugas tenida sin leer, Batman deseado sin ninguna de las dos.

### Cuidado
- **El año de la edición ya está en `tintomo-dev`** y se ve en pantalla. Ver la sesión de la tarde.
- PostgREST exige nombrar las claves ajenas al encadenar `editions` con `publishers` y `publications` con `publication_contents`. Hay prueba que lo fija.
- La cuenta de producto tiene ahora un ejemplar de Arrugas y un deseado de Batman, creados en la prueba.

### Siguiente decisión
- Seguir con la etapa B: ampliar el catálogo a 30-50 obras.

## Sesión 2026-11-16 (noche) — Validación final de DATA-02B1

### Hecho
- **Investigada la pérdida de sesión.** No hubo borrado de datos, ni reinstalación, ni cambio de configuración ni de almacenamiento. La causa es el arranque del emulador: el AVD usa **arranque rápido** (`fastboot.forceFastBoot=yes`) y se lanzó con **`-no-snapshot-save`**, que descarta el estado al salir; además el emulador se cerró solo. Ya se arranca sin esa opción.
- **El aviso al quitar una lectura dice ahora** que se borran **todas las lecturas de esa obra, relecturas incluidas**, y que **no se puede deshacer**.
- **`docs/DATA_02B1_TALKBACK.md`:** guion de la prueba manual, pantalla por pantalla, con cómo encender TalkBack en el emulador y qué escuchar. TalkBack está instalado en la imagen.

### Comprobado
- Configuración de Auth revisada: `persistSession: true`, almacenamiento `localStorage` de expo-sqlite, clave fija `tintomo-auth`, renovación automática pausada en segundo plano. Sin cambios.
- Jest 146 de 146, tipos y lint limpios tras el cambio de texto.

### Persistencia, comprobada tras entrar producto
- **A, cerrar la aplicación** (`force-stop`, proceso 11506 desaparecido) y reabrir: **sesión y lectura intactas**.
- **B, reiniciar el dispositivo** (`adb reboot`, sin `wipe-data`; tiempo encendido de 2 h 26 min a 0): **sesión y lecturas intactas**.
- En la nube no cambió nada: Berserk `reading` 3 de 42 y Maus `pending`, las dos privadas.
- **No hay fallo de persistencia.** Lo del día anterior fue `-no-snapshot-save` con arranque rápido activado.

### Pendiente, necesita a producto
- **Maus quitado por producto** desde el emulador, con su sesión. Comprobado: una lectura en la cuenta, Berserk intacto, Maus sigue en el catálogo y el resto de tablas sin cambios.
- Ya no queda nada reservado a producto salvo escuchar TalkBack.
- Escuchar TalkBack con el guion de `docs/DATA_02B1_TALKBACK.md`.

## Sesión 2026-11-16 (tarde) — Cierre de calidad de DATA-02B1

### Hecho
- **Añadir con confirmación expresa.** Tocar una obra ya no guarda: abre una pantalla con el título, la autoría y lo que se guardará, con «Añadir a Mis lecturas» y «Cancelar». El botón se bloquea mientras el servidor responde.
- **Quitar una lectura**, con confirmación aparte. `removeReadingLogs` borra solo las de esa obra y esa cuenta, con la sesión del usuario. **Sin migración ni cambios de permisos:** `delete_own` y el privilegio `delete` ya estaban desde DATA-01.
- **Zona táctil real de 48 dp** en los dos componentes de filtros, con la píldora de 40 dp dentro. Se quitó el `hitSlop`, que no servía.
- **`expo` 58.0.25 y `expo-sqlite` 58.0.17.** Nada más.

### Comprobado
- **El margen táctil no funcionaba**, y se demostró en el emulador: un toque 3 dp por encima del borde **no activaba** el filtro. Dentro de una tira que se desplaza, Android no entrega los toques de fuera del padre. Tras la corrección, la banda transparente sí responde.
- Recorrido en Android: elegir no guarda, cancelar no toca nada, confirmar guarda, quitar pide confirmación, «No, dejarla» no borra y «Sí, quitarla» borra solo esa lectura. Todo contrastado en la base.
- Accesibilidad **90 de 90** en seis tamaños, con la pantalla de confirmación incluida. Jest **146 de 146**. Expo Doctor **20 de 20**. Tipos y lint limpios.

### Cuidado
- **Tras actualizar dependencias, la app falló con «Cannot find native module 'ExpoSQLite'». Era la caché de Metro**, no la actualización: con `npx expo start -c` volvió a funcionar.
- **El emulador se cerró solo** durante las pruebas de tamaños y, al rearrancarlo, se perdió la sesión guardada en el dispositivo. Los datos de la nube no se tocaron, pero **hay que volver a entrar** para seguir probando en Android.
- **Maus sigue en la cuenta**, como pidió producto. El borrado se probó con Arrugas.
- **TalkBack sigue sin escucharse a mano.**

### Siguiente decisión
- Escuchar TalkBack en las dos pantallas nuevas.
- Repetir en la nube los recorridos que solo se probaron en local.
- Si se sube la rama a GitHub.

## Sesión 2026-11-16 — DATA-02B1 superado contra `tintomo-dev`

### Hecho
- **Los scripts `app-env` también en `mobile/package.json`**, delegando en `tools/db-check`: antes solo existían allí y desde `mobile` daban «Missing script».
- **Biblioteca ya no muestra la etiqueta general de demostración** cuando Supabase está configurado. Mi colección y Deseados conservan su aviso propio.
- **Recorrido completo contra la nube**, con la cuenta real de producto, que se registró y confirmó él mismo desde el emulador.
- **`check-catalog`** ya nombra las claves ajenas en las consultas encadenadas.

### Comprobado
- **El recorrido de los diez pasos:** registro, confirmación, sesión, catálogo real, Berserk añadido, «Leyendo» con tomo 3 de 42, cierre con `force-stop`, reapertura con sesión y lectura intactas, fila verificada en la base, y aislamiento entre cuentas.
- **Aislamiento: 62 de 62** con `api-check:remote`, que crea dos cuentas de prueba y las borra. Al terminar quedó una sola cuenta: la de producto.
- **Catálogo por API pública: 10 de 10.** **Accesibilidad: 72 de 72** en seis tamaños.
- App 143 de 143, `db-check` 83 de 83, `catalog-import` 29 de 29, `catalog-audit` 53 de 53; tipos y lint limpios.

### Cuidado
- **Hay una lectura de Maus** en la cuenta de producto que creé sin querer al tomar una captura: la pantalla de añadir guarda al primer toque. No la he borrado porque es suya y la app no permite borrar lecturas.
- **Expo Doctor sigue en 19 de 20:** `expo` 58.0.25 y `expo-sqlite` 58.0.17 están publicados. No es una regresión.
- El verificador de accesibilidad mide **altura**, no ancho: los filtros van en una tira horizontal. Y los chips son de 40 dp con 4 dp de margen táctil, 48 reales, que `uiautomator` no ve.

### Siguiente decisión
- Si se repiten en la nube los recorridos que solo se probaron en local.
- Si se borra la lectura de Maus.
- Si se aplican los dos parches del SDK 58.

## Sesión 2026-11-14 (tarde) — Primera importación real en `tintomo-dev`

Autorizada por producto. **Primera escritura de catálogo en la nube.**

### Hecho
- **Tarifas de DILVE corregidas.** La cifra existe: `web.dilve.es/tarifas/` publica **3.600 € al año por explotación comercial de datos**, 400 € para otros con ánimo de lucro y «consultar» para desarrolladores. La revisión anterior no miró esa página. **No se sabe cuál nos corresponde.**
- **Nueve obras importadas en `tintomo-dev`**, en una transacción, con su serie, publicación, edición e ISBN.
- **`tools/db-check/src/api/check-catalog.ts`:** verificador del catálogo por la API pública, con la clave publicable y sin sesión. `npm run catalog-check` y `catalog-check:remote`.
- **Direcciones de retorno identificadas**, exactas y sin comodines.

### Comprobado
- **Antes:** Git limpio, destino `tintomo-dev`, 11 migraciones iguales, catálogo vacío, lote de nueve, 196 UUID v5 únicos, sin sinopsis ni cubiertas, sin tablas de personas.
- **Después:** 9 obras, 9 series, 9 publicaciones, 9 ediciones, 9 ISBN, 13 personas, 86 procedencias. **0 perfiles, 0 lecturas, 0 cuentas.**
- **Idempotencia en la nube:** el SQL se ejecutó dos veces y los recuentos no cambiaron.
- **API pública: 10 OK, 0 fallos.** Las nueve se ven sin sesión; un anónimo no puede crear, cambiar ni borrar (401, 42501); no se ve ningún perfil ni lectura.
- Importador 29 de 29, `db-check` 83 de 83, app 143 de 143, tipos y lint limpios.

### Cuidado
- **El recorrido en Android no se ha hecho**, así que **DATA-02B1 no está superado**. Faltan dos acciones de producto: las direcciones de retorno en Auth y la clave publicable en `mobile/.env.local.tintomo-dev`.
- **Expo Doctor ha bajado a 19 de 20:** `expo` 58.0.25 y `expo-sqlite` 58.0.17, publicados después de nuestros parches. No es una regresión.
- **PostgREST exige nombrar la clave ajena** al encadenar `editions` con `publishers` (editorial y sello) y `publications` con `publication_contents`. La app no se ve afectada hoy, pero cualquier pantalla futura de edición sí.
- El script de retirada **no se ha ejecutado**.

### Siguiente decisión
- Producto añade las dos direcciones de retorno y la clave publicable; después, el recorrido en Android y las pruebas de privacidad entre cuentas.

## Sesión 2026-11-14 — CAT-02B: nueve obras listas para `tintomo-dev`

Ajustes pedidos por producto antes de importar. Sin escribir nada en Supabase Cloud.

### Hecho
- **Subconjuntos en el importador:** `--subconjunto primera-importacion` genera el SQL de nueve obras con los mismos identificadores, así que no choca con el conjunto completo.
- **Saga añadida y verificada entera:** original de Image Comics del 14-III-2012; edición española «Saga nº 01» de **Planeta DeAgostini**, 2012, ISBN 9788468478876, que recopila #1-6. El año de la obra sale de la ficha del editor, no de Wikidata.
- **Serie y tomo separados.** Antes la serie heredaba el título del tomo. Ahora `series.title` y `publications.title` son distintos: «Marvel Essentials» / «Marvel Essentials 34…», «Berserk Maximum» / «Berserk Maximum 1».
- **Batman de Snyder y Capullo:** confirmado que es el **volumen 1 de una colección abierta**, no un tomo suelto ni la colección entera. Contenido y páginas sin acuerdo entre la BNE y Tebeosfera: anotado como `pendiente`, y no se importa ninguno de los dos datos.
- **Increíbles Spiderman y Lobezno:** confirmado como tomo 34 de «Marvel Essentials», con *Astonishing Spider-Man & Wolverine* #1-6. El prefijo 979-13 es correcto.
- **ISBN-10 e Invencible:** el ISBN-10 se guarda como tal y nunca se convierte. El del tomo 6 de Invencible está **publicado** en el registro del Ministerio junto a su ISBN-13, que coincide con el cálculo, así que se guardan los dos.
- **Selector de entorno** (`tools/db-check`): `npm run app-env` y `app-env:usar local|dev`. Un solo `.env.local` cargable y dos plantillas que Expo no lee. Rechaza claves secretas y cualquier proyecto que no sea `tintomo-dev`, y no imprime ninguna clave.
- **CAT-02A:** tabla completa de tarifas de DILVE, la discrepancia de los 3.600 € declarada sin resolver, y la separación entre hechos, datos con licencia y material protegido.

### Comprobado
- Importador **29 de 29**; `db-check` **83 de 83**; app **143 de 143**; tipos y lint sin errores.
- Importación de las nueve en local, segunda pasada con **0 filas nuevas**.
- **Datos de personas intactos** y el SQL no nombra sus tablas.
- Deshacer con una lectura: conserva y retira esa obra, borra las ocho restantes, lecturas intactas. Deshacer completo: la base vuelve a su estado inicial.

### Cuidado
- **La cifra de 3.600 € de DILVE no aparece en su web**, revisada dos veces página por página. Hace falta la URL o el correo donde producto la vio.
- Las condiciones reales de DILVE no son públicas: **no se puede suponer que los 400 € habiliten el modelo de negocio**.
- `mobile/.env.local.tintomo-dev` existe pero está **vacío**: lo rellena producto.

### Siguiente decisión
- Autorizar la primera importación de las nueve obras a `tintomo-dev`.
- Añadir las dos direcciones de retorno en Auth.
- Poner la URL y la clave publicable de `tintomo-dev`.

## Sesión 2026-11-13 — CAT-02A y CAT-02B (catálogo real)

Cambio de orden del plan aprobado por producto: el catálogo visible será real. Trabajo en la rama `data-02b1-auth-lecturas`, sin tocar lo ya hecho de autenticación y lecturas.

### Hecho
- **`docs/CAT_02A_FUENTES.md`:** condiciones de uso de DILVE, BNE, Agencia del ISBN, Tebeosfera, editoriales, Wikidata, GCD, Metron, Open Library, Comic Vine y Google Books, consultadas el 2026-11-13, con correcciones a CAT-01.
- **`docs/CAT_02B_PRIMER_CATALOGO.md`:** 29 obras reales con edición española verificada, criterios, calidad, cubiertas, diseño del importador y plan de importación.
- **`tools/catalog-import/`:** importador nuevo, Node 22 y TypeScript estricto. Valida, compone y genera `importar.sql` y `deshacer.sql`. **No escribe en ninguna base.**
  - `data/seleccion.json`: decisiones editoriales de las 29 obras.
  - La edición española sale de la muestra verificada de CAT-01; el año y el identificador, de Wikidata.
  - `src/comprobar.sql`: ocho comprobaciones posteriores a la importación.

### Comprobado en Supabase local
- `npm test` del importador: **27 de 27**; `typecheck` sin errores.
- Importación en una transacción: 29 obras, 41 personas, 12 editoriales, 29 ediciones.
- **Idempotencia:** la segunda pasada insertó 0 filas.
- Sin ISBN repetidos, sin personas ni editoriales duplicadas, sin obras sin procedencia.
- **Deshacer con una lectura de por medio:** conservó esa obra y la retiró; borró las otras 28; las lecturas quedaron intactas.
- **Deshacer completo:** la base volvió exactamente a su estado inicial.

### Cuidado
- **En `tintomo-dev` no se ha escrito nada.** La primera importación necesita tu autorización.
- El catálogo ficticio de `supabase/dev-data/` queda **solo para local**. El importador se niega a actuar si esas dos obras están publicadas en el destino.
- Invencible (Aleta, 2007) tiene ISBN-10 y se importa **sin ISBN**: no se convierte.
- Marjane Satrapi se importa **sin país**: «IR» no está en `public.countries`.
- Wikidata limitó las peticiones (429) en la primera pasada. El verificador agrupa hasta 50 elementos por llamada, espera 2,5 s y respeta `Retry-After`.
- El User-Agent dice «contacto pendiente de definir» y **no lleva ningún dato personal**.

### Siguiente decisión
- Autorizar la primera importación a `tintomo-dev`: ocho obras propuestas, o las que elijas.
- ¿Entra Saga, que solo tiene una página de procedencia?
- Ampliar `public.countries` (migración nueva).
- Las de `CAT_02A_FUENTES.md`: DILVE, revisión legal y cubiertas.

## Sesión 2026-11-13 — Copia de seguridad en GitHub

Primera subida del proyecto al repositorio **privado** `Alnicolasb03/TINTOMO`. Sin cambios de código.

### Hecho
- **Remoto `origin`** por HTTPS: `https://github.com/Alnicolasb03/TINTOMO.git`. Es el único remoto.
- **Autenticación:** Git Credential Manager 2.5.0 por navegador, configurado solo en este repositorio (`.git/config`): `credential.helper=manager` y `credential.https://github.com.gitHubAuthModes=browser`. Las credenciales quedan en el almacén de Windows, nunca en el repositorio.
- **Subidas:** `main` (`c63e273`, 16 commits) y `data-02b1-auth-lecturas` (`d6d1aea`, 17 commits), ambas con rama remota asociada. Sin `--force` y sin reescribir el historial.
- **No subidas:** `data-02a-supabase`, `data-01r-design-03a`, `product-03-data-01`, `ui-02b1-fundamentos`, `ui-02b2-navegacion` y `ui-02b3-biblioteca`. Son puntos anteriores de `main` y su contenido ya está en el remoto.
- **Sin fusionar:** DATA-02B1 sigue pendiente de validación contra `tintomo-dev`.

### Comprobado
- **Auditoría de secretos** sobre los 17 commits y los archivos actuales: ninguna clave de Supabase, token, contraseña ni cabecera de autorización. La única cadena parecida es `sb_publishable_inventada`, deliberada en el verificador de API.
- **Valores reales de los tres `.env` locales** (incluidas las claves secretas local y de `tintomo-dev`): no aparecen en ningún blob ni mensaje de commit. Comprobado sin imprimirlos.
- **No están en el remoto:** `mobile/.env.local`, `tools/db-check/.env.local`, `tools/db-check/.env.remote`, `docs/referencias/tintomo_referencia_visual.png`, `node_modules/`, `.expo/`, `supabase/.temp/` ni `supabase/.branches/`. Solo viajan los tres `.env.example` vacíos.
- **Privacidad:** sin sesión, la API de GitHub responde 404 para el repositorio y el usuario figura con 0 repositorios públicos, antes y después de la subida.
- **Integridad:** `git ls-remote --heads origin` devuelve exactamente los dos SHA locales; 0 commits pendientes en ambas ramas.

### Cuidado
- El correo personal de la cuenta de Git figura como autor de los 17 commits y es visible para quien tenga acceso al repositorio. (La dirección ya no se escribe aquí; sigue estando en los metadatos de cada commit.)
- Lo que se sube incluye 181 capturas de la app (datos ficticios, cuentas `@demo.invalid`) y los 6 bocetos de cubierta generados con IA, cuyos derechos siguen sin documentar: valen para la demo, no para distribución.
- Un `git push` nuevo puede volver a abrir el navegador si caduca la credencial.

### Siguiente decisión
- Las mismas de DATA-02B1, abajo. La subida no las cambia.

## Sesión 2026-11-12 — DATA-02B1 (autenticación y primera lectura persistente)

`data-02a-supabase` fusionada en `main` por fast-forward (`c63e273`). Trabajo en la rama `data-02b1-auth-lecturas`.

### Hecho
- **Expo SDK 58:** parches con `npx expo install --fix`, de 19 a 20 en expo-doctor. Se añadieron `@supabase/supabase-js`, `react-native-url-polyfill` y `expo-sqlite`.
- **Cliente y sesión:** `mobile/src/data/supabase/` y `mobile/src/state/auth.tsx`.
- **Lecturas:** `mobile/src/data/repositories/supabase.ts` y `mobile/src/state/my-readings.tsx`.
- **Pantallas:** `cuenta/`, `auth/callback`, `lecturas/anadir` y `lecturas/[workId]`; en Biblioteca, `components/library/account-readings.tsx`.
- **Componentes:** `n-forms.tsx` (campo, botón y aviso). `NScreen` admite `demo={false}` y `back`.
- **Supabase local** (`supabase/config.toml`): confirmación de correo activa y retornos `exp://127.0.0.1:8082/**` y `comicapp://**`.
- **Catálogo de prueba para `tintomo-dev`:** `supabase/dev-data/`, sin aplicar en remoto.
- **Documentación:** `DATA_02B1_AUTENTICACION.md`, `DATA_02B1_LECTURAS.md` y `DATA_02B1_PRUEBAS.md`.

### Comprobado
- **`mobile/`:**
  - tsc y lint sin errores;
  - Jest 143 de 143;
  - expo-doctor 20 de 20;
  - exportación Android sin claves secretas en el paquete.
- **Emulador contra Supabase local:** todos los recorridos de `DATA_02B1_PRUEBAS.md`, en 6 tamaños, más la regresión de navegación y la demo.

### Cuidado
- `mobile/.env.local` apunta a Supabase local; Git lo ignora. Para usar la demo sin Supabase: `EXPO_NO_DOTENV=1 npx expo start`.
- La sesión se guarda con la clave `tintomo-auth`. Un cambio de clave obliga a volver a entrar.
- En la base local hay cuentas de prueba (`ana.b1`, `ana.b2` sin confirmar, `ana.b3` y `bea.b1`, todas `@demo.invalid`). La contraseña de `ana.b3` es la del recorrido de recuperación; no tiene valor fuera de local.
- Los retornos en Expo Go dependen de `Constants.expoGoConfig`. En una compilación propia hay que comprobar `comicapp://auth/callback`.

### Siguiente decisión
- Autorizar el catálogo de prueba en `tintomo-dev` (`supabase/dev-data/tintomo-dev-catalogo.sql`).
- Autorizar las direcciones de retorno de Auth en `tintomo-dev`.
- Producto escribe la URL y la clave **publicable** de `tintomo-dev` en `mobile/.env.local`, o en un `.env.development.local` aparte.
- Perfil público en DATA-02B2.

## Sesión 2026-11-12 — Cierre de DATA-02A

### Hecho
- **Claves de `.env.remote`:** las puso producto. Están presentes y no aparecen en Git, en el historial ni en las salidas de la sesión.
- **Migración 1100:** aplicada en `tintomo-dev` con `--yes` solo para ese `db push`.
  - Antes se comprobó: el destino; las 10 migraciones previas en el historial; que la vista previa solo mostraba la 1100; la revisión de escalada (`DATA_02A_SUPABASE.md` §3.8); y que el estado remoto coincidía con la foto anterior.
- **Prueba nueva `05_privacidad_personal.test.sql`:** lecturas, colección, deseos, favoritos y bloqueo, con datos propios dentro de la transacción.

### Comprobado en `tintomo-dev`
- Historial con 11 migraciones.
- pgTAP 56 de 56 (`01`, `03`, `04` y `05`), con el estado idéntico antes y después.
- Security Advisor: 0 avisos de seguridad.
- `api-check:remote`: 47 OK, 0 fallos, 1 omitida (sin catálogo). Las claves inválidas reciben 401.
- 0 usuarios y 0 datos restantes.

### Comprobado en el resto del proyecto
- **Local:** pgTAP 72 de 72.
- **PGlite:** 75 de 75 (PostgreSQL 18.6) y 69 de 69 (17.5).
- **`mobile/`:** tsc, lint y jest 108 de 108. **expo-doctor da 19 de 20** por parches nuevos de Expo; la app no ha cambiado.
- **`catalog-audit`:** 53 de 53.

### Siguiente decisión
- DATA-02B, cuando se autorice.
- Actualizar los parches de Expo.
- Índices de §5.
- Gancho `pre-commit` opcional.

## Sesión 2026-11-12 — DATA-02A en `tintomo-dev`

Proyecto `tintomo-dev` (`mvaqaojtqvacdaxcahys`, eu-central-1), creado por producto. Rama `data-02a-supabase`.

### Hecho
- `supabase login`, hecho por producto, y `supabase link`. Ninguna contraseña queda guardada.
- **Migraciones 0100 a 1000 en remoto**, con autorización expresa: `db push --remote --yes`, sin seed ni roles.
- **pgTAP remoto** (`test db --remote --yes`) con `01` y `03`: 20 de 20, y el estado remoto queda idéntico antes y después.
  - Para que funcionara, cada prueba empieza con `set local role postgres; set local search_path = public, extensions;`. La CLI entra como `cli_login_postgres`, sin `USAGE` en `extensions`.
- **Security Advisor remoto:** 2 avisos de seguridad sobre `follow_counts` que el local no daba.
- **Migración `20261112001100_data02a_follow_counts.sql`**, solo en local: `follow_counts` con el rol mínimo `tintomo_follow_counter`.
  - Pruebas: `04_follow_counts.test.sql` y 8 invariantes nuevas en `03`.
- **Verificador:** filtro de claves y tokens en toda su salida, casos positivos de recuentos y `npm run api-check:remote`, que lee `.env.remote`.

### Comprobado
- Supabase local con 11 migraciones: pgTAP 56 de 56, advisor sin avisos y API con 62 OK, 0 fallos y 1 omitida.
- PGlite: 74 de 74 (PostgreSQL 18.6) y 69 de 69 (17.5).

### Pendiente
- Claves en `tools/db-check/.env.remote`, que escribe producto; después, `npm run api-check:remote`.
- Autorización para aplicar la 1100 en remoto.
- **Cómo aplicar la 1100 en remoto:** `db push --remote` aplicará solo la 1100, porque las demás ya figuran en el historial. Después, `test db --remote` con `01`, `03` y `04`, y el advisor.

### Cuidado
- No se ha instalado ningún gancho `pre-commit`: requiere autorización de producto.
- En PGlite, la comprobación de que `postgres` no hereda el rol mínimo se omite, porque allí `postgres` es superusuario.
- Docker Desktop se arrancó desde `%LOCALAPPDATA%\Programs\DockerDesktop`. El stack local sigue en marcha.

## Sesión 2026-11-10 — DATA-02A en Supabase local

Docker Desktop 29.9.3 con WSL 2, instalado por producto. Misma rama `data-02a-supabase`.

### Hecho
- `supabase start` con la CLI del proyecto. Contenedores `supabase_*_tintomo`; antes no había nada más en Docker.
- **Defecto encontrado:** `reading_events` y `review_revisions` heredaban todos los privilegios por defecto de Supabase para `anon` y `authenticated`.
  - Corregido con `20261110001000_data02a_privileges.sql`.
  - Prueba nueva `supabase/tests/database/03_privilegios.test.sql`, con invariantes de privilegios. Falló antes de la corrección y pasa después.
  - PGlite tenía el mismo defecto: era un hueco de pruebas, no del entorno.
- **`check-api.ts`:** la prueba de clave de API inventada se omite en local, porque Kong no valida `apikey`. A cambio se comprueba que esa vía no da más que lo anónimo; en remoto sigue exigiendo 401.
- **`integrity.test.ts`:** espera 10 migraciones.

### Comprobado
- **Supabase local:**
  - `db reset` desde cero con 10 migraciones y seed;
  - `test db`: 36 de 36;
  - `db advisors --type security`: 0 avisos;
  - `api-check`: 58 OK, 0 fallos, 1 omitida.
- **PGlite:** 73 de 73 en PostgreSQL 18.6; 69 de 69 en 17.5.
- **`mobile`:** tsc, lint, jest 108 de 108 y expo-doctor 20 de 20.
- **`catalog-audit`:** tsc, 53 de 53 y validación sin incidencias.

### Cuidado
- `tools/db-check/.env.local` contiene las claves **locales**, generadas a partir de `supabase status`. Git lo ignora; no lo copies a `mobile/`.
- `supabase_vector` se reinicia en bucle porque en Windows no alcanza el socket de Docker. Es inofensivo.
- El stack sigue arrancado. Para pararlo: `npx supabase stop --workdir ../..` desde `tools/db-check`.
- Toda tabla nueva de `public` creada antes de cerrar los privilegios por defecto los hereda. Revoca y concede explícitamente en su misma migración; `03_privilegios` lo vigila.

### Siguiente decisión
- Crear `tintomo-dev` y aprobar su migración.
- Decidir los índices de claves ajenas de usuario (`DATA_02A_SUPABASE.md` §5).
- DATA-02B sigue sin autorizar.

## Sesión 2026-11-10 — DATA-02A (preparación)

`data-01r-design-03a` fusionada en `main` por fast-forward (`15c9054`). Trabajo en la rama `data-02a-supabase`.

### Hecho
- **Supabase CLI 3.1.0** como dependencia exacta de `tools/db-check`. Se usa con `npx supabase … --workdir ../..`.
- **`supabase init`**, probado antes en una copia. Genera `supabase/config.toml`, con `project_id = "tintomo"` y PostgreSQL 17, y `supabase/.gitignore`.
- **Verificador de API** `tools/db-check/src/api/check-api.ts`:
  - se lanza con `npm run api-check` y lee `.env.local`; plantilla en `.env.example`;
  - por defecto solo admite un stack local.
- **Documentación:** `DATA_02A_SUPABASE.md`, `DATA_02A_PRUEBAS_SEGURIDAD.md` y `DATA_02A_GUIA_USUARIO.md`.

### Comprobado
- `tools/db-check`, con 72 de 72 en PostgreSQL 18.6 (PGlite 0.5.15).
- Copia temporal con PGlite 0.3.15 y PostgreSQL 17.5: migraciones, seed y 69 de 69 pruebas, sin pgTAP. La copia está en el scratchpad, no en el repositorio.
- `npx supabase start` falla porque no hay Docker ni Podman.
- `api-check`: el tipado es correcto y el freno rechaza un destino remoto sin autorizar. **No se ha ejecutado contra Supabase.**

### Cuidado
- Al ejecutar el verificador por primera vez, sus expectativas pueden fallar por diferencias reales de Supabase, como estados HTTP o mensajes. Investiga cada fallo antes de tocar la expectativa.
- No pongas `--remote` en `db reset`, ni `--include-seed` en `db push`.

### Siguiente decisión
- Autorizar la instalación de WSL y Docker Desktop para el stack local.
- Crear `tintomo-dev` según la guía.
- DATA-02B sigue sin autorizar.

## Sesión 2026-11-10 — DESIGN-03A

Misma rama `data-01r-design-03a`, en un commit aparte de DATA-01R. Sin fusionar en `main` ni subir.

### Hecho
- Sistema B «Biblioteca nocturna» en `mobile/src/theme/nocturne.ts`. Componentes en `mobile/src/components/nocturne/`.
- Inicio y Biblioteca rediseñadas con la misma lógica y los mismos nombres accesibles.
- La barra inferior toma la paleta B solo cuando la pestaña activa es del piloto (`tabBarPalette`).
- Textos de Inicio: «Continúa leyendo», «Novedades» y «Descubre».
- Informe en `docs/DESIGN_03_PILOTO.md`; capturas y registro en `docs/capturas/design-03a/`.

### Comprobado
- `mobile/`:
  - typecheck y lint sin errores;
  - jest 108 de 108;
  - expo-doctor 20 de 20;
  - `expo export --platform android` generado.
- Emulador Pixel_7 con Expo Go, en diez combinaciones (ancho, texto e imágenes): 285 comprobaciones, 0 fallos.

### Cuidado
- Las pantallas sin migrar no deben importar `nocturne` hasta que se autorice extender el diseño; una prueba lo vigila. Al migrarlas, quítalas de esa lista.
- Las filas cortas de filtros usan `NChips layout="wrap"`; con `scroll` un chip quedaba fuera de pantalla a 360 dp y 200 %.
- Guiones de emulador en el scratchpad de la sesión, no en el repo: `final03.sh`, `lib.cjs`, `nav.cjs` y `compare03.ps1`.

### Siguiente decisión
- Producto valora el piloto y decide si se extiende a Explorar, Social, Perfil y fichas (DESIGN-03B).
- DATA-02 sigue sin autorizar.

## Sesión 2026-11-10 — DATA-01R

`product-03-data-01` fusionada en `main` por fast-forward (`8c967c1`). Trabajo en la rama `data-01r-design-03a`.

### Hecho
- Migración correctiva `20261110000900_data01r_revision.sql`: demografías flexibles, diario de lectura, historial de reseñas, favoritos atómicos, perfiles privados, fechas de novedades y privilegios por defecto cerrados.
- `seed.sql` con salvaguarda.
- Pruebas pgTAP en `supabase/tests/database/`.
- `tools/db-check` ejecuta pgTAP con `@electric-sql/pglite-pgtap` y añade `revision.test.ts`.
- Informe en `docs/DATA_01R_REVISION.md`.

### Comprobado
- `tools/db-check`: 72 de 72 (integridad 31, permisos 21, revisión 17, pgTAP 3). Los archivos pgTAP `01_esquema` (12 aserciones) y `02_rls` (16) se ejecutan en PGlite, no en Supabase.
- El disparador de propietario y RLS tienen pruebas independientes en `reading_events` y `copy_notes` (commit `af8af9b`). En las tablas de catálogo no hay doble barrera que separar. Detalle y permisos pendientes de verificar en Supabase en `docs/DATA_01R_REVISION.md`, apartados 5 y 5 bis.
- Nada en Supabase real.

### Cuidado
- `set role` se valida contra el usuario de la sesión: no sirve para probar escaladas.
- Los disparadores de integridad corren con los permisos de quien escribe, y RLS puede hacerles ver menos filas.
- Desde 0900, toda tabla o función nueva de `public` nace sin permisos para la app: concédelos en su migración.
- En Node, al sustituir texto con `$` en `String.replace`, la secuencia `$&` o `$$` se interpreta como patrón especial: usa una función de reemplazo. Este mismo apartado se corrompió así y se reparó el 2026-11-10.

## Sesión 2026-11-09 — PRODUCT-03 y DATA-01

UI-02B3 fusionado en `main` por fast-forward (`3f9f53c`). Trabajo en la rama `product-03-data-01`, sin fusionar.

### Hecho

- **Taxonomías como datos**:
  - Cinco esquemas: tradición, demografía, género, temática y formato.
  - Secciones Cómics y Manga, más manhwa y manhua aparte y ocultos.
  - Accesos Marvel, DC e Image como editoriales.
  - Detalle en `docs/PRODUCT_03_TAXONOMIAS.md`.
- **Esquema PostgreSQL para Supabase**: ocho migraciones en `supabase/migrations/` y datos ficticios en `supabase/seed.sql`. Detalle en `docs/DATA_01_MODELO_RELACIONAL.md`.
- **Seguridad**: privilegios explícitos y RLS en todas las tablas. Detalle en `docs/DATA_01_SEGURIDAD.md`.
- **Verificador local** `tools/db-check/` con PGlite (PostgreSQL 18.6 en WebAssembly) y una imitación de Supabase.
- **App**:
  - `Work.format` sustituido por `tradition` y `workFormats`; Explorar y los filtros de Biblioteca pasan a Cómics y Manga.
  - Capa de repositorios en `mobile/src/data/repositories/`, que aún no usa ninguna pantalla.
  - Plan en `docs/DATA_01_PLAN_INTEGRACION.md`.

### Comprobado

- `tools/db-check`: 52 de 52, de ellas 31 de integridad y 21 de permisos. Una prueba de mutación de la política de lecturas hizo fallar 2.
- App: TypeScript, lint, 103 de 103 pruebas y `expo-doctor` 20 de 20.
- `catalog-audit`: 53 de 53.
- Emulador a 360 dp: Biblioteca completa a 100 % y Explorar con Cómics y Manga a 100 y 200 %. A 200 % se recorrieron y capturaron las tres vistas de Biblioteca; el recorrido de filtros y fichas no llegó a ejecutarse porque el script de `adb` falló al localizar el selector (problema del script, pendiente de arreglar). Sin `FATAL` en logcat.

**No probado:** nada en Supabase real, ni local ni en proyecto, porque no hay Docker, WSL ni cuenta. Tampoco 411 dp ni 130 % tras el cambio de clasificación.

### Cuidado

- PGlite: cierra la base con `db.close()` o el proceso de Node no termina.
- En PGlite, `query()` admite una sola sentencia; para varias, `exec()`.
- En las pruebas, tras un error esperado dentro de una transacción hay que volver a un `savepoint`. El arnés lo hace.
- Las migraciones no se editan una vez aplicadas en un proyecto: los cambios van en una migración nueva.
- `seed.sql` crea usuarios ficticios en `auth.users`: nunca en un proyecto con personas reales.

### Siguiente paso

Producto debe crear el proyecto de desarrollo de Supabase (pasos en `DATA_01_PLAN_INTEGRACION.md`, apartado 4) y decidir el método de autenticación. Después, DATA-02, que no empieza sin autorización.

## Sesiones 2026-11-07 y 2026-11-08 — UI-02B3

**GATE UI-02B3: SUPERADO** en emulador con Expo Go. UI-02B2 fusionado en `main` por fast-forward (`17029f6`); trabajo en la rama `ui-02b3-biblioteca`, sin fusionar. Detalle en `docs/UI_02B3_BIBLIOTECA.md`.

### Hecho

- Biblioteca con tres vistas: Mis lecturas, Mi colección y Deseados. Estado elevado a la pantalla.
- Progreso por capítulos, además de tomos y páginas.
- Seis bocetos de cubierta de producto en `mobile/assets/demo-covers/` (originales sin tocar) y copias 2:3 optimizadas en `demo-covers/app/`. Manifiesto en `src/visual/demo-covers.ts`, con estado `prototype` y etapa `demo`.
- Umbral de texto ampliado con margen: a 130 % Android da 1,2999999 y no se activaba. Afectaba también a Inicio desde UI-02B1.

### Comprobado

TypeScript, lint, 92 de 92 pruebas, `expo-doctor` 20 de 20 y bundle Android. En emulador: Biblioteca en seis combinaciones con imágenes (15 de 15 cada una), regresión de navegación de UI-02B2 en las mismas seis, y Biblioteca sin imágenes y con imágenes rotas a 360 dp con 100 y 200 %. Sin `FATAL`.

No probado: TalkBack (sigue pendiente desde UI-02B2), móvil físico, iOS y compilación nativa.

### Cuidado

- La app conserva el estado entre pasadas: relánzala con `am force-stop` antes de cada recorrido.
- Tras cambiar el tamaño de texto, espera a que la app vuelva a primer plano antes de deslizar: si no, se abre la persiana.
- PowerShell 5.1 lee los `.ps1` sin BOM como ANSI y estropea las tildes: usa solo ASCII en scripts.
- `EXPO_PUBLIC_DEMO_ART=off` o `broken` necesita reiniciar Metro con `--clear`.
- La sesión del 2026-11-07 se cortó con el emulador encendido; se repitieron las pasadas sin imágenes y con fallo.
- Los bocetos llevan títulos generados con erratas («Köfu», «cartografia»). Arte final según `mobile/assets/DIRECCION_ARTISTICA.md`.

### Siguiente paso

Revisar Biblioteca con producto y decidir la fusión. TalkBack manual. UI-02B4 no empieza sin autorización.

## Sesión 2026-11-07 — UI-02B2

**GATE UI-02B2: SUPERADO** en emulador con Expo Go, salvo el recorrido de TalkBack, que no se pudo ejecutar. UI-02B1 fusionado en `main` por fast-forward (`ca1d3a1`); trabajo en la rama `ui-02b2-navegacion`, sin fusionar. Detalle en `docs/UI_02B2_NAVEGACION.md`.

### Hecho

- `Stack` raíz y grupo `(tabs)`. Las cinco pestañas movidas con `git mv`; ninguna URL cambia.
- Nuevos: `(tabs)/_layout.tsx`, `components/navigation/adaptive-tab-bar.tsx`, `tab-bar-layout.ts` y `tab-items.ts`.
- Modificados: `_layout.tsx`, `screen.tsx` (Volver sin historial y margen inferior fuera de pestañas), `tab-label.tsx` (sin tope), `i18n/es.ts` («Social»), y las pruebas de navegación y visuales.
- Capturas y resultados del recorrido en `docs/capturas/ui-02b2/`.

### Comprobado

TypeScript, lint, 79 de 79 pruebas, `expo-doctor` 20 de 20 y bundle Android. En emulador, a 360 y 411 dp con texto al 100 %, 130 % y 200 %, verificados con la métrica de React Native: cinco pestañas, obra, lista, perfil ajeno y edición con vuelta, estado y desplazamiento de Biblioteca e Inicio, geometría de la barra en cada pestaña y pulsación larga. Enlace directo a una obra y Atrás. Sin `FATAL` en logcat. Orden y nombres de la barra revisados en el árbol de accesibilidad.

No probado: recorrido con TalkBack, móvil físico, iOS, compilación nativa y barra oculta con teclado.

### Cuidado

- No arranques Metro con `CI=1`: desactiva la recarga y el emulador sigue con código viejo. Las primeras pasadas se repitieron por eso.
- TalkBack ignora toques y teclas inyectados con `adb`. Para probarlo hay que usar el emulador a mano.
- Al activar TalkBack, Android Accessibility Suite pide permiso de notificaciones. Se denegó para la prueba y luego se limpiaron las marcas: lo volverá a pedir.
- Espera a que cargue la app antes de lanzar gestos: un deslizamiento sobre el escritorio abre la persiana.
- Emulador restaurado (tamaño, densidad, texto 1,0, accesibilidad desactivada) y apagado. Metro detenido.

### Siguiente paso

Revisar la barra con producto y decidir la fusión. Probar TalkBack a mano. UI-02B3 no empieza sin autorización.

## Sesión 2026-11-06 — UI-02B1

**GATE UI-02B1: SUPERADO** en emulador con Expo Go. Rama `ui-02b1-fundamentos`, fusionada en `main` el 2026-11-07. Etiqueta `hito-ui-02a` antes de tocar código.

### Hecho

- Documentación UI-02A guardada en `6003c37`.
- `theme/tokens.ts` rehecho; `theme/fonts.ts` y `theme/layout.ts` nuevos. Todo el código migrado: no queda ningún token antiguo.
- Fuentes en `mobile/assets/fonts/`, con licencias y procedencia.
- Nuevos: `CoverArt`, `PressArea`, `Shelf`, `AppHeader`, `WorkTile`, `ProgressRow`, `EditorialFeature`, `visual/manifest.ts` y `visual/art.ts`.
- Modificados: `GeneratedCover`, `Avatar`, `Screen`, `Section`, primitivas e Inicio. Biblioteca, Comunidad, Perfil y secundarias solo heredan tokens y fuentes. Sin mover rutas.

### Comprobado

TypeScript, lint, `expo-doctor` 20 de 20, 71 de 71 pruebas y bundle Android.

React Native informó 360,0×730,7 y 411,4×838,5 dp, densidad 2,625, con texto a 1, 1,3 y 2. Capturas de Inicio en las seis combinaciones. A 360 dp (100 % y 200 %) y 411 dp (100 %): Sigues leyendo y Novedades abren la obra, la selección editorial abre la lista, y las otras cuatro pestañas cargan. Pulsables de la primera pantalla de Inicio, 49 dp o más de alto y 56 de ancho. Estado pulsado y caracteres vistos en pantalla; sin `FATAL` en logcat.

No probado: TalkBack, móvil físico, iOS, compilación nativa, error real de carga de fuentes, ni imágenes reales en `CoverArt` (solo pruebas automáticas con un recurso simulado).

### Cuidado

- Para repetir medidas: `EXPO_PUBLIC_DEBUG_METRICS=1 npx expo start`, y `wm size 945x2100` para 360 dp. Con Expo Go hay que relanzar para ver cambios de tamaño.
- `taskstop` puede dejar Metro vivo: comprueba el puerto. Si está ocupado, usa otro con `--port`.
- Textos largos en la terminal fallan: usar archivos.

### Siguiente paso

Revisar Inicio con producto. B2 (barra) no empieza sin autorización; incluye cambiar la etiqueta a Social.

## Sesión 2026-11-06 — UI-02A

Propuesta de sistema visual para aprobación. **No se han modificado componentes, pantallas, recursos ni dependencias.**

### Hecho

- `docs/UI_02_SISTEMA_VISUAL.md`: lectura de la referencia, tokens, tipografía y licencias, portadas, componentes, barra, texto ampliado y etapas.
- `docs/UI_02_PANTALLAS.md`: Inicio, Biblioteca, Perfil y adaptación de Comunidad.
- `docs/UI_02_RECURSOS_IA.md`: fichas de producción externa.

### Comprobado

- Licencias y subconjuntos de fuentes en los repositorios oficiales. Falta confirmar glifos con los archivos reales.
- Contraste de la paleta, calculado. Colores de la referencia, muestreados en la imagen.
- Sin emulador esta vez: las medidas de la barra son las de la auditoría.

### Cuidado

- La referencia contiene material comercial protegido: no incorporarla a la app ni usarla como entrada de generadores. Está sin seguimiento en Git.
- El sistema visual sustituye a la auditoría en fondo, escala y portada 2:3 (apartado 13).
- El reparto entre modos de la barra, los niveles de texto y la posición de la primera fila son cálculos o estimaciones.

### Siguiente paso

Producto debe resolver las decisiones del apartado 14 de `UI_02_SISTEMA_VISUAL.md`. No empezar UI-02B sin autorización.

## Sesión 2026-11-06 — Preparación de UI-02

Producto da UX-01 por completado como prototipo funcional. **UI-02 queda en preparación:** solo auditoría, sin cambios de diseño, código ni dependencias.

### Hecho

- `docs/UI_02_AUDITORIA_VISUAL.md`: inventario, limitaciones, barra adaptable, sistema visual propuesto y estructura para recursos de IA.
- Hojas de capturas en `docs/capturas/ui-02/`.

### Comprobado

Recorrido real en emulador Pixel_7, Android 16, con Expo Go, a 360 dp con texto al 100 %, 130 % y 200 %: Inicio, Explorar, Biblioteca, Obra, Comunidad y Perfil. Anchos de etiquetas medidos píxel a píxel en las capturas. No se probó TalkBack, teclado, móvil físico, iOS ni tabletas.

### Cuidado

- **`wm density` falsea las medidas:** al 100 %, el texto sale un 12,5 % más pequeño. Para emular 360 dp usar `wm size 945x2100` a densidad nativa. La revisión anterior de la barra usó el método malo; repetida con el bueno, no hay recorte.
- En un 360 dp real, las etiquetas llegan al 107 %, no al 115 % que dice `tab-label.tsx`. Causa probable, sin confirmar: `adjustsFontSizeToFit` también encoge por la altura de la barra.
- La barra de dos modos propuesta está calculada, no prototipada.
- Detener una tarea de `expo start` puede dejar Metro vivo en el puerto 8081: comprobar y cerrar el proceso.

### Siguiente paso

Aprobar con producto las decisiones del apartado 9 de la auditoría. No implementar nada antes.

## Sesión 2026-11-06 — UX-01

**GATE UX-01: SUPERADO como prototipo local.** Guardado en el commit `43a8564`.

### Hecho

- Primer hito guardado en `eab63ab`, con el índice ya revisado y la identidad configurada en `.git/config`.
- `mobile/src/domain/`: `catalog`, `library`, `social`, `visibility`. `data/`: `demo.ts` y `demo-catalog`, `demo-library`, `demo-social`. `state/demo-session.tsx`: sesión en memoria.
- `components/`: `ui/`, `library/`, `community/`, `profile/`.
- Biblioteca, Comunidad y Perfil renovadas. Nuevas rutas: `obra/[id]`, `usuario/[handle]`, `lista/[id]`, `coleccion/[handle]`, `editar-perfil`.
- `docs/UX_01_MODELO_SOCIAL.md` y capturas en `docs/capturas/ux-01/`.
- No se tocó `tools/catalog-audit/`.

### Comprobado

Automático: TypeScript y lint sin errores, 48 de 48 pruebas.

En emulador Pixel_7, Android 16, con Expo Go: cinco pestañas; Mis lecturas y Mi colección; filtros de estado, formato y Deseado; Siguiendo y Explorar; spoiler; perfil ajeno con botón Seguir y sin Editar; Solo yo retira una reseña de Explorar y Público la devuelve; editar perfil, reordenar y quitar favoritos. También se revisó 360 dp con texto al 130 %.

### Cuidado

- Si Expo Go ya estaba abierto, puede mostrar el bundle anterior: ciérralo y vuelve a lanzar.
- `href: null` y `tabBarButton: () => null` rompen las rutas ocultas o la barra. Las pruebas no detectaron la barra rota; se vio en el emulador.
- Las capturas muestran el botón de ajustes de Expo Go. No es parte de la app.

### Siguiente paso sugerido

Véase la revisión final de la barra inferior, más abajo.

### Revisión final: barra inferior

Corregido el recorte de «Biblioteca» y «Comunidad» en 360 dp con texto al 130 %.

- `components/ui/tab-label.tsx`: etiqueta común, con tope de aumento de 115 % y ajuste automático como red de seguridad.
- El relleno de 5 dp está en el botón interior y `tabBarItemStyle` no lo alcanza. Por eso la etiqueta usa margen negativo para ocupar los 72 dp. Si Expo Router cambia ese relleno, hay que revisarlo.
- Solo con `adjustsFontSizeToFit`, cada etiqueta quedaba de un tamaño y a una altura distintos.

Comprobado: TypeScript y lint sin errores, 49 de 49 pruebas, `expo-doctor` 20 de 20. En emulador, barra a 360 dp con texto al 100 %, 130 % y 200 %. Recorrido de las cinco pestañas, Editar perfil y Atrás a 360 dp con 100 % y 130 %, y a 411 dp con 100 %.

Sin comprobar: pantallas de menos de 360 dp, dispositivo físico, iOS y compilación nativa.

Capturas: `barra-*.png`, `biblioteca-mis-lecturas.png` y `comunidad-siguiendo.png` en `docs/capturas/ux-01/`.

Las fichas de creadores de cómic (dibujantes, guionistas) son independientes de los perfiles de usuario y se abordarán con el catálogo.

### Siguiente paso sugerido

Hecho: UX-01 aprobado. Véase la sesión de UI-02.

## Sesión 2026-11-05 — Arranque

**BOOTSTRAP: SUPERADO. CAT-01: PARCIAL.** Detalle y comprobaciones en `docs/ESTADO.md`.

### Hecho

- Git local inicializado en `main`.
- `mobile/`: Expo SDK 58 con el generador oficial, Expo Router, cinco pestañas (`src/app/`), tokens de diseño, componentes, textos en `src/i18n/es.ts`, datos DEMO y pruebas.
- `tools/catalog-audit/`: cliente HTTP con ritmo, reintentos y presupuesto; conectores; comparación; métricas; CLI; comando `review`; 53 pruebas; `sample/sample.json` y `results/`.
- Documentos: `CAT_01_FUENTES`, `CAT_01_MODELO_DATOS`, `CAT_01_RESULTADOS`, `CAT_01_RECOMENDACIONES`, `ESTADO`, `DECISIONES`, `HANDOFF`. Se amplió `.env.example` sin secretos.

### Cómo probar en Android

En PowerShell, comprobado en el cierre. Primera ventana:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_7
```

Cuando Android haya arrancado, en una segunda ventana:

```powershell
cd C:\Proyectos\COMIC_APP_NUEVO\mobile
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
npm run android
```

`ANDROID_HOME` y `adb` no están en el PATH del sistema. Hay 4 AVD: `Pixel_7`, `Pixel_9`, `Medium_Phone_API_35`, `Pixel_Fold_API_35`. Expo instaló Expo Go 58.0.5 en `Pixel_7`.

### Cuidado

- El generador instaló SDK 58, aunque la documentación decía que sin `--template` crearía SDK 57. Esa documentación recomienda SDK 57 para Expo Go en móvil físico: compruébalo antes de probar en uno.
- Solo hay Java 8 (JRE). Una compilación nativa necesita un JDK actual.
- Wikimedia limita mucho a clientes sin contacto. Mantén el ritmo de 6 s o define `CATALOG_AUDIT_CONTACT`.
- GCD anónimo: 30 peticiones por hora, solo para pruebas. Ejecutar `gcd` gasta 28.
- Las heredocs en la herramienta Bash pueden perder barras invertidas. Para código, usa las herramientas de edición.
- No se ha hecho ningún contacto externo ni se han usado credenciales. Las consultas fueron anónimas, y el User-Agent no incluye datos personales.

### Revisión de cierre (2026-11-05)

- La revisión halló que USA-021 seguía aceptando una novela como obra, pese a que los documentos lo daban por corregido. Se endureció `titleSimilarity`, se añadieron pruebas y se repitieron Open Library y Wikidata. Obra combinada: de 86,7 % a **85,5 %**. Edición: sin cambios, 68,7 %.
- Nuevo `npm run review` y `results/review.json`: separa referencias, obras distintas y ediciones, y comprueba la integridad.
- La métrica `duplicates` no detecta nada en Open Library, que da un registro por ISBN. El análisis real está en `results/openlibrary-works.json`.
- Sigue sin hacer: 4 referencias por completar, 13 parciales, DILVE, Metron, Google Books y muestra de control.

### Decisiones pendientes

Lista completa en `docs/DECISIONES.md`. La principal: autorizar el contacto con la FGEE (DILVE).

### Siguiente paso sugerido

Tras tu autorización, contactar con la FGEE. Sin esa decisión no se debe empezar otra fase.
