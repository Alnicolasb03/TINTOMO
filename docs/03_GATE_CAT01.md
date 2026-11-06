# GATE CAT-01 — Investigación del catálogo

## Objetivo
Demostrar la viabilidad técnica, de cobertura y de licencias del catálogo español, no descargar indiscriminadamente datos.

## Fuentes candidatas
DILVE (acceso pendiente), Grand Comics Database, Metron, Wikidata, Open Library, Google Books. Comic Vine solo como referencia sin uso de API salvo permiso comercial explícito.

## Muestra
100 referencias verificadas: 25 manga, 25 cómic estadounidense, 25 europeo y 25 novela gráfica/otros. Incluir reediciones, volúmenes, integrales, publicaciones antiguas y recientes. No inventar ISBN ni ediciones. Si no existe lista verificable de 100, crear una muestra parcial y explicar la brecha.

## Métricas
Obra correcta, edición española exacta, autores, editorial, ISBN cuando proceda, cobertura por segmento, falsos positivos, conflictos, duplicados, procedencia por campo, latencia y permisos legales de reutilización. Objetivos preliminares: >=90% de obras, >=75% de ediciones españolas concretas en una muestra realmente verificada; 0 cubiertas presentadas como reutilizables sin derechos documentados.

## Legal y operativo
Leer documentación oficial de permisos, almacenaje, atribución, acceso comercial y portadas. Sin credenciales ni consentimiento no ejecutar consultas restringidas. Usar throttling, timeout, reintentos limitados y registro de errores. Evitar pruebas masivas.

## Entregables
`docs/CAT_01_FUENTES.md`, `docs/CAT_01_MODELO_DATOS.md`, `docs/CAT_01_RESULTADOS.md`, `docs/CAT_01_RECOMENDACIONES.md`, CSV/JSON de muestras y salidas donde esté permitido, tests y guía reproducible.

## Cierre
Estado SUPERADO/PARCIAL/BLOQUEADO sustentado en evidencia; no pasar al siguiente gate sin autorización.
