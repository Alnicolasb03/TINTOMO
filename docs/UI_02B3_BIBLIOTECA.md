# UI-02B3 — Biblioteca y cubiertas

Actualizado: 2026-11-07. Rama `ui-02b3-biblioteca`, creada desde `main` tras fusionar UI-02B2 por fast-forward (`17029f6`).

## 1. Cubiertas de demostración

### Origen

Producto dejó en `mobile/assets/`:

- `demo-covers/*.png`: seis bocetos de 512 × 768 px.
- `README.md`, `DIRECCION_ARTISTICA.md` y `manifest.json`: procedencia y fichas de arte.

Según esos documentos, son recortes de una lámina generada, con estado `LOW_RES_CONCEPT_NOT_FINAL`. No deben usarse como arte final ni asociarse a obras reales. Herramienta, fecha y condiciones de uso **no constan**.

### Copias para la app

Los originales no se modifican. La app usa copias en `mobile/assets/demo-covers/app/*.jpg`:

| Paso | Motivo |
|---|---|
| Quitar la franja inferior de géneros y el filete del marco | Traía géneros de la lámina («Drama · Histórico») que contradicen los datos demo |
| Recorte central a 2:3 | Proporción aprobada |
| 360 × 540 px, JPEG calidad 85 | 2,5 MB → 215 KB en total, unos 36 KB por cubierta |

El recorte se hizo con un script de PowerShell y `System.Drawing`, sin dependencias nuevas.

### Asignación

| Obra demo | Id | Archivo |
|---|---|---|
| La cartógrafa de tinta | d1 | `la_cartografa_de_tinta.jpg` |
| Mareas de óxido | d2 | `mareas_de_oxido.jpg` |
| El último tranvía de Kōfu | d3 | `el_ultimo_tranvia_de_kofu.jpg` |
| Capitana Vértigo | d4 | `capitana_vertigo.jpg` |
| Faro de papel | d5 | `faro_de_papel.jpg` |
| Noche de grúas | d8 | `noche_de_gruas.jpg` |

Las otras seis obras demo siguen con la cubierta tipográfica de respaldo.

### Manifiesto y reglas

- `src/visual/demo-covers.ts`: entradas tipadas con `require` estático, texto alternativo y procedencia. Los campos que no constan quedan en `null`, sin inventarlos.
- Nuevo estado `prototype` y etapas en `src/visual/art.ts`:
  - `demo` (la actual) admite bocetos, solo de algo ficticio.
  - `release` exige `approved`, autoría, herramienta, revisión de derechos y de similitud. **Ningún boceto la supera**: cambiar `APP_ART_STAGE` a `release` los retira todos.
- Cualquier arte no licenciado asignado a una obra real se rechaza en ambas etapas.

### Respaldos y estados

| Situación | Resultado |
|---|---|
| Obra sin boceto | Cubierta tipográfica |
| Imagen que falla | `onError` vuelve a la cubierta tipográfica |
| Mientras carga | Fondo `bg.raised` con el marco 2:3 ya reservado: nada salta |
| `EXPO_PUBLIC_DEMO_ART=off` | App sin imágenes |
| `EXPO_PUBLIC_DEMO_ART=broken` | Todas las imágenes fallan, para ver el respaldo |

### Limitaciones de los bocetos

- Llevan el título dibujado, con erratas: «Köfu» en lugar de «Kōfu» y «cartografia» sin tilde.
- Varios títulos están cortados por arriba desde el origen.
- La resolución nativa es baja: a 120 dp o más se nota.
- Hay que sustituirlos por arte final sin texto, según `DIRECCION_ARTISTICA.md`.

## 2. Biblioteca

### Estructura

```
Biblioteca                         título, sin párrafo de introducción
[Mis lecturas | Mi colección | Deseados]
Explicación de una o dos líneas    al final si el texto está ampliado
Filtros                            según la vista
Obras
```

| Vista | Registro | Filtros | Presentación |
|---|---|---|---|
| Mis lecturas | `ReadingLog` | Estado con recuento y formato | Filas; leyendo primero |
| Mi colección | `Copy` de una `Edition` | Soporte con recuento y formato | Rejilla de dos portadas; filas con texto ampliado |
| Deseados | `WishlistEntry` | Formato | Filas |

- Las tres vistas son registros distintos en el modelo; ninguna se deriva de otra.
- Un deseado pendiente de leer muestra las dos cosas, sin mezclarlas.
- Progreso por tomos, capítulos (nuevo) o páginas.

### Cambios visuales

- Fuera los contadores grandes, que repetían las cifras de los filtros. El recuento queda en cada filtro.
- Fuera el párrafo bajo el título: una explicación corta por vista.
- Portadas de 88 dp en filas (80 y 64 con texto ampliado) y de 156 a 181 dp en la rejilla, según el ancho.
- Estado de lectura con su color semántico e icono.
- En las filas solo se muestra la propiedad cuando existe; «Sin ejemplar» queda en el nombre accesible.
- **Ejemplares:** el título es el de la edición. En digital, «Digital» no se repite. Un recopilatorio dice qué obras incluye.

### Estado

Vista, filtro de estado, de soporte y de formato viven en la pantalla. Se conservan al cambiar de vista, al abrir una ficha y volver, y al cambiar de pestaña.

### Componentes

| Archivo | Cambio |
|---|---|
| `app/(tabs)/biblioteca.tsx` | Rehecho: tres vistas, estado elevado |
| `components/library/library-cards.tsx` | `ReadingCard`, `CopyCard`, `CopyTile` (nuevo), `WishCard` y `StatusTag` (nuevo) |
| `components/ui/segmented-control.tsx` | Modo `wrap` para texto ampliado y nombre accesible por opción |
| `components/ui/primitives.tsx` | `Tag` con color semántico; icono que crece con el texto y se alinea con la primera línea |
| `theme/layout.ts` | Umbral de texto con margen: Android da 1,2999999 al 130 % |
| `visual/*` | Manifiesto, etapas y bocetos |
| `app/coleccion/[handle].tsx` | Adaptado a `CopyCard` con varias obras |

### Rendimiento

Hay como mucho 9 elementos por vista, así que se usa el `ScrollView` de `Screen`. No compensa añadir `FlatList`. Los índices se calculan una vez por render y React Compiler memoriza los componentes. Las imágenes son locales y pequeñas.

## 3. Problemas encontrados

- **Umbral de texto grande.** A 130 %, Android informa 1,2999999 y no se activaba. Afectaba también a Inicio desde UI-02B1: a 130 % usaba la disposición normal. Corregido con margen y prueba.
- **Franja de géneros** en los bocetos: recortada.
- **Primera obra a 200 %, a 531 dp** del borde superior por la explicación. Pasó a 403 dp al llevarla al final.
- **Iconos de etiqueta** centrados en etiquetas de dos líneas y sin crecer con el texto: corregido.
- **Pruebas en emulador:** la app conserva su estado entre pasadas, así que ahora cada una empieza con la app relanzada. Un diálogo del sistema («Bluetooth keeps stopping») y la persiana abierta por gestos prematuros interrumpieron algunas pasadas; se repitieron.

## 4. Pruebas

| Comprobación | Resultado |
|---|---|
| TypeScript, lint | Sin errores |
| Jest | 92 de 92 (79 al empezar) |
| `expo-doctor` | 20 de 20 |
| `expo export --platform android` | Bundle generado; solo entran las seis copias JPEG, no los PNG originales |
| Emulador, con imágenes | 360 y 411 dp, texto al 100, 130 y 200 %: 15 de 15 comprobaciones de Biblioteca en cada combinación |
| Emulador, regresión de navegación de UI-02B2 | Mismas seis combinaciones: 22 o 23 de 22 o 23 |
| Emulador, sin imágenes (`off`) | 360 dp, 100 y 200 %: 15 de 15 |
| Emulador, imágenes que fallan (`broken`) | 360 dp, 100 y 200 %: 15 de 15 |
| `FATAL` en logcat de la app | 0 |

Cada pasada de Biblioteca comprueba las tres vistas (con su opción marcada y sin desbordes de texto, arriba y desplazada), los filtros Leyendo y Manga, abrir una ficha y volver con los filtros intactos, el cambio de pestaña con vista y desplazamiento iguales, y abrir y volver desde Mi colección y Deseados. Resultados en `docs/capturas/ui-02b3/recorrido-emulador.txt`.

Pruebas automáticas añadidas sobre cubiertas y texto ampliado:

- Los archivos miden 360 × 540, leído en la cabecera JPEG.
- El marco es 2:3 con `resizeMode="cover"`. Como imagen y marco tienen la misma proporción, no hay recorte ni deformación. En pantalla, la rejilla mide 1,50 de alto por ancho.
- Cada boceto apunta a una obra demo existente y es `prototype`. Movido a una obra no ficticia, se rechaza en `demo` y en `release`.
- Sin manifiesto, todas las obras usan el respaldo; si la imagen falla, también.
- Umbrales de texto con 1,2995, 1,2999999, 1,3000001, 1,6999999, 1,7000001 y 2,0000001, y sin adelantarse con 1,28, 1,289 ni 1,68.

## 5. Pendiente

- Prueba manual con TalkBack, aplazada desde UI-02B2.
- Ficha de edición: no existe ruta propia. Un ejemplar abre la ficha de su obra, que lista ediciones y ejemplares.
- Arte final, resolución y documentación de derechos de los bocetos.
- iOS, móvil físico y compilación nativa.
