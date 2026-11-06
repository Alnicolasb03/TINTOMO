# UI-02A — Sistema visual de TINTOMO

Fecha: 2026-11-06. Estado: **aprobado por producto; fundamentos implementados en UI-02B1**. TINTOMO sigue siendo nombre comercial provisional.

Documentos relacionados: [pantallas](UI_02_PANTALLAS.md), [recursos de IA](UI_02_RECURSOS_IA.md) y [auditoría](UI_02_AUDITORIA_VISUAL.md). Donde difieran, este documento sustituye a la auditoría; los cambios están en el apartado 13.

## 1. Lectura de la referencia

`docs/referencias/tintomo_referencia_visual.png` es una guía de tono, no una especificación. Contiene personajes y portadas comerciales: **nada de esa imagen entra en la app ni sirve de base para generar recursos.**

### Qué se adopta

- Negro azulado casi neutro, con un único acento ámbar. Colores muestreados en la imagen: fondo `#0A0F10`, superficie `#151C1D`, pista `#272B2F`, acento y estrellas cerca de `#E8B068` a `#F0B058`.
- Títulos serif moderados sobre sans de lectura. No hay titulares enormes.
- Portadas como el mayor elemento de color; la interfaz se retira.
- Filas separadas por líneas finas en lugar de cajas: da densidad.
- Cabecera de perfil con imagen, avatar grande y acciones a la derecha.
- Etiquetas de barra cortas e icono relleno en la pestaña activa.

### Qué no se adopta

| En la referencia | Motivo |
|---|---|
| «Deseados» junto a Leídos, Leyendo y Pendientes | Mezcla deseo con lectura |
| «En mi biblioteca» como acción única | Une lectura, propiedad y deseo |
| «Para ti», «Recomendado para ti» | El MVP excluye el recomendador |
| Campana de avisos, «me gusta» y comentarios | Fuera de alcance según `UX_01_MODELO_SOCIAL.md` |
| Ubicación en el perfil | No está en el modelo y expone un dato personal |
| Iconos de colores en las estadísticas | Compiten con las portadas |
| Perfil sin favoritos | Los cinco favoritos deben destacar |
| Barra de progreso de colores sin texto | El color no puede ser el único indicador |

## 2. Principios

1. **La portada manda.** Es el elemento mayor de cada pantalla, y la interfaz le cede el color.
2. **Densidad sin ruido.** Filas y líneas antes que cajas. Caja solo cuando aporta significado.
3. **Un acento, un sentido.** El ámbar indica dónde estás y qué puedes hacer.
4. **El texto del usuario manda sobre el diseño.** El diseño se reorganiza; el texto no se limita.
5. **Lectura, propiedad y deseo nunca se funden.**

**Elemento propio.** La trama de puntos de imprenta, ya presente en la app. Se usa con moderación: en carga, estados vacíos y portadas de respaldo. Es lo que distingue a TINTOMO de un clon oscuro de Letterboxd.

## 3. Color

Base tomada de la referencia, con el blanco cálido de la «imprenta nocturna». Contraste calculado con la fórmula WCAG.

### Superficies y líneas

| Token | HEX | Uso |
|---|---|---|
| `bg.base` | `#0B0F12` | Fondo de la app |
| `bg.surface` | `#141A1E` | Reseñas, paneles |
| `bg.raised` | `#1C2328` | Elementos elevados, hojas |
| `bg.overlay` | `#262E34` | Controles seleccionados, pulsado |
| `line.subtle` | `#2C343A` | Separadores y pista de progreso; decorativo |
| `line.control` | `#76818A` | Bordes con función: campos, interruptores |

### Texto

| Token | HEX | Sobre `bg.base` | Sobre `bg.overlay` |
|---|---|---|---|
| `text.primary` | `#F3EEE4` | 16,64:1 | 11,93:1 |
| `text.secondary` | `#B6BCC2` | 10,04:1 | 7,20:1 |
| `text.tertiary` | `#9AA2A9` | 7,44:1 | 5,33:1 |
| `text.onAccent` | `#0B0F12` | 10,01:1 sobre acento | — |

`line.control` da entre 3,47:1 y 4,84:1 sobre las cuatro superficies; se pide 3:1.

### Acento y significado

| Token | HEX | Sobre `bg.base` | Uso |
|---|---|---|---|
| `accent.primary` | `#E9B15F` | 10,01:1 | Pestaña activa, acción principal |
| `accent.pressed` | `#C9913F` | 6,97:1 | Pulsado de la acción principal |
| `rating.star` | `#E9B15F` | 10,01:1 | Estrellas: mismo valor, token propio para poder separarlo |
| `state.reading` | `#6FA9DB` | 7,67:1 | Progreso de lectura |
| `state.finished` | `#6DBB84` | 8,33:1 | Leído |
| `state.paused` | `#B6BCC2` | 10,04:1 | En pausa |
| `state.abandoned` | `#C79A8E` | 7,74:1 | Abandonado |
| `feedback.warning` | `#F0935F` | 8,29:1 | Spoilers |
| `feedback.error` | `#F2857A` | 7,71:1 | Errores |

Sobre la pista de progreso (`#2C343A`): lectura 5,05:1, leído 5,48:1, en pausa 6,61:1. Todos superan 3:1.

**Regla:** ningún estado depende solo del color; siempre lleva icono o texto.

### Tintas de respaldo

`cover.cyan #4FA8C7`, `cover.magenta #E0709A` y `cover.yellow #E2B54A`. Solo para portadas generadas y avatares de iniciales. Sobre ellas, el texto oscuro da 7,11:1, 6,37:1 y 10,03:1: se corrige el fallo de la auditoría.

### Capas de tokens

```
Primitivos (HEX) → Semánticos (rol) → Componentes
```

Las pantallas solo usan semánticos. Cambiar de marca o crear un tema claro no obligaría a tocarlas.

## 4. Tipografía

### Familias

| Rol | Familia | Licencia | Derechos | Nombre reservado |
|---|---|---|---|---|
| Títulos y citas | **Newsreader** | SIL OFL 1.1 | The Newsreader Project Authors | Ninguno |
| Interfaz y lectura | **IBM Plex Sans** | SIL OFL 1.1 | IBM Corp. | «Plex» |
| Barra de navegación, si hace falta | **IBM Plex Sans Condensed** | SIL OFL 1.1 | IBM Corp. | «Plex» |

Licencia y metadatos consultados en los repositorios oficiales. Alternativa de títulos: Fraunces o Source Serif 4, también con OFL 1.1 y sin nombre reservado.

**Qué exige la OFL:** permite incluir las fuentes en una app comercial, pero hay que distribuir el aviso de copyright y la licencia, no vender la fuente por separado y no usar un nombre reservado en versiones modificadas. Previsión: `mobile/assets/fonts/LICENSES/` y una pantalla de avisos legales.

**Cobertura.** Las tres incluyen el subconjunto `latin-ext`, donde está el macrón de «Kōfu». Se confirmará con los archivos reales antes de cerrar.

**Monoespaciada: se elimina.** Es la causa de las palabras partidas de la auditoría. Las cifras usan la sans.

**Formato.** Usar instancias estáticas, una por peso: Newsreader las publica por tamaño óptico, y Plex Sans en Google Fonts solo aparece como variable, así que hará falta obtenerlas del repositorio de IBM. Pesos previstos: Newsreader 500 y 600, cursiva 400; Plex Sans 400, 500 y 600. Peso final de la app por medir.

**Carga.** `expo-font`, ya instalado, permite cargarlas en tiempo de ejecución en Expo Go. Incrustarlas requiere compilación nativa y un JDK actual.

### Escala

Tamaños en sp, sin cifras sueltas en las pantallas. Mínimo 12.

| Token | Familia y peso | Tamaño/interlínea | Uso |
|---|---|---|---|
| `heroTitle` | Newsreader 600 | 28/32 | Titular sobre imagen; uno por pantalla |
| `screenTitle` | Newsreader 600 | 24/30 | Título de pantalla, nombre de perfil, título de obra |
| `sectionTitle` | Newsreader 500 | 18/24 | Secciones |
| `cardTitle` | Newsreader 500 | 16/21 | Obra en fila, lista |
| `body` | Plex Sans 400 | 15/22 | Reseñas, biografía |
| `bodyStrong` | Plex Sans 500 | 15/22 | Nombres, botones |
| `meta` | Plex Sans 400 | 13/18 | Autores, fechas |
| `label` | Plex Sans 500 | 12/16 | Estados, etiquetas, barra |
| `quote` | Newsreader cursiva | 15/22 | Extracto de reseña, hasta dos líneas |
| `stat` | Plex Sans 600 | 20/24 | Cifras |

Se sustituye el título actual de 34 sp: la referencia demuestra que 24 basta. Serif para contenido y sans para la interfaz: como máximo dos familias por tarjeta.

## 5. Espaciado y retícula

Base de 4 dp.

| Token | Valor | Uso |
|---|---|---|
| `space.1` | 4 | Icono y texto |
| `space.2` | 8 | Dentro de un grupo, entre portadas |
| `space.3` | 12 | Relleno de tarjeta, filas |
| `space.4` | 16 | Margen de pantalla |
| `space.5` | 20 | Margen a 600 dp o más |
| `space.6` | 24 | Entre grupos relacionados |
| `space.8` | 32 | Entre secciones |

**Ritmo:** 8 dentro de un grupo, 12 entre elementos, 32 entre secciones. Esto sustituye el espacio uniforme de 24 dp.

| Otros tokens | Valor |
|---|---|
| Radios | Portada 3, controles 8, hojas 16, circular para chips y avatares |
| Objetivo táctil | 48 dp mínimo, también en chips |
| Fila de lista | 72 dp mínimo |
| Ancho máximo | 720 dp |

## 6. Portadas

### Proporción

**Marco único 2:3.** Los formatos reales varían: manga y A5 rondan 1:1,41, y el cómic americano, 1:1,55. 2:3 queda en medio y mantiene alineadas las rejillas. La auditoría proponía 1:1,41.

- Recorte de hasta un 5 % por lado.
- Si se recortara más, la imagen se muestra entera sobre `bg.raised`.
- Radio de 3 dp, para que parezca un objeto impreso, y borde de 1 dp con papel al 8 %.
- Sin sombras ni brillos.

### Tamaños

Los anchos se calculan por columnas, nunca fijos: `floor((ancho − 2·margen − (n−1)·separación) / n)`.

| Token | Regla | 320 | 360 | 411 | 600 |
|---|---|---|---|---|---|
| `cover.xs` | Fijo | 40 | 40 | 40 | 40 |
| `cover.sm` | Fijo | 56 | 56 | 56 | 64 |
| `cover.fav` | 5 columnas, separación 6 | 52 | 60 | 71 | 108 |
| `cover.shelf` | 4 columnas, separación 8 | 66 | 76 | 88 | 136 |
| `cover.grid` | 3 columnas, separación 8 | 90 | 104 | 121 | 184 |
| `cover.feature` | 50 % del ancho, máx. 240 | 160 | 180 | 206 | 240 |

A 600 dp o más, las rejillas añaden columnas en vez de crecer sin límite.

### Respaldo

`CoverArt` resuelve en este orden: portada con derechos documentados, arte original solo para obras demo, cubierta tipográfica generada. Regla completa en [recursos de IA](UI_02_RECURSOS_IA.md).

La cubierta generada se rehace: título fuera de la zona de trama, y trama como imagen en lugar de 84 vistas.

## 7. Tarjetas y componentes

Cada tipo de contenido tiene una forma reconocible:

| Tipo | Forma | Por qué |
|---|---|---|
| **Obra** | Portada sin caja, texto debajo o a la derecha | La portada ya es el objeto |
| **Reseña** | Fila con autor, estrellas y extracto; miniatura a la derecha | Se lee como una voz |
| **Lista** | Panel `bg.surface` con abanico de portadas | Es una colección, por eso lleva caja |
| **Actividad** | Fila compacta sin caja | Es secundaria |

### Inventario

| Componente | Función | Origen |
|---|---|---|
| `AppText` | Roles tipográficos | Ampliar |
| `CoverArt` | Portada con respaldo | Nuevo; sustituye `GeneratedCover` |
| `WorkTile` | Obra en estante o rejilla | Nuevo |
| `WorkRow` | Obra en fila | Rehacer |
| `ProgressRow` | Lectura con progreso | Sustituye `ReadingCard` |
| `CopyTile` | Ejemplar | Sustituye `CopyCard` |
| `WishRow` | Deseado | Sustituye `WishCard` |
| `ReviewItem` | Reseña | Rehacer `ReviewCard` |
| `ListCard` | Lista | Rehacer |
| `ActivityRow` | Actividad | Rehacer `ActivityItem` |
| `ProfileHeader` | Cabecera de perfil | Extraer de `ProfileView` |
| `FavoritesShelf` | Cinco favoritos | Extraer |
| `HeroFeature` | Destacado con imagen | Nuevo |
| `Shelf` | Estante horizontal | Nuevo |
| `SectionHeader` | Título de sección | Sustituye `Section` |
| `StatGroup` | Cifras y filtros | Sustituye `StatCounter` |
| `SegmentedControl`, `FilterChips`, `Button`, `IconButton`, `Tag`, `RatingStars`, `ProgressBar`, `Avatar` | Controles | Mejorar |
| `EmptyState`, `ErrorState`, `Skeleton` | Estados | Mejorar y crear |
| `TabBar` | Navegación | Nuevo |

### Estados de control

| Estado | Tratamiento |
|---|---|
| Reposo | Según el componente |
| Pulsado | `bg.overlay` o `accent.pressed`; respuesta inmediata |
| Seleccionado | Acento más forma: subrayado, relleno o marca |
| Foco | Anillo de 2 dp en `text.primary` |
| Desactivado | Opacidad 40 % y nombre accesible |

## 8. Iconografía y navegación

### Iconos

Ionicons, ya instalado, con dos tamaños: 20 en línea y 24 en barra. Contorno en reposo y relleno en activo: los pares necesarios existen (comprobado en el mapa de glifos instalado). Un juego propio sería un refinamiento posterior, no un requisito.

### Medidas reales

Pixel_7, Android 16, Expo Go, 360 dp emulados con `wm size 945x2100` a densidad nativa. Medido píxel a píxel en capturas.

| Dato | Valor | Tipo |
|---|---|---|
| Comunidad, texto 100 % | 54,9 dp | Medido |
| Biblioteca | 46,9 dp | Medido |
| Explorar | 38,9 dp | Medido |
| Inicio | 24,8 dp | Medido |
| Perfil | 23,2 dp | Medido |
| Comunidad, sistema a 130 % y 200 % | 58,7 dp, es decir 107 % | Medido |
| Ancho de pestaña a 360 dp | 72 dp | Calculado |
| Alto de barra sin margen de sistema | 49 dp | Constante en el código de Expo Router 58 |

**Limitación:** el tope actual deja el texto al 107 % con el sistema al 200 %. Se retira.

### Barra propuesta

Propiedad `tabBar` de los `Tabs` actuales, sin dependencias. Etiquetas de 12 sp, sin `maxFontSizeMultiplier`.

**Modo A: todas las etiquetas.** Mismo tamaño, calculado midiendo la etiqueta más larga. La altura crece con el texto.

**Modo B: etiqueta activa.** Si A daría menos del 85 % de lo pedido, la pestaña activa se ensancha con su etiqueta completa y las demás muestran el icono, con un mínimo de 48 dp. Sus nombres siguen disponibles para el lector de pantalla y con pulsación larga.

Reparto: `flex` proporcional. Nada de constantes por idioma.

Aumento máximo en modo A, a partir de lo medido en 11 sp y escalado a 12 sp:

| Pantalla | Con «Comunidad» | Con «Social» o similar, si manda «Biblioteca» |
|---|---|---|
| 320 dp | 107 % | 125 % |
| 360 dp | 120 % | 141 % |
| 411 dp | 137 % | 161 % |

Por eso conviene acortar la etiqueta: la referencia usa «Social». Las cifras se recalcularán con Plex Sans, y Condensed solo se usará si hace falta. **Calculado, no prototipado.**

| Requisito | Medida |
|---|---|
| Rol | Pestaña, con estado seleccionado |
| Activa | Acento, icono relleno y línea superior de 2 dp |
| Márgenes | Inferior del sistema; ocultar con teclado |
| Destinos | Solo los cinco; los detalles no se listan |
| Pulsado | Respuesta táctil visible |

## 9. Imágenes y avatares

| Elemento | Tratamiento |
|---|---|
| Imagen destacada | A sangre, con degradado inferior hacia `bg.base` para el texto |
| Texto sobre imagen | Solo sobre el degradado; comprobar 4,5:1 en el peor caso |
| Cabecera de perfil | Proporción 3:1, degradado inferior, opcional |
| Avatar | Círculo: 32, 40, 56 y 96 dp |
| Anillo | 2 dp en `bg.base`, solo sobre cabecera |
| Iniciales | Gráfico, no texto: no escalan con el sistema, porque el nombre siempre va al lado |
| Sin avatar | Iniciales sobre tinta; más adelante, fotografía |

Degradado: `experimental_backgroundImage` existe en RN 0.88 y evita dependencias, pero es experimental. Respaldo: una imagen PNG. Se valida en la etapa 1.

## 10. Vacío, carga y error

| Estado | Diseño | Texto de ejemplo |
|---|---|---|
| Carga | Esqueleto con la forma final, sin rótulos | — |
| Carga de imagen | Marco `bg.raised`, luego aparición de 150 ms | — |
| Vacío de primer uso | Ilustración, una frase y una acción | «Aún no tienes lecturas. Explora obras para registrar la primera.» |
| Vacío por filtro | Sin ilustración | «Nada con este filtro.» y «Quitar filtros» |
| Error de red | Icono, causa y «Reintentar» | «No se ha podido cargar. Revisa la conexión.» |
| Imagen rota | Portada generada | — |
| Contenido no disponible | Sin revelar el motivo | «Esta lista no está disponible.» |

- Los esqueletos no parpadean con «reducir movimiento» activo (`AccessibilityInfo.isReduceMotionEnabled`).
- Con lector de pantalla, se anuncia «Cargando» una vez.
- El estado de error no borra lo ya cargado.

## 11. Texto ampliado

**Regla:** ningún `maxFontSizeMultiplier` en texto de contenido o interfaz. El diseño cambia por niveles según `useWindowDimensions().fontScale`. Los umbrales se validarán en emulador.

| Nivel | Escala | Cambios |
|---|---|---|
| Normal | Menos de 1,3 | Diseño base |
| Grande | 1,3 a 1,69 | Estantes de 3 columnas; metadatos en hasta dos líneas |
| Máximo | 1,7 o más | Estantes de 2 columnas, filas apiladas y cifras en 2×2 |

| Problema medido en la auditoría | Solución |
|---|---|
| «Leyend/o» en contadores | Sin monoespaciada; columnas que pasan a 2×2 |
| «En tu colección» desbordado | Etiquetas que se ajustan y parten por palabras |
| Iniciales fuera del avatar | Iniciales como gráfico |
| Metadatos cortados | Sin `numberOfLines={1}` en autores y formato; se apilan |
| Título sobre la trama | Zonas separadas |
| Aviso demo de 4 líneas | Una etiqueta «DEMO» y su explicación en Perfil |
| Favoritos a 11 dp | Sin títulos; nombre para lector de pantalla y al pulsar |

Las portadas no crecen con el texto. Se valida a 100 %, 130 % y 200 %, en 320, 360 y 411 dp. Como Android 14 o posterior puede escalar de forma no lineal, se mide en emulador, sin deducirlo.

## 12. Implementación por etapas

Cada etapa acaba con TypeScript, lint, pruebas y emulador. Ninguna empieza sin autorización.

| Etapa | Contenido | Criterio de salida |
|---|---|---|
| **B1. Fundamentos** | Tokens, fuentes, `AppText`, estados, accesibilidad; validar degradado | Pantallas actuales sin regresiones |
| **B2. Barra** | Prototipo de `TabBar` con dos modos | Sin recorte a 200 % en 320–411 dp; TalkBack |
| **B3. Portadas y recursos** | `CoverArt`, manifiesto y prueba de procedencia | Respaldo funcionando sin recursos |
| **B4. Navegación** | `Stack` raíz, si se autoriza mover archivos | Volver y transición correctos |
| **B5. Inicio** | Pantalla de referencia | Revisión de producto |
| **B6. Biblioteca** | Tres vistas | Sin mezcla de lectura, propiedad y deseo |
| **B7. Perfil** | Cabecera, favoritos y pestañas | Propio y ajeno; nada privado expuesto |
| **B8. Comunidad y Obra** | Traslado del sistema | Visibilidad y spoilers intactos |
| **B9. Recursos finales** | Incorporar piezas aprobadas | Procedencia completa |

**Criterio de salida de UI-02B:** sin texto cortado, partido ni desbordado a 200 %; 3:1 en controles; TalkBack probado; portadas protagonistas en Inicio, Biblioteca y Perfil.

## 13. Cambios respecto a la auditoría

| Tema | Auditoría | Ahora | Motivo |
|---|---|---|---|
| Fondo | `#10141F` | `#0B0F12` | Referencia aprobada |
| Título de pantalla | 34 sp | 24 sp | Evitar titulares exagerados |
| Lectura | 16/24 | 15/22 | Densidad |
| Monoespaciada | Quizá en cifras | Eliminada | Causa fallos |
| Portada | 1:1,41 | 2:3 | Compromiso entre formatos |

## 14. Estado de las decisiones

Aprobadas: paleta y tokens, Newsreader con IBM Plex Sans, portada 2:3, navegación Inicio, Explorar, Biblioteca, Social y Perfil, Biblioteca en tres vistas y barra de dos modos.

Pendientes:

1. Autorizar la `Stack` raíz, que mueve archivos de `src/app`.
2. Compilación nativa: instalar un JDK actual o seguir con Expo Go.
3. Si los másteres de los recursos van al repositorio.
4. Si `tintomo_referencia_visual.png` entra en Git: contiene material protegido y hoy está sin seguimiento.
5. Revisión jurídica de recursos de IA, antes de publicar.

## 15. Implementado en UI-02B1

- `theme/tokens.ts`: color semántico, tipografía, espacio, radios, bordes, interacción y portadas. `theme/fonts.ts` y `theme/layout.ts`.
- Las etapas del apartado 12 se reagrupan: B1 incluye fundamentos, `CoverArt`, manifiesto e Inicio. B2 es la barra.

Diferencias con la propuesta:

| Tema | Propuesta | Implementado | Motivo |
|---|---|---|---|
| Estante | 4 columnas, 76 dp | 3,6 columnas, 88 dp a 360 dp | Más protagonismo y la portada siguiente asoma |
| Portada en fila | `cover.sm`, 56 dp | `coverSize.row`, 72 dp; 56 con texto máximo | Más protagonismo |
| Destacado | Imagen a sangre | Panel con tres portadas | No hay arte aprobado |
| Título de la cubierta | Texto | Dibujo, sin escalar con el sistema | Evita solapes; el título real va como texto |
| Iniciales del avatar | Igual | Igual | Dibujo; el nombre va al lado |

El aviso de demo sigue en el banner en el resto de pantallas; en Inicio pasa a la cabecera y al pie.

### Chino, japonés y coreano

Newsreader e IBM Plex Sans no incluyen esos glifos (comprobado en sus tablas). No se añade ninguna fuente: cuando falta un carácter, el sistema lo dibuja con su propia fuente. Comprobado en Android 16 con un texto de muestra en chino, japonés y coreano; las capturas muestran que la línea sigue siendo legible, con otra familia.

Si se traduce la interfaz a esos idiomas, se decidirá por idioma con `fontFamily` condicionado al locale. Candidatas: familia Noto CJK, pendiente de verificar licencia y peso. Riesgos a vigilar: dispositivos antiguos sin esa fuente, y variantes regionales del mismo carácter.

## Fuentes

- [Licencia OFL 1.1](https://openfontlicense.org/open-font-license-official-text/)
- [Licencia de IBM Plex](https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt)
- Metadatos y licencias en google/fonts: [Newsreader](https://raw.githubusercontent.com/google/fonts/main/ofl/newsreader/METADATA.pb), [IBM Plex Sans](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsans/METADATA.pb), [IBM Plex Sans Condensed](https://raw.githubusercontent.com/google/fonts/main/ofl/ibmplexsanscondensed/METADATA.pb), [Fraunces](https://raw.githubusercontent.com/google/fonts/main/ofl/fraunces/OFL.txt), [Source Serif 4](https://raw.githubusercontent.com/google/fonts/main/ofl/sourceserif4/OFL.txt)
- [Expo: fuentes](https://docs.expo.dev/guides/using-custom-fonts)
- [Expo: degradados y `experimental_backgroundImage`](https://docs.expo.dev/versions/latest/sdk/linear-gradient.md)
- [Android: FontScaleConverter](https://developer.android.com/reference/android/content/res/FontScaleConverter)
