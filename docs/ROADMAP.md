# Roadmap

Una tarea por sesión. Estados: `[ ]` pendiente, `[~]` en curso, `[x]` hecha.
Si aparece trabajo nuevo, se añade aquí como tarea, no se hace «de paso».
En cada tarea se indica **quién escribe**: *Claude* (mecánico, el usuario revisa), *Usuario* (Claude enseña y corrige) o *Mixto*.

---

## Fase 0 — Preparar el proyecto para trabajar con Claude
- [x] **0.1** `CLAUDE.md`, `docs/` (roadmap, progreso, decisiones), `Engine/Engine.md`, `Editor/Editor.md`, `setup/SETUP.md` y libros en `.gitignore`. *Claude.*

## Fase 1 — Revisión de errores del código
El objetivo es encontrar fallos reales (bugs, fugas de memoria, comportamiento indefinido y código muerto peligroso) **antes** de reorganizar y migrar. El Launcher queda fuera.
- [x] **1.1** Informe de revisión: Core, Events, Input, Window, Log, Profiler, Utils/DataFile. Se entrega una lista ordenada por gravedad, con archivo:línea, qué falla y por qué. *Claude informa, el usuario decide qué se arregla.* Informe: `docs/ejercicios/fase-1/1.1-informe.html`.
- [ ] **1.2** Informe de revisión: Render (GraphicsDevice, Buffer, Texture, TextureArray, Shader, Framebuffer, Primitives, Camera). *Ídem.*
- [ ] **1.3** Informe de revisión: Scene, ECS, Components, SceneSerializer, Systems, Physics2D, NativeScripting, Audio. *Ídem.*
- [ ] **1.4** Informe de revisión: Editor (EditorLayer y paneles) y Game. *Ídem.*
- [~] **1.5+** Corrección de los fallos aceptados, por lotes pequeños (una sesión por lote). *Usuario o Mixto, según el fallo.*
  - [~] **1.5-A** Bucle y entrada, un ejercicio por fallo: **A1** (G1, en curso), **A2** (G6), **A3** (M3), **A4** (M4), **A5** (M1). *Usuario.*
  - [ ] **1.5-B** DataFile y escenas: G3, G4, M10, L2, L3, L4. *Usuario.*
  - [ ] **1.5-C** Vida de los objetos y errores: G5, M5, M6, M7, L1. *Usuario.*
  - [ ] **1.5-D** Matemáticas: G2, M8. *Usuario.*
  - [ ] **1.5-E** Arreglos mecánicos: M2, M9, L5, L6, L8, L9, L10, L11 y limpieza. *Claude, el usuario revisa.*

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
- [ ] **2.8** Infraestructura de tests: un framework ligero (doctest o Catch2), un target `EngineTests` y `ctest`, con un primer test que compruebe que todo funciona. A partir de aquí, la verificación incluye `ctest`. *Mixto.*
- [ ] **2.9** Sacar de git lo generado: `Editor/Engine.log`, `Editor/imgui.ini`, `Game/imgui.ini`, `Editor/build/.../ScriptModule.dll` y `libraries/premake/premake5.exe` (si deja de hacer falta). *Claude.*
- [ ] **2.10** Tests unitarios diseñados para este motor. Cada uno protege un comportamiento real; los fallos del informe 1.1 ya corregidos se convierten en tests de regresión. *Claude los escribe, el usuario los revisa.*

  | Módulo | Qué comprueban | Fallo que evitan |
  |---|---|---|
  | `Input` | Con eventos de SDL simulados: `Pressed` y `Released` duran un frame y `Held` se mantiene | G1 |
  | `Timestep` | Primer frame, tope tras un parón (con un reloj simulado) | G6 |
  | `DataFile` | Lo guardado se lee igual: textos vacíos, comillas, saltos de línea, decimales pequeños; archivos mal formados | G4, M10, L2, L3, L4 |
  | `UUID` y escenas | El identificador es el mismo tras guardar y cargar | G3 |
  | `Random` | Los valores no salen del rango, también con negativos | G2 |
  | `DecomposeTransform` | Descomponer y recomponer da la misma matriz; escala cero o negativa | M8 |
  | `LayerStack` y eventos | Orden de capas, quitar una que no está, eventos ya capturados | L1, M3 |
  | `Project` | Un `project.json` roto o incompleto da error sin cerrar el programa | M7 |

  Lo que necesita GPU o ventana no va aquí: se cubre con las capturas y el benchmark (Fases 3A y 3B) y con el MCP (Fase 6).
- [ ] **2.11** Lección sobre los tests, en una página del índice. Explica cómo se han hecho y, para cada grupo: qué hace, qué problema cubre y cómo lo detecta. Incluye una demostración: se reintroduce un fallo a propósito, el test falla, y se deshace. *Claude explica; el usuario escribe un test propio para practicar.*

A partir de la 2.10, cada fallo corregido y cada módulo nuevo que se pueda probar sin GPU añade su test en la misma tarea.

## Fase 3A — Medir antes de la migración
Sirve de punto de partida para saber qué mejora y qué empeora. La migración ya está empezada, así que el «antes» de rendimiento se mide en la rama `main` (OpenGL). La memoria se limpia en la rama de trabajo, que es el código que se queda.
Requisitos: VSync desactivable (M2) y sin la fuga a propósito de `main.cpp` (1.5-E).
- [ ] **3A.1** Comprobar que `main` compila y arranca en este equipo (usa premake) y preparar una copia aparte con `git worktree`. Si cuesta demasiado, se decide si se renuncia a comparar con OpenGL. *Claude.*
- [ ] **3A.2** Diseñar el benchmark:
  - Escenas fijas y repetibles: muchos quads de color, muchos sprites con textura, líneas y círculos, y una escena normal.
  - Mismas condiciones: Release, sin VSync ni capas de validación, misma resolución, calentamiento y varias pasadas.
  - Qué se anota: mediana y percentil 99 del tiempo de frame en CPU, draw calls, memoria y tiempo de carga.
  - Tiempo de GPU con una herramienta externa, porque SDL GPU no ofrece consultas de tiempo.

  *Usuario: elegir qué medir y por qué es parte del aprendizaje.*
- [ ] **3A.3** Medir en `main` y guardar los resultados con el equipo, el driver y el commit. *Mixto.*
- [ ] **3A.4** Fugas de memoria: dejar a cero el informe de la CRT al cerrar Editor y Game, y sin avisos de recursos de GPU vivos en las capas de validación. Después, repetir cargar escena, Play y Stop muchas veces y comprobar que la memoria no crece. AddressSanitizer encuentra accesos inválidos, pero en Windows no detecta fugas. *Usuario.*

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

## Fase 3B — Medir después de la migración
Se hace al alcanzar la paridad con `main` y antes de añadir gráficos nuevos.
- [ ] **3B.1** Repetir el benchmark de la 3A.2 con SDL3 GPU, en las mismas condiciones, y compararlo con OpenGL. Informe con las diferencias y su causa probable. *Mixto.*
- [ ] **3B.2** Optimizar solo lo que el informe señale, midiendo antes y después de cada cambio. *Usuario.*
- [ ] **3B.3** Repetir las pruebas de fugas de la 3A.4, con atención a texturas, buffers, pipelines y framebuffers. *Usuario.*
- [ ] **3B.4** Dejar el benchmark como prueba repetible, para detectar si la Fase 4 empeora el rendimiento. *Mixto.*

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

## Fase 6 — Módulo MCP: el motor manejable por Claude (y por el desarrollador del juego)
Es una parte pequeña del motor que expone un **servidor MCP** (Model Context Protocol, JSON-RPC 2.0) para que Claude pueda **inspeccionar, manejar y analizar** el motor y los juegos mientras se ejecutan. Hay dos usos:
- **Desarrollo del motor:** pruebas intensivas para encontrar errores y validar casos de uso. Por ejemplo, comparar capturas con la rama `main` durante la migración.
- **Desarrollo de juegos:** pruebas de juego intensivas. Se observan partes del juego durante X tiempo y se sacan análisis y conclusiones (rendimiento, balance, bloqueos, estados imposibles…).

La API también la usa quien desarrolla el juego (el propio usuario), que podrá registrar desde el código del juego sus propias herramientas y métricas.
El orden respecto a las Fases 3–5 está por decidir. Lo lógico es hacerla después de la 2.8 (tests), porque ayudaría a verificar la migración.
- [ ] **6.1** Diseño, con un documento de propuesta + ADR:
  - Transporte: stdio o HTTP local.
  - Si se usa una librería C++ o JSON-RPC propio sobre nlohmann/json.
  - Hilo del servidor y sincronización con el bucle del motor: las peticiones se encolan y se ejecutan en el hilo principal entre frames.
  - Seguridad: solo en local, desactivable, quitado en `Dist`.
  - Qué herramientas, recursos y prompts se exponen.

  *Claude propone, el usuario decide.*
- [ ] **6.2** Núcleo: el servidor MCP dentro del motor (`Engine/include/MCP`), con el handshake `initialize`, `tools/list` y `tools/call`, más un registro de herramientas. *Usuario/Mixto.*
- [ ] **6.3** Herramientas del motor:
  - Estado de la app y del modo de escena.
  - Listar entidades y leer o escribir componentes.
  - Cargar o recargar una escena.
  - Play, pausa y avanzar N frames.
  - Inyectar entrada (teclas, ratón, mando).
  - **Captura del framebuffer** a PNG.
  - Estadísticas de render y del profiler.
  - Leer el log.

  *Mixto.*
- [ ] **6.4** Sesiones de observación: grabar métricas o eventos durante X segundos o frames (posiciones, colisiones, FPS, frame time, variables del juego) y devolver un resumen y los datos para analizarlos. *Mixto.*
- [ ] **6.5** API para el juego: algo como `MCP::RegisterTool(...)` y `MCP::Watch("score", ...)` desde los scripts y el código del juego, para exponer herramientas y métricas propias. Documentado en `Engine.md` y en la plantilla `Game/`. *Usuario.*
- [ ] **6.6** Integración con Claude Code: `.mcp.json` del proyecto, una guía de uso (cómo pedirle a Claude una sesión de testeo) y un primer caso real de testeo intensivo sobre el Pong de `Game/`, con su informe. *Mixto.*

## Transversal — Juegos de práctica
La lista está en `docs/JUEGOS.md`. Son juegos propios (inspirados en un género, no copias) que se van proponiendo a medida que el motor tiene lo que necesitan. Sirven para aprender desarrollo de videojuegos (con CS50 Game Development como teoría) y para probar el motor. Cada juego, cuando se elija, se convierte en una o varias tareas aquí.

## Fase 7 — Planificar el futuro del motor (última tarea)
- [ ] **7.1** Con todo lo anterior hecho: revisar el estado del motor y planificar la siguiente etapa con el usuario. Incluye las capacidades gráficas nuevas (más capítulos de RTR4/PBR, Ray Tracing Gems, papers, ray tracing por hardware si SDL GPU lo permite o hace falta otra API), las capacidades de motor y los juegos objetivo (Doom, Portal, Pokémon, Balatro). Se entrega un roadmap nuevo. *Claude propone, el usuario decide.*
