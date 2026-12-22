# Engine — mapa del motor

`Engine` es una **biblioteca estática** (`build/lib/<Config>/Engine.lib`) que enlazan `Editor` y `Game`.
Las cabeceras públicas están en `Engine/include/` y las implementaciones en `Engine/src/`, con la misma estructura de carpetas.
`Engine/include/Engine.h` es la cabecera «paraguas» que incluyen el Editor y el Game. `pch.h` es la cabecera precompilada.

> Mantén este archivo al día: si una tarea cambia la responsabilidad de un módulo, actualízalo en la misma tarea.

---

## Cómo arranca y cómo es un frame

**Arranque.**
1. `main()` está en `EntryPoint.h` en Release y en `src/Core/main.cpp` en Debug (este último añade la detección de fugas de la CRT).
2. `main()` llama a `Log::Init()`.
3. Después llama a `CreateApplication(args)`, que no está en el motor: la implementan el Editor y el Game.
4. `CreateApplication` lee `--project <project.json>` con `Project::Load`, rellena un `AppSpecification` y construye la `EngineApp`.
5. El constructor de `EngineApp`, en este orden:
   - Inicializa `PathService`. Si no hay proyecto, busca `assets/` en el cwd y, si no lo encuentra, en `CB_PROJECT_ROOT/{Editor,Game}/assets` y luego en `CB_PROJECT_ROOT/assets`.
   - Crea el `Timestep` y la `Window` (SDL3).
   - Llama a `RenderGlobals::Init`, que crea el `GraphicsDevice`.
   - Llama a `Render2D::Start`.
6. `app->Start()` crea la `ImGuiLayer` solo en modo editor.
7. `app->Update()` es el bucle principal.

**Un frame** (`EngineApp::Run`):
```
ProcessEvents()   SDL_PollEvent → ImGuiLayer::OnSDLEvent → Input::OnEvent → TranslateSDLEvent → EngineApp::OnEvent
                  (OnEvent recorre ImGuiLayer y luego las capas de arriba abajo hasta que alguna marque Handled)
RunEditor()       solo en el editor: ImGui Begin → layer->OnImGuiRender() de cada capa → ImGui End (solo graba la UI)
RunRender()       RenderGlobals::BeginFrame()         command buffer + swapchain
                  ImGuiPrepareDrawData()               sube los vértices de ImGui (copy pass, fuera del render pass)
                  layer->OnUpdate(ts) de cada capa     la lógica y el render de la escena (el editor lo pinta en un Framebuffer)
                  ImGuiRenderDrawData()                ImGui sobre el swapchain
                  RenderGlobals::EndFrame()            cierra el render pass y hace submit
Window::OnUpdate()
```
Ojo: **la lógica y el render de la escena van juntos en `Layer::OnUpdate`**, todavía no están separados.

**Modos** (`EngineApp::SceneMode`, estático): `EDITOR`, `SIMULATING`, `PLAYING` y `EXIT`. El Editor arranca en `EDITOR` y el Game en `PLAYING`. Helpers: `IsEditor()`, `IsRunning()`, `IsPlayMode()`…

---

## Módulos

### Core — `include/Core`, `src/Core`
La base de la aplicación: ventana, bucle, capas, entrada, log, rutas y utilidades.
| Archivo | Qué hace |
|---|---|
| `Core.h` | Macros (`LOG_*ASSERT`, `BIT`, `BIND_EVENT_FN`, `CB_PROFILE_*`), `Ref`/`Unique`, `CB_API` (vacía, porque el motor ya no es DLL) y `CB_SCRIPT` (export/import para la DLL de scripts). |
| `EngineApp.h/.cpp` | La aplicación: singleton, bucle, `LayerStack`, modos de escena y `AppSpecification`. `ParseProjectArg` lee `--project`. |
| `Window.h/.cpp` | Envuelve `SDL_Window`: tamaño, vsync y pantalla completa. Es estática dentro de `EngineApp` (`EngineApp::GetWindow()`). |
| `Layer.h`, `LayerStack.h/.cpp` | Capas con `OnAttach/OnDetach/OnUpdate/OnEvent/OnImGuiRender`. Las *overlays* van al final. La pila es dueña de las capas (`Unique<Layer>`). |
| `Input.h/.cpp` | Estado de teclado, ratón y mandos a partir de `SDL_Event`. Distingue *Pressed* (este frame), *Held*, *Down* y *Released*. Incluye mandos (botones, ejes, hats, deadzones). |
| `Timestep.h` | Delta time, contador de FPS y UPS, y límite de FPS. |
| `Log.h/.cpp` | spdlog con dos loggers (core y client). Guarda los mensajes para el panel Console del editor. Macros `LOG_CORE_*` / `LOG_*`. |
| `Profiler.h` | `ScopeTimer` (RAII) + `Profiler` con estadísticas por nombre (thread-safe). Al salir lo vuelca todo al log. |
| `PathService.h/.cpp` | Raíz del proyecto y de los assets. `ResolveAsset("shaders/...")` → ruta absoluta. |
| `Project.h/.cpp` | Lee `project.json` (nlohmann/json) y lo convierte en `ProjectConfig`. |
| `UUID.h/.cpp` | ID aleatorio de 64 bits + `std::hash`. |
| `Utils.h/.cpp` | `Utils::DataFile`: formato propio de clave/valor jerárquico que usan las escenas `.lua` (no es Lua de verdad). |
| `EngineSettings.h` | `RenderSettings` (límites del batch y estadísticas), `PhysicsSettings`, `DebugSettings` y colores de debug. |
| `Settings.h` | Copia antigua de `EngineSettings.h`: no la incluye nadie. |
| `PlatformDetection.h`, `MemoryDebug.h` | Detección de plataforma y CRT debug heap. |

### Events — `include/Events`
Sistema de eventos **bloqueante** (se despacha al momento, no hay cola).
- `Event.h`: `Event` (tipo, categoría, `Handled`) y `EventDispatcher::Dispatch<T>(fn)`.
- `ApplicationEvents.h` (ventana), `KeyEvents.h`, `MouseEvents.h`, `CollisionEvents.h`, `KeyCodes.h` (`KeyCode` = scancode de SDL, `MouseButton`).
- `SDLEventTranslator.h`: `TranslateSDLEvent(SDL_Event)` → `Unique<Event>`.

### ImGui — `include/ImGui`, `src/ImGui`
- `ImGuiLayer`: crea el contexto e inicializa el backend `imgui_impl_sdl3` + `imgui_impl_sdlgpu3` (a través de `GraphicsDevice`) y aplica el estilo.
- `ImGuiStyle.h`, `Colors.h/.cpp`: tema y paleta. `ImFileBrowser.h`: diálogo de archivos hecho con ImGui.
- `ImGuiBuild.cpp`: compila los backends de ImGui dentro del motor.

### Render — `include/Render`, `src/Render`
El módulo que más va a crecer. Está **en plena migración** de OpenGL a **SDL3 GPU**; la referencia OpenGL está en la rama `main`.

**Capa baja (la API de GPU):**
| Archivo | Qué hace |
|---|---|
| `GraphicsDevice.h/.cpp` | Dueño del `SDL_GPUDevice`. Lleva el frame (command buffer, swapchain y render pass activo), las pasadas al swapchain o a un `Framebuffer`, el viewport, el clear color e ImGui. También guarda la «firma» del render target activo para elegir el pipeline. |
| `RenderGlobals.h/.cpp` | Fachada estática de alto nivel: `BeginFrame/EndFrame`, `DrawIndexed`, `DrawTriangles`, `DrawLines`. Consigue el pipeline del shader activo y enlaza buffers, texturas y uniforms. |
| `Buffer.h/.cpp` | `VertexBuffer`, `IndexBuffer` y `UniformBuffer`. Guardan una **copia en CPU** (`m_Shadow`) y la suben con un transfer buffer (`EnsureUploaded`) antes de dibujar. `BufferLayout` describe los atributos. |
| `VertexArray.h/.cpp` | Agrupa vertex buffers + index buffer. En SDL GPU no hay VAO: solo sirve para describir el layout. |
| `Shader.h/.cpp` | Carga `assets/shaders/source/<Nombre>.{vert,frag}.hlsl`, los compila a SPIR-V con **SDL_shadercross** (los cachea en `shaders/compiled/`) y saca de la fuente cuántos samplers y uniform buffers usa. Mantiene una **caché de pipelines** por layout de vértices + formato del target. `ShaderLibrary` es un registro por nombre. |
| `Texture.h/.cpp` | Carga con stb_image, guarda una copia en CPU y la sube en diferido. Caché global de texturas (`Texture::Shutdown`). `SubTexture` sirve para los sprites de un atlas. |
| `TextureArray.h/.cpp` | Un `Texture2DArray` para el batch de quads (sustituye a los 32 slots de OpenGL). La capa 0 es blanca. |
| `Framebuffer.h/.cpp` | Render offscreen: colores (`RGBA8`, `RED_INTEGER` para el picking) + depth. `ReadPixel` descarga con un frame de retraso. |

**Capa alta (dibujo 2D):**
- `Render2D.h/.cpp`: `BeginScene(camera)` (sube la cámara al uniform buffer 0) → `Draw*` → `EndScene` (`Flush`). Delega en las primitivas.
- `Primitives/`: cada primitiva (`Quad`, `Line`, `Circle`, `Text`, `Grid`, `Cube`) tiene su vértice (`Attributes`), su buffer de batch, su shader y sus `Init/StartBatch/Flush/NextBatch`. **Activas:** Quad, Line y Circle. **Comentadas:** Text, Cube y Grid (ver la tabla de la Fase 3 en `docs/ROADMAP.md`).
- `Camera/`: `Camera` (base: view, proyección perspectiva u ortográfica), `EditorCamera` (órbita, pan y zoom), `GameCamera` y `GlobalCamera` (cámara estática compartida).
- `Text/Font`, `Text/MSDFData`: fuentes MSDF. **Comentado.**
- `ParticleEmitter.h/.cpp`: un pool de partículas por `ParticleEmitterComponent`.

### Scene — `include/Scene`, `src/Scene`
ECS sobre **EnTT**.
- `Scene.h/.cpp`: el `entt::registry` y el mapa UUID → `Entity`. Crea, destruye, duplica y busca entidades. Ciclo de vida de runtime y de simulación (`OnRuntimeStart/Stop`, `OnUpdateRuntime/Simulation`), pausa y paso a paso. Funciones estáticas `Load/Save/Reload/Copy/LoadPrefab`. Contiene los **sistemas** (`AddSystem<T>`, `GetSystem<T>`).
- `ECS.h/.cpp`: `Entity` (handle + `Scene*`, `Add/Get/Has/RemoveComponent`) y la base `System`.
- `Components.h`: `IDComponent`, `TagComponent`, `TransformComponent`, `CameraComponent`, `Render2DComponent` (sprite, círculo, línea…), `Rigidbody2D`/`Collider2D`, `NativeScriptComponent`, `ScriptComponent` (Lua, sin usar), `AudioComponent`, `TextComponent` y `ParticleEmitterComponent`.
- `SceneSerializer.h/.cpp`: escenas y prefabs ↔ archivos `.lua` en formato `Utils::DataFile`. Hay una función por componente.
- `Systems/`: `CameraSystem`, `RenderSystem` y `ParticleSystem` están **activos**. `PhysicsSystem2D`, `AudioSystem` y `ScriptSystem` están **comentados** en `Scene.cpp`.

### Physics — `include/Physics`, `src/Physics`
- `Physics2D.h/.cpp`: integración con **Box2D v3**: mundo, cuerpos, colisiones → `CollisionEvents` y avisos a los scripts. Los cambios de cuerpo se aplazan (`ApplyBodyChanges`).
- `Debug2DPhysics`: **comentado** (era `b2Draw` de Box2D v2).

### Scripting — `include/Scripting`, `src/Scripting`
**Scripts nativos en C++ cargados desde una DLL.**
- `Script.h`: interfaz que heredan los scripts (`OnStart`, `OnUpdate`, `OnBeginContact`, `OnEndContact`, `OnEvent`).
- `NativeScripting.h/.cpp`: `LoadLibraryA("ScriptModule.dll")` + `GetProcAddress` de `InitScripts`, `UpdateScripts`, `EventScripts`, `NotifyBeginContact/EndContact` y `DeleteScripts`. Se puede recargar (descargar y volver a cargar la DLL).
- Los scripts del juego están en `Game/ScriptModule/scripts/` y se compilan con `Game/ScriptModule/build.bat` (premake). **Las rutas de `premake5.lua` son de otro PC** (tarea 2.7).
- Lua (sol2) está enlazado pero `ScriptSystem` está comentado.

### Audio — `include/Audio`, `src/Audio`
- `Audio.h/.cpp`: envoltorio estático de **miniaudio** (`miniaudio.h`, una sola cabecera incluida): `Init/Exit`, `LoadSound`, `Play`, `StopSound`, `LoopSound`, `SetVolume` y un pool de sonidos por nombre.

### MCP — `include/MCP`, `src/MCP` *(planificado, Fase 6; todavía no existe)*
Servidor **Model Context Protocol** (JSON-RPC 2.0) dentro del motor, para que Claude pueda manejar el motor y los juegos en ejecución.
- **Usuarios:** Claude, para testeo intensivo del motor y de los juegos, y quien desarrolla el juego, que registra sus propias herramientas y métricas.
- **Idea de diseño (por confirmar en la 6.1):**
  - Las peticiones llegan por un hilo del servidor y **se encolan para ejecutarse en el hilo principal entre frames**, porque el ECS y la GPU no son thread-safe.
  - Se activa con una opción y no entra en los builds `Dist`.
- **Herramientas previstas:**
  - Estado de la app.
  - Entidades y componentes (leer y escribir).
  - Escenas.
  - Play, pausa y avanzar N frames.
  - Inyectar entrada.
  - Captura del framebuffer.
  - Estadísticas de render y del profiler.
  - Log.
  - **Sesiones de observación** (grabar métricas durante X tiempo y devolver un resumen).
- **API para el juego:** registrar herramientas y variables a vigilar desde el código y los scripts del juego.

---

## Dependencias (lo que usa cada módulo)
| Librería | Para qué | Dónde está |
|---|---|---|
| SDL3 | Ventana, entrada y GPU | submódulo `libraries/SDL` |
| SDL_shadercross | HLSL → SPIR-V/DXIL/MSL en runtime | submódulo |
| ImGui (docking) / ImGuizmo | Editor y gizmos | submódulo / copiada |
| EnTT | ECS | submódulo |
| glm | Matemáticas | submódulo |
| Box2D v3 | Física 2D | submódulo |
| spdlog | Log | submódulo |
| nlohmann/json | `project.json` | submódulo |
| stb_image / stb_truetype | Imágenes y fuentes | copiadas |
| msdfgen (+ msdf-atlas-gen, que falta) | Texto MSDF | submódulo |
| Lua + sol2 | Scripting Lua (sin usar) | copiada / submódulo |
| miniaudio | Audio | cabecera dentro de `Engine/include/Audio` |
