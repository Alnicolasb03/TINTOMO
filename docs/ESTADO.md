# Estado verificable

Actualizado: 2026-11-05.

- [x] Decisiones de mercado, público, estética y política freemium registradas.
- [x] Stack de arranque definido.
- [x] Repositorio Git local inicializado (rama `main`). Primer commit preparado en el índice; falta la identidad de Git para crearlo.
- [x] Expo TypeScript creado y ejecutado en emulador Android mediante Expo Go.
- [ ] Compilación nativa Android (APK o `expo run:android`): no probada, no hay JDK actual.
- [ ] Prueba en dispositivo físico o en iOS: no realizada.
- [x] Pruebas automáticas de scaffold ejecutadas.
- [x] Investigación de APIs y licencias con fuentes citadas, con páginas bloqueadas señaladas en `CAT_01_FUENTES.md`.
- [ ] Muestra de 100 referencias verificada: 83 verificadas, 13 parciales, 4 pendientes.
- [x] CAT-01 evaluado con resultados reales y revisión de cierre, sin alcanzar los objetivos.

## Estado de gates

- **BOOTSTRAP: SUPERADO.** App ejecutada en emulador Android, cinco pestañas probadas y comprobaciones en verde. Salvedad: Expo Go, sin compilación nativa.
- **CAT-01: PARCIAL.** Obra 85,5 % (71/83; objetivo 90 %), edición española 68,7 % (57/83; objetivo 75 %), 83 de 100 referencias, y DILVE, Metron y Google Books sin medir. En obras distintas: 57 de 68 (83,8 %).

## Última comprobación

| Área | Comando | Resultado |
|---|---|---|
| `mobile/` | `npm run typecheck` | Sin errores |
| `mobile/` | `npm run lint` | Sin errores |
| `mobile/` | `npm test` | 6 de 6 |
| `mobile/` | `npx expo-doctor` | 20 de 20 |
| `mobile/` | `npx expo export --platform android` | Bundle generado |
| `mobile/` | `npm run android` en emulador Pixel_7, Android 16 (repetido en el cierre) | Las 5 pestañas y el selector de Biblioteca funcionan |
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
- Icono, pantalla de inicio y nombre de la app son provisionales.
