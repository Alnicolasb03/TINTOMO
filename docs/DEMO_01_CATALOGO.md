# DEMO-01 · Etapa B — Un catálogo que no parece una maqueta

Actualizado: 2026-12-01. Rama `demo-01`.

El catálogo de `tintomo-dev` pasa de **nueve obras a treinta y cuatro**, todas reales y con su edición española verificada. Ninguna obra inventada: las ficticias siguen reservadas a las pruebas locales y a los mocks.

## 1. Qué se ha importado

| Lote | Obras | Cuándo |
|---|---|---|
| Primera importación | 9 | 2026-11-14 |
| **Lote 2** | One Piece, Dragon Ball, Monster, Nana, Sailor Moon, The Walking Dead, Invencible, Blacksad, Corto Maltés y Paracuellos | 2026-12-01 |
| **Lote 3** | Akira, Chainsaw Man, Guardianes de la noche, Fruits Basket, Batman: Año Uno, Astérix el galo, Persépolis, Juez Dredd, El sulfato atómico y Solo Leveling | 2026-12-01 |
| **Lote 4** | From Hell, Haikyû!!, El Incal, El loto azul y Tower of God | 2026-12-01 |

## 2. Qué hay ahora en `tintomo-dev`

| Tabla | Filas |
|---|---|
| Obras | 34 |
| Series | 34 |
| Ediciones | 34, **todas con año** |
| ISBN | 35 |
| Identificadores de Wikidata | 25 |
| Personas | 47 |
| Editoriales | 17 |
| Procedencias | 328 |
| Sin publicar | 0 |
| Cubiertas | 0 |

**Nada de la cuenta se tocó:** 1 perfil, 1 lectura, 1 ejemplar y 1 deseado antes y después.

## 3. Tradiciones

| Tradición | Obras |
|---|---|
| Manga | 12 |
| Cómic estadounidense | 8 |
| Bande dessinée | 5 |
| Cómic español | 3 |
| Manhwa | 3 |
| Cómic británico | 2 |
| Fumetto | 1 |

## 4. Comprobado

| Comprobación | Resultado |
|---|---|
| Validación de las fichas | **0 errores** |
| Los identificadores antes de cada lote | Ninguno existía ya |
| Idempotencia en la nube | Segunda pasada de los lotes 2 y 4: **0 filas nuevas** |
| API pública con la clave publicable | **10 de 10**, 0 fallos |
| **En la app, en Android** | El selector lista **las 34**, con su título en español y su autoría |
| **Una edición nueva en pantalla** | «From Hell (nueva edición) · Planeta Cómic · 2024 · ISBN 9788411611398» |

Capturas `06`, `07` y `08` en `docs/capturas/demo-01/`.

Los recuentos de la cuenta no se movieron en ningún momento: **1 lectura, 1 ejemplar y 1 deseado**.

### Fichas verificadas a mano antes de importar

Elegí las tres que más dudas daban:

- **One Piece nº 001.** Sospechaba que el año 2004 y el ISBN eran de ediciones distintas. **Me equivocaba:** la ficha de Planeta publica ese ISBN con fecha del 12 de noviembre de 2004.
- **Nana nº 01/07.** Editorial, ISBN y fecha confirmados. La ficha no dice que sea reedición, aunque nuestro registro lo marca así.
- **Astérix el galo.** Dos fuentes coinciden en ISBN, Salvat y 2024. Una dice «tapa dura» y otra «cartoné»: para nuestro esquema es lo mismo.

## 5. Lo que falta

El **lote 4** reúne cinco obras verificadas fuera de la muestra de CAT-01, cada una con sus propias páginas de procedencia:

| Obra | Edición española | Wikidata |
|---|---|---|
| From Hell | Planeta Cómic, 2024, 9788411611398 | Q513101, 1989 |
| Haikyû!! nº 01/45 | Planeta Cómic, 2021, 9788413426259 | Q326642, 2012 |
| El Incal (Integral) | Reservoir Books, 2017, 9788416709298 | **Sin confirmar** |
| El loto azul | Editorial Juventud, 2024, 9788426109262 | Q76210, 1936 |
| Tower of God 1 | Panini España, 2022, 9788411019422 | Q487202, 2010 |

La consulta a Wikidata no cambió el identificador ni el año de ninguna de las 29 ya importadas: pasó de 21 confirmadas sobre 29 a 25 sobre 34, exactamente las cuatro nuevas. **El Incal entró sin identificador externo ni año de primera publicación:** el candidato que devolvió Wikidata no acreditaba a sus autores, y no se acepta una coincidencia que no se pueda comprobar. Es la misma salvaguarda que impidió que se colara la serie de televisión de Invencible.

Para que estas cinco pudieran entrar, una selección puede ya prescindir de `sampleId` si trae su propia edición española con procedencia. Hay una prueba que impide que entre sin ninguna de las dos.
- **El fumetto sigue con una sola obra.** Lo intenté con Dylan Dog y no pude: la web de Aleta rechaza la conexión y la de Panini rompe el lector de páginas. No se importa nada sin fuente legible.
- **El manhwa se muestra como «Otros»** en la app. La sección no distingue manhwa de cómic; es cosa de la etapa D.
- **Sin cubiertas**, que es la etapa C.
