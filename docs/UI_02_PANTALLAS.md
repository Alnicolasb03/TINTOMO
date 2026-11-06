# UI-02A — Especificación de pantallas

Fecha: 2026-11-06. Estado: **propuesta para aprobación**. No se ha modificado ninguna pantalla.

Usa los tokens y componentes de [UI_02_SISTEMA_VISUAL.md](UI_02_SISTEMA_VISUAL.md). Los esquemas son orientativos, a 360 dp.

**Regla de alcance.** Se rediseña lo que ya existe. Una función que no existe no se dibuja como si funcionara.

| Elemento visto en la referencia | Decisión |
|---|---|
| Lupa y búsqueda | No mostrar: llegará con el catálogo |
| Campana | No mostrar |
| «Para ti», «Recomendado» | No mostrar: el MVP excluye el recomendador |
| «Ver todo» | Solo si existe la pantalla de destino |
| Menú «⋮» en filas | No mostrar hasta tener acciones |
| «Me gusta» y comentarios | No mostrar |
| Cifras como «12,4K valoraciones» | Solo con datos reales o marcadas como demo |

## Inicio

**Objetivo.** Volver a lo que estás leyendo y ver qué hay de nuevo, sin una lista de texto.

```
┌────────────────────────────────┐
│ TINTOMO                 [DEMO] │  Cabecera de 56 dp
├────────────────────────────────┤
│                                │
│        IMAGEN DESTACADA        │  HeroFeature, 6:5
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│  Degradado
│ NOVEDAD                        │
│ Faro de papel                  │  heroTitle
│ Marta Bellver · Cómic europeo  │
├────────────────────────────────┤
│ Sigues leyendo                 │  sectionTitle
│ ┌──┐ El último tranvía de Kōfu │  ProgressRow
│ │  │ Tomo 4 de 12 ▓▓▓▓░░░░     │
│ └──┘                           │
│ ┌──┐ Noche de grúas            │
│ │  │ Página 62 de 148 ▓▓░░░░   │
│ └──┘                           │
├────────────────────────────────┤
│ Novedades de ejemplo           │
│ ┌────┐┌────┐┌────┐┌────┐       │  Shelf, 4 columnas (76 dp)
│ └────┘└────┘└────┘└────┘       │
│ Título Título Título Título    │
├────────────────────────────────┤
│ De quienes sigues              │  2–3 ActivityRow
├────────────────────────────────┤
│ Listas para explorar           │  ListCard en estante
└────────────────────────────────┘
```

| Bloque | Especificación |
|---|---|
| Cabecera | Marca a la izquierda, etiqueta DEMO a la derecha; sustituye al banner actual |
| Destacado | Una pieza; pulsable. Arte original solo para una obra demo |
| Sin destacado | Se omite el bloque; el resto sube |
| Sigues leyendo | Hasta tres filas. Si no hay, el bloque desaparece |
| Novedades | Todas las portadas se pueden pulsar, algo que hoy no ocurre |
| Actividad | Solo lo público; mismo filtro que Comunidad |

**Texto ampliado.** Estante de 3 columnas en nivel Grande y 2 en Máximo. El destacado conserva la imagen, y el texto pasa debajo si no cabe en el degradado.

**Sin arte con derechos.** En producción, el destacado no puede usar imagen de una obra real sin licencia. Alternativas: arte editorial propio sin personajes, o portada con derechos documentados.

## Biblioteca

**Objetivo.** Tres preguntas distintas con tres respuestas distintas.

| Vista | Pregunta | Entidad | Contadores | Nunca muestra |
|---|---|---|---|---|
| **Mis lecturas** | ¿Qué leo? | `ReadingLog` | Por estado de lectura | Ejemplares ni deseados como cifra |
| **Mi colección** | ¿Qué tengo? | `Copy` | Físico y digital | Estados de lectura como cifra |
| **Deseados** | ¿Qué quiero adquirir? | `WishlistEntry` | Total | Progreso ni estados |

**Cambio:** Deseados pasa de filtro de Mi colección a vista propia. Hoy convive con los ejemplares, aunque un deseado no es un ejemplar. Se rechaza el recuadro «Deseados» de la referencia, situado entre las estadísticas de lectura.

Se ahorra altura uniendo contadores y filtros: hoy se repiten las mismas cifras, y la primera tarjeta empieza a unos 520 dp de los 800 de altura.

### Mis lecturas

```
┌────────────────────────────────┐
│ Biblioteca              [DEMO] │
│ Mis lecturas  Mi colección  Deseados
│ ───────────                    │
│ [Todas 9] Leyendo 2 Pendientes 2 Leídas 3 ›
│ Formato: Todos ▾               │
├────────────────────────────────┤
│ ┌──┐ El último tranvía de Kōfu │  ProgressRow
│ │  │ Aoi Hanamura · Manga      │
│ │  │ Leyendo · Tomo 4 de 12    │
│ └──┘ ▓▓▓▓▓░░░░░░░              │
│ ─────────────────────────────  │
│ ┌──┐ El herbario mudo          │
│ │  │ Clara Sanz · Novela gráfica
│ └──┘ Leído                     │
└────────────────────────────────┘
```

- Los chips son a la vez cifra y filtro. En pausa y Abandonado siguen disponibles, al final de la fila.
- Formato pasa a un único control, que abre una hoja.
- Fila de 56 dp de portada; la primera aparece a unos 230 dp (estimación).
- Propiedad y deseo no se muestran aquí como estado. Solo una marca discreta con texto, como hoy, y en una línea aparte, para no confundirlos con la lectura.

### Mi colección

```
┌────────────────────────────────┐
│ Mis lecturas  Mi colección  Deseados
│               ────────────     │
│ [Todo 6] Físico 5 Digital 1    │
│ Formato: Todos ▾          ▦ ☰  │
├────────────────────────────────┤
│ ┌─────┐ ┌─────┐ ┌─────┐        │  CopyTile, 3 columnas
│ │     │ │     │ │     │        │  104 dp
│ └─────┘ └─────┘ └─────┘        │
│ Tomo 1  Integral Tomo 2        │
│ Físico  Físico   Digital       │
└────────────────────────────────┘
```

- Rejilla por defecto: una estantería es visual.
- Un ejemplar es una **edición**, así que muestra el título de la edición. Un recopilatorio lleva su marca.
- El soporte va con icono y texto.
- Alternar entre rejilla y lista está aquí porque la colección es la vista que más puede crecer. Cambiar de vista es una mejora de UI-02B, a confirmar.

### Deseados

```
┌────────────────────────────────┐
│ Mis lecturas  Mi colección  Deseados
│                             ───│
│ Quieres adquirirlos. No cuentan
│ como ejemplares ni como lecturas.
│ 2 obras · Formato: Todos ▾     │
├────────────────────────────────┤
│ ┌──┐ Sótano azul               │  WishRow
│ │  │ Cualquier edición         │
│ └──┘                           │
└────────────────────────────────┘
```

Sin barra de progreso ni estado. Texto aclaratorio breve. Convertir un deseado en ejemplar sería una función nueva: no entra en UI-02B.

### Obra (dependencia)

Sustituir «En mi biblioteca» por tres indicadores separados: **Lectura**, **Ejemplares** y **Deseado**. Cada uno muestra su estado por separado.

## Perfil

**Objetivo.** La identidad lectora de una persona, de un vistazo.

```
┌────────────────────────────────┐
│░░░░░░░░ CABECERA 3:1 ░░░░░░░░░░│  120 dp, opcional
│▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒│
│ ╭───╮              [Editar perfil]
│ │ IA│                          │  Avatar de 96 dp
│ ╰───╯                          │
│ Inés Arrieta                   │  screenTitle
│ @ines_demo                     │  meta
│ Leo de noche y subrayo viñetas.│  body
│                                │
│ 3 Seguidores   2 Seguidos      │
├────────────────────────────────┤
│ Sus cinco imprescindibles      │
│ ┌───┐┌───┐┌───┐┌───┐┌───┐      │  FavoritesShelf, 60 dp
│ └───┘└───┘└───┘└───┘└───┘      │
├────────────────────────────────┤
│ 3 Leídas  2 Leyendo  2 Reseñas  4,0 Media
├────────────────────────────────┤
│ Actividad  Listas  Reseñas  Colección
│ ─────────                      │
│ ...                            │
└────────────────────────────────┘
```

| Bloque | Especificación |
|---|---|
| Cabecera | Imagen original o color sólido. Sin cabecera, el avatar sube; sin hueco vacío |
| Avatar | 96 dp con anillo; es lo primero que se ve |
| Acción | Propio: Editar perfil. Ajeno: Seguir o Siguiendo |
| Biografía | Completa, sin cortar |
| Favoritos | Solo portadas, en orden. Sin títulos de 11 dp. El orden es visible y el lector de pantalla anuncia «1. Título» |
| Favoritos vacíos | Propio: invitación a elegirlos. Ajeno: se omite el bloque |
| Estadísticas | Sin caja. En perfil ajeno, solo lo público, como hoy |
| Pestañas | Actividad, Listas, Reseñas y Colección. Colección solo aparece si quien mira puede verla |
| Listas | Fila con portada, título, número de obras y visibilidad, como en la referencia |

### Propio y ajeno

| Elemento | Propio | Ajeno |
|---|---|---|
| Acción | Editar perfil | Seguir |
| Selector de visibilidad | Sí | No |
| Contenido privado | Sí, con indicador | Nunca |
| Colección | Con su estado | Solo si la comparte |
| Estadísticas | Completas | Solo lo público |

La ubicación y la fecha de alta de la referencia no se incluyen: no están en el modelo y la primera expone un dato personal.

**Texto ampliado.** Estadísticas en 2×2. Las pestañas se desplazan en horizontal. Favoritos: se mantienen las cinco portadas en fila, porque no llevan texto.

## Comunidad (adaptación posterior)

Se aplicará en la etapa B8. No cambia su lógica de visibilidad: ante la duda, se sigue ocultando.

```
┌────────────────────────────────┐
│ Comunidad               [DEMO] │
│ Siguiendo     Explorar         │
├────────────────────────────────┤
│ (BS) Bruno Salas · 3 nov  ┌──┐ │  ReviewItem
│ Faro de papel             │  │ │  Miniatura a la derecha
│ ★★★★★                     └──┘ │
│ Esta reseña revela parte de la │
│ trama.  [Mostrar reseña]       │
│ Público · ⚠ Spoilers           │
│ ─────────────────────────────  │
│ (BS) Bruno Salas · 2 nov       │  ListCard
│ ┌────────────────────────────┐ │
│ │ ▯▯▯▯  Para recomendar      │ │
│ │       en la librería       │ │
│ │       4 obras · Público    │ │
│ └────────────────────────────┘ │
└────────────────────────────────┘
```

| Cambio | Detalle |
|---|---|
| Reseñas | Pasan de caja a fila con separador: más densidad |
| Miniatura | A la derecha, como en la referencia, 56 dp |
| Spoiler | Aviso en `feedback.warning`, ya no comparte color con la acción |
| Listas | Único elemento con caja |
| Actividad | Filas compactas |
| Explorar | Reseñas y listas, con estante de listas |
| Etiqueta | Valorar acortar a «Social» en la barra; el título de pantalla puede seguir siendo «Comunidad» |

Sin «me gusta», comentarios ni mensajería.

## Accesibilidad común

- Orden de lectura igual al visual; títulos con rol de encabezado.
- Cada portada pulsable anuncia título y estado, sin «cubierta generada de».
- Identificadores internos fuera de los nombres accesibles: hoy se oye «reseña r1».
- Los chips anuncian cifra y selección.
- Toda pantalla se comprueba a 100 %, 130 % y 200 %, y con TalkBack.
