# DEMO-01 · Etapa H · El APK, en el sexto intento

Decisión del 7 de diciembre de 2026: intentar la compilación en este equipo, sin pagar nada y
sin crear cuentas. Cinco intentos fallaron contra el límite de 260 caracteres por ruta de
Windows; el sexto compiló. Esto es el recorrido entero, con los números, porque el camino
explica más que el resultado.

## Qué se intentó


| # | Intento | Resultado |
| --- | --- | --- |
| 1 | `expo prebuild --platform android` + `gradlew assembleRelease` con el JDK 25 de Android Studio | `ninja: error: mkdir(...): No such file or directory` en `react-native-reanimated`, a los 8 min 31 s |
| 2 | Lo mismo desde una unidad virtual corta (`subst X: …\mobile`) | Falla antes: el autoenlazado de Expo busca `package.json` hacia arriba y su bucle no comprueba la raíz de la unidad |
| 3 | Unidad virtual un nivel más arriba (`subst X: …\COMIC_APP_NUEVO`) | Mismo error que el 1: Node y CMake resuelven la unidad virtual a la ruta real, así que la ruta no se acorta |
| 4 | `-DCMAKE_OBJECT_PATH_MAX=200` | El valor llega a `CMakeCache.txt`, pero el generador Ninja de CMake 3.22.1 no lo usa: es cosa de los generadores Makefile |
| 5 | Reubicar la carpeta de compilación nativa a `mobile/.cxx/<clave>` en vez de `mobile/node_modules/<librería>/android/.cxx` | `reanimated` compila. Falla `react-native-gesture-handler`: `Filename longer than 260 characters` |
| 6 | `ninja` 1.13.2 + proyecto en `C:\t` + carpeta de compilación en `C:\c\<clave>`, aplicado también al módulo de la app | **BUILD SUCCESSFUL** en 3 min 19 s |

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

## Corrección del 7 de diciembre: la ruta corta sola tampoco servía

Lo primero que escribí aquí fue que copiar el proyecto a `C:\t\` bastaría. **Era falso.** Hice
esa cuenta contra la ruta de `reanimated` (254 caracteres, que sí cabía) y no la rehíce contra
la de `gesture-handler`, que descubrí después y mide mucho más:

| Raíz del proyecto | Peor ruta de objeto, absoluta |
| --- | --- |
| `C:\Proyectos\COMIC_APP_NUEVO\mobile` | 363 |
| `C:\t\mobile` | 315 |
| `C:\t` | 301 |

Mover el proyecto, por sí solo, no baja de 260 ni poniéndolo en la raíz del disco.

## Lo que sí funcionó: tres cosas a la vez

El sexto intento compiló. Hicieron falta las tres, y ninguna basta sola:

**1. Un `ninja` que entienda rutas largas.** El del SDK es el 1.10.2 y su ejecutable no declara
`longPathAware`, así que el límite de 260 le aplica aunque el registro de Windows diga lo
contrario. El 1.13.2 sí lo declara. Se pasa a CMake con
`-DCMAKE_MAKE_PROGRAM=<ruta del ninja nuevo>` y el complemento de Android lo hereda: lo invoca
él en vez del suyo.

**2. El proyecto en `C:\t`.** No por la ruta absoluta, sino porque **ninja comprueba la ruta
relativa** al directorio de compilación y la rechaza en seco a partir de 260 caracteres, haya
o no compatibilidad con rutas largas. Esa relativa incluye la ruta del proyecto reflejada:

| Raíz | Ruta relativa que mira ninja |
| --- | --- |
| `C:\Proyectos\COMIC_APP_NUEVO\mobile` | 284 |
| `C:\t\mobile` | 260 |
| `C:\t` | **253** |

**3. La carpeta de compilación nativa en `C:\c\<clave>`.** Por defecto cuelga de cada librería,
dentro de `node_modules`, y eso dispara la ruta absoluta. Reubicada, el objeto más largo queda
en 294 caracteres, que el `ninja` nuevo sí escribe.

El ajuste va en el `build.gradle` raíz del proyecto generado, aplicado **tanto a
`com.android.library` como a `com.android.application`**: el primer intento solo cubría las
librerías y falló en el módulo de la app, que también compila código nativo.

## El APK

| | |
| --- | --- |
| Archivo | `tintomo-demo.apk`, 55 MB |
| Arquitecturas | `arm64-v8a` y `x86_64` (móvil y emulador) |
| Firma | **La clave de depuración** que genera Expo. Vale para instalar a mano; no vale para Play Store |
| Versión | 1.0.0 |

Comprobado: instalado en el emulador con `adb install -r` y abierto sin Expo Go y sin servidor
de desarrollo. Arranca, lee el catálogo de `tintomo-dev` —las 34 obras con sus portadas— y
pide entrar para la parte de cuenta. Captura 34.

El APK **no está en el repositorio**: `.gitignore` excluye `*.apk`. Publicarlo es otra decisión.

## Cómo repetirlo

```
robocopy C:\Proyectos\COMIC_APP_NUEVO\mobile C:\t /E /XD <...>\android <...>\.cxx <...>\.expo /MT:16
cd C:\t && npx expo prebuild --platform android --no-install
# añadir el ajuste de ninja y de carpeta de compilacion a C:\t\android\build.gradle
cd C:\t\android && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a,x86_64
```

Con `JAVA_HOME` apuntando al JDK de Android Studio (OpenJDK 25) y el `ninja` 1.13.2 descargado
de las publicaciones oficiales de `ninja-build`. Cuidado con `/XD android` a secas: excluye
también los `android` de dentro de `node_modules` y el `prebuild` se queda sin un módulo.

## Lo que quedó limpio

En el repositorio no quedó rastro de los intentos fallidos:

- `mobile/package.json` revertido (el `prebuild` cambia `android`/`ios` a `expo run:*`).
- `mobile/android/` y las carpetas `.cxx` de `node_modules` eliminadas.
- La unidad virtual `X:` deshecha.
- El APK está fuera del control de versiones: `.gitignore` excluye `*.apk`.

Fuera de la carpeta de trabajo sí quedan dos cosas, que son el taller donde se compiló:
`C:\t` (copia del proyecto) y `C:\c` (carpetas de compilación nativa). Se pueden borrar sin
perder nada; rehacerlas cuesta el tiempo de una copia y una compilación.
