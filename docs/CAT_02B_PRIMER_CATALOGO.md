# CAT-02B — Primer catálogo de publicaciones reales

Actualizado: 2026-11-14. Plan propuesto. **Nada se ha escrito en `tintomo-dev`.**

Decisión de producto aplicada aquí: **el catálogo visible contiene obras reales.** Las obras ficticias quedan para la demostración, las pruebas locales y las pruebas automáticas.

## 1. De dónde salen los datos

No se ha inventado ni un dato. Cada campo procede de una de estas tres vías:

| Vía | Qué aporta | Garantía |
|---|---|---|
| **Muestra verificada de CAT-01** (`tools/catalog-audit/sample/sample.json`) | La edición española: editorial, año, ISBN, formato y las páginas donde se comprobó | 29 de 29 referencias marcadas «verificada», con una o varias páginas por ficha |
| **Decisiones del equipo editorial** (`tools/catalog-import/data/seleccion.json`) | Identidad de la obra, títulos original y español, autoría con su papel, y clasificación | Revisadas a mano; quedan registradas como fuente `tintomo-editorial` |
| **Wikidata** (CC0) | Año de primera publicación, identificador externo y editorial original | Comprobado por programa, aceptando solo si **coincide algún autor** |

Lo que no se pudo verificar **se queda vacío**. El importador lo trata como aviso, no como error.

**Resultado de la verificación contra Wikidata:** **21 obras con identificador** y 20 con año. De las ocho que Wikidata no confirma, **Saga tiene su año comprobado a mano** en la ficha del editor, así que quedan **21 obras con año**. Las demás se importan sin año ni identificador.

## 2. Las 29 obras

Todas tienen edición española verificada. La columna «Edición» es la que se importaría.

### Manga (11)

| Obra | Autoría | Demografía | Edición española |
|---|---|---|---|
| One Piece | Eiichiro Oda | Shōnen | Planeta Cómic, 2004 |
| Dragon Ball | Akira Toriyama | Shōnen | Planeta Cómic, 2019 (Serie Roja) |
| Chainsaw Man | Tatsuki Fujimoto | Shōnen | Norma Editorial, 2020 |
| Guardianes de la noche | Koyoharu Gotouge | Shōnen | Norma Editorial, 2023 |
| **Slam Dunk** (deportivo) | Takehiko Inoue | Shōnen | Editorial Ivrea, 2010 (kanzenban) |
| Monster | Naoki Urasawa | Seinen | Planeta Cómic, 2009 |
| Akira | Katsuhiro Otomo | Seinen | Norma Editorial, 2019 |
| Berserk | Kentaro Miura | Seinen | Panini Manga, 2017 |
| Nana | Ai Yazawa | Shōjo | Planeta Cómic, 2025 |
| Sailor Moon | Naoko Takeuchi | Shōjo | Norma Editorial, 2012 |
| Fruits Basket | Natsuki Takaya | Shōjo | Norma Editorial, 2017 |

### Cómic estadounidense (8)

| Obra | Autoría | Editorial original | Edición española |
|---|---|---|---|
| Increíbles Spiderman y Lobezno | Jason Aaron, Adam Kubert | **Marvel** | Panini España, 2025 |
| Batman: Año Uno | Frank Miller, David Mazzucchelli | **DC** | ECC Ediciones, 2017 |
| Batman de Scott Snyder | Scott Snyder, Greg Capullo | **DC** | Panini España, 2025 |
| Watchmen | Alan Moore, Dave Gibbons | **DC** | Norma Editorial, 2000 |
| Saga | Brian K. Vaughan, Fiona Staples | **Image** | Planeta Cómic, 2019 |
| The Walking Dead | Robert Kirkman, Tony Moore, Charlie Adlard | **Image** | Planeta Cómic, 2025 |
| Invencible | Robert Kirkman, Ryan Ottley | **Image** | Aleta Ediciones, 2007 |
| Maus | Art Spiegelman | — | Reservoir Books, 2007 |

### Europa y España (8)

| Obra | Autoría | Tradición | Edición española |
|---|---|---|---|
| Blacksad | Juan Díaz Canales, Juanjo Guarnido | Bande dessinée | Norma Editorial, 2023 |
| Astérix el galo | René Goscinny, Albert Uderzo | Bande dessinée | Salvat, 2024 |
| Persépolis | Marjane Satrapi | Bande dessinée | Reservoir Books, 2020 |
| Corto Maltés. La balada del mar salado | Hugo Pratt | Fumetto | Norma Editorial, 2019 |
| Juez Dredd: Dredd vs Muerte | John Wagner, Alan Grant, Brian Bolland | Cómic británico | Dolmen Editorial, 2023 |
| Paracuellos | Carlos Giménez | Cómic español | Reservoir Books, 2025 |
| Arrugas | Paco Roca | Cómic español | Astiberri Ediciones, 2007 |
| Mortadelo y Filemón. El sulfato atómico | Francisco Ibáñez | Cómic español | Bruguera, 2023 |

### Manhwa (2)

| Obra | Autoría | Edición española |
|---|---|---|
| Hierba | Keum Suk Gendry-Kim | Reservoir Books, 2022 |
| Solo Leveling | Chugong, Dubu | Norma Editorial, 2021 |

**Reparto comprobado en la base local:** manga 11, cómic estadounidense 8, cómic español 3, bande dessinée 3, manhwa 2, fumetto 1, cómic británico 1. Demografías: 5 shōnen, 3 seinen, 3 shōjo. Doce editoriales españolas distintas.

## 3. Obra, serie, publicación y edición

**Esta importación no crea solo obras: crea la cadena completa hasta la edición española con su ISBN.** Comprobado sobre el SQL generado para las nueve obras, que inserta en trece tablas:

| Tabla | Filas | Qué es |
|---|---|---|
| `works` | 9 | **La obra**: identidad, idioma original, país, año y estado |
| `work_titles` | 18 | Título original, romanizado y español |
| `people` | 13 | **Las personas**, compartidas entre obras |
| `credits` | 13 | Quién hace qué en cada obra, con su papel |
| `work_terms` | 34 | Tradición, demografía y géneros |
| `series` | 9 | **La serie** española de esa editorial |
| `publications` | 9 | **La publicación**: el tomo o número concreto, con su etiqueta y su orden |
| `publication_contents` | 9 | Qué obra contiene esa publicación |
| `editions` | 9 | **La edición española**: editorial, país, idioma, formato y estado |
| `edition_identifiers` | 9 | **El ISBN, colgado de la edición** |
| `external_ids` | 5 | Identificadores de Wikidata de las obras confirmadas |
| `field_provenance` | 83 | Qué fuente sostiene cada campo, y la página y fecha de cada edición |
| `publishers` | 7 | Las editoriales españolas |

**El ISBN nunca cuelga de la obra.** Cada fila de `edition_identifiers` lleva un `edition_id`, y la tabla no tiene columna de obra, así que el esquema lo impide por diseño. Comprobado en el SQL generado.

El importador respeta la separación del modelo:

- **La obra** es la identidad: One Piece, no «One Piece nº 1 de Planeta».
- **La edición española** cuelga de una serie y una publicación propias, con su editorial, su formato y su ISBN.
- **El ISBN no identifica la obra**, solo la edición.
- Una obra **puede no tener edición española** registrada: entonces se importa sola.
- Las relecturas, los ejemplares y el progreso son de las personas, y el importador no los toca.

**Caso real que lo demuestra:** Batman: Año Uno se importa con la edición de **ECC Ediciones, 2017**, una editorial hoy **en concurso y liquidación**. La obra y la edición siguen siendo ciertas, y quien tenga ese tomo debe poder registrarlo. El modelo lo admite sin cambios.

## 4. Calidad y procedencia

| Comprobación | Resultado |
|---|---|
| Referencias de CAT-01 en estado «verificada» | **29 de 29** |
| Fichas con dos o más páginas de procedencia independientes | 22 de 29 |
| ISBN-13 con dígito de control correcto | **28 de 29** |
| Sin ISBN-13 | 1: Invencible (Aleta, 2007). Ver abajo |

### El ISBN-10 de Invencible: resuelto

La ficha de CAT-01 traía `8496587460`, un **ISBN-10**.

1. **Es válido:** su dígito de control cuadra.
2. **Su ISBN-13 equivalente, calculado, es `9788496587465`.**
3. **Y ese ISBN-13 está publicado:** la base de datos de ISBN del Ministerio de Cultura registra esa edición con **ISBN-13 978-84-96587-46-5 e ISBN-10 84-96587-46-0**. **Coincide con el cálculo.**

Al estar confirmado en el registro oficial, **deja de ser un cálculo y pasa a ser un dato**, así que se guardan **los dos identificadores**, cada uno en su esquema, colgados de la edición.

**La regla no cambia:** un ISBN-13 calculado y no publicado **no se guarda**. Si el Ministerio no lo hubiera registrado, se habría quedado solo el ISBN-10. El importador sigue avisando en ese caso, con el equivalente calculado, para poder comprobarlo. Hay dos pruebas que lo fijan: una comprueba que el aviso aparece y que el SQL **no** escribe el ISBN-13 calculado, y otra que un ISBN-10 con dígito incorrecto es un error.

De paso quedó verificado el resto de la ficha: Aleta Ediciones, febrero de 2007, recopila *Invincible* #14-19, título original «Head of the Class», guion de Robert Kirkman y dibujo de Ryan Ottley. **Páginas sin acuerdo** (168 en el Ministerio, 157 en la BNE): no se importan.

Invencible **no está entre las nueve**. Puede añadirse cuando quieras.
| Obras sin año de primera publicación verificado | Se importan con el año vacío |
| Países no sembrados | 1: Marjane Satrapi es iraní y francesa, e «IR» no está en `public.countries`. Se deja sin país. **Pendiente: ampliar la tabla** |
| Obras con identificador de Wikidata | 21 de 29 |
| Obras con año de primera publicación | 20 de 29 |

### Lo que Wikidata no confirma, y por qué

Ocho obras se importan **sin año ni identificador**. No es un fallo del dato, sino de la búsqueda: `wbsearchentities` busca por etiqueta y alias, no por texto libre, y para estas no devolvió ningún elemento cuya autoría coincidiera.

- **Monster**, **Saga**, **The Walking Dead**, **Batman de Scott Snyder**, **Increíbles Spiderman y Lobezno**, **Juez Dredd** y **Hierba**: sin candidato con autoría coincidente.
- **Invencible:** caso aparte, y el más instructivo. En la primera pasada el programa la **aceptó por error**: el único elemento con la autoría de Robert Kirkman era **la serie de televisión**, no el cómic. Se descubrió revisando los resultados a mano, no por una prueba.

**Qué se cambió a raíz de eso:** el verificador descarta ahora los elementos cuya clase es una adaptación, por lista de clases conocidas **y por la etiqueta de la clase** (televisión, cine, anime, videojuego, animación). Con ese filtro, Invencible se rechaza sola. Además queda anotada en `seleccion.json` con el motivo, para que ningún cambio futuro del verificador vuelva a colarla sin revisión.

**Lo que enseña:** coincidir en autoría **no basta** para identificar una obra, porque las adaptaciones comparten autor. La revisión a mano antes de importar sigue siendo obligatoria.

### Discrepancias de año detectadas

- **Arrugas:** Wikidata declara **2008** y la edición española verificada en CAT-01 es de **2007**. No se corrige ninguno: son datos distintos, el año de la obra y el de esa edición, y así se guardan por separado. Conviene revisarlo a mano.
- **Corto Maltés:** identificador confirmado, pero Wikidata no declara año. Se importa vacío.

Cada obra deja filas en `field_provenance` diciendo qué fuente sostiene cada campo, y cada edición registra las páginas donde se comprobó, con su fecha.

## 5. Las cubiertas

**No se importa ninguna imagen.** Ninguna fuente concede derechos sobre las cubiertas; el detalle está en `CAT_02A_FUENTES.md`.

- **No se asigna ningún boceto generado por IA a una obra real.** Los seis bocetos siguen siendo solo de la demostración.
- **No se copian portadas de las fuentes bibliográficas.**
- Mientras tanto, **respaldo tipográfico neutro con el título real**, que es lo que ya hace la app desde DESIGN-03A, sin imitar ninguna portada oficial.
- `cover_assets` exige titular, base de uso y fecha para pasar a `approved`: nada sin documentar puede mostrarse.

## 6. El importador

`tools/catalog-import/`, Node 22 y TypeScript estricto. **No escribe en ninguna base**: valida, compone y genera dos archivos SQL.

```
npm run verify-wikidata   # confirma cada obra contra Wikidata
npm run validate          # compone el conjunto y lo comprueba
npm run build-sql         # genera importar.sql y deshacer.sql
```

| Requisito | Cómo se cumple |
|---|---|
| **Validación** | Idioma, país, tradición, demografía, género, papel de autoría y formato se comprueban contra lo sembrado. Un ISBN con dígito incorrecto es error |
| **Procedencia** | Cada campo lleva su fuente; las ediciones, además, sus páginas y fechas |
| **Deduplicación** | Identificadores UUID v5 deterministas desde una clave natural. Personas y editoriales se comparten por nombre normalizado, así que «Juan Díaz Canales» no se duplica |
| **Sin duplicar obras existentes** | Todo `insert` lleva `on conflict do nothing`. La segunda pasada insertó **0 filas** |
| **Comprobación de claves y relaciones** | Las claves ajenas las impone el propio esquema; la transacción es única y se deshace entera si algo falla |
| **Registro de errores** | `validate` imprime errores y avisos por obra y campo, y no genera SQL si hay errores |
| **Sin ISBN ni fechas inventados** | Un dato no verificado se importa vacío |
| **Sin importación masiva** | 29 obras, escritas a mano en un archivo revisable |

**No toca datos de personas.** El SQL generado no nombra `reading_logs`, `profiles`, `copies`, `reviews`, `lists` ni `wishlist_entries`, y hay una prueba que lo comprueba.

### Deshacer

`deshacer.sql` borra **solo** lo que creó el importador y **solo si nadie lo usa**:

1. Una obra con lectura, favorito, reseña, deseado, ejemplar o entrada de lista **no se borra**: pasa a `withdrawn` y conserva sus títulos, su autoría y su edición. Su dueño mantiene el registro y la app le muestra «Obra no disponible en el catálogo».
2. El resto se borra en orden, de lo dependiente a lo principal.
3. Las personas y las editoriales solo se borran si quedan sin usar.

## 7. Pruebas realizadas en Supabase local

### Las nueve obras, el 2026-11-14

| Prueba | Resultado |
|---|---|
| `npm test` del importador | **29 de 29**, con dos pruebas nuevas de ISBN-10 |
| `npm test` de `tools/db-check` | **83 de 83**, con ocho nuevas del selector de entorno |
| `npm run typecheck` en los tres paquetes | Sin errores |
| `npm test`, `lint` y `typecheck` de la app | **143 de 143**, sin errores: la autenticación y las lecturas siguen intactas |
| Aplicar `importar-primera-importacion.sql` | **9 obras**, 13 personas, 7 editoriales y 9 ediciones, en una transacción |
| Repetir la importación | **0 filas nuevas** |
| Serie distinta del tomo | Comprobado en la base: 9 series con su título propio y 9 tomos con el suyo |
| ISBN colgando de la edición | 9 de 9, ninguno en la obra |
| Obras sin título, autoría o tradición · ISBN repetidos · personas o editoriales duplicadas · obras sin procedencia | 0 en los cuatro casos |
| Datos de personas tras importar | **Intactos:** 7 lecturas, 6 perfiles, 3 ejemplares, 2 listas, 3 reseñas, 2 deseados y 2 favoritos |
| El SQL no nombra tablas de personas | Comprobado: 0 apariciones de `reading_logs`, `profiles`, `copies`, `reviews`, `lists`, `wishlist_entries` y `favorite_works` |
| **Deshacer con una lectura de por medio** | Se guardó una lectura de Saga. Conservó Saga y la retiró; borró las otras ocho; **las 8 lecturas quedaron intactas** |
| Deshacer completo | La base volvió **exactamente** a su estado inicial: 13 obras de demostración, 7 lecturas, 11 ediciones, 14 personas y 7 editoriales |

### El conjunto completo de 29, el 2026-11-13

PostgreSQL 17.11 en Docker, con las once migraciones y el seed de demostración.

| Prueba | Resultado |
|---|---|
| `npm test` del importador | **27 de 27** |
| Verificación contra Wikidata | 21 identificadores y 20 años; las adaptaciones a televisión o cine se rechazan |
| `npm run typecheck` | Sin errores |
| Aplicar `importar.sql` | **29 obras**, 41 personas, 12 editoriales y 29 ediciones, en una transacción |
| Repetir la importación | **0 filas nuevas**: es idempotente |
| Obras sin título, sin autoría o sin tradición | 0 |
| ISBN repetidos | 0 |
| Personas o editoriales duplicadas por nombre | 0 |
| Obras reales sin procedencia | 0 |
| Convivencia con la demostración | Las 13 obras de demostración siguieron intactas; el importador avisa, pero no las toca |
| **Deshacer con una lectura de por medio** | Se guardó una lectura de One Piece. El deshacer **conservó One Piece**, la retiró del catálogo y borró las otras 28. Avisó: «1 obra(s) conservadas…» |
| Lecturas tras el deshacer | **Intactas**, 8 de 8 |
| Deshacer completo, sin esa lectura | La base volvió **exactamente** a su estado inicial: 13 obras, 7 lecturas, 11 ediciones, 14 personas, 7 editoriales |

## 8. Las nueve obras de la primera importación

**Pendiente de tu autorización. No se ha ejecutado nada en `tintomo-dev`.**

Subconjunto `primera-importacion` en `tools/catalog-import/data/subconjuntos.json`. Criterios: referencia verificada, ISBN correcto, dos o más páginas de procedencia independientes y variedad editorial. Saga entra por decisión de producto, y su ficha se ha verificado entera para este hito.

| # | Obra | Título original | Autoría | Editorial original | Serie española | Tomo | Editorial española | ISBN-13 | Año | Identificadores | Pendiente |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Berserk | ベルセルク | Kentaro Miura | Hakusensha | Berserk Maximum | 1 | Panini Manga | 9788491670155 | 2017 | Wikidata Q18558978; obra de 1989 | — |
| 2 | Slam Dunk | スラムダンク | Takehiko Inoue | — | Slam Dunk Kanzenban | 1 | Editorial Ivrea | 9788492905102 | 2010 | Wikidata Q714760; obra de 1990 | Existe otro kanzenban de 2022 que **no** es este |
| 3 | Watchmen | Watchmen | Alan Moore, Dave Gibbons | DC Comics | Watchmen | — | Norma Editorial | 9788484311393 | 2000 | Wikidata Q128444; obra de 1986 | — |
| 4 | Batman de Snyder y Capullo | Batman | Scott Snyder, Greg Capullo | DC Comics | Batman de Scott Snyder y Greg Capullo: la colección completa | 1 | Panini España | 9788410497528 | 2025 | Sin identificador externo | **Sí**, ver abajo |
| 5 | Increíbles Spiderman y Lobezno | Astonishing Spider-Man & Wolverine | Jason Aaron, Adam Kubert | Marvel Comics | Marvel Essentials | 34 | Panini España | 9791370132446 | 2025 | Sin identificador externo | — |
| 6 | Maus | Maus: A Survivor's Tale | Art Spiegelman | — | Maus | — | Reservoir Books | 9788439720713 | 2007 | Wikidata Q59696; obra de 1980 | — |
| 7 | Hierba | 풀 | Keum Suk Gendry-Kim | — | Hierba | — | Reservoir Books | 9788418052071 | 2022 | Sin identificador externo | — |
| 8 | Arrugas | Arrugas | Paco Roca | Astiberri | Arrugas | — | Astiberri Ediciones | 9788496815391 | 2007 | Wikidata Q3431724; obra de 2008 | Wikidata dice 2008 y la edición es de 2007 |
| 9 | **Saga** | Saga | Brian K. Vaughan, Fiona Staples | **Image Comics** | Saga | nº 01 | **Planeta DeAgostini** | 9788468478876 | 2012 | Sin identificador externo; obra de 2012 | — |

Marvel, DC e Image están; manga shōnen y seinen, deportivo, manhwa, novela gráfica y cómic español también. Siete editoriales españolas.

### Saga, verificada para este hito

- **Original:** *Saga* nº 1 de **Image Comics**, del **14 de marzo de 2012**, según la ficha del propio editor. Guion de Brian K. Vaughan y dibujo de Fiona Staples.
- **Edición española:** **«Saga nº 01»**, **Planeta DeAgostini**, octubre de 2012, **ISBN 978-84-684-7887-6**, cartoné, recopila **Saga #1-6**. Confirmado en la ficha de la editorial, en Tebeosfera y en la base de datos de ISBN del Ministerio de Cultura.
- **Se guarda el sello de esa edición, Planeta DeAgostini**, no Planeta Cómic. La web comercial lo presenta hoy bajo Planeta Cómic, que es su continuación, pero el sello de 2012 era el otro. El sello se guarda por edición, no por serie, precisamente para esto.
- **Dos ediciones españolas del mismo contenido inicial**, cada una con su ISBN: el tomo de 2012 (6 números) y el integral de 2020 (18 números, ISBN 978-84-1341-144-6). **Se importa solo el tomo de 2012.** Es el mejor ejemplo de por qué el ISBN no identifica la obra.
- **Sin colorista ni rotulista:** ninguna fuente los acredita por separado, así que no se inventan.
- **Páginas sin acuerdo** (168 o 176) y **estado de la serie sin declarar** en ninguna fuente: no se importa ninguno de los dos datos.
- **El año de la obra, 2012, no viene de Wikidata**, que no la confirmó, sino de la ficha del editor. Queda registrado como dato del equipo editorial, con su página.

### Serie y tomo: lo que se corrigió

Producto pidió comprobar que no se confunde una serie con un tomo. Se encontró un fallo real y se corrigió:

**Antes**, la serie española tomaba el título del tomo. Así, la serie de Spider-Man y Lobezno se llamaba «Marvel Essentials 34. Increíbles Spiderman y Lobezno», que es el tomo, no la colección. Y Berserk y Slam Dunk arrastraban el rótulo interno de Tebeosfera, del tipo «BERSERK (2017, PANINI MANGA) -MAXIMUM- 1».

**Ahora** son dos campos distintos, y queda así en la base:

| Serie | Nº | Tomo |
|---|---|---|
| Marvel Essentials | 34 | Marvel Essentials 34. Increíbles Spiderman y Lobezno |
| Berserk Maximum | 1 | Berserk Maximum 1 |
| Slam Dunk Kanzenban | 1 | Slam Dunk Kanzenban 1 |
| Batman de Scott Snyder y Greg Capullo: la colección completa | 1 | …: la colección completa 1 |
| Saga | nº 01 | Saga nº 01 |

Las obras de un solo volumen (Watchmen, Maus, Hierba, Arrugas) tienen serie y tomo con el mismo título, que es lo correcto.

### Batman de Snyder y Capullo: ambigüedad declarada

**No es un tomo suelto ni la colección completa en un volumen**, aunque su título diga «la colección completa»: es **el volumen 1 de una colección abierta**. La BNE lo cataloga como obra multivolumen «2025-», y el volumen 2 ya existe con ISBN propio, 978-84-10497-95-5.

**Lo que no está claro, y queda marcado como pendiente:**
- **Contenido exacto:** la BNE dice *Batman* #0-20 USA más los Annual 1 y 2; Tebeosfera dice #0-19 más los Annual y «The Call». Difiere el número 20.
- **Páginas:** 712 según la BNE y tres librerías; 512 según Tebeosfera.

**Por qué no bloquea la importación:** ninguno de los dos datos se importa. No se guarda el número de páginas, y el enlace entre publicación y obra no enumera los números recopilados. La identidad de la edición —editorial, fecha, ISBN y volumen— está confirmada por la BNE, que describe el ejemplar del depósito legal.

Queda anotado en `seleccion.json`, en el campo `pendiente` de esa obra, para resolverlo cuando se modelen los contenidos por número.

### Lo que no entró, y por qué

- **The Walking Dead** e **Invencible**, también de Image: se quedan fuera de las nueve. The Walking Dead tiene una sola página de procedencia; Invencible se ha corregido ahora (ver más abajo) pero no se añade sin que lo pidas.
- **El catálogo ficticio de desarrollo** no entra en ningún caso: el importador se niega a actuar si esas dos obras están publicadas en el destino.

### Importación ejecutada el 2026-11-14

**Autorizada por producto y hecha.** `tools/catalog-import/results/importar-primera-importacion.sql`, aplicado con la CLI sobre el proyecto vinculado, en una transacción.

**Comprobaciones previas, todas superadas:**

| Comprobación | Resultado |
|---|---|
| Git limpio, con los commits de CAT-02B | Sí: `808d8d2`, `4e473ae`, `a349951`, `555e61e` |
| Destino | **`tintomo-dev` (`mvaqaojtqvacdaxcahys`)**, y ningún otro |
| Migraciones | **11**, idénticas en local y en remoto |
| Catálogo remoto vacío | **Sí:** 0 obras, 0 series, 0 publicaciones, 0 ediciones, 0 personas. Las 3 editoriales que había (DC, Image Comics y Marvel) vienen de la migración de datos de referencia |
| El lote son las nueve aprobadas | Sí, ni una más |
| Identificadores | 196 UUID v5 deterministas, todos distintos. Los otros dos son las constantes del freno |
| Sinopsis, cubiertas o material protegido | **Ninguno.** Las cadenas más largas del archivo son títulos y URL de procedencia |
| Tablas de personas | **No se nombran:** el SQL solo toca trece tablas de catálogo |

**Estado remoto después:** 9 obras, 9 series, 9 publicaciones, 9 ediciones, 9 ISBN, 13 personas, 7 editoriales nuevas, 5 identificadores de Wikidata y 86 filas de procedencia. **0 perfiles, 0 lecturas, 0 ejemplares, 0 reseñas y 0 cuentas**, igual que antes.

**Idempotencia en remoto:** el SQL se ejecutó **dos veces** y los recuentos no cambiaron.

**El catálogo visto por la API pública**, con la clave publicable y sin sesión: **10 comprobaciones, 0 fallos**.

| Comprobación | Resultado |
|---|---|
| Las nueve obras se ven sin sesión | 200, 9 obras |
| La cadena hasta la edición y su ISBN se ve entera | 200, 9 ediciones |
| No se ve nada sin publicar | 0 filas |
| Un anónimo **no puede crear, cambiar ni borrar** obras | 401, con código 42501 de RLS |
| Un anónimo no puede tocar los ISBN | 401 |
| Sin sesión no se ve ningún perfil ni ninguna lectura | 0 filas en ambos |
| El catálogo sigue igual tras los intentos | 9 obras |

**El script de retirada no se ha ejecutado**, ni hace falta.

**Un hallazgo técnico durante la verificación:** la API rechazaba la consulta encadenada con un error 300. No era un fallo de los datos, sino de ambigüedad: `editions` apunta **dos veces** a `publishers` (editorial y sello) y `publication_contents` **dos veces** a `publications` (publicación y publicación de origen), así que hay que nombrar la clave ajena. La app no se ve afectada, porque su consulta no encadena esas tablas, pero **cualquier pantalla futura que muestre la edición tendrá que nombrarlas**. Queda recogido en el verificador.

## 9. Cómo se completa DATA-02B1 sin cómics ficticios

El objetivo no cambia: que una persona guarde una lectura desde Android y la recupere. Ahora se hará con una obra real.

| Paso | Quién | Qué |
|---|---|---|
| 1 | **Tú** | ~~Autorizar la primera importación~~ **Hecho el 2026-11-14** |
| 2 | Yo | ~~Importar y comprobar~~ **Hecho:** nueve obras en `tintomo-dev`, verificadas por la API pública |
| 3 | **Tú** | Añadir las dos direcciones de retorno de Auth. **Pendiente** |
| 4 | **Tú** | Poner la URL y la clave publicable en `mobile/.env.local.tintomo-dev`. **Pendiente** |
| 5 | Yo | `npm run app-env:usar dev` y comprobar que la app apunta a `tintomo-dev` |
| 6 | Yo | **La prueba real en Android**, en este orden exacto |
| 7 | Yo | Documento resultados reales y preparo el commit |

### Cómo rellenar el archivo de entorno

En el panel de `tintomo-dev`, **Project Settings → Data API**, copia dos valores:

- **Project URL**, con la forma `https://mvaqaojtqvacdaxcahys.supabase.co`.
- En **API Keys**, la que empieza por **`sb_publishable_`**.

Ponlos en `mobile/.env.local.tintomo-dev`, que ya existe y está vacío:

```
EXPO_PUBLIC_SUPABASE_URL=https://mvaqaojtqvacdaxcahys.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_…
```

**No copies la que empieza por `sb_secret_`.** Esa salta las políticas de seguridad y no puede estar en la app; el selector se niega a copiarla y el propio cliente la rechazaría. Tampoco la saco yo de `tools/db-check/.env.remote`: ese archivo es administrativo y no se copia a la app.

Después, `npm run app-env:usar dev` en `tools/db-check` comprueba y activa. Si el archivo apuntara a otro proyecto o llevara una clave secreta, **no copia nada**.

### La prueba real, paso a paso

Es la que pide producto: iniciar sesión, añadir una obra auténtica, guardar el progreso, cerrar la app y comprobar que sigue ahí.

1. Arrancar Metro con la caché limpia y abrir la app en el emulador.
2. **Crear la cuenta** con una dirección tuya y confirmar el correo desde el enlace.
3. Entrar con esa cuenta.
4. Biblioteca → Mis lecturas → **Añadir una lectura**, y elegir **Berserk**, que es una obra real del catálogo.
5. Marcarla **«Leyendo»** y guardar el progreso: tomo 3 de 42.
6. **Cerrar la app de verdad** (`force-stop`, no solo al segundo plano).
7. Volver a abrirla y comprobar que **la sesión sigue** y que **Berserk sigue ahí, con su progreso**.
8. Comprobar la fila en la base de `tintomo-dev`: que es de esa cuenta, privada, y apunta a la obra real.
9. Repetir lo esencial en los seis tamaños ya usados, y guardar capturas.

Si algo falla, me detengo y te lo cuento antes de corregir.

**El catálogo ficticio de `supabase/dev-data/` se mantiene, pero solo para local.** No se aplicará a `tintomo-dev`. El importador tiene un freno que **se niega a ejecutarse** si esas dos obras están publicadas en la base de destino.

### Las direcciones de retorno exactas

**No he tocado nada de Auth en `tintomo-dev`, y no lo haré sin que me lo digas.**

**La dirección que genera la app** sale de `authRedirectUrl()`, en `mobile/src/state/auth.tsx`: en Expo Go construye `exp://<servidor de Expo>/--/auth/callback`, y en una compilación propia, `comicapp://auth/callback`.

Con el emulador y el reenvío de puertos que ya está activo, el servidor de Expo es `127.0.0.1:8082`, así que la dirección exacta es:

```
exp://127.0.0.1:8082/--/auth/callback
```

**Añade estas dos en el panel, sin comodines más amplios:**

| Dirección | Para qué |
|---|---|
| `exp://127.0.0.1:8082/--/auth/callback` | Expo Go con el emulador. Es la que hace falta ahora |
| `comicapp://auth/callback` | La app compilada. Aún sin probar, pero conviene tenerla |

Son direcciones exactas, no patrones: no hace falta ningún `**`.

**Los pasos:**
1. Abre **`tintomo-dev`** y comprueba arriba que es ese proyecto.
2. **Authentication → URL Configuration**.
3. En **Redirect URLs**, *Add URL*, y añade las dos de la tabla.
4. **No cambies el Site URL**, no desactives la confirmación de correo y no toques los proveedores sociales.

Si algún día pruebas con un móvil físico, la dirección cambia al puerto y la IP que muestre Expo al arrancar, por ejemplo `exp://192.168.1.48:8081/--/auth/callback`.

**Por qué hacen falta:** Supabase solo redirige a direcciones de esa lista. Si falta la de Expo Go, el enlace del correo lleva al Site URL y la app nunca recibe la sesión.

**Sobre las plantillas de correo:** el proyecto **no tiene ninguna personalizada**, ni en local ni en remoto, así que usa las de serie. Esas plantillas construyen el enlace con `{{ .ConfirmationURL }}`, que incorpora el `redirect_to` que manda la app **siempre que esté en la lista de direcciones permitidas**; si no lo está, Supabase lo sustituye por el Site URL. Es exactamente lo que se observó en local: el enlace del correo llevaba a `exp://127.0.0.1:8082/--/auth/callback` y la app recibía la sesión. En `tintomo-dev` lo comprobaré leyendo el enlace del primer correo real.

### Correo de Supabase Cloud

El servicio de correo que trae un proyecto de Supabase por defecto es **para desarrollo**: tiene un límite bajo de mensajes por hora y Supabase no garantiza la entrega. Además, solo envía a direcciones del equipo del proyecto.

Consecuencias para la prueba:
- Hay que registrarse con **una dirección tuya, la de la cuenta de Supabase**, o invitar antes a la que se vaya a usar.
- No sirve para probar con varias cuentas de desconocidos.
- Para la segunda cuenta de la prueba de privacidad, lo razonable es otra dirección tuya.
- Un servicio de correo propio (SMTP) es otra decisión, y no hace falta para este hito.

### Elegir entre Supabase local y `tintomo-dev`

**El problema.** En Expo SDK 58 la prioridad documentada, de más a menos, es:

| Desarrollo (`npx expo start`) | Producción (`npx expo export`) |
|---|---|
| 1. `.env.development.local` | 1. `.env.production.local` |
| 2. **`.env.local`** | 2. **`.env.local`** |
| 3. `.env.development` | 3. `.env.production` |
| 4. `.env` | 4. `.env` |

`.env.local` **manda en los dos modos**, y SDK 58 **ignora cualquier otro nombre**, como `.env.staging` o `.env.test`. Así que poner `tintomo-dev` en `.env.development` no serviría de nada: `.env.local`, que apunta a local, seguiría ganando. Y tener dos archivos cargables a la vez deja la configuración a medias sin que se note.

**La solución: un solo archivo cargable y dos plantillas inertes.**

| Archivo | Lo lee Expo | Qué contiene |
|---|---|---|
| `mobile/.env.local` | **Sí**, y manda | El destino activo. Es el único que cuenta |
| `mobile/.env.local.supabase-local` | No | La configuración del Docker local |
| `mobile/.env.local.tintomo-dev` | No | La de `tintomo-dev`. **La rellenas tú** |

Los tres están ignorados por Git; se ha comprobado uno a uno.

**La orden que los cambia y lo verifica**, en `tools/db-check`:

```
npm run app-env                 # dice a qué proyecto apunta la app ahora
npm run app-env:usar local      # pasa a Supabase local
npm run app-env:usar dev        # pasa a tintomo-dev
```

Qué comprueba antes de copiar, y por qué es seguro:

- **Rechaza una clave secreta.** Si el archivo trae `sb_secret_…`, no copia nada y lo dice. La app también la rechazaría, pero así ni llega.
- **Rechaza otro proyecto remoto.** Solo acepta la referencia `mvaqaojtqvacdaxcahys`. Cualquier otra se para: no se puede apuntar por error a producción.
- **Rechaza un archivo cruzado:** `usar local` exige una dirección local, y `usar dev` exige `tintomo-dev`.
- **Avisa de variables que Expo ignoraría** por no empezar por `EXPO_PUBLIC_`, y de cualquier variable con `SECRET` o `SERVICE_ROLE` en el nombre.
- **No imprime ninguna clave.** Solo su prefijo y su longitud, por ejemplo `sb_publishable_… (46 caracteres)`.
- Recuerda reiniciar Metro con `npx expo start -c`, porque las variables se incrustan al compilar el paquete.

Tiene **ocho pruebas** en `tools/db-check`, entre ellas que la pista de la clave no contiene la clave.

## 10. Decisiones pendientes

1. **Autorizar la primera importación** de las nueve obras a `tintomo-dev`.
2. Resolver el contenido exacto y las páginas del tomo de Batman, cuando se modelen los números recopilados.
3. **Ampliar `public.countries`**: faltan países de autoría como Irán. Es una migración.
4. **Contacto para el User-Agent** de nuestras consultas a Wikidata. Hoy dice «contacto pendiente de definir» y **no lleva ningún dato personal tuyo**.
5. Las de `CAT_02A_FUENTES.md`: DILVE, revisión legal y cubiertas.
6. Completar a mano, o con otra fuente, las ocho obras que Wikidata no confirma, entre ellas el identificador correcto de Invencible.
