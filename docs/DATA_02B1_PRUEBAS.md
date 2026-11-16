# DATA-02B1 — Pruebas

Actualizado: 2026-11-16. Registro del recorrido local en `docs/capturas/data-02b1/recorrido-emulador.txt`, con capturas en `recorrido/` y `tamanos/`. Lo probado contra la nube está en `nube/`.

## 1. Dónde se ha probado cada cosa

| Entorno | Qué |
|---|---|
| **Supabase local** (Docker, PostgreSQL 17.11) con el emulador Pixel_7, Android 16 y Expo Go | Todo el recorrido: registro, confirmación por correo, entrada, cierre de sesión, recuperación, caducidad, lecturas, persistencia, privacidad, sin conexión, sin catálogo y tamaños |
| **Jest** | Errores, enlaces del correo, control de claves, repositorio con cliente simulado y estados de la interfaz |
| **`tintomo-dev`** (Supabase en la nube), con el mismo emulador y Expo Go | **El recorrido completo, el 2026-11-16:** registro y confirmación por correo real, entrada, catálogo real de nueve obras, añadir Berserk, estado y progreso, persistencia tras cerrar la app, y aislamiento entre cuentas. Ver §6 |

## 2. Pruebas automáticas

| Comando | Resultado |
|---|---|
| `npm run typecheck` | Sin errores |
| `npm run lint` | Sin errores |
| `npm test` | **143 de 143**: 108 anteriores y 35 nuevas en `data02b1.test.tsx` |
| `npx expo-doctor` | **20 de 20**, antes 19: parches del SDK 58 aplicados |
| `npx expo export --platform android` con Supabase configurado | Paquete generado. La clave secreta local y la remota **no están** en él, buscadas literalmente. La única cadena `sb_secret_` es la expresión del propio freno del cliente |

Las 35 pruebas nuevas cubren:
- **Errores:** 13 casos de clasificación (red, RLS, privilegios, JWT, duplicado, restricción, credenciales, correo sin confirmar, cuenta existente, contraseña débil y límite de envíos) y un texto para cada causa.
- **Enlaces del correo:** la lectura de los tokens del fragmento y del error de la consulta.
- **Claves en `mobile/`:**
  - ninguna clave `sb_secret_` ni ningún JWT de `service_role`;
  - ninguna lectura de variables `*SECRET*`, de `SERVICE_ROLE` ni de `.env.remote`;
  - solo dos variables `EXPO_PUBLIC_SUPABASE_*`;
  - y la propia prueba exige haber recorrido el código, para no pasar en vacío.
- **Repositorio:**
  - un `UPDATE` filtrado por RLS no se da por guardado;
  - un rechazo de RLS al insertar llega como permiso;
  - el progreso se guarda en las columnas del modelo;
  - el perfil se crea privado y genérico;
  - una relectura no duplica la obra.
- **Interfaz:**
  - sin sesión, sesión caducada, cargando, error (sin conexión, permisos y desconocido) con «Reintentar» y sin demo, vacío, con lecturas sin afirmar la propiedad, y obra retirada;
  - la edición no muestra «Guardado» si el servidor falla;
  - un progreso mayor que el total no se envía.

## 3. Emulador con Supabase local

### Recorridos obligatorios

| # | Prueba | Resultado |
|---|---|---|
| 1 | Registro e inicio de sesión | **OK.** Registro con confirmación real: correo en Mailpit, enlace abierto en Chrome del emulador y vuelta a Expo Go con «Correo confirmado. Ya has entrado.». Entrada con contraseña, y error claro si la contraseña es incorrecta |
| 2 | Sesión tras cerrar y reabrir | **OK** (Expo Go detenido con `force-stop`) |
| 3 | Cierre de sesión | **OK.** Vuelve al formulario y, al reabrir, sigue sin sesión y sin datos de la cuenta |
| 4 | Escritura y lectura persistente | **OK.** Añadir desde el catálogo local y comprobar en la base: perfil `lector_…` privado y lectura privada |
| 5 | Progreso | **OK.** Leyendo, tomo 3 de 12. Persiste tras reabrir |
| 6 | Segunda cuenta | **OK.** Bea, creada y confirmada desde la app, no ve lo de Ana. Por la API no lee, no cambia (cero filas), no borra (cero filas) y no inserta a nombre de Ana (403, 42501) |
| 7 | Consultas sin autorización | **OK.** Sin sesión solo se ven lecturas `public`, una del seed local y ninguna de Ana. Un token falso da 401 |
| 8 | Errores de conexión | **OK**, parando la pasarela local. Guardar dice «Sin conexión» y no muestra «Guardado»; al abrir, Mis lecturas lo dice y ofrece reintentar, sin demo; al volver la red, se recupera, y el cambio fallido no se aplicó |
| 9 | Sin catálogo | **OK**, retirando las 12 obras locales y restaurándolas después por identificador. Añadir lo explica, y la lectura existente sigue como «Obra no disponible en el catálogo» |
| 10 | Filtros, navegación y accesibilidad | **OK** en los seis tamaños (§3, Tamaños) |
| — | Recuperar contraseña | **OK** de principio a fin con el correo real: petición, enlace, «Elige una contraseña nueva», guardar y entrar con la nueva |
| — | Sesión caducada | **OK**, con una caducidad local de 60 s y las sesiones revocadas en la base local. «Tu sesión ha caducado» y «Volver a entrar». La caducidad volvió a 3600 |

### Tamaños: 360 y 411 dp, texto al 100, 130 y 200 %

| Comprobación | Resultado |
|---|---|
| Pantallas con cuenta (Mis lecturas, filtro de sección y filtro vacío, editar, añadir y cuenta) | **16 de 16** en cada una de las 6 combinaciones |
| Ningún elemento pulsable fuera de pantalla y todo con nombre accesible | Incluido en lo anterior |
| Regresión de navegación de UI-02B2 (`nav.cjs`) | 22 o 23 por combinación, **0 fallos** |
| Biblioteca en modo demostración, sin variables de Supabase (`lib.cjs` de DESIGN-03A) | **15 de 15** a 360 dp con el 200 % y a 411 dp con el 100 % |

## 4. Fallos encontrados y corregidos

| Fallo | Dónde se vio | Corrección |
|---|---|---|
| Expo Go del SDK 58 se presenta como `bare`, y el enlace del correo volvía a `comicapp://`, que Expo Go no atiende | `redirect_to` del correo en Mailpit y registro de Auth | Detección de Expo Go por `Constants.expoGoConfig` |
| La primera lectura de una cuenta nueva fallaba con 23503: Auth no crea el perfil | Emulador. La app mostró error, sin un éxito falso | La app crea el perfil propio, privado y genérico, antes de la primera lectura |
| El texto de 23503 hablaba de «los números del progreso» | Emulador | Texto genérico para datos rechazados; el del progreso queda solo para la validación local |
| Con la sesión caducada al arrancar, la app decía «Entra…» en vez de «sesión caducada» | Emulador | Clave de almacenamiento fija y detección de sesión guardada |
| Avisos anunciados con una coma inicial («, Entra…») | Árbol de accesibilidad | Nombre accesible explícito en `NNotice` |
| `setState` síncrono en efectos | Lint de React | Cargas puras y estado solo en el `.then`, con descarte de respuestas de otra cuenta |

**Pruebas mal montadas, corregidas sin tocar la app:**
- quitar `adb reverse` no corta las conexiones abiertas, así que se repitió parando la pasarela local;
- `adb shell` corta las URL en el `&`, así que se repitió con comillas;
- la primera expectativa de privacidad no admitía lecturas públicas legítimas, así que se precisó a «solo lecturas `public`».

## 6. El recorrido contra `tintomo-dev`, el 2026-11-16

Emulador Pixel_7 con Android 16 y Expo Go 58.0.5, apuntando a `tintomo-dev` con la clave publicable. Capturas en `docs/capturas/data-02b1/nube/`.

### El recorrido que pidió producto

| # | Paso | Resultado |
|---|---|---|
| 1 | Registrar una cuenta | **OK.** Producto se registró desde el emulador con su propia dirección. Ni la contraseña ni el enlace del correo pasaron por mí |
| 2 | Confirmar la dirección | **OK**, y comprobado en la base: `email_confirmed_at` tiene valor |
| 3 | Iniciar sesión en Android | **OK.** Con la confirmación activa, el registro no devuelve sesión: **la sesión la estableció el enlace del correo**, y la base lo confirma con `last_sign_in_at` |
| 4 | Abrir Berserk desde el catálogo real | **OK.** «Añadir una lectura» lista las **nueve obras reales** con su título y autoría en español |
| 5 | Añadirlo a Mis lecturas | **OK**, «Guardado en tu cuenta» |
| 6 | Marcarlo «Leyendo» y poner progreso | **OK**, tomo 3 de 42 |
| 7 | Cerrar la aplicación por completo | **OK**, con `force-stop`, no segundo plano |
| 8 | Reabrir y recuperar sesión y lectura | **OK.** Sigue la sesión, y Berserk aparece «Leyendo · Tomo 3 de 42» |
| 9 | Verificar los datos en Supabase Cloud | **OK.** La fila existe con `status = reading`, `progress_unit = volume`, 3 de 42, `visibility = private`, `read_number = 1`, perfil `lector_…` **privado** |
| 10 | Que otra cuenta no pueda consultar ni modificar esa lectura | **OK**, con el verificador de permisos: **62 comprobaciones, 0 fallos** |

### Aislamiento entre cuentas

`npm run api-check:remote` sobre `tintomo-dev`, que crea dos cuentas de prueba con la clave administrativa, comprueba y las borra. **No hace falta ninguna persona más.**

| Comprobación | Resultado |
|---|---|
| B no ve la lectura privada de A | 0 filas |
| B edita la lectura de A | 0 filas: el filtro de RLS no deja tocarla |
| B registra una lectura a nombre de A | **403**, código 42501 |
| B no ve los deseos ni la colección privada de A | 0 filas |
| Un usuario con sesión escribe en el catálogo | **403**: el catálogo es de solo lectura |
| El esquema `private` no se expone, ni sus funciones | 406 y 404 |
| Bloqueos, seguimiento y recuentos | Correctos en los 8 casos |
| **Total** | **62 OK, 0 fallos** |

Después del verificador, la base volvió a quedar con **una sola cuenta y un solo perfil**: los de producto. Las cuentas de prueba se borraron.

### El catálogo por la API pública

`npm run catalog-check:remote`, con la clave publicable y sin sesión: **10 OK, 0 fallos**. Las nueve obras se ven, la cadena hasta el ISBN se lee entera, y quien no tiene sesión no puede crear, cambiar ni borrar nada.

### Accesibilidad, con la cuenta real

Las cuatro pantallas con cuenta —Mis lecturas, Añadir una lectura, Editar lectura y Tu cuenta— en las seis combinaciones de 360 y 411 dp con el texto al 100, 130 y 200 %.

| Comprobación | Resultado |
|---|---|
| Todo lo pulsable tiene nombre accesible | **24 de 24** |
| Nada pulsable se sale de la pantalla | **24 de 24** |
| Todo lo pulsable mide 40 dp de alto o más | **24 de 24** |
| **Total** | **72 comprobaciones, 0 fallos** |

Registro por combinación en `docs/capturas/data-02b1/nube/acc-*.txt`.

**Tres avisos iniciales eran del verificador, no de la app**, y se corrigieron antes de dar nada por bueno:
- medía envoltorios interiores en vez del elemento que se pulsa;
- daba por pequeño lo que el desplazamiento recorta, arriba, abajo o de lado;
- medía el ancho de los filtros, que va en una tira horizontal y por eso varía.

Los chips miden **40 dp de alto con 4 dp de margen táctil arriba y abajo**, es decir 48 dp reales. `uiautomator` no ve ese margen, así que se mide contra 40 y se deja dicho.

### Lo que se cambió en la app

**Se quitó de Biblioteca la etiqueta «DEMO · Datos ficticios, sin conexión a catálogo real».** Con Supabase configurado era falsa: el catálogo es real y Mis lecturas son de la cuenta. Las vistas que siguen con datos ficticios —Mi colección y Deseados— lo dicen con su propio aviso, y la etiqueta sigue en las pantallas que siguen siendo demostración. Biblioteca nocturna no se ha tocado.

## 5. Lo que NO se ha probado

- **Contra `tintomo-dev`, lo que falta:** cierre de sesión, recuperación de contraseña, sesión caducada, sin conexión y catálogo vacío. **Todo eso sí se probó contra Supabase local** (§3), y el código es el mismo; pero no se ha repetido en la nube.
- **TalkBack manual, iOS, móvil físico** y compilación nativa (*dev build* o producción). El retorno `comicapp://auth/callback` sigue solo razonado: en la nube se usó el de Expo Go.
- **El correo en una bandeja real sí se ha probado ya** en `tintomo-dev`. Pero el servicio de Supabase por defecto es de desarrollo: tiene un límite bajo de envíos y solo llega a direcciones del equipo del proyecto.
- **Caducidad con la app sin conexión:** si el token caduca y no hay red al arrancar, la app lo trata como sesión no válida y pide volver a entrar.

## 8. Cierre de calidad, el 2026-11-16

### Añadir ya no guarda al primer toque

| Prueba | Resultado |
|---|---|
| Tocar una obra en «Añadir una lectura» | **No guarda nada.** Abre una confirmación con el título, la autoría y lo que se va a guardar. Comprobado en la base: seguía habiendo las mismas dos lecturas |
| «Cancelar» | Vuelve a la lista **sin tocar la Biblioteca**: dos lecturas antes y dos después |
| «Añadir a Mis lecturas» | Guarda y abre la lectura. En la base aparece la tercera |
| Pulsaciones repetidas | El botón se bloquea mientras el servidor responde, y la función se corta si ya hay un guardado en curso o la obra ya está añadida |
| El mensaje de éxito | Solo con la fila devuelta por el servidor. Un `insert` que RLS filtre lanza error de permisos, y hay prueba automática |

### Quitar una lectura

**No hace falta ninguna migración ni cambiar permisos remotos.** El esquema ya lo permitía desde DATA-01: `reading_logs` tiene política `delete_own` y privilegio `delete` para quien tiene sesión. **Se usa solo la sesión del usuario; nunca la clave administrativa.**

| Prueba | Resultado |
|---|---|
| «Quitar de Mis lecturas» | Pide confirmación aparte, con su propio texto |
| «No, dejarla» | **No borra nada:** tres lecturas antes y tres después |
| «Sí, quitarla» | Borra y vuelve a la Biblioteca. En la base quedaron dos |
| Qué se borró | Solo las lecturas **de esa obra y de esa cuenta**, relecturas incluidas |
| Qué no se tocó | Cuentas, perfiles, obras del catálogo y el resto de lecturas, intactos |
| Un borrado que RLS filtre | Se trata como error de permisos, no como éxito. Con prueba automática |

Los `reading_events` de esa lectura se van con ella por `on delete cascade`, que es lo correcto: son suyos. **Ejemplares, favoritos, deseados, listas y reseñas son tablas aparte sin clave ajena a esta**, así que no se ven afectados; hay una prueba que comprueba que el repositorio no las nombra siquiera.

**Maus sigue en la cuenta**, como pidió producto. La prueba de borrado se hizo con Arrugas, añadida y quitada para la ocasión.

### Accesibilidad: el margen táctil no servía

Producto pidió no dar por hecho que un margen exterior amplía la zona que responde. **Tenía razón, y se comprobó tocando el emulador:**

| Prueba | Antes | Después |
|---|---|---|
| Alto visible del chip | 40 dp | 40 dp, sin cambios |
| Alto que recibe el toque | **40 dp** | **48 dp** |
| Tocar 3 dp por encima del borde | **No activaba** | No activa, y ya no hace falta |
| Tocar dentro de la banda transparente | — | **Activa** |

**Por qué fallaba:** los filtros van dentro de una tira que se desplaza de lado, y Android **no entrega** a un hijo los toques que caen fuera del padre. El `hitSlop` quedaba recortado y no servía de nada.

**La corrección:** el elemento que recibe el toque mide 48 dp y la píldora que se ve sigue midiendo 40, dentro de él. **El aspecto no cambia** y Biblioteca nocturna queda igual. Se aplicó a los dos componentes de filtros.

| Combinación | Pantallas | Resultado |
|---|---|---|
| 360 y 411 dp × texto al 100, 130 y 200 % | Mis lecturas, Añadir, **Confirmar añadir**, Editar lectura y Tu cuenta | **90 comprobaciones, 0 fallos** |

Se comprueba que todo lo pulsable tiene nombre, que nada se sale de la pantalla y que todo mide 40 dp de alto o más, ahora ya sin margen que valga. Registro en `docs/capturas/data-02b1/nube/acc-*.txt`.

**TalkBack sigue sin probarse a mano.** Es la comprobación que falta: escuchar con el lector de pantalla real que los nombres, los estados de selección y el foco se anuncian bien, sobre todo en la confirmación de añadir y en la de quitar, que son nuevas. Las pruebas de aquí leen el árbol de accesibilidad, que es lo que TalkBack usa, pero **no sustituyen a escucharlo**.

### Dependencias de Expo

`expo` 58.0.24 → **58.0.25** y `expo-sqlite` 58.0.16 → **58.0.17**. Dos parches de mantenimiento dentro del SDK 58, los únicos que Expo señalaba. No se tocó nada más.

**Expo Doctor: 20 de 20.**

**Aviso para la próxima vez:** tras actualizar, la app falló al arrancar con «Cannot find native module 'ExpoSQLite'». **No era la actualización, era la caché de Metro.** Arrancando con `npx expo start -c` volvió a funcionar. Conviene limpiar siempre la caché después de tocar dependencias.

## 9. Por qué se perdió la sesión

**La causa es del emulador, no de la app.** Lo que se comprobó:

| Comprobación | Resultado |
|---|---|
| ¿Se borraron datos o se reinstaló algo? | **No.** No se ejecutó `wipe-data`, ni se desinstaló Expo Go, ni se limpió su almacenamiento |
| ¿Cambió la configuración de la app? | **No.** `persistSession: true`, almacenamiento `localStorage` de expo-sqlite, clave fija `tintomo-auth` y renovación automática. Sin cambios desde DATA-02B1 |
| ¿Cambió el almacenamiento? | **No.** La clave y el almacén son los mismos |
| **Cómo se arrancó el emulador** | **Aquí está el problema.** El AVD tiene **arranque rápido** activado (`fastboot.forceFastBoot=yes`), que guarda y restaura el estado del dispositivo. Se arrancó con **`-no-snapshot-save`**, que **descarta ese estado al salir**. Además, el emulador se cerró solo: lo que no se hubiera volcado a disco se perdió con él |

**Qué se ha hecho:** el emulador se ha vuelto a arrancar **sin `-no-snapshot-save`**, para que guarde su estado como haría un móvil normal. No se borró nada.

### La prueba controlada, ejecutada el 2026-11-16

Producto inició sesión desde el emulador y se hicieron **las dos pruebas por separado**, porque no son lo mismo: cerrar la aplicación no apaga el dispositivo.

**Estado de partida:** sesión iniciada, dos lecturas (Berserk «Leyendo», tomo 3 de 42, y Maus «Pendiente de leer»), ambas privadas.

| | **A. Cerrar la aplicación** | **B. Reiniciar el dispositivo** |
|---|---|---|
| Qué se hizo | `am force-stop` de Expo Go | `adb reboot`, **sin `wipe-data`** |
| Cómo se comprobó que ocurrió de verdad | El proceso existía (PID 11506) y después **no quedaba ninguno** | El tiempo encendido pasó de **2 h 26 min** a **0 min** |
| ¿Sobrevive la sesión? | **Sí:** «Sesión iniciada como …» al reabrir | **Sí**, igual |
| ¿Sobrevive la lectura? | **Sí:** «Berserk. Leyendo», tomo 3 de 42 | **Sí**, y también Maus |
| Captura | `nube/07-tras-cerrar-la-app.png` | `nube/08-tras-reiniciar-el-dispositivo.png` |

**En la nube, después de las dos:** Berserk sigue `reading`, 3 de 42, unidad `volume`, privada, lectura nº 1; Maus sigue `pending`, privada. Nada cambió.

**Conclusión: no hay ningún problema de persistencia.** La sesión aguanta el cierre de la aplicación y el reinicio completo del dispositivo. Lo que falló el día anterior fue el arranque del emulador con `-no-snapshot-save`, y sin esa opción no se reproduce.

**Para que no vuelva a pasar:** arrancar el emulador **sin `-no-snapshot-save`**. Con arranque rápido activado, esa opción tira el estado del dispositivo al salir.

### Maus, quitado por producto el 2026-11-16

Lo hizo él desde el emulador, con su sesión. **Ni SQL ni verificador.** Comprobado después, solo leyendo:

| Comprobación | Antes | Después |
|---|---|---|
| Lecturas de la cuenta | 2 | **1** |
| Maus en Mis lecturas | Sí | **No** |
| **Berserk** | `reading`, 3 de 42, privada | **Igual: `reading`, 3 de 42, unidad `volume`, privada, lectura nº 1** |
| **Maus en el catálogo** | Publicada | **Sigue publicada.** Quitar una lectura no toca el catálogo |
| Obras publicadas | 9 | **9** |
| Cuentas y perfiles | 1 y 1 | **1 y 1** |
| Ejemplares, favoritos, deseados, listas y reseñas | 0 en todo | **0 en todo**, sin cambios |
| Eventos de lectura | 0 | 0 |

En la app, Mis lecturas muestra **«Todas 1»** y solo la fila de Berserk, «Leyendo · Tomo 3 de 42». Captura en `nube/10-tras-quitar-maus.png`.

**Lo que esto demuestra:** el borrado se limita a las lecturas de esa obra y esa cuenta, se hace con la sesión del usuario y **no arrastra nada más**, ni el catálogo ni las demás tablas.

## 10. Advertencia al quitar una lectura

Quitar una obra **borra todas sus lecturas, relecturas incluidas**, porque el borrado filtra por cuenta y obra, no por registro. El texto de confirmación lo dice ahora con todas las letras, y añade que **no se puede deshacer**:

> Se borrarán todas tus lecturas de esta obra, incluidas las relecturas, con su progreso. No se puede deshacer. No toca tus ejemplares, tus favoritos ni tus deseados.

## 7. Dos cosas que conviene saber

**Una lectura de Maus que no estaba prevista.** Al tomar la captura del catálogo pulsé Maus, y esa pantalla **guardaba en cuanto se pulsaba**: creó una lectura «Pendiente de leer» en la cuenta de producto. **Ya no puede volver a pasar**, porque ahora hace falta confirmar. La fila sigue ahí: producto se reserva la decisión de quitarla, y ahora puede hacerlo desde la app.

**La sesión del emulador se perdió.** El emulador se cerró solo durante las pruebas de tamaños y hubo que rearrancarlo; con ello desapareció la sesión guardada en el dispositivo. **Los datos de la nube no se tocaron**, y para volver a probar en Android hay que entrar otra vez. Por eso falta la captura de la pantalla de confirmación: su contenido sí quedó comprobado en las pruebas de accesibilidad, que la recorren en las seis combinaciones.
