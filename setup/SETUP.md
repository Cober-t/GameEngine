# setup/ — utilidades de desarrollo

Chuleta para volver al proyecto después de meses. Qué hace cada archivo de esta carpeta y cómo poner el entorno en marcha.

> Esta carpeta se limpiará en la tarea **2.6** (y el build cambiará con px en la **2.2**). Cuando eso pase, actualiza este archivo.

---

## Poner el proyecto en marcha en un PC nuevo
1. Instala **Visual Studio 2022** (carga de trabajo «Desarrollo para el escritorio con C++»), **CMake** (3.20 o más; px pedirá 3.28 o más), **git** y **Python 3** (solo para el Launcher).
2. Clona el repo con sus submódulos:
   `git clone --recursive <url>`. Si ya lo tenías clonado: `git submodule update --init --recursive`.
3. Revisa las rutas fijadas a mano (ver más abajo).
4. Configura y compila: `cmake -S . -B build` y después `cmake --build build --target Editor Game --config Debug`.
   La primera vez tarda bastante, porque compila SDL3, SDL_shadercross y SPIRV-Cross.
5. Lanza: `setup\BuildAndLaunch.bat Editor`.

## Archivos
| Archivo | Para qué sirve | Estado |
|---|---|---|
| `BuildAndLaunch.bat` | `BuildAndLaunch.bat Editor` configura CMake, compila **Editor** (Debug) y lo lanza desde `Editor/`. `BuildAndLaunch.bat Game "<ruta proyecto>"` compila **Game** y lo lanza con `--project`. Si falla la configuración o el build, se para. | **Útil.** Ojo: `ROOT` está fijado a `C:\Users\JorgePC\Documents\GameEngine`. |
| `CleanBuildDirectories.bat` | Borra `../build` para forzar una configuración limpia. Úsalo si CMake se queda en un estado raro o al cambiar de generador. | Útil. Solo funciona si lo lanzas desde `setup/` (la ruta es relativa). |
| `LaunchEditor_devConvenience.bat` | Abre el **Launcher** (`Launcher/ejecuteLauncher.bat` → `pythonw launcher.py`). | Útil si usas el Launcher. |
| `Setup.py` + `SetupPython.py` | Comprobaban que Python y sus paquetes estuvieran instalados y generaban el proyecto con **premake**. Casi todo está comentado. | **Obsoleto** (de la época de premake). Se quitará en la 2.6. |
| `Engine.log`, `imgui.ini` | Restos de ejecuciones lanzadas con `setup/` como directorio de trabajo. | Basura, no son configuración. |

## Otros scripts del flujo de desarrollo (fuera de `setup/`)
- `Game/ScriptModule/build.bat`: genera con premake y compila `ScriptModule.dll` (los scripts nativos del juego), y la copia junto a los ejecutables. **Está roto en este PC**: `premake5.lua` apunta a `C:/Users/jorge/OneDrive/...`. Se arreglará en la 2.7.
- `Launcher/ejecuteLauncher.bat`: abre el Launcher, que crea proyectos de juego nuevos a partir de plantillas y los lanza. Necesita `pip install PySide6`. Su galería (`Launcher/projectGallery.json`) también usa rutas absolutas.

## Rutas fijadas a mano (revisar al cambiar de PC)
- `setup/BuildAndLaunch.bat` → `ROOT`.
- `Game/ScriptModule/premake5.lua` → `includedirs`.
- `Launcher/projectGallery.json` → `projectPath`.
- CMake guarda la raíz en tiempo de compilación (`CB_PROJECT_ROOT`, `SOLUTION_DIR`), así que si mueves la carpeta, hay que recompilar.

## Problemas típicos
- **«CMake configuration failed»** después de mover el proyecto: borra `build/` (`CleanBuildDirectories.bat`) y vuelve a configurar.
- **Faltan cabeceras de alguna librería**: casi siempre son submódulos sin inicializar → `git submodule update --init --recursive`.
- **El editor arranca sin escena o sin shaders**: el directorio de trabajo no tiene `assets/`. Lánzalo con `BuildAndLaunch.bat`, que hace `pushd Editor`, o pásale `--project`.
