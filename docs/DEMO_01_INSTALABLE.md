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

## Corrección del 7 de diciembre: la ruta corta tampoco sirve

Lo primero que escribí aquí fue que copiar el proyecto a `C:\t\` bastaría. **Es falso.** Hice
esa cuenta contra la ruta de `reanimated` (254 caracteres, que sí cabía) y no la rehíce contra
la de `gesture-handler`, que descubrí después y mide mucho más. Medida ahora, con la carpeta de
compilación ya reubicada y el proyecto colgando de la raíz más corta posible:

| Raíz del proyecto | Peor ruta de objeto |
| --- | --- |
| `C:\Proyectos\COMIC_APP_NUEVO\mobile` | 363 |
| `C:\t\mobile` | 315 |
| `C:\t` | **301** |

El límite es 260. De esos 301, **253 no dependen de dónde viva el proyecto**: 96 los pone el
nombre que la generación de código de React Native le da al objetivo
(`rngesturehandler_codegen_autolinked_build\CMakeFiles\react_codegen_rngesturehandler_codegen.dir`),
32 los pone el complemento de Android (`RelWithDebInfo\<hash>\arm64-v8a`) y 152 la posición del
archivo dentro de `node_modules`. Mover el proyecto no basta ni poniéndolo en la raíz del disco.

## Las salidas que quedan

1. **Un `ninja` que entienda rutas largas.** El del SDK es la versión 1.10.2 y no declara
   compatibilidad con rutas largas, así que el límite de 260 le aplica aunque el registro de
   Windows diga lo contrario. No hay otro `ninja` en este equipo: buscado en todo `Program
   Files` y en `AppData`. Habría que descargar una versión más moderna de CMake o de `ninja` y
   comprobar si la suya sí la declara. **No está comprobado que lo arregle**: es la única vía
   local que queda por probar.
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
