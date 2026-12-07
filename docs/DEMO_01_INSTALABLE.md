# DEMO-01 · Etapa H · El APK que no se pudo compilar aquí

Decisión del 7 de diciembre de 2026: intentar la compilación en este equipo, sin pagar nada y
sin crear cuentas; si falla, decirlo y seguir sin APK. Falló. Esto es el porqué, con los
números, para que nadie repita los cuatro intentos.

## Qué se intentó

| # | Intento | Resultado |
| --- | --- | --- |
| 1 | `expo prebuild --platform android` + `gradlew assembleRelease` con el JDK 25 de Android Studio | `ninja: error: mkdir(...): No such file or directory` en `react-native-reanimated`, a los 8 min 31 s |
| 2 | Lo mismo desde una unidad virtual corta (`subst X: …\mobile`) | Falla antes: el autoenlazado de Expo busca `package.json` hacia arriba y su bucle no comprueba la raíz de la unidad |
| 3 | Unidad virtual un nivel más arriba (`subst X: …\COMIC_APP_NUEVO`) | Mismo error que el 1: Node y CMake resuelven la unidad virtual a la ruta real, así que la ruta no se acorta |
| 4 | `-DCMAKE_OBJECT_PATH_MAX=200` | El valor llega a `CMakeCache.txt`, pero el generador Ninja de CMake 3.22.1 no lo usa: es cosa de los generadores Makefile |
| 5 | Reubicar la carpeta de compilación nativa a `mobile/.cxx/<clave>` en vez de `mobile/node_modules/<librería>/android/.cxx` | `reanimated` compila. Falla `react-native-gesture-handler`: `Filename longer than 260 characters` |

## El motivo real

El límite de 260 caracteres por ruta de Windows. No lo salva el registro: `LongPathsEnabled`
ya está en `1` en este equipo, pero el `ninja.exe` que trae `cmake 3.22.1` del SDK de Android
no declara compatibilidad con rutas largas, así que para él el límite sigue vigente.

Y ninja refleja **la ruta absoluta de cada fuente** dentro de la carpeta de compilación. La
peor ruta de objeto de este proyecto mide **366 caracteres**:

```
C:\Proyectos\COMIC_APP_NUEVO\mobile\.cxx\<clave>\RelWithDebInfo\<hash>\arm64-v8a\
  rngesturehandler_codegen_autolinked_build\CMakeFiles\
  react_codegen_rngesturehandler_codegen.dir\
  C_\Proyectos\COMIC_APP_NUEVO\mobile\node_modules\react-native-gesture-handler\
  shared\shadowNodes\react\renderer\components\rngesturehandler_codegen\
  RNGestureHandlerDetectorShadowNode.cpp.o
```

Solo la parte reflejada pasa de 200 caracteres. Acortando **todo** lo que está en mi mano —la
carpeta de compilación a dos letras— quedarían unos 305. Sobran más de cien caracteres que no
dependen de la configuración, sino de dónde vive el proyecto y de cómo se llaman los archivos
de dos dependencias.

## Las dos salidas que sí hay

1. **Compilar el proyecto desde una ruta corta.** Copiar el repositorio a algo como `C:\t\`
   y repetir `expo prebuild` + `gradlew assembleRelease` desde ahí. Eso recorta los 28
   caracteres de `C:\Proyectos\COMIC_APP_NUEVO` y, con la carpeta de compilación reubicada,
   cae por debajo del límite. No se hizo porque está fuera de la carpeta de trabajo y eso
   requiere autorización.
2. **Compilar en la nube con EAS.** `eas build --platform android --profile preview`. Requiere
   cuenta de Expo, que no está autorizada.

Mientras no se tome ninguna de las dos, la demostración se enseña con **Expo Go** sobre el
emulador o sobre un móvil en la misma red: `npm start` en `mobile/` y escanear el código.

## Lo que quedó limpio

Los intentos no dejaron nada en el repositorio:

- `mobile/package.json` revertido (el `prebuild` cambia `android`/`ios` a `expo run:*`).
- `mobile/android/` eliminado; estaba en `.gitignore` de todos modos.
- Las carpetas `.cxx` de `node_modules` eliminadas.
- La unidad virtual `X:` deshecha.
