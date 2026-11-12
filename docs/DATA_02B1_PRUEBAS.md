# DATA-02B1 — Pruebas

Actualizado: 2026-11-12. Registro completo en `docs/capturas/data-02b1/recorrido-emulador.txt`, con capturas en `recorrido/` y `tamanos/`.

## 1. Dónde se ha probado cada cosa

| Entorno | Qué |
|---|---|
| **Supabase local** (Docker, PostgreSQL 17.11) con el emulador Pixel_7, Android 16 y Expo Go | Todo el recorrido: registro, confirmación por correo, entrada, cierre de sesión, recuperación, caducidad, lecturas, persistencia, privacidad, sin conexión, sin catálogo y tamaños |
| **Jest** | Errores, enlaces del correo, control de claves, repositorio con cliente simulado y estados de la interfaz |
| **`tintomo-dev`** (Supabase en la nube) | **Nada en esta fase.** No tiene obras publicadas, no se han añadido sus direcciones de retorno y la app no se ha apuntado a él. Ver §5 |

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

## 5. Lo que NO se ha probado

- **Nada contra `tintomo-dev`.** Faltan:
  - el catálogo de prueba, pendiente de autorización;
  - sus direcciones de retorno en Auth, pendientes de autorización;
  - un archivo `mobile/.env.local` apuntando a él, con su clave publicable.
- **TalkBack manual, iOS, móvil físico** y compilación nativa (*dev build* o producción). El retorno `comicapp://auth/callback` solo se ha razonado, no probado.
- **Recibir el correo en una bandeja real:** en local se usa Mailpit.
- **Caducidad con la app sin conexión:** si el token caduca y no hay red al arrancar, la app lo trata como sesión no válida y pide volver a entrar.
