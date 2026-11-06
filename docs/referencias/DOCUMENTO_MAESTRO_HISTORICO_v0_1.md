# APP DE CÓMICS — DOCUMENTO MAESTRO DE PRODUCTO
Versión 0.1 · 21 de octubre de 2026 · Estado: investigación inicial, no aprobado para implementación completa.

## 1. Decisiones aprobadas
- Mercado inicial: España.
- Público: lectores de todo tipo de cómic, manga, novela gráfica, manhwa, webtoon y formatos afines.
- Identidad visual: oscura, elegante y editorial.
- Plataforma inicial: Android; iOS posteriormente.
- Inspiración de experiencia social: Letterboxd.
- Nombre comercial: pendiente de investigar y validar.

## 2. Visión
Crear una plataforma social de descubrimiento y registro de narrativa gráfica que permita compartir lecturas y listas, mantener un diario lector y gestionar colecciones y ediciones físicas o digitales.

## 3. Hipótesis de diferenciación (pendientes de validar)
1. Descubrimiento transversal entre tradiciones editoriales y formatos.
2. Perfil social centrado en identidad y gusto lector.
3. Biblioteca dual: obras leídas versus ediciones poseídas.
4. Localización y cobertura de ediciones españolas.

## 4. Competidores: primera investigación documental
### Whakoom
Funciones verificadas: catalogación, código de barras, deseos, reseñas, seguimiento, novedades españolas y alertas; parte de las herramientas de lectura/novedades están en PRO. En Google Play, más de 100.000 descargas y aproximadamente 4,0 estrellas en consulta de octubre de 2026. Hay reseñas críticas con cambios de pago; no son muestra representativa.
Fuente: https://play.google.com/store/apps/details?id=com.whakoom.app
### League of Comic Geeks
Funciones verificadas: colecciones, pull lists, reseñas, comunidad, novedades, seguimiento de autores/personajes, escaneo, listas compartidas. Más de 100.000 descargas y aproximadamente 4,7 estrellas en Google Play en consulta de octubre de 2026.
Fuentes: https://play.google.com/store/apps/details?id=com.LeagueofComicGeeks.app2 ; https://apps.apple.com/us/app/comic-geeks/id874775221
### Goodreads
Competidor indirecto: estanterías, diario, reseñas, seguimiento y descubrimiento social. No se ha auditado su cobertura de cómic español.
Fuente: https://www.goodreads.com/blog/show/670-new-goodreads-homepage-now-rolling-out-to-everyone
### Pendientes de auditoría
Letterboxd (patrones sociales); AniList, MangaUpdates y otras herramientas de manga; comparación práctica en dispositivos Android; análisis sistemático de reseñas y precios actuales.

## 5. Mercado
EFE informó de 4.542 títulos nuevos publicados en España en 2025, según Tebeosfera. Este dato describe actividad editorial, no usuarios potenciales de la app.
Fuente: https://efe.com/cultura/2026-03-14/industria-comic-datos-2025-espana/
Complemento: Libro Blanco del Cómic en España, Ministerio de Cultura: https://www.cultura.gob.es/actualidad/2024/01/240118-presentacion-libro-blanco-comic.html

## 6. MVP propuesto (pendiente de validación)
- Identidad: alta, login, perfil y preferencias.
- Catálogo: búsqueda, filtros, obras, autores, series y ediciones.
- Biblioteca: tengo, leído, leyendo, pendiente, deseado; estados independientes de propiedad y lectura.
- Diario: valoraciones, reseñas, fecha y control de spoilers.
- Listas: creación, orden, visibilidad privada/pública y enlaces para compartir.
- Comunidad: seguir perfiles, actividad y descubrimiento básico.
Exclusiones: chat, mercado de segunda mano, valoraciones económicas, IA recomendadora avanzada y herramientas profesionales.

## 7. Modelo conceptual de datos
Obra; Serie; Entrega/Volumen; Edición; Persona/Crédito; Editorial; Identificador externo; Usuario; Registro de lectura; Ejemplar poseído; Valoración; Reseña; Lista; Elemento de lista; Seguimiento; Actividad. La relación exacta entre obras y publicaciones necesita diseño detallado; no imponer jerarquía única a todos los formatos.

## 8. Arquitectura candidata, no cerrada
React Native + Expo + TypeScript; Supabase/PostgreSQL; Git/GitHub; Claude Code para implementación con tests. Requiere validar herramientas de UI, licencias de datos, costes y seguridad antes de congelar arquitectura.

## 9. Riesgos y mitigaciones
- Catálogo incompleto: pruebas de cobertura por muestras estratificadas.
- Derechos de metadatos/portadas: auditoría de licencia y permisos, procedencia por campo.
- Red social vacía: listas editoriales de arranque y usuarios piloto.
- Migración desde otras apps: investigar exportaciones legales y formatos autorizados.
- Moderación y privacidad: bloqueo, denuncia, políticas de contenido, borrado/exportación y RGPD.
- Internacionalización: identificadores independientes del idioma, títulos alternativos, Unicode y traducciones.
- Monetización: no fijar precios definitivos sin validar costes y disposición a pagar.

## 10. Criterios de cierre de Fase 01
[ ] Auditar 6-8 competidores con evidencia y fecha.
[ ] Entrevistar 12-20 lectores variados en España (manga, europeo, americano, novela gráfica).
[ ] Probar cobertura de al menos 100 obras/ediciones representativas en fuentes autorizadas.
[ ] Verificar licencias y costes de metadatos e imágenes.
[ ] Identificar 3 tareas principales de usuario y validar prototipo de baja fidelidad.
[ ] Priorizar MVP con criterios de aceptación y riesgos.
[ ] Decidir posicionamiento, métricas y plan de beta.

## 11. Próximas acciones
1. Completar auditoría competitiva incluyendo precios, exportaciones, funciones sociales y cobertura española.
2. Diseñar entrevista de usuarios y matriz de necesidades.
3. Realizar estudio de APIs y derechos de imágenes.
4. Congelar alcance de MVP antes de solicitar código a Claude.

## 12. Registro de decisiones
2026-10-21: España primero; todos los lectores; estética oscura editorial. Todo lo demás es propuesta o hipótesis hasta aprobación expresa.
