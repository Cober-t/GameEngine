# Editor — mapa del editor

`Editor` es un **ejecutable** (`build/bin/<Config>/Editor.exe`) que enlaza `Engine.lib` y dibuja la interfaz con **ImGui (docking)** + **ImGuizmo**.
Para lanzarlo: `setup\BuildAndLaunch.bat Editor`, que lo ejecuta con `Editor/` como directorio de trabajo, o directamente con `--project <project.json>`.

> Mantén este archivo al día cuando una tarea cambie paneles, atajos o flujo.

---

## Arranque
- `src/EditorApp.cpp`: implementa `CreateApplication`. Si recibe `--project`, carga el `project.json`; si no, `PathService` usa `Editor/assets`. Pone `SceneMode::EDITOR` y añade la capa `Editor`.
- `CMakeLists.txt` define `__EDITOR__`, `SOLUTION_DIR` (raíz del repo) y `EDITOR_ICONS_DIR` (`Editor/icons/`).

## La capa `Editor` — `include/EditorLayer.h`, `src/EditorLayer.cpp`
Es el «controlador» del editor. Guarda en estáticos la escena activa, la escena de edición, la entidad seleccionada, la `EditorCamera` y la cámara activa.
- `OnAttach`: carga la escena de inicio (`Scene::Load`), crea el framebuffer del viewport (1280×720) y le pasa la escena a la jerarquía.
- `OnUpdate`, en cada frame:
  1. Procesa el picking aplazado del frame anterior.
  2. Hace `BindFramebuffer` (el render pass al framebuffer).
  3. Según el modo llama a `Scene::OnUpdateRuntime` (EDITOR) o a `OnUpdateSimulation` (SIMULATING).
  4. Hace `UnbindFramebuffer`.
  5. Llama a `SetCursorEntity` para el picking.
  La grid está comentada (problema con la profundidad).
- `OnImGuiRender`: dockspace y, en este orden, Viewport, Data, Console, Scene Hierarchy + Properties, Content Browser, Menu y la barra de Play.
- `OnEvent`: atajos de teclado. Ahora mismo **están comentados**: Ctrl+N, Ctrl+S, Ctrl+D y Supr.
- El botón Play/Stop está en `ViewportPanel::PlayButtonBar`. Al pulsar Play, copia la escena de edición (`Scene::Copy`) y pasa a `SIMULATING`. Al pulsar Stop, vuelve a `EDITOR`. En el editor no se usa `PLAYING`: para jugar de verdad, *Play Game* lanza el `Game.exe`.

## Paneles — `include/Panels`, `src/Panels`
Cada panel es un singleton (`XPanel::Get()`).
| Panel | Ventana ImGui | Qué hace |
|---|---|---|
| `ViewportPanel` | «Viewport» + «##toolbar» | Muestra la textura de color del `Framebuffer`, lo redimensiona y gestiona el foco y el hover (para dar o quitar eventos a la cámara). Se encarga del **picking**: lee el attachment `RED_INTEGER` con un frame de retraso. Gizmos de ImGuizmo y botones Play / Simulate / Stop / Pause / Step. |
| `SceneHierarchyPanel` | «Scene Hierarchy» + «Properties» | Árbol de entidades: crear, borrar, seleccionar. Inspector de componentes (`DrawComponent` + una UI por componente), con arrastrar y soltar texturas. Es el panel más grande (~800 líneas). |
| `ContentBrowserPanel` | «Content Browser» | Navega por la carpeta de assets con miniaturas. Se puede arrastrar desde aquí a la escena o al inspector. |
| `ConsolePanel` | «Console» | Mensajes de `Log` filtrados por origen (engine/app) y nivel (trace/info/warning/error). |
| `DataPanel` | «Data» | Estadísticas: FPS, draw calls y contadores de primitivas (`RenderSettings`), ratón… |
| `MenuPanel` | barra de menú | Nueva, cargar y guardar escena; opciones (pantalla completa, vsync, grid, snapping 2D/3D, mundo 2D); **Build Game**, **Compile Scripts** y **Play Game**. |

## Tema y recursos — `include/Theme`
- `EditorResources.h`: texturas de iconos (`Editor/icons/...`) cargadas como estáticos. Se liberan en `EditorResources::Shutdown()`.
- `IconsFontAwesome.h`: códigos de los iconos de Font Awesome que se usan en los botones.

## Problemas conocidos (para la Fase 1)
- `MenuPanel` → **Build Game** llama a `setup/Compile.bat`, que **ya no existe** (ahora es `BuildAndLaunch.bat`). **Play Game** busca el exe en `build/Debug-windows-x86_64/`, la ruta de premake, cuando CMake deja los ejecutables en `build/bin/Debug/`.
- `CMakeLists.txt` enlaza `opengl32` sin que haga falta.
- `EditorApp::~EditorApp` llama a `_CrtDumpMemoryLeaks()` antes de que se destruya `EngineApp`, así que puede dar falsos positivos.
