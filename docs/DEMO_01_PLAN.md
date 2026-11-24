# DEMO-01 — Plan de trabajo

Actualizado: 2026-11-24. **Plan propuesto, pendiente de aprobación.** No se ha ejecutado ningún cambio estructural.

Objetivo: una versión demostrativa **completa, estable y creíble** de TINTOMO, para enseñar en portfolio, currículum y entrevistas. No es un lanzamiento comercial.

## 1. Estado real, hoy

### Lo que ya es auténtico

| Pieza | Estado |
|---|---|
| **Esquema de datos** | 47 tablas en PostgreSQL, con 11 migraciones aplicadas e idénticas en local y en `tintomo-dev`. Separa obra, serie, publicación, edición y ejemplar |
| **Seguridad** | RLS en todas las tablas de personas. Verificada contra la nube: **62 comprobaciones, 0 fallos** |
| **Autenticación** | Registro con correo real, confirmación por enlace, sesión, recuperación y caducidad. Probado contra `tintomo-dev` |
| **Persistencia de sesión** | Sobrevive a cerrar la app y a reiniciar el dispositivo. Verificado |
| **Catálogo real** | **9 obras** con su serie, publicación, edición e ISBN en `tintomo-dev`. Marvel, DC, Image, manga, manhwa, novela gráfica y cómic español |
| **Mis lecturas** | Listar, añadir con confirmación, editar estado y progreso, y quitar con confirmación. Todo contra Supabase |
| **Importador de catálogo** | Reproducible, idempotente, con procedencia por campo y deshacer seguro |
| **Identidad visual** | «Biblioteca nocturna» aplicada en Inicio y Biblioteca |

### Lo que sigue siendo demostración

**Diez de las dieciocho pantallas leen datos ficticios locales.** El repositorio de Supabase implementa **3 métodos de 12**.

| Pantalla | Hoy | Lo que falta |
|---|---|---|
| **Inicio** | Demo entera | Destacados y lecturas recientes reales |
| **Explorar** | Demo, y son **25 líneas**: dos secciones sin búsqueda ni filtros | Búsqueda, filtros y resultados reales |
| **Biblioteca → Mi colección** | Demo | Ejemplares reales: `copies` y `copy_notes` |
| **Biblioteca → Deseados** | Demo | Deseos reales: `wishlist_entries` |
| **Ficha de obra** | Demo | Obra, ediciones y acciones reales |
| **Perfil** | Demo | Perfil, favoritos y privacidad reales |
| **Social / Comunidad** | Demo | Seguimiento, listas y reseñas reales |
| **Perfil ajeno, lista, colección ajena** | Demo | Lectura según RLS |
| **Editar perfil** | Demo | Escritura en `profiles` |

**Lo importante:** las pantallas **ya existen y están diseñadas**. El trabajo no es inventarlas, es **conectarlas**. Las tablas y las políticas también existen.

### Lo que no existe todavía

- **Portadas reales.** `cover_assets` está **vacía**, y su columna es `storage_path`, pensada para un archivo propio: **no admite enlazar una imagen externa sin una migración**.
- **Búsqueda** en ninguna pantalla.
- **Borrado de cuenta**, ni solicitud ni ejecución.
- **Demo instalable**: no hay EAS configurado, ni `projectId`, ni APK.
- **README ni documentación de portfolio** en el repositorio.

## 2. Calidad actual, medida hoy

| Comprobación | Resultado |
|---|---|
| Jest de la app | **146 de 146** |
| `tools/db-check` | **83 de 83** |
| `tools/catalog-import` | **29 de 29** |
| `tools/catalog-audit` | **53 de 53** |
| TypeScript y ESLint | Sin errores |
| **Expo Doctor** | **19 de 20** |

**El fallo de Expo Doctor es deuda recurrente, no una avería:** Expo publica parches del SDK 58 cada pocos días y hoy van cuatro por detrás (`expo`, `expo-router`, `expo-sqlite`, `jest-expo`). Se arregla con `expo install --fix`, pero volverá a aparecer. **Propuesta:** fijarlo justo antes de compilar la demo y no perseguirlo a diario.

## 3. Riesgos y dependencias

| Riesgo | Gravedad | Qué propongo |
|---|---|---|
| **Portadas reales sin derechos claros** | **Alto.** Es el punto que más puede lucir y el que más fácil es hacer mal | Investigación propia antes de tocar código. Ninguna imagen entra sin base documentada. Ver §5 |
| **Mostrar portadas exige migración** | Medio | `cover_assets` no admite URL externa. Hace falta una migración nueva, y **la autorizas tú** |
| **Sin JDK moderno** | **Alto para la Fase 5** | Hay Java 8; Android moderno pide 17. O instalas un JDK, o compilamos en la nube con EAS |
| **EAS puede costar dinero** | Medio | Tiene plan gratuito con cola. **No ejecuto ninguna compilación sin preguntarte** |
| **Correo de Supabase limitado** | Medio | El de serie solo envía a direcciones del proyecto. Un evaluador externo no podría registrarse. Ver §6 |
| **DILVE sin contrato** | Medio | 3.600 €, 400 € o «consultar», y no sabemos cuál nos toca. **No se usa DILVE** en DEMO-01 |
| **Ampliar a 30-50 obras a mano** | Medio | Es el trabajo más lento. Se hace por lotes verificados, sin bajar el listón |
| **Catálogo pequeño** | Bajo | Con 30-50 obras la app ya parece real |

## 4. Etapas propuestas

Ocho etapas, cada una con su commit, sus pruebas y sus evidencias. **Entre la A y la B hay una decisión tuya.**

### Etapa A · Conectar la Biblioteca entera
Mi colección y Deseados contra Supabase: ejemplares físicos y digitales, varias ediciones de una misma obra, ISBN, y añadir, editar y quitar. Pruebas automáticas de los tres casos que pediste: leída sin tener, tenida sin leer, y deseada sin ninguna de las dos.
**Entrega:** Biblioteca real de punta a punta.

### Etapa B · Ampliar el catálogo a 30-50 obras
Por lotes de diez, con el importador que ya existe. Cada ficha con su procedencia. Marvel, DC, Image, shōnen, seinen, shōjo, spokon, bande dessinée, fumetto, británico, español y manhwa.
**Entrega:** catálogo que ya no parece una maqueta.

### Etapa C · Portadas
Primero la investigación de derechos, después el código. Ver §5.
**Entrega:** portadas reales donde se pueda, respaldo tipográfico donde no, y un documento que diga por qué en cada caso.

### Etapa D · Explorar y ficha de obra
Búsqueda real, filtros por tradición, demografía y género, y ficha con sus ediciones y acciones para añadir a lecturas, colección o deseados.
**Entrega:** se puede encontrar una obra y hacer algo con ella.

### Etapa E · Inicio y Perfil
Inicio con destacados y lecturas recientes reales. Perfil con nombre, avatar, biografía, cinco favoritas y privacidad.
**Entrega:** las cinco pestañas con datos auténticos.

### Etapa F · Social, con criterio
Listas, reseñas y seguimiento **si caben con calidad**. Es la parte más grande y la menos imprescindible para un portfolio.
**Propuesta honesta:** reseñas y listas sí; seguimiento entre personas, **solo si las etapas anteriores van holgadas**. Lo que no entre se declara como limitación, no se simula.

### Etapa G · Calidad, accesibilidad y estabilidad
Batería completa, recorridos en Android, estados vacíos y de error, seis tamaños, y la escucha de TalkBack que sigue pendiente.
**Entrega:** una demo que no se rompe en la segunda pantalla.

### Etapa H · Demo instalable, GitHub y portfolio
APK, README, documentación, capturas, diagramas, caso práctico y la subida guiada paso a paso.
**Entrega:** el repositorio que vas a enseñar.

## 5. Portadas: cómo pienso abordarlo

Es el punto que pediste tratar con más cuidado, así que lo detallo.

**Primero investigo, después programo.** Hay que distinguir cuatro usos, que no son lo mismo:

| Uso | Qué significa |
|---|---|
| 1. Privado, en desarrollo | Solo en nuestras máquinas |
| 2. Demo que ve un tercero | Un evaluador abre la app y ve la portada |
| 3. Redistribuir el archivo | La imagen viaja dentro del repositorio o del APK |
| 4. Uso comercial futuro | Fuera del alcance de DEMO-01 |

**Lo que ya sabemos de la investigación anterior:** Open Library **no declara ninguna licencia** sobre las imágenes de su Covers API, pide no rastrearlas ni rehospedarlas, y las prevé para mostrarlas enlazadas en webs públicas. GCD y Metron **excluyen expresamente** las cubiertas de su licencia. Ninguna editorial concede nada.

**Lo que propongo investigar antes de decidir:** qué dice hoy exactamente la Covers API sobre enlazar, si alguna editorial española publica condiciones de uso de sus cubiertas para fichas, y si existe alguna fuente con licencia explícita.

**La regla que no se rompe:** ninguna imagen entra si no hay base comprobada, y **enlazar no es lo mismo que redistribuir**. Lo que no esté claro se queda con el respaldo tipográfico, que ya funciona y es digno. **Ninguna portada generada por IA en una obra real.**

**Consecuencia técnica:** enlazar exige una migración que añada la URL y el modo de uso a `cover_assets`. Te la enseño antes de aplicarla.

## 6. Qué hace falta para una demo instalable

| Pieza | Estado | Qué hace falta |
|---|---|---|
| APK que funcione fuera de Expo Go | No existe | EAS Build, o compilar en local con un JDK 17 |
| Firmado | — | EAS lo gestiona; en local hay que crear la clave |
| Sin claves administrativas | **Ya garantizado** | El cliente rechaza claves secretas y hay prueba que lo vigila |
| Apunta a un entorno permitido | **Ya garantizado** | El selector solo acepta `tintomo-dev` |
| Enlaces de autenticación en la app instalada | **Sin probar** | `comicapp://auth/callback` solo está razonado |
| **Que un evaluador pueda entrar** | **No resuelto** | El correo de Supabase solo llega a direcciones del proyecto |

**Sobre el último punto, dos caminos, y hay que elegir:**
1. **Cuentas de evaluación** que creamos nosotros y entregamos con sus credenciales. Simple y controlado.
2. **Modo visita de solo lectura**: la app enseña el catálogo sin sesión. Más trabajo, pero mucho mejor para enseñar.

**Recomiendo el modo visita**, porque un evaluador abre el APK y ve la app funcionando sin pedir nada a nadie.

## 7. Qué hace falta para el GitHub profesional

El repositorio privado existe y tiene `main` y la rama de trabajo. **Le falta todo lo que lo haría presentable:** no hay README, ni documentación de arquitectura, ni capturas preparadas, ni licencia, ni diagramas.

Hay **33 documentos en `docs/`**, pero son bitácora de trabajo, no presentación. Hay que **reorganizar sin duplicar**: lo existente pasa a `docs/historia/` y se escribe encima la documentación de producto.

**Sobre las licencias, no es trivial y no lo voy a resolver solo:** en el repositorio conviven código propio, documentación propia, fuentes tipográficas con licencia OFL, bocetos generados por IA, 180 capturas y metadatos de terceros. **No se puede poner una licencia abierta encima de todo.** Propondré una separación por carpetas y te la enseñaré antes de escribir nada.

## 8. Criterios de aceptación

Objetivos, comprobables, y ninguno se da por bueno sin evidencia.

| # | Criterio | Cómo se comprueba |
|---|---|---|
| 1 | Las cinco pestañas usan datos reales, o declaran su límite | Recorrido en Android, con capturas |
| 2 | Catálogo de 30 o más obras verificadas | Consulta a `tintomo-dev` |
| 3 | Las portadas que se vean tienen base documentada | `COVER_RIGHTS.md`, ficha a ficha |
| 4 | Registro, sesión y funciones principales | Recorrido completo en Android |
| 5 | Lo personal se guarda y se recupera de Supabase | Comprobado en la base tras cada operación |
| 6 | Privacidad y RLS | Verificador de permisos, sin fallos |
| 7 | Apariencia coherente | Capturas de las ocho pantallas |
| 8 | Sin fallos bloqueantes | Recorridos funcionales grabados |
| 9 | APK instalado y probado | Instalación en el emulador y, si se puede, en un móvil |
| 10 | GitHub con documentación, capturas y guías | Revisión del repositorio |
| 11 | Arquitectura, calidad, autoría y uso de IA explicados | `PORTFOLIO_CASE_STUDY.md` |
| 12 | Sin secretos ni material ajeno indebido | Auditoría del historial y revisión de derechos |
| 13 | Procedimiento de instalación para evaluadores | `DEMO_GUIDE.md`, probado por alguien ajeno |

## 9. Decisiones que necesito de ti antes de empezar

1. **El orden.** Propongo A → B → C → D → E → F → G → H. La alternativa sería hacer antes el catálogo y las portadas, que es lo que más impresiona en una captura, a costa de que la app tenga menos funciones conectadas.
2. **Hasta dónde llega lo social** (etapa F): reseñas y listas sí, seguimiento solo si da tiempo.
3. **Modo visita** para los evaluadores, o cuentas de evaluación.
4. **El JDK.** Si instalas uno moderno compilamos en local y gratis; si no, hay que usar EAS.
5. **La rama.** Hoy hay **12 commits locales sin subir** y la rama va **14 por delante de `main`**. Propongo fusionar DATA-02B1 en `main` y abrir `demo-01` desde ahí, para no seguir acumulando.

## 10. Lo que no voy a hacer sin preguntarte

Cambiar el esquema o las políticas de Supabase Cloud, borrar datos, contratar servicios, usar material con derechos sin aclarar, crear cuentas externas, publicar el APK, fusionar ramas, hacer push o cambiar la visibilidad del repositorio.
