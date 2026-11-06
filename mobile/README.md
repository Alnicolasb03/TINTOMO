# COMIC_APP — app móvil

React Native + Expo + TypeScript estricto + Expo Router. Todo el contenido de la interfaz es de demostración.

## Comandos

```bash
npm install
npm start
npm run android
npm run typecheck
npm run lint
npm test
```

`npm run android` necesita un emulador en marcha y `ANDROID_HOME` definido. Abre la app en Expo Go.

## Estructura

```text
src/
  app/          Rutas de Expo Router: una por pestaña, más el layout
  components/   Componentes reutilizables
  data/         Datos ficticios de demostración
  domain/       Tipos de la demo; el modelo completo está en docs/CAT_01_MODELO_DATOS.md
  i18n/         Textos de interfaz
  theme/        Colores, espaciado y tipografía
  __tests__/    Pruebas de interfaz y navegación
```

## Reglas

- Los textos visibles van en `src/i18n/es.ts`.
- Los colores y tamaños salen de `src/theme/tokens.ts`.
- No usar portadas reales: `GeneratedCover` sustituye a cualquier cubierta sin base de uso documentada.
- El icono y la pantalla de inicio siguen siendo los de la plantilla, y el nombre es provisional.
