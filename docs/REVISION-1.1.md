# Revisión 1.1 — Core, Events, Input, Window, Log, Profiler, Utils/DataFile

Fecha: 2026-12-22. Solo es un informe: no se ha cambiado código.

**Cómo se comprobó cada fallo:** *Ejecutado* = reproducido con un programa de prueba externo al repo. *Leído* = se deduce del código y de quién lo llama.
**Decisión** (la rellena el usuario): `arreglar`, `aplazar` o `descartar`.

## Graves: fallan hoy o pierden datos

| # | Dónde | Qué falla y por qué | Comprobado | Decisión |
|---|---|---|---|---|
| G1 | `Engine/src/Core/EngineApp.cpp:234` | `Input::EndFrame()` se llama al final de `ProcessEvents()`, antes de `OnImGuiRender` y `OnUpdate`. `Pressed` ya es `Held` y `Released` ya es `None` cuando la lógica pregunta: `IsKeyPressed`, `IsKeyReleased` y sus equivalentes de ratón y mando **siempre dan false** ahí. Una pulsación que empieza y acaba en el mismo frame se pierde. | Leído | arreglar (lote A) |
| G2 | `Engine/src/Core/Utils.cpp:16` | `Random::Value` con `min` negativo mezcla `int` y `unsigned`: el `int` se convierte a unsigned y sale un número cercano a 4.294.967.296. `Value(-8, 8)` falla el 47 % de las veces. Lo usa `Game/ScriptModule/scripts/Ball.cpp:17,106`. Además, el generador nunca se siembra: la secuencia es igual en cada arranque. | Ejecutado | |
| G3 | `Engine/src/Scene/SceneSerializer.cpp:70` + `Engine/include/Core/Utils.h:30` | `DataFile` no tiene enteros de 64 bits, así que el UUID se lee con `GetReal()`. Un `double` solo tiene 53 bits exactos: 15790550996833163265 vuelve como …264. La entidad cargada no tiene el ID del archivo. | Ejecutado | |
| G4 | `Engine/src/Core/Utils.cpp:243-246, 355-391` | `DataFile` no conserva todos los textos al guardar y leer. Una cadena vacía desaparece (`HasProperty` da false), las comillas se pierden, un salto de línea rompe el valor y se recortan los espacios de los extremos. Afecta a tags y a `TextComponent`. | Ejecutado | |
| G5 | `Engine/include/Core/EngineSettings.h:54` | `static` en una cabecera crea una copia de `physicsSettings` por cada `.cpp`. `MenuPanel` edita la suya y `SceneSerializer` guarda otra: **la gravedad cambiada en el editor no se guarda**. Basta con `inline`. | Leído | |
| G6 | `Engine/include/Core/Timestep.h:15`, `EngineApp.cpp:149-154` | El reloj arranca antes de crear la ventana, así que el primer `dt` incluye toda la carga (cerca de 1 s en `Engine.log`). Tampoco hay tope: tras un breakpoint o un parón, la lógica recibe un `dt` de varios segundos. El bucle que resta 1 actúa después de `Run`, cuando ya no sirve. | Leído | arreglar (lote A) |

## Medios: función rota o mal comportamiento en casos concretos

| # | Dónde | Qué falla y por qué | Comprobado | Decisión |
|---|---|---|---|---|
| M1 | `Engine/src/Core/Input.cpp:99-112` | Nadie llama a `SDL_OpenGamepad`, y SDL3 solo envía botones y ejes de mandos abiertos. En el Editor funciona de rebote (ImGui abre el primero); en `Game` **no llega nada del mando**. | Leído | arreglar (lote A) |
| M2 | `Engine/src/Core/Window.cpp:97-102` | `SetVSync` solo guarda el valor: la casilla VSYNC del editor no hace nada. El comentario se equivoca: `SDL_SetGPUSwapchainParameters` se puede llamar en ejecución. | Leído | |
| M3 | `Engine/src/Core/EngineApp.cpp:177-189` | Si `ImGuiLayer` marca el evento como `Handled`, el bucle de capas no lo mira antes de llamar a la primera. Esa capa recibe clics y teclas que ImGui ya había capturado. Hoy no se nota porque `Editor::OnEvent` está vacío. | Leído | arreglar (lote A) |
| M4 | `Engine/src/Core/EngineApp.cpp:258-286` | Con la ventana minimizada, SDL devuelve el swapchain a `NULL` sin esperar. Nada frena el bucle y debería consumir un núcleo entero. | Leído (también en SDL), consumo sin medir | arreglar (lote A) |
| M5 | `Engine/src/Core/EngineApp.cpp:11`, `Window.cpp:74-86` | `s_window` es estática y se destruye después de `main`. Su destructor escribe en el log, que también es estático y vive en otro `.cpp`: C++ no garantiza cuál muere antes. Hoy sale bien por el orden de enlazado. Hay que hacer `s_window.reset()` en `~EngineApp`. | Leído | |
| M6 | `Engine/src/Core/Window.cpp:47-61` | Si fallan `SDL_Init` o `SDL_CreateWindow`, `Init` vuelve sin avisar a nadie. El motor sigue sin ventana ni `GraphicsDevice` y revienta más tarde, lejos de la causa. | Leído | |
| M7 | `Engine/src/Core/Project.cpp:25` | Un `project.json` mal escrito lanza una excepción que nadie captura: el programa se cierra en vez de devolver `nullopt`. Igual con un tipo equivocado (`"width": "abc"`). | Ejecutado (JSON cortado) | |
| M8 | `Engine/src/Core/Utils.cpp:61-81` | `DecomposeTransform` con escala 0 en un eje divide entre cero y la rotación sale `NaN`. Con escala negativa se pierde el signo y aparece un giro de 180°. Lo usa el gizmo (`ViewportPanel.cpp:362`). | Ejecutado | |
| M9 | `Engine/src/Core/Log.cpp:66, 86` | `s_LogMessages` crece sin límite y `GetMessages()` devuelve una copia entera. La consola lo pide en cada frame y copia otra vez cada mensaje: cuanto más log, más lento el editor. | Leído | |
| M10 | `Engine/src/Core/Utils.cpp:104` | `SetReal` y `SetVec*` usan `std::to_string`, con 6 decimales fijos: `1e-7` se guarda como `0.000000`. | Ejecutado | |

## Latentes: hoy no saltan, pero son trampas

| # | Dónde | Qué falla y por qué | Comprobado | Decisión |
|---|---|---|---|---|
| L1 | `Engine/src/Core/LayerStack.cpp:35-47` | `PopLayer` busca hasta `m_Layers.end()` pero compara con el final de las capas normales. Si la capa no está y hay overlays, desreferencia `end()`. Hoy nadie llama a `PopLayer`. | Ejecutado (aborta) | |
| L2 | `Engine/src/Core/Utils.cpp:404-405` | Una `}` de más en una escena vacía la pila, y la siguiente propiedad usa `top()` sobre una pila vacía. | Ejecutado (aborta) | |
| L3 | `Engine/include/Core/Utils.h:48-56` | `operator[]` devuelve una referencia dentro de un `std::vector`. Al añadir otra propiedad al mismo nodo, el vector puede moverse y la referencia queda colgando. | Ejecutado | |
| L4 | `Engine/src/Core/Utils.cpp:189-192` | `GetProperty("a.b")` devuelve `a` cuando `a` no existe: el valor se escribe en el nodo equivocado. | Ejecutado | |
| L5 | `Engine/include/Events/SDLEventTranslator.h:20-27` | Falta un `break`: cerrar una ventana que no sea la principal se convierte en «minimizada» y deja de dibujar. Los demás eventos de ventana tampoco miran el `windowID`. Saltará al activar los viewports de ImGui. | Leído | |
| L6 | `Engine/include/Events/SDLEventTranslator.h:14` | Función definida en una cabecera sin `inline`: si la incluye un segundo `.cpp`, error de enlazado. | Leído | |
| L7 | `Engine/include/Core/Core.h:22-23` | `CB_API` está vacía y el motor es una lib estática. Una DLL de scripts que enlace `Engine.lib` tendrá **su propia copia** de `Input`, `Log` y `EngineApp::s_Instance`, siempre vacías. Hay que resolverlo en la 2.7. | Leído | |
| L8 | `Engine/include/Core/Core.h:43` | `timer##__LINE__` no expande `__LINE__`: la variable se llama literalmente `timer__LINE__`. Dos `CB_PROFILE_*` en el mismo ámbito no compilan. | Leído | |
| L9 | `Engine/include/Core/Log.h:77-88` | Cada macro son dos sentencias. En un `if` sin llaves, la segunda se ejecuta siempre; con un `else` detrás, no compila. | Leído | |
| L10 | `Engine/src/Core/Log.cpp:26, 43-68` | `FormatMessages` toca un vector global sin mutex y usa un sink `_st` (un solo hilo). Registrar desde otro hilo es una carrera de datos. Importa para el MCP (Fase 6). | Leído | |
| L11 | `Engine/include/Core/Profiler.h:40-66` | `GetStats` y `DumpProfileStatsToLog` leen sin el mutex que sí usa `Record`. | Leído | |

## Limpieza: no son fallos de ejecución
- `Engine/src/Core/main.cpp:19-22`: fuga a propósito (`new int(42)`) que ensucia todos los informes de memoria. `:31` vuelca las fugas con los estáticos todavía vivos y da falsos positivos; `_CRTDBG_LEAK_CHECK_DF` ya las vuelca al salir.
- `Engine/include/Core/Settings.h`: no lo incluye nadie y comparte include guard con `EngineSettings.h`.
- `Timestep`: `GetUpdates()` siempre vale 0 en marcha normal y `SetLimitFPS` no limita nada (nadie lo lee).
- `Timestep.h:32`: el tiempo pasa por `float` y milisegundos enteros. Tras varias horas pierde precisión. `SDL_GetTicksNS()` lo evita.
- `Input`: `OldState` y `HatStates` no se usan y el nombre del mando siempre es «Gamepad».

## Visto de paso, para la 1.3
- `SceneSerializer.cpp:62, 69`: `loader` es una referencia, así que `loader = …` no la redirige: **copia** cada entidad encima del nodo `Settings`.
- `SceneSerializer.cpp:568`: los prefabs se leen de `assets/scripts/` relativo al directorio actual, pero se guardan relativos al proyecto.

## Lotes propuestos (1.5+)
| Lote | Fallos | Quién escribe | Qué se aprende |
|---|---|---|---|
| A. Bucle y entrada | G1, G6, M1, M3, M4 | Usuario | Orden de un frame, delta time, estados de entrada |
| B. DataFile y escenas | G3, G4, M10, L2, L3, L4 | Usuario | Serialización, precisión numérica, invalidación de referencias |
| C. Vida de los objetos | G5, M5, M6, M7, L1 | Usuario | `static` frente a `inline`, orden de destrucción, gestión de errores |
| D. Matemáticas | G2, M8 | Usuario | Conversión signed/unsigned, descomponer matrices |
| E. Mecánico | M2, M9, L5, L6, L8, L9, L10, L11 y limpieza | Claude, con revisión | — |

L7 se queda en la 2.7.
