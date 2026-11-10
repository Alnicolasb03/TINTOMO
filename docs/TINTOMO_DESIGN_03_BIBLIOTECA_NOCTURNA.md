# TINTOMO — DESIGN-03 | Biblioteca nocturna (v1.0)
**Fecha:** 9 de noviembre de 2026  
**Estado:** dirección creativa aprobada; especificaciones de implementación propuestas, sujetas a revisión en emulador.  
**Nombre:** TINTOMO, provisional.

## 1. Intención
TINTOMO debe sentirse como una biblioteca cultural contemporánea que cobra vida con las cubiertas. No debe parecer un escaparate de venta, una app de inventario ni un conjunto de tarjetas genéricas generadas por IA. Diseño oscuro, con matices verdes, tipografía editorial discreta, aire y contrastes precisos. La narración visual nace sobre todo de las portadas, no de decoraciones añadidas.

**Tres principios:** (1) las obras y sus portadas son protagonistas; (2) registrar una lectura o gestionar una edición exige pocos gestos; (3) la comunidad se siente humana, clara y respetuosa con la privacidad.

## 2. Paleta de trabajo y tokens semánticos
Los siguientes HEX son objetivos iniciales; Claude debe calcular los contrastes en las combinaciones realmente utilizadas y proponer ajustes justificados si alguna falla.

| Token | HEX | Uso |
|---|---|---|
| `bg.canvas` | `#0E1819` | fondo de pantalla, verde carbón casi negro |
| `bg.surface` | `#192729` | superficies elevadas puntuales |
| `bg.raised` | `#26383A` | tarjetas activas, controles seleccionados |
| `border.subtle` | `#35494A` | separadores y contornos útiles |
| `text.primary` | `#F2EBDD` | títulos y contenido prioritario |
| `text.secondary` | `#B8C8C2` | metadatos e información secundaria |
| `accent.primary` | `#9CD1BE` | enlaces, selección, foco, acción primaria |
| `accent.warm` | `#D8B075` | detalles editoriales puntuales, no acciones por defecto |
| `status.success` | `#A8D9AE` | completado/éxito |
| `status.warning` | `#F1C78A` | advertencia o atención |
| `status.error` | `#E8A4A0` | error |

**Restricciones:** no usar verde para todas las etiquetas; nunca depender solo del color para representar estados; evitar degradados, glow, sombras duras y fondos ilustrados detrás de información extensa. Las cubiertas pueden aportar todos los colores imaginables; la interfaz debe estar a su servicio.

## 3. Tipografía
- **Newsreader**: marca editorial, títulos de sección moderados, título de obra, citas ocasionales. No aplicarla a fichas densas ni controles de pequeño tamaño.
- **IBM Plex Sans**: navegación, botones, etiquetas, filtros, lectura funcional, datos, comentarios, formularios.
- Sin tipografía monoespaciada para metadatos habituales. Respetar diacríticos como `Kōfu`, `Shōnen` y `Shōjo`, y probar fallback para japonés, chino y coreano.
- Escala inicial orientativa (sp, sujeta a test): pantalla 25–28, sección 19–21, título de obra 16–18, cuerpo 15–16, metadatos 13–14, navegación 12–13. La densidad final se ajustará con pruebas en móvil.
- Admitir hasta 200 % de texto sin pérdida de contenido o funcionalidad. Las tarjetas pueden crecer en alto, cambiar a una columna y permitir varias líneas.

## 4. Composición e iconografía
- Retícula base: márgenes laterales 16 dp a 360 dp, 20 dp en pantallas más anchas. Escala de espaciado 4/8/12/16/24/32 dp.
- Cubiertas 2:3; siempre sin deformación; no imprimir etiquetas sobre la imagen por defecto. Reservar arte de portada real para obras con derechos autorizados. Para demo, ilustraciones originales de obras ficticias, con títulos compuestos de forma controlada cuando sea necesario.
- Evitar repetir grandes contenedores redondeados. Alternar filas con separadores, estantes horizontales, cuadrículas de portadas y bloques editoriales con tratamiento sobrio.
- Navegación: Inicio, Explorar, Biblioteca, Social, Perfil. Accesibilidad completa de los nombres incluso cuando solo aparezca la etiqueta activa.
- Iconos vectoriales consistentes; superficies táctiles adecuadas; foco, pulsación, carga, vacío y error diferenciados.
- Cabecera compacta. Indicador de DEMO pequeño y persistente durante desarrollo, sin tapar ajustes ni contenido.

## 5. Pantallas prioritarias

### Inicio (piloto DESIGN-03A)
Jerarquía: marca/cabecera compacta → «Continúa leyendo» con progreso → «Novedades» con selector Cómics/Manga (solo datos ficticios verificablemente señalizados) → «Descubre» con selecciones editoriales fijas, no un recomendador inexistente. Mostrar cubiertas legibles sin volver a una cuadrícula genérica. Si falta arte, fallback cuidado.

### Biblioteca (piloto DESIGN-03A)
Tres vistas independientes: «Mis lecturas», «Mi colección», «Deseados». Mantener relación entre obra, edición, ejemplar y lectura. Filtros funcionales y compactos, sin que oculten las primeras obras. Lecturas en filas con progreso; Colección preferentemente cuadrícula con opción de lista en futuras fases; Deseados en filas con objetivo de adquisición. No usar «pendiente de leer» como sinónimo de «deseado adquirir».

### Explorar (posterior)
Acceso a Cómics y Manga; editorial original Marvel, DC, Image como filtros de Cómics, nunca géneros. En Manga diferenciar demografía (shōnen, seinen, shōjo, josei, etc.) de géneros como spokon. Manhwa y manhua previstos como tradiciones independientes; webtoon como formato. Novedades separadas por Cómics y Manga, con fechas y datos reales solo cuando fuentes estén autorizadas.

### Perfil y Social (posteriores)
Perfil con identidad, cinco favoritos, listas, reseñas, seguidos/seguidores; feed Siguiendo y Explorar y restricciones de privacidad que se aplicarán en backend. La maquetación debe potenciar cubiertas, autores y contenido humano por encima de bloques decorativos.

## 6. Arte, recursos e identidad
- Recursos visuales: generados y dirigidos por el responsable creativo; autoría/procedencia documentadas. No incluir la referencia con personajes comerciales en Git ni como imagen de la app.
- Las ilustraciones de demostración no deben asociarse a obras reales ni fingir ser sus portadas oficiales.
- Mantener por ahora seis cubiertas demo, sin rehacer toda la colección. Reemplazar las que tengan errores de texto cuando lleguen originales definitivos.
- No producir vídeo/audio integrado ni logo definitivo en este gate. TINTOMO sigue siendo nombre provisional.

## 7. Piloto, validación y entregables
Construir únicamente **Inicio y Biblioteca** con el sistema B. No extender automáticamente los tokens al resto de pantallas si eso degrada su aspecto; migrar gradualmente y registrar las diferencias temporales.

Validar visualmente en 360 y 411 dp con texto 100 %, 130 %, 200 %, mostrando capturas completas y sin capas tapadas. Comprobar las tres vistas de Biblioteca, navegación, filtros, portadas con imagen y fallback, preservación de estado, contraste real, TalkBack básico cuando sea posible y pruebas automáticas.

Entregables en repositorio: `docs/DESIGN_03_BIBLIOTECA_NOCTURNA.md`, `docs/DESIGN_03_PILOTO.md`, capturas comparativas, y tokens/componentes versionados. No conectar Supabase ni desarrollar otras pantallas en este gate.

## 8. Criterios de aprobación humana
- ¿Se siente menos genérica y más editorial que la UI actual?
- ¿Las obras aparecen rápido, con portadas visibles y legibles?
- ¿Podemos distinguir acciones principales, estados y elementos interactivos sin depender del color?
- ¿Es cómoda de usar sin conocimientos técnicos y con texto ampliado?
- ¿Preserva la privacidad y la separación lectura/propiedad/deseos?

**Advertencia:** las muestras gráficas generadas con IA son referencias de intención, no especificaciones en píxeles ni recursos finales listos para publicar.

## Referencias técnicas oficiales
- Expo fonts: https://docs.expo.dev/develop/user-interface/fonts/
- React Native useWindowDimensions: https://reactnative.dev/docs/usewindowdimensions
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
