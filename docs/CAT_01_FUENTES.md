# CAT-01 — Fuentes de catálogo

> Investigación documental. **No es asesoramiento legal.** Las cláusulas están parafraseadas; antes de decidir hay que leer el original. Los resultados medidos están en `CAT_01_RESULTADOS.md`.


Fecha de consulta de todas las URL: **2026-11-05**.

## 0. Cómo leer este documento

Niveles de evidencia:

- **[V]** Verificado: página oficial leída directamente con WebFetch en la fecha indicada.
- **[V-índice]** Verificado solo de forma indirecta: el texto procede del extracto de un buscador sobre la página oficial, porque la página devolvió 403. Hay que confirmarlo a mano.
- **[NV]** No verificado: no se encontró o no se pudo leer. No se rellena de memoria.
- **[Inferencia]** Deducción propia a partir de lo verificado. No es una afirmación de la fuente.

Limitaciones de método, que conviene tener presentes:

1. WebFetch entrega la página procesada por un modelo auxiliar, no el texto en bruto. Las cláusulas aparecen **parafraseadas**. Antes de cualquier decisión legal hay que leer el original.
2. Por las reglas de reproducción de contenido, este documento usa una sola cita literal (Open Library). Lo demás es paráfrasis con su URL. Los nombres de endpoints y parámetros son datos técnicos, no citas.
3. **Bloqueos no sorteados:** `www.comics.org` (HTML), `docs.comics.org` y `robots.txt` de GCD devolvieron 403. `metron.cloud` mostró una página de denegación de Anubis (protección antibots). No se intentó evitarlos.
4. No se crearon cuentas, no se usaron credenciales, no se enviaron formularios y no se descargaron dumps. No se consumió la API de Comic Vine.
5. Se hicieron dos peticiones GET anónimas a la API de GCD (`/api/` y `/api/series/?format=json`) para ver su forma. Son las únicas llamadas a una API de datos, y no se llamó a las de Open Library, Wikidata, Google, Metron ni DILVE. La URL de ayuda `w/api.php?action=help` de Wikidata es documentación.
6. Ningún ejemplo de URL se ha ejecutado salvo esas dos llamadas a GCD. Los conectores deben probarse antes de darlos por buenos.

## Actualización tras la medición (2026-11-05)

La investigación de este documento es anterior a la ejecución de los conectores. Lo que sigue se comprobó después, en vivo:

- Open Library, Wikidata y GCD respondieron a consultas anónimas. Metron, Google Books y DILVE no se ejecutaron.
- Wikimedia devolvió "too many requests" tras unas 12 peticiones en poco tiempo, por debajo del ritmo documentado, con un User-Agent sin contacto. Con 1 petición cada 6 s no volvió a bloquear.
- La API de GCD devuelve `publisher` como URL y `language` y `country` como código (`es`).
- `api/books` de Open Library con `jscmd=data` funcionó en lotes de 20 ISBN, aunque es un endpoint heredado.
- Al ampliar la investigación se hicieron más consultas a GCD que las 2 citadas abajo; el total está en `CAT_01_RESULTADOS.md`.

## 1. Resumen comparativo

| Fuente | Consulta anónima en vivo | Ritmo documentado | Búsqueda por ISBN | Uso comercial | Licencia de metadatos | Portadas |
|---|---|---|---|---|---|---|
| Open Library | Sí | 1 req/s anónimo; 3 req/s con User-Agent y correo | Sí | Limitado: no como backend comercial de alto tráfico | Sin copyright nuevo de IA; CC0 para contribuciones | Licencia no indicada |
| Wikidata | Sí, con User-Agent descriptivo | WDQS: 60 s de proceso por minuto y 5 consultas paralelas por IP. Action API: concurrencia 1, menos de 5 req/s | Sí (P212/P957), con guiones | Sí; alto volumen hacia Enterprise | CC0 (espacios de datos) | No las aloja; Commons por archivo |
| GCD | Sí, pero solo para pruebas: 30 req/h | Con cuenta: 25/min y 2.000/día (wiki) | No en la API | CC BY-SA 4.0 [V-índice], páginas antiguas contradictorias | CC BY-SA 4.0 [V-índice] | Derechos de terceros; sin distribución masiva |
| Metron | No | 20/min y 5.000/día por cuenta | No (hay UPC y SKU) | Sí, con condiciones | CC BY-SA 4.0 | Sin licencia; excluidas |
| Google Books | No documentada (exige clave o token) | Cuota no verificada | Sí (`q=isbn:`) | Cláusula sobre cobro a usuarios, ver sección 7 | Sin licencia abierta | Sujeto a derechos; sin permiso de copia |
| DILVE | No (usuario y contraseña, previo pago) | 6 `getRecordsX`/s recomendado; 20 req/s por IP; 50.000 registros/h | Sí (hasta 128 por llamada) | Tarifa propia; condiciones solo tras alta | Condiciones no públicas | Descargables; licencia no publicada |

## 2. Comprobación de las afirmaciones históricas

| Afirmación | Resultado | Evidencia |
|---|---|---|
| Metron CC BY-SA 4.0 | **Confirmada**, con matices: excluye portadas y añade condición de una cuenta por usuario | [V] https://metron-project.github.io/blog/commercial-api-use (entrada del 2026-10-04, firmada por el fundador, Brian Pepple). El sitio metron.cloud no se pudo leer |
| GCD CC BY-SA 4.0 | **Confirmada solo indirectamente**, con contradicción | [V-índice] El pie de comics.org indica CC BY-SA 4.0 salvo indicación contraria, e incluye esquema y formato de distribución. [V-índice] https://docs.comics.org/wiki/Data_Distribution dice CC BY 3.0 para los dumps, pero es una página antigua (unos 2.128 días, según el buscador) |
| Wikidata CC0 | **Confirmada, acotada** | [V] https://www.wikidata.org/wiki/Wikidata:Licensing: CC0 para los espacios Main, Property, Lexeme y EntitySchema. El texto de otros espacios está bajo CC BY-SA 4.0 |
| Open Library "API no destinada a backend comercial masivo" | **Confirmada** | [V] https://openlibrary.org/developers/api (última edición 2026-10-30): "not intended to serve as a data backend for third-party services". También excluye el backend de servicios comerciales de alto tráfico y avisa de bloqueo |
| Comic Vine API no comercial | **Confirmada** | [V] https://comicvine.gamespot.com/api/: uso estrictamente no comercial, con revocación de clave. Además pide no crear un producto competidor, enlazar en cada página y no reproducir los datos en otro medio. Límite: 200 peticiones por recurso y hora |

## 3. DILVE

Gestión: Federación de Gremios de Editores de España (FGEE). [V] https://web.dilve.es/aviso-legal/

**1. Acceso y autenticación.**
- [V] Todas las llamadas exigen `user` y `password`. https://dilvehelp.com/guias/dapi/
- [V] El alta exige designar un "Responsable DILVE". La FGEE envía las condiciones de acceso por correo y las credenciales llegan tras aceptarlas. https://web.dilve.es/dilve/dilve-para-desarrolladores-y-empresas-de-software/
- [V] El acceso de desarrolladores suele ser temporal, porque se espera que las entidades que usan el software tengan su propio usuario. https://web.dilve.es/asistencia-2/preguntas-frecuentes/
- [V] Los "otros usuarios" (webs de libros, medios) requieren aprobación de la FGEE. https://web.dilve.es/dilve/dilve-para-otros-consumidores-de-informacion/
- No hay acceso anónimo.

**2. Límites técnicos.** [V] https://dilvehelp.com/guias/dapi/
- Recomendado: no más de 6 llamadas `getRecordsX` por segundo.
- Límite estricto: 20 peticiones por segundo y por IP. Si se supera, la IP queda bloqueada hasta que pase 1 segundo sin peticiones.
- Límite estricto: 50.000 registros por hora y usuario.
- Los ISBN inexistentes consumen el contador y pueden provocar errores en todas las llamadas. Solo debe pedirse lo que se sabe que existe.
- **Restricción de arquitectura:** la API no es un sistema de consulta. Hay que mantener una base de datos local actualizada. No se debe usar desde web o JavaScript cliente ni reenviar directamente peticiones de un entorno público.

**3. Metadatos y endpoints.** [V] https://dilvehelp.com/guias/dapi/ (DAPI v2.0)
- Base documentada: `https://www.dilve.es/dilve/dilve/accion.do?param1=valor1&param2=valor2`. [Inferencia] `accion` es un marcador que se sustituye por el nombre de la llamada. Comprobar al tener acceso.
- Los nombres de acciones y parámetros distinguen mayúsculas.
- `getRecordListX`: lista de ISBN. Parámetros `type` (T/L), `hyphens`, `program`, `publisher` (separados por `|`), `publishertype`.
- `getRecordStatusX`: altas, cambios y bajas. Parámetros `fromDate` (obligatorio), `toDate`, `type`, `detail`. No admite fechas anteriores a 2009.
- `getRecordsX`: fichas. `identifier` admite hasta 128 ISBN-10/13 separados por `|`. `metadataformat`: ONIX (por defecto), ONIX_ST, CEGAL, CSV. `version`: ONIX 2.1 (por defecto), 3.0, 3.1.
- `getResourceX`: descarga un recurso. Requiere `identifier` y `resource` (nombre de archivo, que aparece en el registro ONIX). Opcional `lastupdate`.
- `getResourceStatusX`: recursos modificados. `onixtype=01` corresponde a cubierta.
- Respuestas en XML UTF-8. Los errores llevan `code` y `text`. `getResourceX` devuelve el archivo directamente. Admite gzip y deflate.
- **Búsqueda por título:** [NV] la API no documenta filtro por título. La búsqueda habría que hacerla en la base local.
- [Inferencia] Como la contraseña viaja en la URL, la integración debe residir solo en backend, con registro de logs saneado.

**4. Uso comercial.**
- [V] Existe tarifa de "Explotación comercial de datos: extracción con fines comerciales". https://web.dilve.es/tarifas/
- [V] La página de "otros usuarios" contempla crear productos informativos y promocionales con los datos.
- [NV] Las condiciones reales no son públicas: se envían tras el alta. No se pudo verificar qué perfil corresponde a esta app ni si permite mostrar datos al público.

**5. Almacenamiento y redistribución.**
- [V] La DAPI exige base local, y los "otros usuarios" pueden integrar datos en bases propias.
- [V] El aviso legal prohíbe ceder a terceros contenido obtenido del sitio sin consentimiento escrito, aunque remite a condiciones particulares de cada servicio, que prevalecen.
- [NV] Si esos límites alcanzan a los datos de catálogo bajo contrato.

**6. Portadas.**
- [V] Se pueden descargar contenidos ricos, incluidas cubiertas, resúmenes y fragmentos.
- [V] Las editoriales pueden subir el archivo o indicar una URL propia. En el segundo caso hay que obtenerla de esa URL.
- [NV] Licencia de reutilización de cubiertas: no publicada.

**7. Atribución.** [NV] No hay requisito publicado. Existen banners para enlazar DILVE (https://web.dilve.es/asistencia-2/documentacion/), pero no consta que sean obligatorios.

**8. Costes.** [V] https://web.dilve.es/tarifas/ (anuales, sin IVA, cobrados completos por año en curso; sin fecha de vigencia visible, pie "© DILVE 2026").
- Otros, sin ánimo de lucro: 200 €. Otros, con ánimo de lucro: 400 €.
- Extracción de datos con fines comerciales: 3.600 € al año.
- Desarrolladores: sin tabla; consultar en fgee@dilve.es.
- Librerías y tiendas en línea no agremiadas: 200 a 1.000 € según facturación. Bibliotecas: gratis.
- [NV] Si los 3.600 € sustituyen o se suman a la cuota de 400 €.

**9. Cobertura española.**
- [V] La portada declara 2.029.215 libros gestionados. https://web.dilve.es/
- [V] Incluye todos los libros de editoriales suscritas, más metadatos básicos de no suscritas vía Agencia del ISBN. Da acceso a la base ISBN desde 1972. https://web.dilve.es/dilve/que-es-dilve/
- [V] Los libros publicados o descatalogados hace mucho generalmente no están. Los libros no públicos solo los ve su editorial. https://web.dilve.es/asistencia-2/preguntas-frecuentes/
- [NV] Cobertura de cómic: ninguna de las páginas leídas menciona el cómic. Ni qué editoriales de cómic están suscritas.
- [Inferencia] Es la fuente con mejor encaje para ediciones españolas vivas con ISBN. La grapa y el fondo antiguo sin ISBN quedarían fuera.

## 4. Grand Comics Database (GCD)

**1. Acceso y autenticación.**
- [V] La API existe y es accesible de forma anónima con límites, pero el acceso anónimo es solo para pruebas y podría retirarse. https://github.com/GrandComicsDatabase/gcd-django/wiki/API (editada 2026-10-21)
- [V] Autenticación Basic y Session; lectura abierta (`IsAuthenticatedOrReadOnly`). https://raw.githubusercontent.com/GrandComicsDatabase/gcd-django/beta/settings.py
- [V] Comprobado con 2 GET anónimos: `/api/` y `/api/series/?format=json` responden.
- [V-índice] Los dumps requieren cuenta normal del sitio.

**2. Límites técnicos.**
- [V] Wiki: cuentas registradas 25/min y 2.000/día; anónimo 30/hora. Pueden cambiar en cualquier momento.
- [V] Discrepancia: `settings.py` del repositorio indica `anon: 30/hour` y `user: 4000/day`. [NV] Valor real en producción.
- [NV] Requisito de User-Agent. Los 403 de esta investigación indican filtrado en las páginas HTML, pero la causa no está documentada.
- [V-índice] No tolera el scraping agresivo, incluida la recolección de imágenes. A los recolectores masivos les sirve imágenes de sustitución.

**3. Metadatos y endpoints.** [V] wiki de la API y https://raw.githubusercontent.com/GrandComicsDatabase/gcd-django/master/apps/api/urls.py. Base `https://www.comics.org/api/`, salida con `?format=json`.
- `/series/`, `/series/<id>/`, `/series/name/<name>/`, `/series/name/<name>/year/<year>/`.
- `/series/name/<name>/issue/<number>/`, con variante `/year/<year>/`.
- `/issue/<id>/`, `/issue/on_sale_weekly/<year>/week/<week>/`, `/publisher/`, `/series/<id>/overview/`.
- Esquema: `/api/schema/` (YAML), con vistas Redoc y Swagger-UI.
- Paginación: `count`, `next`, `previous`, `results`, con 50 por página según `settings.py`. Se observaron `count` = 234.124 series.
- Campos de serie observados: `api_url`, `name`, `country`, `language`, `active_issues`, `issue_descriptors`, `color`, `dimensions`, `paper_stock`, `binding`, `publishing_format`, `notes`, `year_began`, `year_ended`, `publisher`.
- Campos de número (serializer): `api_url`, `series_name`, `descriptor`, `number`, `volume`, `variant_name`, `title`, `publication_date`, `key_date`, `on_sale_date`, `price`, `page_count`, `editing`, `indicia_publisher`, `brand_emblem`, `indicia_printer`, `indicia_frequency`, `isbn`, `barcode`, `rating`, `notes`, `variant_of`, `series`, `keywords`, `story_set`, `cover`.
- `cover` es la URL de la imagen de 400 px de la primera cubierta activa, o cadena vacía.
- **Por ISBN: no hay filtro.** [V] `views.py` filtra solo por argumentos de URL (nombre, número, año). `isbn` es un campo de respuesta. [Inferencia] Buscar por ISBN exigiría cargar el dump en una base propia.
- **Por título:** por nombre de serie (`icontains`). No hay filtro por idioma o país en la URL: habría que filtrar en cliente.
- [V] La wiki advierte de que los campos y el formato no son estables, aunque las URL sí.
- [V-índice] https://docs.comics.org/wiki/App_Guidelines afirma que no hay API. Es contenido desfasado frente a la wiki de 2026.

**4. Uso comercial.**
- [V-índice] El pie del sitio indica CC BY-SA 4.0. Por sí sola esa licencia no prohíbe el uso comercial, aunque esto es conocimiento general, no una afirmación leída en GCD.
- [V-índice] https://docs.comics.org/wiki/Current_Schema acoge el uso comercial con crédito y enlaces, pero es página desfasada.
- [V-índice] https://docs.comics.org/wiki/General_FAQ habla de uso personal no comercial para navegar o pedir los datos. **Contradicción sin resolver** entre páginas de distinta antigüedad.
- Recomendación: pedir confirmación escrita a GCD.

**5. Almacenamiento y redistribución.**
- [V-índice] Las guías para apps sugieren un backend propio refrescado desde los dumps.
- [V-índice] La licencia de los dumps es contradictoria (CC BY 3.0 frente a CC BY-SA 4.0).
- [V-índice] ShareAlike figura en las guías de apps. [NV] Cómo afecta a una base combinada con otras fuentes: requiere revisión legal y conviene registrar la procedencia por campo.

**6. Portadas.** [V-índice] GCD no reclama copyright sobre cubiertas ni escaneos: pertenecen a sus titulares. Las usa amparándose en fair use y no las distribuye de forma masiva. Ese amparo es propio y de EE. UU. [Inferencia] No debe asumirse para una app española.

**7. Atribución.** [V-índice] Acreditar a "Grand Comics Database™" y enlazar a la página correspondiente si es posible. Se describe como orientación provisional.

**8. Costes.** [NV] No se encontró tarifa. La wiki y los extractos no mencionan pago.

**9. Cobertura española.** [V-índice, extractos de páginas sueltas]
- Hay series con país ES: Pulgarcito (Bruguera, 1952-1986, 1.507 números listados), Grandes Aventuras Juveniles (72 números, 51 indexados), Clásicos DC (Norma, 2004, 7 números), El Sexto Revólver (Norma, 2021-2023, 6 números, 0 indexados).
- Eso indica presencia de fondo clásico y moderno, con indexación desigual.
- [NV] Totales por país o idioma. Cobertura de manga en España.

## 5. Metron

**1. Acceso y autenticación.** [V] https://raw.githubusercontent.com/Metron-Project/metron/master/api/README.md
- Todos los endpoints requieren autenticación: Basic o token Bearer. **No hay acceso anónimo.**
- [V] https://metron-project.github.io/blog/commercial-api-use: las apps de muchos usuarios (incluye servidores autoalojados) necesitan que **cada usuario tenga su propia cuenta**, y no se debe distribuir una cuenta compartida integrada. Una empresa que use los datos para sí misma necesita una cuenta.
- [NV] La entrada no trata expresamente un backend central que sirva a muchos usuarios. Consultar a bpepple@metron.cloud. [Inferencia] Puede ser bloqueante para un backend compartido.

**2. Límites técnicos.** [V] https://raw.githubusercontent.com/Metron-Project/metron/master/api/RATELIMIT.md
- 20 peticiones/minuto y 5.000/día por cuenta. Pueden variar: hay que leerlos de las cabeceras.
- Cabeceras `X-RateLimit-Burst-*` y `X-RateLimit-Sustained-*` (`Limit`, `Remaining`, `Reset`).
- En `429`, esperar `Retry-After`. Backoff exponencial solo para errores de red y 5xx.
- `If-Modified-Since` consume cupo aunque responda 304. Sincronizar con `modified_gt`.
- Donar puede elevar una cuenta de empresa de 5.000 hasta 25.000/día. No crear cuentas extra para esquivar límites.

**3. Metadatos y endpoints.** [V] README de la API. Base `https://metron.cloud/api/`.
- `GET /api/issue/`, `/api/issue/{id}/`, `/api/series/`, `/api/series/{id}/`, `/api/series/{id}/issue_list/`.
- Filtros de número: `series_name`, `series_id`, `series_q`, `number`, `publisher_name`, `store_date`, `foc_date`, `cover_year`, `cover_month`, `sku`, `upc`, `upc_starts_with`, `cv_id`, `gcd_id`, `cover_hash`, `modified_gt`, entre otros.
- Filtros de serie: `name` (insensible a mayúsculas y acentos; todas las palabras deben coincidir), `language`, `status`, `series_type`, `year_began`, `year_end`.
- **Por ISBN: no hay filtro.** `isbn` solo figura en el detalle del número.
- UPC: `upc` es coincidencia exacta con cubierta principal o variante. `upc_starts_with` sirve para UPC-A de 12 dígitos de escáneres móviles.
- Respuesta de lista: `count`, `next`, `previous`, `results`. El número incluye `id`, `series`, `number`, `issue`, `cover_date`, `store_date`, `image`, `cover_hash`, `modified`.
- Detalle: añade `desc`, `price`, `price_currency`, `sku`, `isbn`, `upc`, `page_count`, `variants`, `credits`, `cv_id`, `gcd_id`, `resource_url`, `attribution`.
- Tamaño de página: 100 en general, aunque la lista de lectura indica 50.
- Código del proyecto bajo GPL-3.0 [V] https://github.com/Metron-Project/metron. Los identificadores `gcd_id` y `cv_id` sirven para enlazar fuentes.

**4. Uso comercial.** [V] Permitido y gratuito según la entrada de 2026-10-04, sujeto a CC BY-SA 4.0, atribución, ShareAlike y límites.

**5. Almacenamiento y redistribución.**
- [V] La entrada recomienda cachear y guardar lo consultado.
- [V] Material adaptado y distribuido públicamente debe ir bajo CC BY-SA 4.0 o compatible. El uso interno no es distribución.
- [NV] Reglas expresas de retención.

**6. Portadas.** [V] Metron no tiene licencia sobre cubiertas: no están bajo CC BY-SA y su copyright es de editores o creadores. Su razonamiento de fair use no se extiende automáticamente a terceros.

**7. Atribución.** [V] Acreditar a Metron, enlazar fuente y licencia e indicar cambios. Basta una línea en créditos, "acerca de" o pie. El campo `attribution` del detalle lista fuentes (`source`, `url`).

**8. Costes.** [V] Gratis; donaciones voluntarias por Open Collective.

**9. Cobertura española.**
- [V] El filtro `language` usa ISO 639-1, con ejemplos `en` e `it`. El formulario web de series solo permite `en` e `it`. `es` no aparece en el README.
- [Inferencia] Es un indicio fuerte de cobertura escasa o nula de ediciones españolas.
- [NV] metron.cloud bloqueó la lectura: licencia en el propio sitio y cifras no comprobadas.

## 6. Open Library

**1. Acceso y autenticación.** [V] https://openlibrary.org/developers/api: consultas anónimas admitidas, sin clave.

**2. Límites técnicos.**
- [V] Sin identificar: 1 req/s. Con `User-Agent` y correo: 3 req/s. Formato de ejemplo: `User-Agent: MiApp (contacto@ejemplo.org)`.
- [V] No descargar metadatos en masa ni lanzar cientos de peticiones individuales. Usar `search.json` para lotes.
- [V] Infracción: limitación agresiva o bloqueo.
- [V] Portadas por ISBN, OCLC o LCCN: 100 peticiones por IP cada 5 minutos, con 403 al superarlo. Por Cover ID y OLID no aplica ese límite. https://openlibrary.org/dev/docs/api/covers

**3. Metadatos y endpoints.**
- ISBN: `GET https://openlibrary.org/isbn/{isbn}.json` redirige a la edición. [V] https://openlibrary.org/dev/docs/api/books
- Lote (legado, podría retirarse): `GET https://openlibrary.org/api/books?bibkeys=ISBN:{isbn},ISBN:{isbn2}&format=json&jscmd=data`. Objeto con clave por bibkey: `url`, `title`, `subtitle`, `authors`, `identifiers`, `classifications`, `subjects`, `publishers`, `publish_places`, `publish_date`, `cover`, `number_of_pages`, entre otros.
- Título: `GET https://openlibrary.org/search.json?title=...&author=...&fields=...&limit=...&page=...&lang=es&sort=...`. [V] https://openlibrary.org/dev/docs/api/search
- Respuesta: `start`, `num_found` (o `numFound`), `docs[]` con `key`, `title`, `author_name`, `author_key`, `first_publish_year`, `edition_count`, `cover_i`, `ia`. El esquema no está garantizado como estable.
- `lang` prioriza ediciones en ese idioma, sin excluir el resto. Pedir `fields=editions` anida las ediciones. `fields=*` es costoso.
- [NV] Parámetro `isbn` en `search.json`: la página no lo menciona.
- Legado: `http://openlibrary.org/api/volumes/brief/isbn/{isbn}.json`. [V] https://openlibrary.org/dev/docs/api/read
- Portadas: `https://covers.openlibrary.org/b/{isbn|oclc|lccn|olid|id}/{valor}-{S|M|L}.jpg`. `?default=false` da 404 si no existe. Añadir `.json` devuelve datos de la portada.

**4. Uso comercial.** [V] https://openlibrary.org/developers/api: la cita de la sección 2 se aplica. Prioriza proyectos abiertos y alineados con su misión, socios de metadatos, investigación y educación. No hay prohibición general del uso comercial de los datos. El límite está en usar la API como infraestructura. Para volumen, ofrece dumps o contacto en openlibrary@archive.org.

**5. Almacenamiento y redistribución.**
- [V] Internet Archive no afirma copyright nuevo sobre el material de la base de datos, y avisa de posibles derechos existentes en algunas aportaciones y jurisdicciones. https://openlibrary.org/developers/licensing
- [V] Se pide que las contribuciones vayan bajo CC0 1.0 y el catálogo se describe como procedente de datos dedicados al dominio público. https://openlibrary.org/help/faq/using
- [V] Dumps mensuales de ediciones (unos 9,2 GB), obras y autores. La página de dumps no declara licencia. https://openlibrary.org/developers/dumps
- [NV] Términos de Internet Archive: `archive.org/about/terms` no devolvió contenido.

**6. Portadas.** [V] La página de portadas no declara licencia. Pide no rastrear la API, mostrar las imágenes desde `covers.openlibrary.org` en páginas públicas y no usarla para descarga masiva. [NV] Derechos sobre las imágenes. [Inferencia] Tratarlas como obras protegidas.

**7. Atribución.** [V] No se exige para datos. Para portadas se agradece un enlace de cortesía a Open Library, por ejemplo por libro o en "acerca de".

**8. Costes.** [V] La API no menciona pago y los dumps se describen como gratuitos.

**9. Cobertura española.** [V-índice] El índice de idiomas mostraba 1.701.220 obras en español, en tercer lugar. https://openlibrary.org/languages. Es un dato capturado por el buscador y sin desglose. [NV] Cobertura de cómic y manga editados en España.

## 7. Wikidata

**1. Acceso y autenticación.** [V] Lectura sin cuenta. Hay que enviar `User-Agent` descriptivo. https://www.wikidata.org/wiki/Wikidata:Data_access

**2. Límites técnicos.**
- [V] User-Agent obligatorio, con identificación y contacto. Formato: `<cliente>/<versión> (<contacto>) <librería>/<versión>`. Incluir "bot" en agentes automáticos. No imitar navegadores. Valores vacíos o genéricos pueden dar 403. En JavaScript de navegador se usa `Api-User-Agent`. https://foundation.wikimedia.org/wiki/Policy:User-Agent_policy
- [V] WDQS: tiempo máximo de consulta de 60 s. Cada cliente (User-Agent + IP) tiene 60 s de proceso por minuto y 30 consultas con error por minuto. Hay 5 consultas paralelas por IP. Al superarlo, `429` con `Retry-After`, y puede haber baneo temporal. https://www.mediawiki.org/wiki/Wikidata_Query_Service/User_Manual
- [V] Action API: sin autenticar, concurrencia 1 y menos de 5 req/s. Si una petición tarda más de 1 s, esperar 5 s. Autenticado: concurrencia 3 y hasta 10 req/s. Enviar `Accept-Encoding: gzip`. Los límites son globales en Wikimedia. https://wikitech.wikimedia.org/wiki/Robot_policy
- [V] Evitar ráfagas y usar `maxlag` en la Action API.

**3. Metadatos y endpoints.**
- Título: `GET https://www.wikidata.org/w/api.php?action=wbsearchentities&search=...&language=es&uselang=es&type=item&limit=50&format=json`. Límite 0-50, por defecto 7. `continue` hasta 10.000. [V] https://www.wikidata.org/w/api.php?action=help&modules=wbsearchentities
- Lote: `GET https://www.wikidata.org/w/api.php?action=wbgetentities&ids=Q1|Q2&languages=es&format=json`. Hasta 50 entidades. [V] https://www.mediawiki.org/wiki/Wikibase/API y Wikidata:Data_access
- Entidad: `https://www.wikidata.org/wiki/Special:EntityData/Q42.json`. Para entidades concretas, no para grandes volúmenes. [V]
- SPARQL: `https://query.wikidata.org/sparql`, GET o POST, con `Accept: application/sparql-results+json` o `format=json`. [V]
- ISBN: P212 (ISBN-13) y P957 (ISBN-10). [V] P212 **exige guiones** en sus valores. https://www.wikidata.org/wiki/Property:P212. El conector necesita normalizar a la forma con guiones o probar variantes.
- Búsqueda: la API admite `list=search` con palabras clave como `haswbstatement`. [V] Ejemplo construido por mí, **no ejecutado**: `action=query&list=search&srsearch=haswbstatement:P212=978-84-...&format=json`.
- SPARQL de ejemplo, construido por mí, **no ejecutado**: `SELECT ?e ?eLabel WHERE { ?e wdt:P212 "978-..." . SERVICE wikibase:label { bd:serviceParam wikibase:language "es,en". } }`.
- Modelo: obra (Q47461344) y edición (Q3331189), enlazadas con P747 y P629. Editorial P123, lugar P291, idioma P407. [V] https://www.wikidata.org/wiki/Wikidata:WikiProject_Books. Encaja con separar obra y edición.
- Cómic: P674 (personajes), P155/P156 (anterior y siguiente), P1545 (ordinal en serie). [V] https://www.wikidata.org/wiki/Wikidata:WikiProject_Comics
- Identificadores: Tebeosfera character ID es P5569 [V-índice]. Existen "Tebeosfera ID" y "GCD creator ID" [V-índice]. [NV] Sus números de propiedad.

**4. Uso comercial.**
- [V] CC0 permite uso con cualquier fin, incluido comercial, sin atribución obligatoria. https://enterprise.wikimedia.com/project-data/wikidata-api/
- [V] Robot Policy: los usuarios externos comerciales de alto volumen deben usar Wikimedia Enterprise.
- [NV] Umbral numérico de "alto volumen". La guía de WDQS no ofrece SLA ni habla de uso comercial.

**5. Almacenamiento y redistribución.** [V] CC0 en los espacios de datos. Se permiten bases propias. Robot Policy prefiere dumps cuando encajan. [Inferencia] Es la opción con menos riesgo para guardar datos. Comprobar el texto de otros espacios (CC BY-SA 4.0) antes de copiarlo.

**6. Portadas.** [V] Las imágenes de Commons tienen licencia por archivo. Commons solo acepta contenido libre, y los escaneos de cubiertas protegidas en general no se admiten. https://commons.wikimedia.org/wiki/Commons:Licensing. [Inferencia] Wikidata no será fuente de cubiertas modernas.

**7. Atribución.** [V] No obligatoria. Se agradece, por ejemplo "Data from Wikidata".

**8. Costes.**
- [V] Consultas públicas sin coste indicado.
- [V] Enterprise: cuenta gratuita con snapshot mensual y endpoints On-demand en beta, con límites mensuales. Las de pago añaden SLA.
- [V-índice] Cuenta gratuita: 50.000 peticiones On-demand y 30 de snapshot al mes. Precios de pago no publicados. https://enterprise.wikimedia.com/pricing/

**9. Cobertura española.** [V] WikiProject Comics cubre manga, manhwa y manhua. No describe cobertura de España. WikiProject Books no da cifras en español. [NV] Densidad de ediciones españolas con ISBN. [Inferencia] Útil para obras, autores y enlaces entre identificadores, no como catálogo de ediciones.

## 8. Google Books API

**1. Acceso y autenticación.**
- [V] Las peticiones de datos públicos deben llevar identificador: clave de API o token OAuth 2.0. Se añade `key=`. https://developers.google.com/books/docs/v1/using
- **Consulta anónima: no documentada.** [NV] Si funciona sin clave en la práctica: no se probó, y no sería conforme a la documentación.

**2. Límites técnicos.**
- [V] Google fija y aplica límites a su discreción y no se pueden eludir. https://developers.google.com/terms §2(d)
- [NV] Cuota por defecto de Books: ni la cifra de 1.000/día ni otra aparecen en los documentos leídos. Se ve en la consola de Cloud, que requiere cuenta.
- [V] Los resultados dependen de la IP del servidor o cliente. [Inferencia] Un backend fuera de España puede recibir resultados distintos.

**3. Metadatos y endpoints.**
- Búsqueda: `GET https://www.googleapis.com/books/v1/volumes?q=...&key=...`. [V] https://developers.google.com/books/docs/v1/reference/volumes/list
- ISBN: `q=isbn:{isbn}`. Título: `q=intitle:...`. También `inauthor:`, `inpublisher:`, `subject:`. La página no trae URL de ejemplo para ISBN: la forma es construcción propia a partir de la sintaxis documentada.
- Parámetros: `langRestrict`, `maxResults` (0-40, por defecto 10), `startIndex`, `printType`, `projection` (`full`/`lite`), `filter`, `orderBy`, `showPreorders`.
- Volumen: `GET https://www.googleapis.com/books/v1/volumes/{volumeId}`.
- `country`: [NV] no aparece en las páginas leídas.
- Respuesta: `kind`, `totalItems`, `items[]` con `id`, `etag`, `selfLink`, `volumeInfo`, `saleInfo`, `accessInfo`.
- `volumeInfo`: `title`, `authors`, `publisher`, `publishedDate`, `description`, `industryIdentifiers`, `pageCount`, `categories`, `averageRating`, `ratingsCount`, `language`, `imageLinks` (de `smallThumbnail` a `extraLarge`).

**4. Uso comercial.**
- [V] **No se puede cobrar a los usuarios por el uso de la aplicación** sin acuerdo aparte o permiso escrito de Google. https://developers.google.com/books/terms §1 (modificado 2012-04-25)
- [V] Las condiciones de APIs no permiten sublicenciar una API a terceros (§4(a)(1)).
- [NV] Si un premium opcional sobre una app gratuita activa esa cláusula. Hay que obtener criterio legal o permiso escrito. [Inferencia] Es un riesgo directo para el modelo freemium.

**5. Almacenamiento y redistribución.** [V] https://developers.google.com/terms
- §5(e)(1): no conservar copias en caché más allá de lo que indique la cabecera de caché.
- §5(e)(1): no extraer contenido, construir bases de datos ni crear copias permanentes salvo permiso del titular o de la ley.
- §8(b): al terminar, borrar lo cacheado.
- [V] Books §2: retirar contenido alegado como infractor y dar contacto a titulares de derechos.
- [Inferencia] No sirve para poblar el catálogo propio.

**6. Portadas.** [V] Las condiciones avisan de que el contenido puede estar sujeto a propiedad intelectual y de que hay que tener licencia o permiso legal (§5(a)). No hay licencia específica para `imageLinks`. [NV] Permiso expreso para mostrarlas fuera de lo anterior.

**7. Atribución.** [V] https://developers.google.com/books/branding (actualizada 2011; hay que confirmar su vigencia)
- Atribución a Google obligatoria, con el gráfico "powered by Google" junto a búsquedas y resultados.
- Enlace destacado por resultado a una página de previsualización o a Google Books.
- No reordenar ni alterar los resultados de la API y separarlos de resultados de terceros.
- [Inferencia] Esto choca con mezclar resultados de varias fuentes en una búsqueda unificada.

**8. Costes.** [V] Las páginas leídas no publican precios. Superar los límites puede exigir términos o cargos adicionales (§2(d)). [NV] Si el uso normal es gratuito de forma contractual.

**9. Cobertura española.** [NV] No hay indicios documentados. Solo `langRestrict=es` como filtro.

## 9. Comic Vine (solo términos)

[V] https://comicvine.gamespot.com/api/. Confirmado que no es válida para esta app sin un acuerdo aparte: uso no comercial, revocación de clave, no competir, enlazar, no reproducir en otro medio, 200 peticiones por recurso y hora. La API no se consumió.

## 10. Decisiones y preguntas abiertas

Sin credenciales, en vivo y con condiciones, solo quedan Open Library y Wikidata. GCD anónimo vale únicamente para pruebas puntuales.

Consultas que requieren aprobación del usuario antes de hacerse, porque implican contacto externo o alta:

1. **FGEE (fgee@dilve.es):** perfil aplicable, condiciones reales, derecho a mostrar datos y cubiertas al público, y relación entre 400 € y 3.600 €.
2. **Metron (bpepple@metron.cloud):** si un backend central puede operar sin cuenta por usuario.
3. **GCD:** licencia vigente de los dumps, uso comercial, y efecto de ShareAlike en una base combinada.
4. **Open Library (openlibrary@archive.org):** si la app encaja y a qué volumen, o usar dumps.
5. **Google:** permiso escrito si se quiere usar Books en una app con premium.

Para portadas, ninguna fuente concede licencia de uso comercial. Metron y GCD lo descartan de forma explícita, y Open Library y Google no lo aclaran. DILVE podría cubrirlo solo si sus condiciones privadas lo hacen, o un acuerdo con editoriales. Esto es coherente con el criterio del proyecto de tratar las cubiertas como material de derechos independientes.

Revisión legal pendiente: efecto de ShareAlike sobre una base combinada, y aplicación del derecho español y europeo a cubiertas y bases de datos. Esta investigación no constituye asesoramiento legal.
