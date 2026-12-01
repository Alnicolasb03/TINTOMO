# DEMO-01 · Etapa B — Un catálogo que no parece una maqueta

Actualizado: 2026-12-01. Rama `demo-01`.

El catálogo de `tintomo-dev` pasa de **nueve obras a veintinueve**, todas reales y con su edición española verificada. Ninguna obra inventada: las ficticias siguen reservadas a las pruebas locales y a los mocks.

## 1. Qué se ha importado

| Lote | Obras | Cuándo |
|---|---|---|
| Primera importación | 9 | 2026-11-14 |
| **Lote 2** | One Piece, Dragon Ball, Monster, Nana, Sailor Moon, The Walking Dead, Invencible, Blacksad, Corto Maltés y Paracuellos | 2026-12-01 |
| **Lote 3** | Akira, Chainsaw Man, Guardianes de la noche, Fruits Basket, Batman: Año Uno, Astérix el galo, Persépolis, Juez Dredd, El sulfato atómico y Solo Leveling | 2026-12-01 |

## 2. Qué hay ahora en `tintomo-dev`

| Tabla | Filas |
|---|---|
| Obras | 29 |
| Series | 29 |
| Publicaciones | 29 |
| Ediciones | 29, **todas con año** |
| ISBN | 30 |
| Personas | 41 |
| Editoriales | 16 |
| Procedencias | 283 |
| Sin publicar | 0 |
| Cubiertas | 0 |

**Nada de la cuenta se tocó:** 1 perfil, 1 lectura, 1 ejemplar y 1 deseado antes y después.

## 3. Tradiciones

| Tradición | Obras |
|---|---|
| Manga | 11 |
| Cómic estadounidense | 8 |
| Bande dessinée | 3 |
| Cómic español | 3 |
| Manhwa | 2 |
| Fumetto | 1 |
| Cómic británico | 1 |

## 4. Comprobado

| Comprobación | Resultado |
|---|---|
| Validación de las fichas | **0 errores** |
| Los veinte identificadores antes de importar | Ninguno existía ya |
| Idempotencia en la nube | Segunda pasada del lote 2: **0 filas nuevas** |
| API pública con la clave publicable | **10 de 10**, 0 fallos |
| **En la app, en Android** | El selector de obras lista **las 29**, con su título en español y su autoría |

Captura `06-catalogo-29-obras.png`.

### Fichas verificadas a mano antes de importar

Elegí las tres que más dudas daban:

- **One Piece nº 001.** Sospechaba que el año 2004 y el ISBN eran de ediciones distintas. **Me equivocaba:** la ficha de Planeta publica ese ISBN con fecha del 12 de noviembre de 2004.
- **Nana nº 01/07.** Editorial, ISBN y fecha confirmados. La ficha no dice que sea reedición, aunque nuestro registro lo marca así.
- **Astérix el galo.** Dos fuentes coinciden en ISBN, Salvat y 2024. Una dice «tapa dura» y otra «cartoné»: para nuestro esquema es lo mismo.

## 5. Lo que falta

- **Pasar de treinta.** Veintinueve se queda justo por debajo del mínimo acordado. El **lote 4** está generado y validado, a la espera de autorización: cinco obras verificadas fuera de la muestra de CAT-01, con 0 errores, ninguno de sus identificadores ya en la nube y su deshacer. Dejaría el catálogo en **34**.

| Obra | Edición española | Wikidata |
|---|---|---|
| From Hell | Planeta Cómic, 2024, 9788411611398 | Q513101, 1989 |
| Haikyû!! nº 01/45 | Planeta Cómic, 2021, 9788413426259 | Q326642, 2012 |
| El Incal (Integral) | Reservoir Books, 2017, 9788416709298 | **Sin confirmar** |
| El loto azul | Editorial Juventud, 2024, 9788426109262 | Q76210, 1936 |
| Tower of God 1 | Panini España, 2022, 9788411019422 | Q487202, 2010 |

La consulta a Wikidata no cambió el identificador ni el año de ninguna de las 29 ya importadas. El Incal entraría sin identificador externo ni año de primera publicación: el candidato que devolvió Wikidata no acreditaba a sus autores, y no se acepta una coincidencia que no se pueda comprobar.
- **El fumetto sigue con una sola obra.** Lo intenté con Dylan Dog y no pude: la web de Aleta rechaza la conexión y la de Panini rompe el lector de páginas. No se importa nada sin fuente legible.
- **El manhwa se muestra como «Otros»** en la app. La sección no distingue manhwa de cómic; es cosa de la etapa D.
- **Sin cubiertas**, que es la etapa C.
