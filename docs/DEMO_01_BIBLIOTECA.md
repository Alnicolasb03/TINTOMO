# DEMO-01 · Etapa A — Biblioteca completa con la cuenta

Actualizado: 2026-11-24. Rama `demo-01`.

Las tres vistas de Biblioteca —Mis lecturas, Mi colección y Deseados— van ya contra Supabase. **Ninguna muestra datos de demostración cuando hay sesión.**

## 1. Qué se ha conectado

| Vista | Antes | Ahora |
|---|---|---|
| **Mis lecturas** | Ya era real | Sin cambios |
| **Mi colección** | Demostración | **Ejemplares de la cuenta**, con su edición, editorial, ISBN, formato y nota |
| **Deseados** | Demostración | **Deseos de la cuenta**, de una edición concreta o de cualquiera |

El aviso que decía que colección y deseos seguían siendo demostración **ha desaparecido**, porque ya no es verdad.

## 2. Lo que se puede hacer

| Acción | Dónde |
|---|---|
| Ver los ejemplares, filtrando por formato y por cómic o manga | Mi colección |
| **Añadir un ejemplar**: elegir obra → elegir edición → formato y nota | Añadir un ejemplar |
| **Editar** el formato y la nota | Tu ejemplar |
| **Quitar un ejemplar**, con confirmación | Tu ejemplar |
| Ver los deseados, filtrando por cómic o manga | Deseados |
| **Añadir un deseado**: elegir obra → una edición o cualquiera | Añadir un deseado |
| **Quitar un deseado**, con confirmación | Deseado |

**Elegir no guarda nada**, ni en ejemplares ni en deseados: solo guarda el botón de confirmar, igual que en lecturas.

## 3. Tener, leer y desear son independientes

Es la regla del modelo, y ahora está comprobada **en la nube, con datos reales**:

| Caso | Qué hay en `tintomo-dev` |
|---|---|
| **Leída sin tenerla** | Berserk, «Leyendo», tomo 3 de 42. **Sin ejemplar** |
| **Tenida sin leerla** | Arrugas, ejemplar físico de Astiberri, ISBN 9788496815391, con nota. **Sin lectura** |
| **Deseada, ni leída ni tenida** | Batman de Scott Snyder, cualquier edición. **Ni ejemplar ni lectura** |

Tres obras distintas, tres conjuntos distintos, y ninguno arrastra a los demás.

## 4. Lo que impide un error

- **Una escritura solo cuenta si el servidor devuelve la fila.** Un `insert` o un `delete` que RLS filtre se trata como error de permisos, nunca como éxito.
- **Todo filtra por la cuenta de la sesión**, además de por RLS: `eq('user_id', …)` en cada consulta y en cada borrado.
- **El borrado no toca otras tablas.** Hay una prueba que comprueba que el repositorio no nombra `reading_logs`, `wishlist_entries`, `favorite_works` ni `lists` al quitar un ejemplar.
- **Un fallo nunca se sustituye por la demo:** se dice qué ha pasado y se ofrece reintentar.

## 5. Un detalle de PostgREST que conviene recordar

La consulta de ediciones **necesita nombrar las claves ajenas**: `editions` apunta dos veces a `publishers` (editorial y sello) y `publications` dos veces a `publication_contents` (contenido y publicación de origen). Sin nombrarlas, la API responde **300 por ambigüedad**. Hay una prueba que lo fija.

## 6. Pruebas

| Prueba | Resultado |
|---|---|
| Jest de la app | **160 de 160**, con **14 nuevas** de colección y deseados |
| `tools/db-check`, `catalog-import`, `catalog-audit` | 83, 29 y 53, sin fallos |
| TypeScript y ESLint | Sin errores |
| **Recorrido en Android contra `tintomo-dev`** | Añadir ejemplar, editar su nota, añadir deseado y verlos en las tres vistas |
| Comprobación en la base | Cada operación verificada leyendo `tintomo-dev` |

Capturas en `docs/capturas/demo-01/`.

## 7. Limitaciones que quedan

- **El año de la edición: migración escrita, pendiente de aplicar en la nube.** Ver «El año de la edición» más abajo.
- **No hay portadas**: etapa C.
- **No se puede registrar un ejemplar de una obra sin ediciones publicadas.** Con el catálogo actual, todas las obras tienen una.
- **Condición y fecha de adquisición** existen en la tabla pero no en la app todavía.
- **La colección no se puede compartir** desde la app: la visibilidad del perfil llega en la etapa E.

## 8. El año de la edición

El año de la edición española está verificado en CAT-02B —Arrugas 2007, Berserk Maximum 2017— pero no se podía guardar: `editions.released_on` es una **fecha completa** y las fuentes editoriales acreditan solo el año. Guardar el 1 de enero, a secas, sería afirmar un día que nadie ha publicado.

**No se ha añadido una columna de año.** El esquema ya resuelve esto para las fechas previstas: `expected_on` va acompañada de `expected_precision`. La migración `20261124001200_demo01_edition_year.sql` aplica el mismo patrón a la fecha de salida:

| Columna | Qué dice |
|---|---|
| `released_on` | La fecha, al **inicio** de la unidad verificada: 2007-01-01 |
| `released_precision` | Qué parte está comprobada: `year`, `quarter`, `month` o `day` |

Dos restricciones impiden el error:

- **`released_needs_precision`:** fecha y precisión van juntas o no van. No hay fechas de procedencia desconocida.
- **`released_precision_start_of_unit`:** con precisión de año, el día y el mes tienen que ser 1. Así una precisión de año **no puede esconder** un 15 de marzo inventado.

Las fechas que ya existían en el seed son completas y quedan con precisión `day`.

**La app no necesitó ningún cambio.** El dominio solo expone `year`, un número, así que ninguna pantalla puede imprimir un 1 de enero que no se ha verificado. El año aparece en cuanto el dato está en la base.

El importador ya escribe las dos columnas. Para las nueve ediciones que se importaron antes de que existieran, genera una sentencia por edición con `and released_on is null`: es idempotente y **nunca pisa** una fecha más precisa puesta a mano.

### Estado
- **Comprobado en local**, con las migraciones y el seed sobre PGlite: `db-check` 84 de 84, con tres comprobaciones nuevas de las restricciones.
- **En `tintomo-dev` todavía no está aplicada.** Hacen falta dos comandos con autorización: el `db push` de la migración y las nueve sentencias del año.
