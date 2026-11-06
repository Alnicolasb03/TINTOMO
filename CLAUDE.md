# Instrucciones permanentes para Claude Code — COMIC_APP

## Fuente de verdad
Lee primero `docs/01_PRODUCTO.md`, `docs/02_TECNOLOGIA.md`, `docs/03_GATE_CAT01.md`, `docs/DECISIONES.md`, `docs/ESTADO.md`. Los documentos en `docs/referencias/` son históricos y pueden contener hipótesis NO verificadas.

## Objetivo
Aplicación de descubrimiento, diario de lectura, biblioteca y comunidad de cómic, manga y novela gráfica. España primero, Android primero con futuro iOS. Estética oscura editorial. Freemium generoso.

## Stack obligatorio
- App: React Native + Expo + TypeScript y Expo Router, en `mobile/`.
- Backend previsto: Supabase/PostgreSQL, **no crear recursos ni conectar cuentas sin autorización**.
- Investigación de catálogo: Node.js + TypeScript, en `tools/catalog-audit/`.
- No introducir Python, Kotlin, Java ni PHP salvo justificación y aprobación explícita; Android Studio se usa para SDK/emulador.

## Procedimiento
1. Inspeccionar archivos y repositorio; proponer un plan breve y ejecutarlo por etapas autorizadas.
2. Nunca tocar el proyecto antiguo ni rutas fuera de la carpeta de trabajo; nunca eliminar/renombrar archivos existentes sin autorización.
3. No publicar, desplegar, contratar, crear proyectos externos, conectar cuentas, abrir repositorios públicos ni gastar dinero sin aprobación.
4. Mantener claves fuera del repositorio. `.env` ignorado; solo `.env.example` sin secretos.
5. Mantener TypeScript estricto, código mantenible, pruebas y documentación; no inventar resultados de APIs o licencias.
6. Documentar procedencia/licencia por fuente y tratar las cubiertas como material de derechos independientes.
7. Al finalizar cada bloque, ejecutar comprobaciones y actualizar `docs/ESTADO.md`, `docs/DECISIONES.md` y `docs/HANDOFF.md`.
8. Informar de pruebas ejecutadas, resultados reales, fallos y siguiente decisión requerida. No marcar superado un gate sin evidencia.

## Diseño de datos
Separar la **identidad de obra** de serie, publicación (número/tomo), edición y ejemplar; permitir recopilatorios y relaciones muchos-a-muchos. Progreso/lectura y propiedad independientes. ISBN no es identificador primario de obra. Identificadores externos separados de internos. Internacionalización preparada desde el diseño.

## Freemium
No limitar artificialmente obras guardadas, lecturas, listas, reseñas, seguimiento ni exportación básica. Premium ofrecerá extras; aplicar protección razonable contra abuso sin confundirla con un muro de pago.
