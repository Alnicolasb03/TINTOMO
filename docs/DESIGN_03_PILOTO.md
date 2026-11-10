# DESIGN-03A — Piloto «Biblioteca nocturna» en Inicio y Biblioteca

Actualizado: 2026-11-10. Especificación de partida: `docs/TINTOMO_DESIGN_03_BIBLIOTECA_NOCTURNA.md`. El encargo la cita como `DESIGN_03_BIBLIOTECA_NOCTURNA.md`; se ha mantenido el nombre del archivo recibido.

## 1. Alcance

- **Rediseñadas:** Inicio y Biblioteca.
- **Sin cambios:** Explorar, Social, Perfil, fichas, rutas, iconos, acciones y datos demo.
- **Barra inferior:** sin cambios de forma; solo adopta la paleta B cuando la pestaña activa es Inicio o Biblioteca, para no mezclar paletas en una misma pantalla.

## 2. Sistema B

`mobile/src/theme/nocturne.ts`, separado de `tokens.ts`. Las pantallas sin migrar no lo importan; lo comprueba una prueba.

| Token | Valor | Contraste medido (lienzo / superficie / elevado) |
|---|---|---|
| `bg.canvas` | `#0E1819` | — |
| `bg.surface` | `#192729` | — |
| `bg.raised` | `#26383A` | — |
| `text.primary` | `#F2EBDD` | 15,2 / 13,0 / 10,4 |
| `text.secondary` | `#B8C8C2` | 10,4 / 8,9 / 7,1 |
| `accent.primary` (menta) | `#9CD1BE` | 10,6 / 9,0 / 7,2 |
| `accent.warm` | `#D8B075` | 8,9 / 7,6 / 6,1 |
| `status.success / warning / error` | `#A8D9AE` / `#F1C78A` / `#E8A4A0` | ≥ 6,0 en todas |
| `line.subtle` | `#35494A` | 1,9 / 1,6 / 1,3: **solo decorativo** |
| `line.control` (**añadido**) | `#6F8A86` | 4,9 / 4,2 / 3,3 |
| Texto oscuro sobre menta | `#0E1819` | 10,6 |

**Ajuste justificado.** La especificación usa `border.subtle` también para «contornos útiles». A 1,3–1,9:1 no basta para el contorno de un control (WCAG 1.4.11 pide 3:1), así que se añadió `line.control` para chips y el indicador DEMO. `line.subtle` queda para separadores.

**Tipografía.** Newsreader para la marca (19 sp), la pantalla (26), la sección (20), el título de obra (17, o 15 bajo portadas de estante) y las citas. IBM Plex Sans para lo funcional: cuerpo 15, metadatos 13, etiquetas 12. Sin tope de escala.

**Retícula.** Márgenes de 16 dp hasta 399 dp de ancho y de 20 dp desde 400. Espaciado 4/8/12/16/24/32.

## 3. Pantallas

### Inicio
1. Cabecera compacta: TINTOMO y una píldora DEMO pequeña, con el aviso completo en el nombre accesible.
2. **Continúa leyendo:** filas separadas por un filete, sin cajas, con portada de 72 dp, título, autoría · sección, barra fina y progreso en texto.
3. **Novedades**, con selector Cómics / Manga. Leyenda: «Ejemplo con obras ficticias: aún no hay ninguna fuente de novedades conectada». No se inventan fechas ni novedades.
4. **Descubre:** la selección editorial fija de la demo, con un filete cálido en lugar de una caja y el aviso «No es una recomendación personalizada».
5. Notas de demo y de cubiertas provisionales al final.

### Biblioteca
- **Cabecera:** título, pestañas Mis lecturas · Mi colección · Deseados (subrayado menta y peso medio en la activa) y una línea de explicación, que pasa al final con texto ampliado.
- **Filtros compactos:** el seleccionado lleva fondo elevado, borde menta y **marca de verificación**, para no depender del color.
- **Mis lecturas:** filas con separador, estado con icono y texto, barra y cifra de progreso, y propiedad o deseo solo si existen.
- **Mi colección:** rejilla de dos portadas con el título de la **edición**; filas con texto ampliado.
- **Deseados:** filas con el objetivo de adquisición («Deseas: …») en tono cálido y, aparte, el estado de lectura si lo hay. Se mantienen separados «Pendiente de leer» y «Deseado adquirir».
- **Estado:** vista y filtros viven en la pantalla, como en UI-02B3. Se conservan al abrir una ficha, al volver y al cambiar de pestaña.

## 4. Componentes

| Archivo | Contenido |
|---|---|
| `theme/nocturne.ts` | Tokens, escala tipográfica y márgenes |
| `components/nocturne/n-text.tsx` | Texto con la escala B |
| `components/nocturne/n-screen.tsx` | `NScreen` (lienzo, márgenes y cabecera), `NHeader` y `NPress` (pulsado con tono menta) |
| `components/nocturne/n-controls.tsx` | `NSection`, `NTabs`, `NChips`, `NProgress`, `NLabel` y `NDivider` |
| `components/nocturne/n-works.tsx` | `NContinueRow`, `NReadingRow`, `NCopyTile`, `NCopyRow`, `NWishRow`, `NWorkTile`, `NEditorial` y `NStatus` |
| `app/(tabs)/index.tsx`, `app/(tabs)/biblioteca.tsx` | Pantallas del piloto, con la misma lógica de datos |
| `components/navigation/adaptive-tab-bar.tsx` | `tabBarPalette`: paleta B solo en Inicio y Biblioteca |

Se reutilizan sin cambios `CoverArt` (imagen, respaldo y error), los repositorios y el dominio. Los nombres accesibles de las filas son idénticos a los anteriores.

## 5. Pruebas

### Automáticas

| Área | Comando | Resultado |
|---|---|---|
| `mobile/` | `npm run typecheck` | Sin errores |
| `mobile/` | `npm run lint` | Sin errores |
| `mobile/` | `npm test` | 108 de 108; la serie «sistema B» comprueba contrastes, `line.control` a 3:1, la paleta de la barra, márgenes y que ninguna pantalla sin migrar importa `nocturne` |
| `mobile/` | `npx expo-doctor` | 20 de 20 |

### Emulador

Pixel_7, Android 16 y Expo Go, con el código definitivo. Anchos reales con `wm size` y texto con `font_scale`. Registro completo en `docs/capturas/design-03a/recorrido-emulador.txt`: 285 comprobaciones, 0 fallos.

| Configuración | Biblioteca (vistas, filtros, fichas y estado) | Navegación de UI-02B2 |
|---|---|---|
| 360 dp · 100 / 130 / 200 % | 15/15 · 15/15 · 15/15 | 22/22 · 23/23 · 23/23 |
| 411 dp · 100 / 130 / 200 % | 15/15 · 15/15 · 15/15 | 22/22 · 22/22 · 23/23 |
| 360 dp sin imágenes · 100 / 200 % | 15/15 · 15/15 | — |
| 360 dp con imagen rota · 100 / 200 % | 15/15 · 15/15 | — |

La comprobación de Biblioteca recorre las tres vistas, desplazadas y sin desplazar. También:
- aplica el filtro Leyendo y después Manga + Leyendo;
- abre una ficha desde cada vista;
- comprueba al volver que se conservan los filtros;
- cambia de pestaña y verifica que se mantienen vista y desplazamiento.

La de navegación repite la regresión de UI-02B2:
- barra dentro de pantalla en sus dos modos;
- una línea por etiqueta;
- vuelta atrás desde obra, lista, perfil ajeno y edición de perfil;
- estado de Biblioteca;
- pulsación larga.

Por PRODUCT-03, Explorar abre ahora en la sección «Cómics» y no en «Manga». La expectativa del guion de navegación se actualizó a ese texto; es un cambio anterior al piloto, no un fallo ocultado.

**Fallo real corregido durante el piloto.** A 360 dp y 200 %, el chip «Manga» quedaba fuera de la fila desplazable sin indicio de que existía. Las filas cortas (sección y medio) saltan ahora de línea; la de estados, más larga, sigue desplazándose y su último chip asoma cortado en el borde. Se corrigió la interfaz, no la prueba.

**Ajuste del guion, no de la interfaz.** A 200 % el guion pulsaba «Mis lecturas» antes de que terminara el desplazamiento y seguía en Deseados. Ahora confirma que la vista quedó seleccionada y reintenta hasta tres veces. La app respondía bien a la pulsación.

### Capturas

En `docs/capturas/design-03a/`, en JPEG de calidad 85 para no inflar el repositorio:
- `antes-ahora-<ancho>-<texto>[-sin].jpg`: Inicio y las tres vistas de Biblioteca, antes y ahora. Hay ocho configuraciones: 360 y 411 dp, al 100, 130 y 200 %, y sin imágenes a 360 dp al 100 y 200 %.
- `individuales/`: las tres alturas de Inicio y las tres vistas de Biblioteca. Se incluyen con imágenes a 360 y 411 dp (100 y 200 %), y sin imágenes y con imagen rota a 360 dp (100 y 200 %). También el filtro Leyendo + Manga a 200 %. Están a la mitad de resolución.

## 6. Limitaciones y diferencias temporales

- **Dos paletas a la vez.** Explorar, Social, Perfil y las fichas siguen con la paleta anterior, y la barra cambia de tono al pasar de una pestaña a otra. Es temporal hasta migrar el resto.
- **Bocetos de cubierta.** Siguen llevando el título dibujado y erratas («Köfu», «cartografia»), así que la portada y el texto repiten el título.
- **Herramientas de Expo Go.** Su botón flotante tapa a veces la esquina superior derecha de las capturas; no es de la app.
- **Accesos destacados y filtros.** Marvel, DC e Image, y los filtros por demografía, no están en estas pantallas: corresponden a Explorar, que es posterior.
- **Cambio de lenguaje entre pestañas.** Inicio y Biblioteca usan Newsreader en títulos, filas con filete y filtros con marca de verificación. Explorar, Social y Perfil siguen con tarjetas y el acento anterior. Al ir de Biblioteca a Explorar cambian a la vez el fondo, el acento y la forma de los controles.
- **Cabecera distinta.** En las pantallas del piloto, el aviso DEMO es una píldora junto a TINTOMO. En las demás sigue siendo una línea de texto completa.
- **Fichas de obra.** Se abren desde el piloto con la paleta anterior: el salto se nota al entrar y al volver.
- **Fila de estados a 200 %.** Se desplaza en horizontal; solo indica que hay más el chip cortado al borde.
- **Sin probar:** TalkBack manual, iOS, móvil físico y compilación nativa.
