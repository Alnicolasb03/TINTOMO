# TINTOMO

Aplicación de descubrimiento, diario de lectura, biblioteca y comunidad para cómic, manga y
novela gráfica. España primero, Android primero. Estética oscura editorial.

Esto es una **demostración funcional**: las cinco pestañas leen y escriben datos auténticos
de una base PostgreSQL con políticas de acceso por fila. No hay pantallas de mentira: lo que
todavía no existe se dice en la propia interfaz, no se simula.

![Inicio de TINTOMO](docs/capturas/demo-01/31-inicio-411dp-100.png)

## Qué hace, hoy

| Pestaña | Qué enseña |
| --- | --- |
| **Inicio** | Lo que estás leyendo y el catálogo publicado, por sección |
| **Explorar** | Las 34 obras del catálogo, con búsqueda sin tildes y filtro por sección |
| **Biblioteca** | Tus lecturas, tus ejemplares y tus deseados, con progreso por tomos, capítulos o páginas |
| **Comunidad** | Listas y reseñas públicas, y tus propias listas |
| **Perfil** | Tu identidad, tus cinco favoritas, tus cifras contadas en el servidor y quién ve qué |

Cuenta con correo y contraseña, confirmación por enlace, recuperación de contraseña y sesión
persistente. Las obras del catálogo son publicaciones reales, con su edición española, ISBN y
año comprobados uno a uno.

## Lo que no hace, y por qué se dice

Una demo que finge es una demo que miente. Lo que falta aparece escrito en la pantalla donde
el lector lo echaría de menos:

- **Seguir a otras personas.** La base de la demostración tiene una sola cuenta: un botón de
  seguir no se podría comprobar. La pantalla lo explica.
- **Novedades y recomendador.** No hay ninguna fuente conectada. Inicio lo dice al pie en
  lugar de rellenar una estantería con lo que hubiera a mano.
- **Reordenar las obras de una lista.** `list_items` impide intercambiar posiciones desde el
  cliente; hace falta una función en el servidor. La pantalla dice cómo se ordenan.
- **iOS.** El objetivo de esta fase es Android.

## Cómo está hecho

```text
mobile/                 React Native + Expo SDK 58 + TypeScript estricto + Expo Router
  src/app/              Rutas: cinco pestañas y las pantallas apiladas
  src/components/       Sistema visual «Biblioteca nocturna»
  src/data/             Repositorios y cliente de Supabase
  src/domain/           Reglas que no dependen de la interfaz
  src/state/            Sesión, lecturas, colección y perfil
supabase/migrations/    15 migraciones: esquema, RLS, permisos y catálogo
tools/catalog-audit/    Investigación de fuentes de catálogo y licencias
tools/catalog-import/   Importación del catálogo a Supabase
tools/db-check/         Verificación del esquema con PostgreSQL en WebAssembly
tools/android-check/    Accesibilidad y tamaños, leyendo el árbol del emulador
docs/                   Decisiones, pruebas, estado y capturas
```

### Tres ideas que vertebran el código

1. **La identidad de obra es independiente de serie, publicación, edición y ejemplar.** Un
   ISBN identifica una edición, nunca una obra. Progreso de lectura y propiedad son cosas
   distintas y se guardan por separado.
2. **Quién ve qué lo decide la base, no la pantalla.** Las políticas por fila (RLS) filtran;
   las pantallas piden y enseñan lo que llega. No hay comprobaciones de permiso en el cliente
   que la base no haga también.
3. **Una escritura cuenta solo si el servidor devuelve la fila.** Elegir no guarda: solo
   escribe el botón de confirmar, y nada se da por guardado sin respuesta.

## Cómo se comprueba

| Dónde | Orden | Qué comprueba |
| --- | --- | --- |
| `mobile/` | `npm test` | 234 pruebas de interfaz, datos y reglas |
| `mobile/` | `npm run typecheck`, `npm run lint` | TypeScript estricto y ESLint |
| `tools/db-check/` | `npm test` | 91 pruebas del esquema y de la seguridad, sin tocar la nube |
| `tools/android-check/` | `npm run check` | Las cinco pestañas en seis tamaños, sobre el emulador |

La accesibilidad no se da por buena mirando capturas: `tools/android-check` lee el árbol de
accesibilidad y comprueba que nada pulsable se quede sin nombre, caiga fuera de la pantalla,
baje del objetivo táctil mínimo o se anuncie igual que otra cosa.

## Arrancar en local

Hace falta Node 22, un emulador Android y un proyecto de Supabase propio.

```bash
cd mobile
npm install
cp .env.example .env.local   # URL y clave publicable de tu proyecto
npm start
```

Las migraciones de `supabase/migrations/` se aplican con la CLI de Supabase. El archivo
`.env.example` no contiene secretos, y `.env*` está fuera del repositorio.

Hay un APK instalable, compilado en local: `arm64-v8a` y `x86_64`, 55 MB, firmado con la clave
de depuración (sirve para instalar a mano, no para Play Store). No viaja en el repositorio.
Compilarlo en Windows exige tres ajustes por el límite de 260 caracteres por ruta, contados en
[`docs/DEMO_01_INSTALABLE.md`](docs/DEMO_01_INSTALABLE.md). Para desarrollo, Expo Go sobre el
emulador o un móvil en la misma red.

## Portadas

Las portadas que se ven son imágenes **enlazadas** de Open Library, nunca copiadas al
repositorio ni al paquete de la app. Las obras sin base de uso comprobada llevan un respaldo
tipográfico generado en la propia app. Ninguna portada está generada con IA. El detalle, obra
por obra, está en [`docs/COVER_RIGHTS.md`](docs/COVER_RIGHTS.md).

## Documentación

- [`docs/CASO_PRACTICO.md`](docs/CASO_PRACTICO.md) — qué se construyó, qué decisiones se
  tomaron y qué salió mal
- [`docs/ESTADO.md`](docs/ESTADO.md) — qué está hecho y con qué evidencia
- [`docs/DECISIONES.md`](docs/DECISIONES.md) — las decisiones, con su porqué
- [`docs/DEMO_01_PLAN.md`](docs/DEMO_01_PLAN.md) — el plan de esta fase, por etapas
- [`docs/DEMO_01_CALIDAD.md`](docs/DEMO_01_CALIDAD.md) — accesibilidad y tamaños, con lo
  que no se pudo arreglar

## Licencia

Todos los derechos reservados. Ver [`LICENSE`](LICENSE).
