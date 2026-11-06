# Estado verificable

Actualizado: 2026-11-06.

- [x] Decisiones de mercado, público, estética y política freemium registradas.
- [x] Stack de arranque definido.
- [x] Repositorio Git local en `main`. Primer hito en el commit `eab63ab`; UX-01 en `43a8564`.
- [x] Expo TypeScript creado y ejecutado en emulador Android mediante Expo Go.
- [ ] Compilación nativa Android (APK o `expo run:android`): no probada, no hay JDK actual.
- [ ] Prueba en dispositivo físico o en iOS: no realizada.
- [x] Pruebas automáticas de scaffold ejecutadas.
- [x] Investigación de APIs y licencias con fuentes citadas, con páginas bloqueadas señaladas en `CAT_01_FUENTES.md`.
- [ ] Muestra de 100 referencias verificada: 83 verificadas, 13 parciales, 4 pendientes.
- [x] CAT-01 evaluado con resultados reales y revisión de cierre, sin alcanzar los objetivos.
- [x] UX-01: Biblioteca, Comunidad y Perfil renovadas con datos locales y probadas en emulador. Completado como prototipo funcional.
- [x] UI-02, preparación: auditoría visual en `docs/UI_02_AUDITORIA_VISUAL.md`.
- [x] UI-02A: propuesta de sistema visual, pantallas y recursos en `docs/UI_02_SISTEMA_VISUAL.md`, `UI_02_PANTALLAS.md` y `UI_02_RECURSOS_IA.md`.
- [ ] UI-02A: aprobación de producto. UI-02B sin empezar.

## Estado de gates

- **BOOTSTRAP: SUPERADO.** App ejecutada en emulador Android, cinco pestañas probadas y comprobaciones en verde. Salvedad: Expo Go, sin compilación nativa.
- **CAT-01: PARCIAL.** Obra 85,5 % (71/83; objetivo 90 %), edición española 68,7 % (57/83; objetivo 75 %), 83 de 100 referencias, y DILVE, Metron y Google Books sin medir. En obras distintas: 57 de 68 (83,8 %).

- **UX-01: SUPERADO como prototipo local.** Salvedades: Expo Go, sin persistencia, sin fotografía real y sin dispositivo físico. Capturas en `docs/capturas/ux-01/`. Producto lo da por completado.
- **UI-02A: PENDIENTE DE APROBACIÓN.** Propuesta entregada. No se ha cambiado diseño ni código, ni se han añadido recursos o dependencias. La barra adaptable está calculada, no prototipada.

## Última comprobación

| Área | Comando | Resultado |
|---|---|---|
| `mobile/` | `npm run typecheck` | Sin errores |
| `mobile/` | `npm run lint` | Sin errores |
| `mobile/` | `npm test` | 49 de 49 |
| `mobile/` | `npx expo-doctor` | 20 de 20 |
| `mobile/` | `npx expo export --platform android` | Bundle generado |
| `mobile/` | `npm run android` en emulador Pixel_7, Android 16 | Flujos de UX-01 comprobados; véase `HANDOFF.md` |
| `tools/catalog-audit/` | `npm run typecheck` | Sin errores |
| `tools/catalog-audit/` | `npm test` | 53 de 53 |
| `tools/catalog-audit/` | `npm run validate` | 96 referencias, 0 problemas |
| `tools/catalog-audit/` | `npm run audit -- --providers=openlibrary,wikidata` | Repetida en el cierre: 239 peticiones, 0 errores; solo cambia USA-021 |
| `tools/catalog-audit/` | `npm run review` | Recuento coincidente, 0 incidencias de integridad |

## Versiones

Node 22.19.0, npm 10.9.3, Git 2.45.2. Expo SDK 58 (`expo` 58.0.23, CLI 58.1.19), React Native 0.88.1, React 19.3.0, Expo Router 58.0.30, TypeScript 6.0.3 en `mobile/`, Jest 30.5.2, ESLint 9.39.5. Expo Go 58.0.5 en emulador. TypeScript 7.0.2 y tsx 4.23.15 en `tools/catalog-audit/`.

## Avisos conocidos

- `npm audit --omit=dev` en `mobile/`: 22 avisos, 21 moderados y 1 bajo, ninguno alto ni crítico. Con desarrollo: 31 avisos, 30 moderados y 1 bajo. Causas: `glob`, `minimatch` y `deepmerge`, en la cadena de herramientas de Expo y Jest. npm propone bajar a `expo` 52 y `jest` 29; no se aplicó porque rompería el SDK. No se ha analizado si alguna llega al paquete final de la app.
- `npm audit` en `tools/catalog-audit/`: 0 avisos.
- `tools/catalog-audit/` no tiene ESLint: solo `tsc` estricto y pruebas.
- Icono, pantalla de inicio y nombre de la app son provisionales. TINTOMO es el nombre comercial provisional: carpetas, paquetes e identificadores conservan el nombre técnico.
- Las etiquetas de la barra inferior no se recortan, pero en un 360 dp real se quedan en el 107 % aunque el sistema pida 130 % o 200 %. La solución propuesta está en la auditoría de UI-02.
- Con texto al 200 % hay palabras partidas, texto que se sale de las tarjetas e iniciales fuera del avatar. Detalle en la auditoría de UI-02.
- Con texto al 130 %, los títulos de las cubiertas generadas de Inicio pueden tocar la trama de puntos.
- `tsc` depende de los tipos de rutas de `.expo/types`, que genera `expo start`. Tras crear rutas o en un clon limpio, ejecuta Expo una vez antes de `npm run typecheck`.
