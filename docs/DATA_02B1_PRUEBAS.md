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

## 7. Dos cosas que conviene saber

**Una lectura de Maus que no estaba prevista.** Al tomar la captura del catálogo pulsé Maus, y esa pantalla **guarda en cuanto se pulsa**: creó una lectura «Pendiente de leer» en la cuenta de producto. Es el comportamiento diseñado, no un fallo, pero la fila está ahí y no la he borrado: es de producto y no hay forma de borrarla desde la app.

**De ahí sale una observación de diseño:** en «Añadir una lectura», un toque crea el registro sin confirmación ni forma de deshacerlo desde la app. No se ha cambiado nada, porque sería rediseñar la pantalla.
