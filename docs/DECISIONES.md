# Registro de decisiones

- 2026-10-21: mercado español primero, público general de narrativa gráfica, estética oscura editorial; Android primero, iOS después.
- 2026-10-28: versión gratuita generosa; funciones básicas de biblioteca, lectura, listas, reseñas y comunidad sin límites comerciales artificiales.
- 2026-11-05: arquitectura propuesta y aprobada para este arranque: React Native + Expo + TypeScript para app; Node.js + TypeScript para auditoría; Supabase/PostgreSQL futuro, sin despliegue inicial. Conservar proyecto anterior sin modificar.

Pendientes: nombre y registro de marca, fuentes/licencias del catálogo, MVP detallado, backend y precios Premium.

## Decisiones técnicas del arranque (2026-11-05)

- Expo SDK 58: versión instalada por el generador oficial y `latest` en npm. Funciona en emulador con Expo Go 58.0.5.
- Pestañas con `Tabs` de Expo Router en lugar de la plantilla `NativeTabs`: un solo componente para Android y web, sin duplicar código.
- Tipografía del sistema (serif, sans y mono): evita dependencias de fuentes hasta definir la marca.
- Cubiertas tipográficas generadas: la interfaz no depende de ninguna portada con derechos.
- Se eliminaron de `mobile/` archivos y dependencias de ejemplo de la plantilla recién generada; no se tocó ningún archivo previo del proyecto.
- `catalog-audit` sin dependencias de ejecución: usa `fetch` y `node:test`.
- La auditoría mide solo referencias verificadas, y las evidencias no pueden proceder de las fuentes auditadas.
- User-Agent sin datos personales: el contacto es opcional y lo define quien ejecuta la herramienta.
- DILVE es un marcador sin implementación: sin acceso real no se puede comprobar su formato.
- Las cifras del gate cuentan referencias verificadas. Las obras distintas se informan aparte (`npm run review`) para no confundir tomos o ediciones con obras.
- Una coincidencia por contención de título exige contener todas las palabras del título corto.

## Pendientes tras CAT-01

Sin aprobar. Propuestas en `CAT_01_RECOMENDACIONES.md`.

1. Autorizar el contacto con la FGEE sobre DILVE.
2. Revisión legal de ShareAlike, bases de datos y cubiertas.
3. Autorizar consultas a Open Library y GCD.
4. Decidir si se miden Metron y Google Books.
5. Definir contacto para el User-Agent.
6. Identidad de Git y primer commit.
7. Instalar un JDK actual para compilar de forma nativa.
