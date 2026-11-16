# DATA-02B1 — Prueba manual con TalkBack

Actualizado: 2026-11-16. **Pendiente de ejecutar.** Esto es el guion, no un resultado.

## Por qué hace falta

Las pruebas automáticas leen el **árbol de accesibilidad**, que es de donde TalkBack saca lo que dice. Comprueban que cada control tiene nombre, que nada se sale de la pantalla y que todo mide 48 dp de alto. Eso no es poco, pero **no es lo mismo que escucharlo**:

- No comprueban **en qué orden** se recorren los elementos.
- No comprueban si un cambio importante **se anuncia solo** o hay que ir a buscarlo.
- No comprueban si un nombre, bien escrito en el código, **suena raro al leerlo en voz alta**.
- No comprueban si el foco **se queda atrapado** o salta a donde no toca.

## Cómo encenderlo en el emulador

TalkBack ya está instalado en la imagen de Pixel_7 (`com.google.android.marvin.talkback`).

1. **Ajustes → Accesibilidad → TalkBack → Usar TalkBack.**
2. Acepta el aviso. Empezará a hablar de inmediato.
3. Si prefieres el atajo: mantén pulsadas las dos teclas de volumen tres segundos.

**Cómo se maneja con TalkBack encendido**, que cambia respecto a lo normal:

| Gesto | Qué hace |
|---|---|
| Un toque | Selecciona y lee el elemento |
| **Doble toque** | **Lo activa.** Un toque solo no basta |
| Deslizar a derecha o izquierda | Ir al siguiente elemento o al anterior |
| Deslizar con dos dedos | Desplazar la pantalla |

**Para apagarlo:** el mismo atajo de volumen, o Ajustes → Accesibilidad → TalkBack.

## Qué escuchar, pantalla por pantalla

Anota lo que se oye, no lo que esperabas oír.

### Biblioteca → Mis lecturas

| Qué hacer | Qué debería oírse |
|---|---|
| Entrar en la pestaña | «Biblioteca», y que la pestaña activa se anuncia como seleccionada |
| Recorrer los filtros de estado | «Todas, 2», «Leyendo, 1»… con el recuento, y el activo como **seleccionado** |
| Llegar a una lectura | El título, la autoría, el estado y el progreso, en una sola lectura seguida: «Berserk. Kentaro Miura, Manga. Leyendo. Tomo 3 de 42» |
| Comprobar | Que **no** dice «sin etiqueta», ni lee un botón sin nombre |

### Añadir una lectura

| Qué hacer | Qué debería oírse |
|---|---|
| Recorrer la lista | Título, autoría y **«Elegir»** al final |
| Una obra ya añadida | **«Ya en tus lecturas»**, y que TalkBack la anuncia **desactivada** |
| Doble toque en una obra | Que cambia de pantalla y **se anuncia la nueva**: «¿Añadir esta obra?» |

### Confirmar añadir (pantalla nueva)

| Qué hacer | Qué debería oírse |
|---|---|
| Al llegar | El título de la pantalla, sin tener que buscarlo |
| Recorrer | Título de la obra, autoría, la explicación de lo que se guardará, y los dos botones |
| Los botones | **«Añadir a Mis lecturas»** y **«Cancelar»**, distinguibles sin ver la pantalla |
| Tras doble toque en Añadir | Que el cambio de pantalla se anuncia, y que **no** se queda en silencio mientras guarda |

### Editar lectura

| Qué hacer | Qué debería oírse |
|---|---|
| Los chips de estado | Cada uno con su nombre, y el activo como **seleccionado** |
| Los campos de progreso | «Llevas» y «De un total de», cada uno con su etiqueta |
| Tras guardar | **«Guardado en tu cuenta»**, anunciado solo, sin ir a buscarlo. Es un aviso con región activa |
| Un error de validación | Que se anuncia igual, y que dice **qué** está mal |

### Quitar una lectura (pantalla nueva)

| Qué hacer | Qué debería oírse |
|---|---|
| El botón | **«Quitar de Mis lecturas»** |
| Tras doble toque | **«¿Quitar esta lectura?»** y, sin buscarlo, la advertencia de que se borran **todas las lecturas de esa obra, incluidas las relecturas**, y de que **no se puede deshacer** |
| Los dos botones | **«Sí, quitarla»** y **«No, dejarla»**, que se distinguen bien al oírlos |
| Tras confirmar | Que vuelve a la Biblioteca y **se anuncia** |

### Tu cuenta

| Qué hacer | Qué debería oírse |
|---|---|
| Entrar | El título y, si hay sesión, con qué correo |
| Los campos | «Correo electrónico» y «Contraseña», cada uno con su etiqueta |
| Un error de acceso | **«Correo o contraseña incorrectos»**, anunciado solo |

## Cómo anotar el resultado

Por cada fila: **se oye bien**, **se oye mal** —y qué se oyó— o **no se oye**. Lo que salga mal se corrige y se vuelve a escuchar, igual que con cualquier otra prueba.

Conviene repetirlo con el texto al 200 %, donde los elementos se reordenan.

## Lo que esta prueba no cubre

- **Lectores de pantalla de iOS** (VoiceOver), porque no hay iOS todavía.
- **Teclado físico y navegación por foco**, que es otra prueba.
- **Braille.**
