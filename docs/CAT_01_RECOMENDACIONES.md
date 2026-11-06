# CAT-01 — Recomendaciones

Propuestas para decidir. Nada de esto está aprobado. No es asesoramiento legal.

## Conclusión

Las fuentes abiertas no bastan para el catálogo español: 68,7 % de ediciones exactas en una muestra favorable, con un objetivo del 75 %. La fuente más prometedora para ediciones españolas, DILVE, sigue sin medirse. **La siguiente decisión es pedir sus condiciones**, porque de ella depende el resto.

## Papel propuesto para cada fuente

| Fuente | Propuesta | Motivo |
|---|---|---|
| **DILVE** | Candidata principal para ediciones con ISBN | Encaje documental, pero sin medir y con condiciones privadas |
| **Wikidata** | Enriquecimiento de obras, autores e identificadores | CC0; 90,5 % de obras en manga; casi sin ediciones |
| **Open Library** | Referencia y posible carga desde dumps, tras confirmar | Mejor cobertura medida, pero su API no admite este uso como backend |
| **GCD** | Evaluar los dumps, tras confirmar licencia | Medición mínima; páginas oficiales contradictorias |
| **Metron** | Aparcar | Indicios de cobertura española nula o escasa, y cuenta por usuario |
| **Google Books** | Descartar para el catálogo | Limita cobrar a usuarios, crear bases propias y mezclar resultados |
| **Comic Vine** | Excluida | No comercial |

Se propone que el catálogo no dependa de una sola fuente. Una vía complementaria, sujeta a moderación, son las contribuciones de usuarios y un canal editorial para novedades.

## Cubiertas

Ninguna fuente concede públicamente una licencia comercial de portadas. Se propone:

1. Lanzar sin cubiertas de terceros, con las cubiertas generadas ya implementadas en la app.
2. Pedir permiso a DILVE y a las editoriales. Es la vía más directa para obtener derechos.
3. Registrar la base de uso de cada imagen, y no mostrar ninguna que no la tenga.

## Acciones que requieren tu aprobación

Implican contacto externo, cuentas o gasto. No se ha hecho ninguna.

| Prioridad | Acción | Coste conocido |
|---|---|---|
| 1 | Escribir a la FGEE (`fgee@dilve.es`): perfil aplicable, condiciones, derecho a mostrar datos y cubiertas, relación entre las tarifas | Tarifas publicadas: 400 € o 3.600 € al año sin IVA; no se sabe cuál aplica |
| 2 | Revisión legal: ShareAlike en una base combinada, derecho de bases de datos, cubiertas en España y la UE | Sin presupuesto |
| 3 | Consultar a Open Library sobre el uso de dumps | Sin coste publicado |
| 4 | Consultar a GCD la licencia vigente y el uso comercial | Sin coste publicado |
| 5 | Crear una cuenta de Metron o una clave de Google Books solo si se quiere medirlas | Sin coste conocido |
| 6 | Definir un contacto para el User-Agent (`CATALOG_AUDIT_CONTACT`) | Ninguno |

## Para cerrar CAT-01

1. Medir DILVE, o documentar su respuesta y una alternativa.
2. Completar las 4 referencias que faltan y resolver las 13 parciales, idealmente contra BNE o la Agencia del ISBN.
3. Añadir una muestra de control elegida sin sesgo hacia lo conocido: por ejemplo, novedades reales de un mes y fondo antiguo o grapa.
4. Reservar esa muestra para validar: las reglas actuales se ajustaron con la muestra medida.
5. Revisar manualmente los conflictos de año.
6. Revisar los umbrales del gate: exigir el 75 % solo tiene sentido con una muestra sin sesgo.

## Técnico

- Mantener el modelo de `CAT_01_MODELO_DATOS.md`. La medición confirma separar obra y edición: Wikidata identifica obras, Open Library ediciones, y títulos como `Serie Roja` solo existen en la edición.
- Guardar la procedencia por campo desde el primer día.
- Prever normalización de nombres en varias escrituras y de editoriales: los datos reales tienen kanji y erratas.
- Prever compilar la app de forma nativa. Requiere un JDK actual, que este equipo no tiene.
