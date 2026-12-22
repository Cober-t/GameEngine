# Progreso

## Estado actual (2026-12-22)
- Rama de trabajo: `modernGraphics`. `main` conserva el backend OpenGL, que es la referencia de paridad.
- El Editor y el Game compilan en Debug con SDL3 GPU (Vulkan). El último commit es `49367f3`: «Editor and Game working with vulkan (sdl3 gpu)».
- Siguiente tarea propuesta: **1.1** (revisión de Core/Events/Input…).
- Cambios locales del usuario que no son de Claude y siguen sin commit: logs de destrucción de texturas en `EngineApp.cpp`, un comentario quitado en `Framebuffer.cpp`, `Editor/Engine.log`, `Editor/imgui.ini` y el submódulo `libraries/imgui` con cambios.

## Bitácora

### 2026-12-22 — Tarea 0.1: preparar el proyecto para trabajar con Claude
- Creados `CLAUDE.md`, `docs/ROADMAP.md`, `docs/PROGRESO.md`, `docs/DECISIONES.md`, `Engine/Engine.md`, `Editor/Editor.md` y `setup/SETUP.md`.
- `.gitignore`: se ignoran los libros (`*.pdf`, `*.epub`, `*.mobi`, `*.djvu`).
- Verificación: `cmake --build build --target Editor Game --config Debug` sin errores.
