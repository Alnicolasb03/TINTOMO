# CAT-01 — Resultados medidos

Fecha de medición: 2026-11-05 (UTC), repetida en Open Library y Wikidata tras la revisión de cierre. Datos en bruto: `tools/catalog-audit/results/`; recuento independiente: `results/review.json` (`npm run review`). Resumen de una línea: **las fuentes abiertas no alcanzan los objetivos y las tres fuentes con mayor interés potencial quedan sin medir.**

## Resultado frente al gate

| Métrica | Objetivo preliminar | Medido (combinado) | ¿Cumple? |
|---|---|---|---|
| Referencias verificadas | 100 | 83 | No |
| Obra correcta | ≥ 90 % | **85,5 %** (71/83) | No |
| Edición española exacta | ≥ 75 % | **68,7 %** (57/83) | No |
| Cubiertas presentadas como reutilizables sin derechos | 0 | 0 | Sí |

Ninguna cubierta se ha descargado ni evaluado. La cifra de cubiertas refleja que no se usó ninguna, no que exista una fuente autorizada.

## Muestra

| Segmento | Verificadas | Parciales | Total |
|---|---|---|---|
| Manga | 21 | 4 | 25 |
| Cómic estadounidense | 17 | 6 | 23 |
| Cómic europeo | 21 | 2 | 23 |
| Novela gráfica y otros | 24 | 1 | 25 |
| **Total** | **83** | **13** | **96** |

- Faltan 4 referencias para llegar a 100: la validación detectó 4 ediciones repetidas entre segmentos (2 de *Arrugas*, 2 de *Maus*). Se conservaron en novela gráfica, y sus huecos en europeo y americano siguen pendientes.
- Solo se miden las 83 verificadas. Las 13 parciales están en `sample/sample.json`, con el motivo en `notes`: MAN-003, 008, 011, 019; USA-003, 006, 010, 015, 024, 025; EUR-017, 018; NGR-021.
- Composición de las 83: 13 anteriores a 2005, 24 de 2023 o posteriores, 36 reediciones, 20 integrales.
- Evidencia de las 96: 45 páginas de editorial, 72 de Tebeosfera y 67 de librerías. 44 de las 83 verificadas tienen evidencia de editorial; el resto se apoya en dos fuentes independientes.

## Qué se cuenta: referencias, obras y ediciones

Una **referencia verificada** es una edición española confirmada con evidencia ajena a las fuentes auditadas. Verificarla no significa que una API la tenga. Los porcentajes del gate cuentan referencias.

| Unidad | En la muestra | Open Library | Wikidata | GCD (20 ref.) | Combinado |
|---|---|---|---|---|---|
| Referencias verificadas con obra hallada | 83 | 67 (80,7 %) | 54 (65,1 %) | 3 (15 %) | 71 (85,5 %) |
| Obras distintas halladas | 68 | 56 (82,4 %) | 41 (60,3 %) | 3 de 19 (15,8 %) | 57 (83,8 %) |
| Ediciones exactas halladas (ISBN únicos) | 83 | 57 (68,7 %) | 3 (3,6 %) | No evaluable | 57 (68,7 %) |
| Registros distintos aceptados | | 67 | 42 | 3 | |

- Las 83 referencias corresponden a 68 obras: varias son ediciones o tomos de una misma obra. La agrupación se hizo por título, con 2 fusiones manuales (*Saga*, *Batman: Año Uno*).
- En Open Library, 56 referencias se hallaron por ISBN y 11 por título. Una de esas 11 (NGR-001) cuenta como edición exacta porque el ISBN figura en la obra, aunque su registro de edición no tiene título.
- En Wikidata, 3 se hallaron por ISBN y 51 por título. Encontrar la obra no implica tener la edición española.
- "No hallada" significa que la consulta no la encontró con estas reglas, no que la fuente carezca de ella. Ejemplo: USA-021 no casó con el cómic *The Walking Dead*, aunque la novela derivada sí aparecía.

## Cobertura por fuente

| Fuente | Evaluadas | Obra | Edición exacta | Autoría | Editorial | Año |
|---|---|---|---|---|---|---|
| Open Library | 83 | 80,7 % (67) | 68,7 % (57) | 100 % (54/54) | 88,7 % (47/53) | 76,9 % (40/52) |
| Wikidata | 83 | 65,1 % (54) | 3,6 % (3) | 100 % (53/53) | 2/2 | 1/1 |
| GCD (subconjunto) | 20 | 15 % (3) | No evaluable | n/d | n/d | n/d |
| Metron | 0 | Sin medir | Sin medir | | | |
| Google Books | 0 | Sin medir | Sin medir | | | |
| DILVE | 0 | Sin medir | Sin medir | | | |

Los porcentajes de autoría, editorial y año se calculan solo sobre los registros en los que el dato era comparable. Editorial y año se comparan solo en registros de edición.

### Por segmento

| Segmento | Open Library obra / edición | Wikidata obra / edición | Combinado obra / edición |
|---|---|---|---|
| Manga (21) | 90,5 % / 76,2 % | 90,5 % / 0 % | 100 % (21) / 76,2 % (16) |
| Estadounidense (17) | 70,6 % / 64,7 % | 47,1 % / 5,9 % | 70,6 % (12) / 64,7 % (11) |
| Europeo (21) | 71,4 % / 52,4 % | 47,6 % / 4,8 % | 76,2 % (16) / 52,4 % (11) |
| Novela gráfica (24) | 87,5 % / 79,2 % | 70,8 % / 4,2 % | 91,7 % (22) / 79,2 % (19) |

La muestra por segmento es pequeña: cada referencia mueve entre 4 y 6 puntos.

## Lectura de los datos

- **Open Library aporta todas las ediciones exactas de esta medición.** Las 3 de Wikidata también están en Open Library, así que el combinado no mejora la edición.
- **Wikidata sirve para identificar obras, no ediciones.** Encuentra el 90,5 % de las obras de manga, pero casi ninguna edición española.
- **Sin obra en ninguna fuente (12):** USA-008, 013, 021, 022, 023; EUR-003, 011, 021, 022, 024; NGR-010, 011. Predominan integrales o recopilatorios con título propio de la edición española, cómic europeo reciente y webtoon.
- **El cómic europeo es el peor segmento** en edición exacta (52,4 %), y es parte central del mercado español.
- **GCD** tuvo candidatos en español en 7 de 20 referencias y confirmó 3 (*One Piece*, *Arrugas*, *Persépolis*) por editorial. Con el cupo anónimo solo se comparan 2 series por referencia, así que esta cifra es un indicio y no mide su cobertura real. Describe series, no ediciones, y su API no busca por ISBN.

## Calidad de datos

| Indicador | Open Library | Wikidata | GCD |
|---|---|---|---|
| Errores por referencia | 0 | 0 | 0 |
| Candidatos rechazados por autoría incompatible | 16 (en 5 referencias) | 0 | 0 |
| Conflictos registrados | 19 (en 18 referencias) | 0 | 0 |
| Obras de la muestra repartidas en varios registros de obra | 7 de 56 | 0 de 41 | No medible |

- Conflictos en Open Library: 12 años distintos y 6 editoriales distintas, más un registro de ISBN sin título (NGR-001).
- Entre las editoriales distintas hay erratas reales en la fuente: `MiklyWay`, `Asteberri`, `Reservois Books`.
- Un año distinto no prueba que la fuente se equivoque: la referencia pudo recoger otra impresión. No se ha resuelto caso por caso.
- **Duplicados.** La métrica `duplicates` da 0, pero no prueba nada: la API de Open Library devuelve un solo registro por ISBN. Por eso se consultó la obra de cada edición: 67 referencias apuntan a 63 obras de Open Library, y 7 de las 56 obras de la muestra están repartidas en varias claves (*Chainsaw Man*, *Saga*, *Blankets*, *Trazo de tiza*, *Arrugas*, *Persépolis*, *Paracuellos*). Parte puede ser legítima, como tomos o integrales; no se ha separado caso por caso.
- En Wikidata no se vieron obras duplicadas: *Trazo de tiza* aparece en Q127431673 (obra) y Q127431780 (edición), y las 11 entidades compartidas por varias referencias son ediciones de una misma obra. Solo se ven los registros aceptados, no todos los candidatos.
- En la muestra hay 0 ISBN repetidos entre las 83 verificadas. Se retiraron 4 repeticiones al validarla.
- **Falsos positivos.** Se revisaron a mano los 65 pares aceptados por título y los 59 por ISBN. Aparecieron 2 en Wikidata: NGR-024 (artículo de astronomía) y USA-021 (novela derivada). El documento daba USA-021 por corregido, pero la revisión de cierre comprobó que seguía aceptándose. Se endureció la regla, se repitió la medición y solo cambió ese resultado. Falta una revisión independiente.

## Rendimiento y consultas

| Fuente | Peticiones | Reintentos | Errores HTTP | p50 | p95 |
|---|---|---|---|---|---|
| Open Library | 32 | 0 | 0 | 260 ms | 927 ms |
| Wikidata | 207 | 0 | 0 | 285 ms | 452 ms |
| GCD | 28 | 0 | 0 | 330 ms | 1.342 ms |

Son las cifras de la última ejecución de cada fuente. Para corregir la medición hubo varias ejecuciones: el total real de peticiones es mayor (véase más abajo).

## Correcciones durante la medición

La primera ejecución completa dio cifras incorrectas. Se conservan aquí porque explican por qué conviene desconfiar de un resultado sin revisar:

| Primera lectura | Causa | Corrección |
|---|---|---|
| Wikidata 1/4 en la prueba inicial | Búsqueda de títulos cortos ambiguos | La consulta incluye el apellido del autor |
| GCD 0/20 | La API da la editorial como URL | Se resuelve su nombre |
| Autoría de Open Library 86,9 % | Kanji frente a alfabeto latino | Se trata como no comparable |
| 2 falsos positivos en Wikidata | Regla de contención demasiado laxa | Máximo 2 palabras añadidas en búsqueda por título |
| 4 ISBN correctos rechazados | La regla anterior se aplicó también a ISBN exactos | La regla estricta solo afecta a la búsqueda por título |
| Editorial de Wikidata 14,3 % | Se comparaba la editorial original con la española | Editorial y año solo en ediciones |
| Wikidata 66,3 %, combinado 86,7 % | USA-021 seguía casando con una novela por contención parcial del título | Contención solo si es total; `nº` y `book` son marcas de tomo |

Hay una prueba de regresión para cada caso en `src/catalog.test.ts`.

## Limitaciones

- **Sesgo a favor de las fuentes.** La muestra se eligió entre obras conocidas y en catálogo. Es probable que la cobertura real sea inferior, sobre todo en fondo antiguo y grapa. Solo 1 referencia verificada es un número suelto.
- **Las reglas se ajustaron con esta misma muestra.** Las cifras finales no proceden de una validación independiente.
- **La muestra no procede de BNE ni de la Agencia del ISBN**: no se pudieron consultar sin formulario o por bloqueo. Varias librerías pueden compartir origen de datos.
- **La muestra se extrajo mediante resumen automático de páginas.** Los dígitos de control se validaron, pero los datos no se han revisado a mano.
- **Wikimedia limitó las consultas.** Tras unas 12 peticiones en poco tiempo devolvió "too many requests", con un User-Agent sin contacto. Después se usó una petición cada 6 segundos. La política de User-Agent pide contacto y aún no se ha enviado ninguno.
- **Consultas totales.** Además de las tablas: pruebas iniciales, ejecuciones repetidas e inspecciones manuales. En total, unas 840 peticiones entre las tres fuentes (unas 650 a Wikidata, 135 a Open Library y 50 a GCD), sin descargas masivas. La cifra es una estimación a partir de las ejecuciones.
- **Open Library no admite este uso como backend.** Medir cobertura no da permiso para explotarla comercialmente.

## Reproducir

```bash
cd tools/catalog-audit
npm install
npm run validate
npm run audit -- --providers=openlibrary,wikidata,gcd
npm run review
```

`npm run review` recalcula las cifras sin red y comprueba que cada edición exacta lleve su ISBN. Con `--fetch-openlibrary-works` añade unas 3 peticiones para el análisis de duplicados. Última ejecución: 0 incidencias de integridad.

Los resultados cambiarán con el tiempo, porque las fuentes son editables. `results/` contiene extractos breves procedentes de Open Library, Wikidata (CC0) y Grand Comics Database (CC BY-SA 4.0, según el pie del sitio; véase `CAT_01_FUENTES.md`).
