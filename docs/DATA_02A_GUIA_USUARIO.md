# DATA-02A — Guía para producto

Actualizado: 2026-11-10. Qué hacer tú para que el proyecto avance, sin compartir claves por el chat.

## Opción A: Supabase local en este PC (hecho el 2026-11-10)

Ya instalado y validado: Docker Desktop 29.9.3 con WSL 2. Resultados en `DATA_02A_SUPABASE.md`. Lo que sigue se conserva como referencia.

Permite probarlo todo sin cuenta, sin coste y sin tocar nada en internet.

1. **Autoriza la instalación** de WSL y Docker Desktop.
   - Docker Desktop es gratuito para uso personal, educativo y empresas pequeñas. Revisa sus condiciones si la empresa supera ese umbral.
   - Alternativas que la CLI también acepta: Podman o Rancher Desktop.
2. Instalación, que necesita permisos de administrador y probablemente reiniciar:
   - en PowerShell como administrador, `wsl --install`;
   - instala Docker Desktop desde docker.com con el motor WSL 2;
   - abre Docker Desktop y espera a que indique que está en marcha.
3. Avísame. Yo ejecuto `supabase start`, `db reset`, `test db`, `db advisors` y `npm run api-check`, y documento los resultados.

## Opción B: proyecto remoto de desarrollo `tintomo-dev`

### 1. Crear el proyecto (lo haces tú en el navegador)
1. Entra en `https://supabase.com/dashboard` con tu cuenta.
2. Crea una **organización nueva solo para desarrollo**, por ejemplo `tintomo-dev`, con el plan **Free**. Así no se mezcla con nada existente.
   - El plan gratuito permite 2 proyectos activos, 500 MB de base y 50.000 usuarios activos al mes.
   - Se pausa tras una semana sin uso.
   - No contrates Pro (desde 25 $ al mes) ni complementos.
3. **New project**:
   - nombre `tintomo-dev`;
   - región en la UE, por ejemplo Frankfurt o París;
   - contraseña de base generada por el panel. **Guárdala en tu gestor de contraseñas; no me la pases.**
4. Cuando termine, copia la **referencia** del proyecto: las 20 letras de `https://<ref>.supabase.co`. La referencia no es secreta y sí puedes dármela.

### 2. Credenciales en local, sin pasarlas por el chat
- **Inicio de sesión de la CLI:**
  - en una terminal del proyecto: `cd tools/db-check`, luego `npx supabase login`;
  - se abre el navegador y el token se guarda en tu equipo;
  - no me lo copies.
- **Vincular:** `npx supabase link --project-ref <ref> --workdir ../..`. La CLI te pedirá la contraseña de la base en la terminal: escríbela tú.
- **Claves de API** (*Settings → API Keys* en el panel):
  - `sb_publishable_…` es pública: es la que usará la app en DATA-02B;
  - `sb_secret_…` salta toda la seguridad: nunca va en `mobile/`, ni en el repositorio, ni en el chat;
  - si hiciera falta para el verificador remoto, va solo en `tools/db-check/.env.local`, que Git ignora, y la escribes tú.

### 3. Comprobar que es solo de desarrollo
Antes de que aplique nada, ejecuta tú o pídeme ejecutar estas órdenes, que solo leen:

```bash
npx supabase projects list --workdir ../..
npx supabase migration list --remote --workdir ../..
```

Lo que debe cumplirse:
- `projects list` muestra `tintomo-dev` con la referencia vinculada, en la organización de desarrollo;
- `migration list --remote` muestra **cero** migraciones aplicadas en remoto;
- el proyecto no tiene usuarios ni tablas propias: compruébalo en *Table Editor* y *Authentication*.

Si algo no cuadra, me detengo.

### 4. Vista previa y aprobación

```bash
npx supabase db push --remote --dry-run --workdir ../..
```

Lista las migraciones que se aplicarían sin aplicarlas. Deben ser las diez de `DATA_02A_SUPABASE.md`, en ese orden.

Después necesito tu aprobación expresa, con un texto como «Apruebo aplicar las 10 migraciones en tintomo-dev (ref …)». Solo entonces ejecutaré `db push --remote`. La CLI vuelve a pedir confirmación.

### Lo que no se hará nunca en remoto
- `db reset --remote`.
- `--include-seed`: el seed es solo local y además se niega a ejecutarse si hay cuentas reales.
- Contratar planes o complementos de pago.

## Claves para el verificador remoto (`tintomo-dev`)

El archivo `tools/db-check/.env.remote` ya existe:
- Git lo ignora con la regla `.env.*` de `.gitignore`, y nunca ha estado en ningún commit;
- ya contiene la URL del proyecto y los dos frenos (`API_CHECK_ALLOW_REMOTE=tintomo-dev` y `API_CHECK_REMOTE_REF=mvaqaojtqvacdaxcahys`);
- solo faltan las dos claves.

1. En el panel de Supabase, abre `tintomo-dev` → **Project Settings** → **API Keys**.
2. Abre `tools/db-check/.env.remote` en tu editor; no hace falta pasar por la terminal.
3. Copia la **publishable key** (`sb_publishable_…`) detrás de `SUPABASE_PUBLISHABLE_KEY=`.
4. Copia la **secret key** (`sb_secret_…`) detrás de `SUPABASE_SECRET_KEY=`. Si el panel la oculta, usa su botón de revelar o copiar.
5. Guarda el archivo y avísame. No pegues ninguna clave en el chat.

### Qué no se hace nunca con la clave secreta
- No se copia a `mobile/`, a `app.json` o `app.config.*`, ni a ninguna variable `EXPO_PUBLIC_*`.
- No se guarda en ningún archivo versionado.

### Qué hace el verificador con ella
Con la clave secreta crea dos usuarios `api-…@demo.invalid` y, al terminar, los borra, también si algo falla a mitad. Toda su salida pasa por un filtro que oculta claves, tokens y cabeceras `Authorization` y `apikey`.

### Cuando termine
Puedes vaciar las dos claves del archivo o, si quieres más seguridad, rotar la clave secreta desde el mismo panel.

### Protección opcional
Un gancho local de Git (`.git/hooks/pre-commit`) podría rechazar cualquier commit con archivos `.env.*` o con texto que parezca una clave secreta, incluso con `git add -f`. No está instalado: requiere tu autorización.
