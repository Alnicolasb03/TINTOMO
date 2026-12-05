# DEMO-01 · Etapa D: Explorar y ficha de obra

Actualizado: 2026-12-05.

Explorar deja de ser una pantalla de ejemplo y pasa a ser la puerta al catálogo real:
34 obras, búsqueda por título o autoría, filtro por sección y, al tocar una fila, su
ficha con las ediciones y lo que puedes hacer con ellas.

## 1. Qué se ve

| Pantalla | Antes | Ahora |
| --- | --- | --- |
| Explorar | Datos demo, sin búsqueda | Catálogo de `tintomo-dev`, búsqueda y filtro por sección |
| Ficha de obra | Datos demo, solo lectura | Catálogo real, ediciones con ISBN y tres acciones que escriben en la cuenta |

Explorar **no pide sesión**: el catálogo publicado es legible sin cuenta, y quién ve qué
lo decide RLS en el servidor, no un filtro de la pantalla. Para guardar sí hace falta
entrar, y entonces la ficha lo dice en vez de esconder los botones sin explicación.

## 2. Las secciones son datos, no código

`listSections()` lee `catalog_sections`, `catalog_section_labels` y
`catalog_section_terms`. La app ya no escribe en su código qué secciones hay ni qué
tradiciones entran en cada una: sacar una a la luz o mover una tradición es cambiar una
fila.

Las constantes de `mobile/src/domain/taxonomy.ts` se quedan para dos casos honestos: los
datos demo y el arranque sin catálogo. Una prueba comprueba que no se separen de la
migración de datos de referencia, que es la fuente de verdad.

### Manhwa y manhua, resuelto

`20261205000100_demo01_manhwa_visible.sql` pone `is_visible = true` en la sección
`manhwa_manhua`. Estaba preparada y oculta desde `20261109000800` porque enseñarla era
una decisión de producto (`PRODUCT_03_TAXONOMIAS.md` §6, punto 1). Con Solo Leveling,
Tower of God y Hierba en el catálogo, tenerla oculta dejaba tres obras reales sin
apartado y etiquetadas «Otros».

**Manhwa y manhua siguen sin ser manga.** La decisión es darles sección propia, no
meterlos en la de al lado.

## 3. La búsqueda

Vive en `mobile/src/domain/search.ts`, aparte de la pantalla.

- Es **búsqueda en el cliente** sobre las obras ya cargadas. Con decenas de obras es
  inmediata; con miles habría que llevarla a `websearch_to_tsquery` en PostgreSQL. Está
  escrito en el propio archivo para que nadie lo descubra tarde.
- No distingue mayúsculas ni signos diacríticos: «persepolis» encuentra «Persépolis»,
  «asterix» encuentra «Astérix». La ñ también se pliega a n.
- Con varias palabras **acota**: todas tienen que aparecer, en el título o en la autoría.

## 4. La ficha de obra

Portada, título, autoría, sección y tradición; tu lectura con su barra de progreso; tus
ejemplares; las ediciones con encuadernación, editorial, año e ISBN; y las reseñas.

Tres acciones, todas con la misma regla del proyecto: **elegir no guarda, solo escribe el
botón de confirmar**, y una escritura cuenta solo si el servidor devuelve la fila.

| Acción | Escribe | Se guarda como |
| --- | --- | --- |
| Añadir a Mis lecturas | `reading_logs` | «Pendiente de leer», privada |
| Tengo este ejemplar | `copies` | Ejemplar físico de esa edición |
| Lo quiero | `wishlist` | Deseo de esa edición |

Las obras de los datos demo (`d1`…`d12`), a las que todavía enlazan Inicio y Comunidad,
se siguen abriendo, pero la ficha avisa de que no se pueden guardar en la cuenta. No se
simula un guardado que no existe. Un identificador que no está ni en el catálogo ni en
los datos demo lo dice; no deja la pantalla girando.

## 5. Comprobado

| Dónde | Qué | Resultado |
| --- | --- | --- |
| `mobile/` | `npx tsc --noEmit` | Sin errores |
| `mobile/` | `npx expo lint` | 0 errores, 0 avisos |
| `mobile/` | `npx jest` | 200 de 200, 32 nuevas |
| `tools/db-check/` | `npm test` | 90 de 90, con 14 migraciones |
| Android | Explorar | 34 obras con portadas reales y chips traídos del catálogo |
| Android | `persepolis` | 1 de 34: Persépolis |
| Android | Búsqueda imposible | 0 de 34 y aviso |
| Android | Ficha de Persépolis | Tapa dura · Reservoir Books · 2020, ISBN 9788417910143 |
| Android | Añadir a Mis lecturas | Confirmación primero; luego «Guardado en tu cuenta» |
| `tintomo-dev` | La fila, leída de vuelta | Persépolis `pending`, `private` |

| `tintomo-dev` | `db push --remote` (lanzado por producto) | 14 migraciones, local y remoto idénticos |
| `tintomo-dev` | Las tres secciones | Visibles, con etiqueta en español y 7 · 1 · 2 términos |
| `tintomo-dev` | Obras por sección | 19 · 12 · 3 = 34: ninguna sin sección |
| Android | Chip «Manhwa y manhua» | 3 de 34: Solo Leveling, Tower of God y Hierba, con su sección |

Capturas 11 a 18 en `docs/capturas/demo-01/`. La 16 es el estado **anterior** a la
migración, con esas tres obras como «Otros»; la 17 y la 18, el de después.

## 6. Lo que falta

- Las reseñas de la ficha siguen saliendo de los datos demo. La parte social es la etapa F.
- Faltan los filtros por demografía y género que prevé el plan; de momento solo hay
  sección.
- Comunidad y Perfil siguen con el sistema visual antiguo.
- TalkBack sigue sin escucharse a mano.
