# Informe de la versión DEMO-01

**TINTOMO** · versión final de la fase DEMO-01
Commit `a6087fb` · ramas `main` y `demo-01`, idénticas, en el repositorio privado
`Alnicolasb03/TINTOMO`
Del 6 de noviembre al 7 de diciembre de 2026 · 52 commits
Comprobaciones de este informe ejecutadas el 14 de diciembre de 2026

---

## 1. Qué es esta versión

Una aplicación Android de descubrimiento, diario de lectura, biblioteca y comunidad para
cómic, manga y novela gráfica, en español y pensada para España.

Es una **demostración funcional**, no una maqueta: las cinco pestañas leen y escriben contra
una base PostgreSQL real con políticas de acceso por fila. No hay pantallas simuladas. Lo que
todavía no existe se dice por escrito en la propia interfaz, en el sitio donde el lector lo
echaría de menos.

## 2. Qué hace

| Pestaña | Qué resuelve |
| --- | --- |
| **Inicio** | Lo que estás leyendo ahora y el catálogo publicado, por sección |
| **Explorar** | Las 34 obras, con búsqueda que ignora tildes y mayúsculas, y filtro por sección |
| **Biblioteca** | Tus lecturas, tus ejemplares y tus deseados, con progreso por tomos, capítulos o páginas |
| **Comunidad** | Listas y reseñas públicas, y las tuyas propias |
| **Perfil** | Tu identidad, cinco favoritas, cifras contadas en el servidor y quién ve qué |

**Cuenta:** alta con correo y contraseña, confirmación por enlace, recuperación de contraseña
y sesión persistente entre arranques.

**Superficie:** 21 pantallas —las 5 pestañas y 16 apiladas— sobre Expo Router.

## 3. Los datos

**Catálogo:** 34 obras publicadas, repartidas en 19 cómics, 12 mangas y 3 manhwa/manhua.
Ninguna cae en «Otros». Cada obra lleva su edición española comprobada una a una: editorial,
año e ISBN. No hay obras inventadas: las ficticias quedaron para las pruebas automáticas.

**Portadas:** 21 enlazadas desde Open Library y 13 con cubierta tipográfica generada en la
app. **Ninguna imagen de tercero viaja en el repositorio ni dentro del APK**, y ninguna está
generada con IA. De las 24 disponibles se descartaron tres por una regla objetiva de calidad
—Watchmen a 100 px, Batman: Año Uno recortado en cuadrado, Haikyû!! a 143 px—. La base de uso
de cada una está documentada en `docs/COVER_RIGHTS.md`, que también deja claro lo que **no**
es: permiso del operador del servicio, no licencia de los titulares.

**Esquema:** 15 migraciones. La identidad de obra vive separada de serie, publicación, edición
y ejemplar; el ISBN identifica una edición, nunca una obra; progreso de lectura y propiedad se
guardan por separado.

**Seguridad:** quién ve qué lo deciden las políticas por fila de PostgreSQL, no la pantalla.
La app nunca recibe una fila que no le corresponde. La clave secreta no existe en `mobile/`:
si estuviera, saltaría esas políticas y toda la estructura sería decorativa.

## 4. Cómo está construido

```
mobile/            React Native · Expo SDK 58 · TypeScript estricto · Expo Router
                   13.819 líneas en src/
supabase/          15 migraciones: esquema, RLS, permisos y catálogo
tools/             4 herramientas de Node + TypeScript:
                     catalog-audit    fuentes de catálogo y licencias
                     catalog-import   importación y portadas
                     db-check         esquema y seguridad en PostgreSQL sobre WebAssembly
                     android-check    accesibilidad y tamaños leídos del emulador
docs/              47 documentos y 34 capturas de evidencia
```

## 5. Estado de las comprobaciones

Ejecutadas el 14 de diciembre de 2026 sobre el commit `a6087fb`:

| Dónde | Orden | Resultado |
| --- | --- | --- |
| `mobile/` | `npx jest` | **234 de 234** en 12 conjuntos |
| `mobile/` | `tsc --noEmit` | Sin errores |
| `tools/db-check/` | `npm test` | **91 de 91** |
| `tools/catalog-audit/` | `npm test` | **53 de 53** |
| `tools/catalog-import/` | `npm test` | **38 de 38** |
| `tools/android-check/` | `npm test` | **15 de 15** |

**431 pruebas, ninguna fallando.**

Las de `db-check` levantan las 15 migraciones sobre un PostgreSQL compilado a WebAssembly y
comprueban fila a fila que una lista privada de otra persona no se ve: sin tocar la nube y sin
gastar nada.

**Accesibilidad:** no se dio por buena mirando capturas. `tools/android-check` lee el árbol de
accesibilidad del emulador y comprueba cuatro reglas —que nada pulsable se quede sin nombre,
que no caiga fuera de la pantalla, que no baje del objetivo táctil mínimo y que no se anuncie
igual que otra cosa— en 30 pantallas, seis tamaños de 360 a 411 dp y del 100 % al 200 % de
texto: **0 fallos**. Un chip dudoso se midió a mano: 144 px, exactamente 48 dp.

**Comportamiento sin red:** con las radios del emulador apagadas, Explorar y Comunidad dicen
«Sin conexión» y ofrecen reintentar; Inicio y Perfil conservan lo que ya habían cargado. Al
volver la red, reintentar recupera la pantalla entera.

## 6. La demo instalable

| | |
| --- | --- |
| Archivo | `tintomo-demo.apk`, 55 MB |
| Arquitecturas | `arm64-v8a` y `x86_64`: móvil y emulador |
| Firma | Clave de depuración. Vale para instalar a mano, **no** para Play Store |
| Comprobado | Instalado con `adb install -r` y abierto **sin Expo Go y sin servidor**: arranca, lee las 34 obras con sus portadas y pide entrar para la parte de cuenta |

El APK no está en el repositorio: `.gitignore` excluye `*.apk`. Compilarlo en Windows exige
tres ajustes simultáneos por el límite de 260 caracteres por ruta; la receta, con las medidas,
está en `docs/DEMO_01_INSTALABLE.md`.

## 7. Lo que esta versión no hace

Está escrito en la propia app, no escondido en un documento:

| Qué falta | Por qué |
| --- | --- |
| **Seguir a otras personas** | La base de la demostración tiene una sola cuenta: un botón de seguir no se podría comprobar |
| **Novedades y recomendador** | No hay ninguna fuente conectada. Inicio lo dice al pie en vez de rellenar una estantería |
| **Reordenar las obras de una lista** | `list_items` impide intercambiar posiciones desde el cliente; hace falta una función en el servidor |
| **iOS** | Fuera del objetivo de esta fase |

**Pendiente de comprobación humana:** escuchar el recorrido con TalkBack encendido. El árbol
de accesibilidad está comprobado pantalla por pantalla, pero si la navegación se entiende de
oído solo se sabe escuchándola. No se da por superado.

**Defecto conocido sin arreglar:** el rótulo de un campo de formulario se anuncia dos veces.
Se intentó callarlo de dos maneras y en esta versión de React Native ninguna llega a la vista
nativa; los dos intentos se deshicieron y la redundancia quedó documentada en
`docs/DEMO_01_CALIDAD.md` para que nadie repita el camino.

## 8. Avisos para quien tome esto

- **El correo personal del autor está en el repositorio**: en la autoría de los 52 commits y
  en tres capturas de la etapa A (`01-lecturas-real`, `02-coleccion-real`,
  `03-deseados-real`). Hoy la app enseña el identificador `@usuario` y no el correo, pero esas
  capturas siguen en el historial. Sacarlas exigiría reescribir el historial.
- **Avisos de dependencias** (última medición, anotada en `docs/ESTADO.md`): `npm audit --omit=dev` en `mobile/` dio 22 avisos, 21 moderados y
  1 bajo, ninguno alto ni crítico. Vienen de `glob`, `minimatch` y `deepmerge`, en la cadena de
  herramientas de Expo y Jest. La corrección que propone npm es bajar a Expo 52 y Jest 29, que
  rompería el SDK. No se ha analizado si alguno llega al paquete final.
- **Icono y pantalla de inicio son provisionales.** El nombre visible ya es TINTOMO; carpetas,
  paquete e identificadores conservan el nombre técnico.
- **Licencia:** todos los derechos reservados. El repositorio se lee y se enseña; no se
  reutiliza. Los materiales de terceros quedan fuera de la licencia.

## 9. Dónde mirar

| Documento | Para qué |
| --- | --- |
| `README.md` | La entrada: qué es, qué hace, cómo arrancarlo |
| `docs/CASO_PRACTICO.md` | Cómo se construyó, las decisiones y lo que salió mal |
| `docs/ESTADO.md` | Qué está hecho, con qué evidencia y con qué fecha |
| `docs/DECISIONES.md` | Cada decisión con su porqué |
| `docs/DEMO_01_*.md` | Una por etapa: biblioteca, catálogo, explorar, perfil, social, calidad, instalable |
| `docs/capturas/demo-01/` | Las 34 capturas de evidencia |
