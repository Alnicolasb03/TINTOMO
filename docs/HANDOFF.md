# Handoff entre sesiones

Lee `CLAUDE.md` y `docs/ESTADO.md`. Tras cada sesión escribe: cambios reales, comandos de pruebas y resultados, limitaciones, archivos editados, decisiones pendientes y siguiente paso sugerido. Nunca atribuyas a una prueba resultados que no ejecutaste.

## Sesión 2026-11-05 — Arranque

**BOOTSTRAP: SUPERADO. CAT-01: PARCIAL.** Detalle y comprobaciones en `docs/ESTADO.md`.

### Hecho

- Git local inicializado en `main`. El primer commit queda en el índice, con el mensaje en `.git/HITO_COMMIT_MSG.txt`. No se ha creado porque el equipo no tiene `user.name` ni `user.email`.
- `mobile/`: Expo SDK 58 con el generador oficial, Expo Router, cinco pestañas (`src/app/`), tokens de diseño, componentes, textos en `src/i18n/es.ts`, datos DEMO y pruebas.
- `tools/catalog-audit/`: cliente HTTP con ritmo, reintentos y presupuesto; conectores; comparación; métricas; CLI; comando `review`; 53 pruebas; `sample/sample.json` y `results/`.
- Documentos: `CAT_01_FUENTES`, `CAT_01_MODELO_DATOS`, `CAT_01_RESULTADOS`, `CAT_01_RECOMENDACIONES`, `ESTADO`, `DECISIONES`, `HANDOFF`. Se amplió `.env.example` sin secretos.

### Cómo probar en Android

En PowerShell, comprobado en el cierre. Primera ventana:

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_7
```

Cuando Android haya arrancado, en una segunda ventana:

```powershell
cd C:\Proyectos\COMIC_APP_NUEVO\mobile
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
npm run android
```

`ANDROID_HOME` y `adb` no están en el PATH del sistema. Hay 4 AVD: `Pixel_7`, `Pixel_9`, `Medium_Phone_API_35`, `Pixel_Fold_API_35`. Expo instaló Expo Go 58.0.5 en `Pixel_7`.

### Cuidado

- El generador instaló SDK 58, aunque la documentación decía que sin `--template` crearía SDK 57. Esa documentación recomienda SDK 57 para Expo Go en móvil físico: compruébalo antes de probar en uno.
- Solo hay Java 8 (JRE). Una compilación nativa necesita un JDK actual.
- Wikimedia limita mucho a clientes sin contacto. Mantén el ritmo de 6 s o define `CATALOG_AUDIT_CONTACT`.
- GCD anónimo: 30 peticiones por hora, solo para pruebas. Ejecutar `gcd` gasta 28.
- Las heredocs en la herramienta Bash pueden perder barras invertidas. Para código, usa las herramientas de edición.
- No se ha hecho ningún contacto externo ni se han usado credenciales. Las consultas fueron anónimas, y el User-Agent no incluye datos personales.

### Revisión de cierre (2026-11-05)

- La revisión halló que USA-021 seguía aceptando una novela como obra, pese a que los documentos lo daban por corregido. Se endureció `titleSimilarity`, se añadieron pruebas y se repitieron Open Library y Wikidata. Obra combinada: de 86,7 % a **85,5 %**. Edición: sin cambios, 68,7 %.
- Nuevo `npm run review` y `results/review.json`: separa referencias, obras distintas y ediciones, y comprueba la integridad.
- La métrica `duplicates` no detecta nada en Open Library, que da un registro por ISBN. El análisis real está en `results/openlibrary-works.json`.
- Sigue sin hacer: 4 referencias por completar, 13 parciales, DILVE, Metron, Google Books y muestra de control.

### Decisiones pendientes

Lista completa en `docs/DECISIONES.md`. La principal: autorizar el contacto con la FGEE (DILVE).

### Siguiente paso sugerido

Tras tu autorización, contactar con la FGEE. Sin esa decisión no se debe empezar otra fase.
