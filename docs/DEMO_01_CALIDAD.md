# DEMO-01 · Etapa G: calidad, accesibilidad y estabilidad

Actualizado: 2026-12-07.

La etapa G del plan pedía «batería completa, recorridos en Android, estados vacíos y de
error, seis tamaños, y la escucha de TalkBack que sigue pendiente», con una entrega clara:
**una demo que no se rompe en la segunda pantalla.**

Lo que hay ahora: una carga que falla se puede reintentar en toda la app, un instrumento que
lee el árbol de accesibilidad del emulador en los seis tamaños, y la lista escrita de lo que
anunciaría un lector de pantalla en cada pestaña. Lo que sigue sin hacerse —escuchar TalkBack
con el dedo encima— se dice aquí, no se da por hecho.

## 1. Una carga que falla ya se puede reintentar

Hasta ahora solo Biblioteca, Explorar y Añadir ofrecían «Reintentar». El resto dejaba un
aviso y ninguna salida salvo cambiar de pestaña. Ahora el bloque es el mismo en todas:
`src/components/load-error.tsx`.

| Pantalla | Antes | Ahora |
| --- | --- | --- |
| Inicio, Comunidad, Perfil | Aviso sin salida | Aviso y «Reintentar» |
| Ficha de obra, lista, reseña, perfil ajeno | Aviso sin salida | Aviso y «Reintentar» |
| Biblioteca, Explorar, Añadir | Ya lo ofrecían | Igual, con el mismo bloque |

Con la sesión caducada **no** se ofrece reintentar: volvería a fallar, y lo que toca es
volver a entrar. Esa regla vivía repetida en dos componentes; ahora está en un sitio.

Cinco pruebas nuevas en `src/__tests__/demo01g.test.tsx` cubren el camino entero: falla,
aparece el botón, se pulsa y la pantalla enseña lo que el servidor devuelve.

## 2. `tools/android-check`: leer la pantalla sin mirarla

Instrumento nuevo, Node + TypeScript, que habla con el emulador por `adb`. No instala nada,
no toca la base de datos y devuelve el tamaño y la letra como estaban.

- `npm run check`: las cinco pestañas en los seis tamaños (360 y 411 dp × 100, 130 y 200 %).
  De cada pantalla comprueba cuatro cosas en el árbol de accesibilidad: que nada pulsable se
  quede sin nombre, que nada pulsable caiga fuera, que ningún objetivo táctil baje de 44 dp y
  que no haya dos pulsables que se anuncien igual.
- `npm run narrate`: la secuencia exacta de lo que anunciaría un lector de pantalla en cada
  pestaña, en orden.
- `npm test`: 15 pruebas del lector del árbol, sin emulador.

**Lo cortado no es lo pequeño.** `uiautomator` recorta los límites al marco, así que una fila
que asoma por debajo de una lista se mide como si fuera un botón diminuto. El instrumento los
separa: los que se ven enteros son fallos; los que tocan un borde se listan aparte para
mirarlos a mano. En la pasada final los nueve casos dudosos eran recortes, y el único con
pinta de fallo —un chip de 29,7 dp a 200 %— se midió a mano en mitad de la pantalla: **48 dp
exactos**, que es lo que dice el código.

## 3. Resultado en los seis tamaños

```
30 pantallas · 0 fallos · 9 por mirar a mano
```

Las 30 combinaciones (5 pestañas × 2 anchos × 3 tamaños de letra) sin un solo pulsable mudo,
fuera de pantalla, pequeño o repetido. Capturas de muestra:
`docs/capturas/demo-01/30-inicio-360dp-200.png` y `31-inicio-411dp-100.png`.

## 4. Lo que diría un lector de pantalla

`npm run narrate` dejó por escrito el recorrido de las cinco pestañas. Leyéndolo aparecieron
tres cosas que no se ven mirando la pantalla, y las tres se han corregido:

| Lo que se anunciaba | Por qué está mal | Ahora |
| --- | --- | --- |
| «0», «1», «1», «4», «Leídas», «Leyendo», «Reseñas», «Media» | Las cifras del perfil iban por un lado y sus rótulos por otro: sueltos, los números no dicen nada | «Leídas: 0», «Leyendo: 1», «Reseñas: 1», «Media: 4» |
| «Perfil público», «No» | Un ajuste y su valor, en dos paradas | «Perfil público: No» |
| «Novela grafica espanola. 2 obras» | La visibilidad se veía en pantalla pero no se anunciaba | «Novela grafica espanola. 2 obras. Cualquiera» |

Y una cuarta, de paso: el perfil seguía diciendo que «listas, reseñas y seguimiento llegan en
una etapa posterior», que dejó de ser cierto en la etapa F. Ahora dice dónde están y qué es
lo que falta.

### Un intento fallido, escrito para que no se repita

Al leer el primer volcado parecía que cada fila se anunciaba dos veces: primero el botón
entero y luego cada línea de dentro. Se escribió el arreglo —callar los hijos de todo
pulsable con nombre— y rompió 25 pruebas. Mirando mejor, **la duplicación no existía**: era
mi propio instrumento, que leía el árbol en plano y no distinguía lo que cuelga de un grupo
ya anunciado. Se deshizo el cambio y se arregló el instrumento, que ahora sigue el
anidamiento y marca solo las paradas reales del foco.

### Lo que no se ha podido arreglar

En un campo de texto, el rótulo se anuncia y después el campo lo repite («Buscar», «Buscar»).
Se intentó callar el rótulo con `importantForAccessibility`, en el `Text` y en un `View` que
lo envuelve: en este React Native ninguna de las dos llega a la vista nativa y el nodo sigue
apareciendo en el volcado. Se deja como está, dicho aquí, en vez de dejar en el código una
propiedad que no hace nada.

## 5. Sin conexión

Con la red del emulador apagada y la app ya abierta:

| Pantalla | Qué hace |
| --- | --- |
| Explorar | «Sin conexión. Comprueba la red e inténtalo de nuevo; no se ha guardado nada.» y «Reintentar» |
| Comunidad | Lo mismo |
| Inicio y Perfil | Siguen enseñando lo que ya habían cargado: no inventan ni se vacían |

Al volver la red, «Reintentar» recupera la pantalla entera. Captura:
`docs/capturas/demo-01/29-sin-conexion-reintentar.png`.

## 6. Comprobaciones

| Comprobación | Resultado |
| --- | --- |
| `npx jest` en `mobile/` | **232 de 232**, 12 suites |
| `npx tsc --noEmit` | sin errores |
| `npx expo lint` | sin avisos |
| `npm test` en `tools/db-check` | 91 de 91 |
| `npm test` en `tools/android-check` | 15 de 15 |
| `npm run check` en el emulador | 30 pantallas, 0 fallos |
| Sin conexión y recuperación | §5, comprobado a mano |

## 7. Lo que sigue pendiente

- **Escuchar TalkBack.** Sigue sin hacerse: no se puede comprobar de oído desde aquí. Lo que
  hay es la secuencia escrita de lo que anunciaría, que es revisable pero no es lo mismo.
- **El correo de la cuenta se ve en Biblioteca.** Para una demo que se enseña a terceros
  conviene decidir qué hacer con él antes de la etapa H.
- `src/components/profile/profile-view.tsx` sigue siendo código muerto, a la espera de
  autorización para borrarlo.
