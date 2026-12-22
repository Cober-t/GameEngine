# Roadmap

Una tarea por sesión. Estados: `[ ]` pendiente, `[~]` en curso, `[x]` hecha.
Si aparece trabajo nuevo, se añade aquí como tarea, no se hace «de paso».
En cada tarea se indica **quién escribe**: *Claude* (mecánico, el usuario revisa), *Usuario* (Claude enseña y corrige) o *Mixto*.

---

## Fase 0 — Preparar el proyecto para trabajar con Claude
- [x] **0.1** `CLAUDE.md`, `docs/` (roadmap, progreso, decisiones), `Engine/Engine.md`, `Editor/Editor.md`, `setup/SETUP.md` y libros en `.gitignore`. *Claude.*

## Fase 1 — Revisión de errores del código
El objetivo es encontrar fallos reales (bugs, fugas de memoria, comportamiento indefinido y código muerto peligroso) **antes** de reorganizar y migrar. El Launcher queda fuera.
- [ ] **1.1** Informe de revisión: Core, Events, Input, Window, Log, Profiler, Utils/DataFile. Se entrega una lista ordenada por gravedad, con archivo:línea, qué falla y por qué. *Claude informa, el usuario decide qué se arregla.*
- [ ] **1.2** Informe de revisión: Render (GraphicsDevice, Buffer, Texture, TextureArray, Shader, Framebuffer, Primitives, Camera). *Ídem.*
- [ ] **1.3** Informe de revisión: Scene, ECS, Components, SceneSerializer, Systems, Physics2D, NativeScripting, Audio. *Ídem.*
- [ ] **1.4** Informe de revisión: Editor (EditorLayer y paneles) y Game. *Ídem.*
- [ ] **1.5+** Corrección de los fallos aceptados, por lotes pequeños (una sesión por lote). *Usuario o Mixto, según el fallo.*

Hallazgos ya vistos al documentar (sin confirmar; se revisan en la 1.x correspondiente):
- `Core/Settings.h` no se incluye en ningún sitio (es código muerto) y comparte el include guard `SETTING_H` con `Core/EngineSettings.h`.
- `Engine/src/Core/main.cpp` (Debug) crea una fuga de memoria a propósito (`new int(42)`) y duplica `EntryPoint.h` (Release).
- `Core/EngineSettings.h` define `static PhysicsSettings physicsSettings;` en una cabecera, así que cada unidad de traducción tiene su propia copia.
- `RenderSettings::GetIndices()` devuelve un `new[]` que tiene que liberar quien lo llama.
- La raíz `CMakeLists.txt` apunta a `libraries/msdf/...` y `libraries/sol/include`, que no existen (las carpetas reales son `msdfgen` y `sol2`).
- `Editor/CMakeLists.txt` y `Game/CMakeLists.txt` todavía enlazan `opengl32`.
- En el editor, *Build Game* llama a `setup/Compile.bat`, que ya no existe, y *Play Game* busca el exe en la ruta de premake (`build/Debug-windows-x86_64`).
- `EditorApp::~EditorApp` llama a `_CrtDumpMemoryLeaks()` antes de destruir `EngineApp`, así que puede dar falsos positivos.
- `Physics/Debug2DPhysics` está comentado entero porque usaba la API `b2Draw` de Box2D v2 y la librería ya es v3.

## Fase 2 — Build con px y orden del repositorio
Herramienta: **px** (https://github.com/byBretema/px), con el instalador en `~/Downloads/install.ps1` (v0.9.1). Necesita CMake 3.28+, git y uv.
- [ ] **2.1** Estudiar px: instalarlo, hacer `px init` de prueba **fuera del repo** y comparar su estructura de CMake (presets, dependencias, flags) con la nuestra. Se entrega una propuesta de cómo encajar el motor (Engine lib, Editor exe, Game exe, ScriptModule dll). *Claude propone, el usuario decide.*
- [ ] **2.2** Migrar los CMake (raíz, Engine, Editor, Game) a lo que se decida en la 2.1. Quitar las rutas de include duplicadas en cada `CMakeLists` (que las propague `target_link_libraries`) y quitar `opengl32`. *Mixto.*
- [ ] **2.3** Una sola carpeta de build. Borrar `out/`, `Editor/build`, `Editor/out`, `Editor/.vs`, `.vs` y los `editor_std*.txt` de la raíz, y ajustar `.gitignore`. *Claude.*
- [ ] **2.4** Dependencias: decidir submódulos o el gestor que use px, y qué hacer con las copiadas (ImGuizmo, lua, stb_*, premake). Fijar las versiones para que un `pull` no rompa nada. *Mixto.*
- [ ] **2.5** Assets: una sola ubicación. Separar los **assets del motor/editor** (shaders, iconos, fuentes por defecto) de los **assets del proyecto de juego** y hacer que `PathService` lea de las dos. Eliminar `assets/` + `Editor/assets/` + `Game/assets/` duplicados. *Mixto.*
- [ ] **2.6** Limpiar `setup/`: `Setup.py`/`SetupPython.py` son de la época de premake; quitar `ROOT` fijo en `BuildAndLaunch.bat`, `Engine.log` e `imgui.ini` sueltos, y actualizar `SETUP.md`. *Claude.*
- [ ] **2.7** Pasar `Game/ScriptModule` de premake (con rutas de otro PC) a un target CMake `ScriptModule` (DLL). Actualizar las plantillas del Launcher que generan premake. *Mixto.*
- [ ] **2.8** Infraestructura de tests: un framework ligero (doctest o Catch2) + `ctest`, con primeros tests de lo que es puro (UUID, DataFile, Timestep, LayerStack, Events). A partir de aquí, la verificación incluye `ctest`. *Mixto.*
- [ ] **2.9** Sacar de git lo generado: `Editor/Engine.log`, `Editor/imgui.ini`, `Game/imgui.ini`, `Editor/build/.../ScriptModule.dll` y `libraries/premake/premake5.exe` (si deja de hacer falta). *Claude.*

## Fase 3 — Migración OpenGL → SDL3 GPU (hasta paridad con `main`)
La paridad es con la rama `main` (backend `Platforms/OpenGL`). Para cada capacidad: Claude explica el modelo de SDL GPU que interviene (command buffer, render pass, pipeline, transfer buffer, sampler…), el usuario implementa o revisa, y se comprueba lado a lado con `main`.
- [ ] **3.0** Inventario exacto de lo que hace `main`: qué dibuja, con qué shader y qué estado (blending, depth, line width, MSAA, picking). Rellenar la tabla de abajo. *Claude.*
- [ ] **3.1** Repaso guiado de lo ya migrado: `GraphicsDevice`, `Shader` (caché de pipelines), `Buffer` (shadow + transfer buffers), `Texture`/`TextureArray`, `Framebuffer`. El objetivo es que el usuario lo entienda todo. *Lección.*
- [ ] **3.2+** Una tarea por cada capacidad pendiente de la tabla. *Usuario/Mixto.*

| Capacidad (en `main`) | Estado en SDL3 GPU |
|---|---|
| Quads con color, batching | por verificar |
| Quads con textura / sprites / subtexturas | por verificar (`TextureArray` en vez de 32 slots) |
| Líneas (+ grosor) | por verificar (SDL GPU no tiene line width: hacen falta quads) |
| Círculos (SDF en el fragment shader) | por verificar |
| Texto MSDF (`Text`, `Font`) | **pendiente**: `Text::Init` y `Font.cpp` están comentados y msdf-atlas-gen no está en `libraries/` |
| Grid infinita del editor | **pendiente**: comentada en `EditorLayer::OnUpdate` («problem with the framebuffer and camera depth») |
| Framebuffer offscreen + viewport en ImGui | hecho (commit 49367f3), por validar |
| Picking de entidades (attachment `RED_INTEGER`, `ReadPixel`) | por verificar |
| Partículas | por verificar |
| Debug draw de físicas 2D | **pendiente** (hay que reescribirlo para Box2D v3) |
| Cubo / 3D básico | **pendiente**: `Cube::Init` comentado en `Render2D::Start` |
| ImGui sobre SDL GPU | hecho |

## Fase 4 — Gráficos en formato ejercicio (con libros)
Cada tarea es un ejercicio: lectura → objetivo → pistas → el usuario implementa → corrección. El orden es orientativo y se ajusta con el usuario.
- [ ] **4.1** Renderer 3D básico: mallas indexadas, depth buffer, cámara perspectiva, uniform buffers por frame/objeto. *RTR4 cap. 2–4.*
- [ ] **4.2** Carga de modelos (glTF) y materiales. *RTR4 cap. 16.*
- [ ] **4.3** Texturizado: mipmaps, filtrado, sRGB. *RTR4 cap. 6.*
- [ ] **4.4** Iluminación clásica (Lambert, Blinn-Phong) y luces direccional/puntual/foco. *RTR4 cap. 5.*
- [ ] **4.5** HDR, tonemapping y gamma; post-proceso. *RTR4 cap. 8 y 12.*
- [ ] **4.6** Sombras (shadow mapping, PCF, cascadas). *RTR4 cap. 7.*
- [ ] **4.7** PBR: microfacetas, Cook-Torrance, metallic-roughness. *RTR4 cap. 9; PBR 3ª ed. cap. 8.*
- [ ] **4.8** Iluminación basada en imagen (IBL). *RTR4 cap. 10.*
- [ ] **4.9** Path tracer de referencia en CPU para comparar con el raster. *PBR 3ª ed. cap. 1, 2, 13–14; Ray Tracing Gems.*
- [ ] **4.10+** Lo que vaya pidiendo cada juego objetivo (Doom: BSP/portales; Portal: render recursivo por portales; Balatro: shaders 2D y post-proceso).

## Fase 5 — Motor para juegos
Viene del README original. Se detallará cuando se llegue.
- [ ] Scripting con Lua (sol2 ya está, `ScriptSystem` comentado).
- [ ] Audio (miniaudio, `AudioSystem` desactivado en `Scene`).
- [ ] Gamepads en el editor, event buffer, MovementSystem.
- [ ] Física 3D, tilemap editor, animaciones y máquina de estados, UI de juego.
- [ ] Exportar el juego desde el editor; Linux.
