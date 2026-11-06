# UI-02 — Auditoría visual de TINTOMO

Fecha: 2026-11-06. Estado: **para aprobación**. No se ha cambiado diseño ni código, ni se ha instalado nada. TINTOMO sigue siendo el nombre comercial provisional.

## 1. Conclusión

La base técnica se puede conservar: separación de dominio y datos, roles de accesibilidad, objetivos táctiles y contraste de texto. **Lo que falta es identidad.** La app se lee como una lista de texto con adornos, no como una experiencia de portadas.

Los cuatro problemas de mayor peso:

1. **Las portadas no protagonizan.** La mayor mide 120 dp, un tercio del ancho a 360 dp. Inicio y Explorar muestran sobre todo listas de texto.
2. **El sistema tipográfico no resiste el texto ampliado.** Con 200 % hay palabras partidas («Leyend/o»), texto que se sale de la tarjeta e iniciales fuera del avatar.
3. **Faltan respuestas visuales.** Ningún elemento pulsable cambia al tocarlo, y el amarillo significa a la vez activo, valoración, aviso y demo.
4. **No existe un lugar para recursos visuales.** No hay componente de imagen, manifiesto ni registro de procedencia.

## 2. Alcance y evidencia

Revisado: `theme/tokens.ts`, los 14 archivos de `src/components`, las 10 pantallas y la navegación.

Recorrido real en emulador (`Pixel_7`, Android 16, Expo Go), a 360 dp, con texto al 100 %, 130 % y 200 %: Inicio, Explorar, Biblioteca, Obra, Comunidad y Perfil. Las hojas de capturas están en `docs/capturas/ui-02/`.

**No cubierto:** TalkBack, navegación por teclado, móvil físico, iOS, tabletas, y pantallas de menos de 360 dp.

### Corrección de una prueba anterior

La revisión de la barra emuló 360 dp con `wm density 480`. Ese método falsea las medidas: al 100 %, el texto salía un 12,5 % más pequeño de lo real (Comunidad: 48,0 dp frente a 54,9 dp). Esta auditoría emula 360 dp con `wm size 945x2100` a la densidad nativa.

Repetida la prueba con ese método, **la barra no se recorta a 100 %, 130 % ni 200 %**. Pero el límite real no es el 115 % que se informó:

| Texto del sistema | Comunidad, medido | Tamaño real de la etiqueta |
|---|---|---|
| 100 % | 54,9 dp | 100 % |
| 130 % | 58,7 dp | 107 % |
| 200 % | 58,7 dp | 107 % |

Causa probable, sin confirmar: la barra mide 49 dp de alto y `adjustsFontSizeToFit` también encoge por altura. El comentario de `tab-label.tsx` que justifica el 115 % es inexacto; se corregirá con la solución del apartado 6.

## 3. Inventario de componentes

| Componente | Uso | Veredicto | Acción |
|---|---|---|---|
| `AppText` | Todo el texto | Reutilizar | Mantener; añadir roles nuevos |
| `Section` | Bloques con título | Reutilizar | Dar ritmo con separación propia |
| `SegmentedControl` | Vistas de Biblioteca, Comunidad, Perfil | Reutilizar | Evitar corte de línea con texto grande |
| `FilterChips` | Filtros | Mejorar | Rol de selección, estado pulsado, indicar que hay más opciones |
| `Button`, `IconButton` | Acciones | Mejorar | Estado pulsado; variante de énfasis |
| `ProgressBar` | Progreso | Mejorar | Contraste de la tinta magenta |
| `RatingStars` | Valoración | Mejorar | Escalar con el texto; tamaños |
| `Tag` | Estado, visibilidad, avisos | Mejorar | Evitar desbordes; dividir estado y aviso |
| `StatCounter` | Contadores | Mejorar | Evitar palabras partidas; reflujo |
| `EmptyState` | Vacíos | Mejorar | Admitir ilustración y acción |
| `Avatar` | Personas | Mejorar | Admitir imagen; iniciales que no se salgan |
| `Screen` | Marco de pantalla | Mejorar | Listas virtualizadas, cabecera fija en detalle |
| `DemoBanner` | Aviso demo | Mejorar | Compactar: 4 líneas al 200 % |
| `ReviewCard`, `ListCard`, `ActivityItem` | Comunidad | Mejorar | Portada primero; jerarquía |
| `ReadingCard`, `CopyCard`, `WishCard` | Biblioteca | Mejorar | Portada mayor; menos líneas y familias |
| `ProfileView` | Perfil | Mejorar | Dividir en piezas; favoritos sin texto de 11 dp |
| `GeneratedCover` | Portadas | **Sustituir** | Por `CoverArt`, con la actual como respaldo |
| `ProfileBanner` | Cabecera | **Sustituir** | 408 vistas por una imagen |
| `WorkRow` | Listas de obras | **Sustituir** | Por fila y rejilla con portada |
| `TabLabel` y barra por defecto | Navegación | **Sustituir** | Por barra propia (apartado 6) |

## 4. Pantallas y navegación

| Pantalla | Situación | Recomendación |
|---|---|---|
| Inicio | Lista de texto arriba. Las portadas de Novedades **no se pueden pulsar** | Una portada grande de lo que estás leyendo; carruseles pulsables |
| Explorar | Solo texto; barra de color en lugar de portada | Rejilla de portadas por formato |
| Biblioteca | Clara, pero contadores y dos filas de filtros empujan las obras a media pantalla | Contadores compactos; alternar lista y rejilla |
| Obra | Portada de 120 dp; secciones planas | Cabecera con portada de unos 200 dp; valoraciones y reseñas antes que ediciones |
| Comunidad | Tarjetas iguales y muy altas; portada de 44 dp | Portada y valoración como entrada; reseña después |
| Perfil | Favoritos de 59 dp con títulos de 11 dp | Favoritos como vitrina, solo portadas |
| Lista | Usa la fila sin portada | Rejilla numerada |

**Navegación.** Los detalles son pestañas ocultas: no hay transición de pila y «Volver» desaparece al desplazarse. Una `Stack` raíz con grupo `(tabs)` lo resuelve, pero exige mover archivos de `src/app`, así que necesita autorización expresa.

## 5. Limitaciones

Gravedad: **A** bloquea el sistema visual, **M** debe resolverse en UI-02, **B** mejora.

### Tipografía

| Hallazgo | Evidencia | Gravedad |
|---|---|---|
| Sin tipografía propia: se usan las genéricas del sistema, distintas en Android e iOS | `fonts` en `tokens.ts` | A |
| 5 variantes, pero 8 tamaños reales por ajustes locales (34, 28, 20, 18, 17, 15, 13, 11), más los calculados | `fontSize` en 8 archivos | M |
| Etiquetas monoespaciadas de 11 dp con espaciado 1,2: anchas y poco legibles | «Pendiente de leer» pasa a 3 líneas | A |
| Tres familias en una tarjeta de cinco líneas | `ReadingCard` | M |
| Títulos de favoritos a 11 dp, limitados al 110 % | `profile-view.tsx:96` | M |

### Espaciado y composición

| Hallazgo | Evidencia | Gravedad |
|---|---|---|
| Todo se separa igual (24 dp): no hay ritmo entre grupos | `Screen` | M |
| Sin escala de portadas: 44, 52, 59, 68, 116 y 120 dp | Varios archivos | A |
| Relleno de tarjetas desigual (8 y 16 dp) y valores sueltos (`xs + 2`, -14, -52) | Tarjetas y perfil | B |
| `radius.md` no se usa | `tokens.ts` | B |

### Pantallas pequeñas y texto ampliado

| Hallazgo | Se ve a | Gravedad |
|---|---|---|
| Palabras partidas en contadores: «Leyend/o», «Reseñ/as» | 200 % | A |
| «En tu colección» se sale de la tarjeta | 200 % | A |
| Iniciales fuera del avatar | 200 % | M |
| Metadatos cortados: «Cómic americ…» a 130 %, «Cómi…» a 200 %. Se pierde información | 130 % | M |
| Título de la portada generada sobre los puntos | 130 % | M |
| Barra al 107 %, frente a un cuerpo al 200 % | 130 % | M |
| Aviso demo de 4 líneas; Inicio sin portadas en la primera pantalla | 200 % | M |
| «Mi colección» pasa a dos líneas | 200 % | B |

Solo Favoritos adapta su tamaño al ancho. No hay diseño para tabletas, y la app está fijada en vertical.

### Accesibilidad

Bien resuelto: contraste de texto (`paper` y `paperMuted`, 6,3:1 o más), controles de 48 dp, roles, estado de selección y nombres para lectores de pantalla.

| Hallazgo | Medida | Gravedad |
|---|---|---|
| Ningún elemento pulsable tiene estado pulsado | 0 usos de `pressed` o `android_ripple` | A |
| El borde `rule` no distingue campos vacíos ni el interruptor apagado | 1,36:1 sobre `panel`; se pide 3:1 | M |
| Barra de progreso magenta poco visible | 2,84:1 sobre su pista | M |
| Iniciales sobre avatar magenta | 4,37:1 en texto pequeño; se pide 4,5:1 | M |
| El lector de pantalla anuncia un identificador interno: «reseña r1» | `profile-view.tsx:213` | M |
| El amarillo se usa para activo, valoración, aviso, acción principal y demo | Sin color de error | M |
| Textos fijos fuera de i18n | `generated-cover.tsx`, `profile-view.tsx` | B |

### Rendimiento

Cada portada generada crea unas 84 vistas y `ProfileBanner` 408. Todas las listas usan `ScrollView`. Con el catálogo real habrá que virtualizarlas.

## 6. Barra de navegación adaptable

### El problema, en cifras

Anchos medidos con texto al 100 %: Comunidad 54,9 dp, Biblioteca 46,9, Explorar 38,9, Inicio 24,8 y Perfil 23,2. Cada pestaña mide un quinto del ancho.

| Pantalla | Pestaña | Aumento máximo con Comunidad | Sin Comunidad (Biblioteca manda) | Con 4 pestañas |
|---|---|---|---|---|
| 320 dp | 64 dp | 117 % | 136 % | 146 % |
| 360 dp | 72 dp | 131 % | 154 % | 164 % |
| 393 dp | 79 dp | 143 % | 168 % | 179 % |
| 411 dp | 82 dp | 150 % | 175 % | 187 % |

Cálculo lineal sin margen. Ningún tamaño de móvil admite el 200 % con cinco etiquetas, así que un tope, sea cual sea, solo reparte el problema.

### Opciones

| Opción | Respeta el tamaño | Riesgo | Veredicto |
|---|---|---|---|
| Tope fijo (actual) | No | Texto al 107 % con el sistema al 200 % | Retirar |
| Tope calculado por ancho | Hasta donde cabe | No resuelve el 200 % | Parte de la solución |
| Solo pestaña activa con etiqueta | Sí, en la activa | Las demás dependen del icono | Parte de la solución |
| Etiquetas en dos líneas | Parcial | «Bibliote-ca» rompe palabras | Descartar |
| Pestañas nativas (`NativeTabs`) | Sin documentar | No aclara el escalado ni barras a medida | Descartar por ahora |
| Etiquetas más cortas o 4 pestañas | Eleva el umbral | Decisión de producto | Complemento opcional |

### Recomendación: barra propia con dos modos

Usar la propiedad `tabBar` de los `Tabs` actuales: no requiere dependencias.

1. **Todas las etiquetas.** Tamaño común, calculado midiendo la etiqueta más larga en tiempo real. La barra crece en altura con el texto. Así funciona con cualquier idioma o tipografía, sin constantes.
2. **Etiqueta activa.** Si el tamaño común baja de un 85 % de lo pedido, la pestaña activa se ensancha con su etiqueta al tamaño solicitado, y las demás quedan con icono. Una pulsación larga muestra el nombre, y el lector de pantalla los anuncia siempre.

Resultado previsto a 360 dp, con 2 dp de margen por lado:

| Texto del sistema | Modo | Tamaño de las etiquetas |
|---|---|---|
| 100 % y 115 % | Todas | 100 % y 115 % |
| 130 % | Todas | 124 % |
| 150 % a 200 % | Activa | Solicitado, en la activa |

A 200 %, la activa ocuparía unos 126 dp, y las otras 58 dp cada una (48 dp en una pantalla de 320 dp): el objetivo táctil se mantiene.

**Sin prototipar.** Son cálculos a partir de medidas reales; hay que validarlos en emulador. Una barra propia debe reponer lo que hoy da la biblioteca: márgenes de sistema, ocultación con teclado, roles y respuesta táctil. Las guías consultadas desaconsejan cortar o encoger etiquetas y aceptan ocultar las inactivas si no hay sitio, pero no encontré una norma oficial para texto grande, así que el modo 2 conviene probarlo con personas que usen texto ampliado.

## 7. Sistema visual propuesto

Dirección que se mantiene: oscura, editorial y elegante, con portadas protagonistas y una experiencia social de inspiración Letterboxd. De Letterboxd se toman patrones (rejillas, vitrina de favoritos, valoración junto a la obra), no su imagen. La identidad propia sale de la «imprenta nocturna» ya aprobada: tinta, papel envejecido y trama de cuatricromía.

**Principio:** la portada es el elemento de mayor tamaño de cada pantalla, y la interfaz le cede el color.

### Color

Mantener la paleta y añadir una capa de significado para que las pantallas no usen colores directamente.

| Rol | Valor | Nota |
|---|---|---|
| `surface.base`, `surface.card`, `surface.raised` | `#10141F`, `#1A2030`, `#232B40` | Sin cambios |
| `text.primary`, `text.secondary` | `#EFE7D6`, `#A7ADBD` | Sin cambios |
| `border.decorative` | `#2E3650` | Solo separadores |
| `border.control` | `#6E7896` (nuevo) | 3,21:1 o más sobre las tres superficies |
| `accent.action` | `#E2B54A` | Solo activo y acción principal |
| `accent.rating` | A decidir | Separarlo de la acción |
| `feedback.warning`, `feedback.error` | A decidir | Hoy no existe error |
| `ink.magenta` | `#E0709A` (ajuste) | 5,38:1 sobre `panel` |

### Tipografía

Dos familias, una con carácter y otra de lectura; la monoespaciada queda solo para cifras y fechas, si se conserva. Hay que incorporar los archivos con `expo-font`, ya instalado. Tamaño mínimo: 12 dp. Licencias por verificar antes de usar.

| Opción | Títulos | Texto | Carácter |
|---|---|---|---|
| A (recomendada) | Newsreader | IBM Plex Sans | Editorial literaria; la variante estrecha ayuda a la barra |
| B | Fraunces | Source Sans 3 | Más expresiva y cálida |

Comprobar acentos, ñ y macrones: «Kōfu» ya está en la demo.

| Rol | Tamaño/interlínea | Uso |
|---|---|---|
| `display` | 34/40 | Título de pantalla |
| `headline` | 26/32 | Título de obra y perfil |
| `title` | 20/26 | Secciones |
| `cardTitle` | 17/22 | Sustituye los 17 y 18 sueltos |
| `body` | 16/24 | Lectura de reseñas |
| `meta` | 14/20 | Autores, fechas |
| `label` | 12/16 | Estados, sin espaciado amplio |

### Portadas

| Token | Ancho a 360 dp | Uso |
|---|---|---|
| `cover.thumb` | 56 dp | Actividad, filas densas |
| `cover.card` | 88 dp | Tarjetas de Biblioteca y reseñas |
| `cover.grid` | 104 dp | Rejilla de 3 columnas |
| `cover.feature` | 200 dp | Obra y portada destacada de Inicio |

Los tamaños se calculan por columnas, no con cifras fijas, para que funcionen en otras pantallas.

### Estados y movimiento

Definir pulsado, seleccionado, desactivado, cargando, error y vacío para cada control. Movimiento escaso, con una sola transición de portada entre lista y obra, respetando la opción de reducir movimiento. `react-native-reanimated` ya está instalado.

## 8. Estructura para recursos visuales generados con IA

Hoy no hay ningún `Image` en la app. `Work` solo guarda una tinta, y `react-native-svg` y `expo-image` no están instalados, así que los recursos deben entregarse como PNG o WebP. Si más adelante hicieran falta vectores, esa dependencia se decidiría aparte.

### Carpetas propuestas

```
design/recursos/                 No entra en la app
  briefs/<id>.md                 Encargo de cada pieza
  masters/<id>/                  Original, variantes y metadatos
mobile/assets/visual/            Solo lo aprobado y optimizado
  brand/  covers/  banners/  avatars/  textures/  empty/  onboarding/
mobile/src/visual/
  manifest.ts                    Catálogo de recursos
  art.ts                         Resolver un id a una imagen
docs/RECURSOS_VISUALES.md        Registro de procedencia
```

Incorporar una pieza nueva sería: copiar el archivo a su carpeta, añadir una entrada y aprobarla. Ninguna pantalla cambia, porque piden un `id` y un rol, no una ruta. Metro exige `require` estáticos, por eso el manifiesto; se puede generar con un script Node.

### Ficha de cada recurso

```ts
{
  id: 'cover-demo-faro-de-papel',
  role: 'cover',
  source: require('../../assets/visual/covers/...webp'),
  width: 800, height: 1128,
  focalPoint: { x: 0.5, y: 0.4 },
  altKey: 'art.coverFaro',          // texto alternativo en i18n
  provenance: {
    origin: 'ai-generated',
    tool: '...', toolVersion: '...', termsCheckedOn: '2026-11-06',
    author: 'responsable creativo',
    briefId: '...',
    humanEdits: '...',
    similarityReviewed: true,
  },
  status: 'approved',               // draft | approved | rejected
}
```

Una prueba automática impediría publicar un recurso sin ficha completa, sin texto alternativo o sin aprobar.

### Prioridad de portada

`CoverArt` resolverá siempre en este orden:

1. Portada real con derechos documentados por fuente. Hoy ninguna.
2. Arte original, solo para obras ficticias de la demo o piezas editoriales.
3. Cubierta tipográfica generada, siempre disponible.

**El arte de IA nunca se presentará como portada de una obra real.** Una lectora o un lector creería que es la edición de verdad, y los derechos de cubierta son independientes.

### Especificación de entrega

| Rol | Proporción | Máster | En la app | Primera tanda |
|---|---|---|---|---|
| Portada demo | 1:1,41 | 1600×2256 | 800×1128 WebP | 12 (las obras demo) |
| Cabecera de perfil | 3:1 | 2160×720 | 1080×360 WebP | 3–5 |
| Avatar demo | 1:1 | 1024×1024 | 256×256 WebP | 5 |
| Textura de trama o papel | Repetible | 1024×1024 | 512×512 WebP | 3 |
| Ilustración de vacío | 4:3, fondo transparente | 1600×1200 | 800×600 PNG/WebP | 4–6 |
| Bienvenida | 9:16 | 1440×2560 | 1080×1920 WebP | 3 |
| Icono y logotipo | 1:1 | Vector | Según Android e iOS | Tras decidir el nombre |

Reglas para las piezas: dejar el centro de la portada libre de texto incrustado; legible a 56 dp; zona segura del 10 %; sin marcas, logotipos ni personajes existentes; no pedir el estilo de artistas concretos; paleta compatible con la tinta azul de fondo.

### Cautelas legales

Pendiente de revisión jurídica; esto no es asesoramiento.

- **Transparencia (AI Act, art. 50, en vigor desde el 2 de agosto de 2026).** Según las fuentes consultadas, publicar ilustraciones no realistas no parece exigir aviso, porque la obligación de quien publica se centra en los deepfakes. Avatares demo fotorrealistas sí podrían entrar. Conservar las marcas y metadatos que incorpore la herramienta en los másteres.
- **Autoría.** No he podido verificar el criterio español y europeo. Es un riesgo sobre todo para **logotipo e icono**: conviene que la versión final tenga intervención humana y comprobar la marca junto con el nombre.
- **Condiciones de la herramienta.** Revisar el uso comercial y anotar la fecha de revisión en cada ficha.

## 9. Decisiones para aprobar

1. Dirección y principio de portada protagonista.
2. Opción tipográfica A o B.
3. Capa de color semántica y color de valoración.
4. Barra de dos modos, y si además se acortan etiquetas o se pasa a 4 pestañas.
5. Autorizar la `Stack` raíz, que mueve archivos.
6. Estructura de recursos y especificación de entrega.
7. Si `expo-image` entra más adelante. Hoy no es necesario para recursos locales.
8. Si se prepara una compilación nativa: incrustar fuentes la requiere, y falta un JDK actual. En Expo Go se pueden cargar en tiempo de ejecución.

## 10. Orden propuesto tras la aprobación

1. Tokens semánticos, tipografía y estados, con las correcciones de accesibilidad.
2. Prototipo de la barra y validación en emulador.
3. `CoverArt` y manifiesto, con la cubierta actual como respaldo.
4. Rediseño de Obra e Inicio como pantallas de referencia.
5. Traslado a Biblioteca, Comunidad y Perfil.
6. Incorporación de los recursos del responsable creativo.

Criterio de salida sugerido: sin texto cortado, partido ni desbordado a 360 dp con 200 %; 3:1 en controles; TalkBack probado; portadas protagonistas en cada pantalla.

## Fuentes

- [W3C: 1.4.4 Resize Text](https://www.w3.org/WAI/WCAG21/Understanding/resize-text)
- [W3C: 1.4.11 Non-text Contrast](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html)
- [W3C: WCAG2ICT, aplicación fuera de la web](https://www.w3.org/TR/wcag2ict-22/)
- [Android: FontScaleConverter](https://developer.android.com/reference/android/content/res/FontScaleConverter)
- [SAP Fiori para Android: barra de navegación M3](https://www.sap.com/design-system/fiori-design-android/v25-8/components/m3-standard-components/navigation-bar/usage) (fuente secundaria)
- [Material: Bottom navigation](https://material.io/components/bottom-navigation) (versión anterior a M3)
- [Expo: Native tabs](https://docs.expo.dev/versions/latest/sdk/router/native-tabs.md)
- [Expo: Custom fonts](https://docs.expo.dev/guides/using-custom-fonts)
- [Guía práctica del artículo 50 del AI Act](https://artificialintelligenceact.eu/?p=6131) (fuente secundaria)
