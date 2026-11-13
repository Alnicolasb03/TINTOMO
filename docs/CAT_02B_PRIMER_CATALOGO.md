# CAT-02B — Primer catálogo de publicaciones reales

Actualizado: 2026-11-13. Plan propuesto. **Nada se ha escrito en `tintomo-dev`.**

Decisión de producto aplicada aquí: **el catálogo visible contiene obras reales.** Las obras ficticias quedan para la demostración, las pruebas locales y las pruebas automáticas.

## 1. De dónde salen los datos

No se ha inventado ni un dato. Cada campo procede de una de estas tres vías:

| Vía | Qué aporta | Garantía |
|---|---|---|
| **Muestra verificada de CAT-01** (`tools/catalog-audit/sample/sample.json`) | La edición española: editorial, año, ISBN, formato y las páginas donde se comprobó | 29 de 29 referencias marcadas «verificada», con una o varias páginas por ficha |
| **Decisiones del equipo editorial** (`tools/catalog-import/data/seleccion.json`) | Identidad de la obra, títulos original y español, autoría con su papel, y clasificación | Revisadas a mano; quedan registradas como fuente `tintomo-editorial` |
| **Wikidata** (CC0) | Año de primera publicación, identificador externo y editorial original | Comprobado por programa, aceptando solo si **coincide algún autor** |

Lo que no se pudo verificar **se queda vacío**. El importador lo trata como aviso, no como error.

**Resultado de la verificación contra Wikidata:** **21 obras con identificador** y **20 con año**. Las otras ocho se importan sin año ni identificador.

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
| Sin ISBN-13 | 1: Invencible (Aleta, 2007) tiene ISBN-10. **No se convierte ni se inventa**: se importa sin ISBN |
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

## 8. Primera importación a `tintomo-dev`: propuesta

**Pendiente de tu autorización. No se ha ejecutado nada.**

Propongo empezar con **las obras mejor documentadas**, no con las 29. Criterios: referencia verificada, ISBN-13 correcto, dos o más páginas de procedencia independientes y variedad editorial.

**Las ocho propuestas:**

| Obra | Edición | Por qué |
|---|---|---|
| Berserk | Panini Manga, 2017 | Seinen; Tebeosfera y librería |
| Slam Dunk | Editorial Ivrea, 2010 | **Deportivo**; Tebeosfera y librería |
| Watchmen | Norma Editorial, 2000 | DC; Tebeosfera y librería |
| Batman de Scott Snyder | Panini España, 2025 | DC reciente; Tebeosfera y librería |
| Increíbles Spiderman y Lobezno | Panini España, 2025 | **Marvel**; Tebeosfera y librería |
| Maus | Reservoir Books, 2007 | Novela gráfica; Tebeosfera y librería |
| Hierba | Reservoir Books, 2022 | Manhwa de autora; Tebeosfera y librería |
| Arrugas | Astiberri Ediciones, 2007 | Cómic español; editorial y Tebeosfera |

Falta Image en esa lista: Saga y The Walking Dead solo tienen una página de procedencia, la de la editorial. Si prefieres que Image esté desde el principio, añado **Saga** y lo digo en la documentación.

**Cómo se haría:**
1. Generar el SQL solo para esas obras y enseñártelo entero.
2. Aplicarlo con la CLI sobre el proyecto vinculado, en una transacción.
3. Comprobar con las mismas consultas que en local.
4. Dejar preparado el deshacer.

**Nada de esto ocurre sin que lo autorices.**

## 9. Cómo se completa DATA-02B1 sin cómics ficticios

El objetivo no cambia: que una persona guarde una lectura desde Android y la recupere. Ahora se hará con una obra real.

| Paso | Quién | Qué |
|---|---|---|
| 1 | **Tú** | Autorizas la primera importación: las ocho obras, o las que elijas |
| 2 | Yo | Importo y compruebo que `tintomo-dev` tiene exactamente esas obras |
| 3 | **Tú** | Añades en `tintomo-dev` las direcciones de retorno de Auth: `comicapp://**` y la de Expo Go |
| 4 | **Tú** | Pones la URL y la clave publicable de `tintomo-dev` en el archivo de entorno |
| 5 | Yo | Recorrido completo en el emulador: crear cuenta, confirmar, **añadir Berserk**, marcar «Leyendo» con progreso, cerrar y reabrir, y comprobar la fila en la base |
| 6 | Yo | Documento resultados reales y preparo el commit |

**El catálogo ficticio de `supabase/dev-data/` se mantiene, pero solo para local.** No se aplicará a `tintomo-dev`. El importador tiene un freno que **se niega a ejecutarse** si esas dos obras están publicadas en la base de destino.

### Correo de Supabase Cloud

El servicio de correo que trae un proyecto de Supabase por defecto es **para desarrollo**: tiene un límite bajo de mensajes por hora y Supabase no garantiza la entrega. Además, solo envía a direcciones del equipo del proyecto.

Consecuencias para la prueba:
- Hay que registrarse con **una dirección tuya, la de la cuenta de Supabase**, o invitar antes a la que se vaya a usar.
- No sirve para probar con varias cuentas de desconocidos.
- Para la segunda cuenta de la prueba de privacidad, lo razonable es otra dirección tuya.
- Un servicio de correo propio (SMTP) es otra decisión, y no hace falta para este hito.

### Archivos de entorno en Expo SDK 58

Prioridad documentada, de más a menos, en desarrollo (`npx expo start`):

1. `.env.development.local`
2. `.env.local`
3. `.env.development`
4. `.env`

En producción (`npx expo export`) es igual, con `.env.production*` en lugar de `.env.development*`. **SDK 58 ignora cualquier otro nombre**, como `.env.staging` o `.env.test`.

**Riesgo:** hoy `mobile/.env.local` apunta a Supabase local y **gana en los dos modos**. Si se añadiera `tintomo-dev` en `.env.development`, no se usaría nunca.

**Propuesta:** mantener **un solo** `.env.local`, el que manda, y guardar las dos configuraciones en archivos inertes que Expo no lee, copiando el que toque:

- `mobile/.env.local.supabase-local`
- `mobile/.env.local.tintomo-dev`

Los tres están ignorados por Git. Es explícito, y nunca queda una configuración a medias.

## 10. Decisiones pendientes

1. **Autorizar la primera importación** a `tintomo-dev`, y con qué obras.
2. ¿Entra **Saga** aunque tenga una sola página de procedencia?
3. **Ampliar `public.countries`**: faltan países de autoría como Irán. Es una migración.
4. **Contacto para el User-Agent** de nuestras consultas a Wikidata. Hoy dice «contacto pendiente de definir» y **no lleva ningún dato personal tuyo**.
5. Las de `CAT_02A_FUENTES.md`: DILVE, revisión legal y cubiertas.
6. Completar a mano, o con otra fuente, las ocho obras que Wikidata no confirma, entre ellas el identificador correcto de Invencible.
