# UI-02B2 — Navegación definitiva y barra adaptable

Actualizado: 2026-11-07. Rama `ui-02b2-navegacion`, creada desde `main` tras fusionar UI-02B1 por fast-forward (`ca1d3a1`).

## 1. Estructura de rutas

```
mobile/src/app/
├── _layout.tsx            Stack raíz: fuentes, sesión demo, barra de estado
├── (tabs)/
│   ├── _layout.tsx        Tabs con la barra adaptable
│   ├── index.tsx          Inicio
│   ├── explorar.tsx       Explorar
│   ├── biblioteca.tsx     Biblioteca
│   ├── comunidad.tsx      Social (encabezado «Comunidad»)
│   └── perfil.tsx         Perfil
├── obra/[id].tsx          Ficha de obra
├── lista/[id].tsx         Lista
├── usuario/[handle].tsx   Perfil ajeno
├── coleccion/[handle].tsx Colección compartida
└── editar-perfil.tsx      Edición del perfil propio
```

- El grupo `(tabs)` no aparece en la URL: **ninguna dirección cambia**.
- Las fichas viven en la `Stack` raíz, encima de las pestañas. Se abren a pantalla completa, sin barra inferior.
- `unstable_settings = { anchor: '(tabs)' }`: un enlace directo a una ficha deja las pestañas debajo, así que Volver tiene destino.

## 2. Cambios respecto a UI-02B1

| Antes | Ahora | URL |
|---|---|---|
| `app/index.tsx` | `app/(tabs)/index.tsx` | `/` |
| `app/explorar.tsx` | `app/(tabs)/explorar.tsx` | `/explorar` |
| `app/biblioteca.tsx` | `app/(tabs)/biblioteca.tsx` | `/biblioteca` |
| `app/comunidad.tsx` | `app/(tabs)/comunidad.tsx` | `/comunidad` |
| `app/perfil.tsx` | `app/(tabs)/perfil.tsx` | `/perfil` |
| `_layout.tsx` con `Tabs` y cinco detalles ocultos | `_layout.tsx` con `Stack`; `(tabs)/_layout.tsx` nuevo | — |

Movidos con `git mv`, sin cambios de contenido. Se retiran las rutas ocultas con `display: none`, que no tenían alternativa sin mover archivos.

## 3. Enlaces internos

| Destino | Desde | Comprobado |
|---|---|---|
| `/obra/[id]` | Inicio (Sigues leyendo, estantes), Explorar, Biblioteca, Social, Perfil | Inicio y Biblioteca en emulador; Biblioteca y enlace directo en pruebas |
| `/lista/[id]` | Selección editorial de Inicio, Social | Inicio en emulador y en pruebas; enlace directo en pruebas |
| `/usuario/[handle]` | Social | Emulador y pruebas |
| `/editar-perfil` | Perfil | Emulador y pruebas |
| `/coleccion/[handle]` | Perfil | Enlace directo en pruebas; el botón, solo por tipos de ruta de `tsc` |

Todas las llamadas usan rutas tipadas: `tsc` falla si alguna apunta a una ruta inexistente.

## 4. Volver

- **Botón Volver** de las fichas: `router.back()`. Sin historial, por enlace directo, lleva a Inicio con `router.replace('/')`.
- **Atrás de Android**: cierra la ficha y vuelve a la pestaña de origen.
- **Estado conservado**: las pestañas siguen montadas debajo de la ficha y al cambiar de pestaña. Vista de Biblioteca y desplazamiento de Inicio y Biblioteca, medidos en emulador.
- **Entre pestañas**: Atrás sigue el historial (`backBehavior="history"`), como en UI-02B1. Desde Biblioteca, tras pasar por Explorar, vuelve a Explorar.

## 5. Barra adaptable

Componente propio, `components/navigation/adaptive-tab-bar.tsx`, pasado como `tabBar`. Sin dependencias nuevas.

1. **Medida real.** Un medidor invisible y oculto a la accesibilidad mide el ancho natural de cada etiqueta con la fuente y la escala de texto actuales. El ancho de la barra sale de su `onLayout`.
2. **Modo normal.** Si la etiqueta más ancha, más 4 dp por lado, cabe en un quinto de la barra, se ven las cinco.
3. **Modo de texto ampliado.** Si no, solo la activa muestra su nombre. Recibe el ancho que pide su etiqueta; las demás se reparten el resto, entre 48 dp y un quinto. Si aun así no cupiera, la etiqueta pasaría a dos líneas: nunca se recorta ni se encoge.
4. **Sin tope.** Etiquetas de 12 sp sin `maxFontSizeMultiplier`, sin `adjustsFontSizeToFit` y sin `numberOfLines`. Lo comprueban las pruebas.
5. **Primer fotograma.** Antes de medir se usa una estimación (0,5 em por carácter). Como mucho cambia de modo una vez al llegar la medida.
6. **Ancho explícito** en los dos modos. Con `flex: 1` en el normal, la vista nativa conservaba anchos del modo anterior.
7. **Pulsación larga** en una pestaña sin etiqueta: muestra su nombre 1,5 s encima de ella, sin cambiar de pestaña.
8. **Teclado**: la barra se oculta mientras está abierto. Ninguna pestaña tiene campos de texto todavía.

### Medidas en emulador

Pixel_7, Android 16, Expo Go. React Native informó 360,0×730,7 y 411,4×838,5 dp, densidad 2,625, texto 1, 1,3 y 2.

| Ancho | Texto | Modo | Pestañas | Alto |
|---|---|---|---|---|
| 360 dp | 100 % | Normal | 5 × 72 dp | 58,7 dp |
| 360 dp | 130 % | Ampliado | 72 dp con Inicio activa | 63,2 dp |
| 360 dp | 200 % | Ampliado | Biblioteca 119,2 dp; resto 60,2 dp | 70,9 dp |
| 411 dp | 100 % | Normal | 5 × 82,3 dp | 58,7 dp |
| 411 dp | 130 % | Normal | 5 × 82,3 dp | 63,2 dp |
| 411 dp | 200 % | Ampliado | Según la activa | 70,9 dp |

Más el margen del sistema: 24 dp con navegación por gestos. A 411 dp y 130 %, «Biblioteca» mide 72,0 dp y dispone de 74,3: cabe con poco margen.

## 6. Accesibilidad

- Contenedor con rol `tablist`; cada pestaña con rol `tab`, nombre exacto y `selected` solo en la activa.
- El nombre accesible es la etiqueta, sin coma inicial. El icono queda fuera del árbol. La coma venía de la barra por defecto: sin `accessibilityLabel`, Android componía el nombre con el glifo vacío del icono.
- Activa: color de acento, icono relleno y línea superior de 2 dp. No depende solo del color.
- Orden de lectura en el árbol de Android: contenido y, al final, Inicio, Explorar, Biblioteca, Social y Perfil.
- Pulsables de al menos 48 dp de ancho y 56 dp de alto en la barra.
- Áreas seguras: margen inferior e izquierdo y derecho del sistema en la barra; en las fichas, margen superior y laterales, y el inferior al final del desplazamiento.

## 7. Pruebas

| Comprobación | Resultado |
|---|---|
| TypeScript, lint | Sin errores |
| Jest | 79 de 79, 8 más que en UI-02B1; navegación reescrita para la nueva barra |
| `expo-doctor` | 20 de 20 |
| `expo export --platform android` | Bundle generado, 1380 módulos |
| Recorrido en emulador | Seis combinaciones; 22 o 23 comprobaciones cada una, sin fallos: `docs/capturas/ui-02b2/recorrido-emulador.txt` |
| Enlace directo a `/obra/d9` y Atrás | Abre sin barra; Atrás lleva a Inicio |
| `FATAL` en logcat | 0 |

Cada recorrido comprueba: las cinco pestañas y su estado activo; geometría de la barra en cada pestaña (una línea, dentro de su pestaña, 48 dp mínimo, anchos iguales en modo normal); obra y vuelta con Atrás, conservando el desplazamiento de Inicio; lista y vuelta con Volver; perfil ajeno desde Social y vuelta; edición del perfil y vuelta con Atrás; Biblioteca conserva Mi colección y su desplazamiento al cambiar de pestaña; pulsación larga.

**TalkBack:** instalado en el emulador y activado. Tomó el foco inicial en el aviso de demo. El recorrido de gestos **no se pudo ejecutar**: TalkBack ignora los toques y teclas que inyecta `adb`, que activaron la pestaña directamente. Falta una prueba manual.

## 8. Limitaciones

- TalkBack sin recorrido real; iOS, móvil físico y compilación nativa sin probar.
- Ocultar la barra con el teclado no se ha visto en pantalla: ninguna pestaña tiene campos.
- El aviso de pulsación larga es visual. El lector de pantalla ya tiene el nombre.
- La URL de Social sigue siendo `/comunidad`.
- Biblioteca y Perfil a 200 % mantienen los problemas de UI-02B1 («Pendie/nte»): fuera de este hito.
- Expo Go muestra su botón de herramientas sobre la app; no forma parte de ella.
