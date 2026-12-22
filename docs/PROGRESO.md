# Progreso

## Por dónde seguimos
- **Tarea:** 1.5-A, corregir los fallos del bucle y la entrada.
- **Ejercicio en curso:** `docs/ejercicios/fase-1/1.5-A1-input-endframe.html`. Índice: `docs/ejercicios/index.html`.
- **Último paso hecho:** enunciado entregado.
- **Siguiente paso:** el usuario lo implementa y avisa; después, Claude revisa su diff.
- **Por confirmar:** los lotes B–E de `docs/ejercicios/fase-1/1.1-informe.html`, cuando toque cada uno.

## Estado actual (2026-12-22)
- Rama de trabajo: `modernGraphics`. `main` conserva el backend OpenGL, que es la referencia de paridad.
- El Editor y el Game compilan en Debug con SDL3 GPU (Vulkan). El último commit es `49367f3`: «Editor and Game working with vulkan (sdl3 gpu)».
- El submódulo `libraries/imgui` tiene un cambio local de estilo (llaves en `imgui_impl_sdlgpu3.cpp`). No se puede subir porque su remoto es el repositorio oficial. Se oculta de `git status` con `git config submodule.libraries/imgui.ignore dirty` (solo en este equipo).

## Bitácora

### 2026-12-22 — Tarea 1.1: informe de revisión de Core/Events/Input/Window/Log/Profiler/Utils
- Informe en `docs/ejercicios/fase-1/1.1-informe.html`: 6 fallos graves, 10 medios, 11 latentes y una lista de limpieza, con una propuesta de lotes para la 1.5+.
- No se ha cambiado código, así que no se ha compilado el Editor ni el Game. Parte de los fallos se reprodujo con un programa de prueba fuera del repo.
- Nuevo formato de ejercicios y guardado del progreso a cada paso (ADR-007, `CLAUDE.md`).
- Se empieza por el lote A. Entregado el enunciado del ejercicio 1.5-A1.
- Añadidas al roadmap las fases 3A y 3B: benchmark y fugas de memoria antes y después de la migración.
- Añadidos al roadmap los tests unitarios del motor (2.10) y la lección que los explica (2.11).
- Los ejercicios pasan a páginas HTML ordenadas por fase, con un índice de tareas e ideas (ADR-008).

### 2026-12-22 — Tarea 0.1: preparar el proyecto para trabajar con Claude
- Creados `CLAUDE.md`, `docs/ROADMAP.md`, `docs/PROGRESO.md`, `docs/DECISIONES.md`, `Engine/Engine.md`, `Editor/Editor.md` y `setup/SETUP.md`.
- `.gitignore`: se ignoran los libros (`*.pdf`, `*.epub`, `*.mobi`, `*.djvu`).
- Verificación: `cmake --build build --target Editor Game --config Debug` sin errores.
- Añadida la **Fase 6 — Módulo MCP** al roadmap (ADR-005), más su mención en `CLAUDE.md` y en `Engine/Engine.md`.
- Añadidos `docs/JUEGOS.md` (juegos de práctica según capacidades, con CS50 como teoría) y la **Fase 7** (planificar el futuro del motor, última tarea).
- Regla: Claude no genera arte ni audio (ADR-006, `CLAUDE.md`, `docs/JUEGOS.md`).
