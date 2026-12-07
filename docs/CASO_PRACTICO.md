# TINTOMO · Caso práctico

Qué se construyó, cómo se decidió y qué salió mal. Escrito para alguien que no ha visto el
código y quiere saber cómo se trabaja aquí.

- **Qué es:** una app de descubrimiento, diario de lectura, biblioteca y comunidad para
  cómic, manga y novela gráfica. España primero, Android primero.
- **Cuándo:** del 6 de noviembre al 7 de diciembre de 2026, en 48 commits.
- **Qué hay:** cinco pestañas sobre datos reales, 34 obras publicadas con su edición
  española comprobada, 15 migraciones, 325 pruebas automáticas y 31 capturas de evidencia.

---

## 1. El problema

Un lector de cómic lleva su seguimiento en tres sitios a la vez: una hoja de cálculo para lo
que tiene, una app de reseñas para lo que ha leído y la memoria para lo que quiere. Ninguna
de las tres distingue lo que a este lector le importa: que *tener* el tomo 3 y *haber leído*
el tomo 3 son cosas distintas, y que la obra no es el ISBN.

De ahí salió la primera decisión, y la que más código ha condicionado.

## 2. El modelo de datos: la obra no es el libro

```
                    ┌──────────┐
                    │  series  │  Berserk
                    └────┬─────┘
                         │
                    ┌────▼─────┐
                    │  works   │  identidad de obra
                    └────┬─────┘
            ┌────────────┼────────────┐
            │            │            │
      ┌─────▼─────┐ ┌────▼─────┐ ┌────▼──────────┐
      │ releases  │ │ work_    │ │ work_         │
      │ número/   │ │ creators │ │ categories    │
      │ tomo      │ └──────────┘ └───────────────┘
      └─────┬─────┘
            │
      ┌─────▼─────┐      ISBN vive aquí, no en la obra
      │ editions  │      (idioma, editorial, año, páginas)
      └─────┬─────┘
            │
   ┌────────┴────────┐
   │                 │
┌──▼──────────┐ ┌────▼──────────┐
│ user_copies │ │ user_readings │
│ lo que      │ │ lo que has    │
│ tienes      │ │ leído         │
└─────────────┘ └───────────────┘
```

Cuatro consecuencias prácticas:

1. Un recopilatorio y los números que recoge son publicaciones distintas de la misma obra.
2. Una obra puede tener edición española, francesa y japonesa sin duplicarse.
3. Marcar un tomo como leído no lo mete en tu colección, ni al contrario.
4. Los identificadores externos (Open Library, ISBN) están en sus propias columnas, nunca
   como clave primaria.

## 3. Quién ve qué lo decide la base

```
   app (clave publicable)
        │
        │  select * from lists
        ▼
   ┌────────────────────────────────┐
   │  PostgreSQL · políticas RLS    │
   │  «public» o es tuya            │
   └────────────────────────────────┘
        │
        ▼
   solo las filas que te tocan
```

La app nunca recibe una fila que no le corresponde, así que no hay comprobación de permisos
en el cliente que la base no haga también. Las pruebas de `tools/db-check` ejecutan las 15
migraciones sobre un PostgreSQL compilado a WebAssembly y comprueban, fila a fila, que una
lista privada de otra persona no se ve: 91 pruebas que corren sin tocar la nube ni gastar
nada.

La clave secreta nunca entra en `mobile/`. Si estuviera ahí, saltaría RLS y toda la
estructura anterior sería decorativa.

## 4. Las ocho etapas

| Etapa | Qué resolvió | Lo que costó |
| --- | --- | --- |
| **A** · Biblioteca | Lecturas, colección y deseados sobre datos reales | Separar progreso de propiedad en la interfaz, no solo en el esquema |
| **B** · Catálogo | 34 obras publicadas, edición española comprobada | Comprobar ISBN y año uno a uno; nada inventado |
| **C** · Portadas | Imágenes enlazadas con base de uso documentada | Decidir qué *no* se podía enseñar |
| **D** · Explorar y ficha | Búsqueda sin tildes, filtro por sección, ficha completa | La confirmación explícita al guardar |
| **E** · Inicio y Perfil | Cifras contadas en el servidor, perfil editable | Una migración que no arreglaba nada, documentada como tal |
| **F** · Social | Listas y reseñas públicas reales | El seguimiento, declarado como limitación en vez de simulado |
| **G** · Calidad | Reintentos, seis tamaños, árbol de accesibilidad | Un instrumento mal hecho que inventó un problema |
| **H** · Demo | APK, documentación, caso práctico | — |

## 5. Tres reglas que se impusieron solas

**«Elegir no guarda. Solo escribe el botón de confirmar.»**
En la primera versión de la ficha de obra, elegir una edición en el selector ya escribía en
la base. Parecía ágil y era un desastre: cada roce dejaba rastro. Ahora elegir cambia el
estado de la pantalla y nada más.

**«Una escritura cuenta solo si el servidor devuelve la fila.»**
La alternativa —pintar el cambio y confiar— produce pantallas que mienten cuando la red
falla. La app espera la fila. Si no llega, lo dice y ofrece reintentar.

**«Un diagnóstico no comprobado no se cuenta como hallazgo.»**
Esta se adoptó después de una equivocación propia, la de la sección siguiente.

## 6. El error que mejor enseña

En la etapa G construí una herramienta para leer el árbol de accesibilidad del emulador y
comprobar que TalkBack anuncia bien cada elemento. La herramienta dijo que **todo elemento
pulsable con nombre se anunciaba dos veces**. Un defecto grave y sistemático.

Me lo creí. Cambié el componente de pulsación de toda la app para ocultar los hijos de cada
elemento pulsable del árbol de accesibilidad. **Rompí 25 pruebas.**

Al investigar las pruebas rotas, no la app: la duplicación no existía. Mi analizador leía el
volcado XML como una lista plana, sin anidamiento, así que contaba el grupo y su hijo como
dos paradas independientes cuando el lector de pantalla solo habría hecho una.

Qué se hizo:

1. Revertir el cambio en la app, entero.
2. Arreglar el analizador: una pila de anidamiento, y que solo los nodos enfocables *con
   nombre* absorban a sus hijos.
3. Volver a pasar la comprobación: 30 pantallas × 4 reglas, **0 fallos**.
4. Escribirlo en `docs/DECISIONES.md` con una frase que ahora es regla:
   *«Un instrumento que se equivoca se arregla antes de arreglar la app.»*

Lo que sí encontró la herramienta arreglada fueron tres defectos reales de anunciado —una
cifra y su etiqueta leídas por separado, una fila de perfil sin contexto, una lista sin su
visibilidad— y, de paso, una promesa de producto caducada en un texto de la interfaz.
Se corrigieron los cuatro.

Queda una cosa que no se pudo arreglar: la etiqueta de un campo de formulario se anuncia dos
veces de verdad, y dos intentos de evitarlo (`importantForAccessibility` sobre el texto y
sobre la vista que lo envuelve) no llegan a la vista nativa en esta versión de React Native.
Está escrito en `docs/DEMO_01_CALIDAD.md` con los dos intentos fallidos, para que nadie
vuelva a gastar la tarde ahí.

## 7. Qué no hace, y por qué se dice

Una demo que finge es una demo que miente. Lo que falta aparece escrito en la pantalla donde
el lector lo echaría de menos, no escondido:

- **Seguir a otras personas.** La base de la demostración tiene una sola cuenta: un botón de
  seguir no se podría comprobar.
- **Novedades y recomendador.** No hay fuente conectada.
- **Reordenar las obras de una lista.** `list_items` impide intercambiar posiciones desde el
  cliente; hace falta una función en el servidor.
- **TalkBack escuchado de verdad.** El árbol está comprobado; la escucha con el lector
  encendido es una tarea manual pendiente.
- **iOS.** Fuera del objetivo de esta fase.

## 8. Cómo se comprueba

| Dónde | Orden | Qué comprueba |
| --- | --- | --- |
| `mobile/` | `npm test` | 234 pruebas de interfaz, datos y reglas |
| `mobile/` | `npm run typecheck` · `npm run lint` | TypeScript estricto · ESLint |
| `tools/db-check/` | `npm test` | 91 pruebas de esquema y seguridad, sin tocar la nube |
| `tools/android-check/` | `npm run check` | Cinco pestañas en seis tamaños, sobre el emulador |

Ninguna etapa se declaró superada sin evidencia: 31 capturas en
[`docs/capturas/demo-01/`](capturas/demo-01/), y las escrituras verificadas consultando la
fila que devolvió el servidor, no la pantalla.
