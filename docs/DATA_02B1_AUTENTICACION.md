# DATA-02B1 — Autenticación

Actualizado: 2026-11-12. Rama `data-02b1-auth-lecturas`.

## 1. Qué hay

| Pieza | Archivo | Qué hace |
|---|---|---|
| Cliente | `mobile/src/data/supabase/client.ts` | `@supabase/supabase-js` con la URL y la clave **publicable**. Sesión en el `localStorage` de `expo-sqlite`, como indica la guía oficial de Supabase para Expo. La renovación automática del token solo corre en primer plano (`AppState`). Se niega a arrancar si la clave es secreta. |
| Sesión | `mobile/src/state/auth.tsx` | Estados `unconfigured`, `checking`, `signedOut`, `signedIn` y `expired`. Crear cuenta, entrar, salir, pedir recuperación, contraseña nueva y enlaces del correo. |
| Errores | `mobile/src/data/supabase/errors.ts` | Clasifica el error en sin conexión, permisos, sesión caducada, duplicado, datos inválidos, credenciales, correo sin confirmar, cuenta existente, contraseña débil, demasiados intentos y desconocido. |
| Pantallas | `mobile/src/app/cuenta/index.tsx`, `recuperar.tsx`, `nueva-contrasena.tsx` y `auth/callback.tsx` | Acceso, recuperación, contraseña nueva y retorno de los enlaces del correo. Usan el sistema nocturno, sin la píldora DEMO. |

Solo hay **correo y contraseña**: no se habilita ningún proveedor social.

## 2. Configuración

En `mobile/` solo se usan dos variables:

```
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

- **Plantilla:** `mobile/.env.example`, sin valores.
- **Supabase local:** `mobile/.env.local`, que ignora Git. Se genera a partir de `supabase status`, con la URL `http://127.0.0.1:54321` y la clave publicable local.
- **`tintomo-dev`:** igual, con su URL y su clave `sb_publishable_…`.
- **Sin las dos variables:** la app arranca en modo demostración y lo dice.

La clave secreta **no entra nunca** en `mobile/`:
- **El cliente** rechaza las claves `sb_secret_` y las de `service_role`.
- **Una prueba de Jest** recorre `mobile/` en busca de claves secretas, de variables `*SECRET*` o `SERVICE_ROLE` y de referencias a `.env.remote`, y comprueba que solo se leen esas dos variables.
- **`tools/db-check/.env.remote`** sigue siendo solo administrativo.

## 3. Sesión

- **Persistencia:** sobrevive al cierre de la app. La clave de almacenamiento es fija (`tintomo-auth`), para saber al arrancar si había una sesión guardada.
- **Renovación:** `autoRefreshToken`, activo solo con la app en primer plano.
- **Caducidad:** el estado pasa a `expired`, y no a `signedOut`, en tres casos:
  - al arrancar, si había sesión guardada pero no se puede renovar;
  - si Auth cierra la sesión sin que lo haya pedido la persona;
  - si una consulta devuelve `PGRST301` (token caducado).

  La app lo dice («Tu sesión ha caducado») y ofrece volver a entrar.
- **Cerrar sesión:** `signOut({ scope: 'local' })`. Borra la sesión del dispositivo, y los datos de la cuenta dejan de mostrarse.

## 4. Enlaces del correo (deep links)

- **Destino:**
  - en una compilación propia, `comicapp://auth/callback` (esquema de `app.json`);
  - en Expo Go, `exp://<servidor>/--/auth/callback`.
- **Por qué la detección por `expoGoConfig`:** Expo Go del SDK 58 se identifica como entorno `bare`, sin `appOwnership`, y `Linking.createURL` devolvía `comicapp://`, al que Expo Go no responde. Se detectó en el emulador por el `redirect_to` del correo. Ahora Expo Go se reconoce porque solo él trae `Constants.expoGoConfig`.
- **Sin probar:** el retorno en una compilación de desarrollo (*dev build*) o de producción.
- **Procesamiento:** `AuthProvider` lee `access_token`, `refresh_token` y `type` del fragmento de la URL, o el error de la consulta, y llama a `setSession`.
  - `type=recovery` lleva a «Elige una contraseña nueva».
  - Una confirmación lleva a «Tu cuenta», con «Correo confirmado. Ya has entrado.».
  - Un enlace caducado o inválido se explica.
- **Supabase local** (`supabase/config.toml`, solo afecta al stack local):
  - `enable_confirmations = true`, como en la nube;
  - `additional_redirect_urls` incluye `exp://127.0.0.1:8082/**` y `comicapp://**`;
  - los correos los recoge Mailpit (`http://127.0.0.1:54324`).

## 5. `tintomo-dev`: lo que falta y necesita autorización

No se ha cambiado ninguna configuración de Auth en remoto. Para que los enlaces funcionen allí:
- **Direcciones de retorno:** añadir `comicapp://**` y, para pruebas con Expo Go, la dirección `exp://…` correspondiente, en *Authentication → URL Configuration → Redirect URLs*. Es un ajuste de Auth: necesita tu autorización.
- **Confirmación de correo:** está activa por defecto y se mantiene.
- **Correo:** el SMTP integrado de Supabase tiene un límite muy bajo de correos por hora y no sirve para usuarios reales. Para pruebas puntuales basta; un SMTP propio sería un servicio aparte.

## 6. Guía rápida: probar el acceso en el emulador con Supabase local

1. **Docker y stack local:**
   ```bash
   cd tools/db-check
   ```
   ```bash
   npx supabase start --workdir ../..
   ```
2. **`mobile/.env.local`:** pon la URL y la clave **publicable** que muestra `npx supabase status --workdir ../..`.
3. **Puertos del emulador:** así el emulador alcanza Metro, la API y Mailpit en su `127.0.0.1`.
   ```bash
   adb reverse tcp:8082 tcp:8082 && adb reverse tcp:54321 tcp:54321 && adb reverse tcp:54324 tcp:54324
   ```
4. **Metro:** desde `mobile/`.
   ```bash
   npx expo start --port 8082
   ```
   Abre la app en Expo Go con `exp://127.0.0.1:8082`.
5. **Crear cuenta:** Biblioteca → «Entrar o crear cuenta» → «Crear cuenta», con un correo `@demo.invalid` y una contraseña de al menos 6 caracteres.
6. **Confirmar:** abre `http://127.0.0.1:54324` en el navegador del PC, abre el correo y pega su enlace en Chrome del emulador. Chrome devuelve a Expo Go y la app muestra «Correo confirmado. Ya has entrado.».
7. **Recuperar:** en «Tu cuenta», «¿Has olvidado la contraseña?» → el enlace llega a Mailpit → ábrelo igual → «Elige una contraseña nueva».

Si pasas el enlace por `adb shell am start -d`, ponlo **entre comillas**. Sin ellas, la shell del dispositivo corta la URL en el primer `&`.
