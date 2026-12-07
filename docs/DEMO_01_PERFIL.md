# DEMO-01 · Etapa E: Inicio y Perfil

Actualizado: 2026-12-07.

Las dos pantallas que quedaban de demostración pasan a la cuenta real. Inicio enseña lo
que estás leyendo y el catálogo publicado; Perfil, tu identidad, tus cinco favoritas, tus
cifras contadas por el servidor y quién ve qué. Con esto, **las cinco pestañas leen datos
auténticos**, que es la entrega que pedía el plan.

## 1. Qué se ve

| Pantalla | Antes | Ahora |
| --- | --- | --- |
| Inicio | «Sigues leyendo», «Novedades» y selección editorial, todo demo | «Continúa leyendo» de tu cuenta y «Del catálogo» por sección |
| Perfil | Perfil inventado, siempre el mismo | Tu fila de `profiles`, tus favoritas y tus cifras |
| Editar perfil | Formulario que no escribía en ningún sitio | Escribe en `profiles` y en `favorite_works` |

## 2. Inicio: lo que no está

Se han quitado tres bloques y **ninguno se ha sustituido por otro que aparente lo mismo**:

- **«Novedades»** enseñaba obras inventadas. No hay ninguna fuente de novedades
  conectada: ni calendario editorial, ni avisos de publicación. Una estantería llamada
  «Novedades» rellenada con lo que hubiera a mano sería mentira.
- **La selección editorial** era una lista de demostración elegida a mano.
- **El aviso de cubiertas provisionales** ya no hace falta: lo que se ve son portadas
  reales enlazadas (etapa C) o bocetos geométricos que no imitan ninguna portada.

En su lugar, al pie, una línea dice que no hay novedades ni recomendador y de dónde sale
lo que se ve. Cuando haya recomendador, dirá cómo funciona.

«Continúa leyendo» solo aparece con sesión y con alguna lectura en curso. Sin sesión,
Inicio invita a entrar en vez de fingir una biblioteca.

## 3. Perfil: lo que el servidor sabe

`createSupabaseProfile` lee la fila propia y cuenta en el servidor, no en la app:

| Cifra | De dónde sale |
| --- | --- |
| Leídas | `reading_logs` con estado `finished`, contadas con `count: 'exact'` |
| Leyendo | `reading_logs` con estado `reading` |
| Reseñas | `reviews` propias |
| Media | Media de tus reseñas puntuadas; raya si no hay ninguna |

Sin sesión no se dibuja un perfil cualquiera: se dice que hace falta entrar. Un fallo de
carga se cuenta tal cual; **nunca se cae a los datos de demostración**, igual que en Mis
lecturas y Mi colección.

Lo social —listas, reseñas y seguimiento— todavía no está, y el aviso lo dice en vez de
rellenar la pantalla con la demostración. Es la etapa F.

## 4. Una política sin GRANT no permite escribir

Al preparar la edición apareció un fallo real del esquema. `profiles` tenía desde
`20261109000700` la política `update_own`, que dice lo correcto: solo el dueño cambia su
fila. Pero el permiso de columna nunca se concedió: esa migración dio `select, insert`, y
`20261110000900` añadió `update (is_public)` y nada más. Con política y sin GRANT,
PostgreSQL no deja escribir. **Nadie podía cambiar ni su nombre.**

`20261205000200_demo01_perfil_editable.sql` concede el `update` columna a columna. Quedan
fuera a propósito `id`, que ata el perfil a la cuenta; `created_at`, que es historia; y
`updated_at`, que lo pone el disparador `profiles_touch`.

Una prueba de `db-check` fija esa lista: si alguien concede de más, falla.

## 5. Las cinco favoritas

Se guardan con `set_favorite_works(uuid[])`, que borra y reescribe la lista entera dentro
de una transacción. Así no hay un instante con tres favoritas a medias ni dos obras
peleando por la misma posición. La función es `security invoker`: manda la RLS de quien
llama, no la de quien la creó.

En pantalla son una sección aparte, con su propio botón, porque son otra escritura. Se
reordenan con «Subir» y «Bajar», se quitan, y se añaden buscando en el catálogo real, no
en los datos demo.

El botón de esa sección se llama «Guardar favoritas» y no «Guardar cambios»: había dos
botones con el mismo nombre en la misma pantalla, indistinguibles en voz alta.

## 6. La regla de siempre

Escribir en un campo no guarda nada: guarda el botón. Solo se mandan las columnas que han
cambiado, y un guardado cuenta solo si el servidor devuelve la fila. Un identificador
ocupado llega como choque de clave única y se explica como lo que es, no como «error
desconocido».

## 7. Comprobado

| Dónde | Qué | Resultado |
| --- | --- | --- |
| `mobile/` | `npx tsc --noEmit` | Sin errores |
| `mobile/` | `npx expo lint` | 0 errores, 0 avisos |
| `mobile/` | `npx jest` | 214 de 214, 15 nuevas en `demo01e.test.tsx` |
| `tools/db-check/` | `npm test` | 91 de 91, con 15 migraciones y la lista de columnas del GRANT |
| `tintomo-dev` | `db push --remote` (lanzado por producto el 2026-12-07) | 15 migraciones, la última `20261205000200` |
| `tintomo-dev` | Columnas con `update` para `authenticated` | Las nueve previstas; `id`, `created_at` y `updated_at` fuera |
| Android | Inicio | «Continúa leyendo» con Berserk, tomo 3 de 42, y las 34 obras por sección |
| Android | Perfil sin biografía | Dice que falta, no la inventa |
| Android | Editar perfil, biografía | «Guardado en tu cuenta» y el botón se apaga: ya no hay nada que guardar |
| Android | Favoritas | Akira y Arrugas elegidas del catálogo real y guardadas |
| `tintomo-dev` | La fila, leída de vuelta | `bio` guardada, `updated_at > created_at`: el disparador `profiles_touch` funciona |
| `tintomo-dev` | `favorite_works` | Akira en la posición 1, Arrugas en la 2 |

Capturas 19 a 23 en `docs/capturas/demo-01/`.

## 8. Lo que falta

- Tras guardar las favoritas, la pantalla se recarga y vuelve arriba: el aviso «Favoritas
  guardadas» queda fuera de la vista. Se ve el resultado en Perfil, pero la confirmación
  debería verse donde se pulsó.
- Las reseñas de la ficha de obra siguen saliendo de los datos demo, y no hay listas ni
  seguimiento. Es la etapa F.
- Comunidad sigue con el sistema visual antiguo.
- TalkBack sigue sin escucharse a mano, aunque los rótulos de los botones de símbolo ya
  están puestos.
- Subir una fotografía de perfil no existe: el avatar es una inicial con color elegido.
