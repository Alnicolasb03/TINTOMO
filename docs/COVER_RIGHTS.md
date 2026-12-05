# Portadas: derechos, fuentes y decisión

Investigación propia para DEMO-01 etapa C. Consultado el **2026-12-04**.

> **Decidido el 2026-12-04: opción 2.** Se enlazan las portadas de Open Library que pasan el filtro de calidad; el resto se queda con la cubierta tipográfica. El apartado 8 recoge qué se hizo.

Este documento es la condición previa del criterio de aceptación nº 3 del plan: *«las portadas que se vean tienen base documentada»*. Mientras no haya una decisión autorizada, **ninguna imagen de tercero se muestra, se descarga ni se guarda**. A día de hoy no se ha descargado ninguna.

> No soy abogado y esto no es un dictamen. Es una recopilación de lo que dicen las fuentes, con sus enlaces, para que la decisión se tome sabiendo qué hay y qué no.

## 1. Las cuatro cosas que no son lo mismo

La confusión habitual es tratar «usar una portada» como un único acto. Son cuatro, con riesgos distintos:

| | Uso | Qué implica |
|---|---|---|
| **A** | Mirarla en desarrollo | La imagen se ve en nuestras máquinas |
| **B** | **Mostrarla enlazada** | La app pide la imagen al servidor del tercero y la pinta. Nosotros no tenemos copia |
| **C** | **Redistribuirla** | El archivo viaja dentro del repositorio o del APK. Nosotros servimos la copia |
| **D** | Uso comercial | Fuera del alcance de DEMO-01 |

**C es el que hay que evitar**, y es también el más fácil de hacer sin darse cuenta: basta una caché en disco, una carpeta `assets/` o un `git add`.

## 2. Qué dice cada fuente

### Open Library (Internet Archive)

Es la única fuente consultada que **invita expresamente** a mostrar portadas enlazadas.

| Afirmación | Evidencia |
|---|---|
| «If you want to display covers on public-facing pages, please use a src URL that points to covers.openlibrary.org» | [V] https://openlibrary.org/dev/docs/api/covers (última edición 2024-08-13) |
| «Please, do not crawl our cover API. If you do, we may decide to block your crawl» | [V] misma página |
| «The covers API is intended for displaying covers on public facing websites and **not for bulk download**» | [V] misma página |
| Límite por ISBN: **100 peticiones por IP cada 5 minutos**; pasado eso, 403 | [V] misma página, sección *Rate Limiting* |
| Se agradece un enlace de cortesía a Open Library | [V] misma página |
| `?default=false` devuelve 404 en lugar de una imagen en blanco | [V] misma página, comprobado contra el servicio |
| **No conceden licencia sobre las imágenes:** «The Internet Archive does not assert any new copyright… **There may be existing rights issues on some contributions and in some jurisdictions**» | [V] https://openlibrary.org/developers/licensing |
| La API no está pensada como backend de datos de servicios comerciales de alto tráfico | [V] https://openlibrary.org/developers/api |

**Lo que esto es y lo que no es.** Es un permiso del **operador del servicio** para usar su servicio de la manera B. **No es una licencia de los titulares** de las portadas, y Open Library avisa de que puede haber problemas de derechos en algunas aportaciones. Son dos cosas distintas y conviene no confundirlas.

### Las editoriales del catálogo

Ninguna concede nada. Dos ejemplos leídos palabra por palabra, los de las dos editoriales con más obras en el catálogo:

| Editorial | Qué dice | Evidencia |
|---|---|---|
| **Planeta** (Planeta Cómic) | «LA COMPAÑÍA **no concede ningún tipo de licencia o autorización de uso** personal al Usuario sobre sus derechos de propiedad intelectual… la reproducción, distribución, comercialización, transformación, y en general, cualquier otra forma de explotación… **constituye una infracción**» | [V] https://www.planetadelibros.com/condiciones-de-uso §7 |
| **Norma Editorial** | Sus términos legales tratan datos personales, responsabilidad y enlaces salientes. **No dicen nada** sobre reutilizar sus imágenes | [V] https://www.normaeditorial.com/terminos-legales |

El silencio de Norma no es permiso: en derecho de autor lo que no se cede, no se tiene.

**Un camino que sí existe, y es el correcto.** Planeta publica un **área de prensa** por título con «Portada en alta resolución (jpg)» descargable y un contacto, `prensacomics@planeta.es`.
[V] https://www.planetadelibros.com/prensa/libro-image-aniversario-n-0102/54/398676
Es material puesto a disposición para uso promocional y de prensa, no una licencia general, y una demo de portfolio no es prensa. Pero marca la vía para obtener un permiso de verdad: pedirlo por escrito.

### Lo que ya sabíamos de CAT-01 y CAT-02A

| Fuente | Portadas |
|---|---|
| **GCD** | No reclama derechos sobre las cubiertas; se ampara en *fair use* estadounidense y no las distribuye en masa. Ese amparo es suyo y de EE. UU., **no se puede asumir para una app española** |
| **Metron** | CC BY-SA 4.0 para los metadatos, **excluyendo expresamente las portadas** |
| **Comic Vine** | Uso estrictamente no comercial, revocable |
| **DILVE** | Sí distribuye cubiertas a quien tiene contrato. Licencia de reutilización **no publicada**. 400 € o 3.600 € al año. **Descartado para DEMO-01** |
| **Wikidata** | No aloja imágenes. Commons solo admite archivos libres, y una portada de cómic en derecho no lo es |

Ninguna fuente consultada ofrece portadas de cómic con **licencia explícita**. Esa era una de las tres preguntas del plan, y la respuesta es no.

## 3. Lo que dice el marco europeo sobre enlazar

El uso B —mostrar enlazada una imagen que sirve un tercero— tiene jurisprudencia del TJUE propia, y es favorable con condiciones:

| Sentencia | Criterio |
|---|---|
| **Svensson** (C-466/12) y **BestWater** (C-348/13) | Enlazar o insertar una obra que ya está libremente accesible en internet **con autorización del titular** no alcanza a un «público nuevo», y por tanto no es un acto nuevo de comunicación al público |
| **GS Media** (C-160/15, 8-9-2016) | Si la obra se publicó **sin** autorización: quien enlaza **sin ánimo de lucro** y sin saber ni poder saber razonablemente que la publicación era ilícita, no comete comunicación al público. Con ánimo de lucro, **se presume** que debió comprobarlo |
| **VG Bild-Kunst** (C-392/19, 9-3-2021) | El *framing* **sí** es comunicación al público cuando elude medidas técnicas que el titular puso contra él |

Aplicado a nuestro caso, con honestidad:

- **A favor:** DEMO-01 **no tiene ánimo de lucro**; la imagen la sirve Open Library, no nosotros; no eludimos ninguna medida técnica —al contrario, usamos la vía que la propia Open Library indica.
- **En contra, y es el punto débil:** la doctrina del «público nuevo» presupone que la publicación original es **lícita**, y para las portadas de Open Library **eso no está acreditado**. La propia Internet Archive advierte de que «there may be existing rights issues on some contributions». No sabemos que sean ilícitas; **sabemos que no podemos saber que sean lícitas**.
- **Y hay una pendiente:** el amparo de GS Media depende de la ausencia de lucro. Si TINTOMO dejase de ser una demo, **el razonamiento se cae solo**.

El derecho español no tiene una excepción para miniaturas de catálogo. El art. 32.1 TRLPI (cita e ilustración) exige finalidad de análisis o comentario, que no es la de una ficha de biblioteca personal.

## 4. Qué portadas habría, en la práctica

Comprobación reproducible, sin descargar ninguna imagen:

```powershell
cd tools\catalog-import; npx tsx src/cli.ts check-covers
```

Resultado del **2026-12-04**, guardado en `tools/catalog-import/results/portadas-openlibrary.json`:

**24 de las 34 ediciones tienen portada en Open Library. 10 no la tienen.**

| Con portada (24) | Sin portada (10) |
|---|---|
| One Piece, Dragon Ball, Monster, Nana, Sailor Moon, Akira, Berserk, Chainsaw Man, Guardianes de la Noche, Slam Dunk, Fruits Basket, Haikyû!!, Saga, Invencible, Watchmen, Batman: Año Uno, Maus, Corto Maltés, Persépolis, Arrugas, Hierba, El Incal, El loto azul, Tower of God | The Walking Dead, Batman de Snyder y Capullo, Marvel Essentials 34, Blacksad, Astérix el galo, Juez Dredd, Paracuellos, Mortadelo (El sulfato atómico), Solo Leveling, From Hell |

### Revisión a ojo, hecha el 2026-12-04

Las 24 se miraron una a una en tamaño L, y tres no valen:

| Obra | Qué pasa |
|---|---|
| **Watchmen** | 100 × 150 px, desvaída. Es una miniatura, no una portada |
| **Batman: Año Uno** | 500 × 500 px: un cuadrado blanco con el título escrito encima. **No es la cubierta de nadie** |
| **Haikyû!!** | 143 px de ancho. Portada real, pero demasiado pequeña para una pantalla de móvil |

Para que la decisión sea reproducible y no una lista a mano, está escrita como **regla objetiva** en `coverQuality`, con su prueba: se descarta lo que mida menos de **150 px de ancho** o cuya proporción alto/ancho caiga fuera de **1,2–1,8**. Un cuadrado no es una cubierta.

**Resultado: 21 portadas enlazadas y 13 cubiertas tipográficas.**

Las 21 restantes se compararon con el título, la editorial y el año de su ficha, y corresponden a la edición española esperada.

Lo bueno: **el reparto cae justo donde el plan quería**. Las españolas y francobelgas son casi todas las que faltan, y para ellas el respaldo tipográfico seguirá siendo la portada.

## 5. Las reglas que no se rompen

Pase lo que pase con la decisión:

1. **Ninguna portada generada por IA en una obra real.** El esquema ya lo impide: el disparador `check_cover_subject` rechaza `own` y `ai_generated` sobre obras que no estén marcadas como ficticias.
2. **Ningún archivo de tercero en el repositorio ni en el APK.** Nunca el uso C.
3. **Ninguna caché en disco** de una imagen enlazada. La caché de memoria del componente `Image` de React Native, que se vacía al cerrar la app, es el límite.
4. **No rastrear.** Una petición por portada que se mira, nunca un recorrido del catálogo.
5. **Toda portada aprobada lleva su base de uso documentada en la fila.** El esquema ya lo exige: `approved_needs_rights` impide poner `status = 'approved'` sin `rights_holder`, `usage_basis` y `usage_documented_on`. Y la política RLS solo deja ver las aprobadas.
6. **Si TINTOMO deja de ser una demo sin ánimo de lucro, esto se revisa desde cero.**

## 6. La decisión que hace falta

Tres caminos. Ninguno es obviamente el correcto; el segundo es el que recomiendo.

### Opción 1 — Solo respaldo tipográfico

No se enlaza nada. Las 34 obras siguen con la cubierta tipográfica que ya existe.

- **Riesgo: ninguno.** No hay imagen de tercero en ningún momento.
- **Coste:** la demo no gana nada visualmente en esta etapa. Es lo que ya hay.
- **En el portfolio se cuenta así:** «se investigaron los derechos, no había base suficiente y se decidió no mostrar portadas ajenas». Es una decisión defendible y dice algo bueno de quien la toma.

### Opción 2 — Enlazar desde Open Library, con todo documentado *(elegida el 2026-12-04)*

Se muestra la portada pidiéndola a `covers.openlibrary.org`, por la vía que Open Library indica. Las 10 restantes se quedan con el respaldo tipográfico, y también cualquiera de las 24 que al mirarla no dé la talla.

- **Base de uso:** el permiso expreso de Open Library para mostrar portadas enlazadas en páginas públicas + la doctrina Svensson/BestWater para el enlace sin público nuevo + la ausencia de lucro de GS Media. Queda escrito en `usage_basis` de cada fila, con su fecha.
- **Riesgo que asumes, dicho claro:** no está acreditado que las imágenes de Open Library se publicaran con autorización de los titulares, y la propia Internet Archive avisa de que puede haber problemas. El amparo depende de que la demo no tenga ánimo de lucro.
- **Lo que mitiga:** nunca hay copia nuestra; se retira una portada en cuanto alguien lo pida (`status = 'withdrawn'`, que la RLS ya deja de mostrar); hay enlace de cortesía a Open Library en la ficha; y el interruptor permite apagarlo todo de golpe.
- **Coste técnico:** la migración de este documento, el campo en el repositorio y el mapeador, el enlace de cortesía, y una revisión visual de las 24.

### Opción 3 — Pedir permiso a las editoriales

Escribir a `prensacomics@planeta.es` y a las demás pidiendo autorización para mostrar sus cubiertas en una demo de portfolio no comercial.

- **Es el único camino que da una base sólida de verdad**, y para las 10 que faltan es el único que existe.
- **Coste:** semanas de espera, respuesta incierta, y hay **17 editoriales** en el catálogo. No cabe en DEMO-01 como camino único.
- **Yo no puedo enviar esos correos.** Te prepararía el texto y la lista, y los mandas tú.

**Mi recomendación: la opción 2, y la 3 en paralelo si te apetece**, empezando por Planeta, que es la que más obras aporta. Si llega un permiso, esa portada sube de `external_link` a `publisher_provided` y deja de depender de Open Library.

**Y si prefieres riesgo cero, la opción 1 no me parece una derrota.** La cubierta tipográfica que ya existe no imita una portada ajena y la app no se ve pobre con ella.

## 7. Lo que se hizo al elegir la opción 2

**Investigación y comprobación**

- Esta investigación, con las condiciones de Open Library, Planeta y Norma leídas y citadas.
- `tools/catalog-import/src/covers.ts` y el subcomando `check-covers`: pregunta por cada ISBN, en serie y con pausa, lee las medidas de la cabecera JPEG **en memoria** y **descarta el cuerpo de la respuesta**. No escribe ninguna imagen.
- `tools/catalog-import/results/portadas-openlibrary.json`: la evidencia por ISBN, con estado, tamaño y medidas.
- Revisión visual de las 24, con tres descartes y la regla objetiva que los sostiene.

**Esquema**

- `supabase/migrations/20261204001300_demo01_cover_link.sql`: `storage_path` pasa a opcional, llega `source_url`, el origen `external_link` y tres restricciones —`cover_one_location`, `linked_needs_origin`, `linked_is_https`— que impiden confundir un enlace con un archivo propio.

**Datos**

- `tools/catalog-import/results/importar-portadas.sql`: 21 filas de `cover_assets`, cada una con su `rights_holder` (la editorial española), su `usage_basis` y su fecha, que es lo que `approved_needs_rights` exige para aprobarlas. Identificador determinista: volver a pasarlo no duplica nada.
- `tools/catalog-import/results/deshacer-portadas.sql`: las retira sin tocar ninguna otra fila.

**App**

- `mobile/src/visual/covers.ts`: el interruptor `SHOW_LINKED_COVERS`, la lista de hosts admitidos y el enlace de cortesía. Apagarlo retira todas las portadas ajenas sin tocar la base.
- La app **solo muestra portadas https de `covers.openlibrary.org`**. Cualquier otra URL se ignora aunque el catálogo la traiga.
- `CoverArt` las pinta por orden: portada enlazada, arte local aprobado, cubierta tipográfica. Si la imagen falla, cae a la cubierta tipográfica sin romper la pantalla.
- Las portadas van en su **propia consulta**, no encajadas en la de obras: si falla, el catálogo se sigue viendo sin portadas.
- `CoverCredit`: el enlace de cortesía a Open Library, visible solo cuando hay alguna portada enlazada en pantalla.
- La lista del selector de lecturas pasa a mostrar la portada junto al título.

**Lo que no se guarda en ningún momento:** la imagen. Solo viaja la URL, y vive en el catálogo, no en el código.

## 8. Comprobado en `tintomo-dev` y en Android

Producto aplicó la migración y el archivo de portadas el 2026-12-05.

| Qué | Resultado |
|---|---|
| Filas en `cover_assets` | **21**, todas `approved` y `external_link` |
| Portadas alojadas por nosotros | **0** |
| Filas sin titular, base de uso o fecha | **0** |
| Segunda pasada del archivo | **0 filas nuevas**: idempotente |
| API pública con la clave publicable | **21 filas**, 21 obras distintas, 0 hosts no admitidos, 0 sin https |
| `catalog-check:remote` | **10 OK, 0 fallos** |
| En Android, Expo Go | Las portadas se ven; las 13 sin portada mantienen la cubierta tipográfica; el crédito a Open Library aparece al pie |
| La cuenta | 1 lectura, 1 ejemplar y 1 deseado, antes y después |

Capturas: `docs/capturas/demo-01/09-portadas-selector.png` y `10-portadas-credito.png`.

## 9. Lo que queda pendiente

- Las **13 sin portada** siguen con la cubierta tipográfica. Para ellas, el único camino es pedir permiso a su editorial.
- **Revisar esto si TINTOMO deja de ser una demo sin ánimo de lucro.**
