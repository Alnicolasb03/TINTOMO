# DATA-02B1 — Mis lecturas persistentes

Actualizado: 2026-11-12.

## 1. Qué se conecta y qué no

| Parte | Origen |
|---|---|
| Biblioteca → **Mis lecturas** | Supabase, con la cuenta de la sesión, si la app tiene configuradas las dos variables |
| Añadir una lectura, con el catálogo publicado | Supabase |
| Mi colección, Deseados, Inicio, Explorar, Social, Perfil y fichas de obra | **Demostración**, como antes. Con Supabase configurado, Biblioteca lo indica en Colección y Deseados |
| Sin las variables de Supabase | Toda la app en modo demostración, como en DESIGN-03A |

## 2. Repositorios

Se usa la estructura de DATA-01 (`mobile/src/data/repositories/`):
- **`types.ts`:** contratos sin cambios, salvo `CatalogRepository.worksByIds`, que pide varias obras a la vez sin cargar el catálogo entero. También está en la demo.
- **`supabase.ts`:**
  - `createSupabaseCatalog` (`listWorks` y `worksByIds`);
  - `createSupabaseReadings` (`myReadingLogs` y `saveReadingLog`);
  - `ensureOwnProfile`.
- **`mappers.ts`:** filas ⇄ dominio, ya existían. La forma real de las relaciones embebidas se comprobó contra Supabase local.

Estado compartido entre Biblioteca, Añadir y Editar: `mobile/src/state/my-readings.tsx`.

## 3. Reglas del modelo que se respetan

- **Una lectura no es un ejemplar.** Registrar una lectura no crea nada en `copies`. Como la colección de la cuenta aún no está conectada, la fila de lectura **no afirma** «En tu colección» ni «Sin ejemplar».
- **Una lectura es de una obra** (`reading_logs.work_id`). Edición y publicación son opcionales y no se usan todavía.
- **Relecturas:** cada una es otro registro con `read_number` mayor. Mis lecturas muestra la más reciente de cada obra, y editar cambia esa.
- **Progreso:** la unidad (tomos, capítulos o páginas), lo que se lleva y el total se guardan juntos o no se guardan. La app comprueba antes de enviar que son enteros, que el total no es cero y que lo leído no supera el total; el servidor vuelve a comprobarlo con sus restricciones.
- **Visibilidad:** las lecturas nuevas nacen `private`. Editar no la cambia.
- **Sin escrituras administrativas:** la app solo escribe en `reading_logs` y, una vez, en `profiles`, ambas propias y permitidas por RLS. Nunca en el catálogo.

## 4. Perfil propio al guardar la primera lectura

`reading_logs.user_id` apunta a `profiles`, y Auth no crea el perfil al registrarse. Se descubrió en el emulador: la primera lectura de una cuenta nueva falló con una violación de clave ajena (23503), y la app lo mostró como error, sin ningún «Guardado».

Corrección: antes de la primera inserción, la app crea el perfil propio si falta, gracias a la política `insert_own`.
- **Privado:** `is_public = false`.
- **Identificador genérico:** `lector_` y 12 caracteres del id de la cuenta.
- **Nombre:** «Lector». Nada del correo.

**Decisión pendiente para DATA-02B2:** cómo elegir el perfil público (nombre visible e identificador), o si conviene crearlo en el servidor con un disparador sobre `auth.users`. Esto último sería una migración nueva.

## 5. Estados de la interfaz

| Estado | Qué ve la persona |
|---|---|
| Comprobando la sesión | «Un momento…», con indicador |
| Sin sesión | «Entra para ver y guardar tus lecturas. Sin cuenta puedes seguir explorando.» y «Entrar o crear cuenta» |
| Sesión caducada | «Tu sesión ha caducado. Vuelve a entrar para seguir.» y «Volver a entrar» |
| Cargando | «Cargando tus lecturas…» |
| Sin lecturas | «Aún no has registrado ninguna lectura.» y «Añadir una lectura» |
| Sin conexión | «Sin conexión. Comprueba la red e inténtalo de nuevo; no se ha guardado nada.» y «Reintentar» |
| Error de permisos | «No tienes permiso para esta operación. No se ha guardado nada.» |
| Guardado | «Guardado en tu cuenta.», solo cuando el servidor devuelve la fila escrita |
| Catálogo vacío | «El catálogo aún no tiene obras publicadas. No se puede añadir ninguna lectura todavía.» |
| Obra retirada del catálogo | La lectura sigue en la lista como «Obra no disponible en el catálogo», y se puede editar |

**Nunca** se muestra la demo en lugar de los datos de la cuenta cuando algo falla.

Un `UPDATE` que RLS filtra devuelve cero filas sin error; el repositorio lo convierte en error de permisos.

## 6. Catálogo de prueba para `tintomo-dev` (propuesta, sin aplicar)

`tintomo-dev` no tiene obras publicadas, así que «Añadir una lectura» muestra el catálogo vacío. Propuesta, pendiente de tu autorización.

**Qué se crearía** (`supabase/dev-data/tintomo-dev-catalogo.sql`):
- **2 obras inventadas:** «Obra de prueba TINTOMO 1 (prueba de desarrollo)», en Cómics, y «… 2 …», en Manga.
- **Por cada una:**
  - su título en español;
  - su tradición (`comic_spanish` o `manga`), como término principal.
- **Nada más:** ni personas, ni editoriales, ni ediciones, ni portadas, ni ISBN.

**Cómo se reconocen como pruebas:**
- `is_fictional_demo = true`;
- identificadores fijos `d0000000-0000-4000-8000-00000000d001` y `…d002`;
- «(prueba de desarrollo)» en el título visible.

**Cómo se evita que lleguen a producción:**
- No son una migración ni están en `seed.sql`, así que ningún `db push` las aplica.
- Se ejecutan a mano con `db query --remote -f …`, solo sobre el proyecto vinculado y con autorización.
- El script **se niega** si la base tiene alguna obra real (`is_fictional_demo = false`).
- Si algún día se copiara `tintomo-dev` a producción, `is_fictional_demo` permite filtrarlas o borrarlas.

**Cómo se retiran sin tocar lecturas legítimas** (`tintomo-dev-catalogo-retirar.sql`):
1. Las dos obras pasan a `withdrawn`: dejan de verse y de poder añadirse.
2. Se borran solo las lecturas de esas obras hechas por cuentas de prueba (`@demo.invalid`).
3. Las obras se borran únicamente si no queda ninguna lectura que las use. `reading_logs.work_id` es `ON DELETE RESTRICT`, así que una lectura real impediría el borrado de todos modos. Si queda alguna, la obra se queda retirada y la persona ve «Obra no disponible en el catálogo» sin perder su registro.

Los dos scripts se han probado en Supabase local, incluido el caso de una lectura de una cuenta que no es de prueba (ver `DATA_02B1_PRUEBAS.md`).
