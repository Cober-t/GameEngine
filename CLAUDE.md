# CLAUDE.md — Punto de entrada para cualquier chat/agente

Proyecto: **Cober Engine**. Es un motor de videojuegos en C++20 con su editor. El backend gráfico es SDL3 GPU: Vulkan, D3D12 o Metal.
La meta a largo plazo es poder hacer juegos como Doom, Portal, Pokémon o Balatro.

## El objetivo principal es APRENDER
Este proyecto sirve para que el usuario aprenda **C++**, **desarrollo de videojuegos** y, sobre todo, **programación gráfica**. Casi todo lo que queda por hacer es trabajo de gráficos.
El usuario quiere **dominar al 100 %** lo que hace el código. Eso manda sobre la velocidad:
- **Revisa todos los cambios.** Nunca toques código en silencio. Antes de editar, explica qué vas a cambiar y por qué. Al terminar, da la lista de archivos tocados para que los revise en VS Code.
- **Escribe él siempre que tenga valor didáctico.** En código nuevo con algo que aprender, no lo implementes tú: da la teoría, las instrucciones y los criterios de aceptación. Luego espera a que lo haga y corrígelo. Puedes escribir tú directamente lo mecánico (documentación, CMake repetitivo, renombrados, arreglos triviales), pero avisa siempre.
- **Formato de ejercicio**, para todo lo que escriba el usuario. Cada ejercicio es una página en `docs/ejercicios/fase-<N>/<tarea>-<nombre>.html`, con el estilo común (`recursos/estilo.css`) y la estructura de `fase-1/1.5-A1-input-endframe.html`. Se le resume en el chat. **El usuario trabaja siempre desde `docs/ejercicios/index.html`**: todo lo que tenga que leer (enunciados, informes, revisiones) debe abrirse desde ahí. Diseño simple y cuidado, sin adornos. Usa diagramas o tablas (HTML/CSS o SVG dentro de la página) cuando ayuden a entender, sin destripar la solución. Lleva:
  1. **Contexto** breve: qué problema hay y por qué ocurre.
  2. **Objetivo**: qué tiene que funcionar al acabar y cómo se comprueba.
  3. **Dónde mirar y qué hacer**, según el alcance:
     - *Algo concreto de un archivo*: archivo:línea y pasos claros.
     - *Varios archivos*: archivos implicados, qué papel tiene cada uno y en qué orden tocarlos.
     - *Arquitectura*: opciones con sus ventajas y costes. Decide el usuario antes de escribir código.
  4. **Para leer**: una explicación corta o enlaces comprobados. En gráficos (Fase 4), libro, capítulo y sección (RTR4, PBR).
  5. **Criterios de aceptación** y trampas típicas.
  6. **Pistas** plegadas, de menos a más. **Nunca la solución completa**, salvo que la pida.
- **Ciclo de cada ejercicio:** enunciado → el usuario implementa y avisa → Claude lee su diff y revisa (corrección, rendimiento, estilo) → el usuario corrige → se repite hasta cumplir los criterios → commit aprobado → siguiente ejercicio. Si algo falla, primero una pregunta o una pista con archivo:línea, no la solución. **Un ejercicio cada vez.**
- Explicaciones breves y precisas. Cuando enseñes, explica el **porqué**: qué hace la GPU y qué coste tiene.
- Cuando dudes de algo, pregunta. Es mejor eso que suponer.

## Orden de lectura
1. `docs/ROADMAP.md`: fases y tareas. **Trabaja solo en la tarea que te asignen.**
2. `docs/PROGRESO.md`: estado actual y bitácora. Léelo antes de empezar y actualízalo al terminar.
3. `docs/DECISIONES.md`: registro de decisiones (ADR). No contradigas ninguna sin abrir otra nueva.
4. `Engine/Engine.md`: qué hace cada módulo del motor. Obligatorio si tocas `Engine/`.
5. `Editor/Editor.md`: paneles y flujo del editor. Obligatorio si tocas `Editor/`.
6. `setup/SETUP.md`: scripts de compilación y configuración del entorno.
7. `docs/JUEGOS.md`: juegos de práctica que se desbloquean según las capacidades del motor.

## Reglas de trabajo
- **Guarda el progreso a cada paso**, sin esperar al final: el usuario trabaja a ratos y puede cerrar la sesión en cualquier momento. Tras entregar un enunciado, revisar código o tomar una decisión, actualiza «Por dónde seguimos» en `docs/PROGRESO.md`, el estado en la página del ejercicio y `docs/ejercicios/indice.js` (en curso, próximas, pendientes y completadas).
- **Ideas:** cuando el usuario proponga algo para más adelante, apúntalo en `IDEAS`, en `docs/ejercicios/indice.js`. Si pasa a ser una tarea, añádela al roadmap y rellena `destino`.
- **Si el usuario pide continuar**, lee «Por dónde seguimos», el ejercicio en curso y `git status`/`git diff` (puede haber código suyo a medias). Resume en pocas líneas dónde se quedó y cuál es el siguiente paso.
- **Al iniciar una sesión**, antes de nada: resume en pocas líneas la tarea que toca. Di qué se va a hacer, qué podrá ver o usar el usuario al acabar, qué decisiones tendrá que tomar y qué partes escribirá él.
- **Una tarea del roadmap por sesión.** Si descubres trabajo nuevo, añádelo al roadmap como tarea en vez de hacerlo «de paso».
- Antes de codificar: resume el plan en 10 líneas como mucho y confírmalo con el usuario.
- **Cada tarea termina con:** código, verificación (ver «Comandos»), `docs/PROGRESO.md` actualizado y, si toca, `Engine.md`/`Editor.md`/`SETUP.md` al día. Después, un commit con mensaje convencional (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`). **Antes del commit, el usuario revisa los cambios y lo aprueba.**
- **La verificación, una sola vez, con la tarea acabada.** Nunca a cada paso.
- **No cambies un test para que pase:** corrige el código. Si lo que cambia es el requisito, díselo al usuario antes de tocar el test.
- Si tomas una decisión de arquitectura relevante, añade una entrada a `docs/DECISIONES.md`.
- Idioma: la documentación y las explicaciones van en **español**. El código, los identificadores, los comentarios del código y los commits, en **inglés**.
- **No subas ni fusiones ramas sin que el usuario lo pida.**
- **Nunca generes nada artístico, salvo que el usuario lo pida expresamente.** Esto incluye imágenes, sprites, texturas, iconos, fuentes, modelos 3D, animaciones, música, efectos de sonido y cualquier otro archivo gráfico o de audio, también como provisional. Los assets los hace o los da el usuario y son parte del desarrollo de cada juego. Si una tarea necesita uno, para y pídeselo, o deja indicada la ruta y el formato que espera el código. **Los shaders y los efectos visuales hechos por código** solo puedes generarlos para **pruebas internas y testeo del motor**, nunca como parte de un videojuego, salvo que el usuario lo pida.
- **Nunca subas a git libros ni documentos** (`*.pdf`, `*.epub`, `*.mobi`, `*.djvu`…). Están en la raíz como material de estudio y los ignora `.gitignore`.
- `Launcher/` es una herramienta del flujo de trabajo (lanzador de proyectos con PySide6), **no forma parte del motor**. Solo se toca si una tarea lo pide.
- Hay mucho código comentado, restos de la migración desde OpenGL. No lo borres sin preguntar: a veces es la referencia de lo que falta por migrar.

## El proyecto de gráficos
- **Migración OpenGL → SDL3 GPU (Fase 3):** se da por terminada cuando haya **paridad** con lo que hacía el backend OpenGL de la rama `main` (`Engine/*/Platforms/OpenGL`). La lista de capacidades está en `docs/ROADMAP.md`. Para consultar la versión OpenGL sin cambiar de rama: `git show main:Engine/src/Platforms/OpenGL/OpenGLShader.cpp`.
- **Después (Fase 4):** se amplía el motor siguiendo los libros, en formato ejercicio.
  - *Real-Time Rendering, 4th ed.* (`Realtime Rendering 4 edition.pdf`, en la raíz): la referencia principal para el tiempo real.
  - *Physically Based Rendering, 3rd ed.* (`Physically Based Rendering HD (3rd Ed - 2016).pdf`, en la raíz): teoría de PBR y path tracing.
  - Serie *Ray Tracing Gems* y papers: el usuario los irá añadiendo a la raíz. Pregúntale qué tiene antes de citarlos.

## El módulo MCP (Fase 6)
- El usuario es el único desarrollador, tanto del motor como de los juegos que se hagan con él.
- El motor tendrá un **servidor MCP propio**. Con él Claude podrá manejar el motor y los juegos en ejecución: inspeccionar entidades, inyectar entrada, avanzar frames, hacer capturas y grabar métricas durante X tiempo.
- Ese servidor servirá para **testeo intensivo**: errores del motor, casos de uso y, sobre todo, pruebas de juego, de las que se sacan análisis y conclusiones.
- La misma API queda **expuesta a quien programa el juego**, para que registre sus propias herramientas y métricas.
- Cuando exista, úsalo para verificar las tareas en vez de depender solo de que el usuario mire la pantalla. Detalle en `docs/ROADMAP.md` (Fase 6) y en `docs/DECISIONES.md` (ADR-005).

## Juegos de práctica
- Al cerrar una tarea que desbloquea los requisitos de un juego de `docs/JUEGOS.md`, propónselo al usuario como posible siguiente tarea.
- Esos juegos sirven para que aprenda desarrollo de videojuegos y para probar el motor. La teoría sale de *CS50's Introduction to Game Development* (Harvard).
- Son **diseños propios inspirados en un género o mecánica**, nunca recreaciones de un juego existente (ni nombres, ni personajes, ni arte, ni niveles).

## Mapa del repo
- `Engine/`: biblioteca estática `Engine.lib`, el motor (ver `Engine/Engine.md`).
- `Editor/`: ejecutable del editor (ImGui), enlaza `Engine` (ver `Editor/Editor.md`).
- `Game/`: plantilla de juego (hoy, un Pong). Es el ejecutable `Game.exe`, que se lanza con `--project <ruta a project.json>`. `Game/ScriptModule/` es la DLL de scripts nativos, que todavía se compila con premake (ver `Engine.md`, módulo Scripting).
- `assets/`, `Editor/assets/`, `Game/assets/`: tres copias casi iguales de los assets. Se unificarán en la tarea 2.5.
- `libraries/`: dependencias. Unas son submódulos (`.gitmodules`) y otras están copiadas (ImGuizmo, lua, stb_*, premake).
- `setup/`: scripts de desarrollo (ver `setup/SETUP.md`).
- `Launcher/`: lanzador de proyectos, fuera del motor.
- `build/`: la única carpeta de build válida (CMake + Visual Studio). Las carpetas `out/`, `Editor/build` y `Editor/out` son restos que se limpiarán en la Fase 2.

## Comandos
- Configurar: `cmake -S . -B build` (generador de Visual Studio por defecto).
- Compilar: `cmake --build build --target Editor Game --config Debug`
- Compilar y lanzar: `setup\BuildAndLaunch.bat Editor` o `setup\BuildAndLaunch.bat Game "<ruta>\Game"`.
- **Verificación al acabar una tarea** (hasta que haya tests, tarea 2.8): 1) `cmake --build build --target Editor Game --config Debug` sin errores ni warnings nuevos; 2) el usuario arranca el Editor y el Game y confirma que lo afectado se ve y funciona. Claude puede lanzar los ejecutables, pero lo visual lo valida el usuario.
- Desde Git Bash: `cmd //c "setup\\BuildAndLaunch.bat Editor"`.

## Entorno
- Windows 11, Visual Studio 2022 (MSVC), CMake 4.x, Python (para el Launcher y `setup/Setup.py`).
- La ruta raíz está fijada a mano en `setup/BuildAndLaunch.bat`, en `Game/ScriptModule/premake5.lua` (que apunta a rutas de otro PC) y en `Launcher/projectGallery.json`. Si el proyecto cambia de equipo, hay que revisarlas (lo resolverá la Fase 2).

## Convenciones de código (las que ya usa el proyecto)
- Todo va en el `namespace Cober`. Las clases y los métodos se escriben en `PascalCase`. Los miembros llevan `m_`, los estáticos `s_` y los parámetros van en `camelCase`.
- Para la propiedad de objetos se usan `Ref<T>` (`shared_ptr`) y `Unique<T>` (`unique_ptr`), con `CreateRef`/`CreateUnique` (`Core/Core.h`).
- Las cabeceras usan include guards `#ifndef X_H`. Cada `.cpp` del motor empieza por `#include <pch.h>`.
- Para el log se usan `LOG_CORE_*` en el motor y `LOG_*` en el cliente. Las aserciones, con `LOG_CORE_ASSERT`/`LOG_ASSERT`.
- Para perfilar se usa `CB_PROFILE_FUNCTION()` / `CB_PROFILE_SCOPE(name)`.
- Los shaders son HLSL, en `assets/shaders/source/<Nombre>.{vert,frag}.hlsl`. En tiempo de ejecución se compilan a SPIR-V con SDL_shadercross y quedan cacheados en `assets/shaders/compiled/`. Los `.glsl` son los antiguos de OpenGL.
