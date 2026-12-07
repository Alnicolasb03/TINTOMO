# DEMO-01 · Etapa F: listas y reseñas sobre datos reales

Actualizado: 2026-12-07.

La etapa F del plan decía: «Listas, reseñas y seguimiento si caben con calidad» y, como
propuesta honesta, «reseñas y listas sí; seguimiento entre personas, solo si las etapas
anteriores van holgadas. Lo que no entre se declara como limitación, no se simula». Eso es
exactamente lo que hay: **listas y reseñas escriben y leen de `tintomo-dev`; el seguimiento
no está y la pantalla lo dice.**

## 1. Qué se ve

| Pantalla | Antes | Ahora |
| --- | --- | --- |
| Comunidad | Muro de actividad inventado, con cuentas que no existen | Listas públicas y reseñas públicas de la base; y «Tus listas», que son las tuyas |
| Lista (`/lista/[id]`) | No existía | Obras de la lista, añadir desde el catálogo real, editar título, descripción y visibilidad, borrar |
| Reseña (`/resena/[workId]`) | No existía | Puntuación de 1 a 5, texto, aviso de spoilers y visibilidad |
| Ficha de obra | Sin reseñas | Reseñas de la obra y, con sesión, tu propia reseña para editar |

## 2. Lo que no está, dicho en la pantalla

- **Seguir a otras personas.** La base de esta demostración tiene una sola cuenta, así que
  un botón de seguir no se podría comprobar. No se ha puesto un botón que no haga nada ni
  un contador de seguidores inventado: Comunidad lo explica en una línea.
- **Reordenar las obras de una lista.** `list_items` tiene `unique (list_id, position)`, de
  modo que intercambiar dos posiciones desde el cliente choca con la restricción a mitad de
  camino. Hacerlo bien pide una función en el servidor, como la que ya existe para las
  favoritas (`set_favorite_works`). Mientras tanto, las obras van en el orden en que se
  añadieron y la pantalla lo dice.
- **Comentarios y «me gusta».** No están en el alcance de DEMO-01.

## 3. Permisos: comprobados antes de tocar nada

Antes de escribir una línea se consultaron los `GRANT` de `lists`, `list_items` y `reviews`
en `tintomo-dev`: las cuatro operaciones (`select`, `insert`, `update`, `delete`) ya estaban
concedidas a `authenticated` desde `20261109000700_security.sql`. **No hizo falta ninguna
migración nueva.** Es la lección de la etapa E, aplicada: un diagnóstico no comprobado no se
cuenta como hallazgo.

Quién ve qué lo decide RLS, con `private.can_view`. Las pantallas no filtran por permiso:
piden, y lo que no se puede ver no llega.

## 4. El fallo que apareció al comprobarlo en Android

Al guardar la lista como pública y volver a Comunidad, la pestaña seguía enseñando
«0 obras · Solo tú» para una lista que en la base ya tenía dos obras y era pública.
Comunidad se cargaba una sola vez, al montarse.

La corrección es `src/state/social-revision.ts`: un contador compartido. Quien escribe avisa
con `socialChanged()`; Comunidad y la ficha de obra lo tienen como dependencia y se vuelven
a cargar. No es una caché: no guarda ningún dato, el servidor sigue siendo la única fuente.
El test `demo01f.test.tsx` lo cubre con el caso exacto que falló.

## 5. Comprobado en Android, con la base delante

Emulador Pixel 7, Expo Go, cuenta real de `tintomo-dev`:

1. Comunidad vacía y honesta: «Todavía no hay ninguna lista pública», «Todavía no hay
   ninguna reseña pública» y la nota del seguimiento.
2. Crear la lista «Novela grafica espanola» desde «Tus listas»; nace privada.
3. Añadir **Arrugas** y **El sulfato atómico** buscando en el catálogo real.
4. Ponerla en «Cualquiera» y guardar.
5. Escribir una reseña de **Arrugas**: 4 de 5 estrellas, texto, pública.
6. Volver a Comunidad: la lista y la reseña aparecen.

Lo que devolvió la base después, no lo que decía la app:

```
lists:   Novela grafica espanola · public · 2 obras
reviews: Arrugas · 4.0 · public · has_spoilers=false · 2026-12-07 11:27:24+00
```

Capturas: `docs/capturas/demo-01/24-lista-con-obras.png`, `25-resena-editor.png`,
`26-obra-con-resena.png`, `27-comunidad-lista-y-resena.png` y
`28-comunidad-solo-listas.png` (Comunidad con la lista ya pública y todavía sin reseñas).

## 6. Comprobaciones

| Comprobación | Resultado |
| --- | --- |
| `npx jest` | 227 pruebas, 11 suites, todo verde |
| `npx tsc --noEmit` | sin errores |
| `npx expo lint` | sin avisos |
| `npm test` en `tools/db-check` | 91 pruebas |
| Android, cuenta real | lista y reseña escritas y leídas (§5) |

## 7. Lo que queda

- Una segunda cuenta en `tintomo-dev` daría contenido de otra persona a Comunidad. Pide
  autorización: mientras no la haya, la limitación queda declarada.
- Reordenar listas, con una función en el servidor.
- `src/components/profile/profile-view.tsx` ya solo lo usan las pruebas: es código muerto a
  la espera de autorización para borrarlo.
