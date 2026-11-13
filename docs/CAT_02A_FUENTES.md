# CAT-02A — Fuentes de catálogo real: condiciones de uso

Actualizado: 2026-11-13. Consulta realizada ese mismo día.

Esto **no es asesoramiento legal**. Nada de lo que hay aquí está aprobado ni contratado. Amplía y corrige `CAT_01_FUENTES.md` y `CAT_01_RECOMENDACIONES.md`, que siguen siendo válidos salvo donde se diga lo contrario.

**Regla que gobierna todo el documento:** que una API sea pública **no** significa que se pueda explotar comercialmente. Tres de las fuentes revisadas lo demuestran: Comic Vine es abierta y prohíbe el uso comercial; Open Library es abierta y prohíbe servir de respaldo a otra aplicación; Google Books es abierta y prohíbe cobrar a los usuarios.

## 1. Resumen para decidir

| Fuente | Papel propuesto | Uso comercial | Cubiertas | Riesgo |
|---|---|---|---|---|
| **DILVE** | **Candidata principal** para ediciones españolas | Previsto, pero **el contrato no es público** | Las sirve; **sin licencia expresa** | Medio-alto, por contrato |
| **Wikidata** | Identidad de obra, autores e identificadores | **Sí**, CC0 | No aplica | **Bajo** |
| **BNE** | Verificación y autoridades de autor y título | Sí | No ofrece | Medio |
| **GCD** | Posible refuerzo de cómic USA y europeo | Sí, **con ShareAlike** | **Excluidas** | Medio |
| **Agencia del ISBN** | Arbitraje puntual de ISBN | Sí, con atribución | No ofrece | Bajo en derecho, alto en operación |
| **Tebeosfera** | Verificación manual, con acuerdo | Sin licencia de reutilización | No le pertenecen | No reutilizable hoy |
| **Open Library** | Solo desde volcados, si hace falta | Sí por licencia, **no por API** | **Sin cesión** | Medio-alto |
| **Metron** | **Aparcar** | Sí, con ShareAlike | **Excluidas** | Alto: sin España |
| **Comic Vine** | **Descartada** | **No** | — | Inaceptable |
| **Google Books** | **Descartada** | **No** | — | Alto |

**Conclusión:** ninguna fuente abierta resuelve «España primero». La vía realista es **Wikidata para la identidad de la obra + DILVE para la edición española**, y mientras tanto, **verificación a mano**, que es lo que hizo CAT-01 y lo que sostiene el catálogo inicial de CAT-02B.

## 2. Fuentes españolas

### DILVE

Es el repositorio de metadatos del libro español, de la Federación de Gremios de Editores de España.

| Aspecto | Hallazgo |
|---|---|
| **Cobertura de cómic** | **La mejor.** Entre los participantes están Planeta Cómic, Norma Editorial, Panini España, Astiberri, Distrito Manga, La Cúpula, Dolmen y Satori |
| **Ausencias comprobadas** | **Ivrea y Milky Way no aparecen.** Tampoco ECC, Arechi, Tomodomo, Ponent Mon ni Yermo |
| **API** | Sí, DAPI 2.0, documentada en `dilvehelp.com/guias/dapi/`. ONIX 2.1/3.0/3.1, CEGAL en red y CSV. Hasta 128 ISBN por llamada |
| **Límites** | 20 peticiones por segundo y por IP, y 50.000 registros por hora y usuario. Para la carga inicial recomiendan FTP, no API |
| **Encaje con nuestro diseño** | **Bueno.** Obliga a mantener una base local sincronizada y prohíbe llamar a la API desde el cliente. Es exactamente nuestra arquitectura |
| **Tarifas publicadas** | «Otros consumidores de información», con ánimo de lucro: **400 € al año sin IVA**. Sin ánimo de lucro: 200 €. «Desarrolladores y empresas de software»: **sin precio publicado**, hay que consultar |
| **Los 3.600 €** | **No se confirman.** Hoy no hay ninguna tarifa publicada con ese importe; la máxima publicada es 2.900 € al año, para distribuidoras grandes no agremiadas. CAT-01 queda corregido en este punto |
| **Condiciones de uso** | **No son públicas.** Las seis páginas de perfil dicen que la FGEE las envía por correo al solicitar el alta. El aviso legal de la web, que regula la web y no el repositorio, es restrictivo: uso «personal e intransferible» |
| **Cubiertas** | Las sube la editorial, que debe tener los permisos. La guía prevé descargas periódicas para alimentar otras bases y generar catálogos. **No concede una licencia expresa**, ni fija atribución, ni menciona una app móvil comercial de terceros |
| **Contactos** | Alta y tarifas: `fgee@dilve.es`. Asistencia: `asistencia@dilve.es` |

**Esta es la incógnita central del proyecto.** Hasta que no tengamos el contrato por escrito, no sabemos si podemos mostrar los datos al usuario final ni, sobre todo, las cubiertas.

### BNE

- **`datos.bne.es`:** la BNE declara **CC0**. Sin atribución obligatoria y con uso comercial libre. El portal está hoy adelgazado: no enlaza el punto SPARQL ni las descargas totales, y varias páginas antiguas dan 404.
- **`datosabiertos.bne.es`:** la portada está mal configurada, pero **la API CKAN funciona** y hay conjuntos útiles, entre ellos un catálogo de autoridades de género y forma de **literatura y cómic**. Formatos MARC, MARCXML, JSON, CSV y XML.
- **Discrepancia por resolver:** la BNE publica **CC0** en `datos.bne.es` y **CC BY 4.0** en `datos.gob.es` para material equivalente. Por prudencia, **atribuir siempre**.
- **Cobertura de cómic:** irregular. Una búsqueda de «berserk miura» en el catálogo devolvió 13 resultados, frente a las decenas de tomos publicados en España.

### Agencia del ISBN (Ministerio de Cultura)

Buscador público, **sin API ni descarga**. La reutilización se rige por la Ley 37/2007, permite uso comercial y **exige citar «Origen de los datos: Ministerio de Cultura»**. Pero el aviso legal advierte de que las obras de terceros sin condiciones propias solo se pueden descargar «para uso privado». Útil como **árbitro de ISBN**, no como alimentación.

### Tebeosfera

Es la mejor base española especializada, y la que sostiene buena parte de la verificación de CAT-01. Sus textos están bajo **CC BY-SA 4.0**, lo que sería **vírico** para nuestro catálogo; las imágenes no le pertenecen; **no hay API ni descargas ni licencia de reutilización de las fichas**. Hoy sirve para **consultar y verificar a mano**, que es como se ha usado. Cualquier otro uso necesita acuerdo: `contacto@tebeosfera.com`.

### Editoriales

- **Planeta Cómic** y **Norma** prohíben la reutilización en sus condiciones y restringen el rastreo en `robots.txt`. Norma veda expresamente su archivo de tarifas y su zona de prensa. **No se debe rastrear ninguna de las dos.** La vía limpia es DILVE.
- **Astiberri** publica un contacto de prensa, `prensa@astiberri.com`, que es el mejor punto de partida para pedir permiso de cubiertas.
- **ECC Ediciones está en concurso y liquidación**, y su web es hoy un dominio aparcado. Su catálogo de DC pasa a Panini. **Consecuencia para el modelo de datos:** debe poder registrar ediciones de una editorial desaparecida. El catálogo inicial incluye una (Batman: Año Uno, ECC 2017) justamente por eso.
- Ivrea, Milky Way y Distrito Manga no tienen vía evidente; las dos primeras tampoco están en DILVE.

## 3. Fuentes internacionales

### Wikidata — la única sin fricción

**CC0**, sin atribución obligatoria y sin ShareAlike. API, SPARQL y volcados semanales. Exige **User-Agent identificativo**, o devuelve 403, y pide peticiones en serie.

- **Cobertura medida el 13-11-2026:** 19.713 elementos de manga y 4.374 series de cómic; pero solo **491** obras de cómic con lengua española. **No sirve para ediciones españolas.**
- Su modelo de serie, volumen y número encaja con nuestra separación de obra, serie, publicación y edición.
- **Aviso:** la propia página advierte de que algunos conjuntos importados pueden llevar licencias no comerciales. Hay que saber excluirlos.
- **Nuestra experiencia hoy:** la API devolvió 429 en la primera pasada por pedir demasiado seguido. El verificador se reescribió para agrupar hasta 50 elementos por llamada, esperar 2,5 s y respetar `Retry-After`.

### Grand Comics Database

- **Licencia vigente: CC BY-SA 4.0**, según el pie de página del propio sitio. **Se corrige CAT-01:** no se ha encontrado hoy ninguna página oficial que declare CC BY-NC-SA. La contradicción real es entre la documentación antigua de la wiki, que parece decir CC BY 3.0, y el pie vigente.
- **El problema no es el acceso, es el ShareAlike:** puede obligar a publicar bajo CC BY-SA cualquier base derivada que se distribuya.
- Tiene **API** (25 peticiones por minuto con cuenta) y **volcados** que exigen cuenta y aceptar la licencia. Su web está tras Cloudflare, así que no se pudieron leer directamente las páginas de licencia; lo citado procede del código fuente oficial del sitio y de su API.
- **Cubiertas excluidas:** «All rights to cover images reserved by the respective copyright holders».
- Conviene preguntar por «alternate arrangements», una licencia negociada sin ShareAlike: `contact@comics.org`.

### Metron

Datos bajo CC BY-SA 4.0 y uso comercial permitido por su propio blog. Pero **no tiene ninguna editorial española** entre las 244 que publica, y pide **una cuenta por usuario final**, lo que no encaja con una app. **Se mantiene aparcada**, como ya decía CAT-01.

### Open Library

- **Confirmado:** su página de desarrolladores prohíbe expresamente usarla como respaldo de servicios de terceros y como infraestructura comercial de alto tráfico. La vía legítima son los **volcados mensuales**.
- Los datos son CC0 según su FAQ, pero **la página de volcados no declara licencia** y `openlibrary.org/terms` da **404**.
- **Cubiertas: ninguna cesión de derechos**, ni mención de licencia. Y el Internet Archive considera uso comercial que el material quede tras un muro de suscripción.
- Cobertura medida: 3.526 obras de cómic y 1.219 de manga en español. Mejor que Wikidata, lejos del mercado real.

### Comic Vine y Google Books: descartadas

- **Comic Vine:** «The API is strictly for non-commercial use only» y revocación de la clave como sanción. Además prohíbe reproducir sus datos en otro medio, lo que impide un catálogo derivado.
- **Google Books:** prohíbe cobrar a los usuarios sin acuerdo escrito con Google, y prohíbe crear bases de datos permanentes. **Matiz sobre CAT-01:** no se ha localizado una cláusula que prohíba *mezclar* resultados; el efecto es el mismo por la prohibición de copias permanentes.

## 4. Cubiertas

**Ninguna fuente revisada concede derechos sobre las imágenes de cubierta.** GCD y Metron las excluyen expresamente; Open Library calla; DILVE las sirve pero sin licencia escrita; las editoriales reservan todos los derechos.

Se mantiene y refuerza lo decidido en CAT-01 y en DESIGN-03A:

1. **Respaldo tipográfico neutro con el título real**, sin imitar ninguna portada oficial y sin usar los bocetos generados por IA para obras reales.
2. Pedir permiso por escrito: primero a DILVE, después a las editoriales.
3. `cover_assets` ya exige base de uso, titular y fecha para pasar a `approved`. Nada sin documentar llega a la app.

Dos advertencias añadidas hoy:
- El «fair use» que invoca Metron es doctrina estadounidense y **no es trasladable** al derecho español.
- El muro premium puede convertir en comercial un uso que de otro modo no lo sería.

## 5. Acciones que necesitan tu aprobación

Ninguna se ha hecho. Todas implican contacto externo, cuenta o gasto.

| Prioridad | Acción | Coste conocido |
|---|---|---|
| 1 | Escribir a `fgee@dilve.es`: perfil aplicable, cuota, y **autorización expresa para mostrar datos y cubiertas** en una app comercial con premium | 400 €/año publicados para «otros consumidores»; el perfil de desarrollador no publica precio |
| 2 | Revisión legal: ShareAlike en base combinada, derecho *sui generis* de bases de datos, y cubiertas en España | Sin presupuesto |
| 3 | Preguntar a GCD por la licencia vigente y por «alternate arrangements» | Sin coste publicado |
| 4 | Preguntar a Open Library por la licencia de los volcados y por los derechos de las cubiertas | Sin coste publicado |
| 5 | Hablar con Tebeosfera sobre un acuerdo de verificación | Desconocido |
| 6 | Definir un contacto para el User-Agent de nuestras consultas | Ninguno |

**Sobre el punto 6:** hoy el verificador se identifica como `tintomo-catalog-import/0.1 (contacto pendiente de definir)`. Wikidata exige un User-Agent identificativo y **no se ha puesto ningún dato personal tuyo**. Hace falta una dirección de proyecto, no personal.

## 6. Qué se corrige de CAT-01

| CAT-01 decía | Hoy |
|---|---|
| GCD con contradicción CC BY / CC BY-NC-SA | Rige **CC BY-SA 4.0**; la contradicción es con CC BY 3.0 antiguo |
| DILVE: 400 € o 3.600 € al año | Los 400 € se confirman; **los 3.600 € no existen** hoy en su web |
| Google Books prohíbe mezclar resultados | No se ha encontrado esa cláusula; lo que prohíbe es **crear bases permanentes** |
| ECC Ediciones como editorial activa | **En concurso y liquidación**; su web es un dominio aparcado |
| Metron: cobertura española nula o escasa | **Nula**: ninguna editorial española entre 244 |

## 7. Límites de esta investigación

- Nadie ha creado cuentas, rellenado formularios, contactado con nadie ni descargado volcados.
- `comics.org` y `docs.comics.org` respondieron **403** tras Cloudflare: no se pudo leer su página de licencia directamente, y **no se intentó saltar la protección**. Lo citado viene del código fuente oficial del sitio y de su API.
- El texto íntegro de las condiciones de `archive.org` no se pudo recuperar.
- El contrato de DILVE no es público, así que la pregunta más importante sigue sin respuesta.
- Los identificadores de Wikidata para GCD de series, MyAnimeList y AniList **no están confirmados**; se verificarán antes de usarlos.
