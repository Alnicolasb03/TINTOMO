# catalog-import

Importador del **primer catálogo real** de TINTOMO. Node 22 y TypeScript estricto, como el resto de `tools/`.

**No escribe en ninguna base de datos.** Valida, compone y genera dos archivos SQL; aplicarlos es siempre una decisión y una orden a mano.

## De dónde sale cada dato

| Dato | Fuente |
|---|---|
| Edición española: editorial, año, ISBN, formato y procedencia | `tools/catalog-audit/sample/sample.json`, la muestra verificada de CAT-01 |
| Identidad de la obra, títulos, autoría y clasificación | `data/seleccion.json`, decisiones del equipo editorial |
| Año de primera publicación, identificador y editorial original | Wikidata (CC0), verificado por `verify-wikidata` |

Nada más entra. Si un dato no viene de una de las tres, no se importa: se queda vacío.

## Órdenes

```
npm run verify-wikidata   # consulta Wikidata obra a obra y escribe results/wikidata.json
npm run validate          # compone data/catalogo-inicial.json y lo comprueba
npm run build-sql         # genera results/importar.sql y results/deshacer.sql
npm test                  # pruebas
npm run typecheck
```

### Importar solo unas obras

```
npm run build-sql -- --subconjunto primera-importacion
```

Los subconjuntos están en `data/subconjuntos.json`, por clave de obra. Los archivos salen con el nombre al final: `importar-primera-importacion.sql` y `deshacer-primera-importacion.sql`. **Los identificadores no cambian**, así que importar primero un subconjunto y luego el conjunto completo no duplica nada.

`verify-wikidata` va en serie, agrupa hasta 50 elementos por llamada, espera 2,5 s entre peticiones y respeta `Retry-After`. Se identifica con un User-Agent del proyecto, **sin ningún dato personal**. Solo acepta un elemento si **coincide algún autor** y si su clase es de cómic; lo que rechaza queda escrito con el motivo.

## Garantías

- **Idempotencia.** Los identificadores son UUID v5 deterministas a partir de una clave natural, y cada `insert` lleva `on conflict do nothing`. Repetir la importación no duplica nada.
- **Deduplicación.** Dos obras con la misma clave o con el mismo ISBN son un error, no un aviso. Las personas y las editoriales se comparten por nombre normalizado.
- **Nada inventado.** Un ISBN con dígito de control incorrecto es un error. Un año sin fuente es un error. Una edición española sin página de procedencia no se importa.
- **Un ISBN-10 se guarda como ISBN-10**, en su propio esquema. El ISBN-13 equivalente se calcula y se informa, pero **no se guarda sin confirmarlo en una fuente**: sería un identificador que nadie ha publicado.
- **Los ISBN cuelgan de la edición**, nunca de la obra. La obra no tiene ISBN.
- **No toca datos de personas.** El SQL generado no nombra `reading_logs`, `profiles`, `copies`, `reviews`, `lists` ni `wishlist_entries`. Hay una prueba que lo comprueba.
- **Procedencia.** Cada obra deja filas en `field_provenance` diciendo qué fuente sostiene cada campo.

## Deshacer

`results/deshacer.sql` borra **solo** lo que creó el importador, y solo si nadie lo usa:

1. Una obra con lectura, favorito, reseña, deseado, ejemplar o entrada de lista **no se borra**: pasa a `withdrawn` y su dueño conserva su registro.
2. El resto se borra en orden, de lo dependiente a lo principal.
3. Las personas y las editoriales solo se borran si quedan sin usar.

Al terminar avisa de cuántas obras se conservaron. Hay una prueba que comprueba que no menciona ningún identificador ajeno al plan.

## Aplicar

Local, con Supabase en marcha:

```
docker exec -i supabase_db_tintomo psql -U postgres -d postgres < results/importar.sql
```

En remoto **no se aplica sin autorización expresa**, y se hace con la CLI contra el proyecto vinculado.
