# Registro de decisiones (ADR)

Formato: número, fecha, decisión, motivo. Para cambiar una decisión se abre otra nueva que la sustituya.

## ADR-001 — El objetivo es aprender (2026-12-22)
**Decisión:** el motor es, ante todo, un proyecto de aprendizaje de C++ y de gráficos. El usuario revisa todo cambio y escribe él el código con valor didáctico. Claude enseña, propone ejercicios y corrige (detalle en `CLAUDE.md`).
**Motivo:** que el usuario domine el 100 % del código y pueda retomarlo tras meses sin trabajar en él.

## ADR-002 — Criterio de fin de la migración: paridad con `main` (2026-12-22)
**Decisión:** la migración OpenGL → SDL3 GPU termina cuando el motor hace en SDL3 GPU lo mismo que hacía el backend OpenGL de la rama `main`. No se añaden capacidades nuevas hasta entonces.
**Motivo:** cerrar la migración con un objetivo medible antes de ampliar con los libros.

## ADR-003 — Verificación sin tests automáticos, de momento (2026-12-22)
**Decisión:** hasta la tarea 2.8, cada tarea se verifica con una compilación Debug de Editor y Game sin errores y con el usuario arrancando y probando lo afectado. Desde la 2.8 se añade `ctest`.
**Motivo:** el proyecto no tiene tests. Gran parte de lo que se verifica es visual.

## ADR-004 — Libros y documentos fuera de git (2026-12-22)
**Decisión:** los PDF, EPUB y similares viven en la raíz del repo como material de estudio, pero `.gitignore` los excluye y nunca se suben.
**Motivo:** derechos de autor y tamaño (el PBR ocupa unos 320 MB).

## ADR-005 — Módulo MCP en el motor (2026-12-22)
**Decisión:** el motor tendrá un servidor MCP propio (Fase 6). A través de él, Claude inspecciona y maneja el motor y los juegos en ejecución y hace pruebas intensivas: errores del motor, casos de uso y pruebas de juego con análisis durante X tiempo. La misma API se expone a quien desarrolla el juego para que registre sus propias herramientas y métricas. El usuario es el único desarrollador del motor y de los juegos. Los detalles técnicos (transporte, librería, hilos, seguridad) se deciden en la tarea 6.1.
**Motivo:** que Claude pueda verificar y analizar los cambios por sí mismo, sin depender solo de la revisión visual del usuario, y que el usuario tenga una herramienta de análisis para sus juegos.

## ADR-006 — Claude no genera arte, audio ni efectos para los juegos (2026-12-22)
**Decisión:** salvo que el usuario lo pida expresamente, Claude nunca crea assets: imágenes, sprites, texturas, iconos, fuentes, modelos 3D, animaciones, música ni efectos de sonido, tampoco provisionales. Los hace o los da el usuario como parte del desarrollo de cada juego. Los shaders y efectos visuales hechos por código solo se generan para pruebas internas y testeo del motor, nunca como parte de un videojuego salvo petición expresa.
**Motivo:** el arte, el audio y el aspecto visual de los juegos son parte del aprendizaje y de la autoría del usuario.

## ADR-007 — Ejercicios guiados propios, sin plugin externo (2026-12-22)
**Decisión:** el trabajo del usuario se plantea como ejercicios guardados en `docs/ejercicios/`, con el formato y el ciclo de revisión de `CLAUDE.md`. El progreso se guarda a cada paso en `docs/PROGRESO.md`. No se instala ninguna herramienta.
**Motivo:** poder retomar el trabajo en cualquier rato libre. Se miraron el estilo *Learning* de Claude Code y las skills `mentor` (iangregsondev), `teach` (mattpocock), `learn-skills` (Ic3b3rg) y BodhiKit. Ninguna combina el roadmap propio, los libros y la revisión del código del motor. Se adoptan sus mejores ideas: pistas antes que soluciones, un paso cada vez, pistas plegadas y estado en archivos.

## ADR-008 — Ejercicios en HTML con índice (2026-12-22)
**Decisión:** cada ejercicio es una página HTML en `docs/ejercicios/fase-<N>/`. `docs/ejercicios/index.html` muestra las tareas y las ideas a partir de `indice.js`. Es el único punto de entrada del usuario: enunciados e informes se abren dentro de él. Diseño sobrio, sin ilustraciones ni efectos. Todo se abre con doble clic, sin servidor ni dependencias. El detalle de las tareas sigue en `docs/ROADMAP.md`.
**Motivo:** el usuario quiere explicaciones visuales y un historial ordenado aunque crezca.
