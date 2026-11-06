# UI-02A — Recursos originales para producción externa

Fecha: 2026-11-06. Estado: **encargo propuesto**. No se ha generado, descargado ni añadido ningún recurso. Destinatario: director creativo.

Completa la estructura del apartado 8 de [UI_02_AUDITORIA_VISUAL.md](UI_02_AUDITORIA_VISUAL.md). Esta especificación sustituye su tabla de entrega: las portadas pasan a 2:3.

## 1. Reglas para todas las piezas

**Originalidad**

- Ninguna marca, logotipo, personaje, portada o título comercial existente.
- `docs/referencias/tintomo_referencia_visual.png` contiene material protegido: **no usarla como imagen de entrada** ni como referencia de estilo en un generador. Sirve como guía de tono, descrita con palabras.
- No pedir el estilo de artistas, dibujantes o editoriales concretos.
- Personajes inventados; ninguna persona real reconocible.
- El arte nunca se presenta como portada de una obra real.

**Composición**

- Sin texto incrustado: rompe la traducción y la accesibilidad. Excepción: títulos de portadas ficticias, si el director creativo lo prefiere.
- Paleta oscura compatible con `#0B0F12`, sin competir con el acento `#E9B15F`.
- Comprobar cada pieza al tamaño real en la app, no solo a pantalla completa.

**Dirección de arte**

«Imprenta nocturna»: tinta, papel envejecido, trama de cuatricromía y luz de lámpara. Dramática y editorial, de grano visible, con variedad de estilos por formato para que las obras demo no parezcan salidas de la misma mano.

## Primera tanda y cómo se incorpora

Producto ha previsto **seis cubiertas, una cabecera y dos avatares**. La interfaz ya está lista en `mobile/src/visual/`: el manifiesto está vacío porque no existe ninguna imagen.

Propuesta para la primera tanda, por visibilidad en Inicio y Perfil:

| Pieza | Sujeto |
|---|---|
| Cubiertas | d3 El último tranvía de Kōfu, d8 Noche de grúas, d1 La cartógrafa de tinta, d2 Mareas de óxido, d5 Faro de papel, d9 El herbario mudo |
| Cabecera | u1 Inés Arrieta |
| Avatares | u1 Inés Arrieta y u2 Bruno Salas |

Para incorporar una pieza: copiarla a `mobile/assets/visual/<rol>/`, añadir su entrada con `require` estático y `subject` en `manifest.ts`, y el texto alternativo en `strings.art`. `CoverArt`, `Avatar` y la cabecera de perfil la muestran solos. Un recurso sin aprobar, sin procedencia, o con arte original sobre una obra real se ignora, y una prueba lo marca.

## 2. Resumen y prioridad

| Prioridad | Grupo | Piezas | Necesario para |
|---|---|---|---|
| **1** | Portadas demo | 12 | Etapa B5 |
| **1** | Destacados de Inicio | 3 | Etapa B5 |
| **1** | Cabeceras de perfil | 5 | Etapa B7 |
| **1** | Avatares demo | 5 | Etapa B7 |
| **2** | Texturas | 3 | Etapa B3 |
| **2** | Ilustraciones de estados | 7 | Etapas B5 a B8 |
| **3** | Marca e icono | 6 | Tras decidir el nombre |
| **3** | Bienvenida | 3 | Sin pantalla aún |
| **3** | Ficha de Google Play | 1 | Antes de publicar |
| **Futuro** | Vídeo y audio | 3 | Promoción |

## 3. Fichas de imagen

### 3.1 Portadas demo

| Campo | Especificación |
|---|---|
| Finalidad | Sustituir las cubiertas generadas en las 12 obras ficticias de `demo-catalog.ts` |
| Máster | 1600×2400 px |
| En la app | 800×1200 px |
| Relación | 2:3 |
| Formato | Máster PNG; entrega WebP calidad 80, objetivo 120 KB o menos |
| Transparencia | No |
| Variaciones | Una por obra. Títulos: `demo-catalog.ts`. Estilo acorde a su formato: manga, americano, europeo o novela gráfica |
| Composición | Motivo legible a 40 dp de ancho. Margen seguro del 5 % por lado. Si lleva título, en el tercio superior |
| Integración | `CoverArt` resuelve por `artId`; `Image` de React Native, `resizeMode="cover"` |

### 3.2 Destacados de Inicio

| Campo | Especificación |
|---|---|
| Finalidad | Imagen principal del bloque destacado |
| Máster | 2160×1800 px |
| En la app | 1080×900 px |
| Relación | 6:5 |
| Formato | PNG; WebP, objetivo 250 KB o menos |
| Transparencia | No |
| Variaciones | 3 piezas, ligadas a obras demo |
| Composición | Foco en el tercio superior. **El 40 % inferior debe ser oscuro y tranquilo**, porque lleva texto sobre degradado. Sin detalles importantes en los bordes |
| Integración | `HeroFeature`; `ImageBackground` con degradado y punto focal en el manifiesto |

### 3.3 Cabeceras de perfil

| Campo | Especificación |
|---|---|
| Finalidad | Cabecera opcional del perfil |
| Máster | 2160×720 px |
| En la app | 1080×360 px |
| Relación | 3:1 |
| Formato | PNG; WebP, objetivo 100 KB o menos |
| Transparencia | No |
| Variaciones | 5 escenas, una por usuario demo: escritorio nocturno, librería, tren, estudio, azotea |
| Composición | Sin caras ni foco en el **cuarto inferior izquierdo**, donde se superpone el avatar. Ni en el borde inferior, que se funde con el fondo |
| Integración | `ProfileHeader`; `Image`, `resizeMode="cover"` |

### 3.4 Avatares demo

| Campo | Especificación |
|---|---|
| Finalidad | Representar a los 5 usuarios ficticios |
| Máster | 1024×1024 px |
| En la app | 256×256 px |
| Relación | 1:1 |
| Formato | PNG; WebP, objetivo 30 KB o menos |
| Transparencia | No: fondo sólido, y el recorte circular lo hace la app |
| Variaciones | 5 retratos ilustrados, diversos en edad, género y estilo. **No fotorrealistas** |
| Composición | Rostro en el 60 % central; legible a 32 dp |
| Integración | `Avatar` con `source` opcional; si falta, iniciales |

### 3.5 Texturas

| Campo | Especificación |
|---|---|
| Finalidad | Trama de impresión en portadas de respaldo y esqueletos; grano de papel |
| Máster | 1024×1024 px |
| En la app | 512×512 px |
| Relación | 1:1, repetible sin juntas |
| Formato | PNG |
| Transparencia | Sí en la trama; no en el papel |
| Variaciones | Trama fina, trama gruesa y papel oscuro |
| Composición | Sin elementos reconocibles; en escala de grises para teñir desde código |
| Integración | `Image` con `tintColor`; reduce 84 vistas por portada a una imagen. `resizeMode="repeat"` |

### 3.6 Ilustraciones de estados

| Campo | Especificación |
|---|---|
| Finalidad | Primer uso vacío y error |
| Máster | 1600×1200 px |
| En la app | 800×600 px |
| Relación | 4:3 |
| Formato | PNG; WebP con alfa, objetivo 80 KB o menos |
| Transparencia | **Sí** |
| Variaciones | 7: lecturas vacías, colección vacía, deseados vacíos, Siguiendo vacío, sin listas, sin conexión y error general |
| Composición | Objeto único centrado, sin figuras humanas, con trama y luz cálida. Se mostrará a unos 200 dp |
| Integración | `EmptyState` con `artId`; ilustración decorativa, oculta al lector de pantalla |

### 3.7 Marca e icono

Depende del nombre definitivo. Se recomienda usar la IA para explorar y que **la versión final sea un vector trabajado a mano**: da calidad a tamaño pequeño y reduce el riesgo de autoría.

| Pieza | Dimensiones | Formato | Transparencia | Composición |
|---|---|---|---|---|
| Logotipo | Vector | SVG, y PNG 2048 px | Sí | Horizontal y símbolo solo; versión clara |
| Icono iOS | 1024×1024 | PNG | No | Cuadrado completo, sin esquinas redondeadas |
| Android, primer plano | 1024×1024 | PNG | Sí | Motivo dentro de los 66/108 centrales (61 %) |
| Android, fondo | 1024×1024 | PNG | No | Mismo tamaño que el primer plano |
| Android, monocromo | 1024×1024 | PNG | Sí | Silueta de un color |
| Arranque | 1024×1024 | PNG | Sí | Símbolo centrado sobre `#0B0F12` |

**Integración:** rutas en `app.json`, en `android.adaptiveIcon` e `icon`, y plugin `expo-splash-screen`. Expo Go no los muestra: requieren compilación nativa para comprobarse. El nombre técnico no cambia.

### 3.8 Bienvenida

Aún no existe esta pantalla: añadirla necesita autorización aparte.

| Campo | Especificación |
|---|---|
| Finalidad | Tres pantallas de presentación |
| Máster / app | 1440×2560 px / 1080×1920 px |
| Relación | 9:16 |
| Formato | PNG; WebP, objetivo 300 KB o menos |
| Transparencia | No |
| Variaciones | Descubrir, registrar y compartir |
| Composición | Motivo en el 55 % superior; 45 % inferior oscuro para texto de la app |
| Integración | `ImageBackground` a pantalla completa, con texto nativo |

### 3.9 Ficha de Google Play

| Pieza | Especificación |
|---|---|
| Gráfico de funciones | 1024×500 px, JPEG o PNG de 24 bits, **sin alfa**. Sin marcos de dispositivo ni insignias |
| Icono | 512×512 px, PNG de 32 bits, 1024 KB como máximo, cuadrado completo |
| Capturas | **No generar con IA**: deben salir de la app real. Al menos 4 en 9:16, de 1080 px como mínimo |

Requisitos a confirmar en Play Console antes de publicar.

## 4. Vídeo y audio

El proyecto no tiene `expo-video` ni `expo-audio`. **No se propone vídeo ni audio dentro de la app:** añadiría dependencias, peso y consumo, sin aportar a la experiencia actual. Si producto lo quiere, se decide aparte.

| Recurso | Finalidad | Especificación | Restricciones | Integración |
|---|---|---|---|---|
| Vídeo promocional | Ficha de Play y redes | 1920×1080, 16:9, H.264 MP4, 30–45 s; versión 9:16 para redes | Mostrar capturas reales de la app; sin material comercial | Enlace externo; no entra en la app |
| Pieza de marca animada | Redes | 1080×1080, 3–5 s, MP4 | Tras aprobar el logotipo | No entra en la app |
| Identidad sonora | Vídeo | WAV 48 kHz, 24 bits; 2–3 s y pista de 30–45 s | Música original; revisar las condiciones de la herramienta | No entra en la app |

Las animaciones de interfaz, si hacen falta, se hacen con `react-native-reanimated`, ya instalado.

## 5. Flujo de trabajo

1. **Encargo:** ficha en `design/recursos/briefs/`.
2. **Generación:** el director creativo trabaja con sus herramientas.
3. **Revisión:** originalidad, similitud con obras conocidas y condiciones de la herramienta.
4. **Máster:** se guarda sin eliminar metadatos en `design/recursos/masters/`. Conviene decidir si van al repositorio, por su peso.
5. **Optimización:** tamaño y formato de entrega.
6. **Registro:** entrada en el manifiesto y en `docs/RECURSOS_VISUALES.md`.
7. **Aprobación:** producto. Solo entonces entra en `mobile/assets/visual/`.

**Nombres:** `<rol>-<id>-v01.webp`, en minúsculas y sin espacios. Ejemplo: `cover-faro-de-papel-v02.webp`.

**Peso:** las piezas de prioridad 1 y 2 sumarían unos 3,5 MB según los objetivos anteriores. Es una estimación, a medir con los archivos reales.

## 6. Integración en React Native

Sin dependencias nuevas: `Image` e `ImageBackground` de React Native.

```
mobile/assets/visual/{covers,heroes,banners,avatars,textures,empty,brand}/
mobile/src/visual/manifest.ts   Fichas, con require estático
mobile/src/visual/art.ts        getArt(id) → imagen, medidas y punto focal
```

- Los componentes piden `artId`; si no hay recurso, usan el respaldo. **La app funciona sin ninguna pieza**, así que producción e implementación pueden avanzar en paralelo.
- `expo-image` añadiría caché y transiciones cuando lleguen imágenes remotas. No hace falta para recursos locales.
- Una prueba comprobará que cada recurso tiene ficha completa, texto alternativo si lo necesita, y estado aprobado.

Campos implementados: `id`, `role`, `subject`, `source`, `width`, `height`, `altKey`, `provenance` (origen, autoría, herramienta, revisión de derechos y de similitud) y `status`. El punto focal y el resto del registro se añadirán cuando se usen.

## 7. Cautelas legales

Pendiente de revisión jurídica; esto no es asesoramiento.

- **AI Act, art. 50:** según las fuentes consultadas, las ilustraciones no realistas no parecen exigir aviso a quien publica; un contenido que parezca auténtico sí podría. Por eso los avatares no deben ser fotorrealistas.
- **Marcado:** conservar en los másteres las marcas o metadatos que incorpore la herramienta. Las versiones optimizadas pueden perderlos.
- **Autoría:** el criterio español y europeo no está verificado. Afecta sobre todo a logotipo e icono, también en lo relativo a su registro como marca.
- **Condiciones de uso:** comprobar el uso comercial de cada herramienta y anotar la fecha.

## Fuentes

- [Expo: icono y pantalla de arranque](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/)
- [Android: iconos adaptativos](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive)
- [Google Play: recursos de vista previa](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en)
- [Google Play: especificación del icono](https://developer.android.com/distribute/google-play/resources/icon-design-specifications)
- [Guía práctica del artículo 50 del AI Act](https://artificialintelligenceact.eu/?p=6131) (fuente secundaria)
