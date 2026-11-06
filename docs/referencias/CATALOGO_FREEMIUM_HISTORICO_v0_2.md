# App de cómics — Fase 01: Catálogo y política Freemium (v0.2)
Fecha: 28 de octubre de 2026
Estado: propuesta de arquitectura; autorizaciones y pruebas pendientes.

## Decisiones aprobadas
- Mercado inicial: España; público: lectores de cómic, manga y novela gráfica; estética: oscura editorial; Android primero.
- Política de producto: la versión gratuita debe ser ampliamente utilizable y no restringir artificialmente biblioteca, lecturas, reseñas ni listas.

## Política Freemium propuesta
**Gratis:** biblioteca sin límite artificial de registros; progreso y fechas de lectura; reseñas, valoraciones, listas públicas y privadas; seguimiento social; búsqueda y filtros básicos; avisos básicos de novedades; escáner de ISBN/EAN cuando esté implementado; exportación CSV.
**Premium:** estadísticas avanzadas, personalización, informes y herramientas especializadas que no bloqueen las funciones esenciales. Precios y viabilidad económica pendientes de validación. Prevención razonable de abuso y cuotas técnicas de seguridad no equivalen a límites comerciales artificiales.

## Fuentes investigadas y decisión provisional
| Fuente | Utilidad | Riesgo o condición | Acción |
|---|---|---|---|
| DILVE | Ediciones españolas, ISBN, editoriales, novedades, cubiertas | Acceso comercial, conservación y redistribución por confirmar | Solicitar condiciones por escrito |
| Metron | Series, números, creadores, referencias cruzadas | CC BY-SA 4.0; obligaciones de atribución/compartir igual; portadas separadas | Probar API y revisar integración legal |
| Grand Comics Database | Series, números, créditos | CC BY-SA 4.0; cobertura española por comprobar; imágenes separadas | Prueba de cobertura y descarga autorizada |
| Wikidata | Identificadores, autores, títulos multilingües | CC0; cobertura irregular | Usar como enriquecimiento y conciliación |
| Open Library | Obras, ediciones e ISBN | API no destinada a backend comercial masivo; revisar dumps | Prueba limitada y permisos |
| Comic Vine | Cómic estadounidense | API explícitamente no comercial | Excluir salvo licencia escrita |

## Modelo conceptual
- Obra (identidad narrativa), títulos localizados, contribuyentes y relaciones.
- Serie/publicación y unidades: capítulos, entregas, volúmenes, recopilatorios, variantes; relaciones de contenido entre unidades.
- Edición: editorial, país, idioma, formato, fecha, ISBN/EAN opcional, cubierta con licencia específica.
- Usuario: progreso de lectura, sesiones/relecturas, biblioteca de ejemplares, deseos, listas, reseñas y seguidores.
- Identificadores UUID internos, identificadores externos separados; ISBN nunca como clave única de obra.
- Proveniencia por campo: fuente, identificador externo, fecha de extracción, licencia, atribución y permisos de publicación.

## Estrategia de adquisición y actualización
1. Importaciones programadas solo desde fuentes y acuerdos autorizados.
2. Normalización, conciliación de títulos y detección de duplicados con revisión humana.
3. Contribuciones comunitarias moderadas y trazables.
4. Canal editorial para novedades y correcciones; nunca para alterar reseñas de usuarios.
5. Gestión independiente de derechos de imágenes; no copiar portadas de competidores.

## Prueba de viabilidad antes de desarrollo intensivo
- Muestra estratificada de 100 referencias (25 manga, 25 cómic estadounidense, 25 europeo, 25 novela gráfica/otros) con edición española concreta cuando exista.
- Medir: obra encontrada, edición exacta encontrada, ISBN correcto, portada autorizada, fecha/editorial correctas, duplicados, latencia y coste por consulta/importación.
- Umbrales provisionales para decidir: >=90% de obras y >=75% de ediciones españolas exactas en la muestra; 0 imágenes publicadas sin base de uso documentada. Ajustar tras prueba real.
- Estimar costes mensuales para 1.000, 10.000 y 100.000 usuarios activos; medir solicitudes y almacenamiento, no inventar precios.

## Riesgos abiertos
- DILVE: licencia comercial y costes no confirmados.
- Compatibilidad CC BY-SA con otros datos y derechos de base de datos: revisión jurídica pendiente.
- Derechos de portadas y sinopsis: autorización diferenciada.
- Identidad entre obra original y traducciones/recopilatorios: diseño relacional por validar.
- Ingesta de datos no equivale a disponer de permisos de redistribución.

## Siguiente gate (Gate CAT-01)
1. Obtener respuesta de DILVE o documentar ausencia de respuesta y alternativa.
2. Probar Metron, GCD y Wikidata con la muestra de 100 referencias.
3. Documentar licencias y permisos campo por campo.
4. Definir esquema SQL preliminar y reglas de deduplicación.
5. Aprobar fuentes para un prototipo con datos reales y cubiertas permitidas.

## Referencias oficiales
- DILVE: https://web.dilve.es/asistencia-2/preguntas-frecuentes/
- Metron comercial: https://metron-project.github.io/blog/commercial-api-use
- Metron API: https://github.com/Metron-Project/metron/blob/master/api/README.md
- Open Library API: https://openlibrary.org/developers/api
- Comic Vine API: https://comicvine.gamespot.com/api/
- Wikidata licencia: https://www.wikidata.org/wiki/Wikidata:Licensing
- GCD dataset LOC: https://www.loc.gov/resource/gdcdatasets.2018487926_2024-08-15/
