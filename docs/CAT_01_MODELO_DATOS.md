# CAT-01 — Modelo conceptual de datos

Estado: propuesta conceptual de CAT-01. **Desde DATA-01 la referencia es `DATA_01_MODELO_RELACIONAL.md`**, con el esquema SQL en `supabase/migrations/`.

## Principios

- La identidad de una obra no depende de ningún ISBN, editorial ni idioma.
- Todas las claves primarias son UUID internos. Los identificadores externos viven en una tabla aparte.
- Lo que una persona ha leído y lo que posee son registros independientes.
- No se impone una jerarquía única: un tomo puede contener varias obras y una obra puede estar en muchos tomos.
- Cada dato de catálogo conserva su procedencia y su licencia.
- Las cubiertas son un recurso con derechos propios, nunca un campo de la edición.

## Las seis entidades

| Entidad | Qué representa | Ejemplo genérico | No es |
|---|---|---|---|
| **Obra** | Identidad creativa, con independencia de cómo se publique | Una historia y sus autores | Un libro físico |
| **Serie** | Agrupación editorial con continuidad y numeración | Una colección de una editorial en un país | La obra: una obra puede tener varias series |
| **Publicación** | Unidad numerada o individual dentro de una serie: número, tomo, álbum, integral | Tomo 3 de una serie | Una tirada concreta |
| **Edición** | Manifestación concreta: editorial, país, idioma, formato, fecha, ISBN/EAN opcional | Cartoné de 2020 en castellano | Una copia de una persona |
| **Ejemplar** | Copia de una edición que posee una persona | Mi copia, con su estado y ubicación | Una lectura |
| **Registro de lectura** | Lectura de una persona: progreso, fechas, relecturas | Leído en marzo por segunda vez | Una propiedad |

## Relaciones

```text
Obra  N──M  Publicación        (publication_contents: orden, rango, parcial/completo)
Obra  N──M  Obra               (work_relations: adaptación, secuela, spin-off)
Serie 1──N  Publicación        (con número o etiqueta de texto, no siempre numérica)
Publicación 1──N Edición       (una publicación puede tener varias ediciones)
Edición N──M Edición           (edition_relations: reedición de, traducción de, variante de)
Edición 1──N Ejemplar          (propiedad del usuario)
Registro de lectura ──> Obra   (obligatorio) y ──> Edición/Publicación (opcional)
```

El registro de lectura apunta a la obra y solo opcionalmente a una edición. Así se puede registrar algo leído en una biblioteca o prestado sin tener ni identificar el ejemplar, y un ejemplar puede existir sin ninguna lectura.

## Casos difíciles

| Caso | Cómo se representa |
|---|---|
| **Números y recopilatorio** | Los números y el tomo son publicaciones distintas. El tomo enlaza, mediante `publication_contents`, las mismas obras o partes que contienen los números. |
| **Integral** | Una publicación de tipo `integral` que contiene varias obras o rangos. No sustituye a los tomos sueltos. |
| **Reedición** | Otra edición con su propio ISBN, enlazada con `edition_relations` (`reedición de`). La obra no se duplica. |
| **Traducción** | Mismo enlace a la obra, con título localizado. La edición española y la original son ediciones distintas. |
| **Mismo ISBN en dos tiradas o ediciones** | El ISBN no es único en el modelo. Se detecta como conflicto y se revisa a mano. |
| **Grapa o fondo antiguo sin ISBN** | ISBN nulo. La identificación usa serie, número y fecha. |
| **Antología** | Una publicación con muchas obras en `publication_contents`. |
| **Serie abierta (manga)** | Obra única; la serie española se numera aparte de la japonesa. |
| **Leído en otra edición** | La lectura apunta a la obra. La biblioteca conserva el ejemplar que se tenga, sea cual sea. |

## Entidades de apoyo

- `work_titles`: título, idioma, tipo (original, localizado, alternativo). Prepara la internacionalización.
- `people`, `credits`: persona, rol, y enlace a obra, publicación o edición (un traductor pertenece a la edición).
- `publishers`, con sellos y países.
- `external_ids`: entidad, fuente, identificador. Admite varios por entidad. Los ISBN se guardan aquí o en `edition_identifiers`, nunca como clave.
- `field_provenance`: entidad, campo, fuente, identificador externo, fecha de obtención, licencia, atribución requerida, permiso de publicación.
- `cover_assets`: edición, origen, titular, base de uso documentada, fecha y estado. Sin base de uso, la interfaz muestra una cubierta generada.

## Procedencia y licencias

Guardar la procedencia por campo es un requisito, no un extra. Los resultados de CAT-01 muestran fuentes con licencias distintas: CC0, CC BY-SA 4.0 y condiciones privadas. Si un campo procede de una fuente con ShareAlike, debe poder localizarse y retirarse o publicarse con esa licencia. El efecto de ShareAlike sobre una base combinada sigue pendiente de revisión legal.

## Pendiente

- Validar el modelo con datos reales de varias fuentes.
- Reglas de deduplicación y revisión humana.
- Esquema SQL, RLS y migraciones: solo cuando se autorice la fase de backend.
