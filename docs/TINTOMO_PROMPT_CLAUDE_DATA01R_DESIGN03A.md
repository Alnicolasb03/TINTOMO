# TINTOMO — Encargo siguiente para Claude Code
## DATA-01R (revisión previa a Supabase) + DESIGN-03A (piloto Biblioteca nocturna)

Actúa como arquitecto sénior de PostgreSQL/Supabase y desarrollador/diseñador de producto React Native/Expo. Trabajas directamente en el repositorio TINTOMO, pero conservas el control humano de las decisiones irreversibles.

**DECISIÓN APROBADA:** la dirección artística de TINTOMO es **B — Biblioteca nocturna**. TINTOMO sigue siendo nombre provisional. El director de producto proporciona la especificación `docs/DESIGN_03_BIBLIOTECA_NOCTURNA.md` (comprueba que existe; si no, pide que se copie antes de implementar el diseño). La aplicación mantiene una versión gratuita generosa sin límites artificiales para biblioteca, lecturas, reseñas, listas y funciones sociales básicas.

## 0. Inspección, seguridad y Git
1. Lee `CLAUDE.md`, `docs/DECISIONES.md`, `docs/ESTADO.md`, `docs/HANDOFF.md`, los informes PRODUCT-03/DATA-01 y las ocho migraciones de `supabase/migrations/`. Lee la nueva especificación de diseño.
2. La rama anterior es `product-03-data-01` y el commit informado es `8c967c1`. Verifica realmente estado, rama, historia y pruebas: no supongas que `main` está al día.
3. Si la rama está limpia y las pruebas clave pasan, puedes fusionarla en `main` con fast-forward seguro; si no, detente e informa. Crea después rama `data-01r-design-03a` o dos ramas sucesivas si facilita commits separados.
4. No sobrescribas modificaciones de usuario, no hagas push, no uses secretos ni credenciales, y no ejecutes `supabase db push`, `db reset --remote`, ni operaciones destructivas sobre proyectos remotos.
5. Detecta posibles archivos artísticos originales que no deban estar en Git, pero no los borres sin permiso. Documenta recomendaciones de limpieza de repositorio.

## A. DATA-01R — revisión y endurecimiento del modelo ANTES de conectar Supabase
Objetivo: preparar migraciones reproducibles y políticas robustas. Las 52 pruebas con PGlite y las 103 pruebas de la app son un buen avance, **no una certificación del backend real de Supabase**.

### A1. Revisar decisiones de datos difíciles de revertir
- **Demografía:** eliminar o justificar la regla de una sola demografía por obra. Preferir relación flexible con procedencia, prioridad y nivel de certeza. No confundir shōnen/seinen con géneros, ni asumir que la tradición editorial siempre es única sin excepción.
- **Diario y reseñas:** permitir múltiples eventos de lectura/relectura de una misma obra y fechas independientes, sin obligar a publicar varias reseñas públicas. La reseña principal puede seguir siendo una por usuario/obra si se justifica; debe ser editable y conservar historial básico donde sea necesario.
- **Obra, volumen, publicación, edición, ejemplar:** comprobar que series abiertas, tomos, recopilatorios, integrales, números sueltos e ISBN permiten relaciones y duplicados legítimos; preservar identificadores internos estables.
- **Favoritos:** hasta cinco obras ordenables, con restricciones que contemplen concurrencia y cambios de orden.
- **Usuarios:** precisar reglas de borrado de cuenta, retención, perfiles públicos y privados, bloqueos y seguidores autorizados; documentar qué se borra o anonimiza.
- **Novedades:** distinguir fecha anunciada y confirmada, fuente, verificación, cancelación, editorial de edición española y separación Cómics/Manga.
- **Recomendaciones:** preparar datos y consentimiento sin implementar algoritmo ni revelar historial privado de terceros.

### A2. Auditar migraciones y seguridad
- Revisar los ocho scripts existentes, orden, idempotencia donde proceda, índices, integridad y dependencias de `auth.users`, `auth.uid()`, roles `anon`/`authenticated`/`service_role` y esquemas internos.
- Auditar `GRANT`, `REVOKE` y políticas RLS para `SELECT`, `INSERT`, `UPDATE`, `DELETE`, incluido el caso de anónimos, perfiles públicos, relaciones de seguidores, bloqueo en ambos sentidos, listas y reseñas privadas, catálogo sin publicar, portadas no aprobadas y notas privadas de ejemplares.
- Revisar funciones `SECURITY DEFINER`: propietario, permisos `EXECUTE`, esquema `search_path` fijado y exposiciones accidentales. Revisar vistas (usar `security_invoker` si se exponen) y RPC.
- Comprobar pruebas negativas reales (lecturas cruzadas, suplantación, escritura no permitida, escalamiento de rol) y el problema de las operaciones que devuelven cero filas sin error.
- No confiar en claims editables por el usuario para autorizar acciones administrativas.
- Usar `supabase/tests`/pgTAP cuando sea viable, además de la batería PGlite. Si el entorno no permite ejecutar Supabase local, preparar los tests y señalar **NO EJECUTADOS**, sin presentarlos como aprobados.
- No aplicar `supabase/seed.sql` en un proyecto remoto; dejar la separación inequívoca y documentada.
- Evaluar índices y coste de RLS a medida que crezca el número de usuarios y publicaciones.

### A3. Compatibilidad con Supabase real
- Reconocer que PGlite ejecuta PostgreSQL pero el arnés imita partes del entorno Supabase; enumerar las diferencias que aún requieren verificación: Auth, JWT, privilegios, API, Storage, comportamiento de migraciones y versiones.
- No crear proyecto remoto ni instalar Docker/JDK sin autorización. No ejecutar `supabase init` sobre la carpeta `supabase/` existente sin verificar contenido y consecuencias.
- Dejar instrucciones claras para el siguiente gate DATA-02: proyecto `tintomo-dev` en región UE, identidad/auth, `supabase migration list` y dry-run de migraciones antes de cualquier push, pruebas RLS con dos identidades auténticas, rollback planificado.
- Recomendación inicial de login (por ejemplo, correo + verificación), a confirmar por el director de producto antes de DATA-02.

### A4. Pruebas y entregables de DATA-01R
- Añadir migración correctiva posterior, en vez de reescribir silenciosamente migraciones ya publicadas; como aún no se han aplicado remotamente, documenta si consolidar el historial es seguro, pero no lo hagas sin justificación.
- Ejecutar TS/lint y suites pertinentes de `tools/db-check`, `mobile`, `catalog-audit` si afectadas.
- Registrar número real de pruebas y limitaciones. Documentar `docs/DATA_01R_REVISION.md`, actualizar `DECISIONES`, `ESTADO`, `HANDOFF`.
- Crear commit local separado `fix(data): revisar modelo y seguridad antes de Supabase`.
- No pasar a DATA-02. No crear usuarios reales ni conectar backend.

## B. DESIGN-03A — piloto visual aprobado: Biblioteca nocturna
**Solo después de terminar A con resultado que permita continuar sin riesgos de integridad.** Si A queda bloqueado, entrega su informe; puedes documentar el piloto visual sin modificar código, pero no hagas cambios de esquema adicionales por el diseño.

1. Utiliza como fuente de diseño `docs/DESIGN_03_BIBLIOTECA_NOCTURNA.md`.
2. Construye el nuevo sistema de diseño B (verde carbón, papel cálido, salvia/menta y acento cálido ocasional). Evita que un cambio de tokens global afecte involuntariamente las pantallas aún no migradas.
3. Conserva Newsreader e IBM Plex Sans; mejora jerarquías y compacidad sin texto recortado ni promesas visuales de funciones inexistentes.
4. Rediseña únicamente **Inicio y Biblioteca**, manteniendo datos y navegación de demostración. Las tres vistas de Biblioteca siguen independientes: Mis lecturas, Mi colección, Deseados. Mantener filtros y estado al volver desde ficha.
5. No generar, copiar o descargar portadas comerciales; solo utilizar cubiertas ficticias ya autorizadas con fallback tipográfico. No incrustar la imagen de referencia en la app ni en el repositorio.
6. Inicio: continuar leyendo, novedades demo separables Cómics/Manga y selecciones editoriales fijas. No inventar novedades ni recomendaciones algorítmicas.
7. Biblioteca: contenido visible pronto, filas de lectura con progreso, cuadrícula colección y deseos claramente diferenciados; evitar tarjetas y chips excesivos. Conservar obra versus edición versus ejemplar versus lectura.
8. Mantener los iconos, rutas y acciones existentes; no reformar todavía Perfil, Social, Explorar ni la base remota.
9. Accesibilidad: contrastes medidos, áreas táctiles, etiquetas accesibles, navegación y tamaños de fuente efectivos medidos a 360/411 dp, 100/130/200 %. No capar `fontScale`. Ejecutar TalkBack básico si está disponible o dejar pendiente explícitamente.
10. Probar con imágenes, sin imágenes y falla de imágenes; comprobar sin regresiones navegación, filtros y datos locales. Crear comparativas ANTES/DESPUÉS a mismos tamaños, con y sin portadas.
11. Documentar `docs/DESIGN_03_PILOTO.md`, actualizar `ESTADO`, `HANDOFF`, decisiones. Ejecutar TypeScript, lint, tests, Expo Doctor y emulador. Crear commit local específico `feat(ui): piloto Biblioteca nocturna` sin fusionar ni subir.

## INFORME FINAL
Presenta en español:
1. Estado de Git y commits.
2. Hallazgos y cambios de DATA-01R; esquema/migraciones/políticas y resultados de las pruebas realmente ejecutadas.
3. Riesgos aún pendientes antes de Supabase, incluyendo compatibilidad Auth/RLS y uso seguro del seed.
4. Capturas de Inicio y Biblioteca, diferencias de diseño, componentes modificados y problemas visuales.
5. Pruebas automáticas y de emulador, sus límites y pendientes para iOS y móvil físico.
6. Decisiones que debe aprobar el director de producto para crear `tintomo-dev`.

Cierra separadamente:
**DATA-01R: SUPERADO / PARCIAL / BLOQUEADO**
**DESIGN-03A: SUPERADO / PARCIAL / BLOQUEADO**

Detente: no empieces DATA-02, no conectes Supabase remoto y no rediseñes el resto de pantallas sin aprobación.
