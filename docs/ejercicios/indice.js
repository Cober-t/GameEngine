// Datos del índice. Es el único archivo que hay que tocar al avanzar.
// estado: "en-curso" | "proxima" | "pendiente" | "completada"
// Opcionales: archivo (página que se abre, ruta desde esta carpeta), detalle (lista de textos si aún no hay página), fecha (de fin).
const TAREAS = [
  { id: "1.5-A1", fase: "Fase 1 · Errores", titulo: "¿Cuándo termina un frame de entrada?", estado: "en-curso", archivo: "fase-1/1.5-A1-input-endframe.html" },
  { id: "1.5-A2", fase: "Fase 1 · Errores", titulo: "Delta time: primer frame y parones (G6)", estado: "proxima",
    detalle: ["El primer delta time incluye toda la carga, cerca de 1 segundo.", "Tras un parón, la lógica recibe un salto de varios segundos porque no hay tope."] },
  { id: "1.5-A3", fase: "Fase 1 · Errores", titulo: "Eventos que ImGui ya había capturado (M3)", estado: "proxima",
    detalle: ["Una capa recibe clics y teclas que ImGui ya había capturado."] },
  { id: "1.5-A4", fase: "Fase 1 · Errores", titulo: "Bucle sin freno con la ventana minimizada (M4)", estado: "proxima",
    detalle: ["Con la ventana minimizada nada frena el bucle, así que debería consumir un núcleo entero."] },
  { id: "1.5-A5", fase: "Fase 1 · Errores", titulo: "Mandos que no llegan al juego (M1)", estado: "proxima",
    detalle: ["Nadie abre los mandos con SDL_OpenGamepad, y al juego no le llega nada de ellos."] },
  { id: "1.5-B", fase: "Fase 1 · Errores", titulo: "DataFile y escenas", estado: "pendiente",
    detalle: ["G3: los UUID pierden precisión al cargar.", "G4: algunos textos no sobreviven a guardar y cargar.", "M10: los decimales muy pequeños se guardan como cero.", "L2, L3 y L4: llaves de más, referencias colgantes y rutas que no existen."] },
  { id: "1.5-C", fase: "Fase 1 · Errores", titulo: "Vida de los objetos y gestión de errores", estado: "pendiente",
    detalle: ["G5: la gravedad cambiada en el editor no se guarda.", "M5: orden de destrucción de la ventana y el log.", "M6 y M7: errores de SDL y de project.json sin gestionar.", "L1: PopLayer con una capa que no está."] },
  { id: "1.5-D", fase: "Fase 1 · Errores", titulo: "Matemáticas: aleatorios y matrices", estado: "pendiente",
    detalle: ["G2: Random::Value con mínimos negativos.", "M8: DecomposeTransform con escala cero o negativa."] },
  { id: "1.5-E", fase: "Fase 1 · Errores", titulo: "Arreglos mecánicos (los escribe Claude, tú revisas)", estado: "pendiente",
    detalle: ["M2, M9, L5, L6, L8, L9, L10, L11 y la limpieza del informe 1.1."] },
  { id: "1.2 – 1.4", fase: "Fase 1 · Errores", titulo: "Informes de Render, Scene y Editor", estado: "pendiente",
    detalle: ["1.2: Render.", "1.3: Scene, ECS, serializador, sistemas, física, scripting y audio.", "1.4: Editor y Game."] },
  { id: "2.x", fase: "Fase 2 · Build", titulo: "Build con px y orden del repositorio", estado: "pendiente",
    detalle: ["Estudiar px y migrar los CMake.", "Una sola carpeta de build y dependencias con versión fija.", "Una sola ubicación para los assets.", "Pasar ScriptModule a CMake.", "Preparar la infraestructura de tests."] },
  { id: "2.10", fase: "Fase 2 · Build", titulo: "Tests unitarios del motor y su explicación", estado: "pendiente",
    detalle: ["Entrada y tiempo: Input y Timestep.", "Datos: DataFile, UUID, escenas y project.json.", "Matemáticas: Random y DecomposeTransform.", "Capas y eventos: LayerStack.", "Lección 2.11: cómo están hechos, qué problema cubre cada uno y cómo lo detecta."] },
  { id: "3A", fase: "Fase 3A · Medición", titulo: "Benchmark y fugas antes de la migración", estado: "pendiente",
    detalle: ["Compilar la rama main (OpenGL) en una copia aparte.", "Diseñar un benchmark con escenas fijas y condiciones iguales.", "Medir OpenGL y guardar los resultados como punto de partida.", "Dejar a cero las fugas de memoria de CPU y GPU."] },
  { id: "3.x", fase: "Fase 3 · Migración", titulo: "De OpenGL a SDL3 GPU, hasta la paridad con main", estado: "pendiente",
    detalle: ["Inventario de lo que dibuja la rama main.", "Repaso guiado de lo ya migrado: GraphicsDevice, Shader, Buffer, Texture y Framebuffer.", "Capacidades pendientes: texto MSDF, grid del editor, dibujo de depuración de físicas y 3D básico, entre otras."] },
  { id: "3B", fase: "Fase 3B · Medición", titulo: "Benchmark y fugas después de la migración", estado: "pendiente",
    detalle: ["Repetir el benchmark con SDL3 GPU y compararlo con OpenGL.", "Optimizar solo lo que señalen las medidas.", "Repetir las pruebas de fugas.", "Dejar el benchmark listo para vigilar la Fase 4."] },
  { id: "4.x", fase: "Fase 4 · Gráficos", titulo: "Ejercicios de gráficos con RTR4 y PBR", estado: "pendiente",
    detalle: ["Renderer 3D, modelos glTF y texturas.", "Iluminación clásica, HDR y sombras.", "PBR e iluminación basada en imagen.", "Path tracer de referencia en CPU."] },
  { id: "5.x", fase: "Fase 5 · Motor", titulo: "Scripting, audio, física 3D, animación…", estado: "pendiente",
    detalle: ["Scripting con Lua, audio y mandos.", "Física 3D, tilemaps, animaciones e interfaz de juego.", "Exportar el juego desde el editor y soporte de Linux."] },
  { id: "6.x", fase: "Fase 6 · MCP", titulo: "Servidor MCP del motor", estado: "pendiente",
    detalle: ["Diseño y núcleo del servidor.", "Herramientas para inspeccionar y manejar el motor en marcha.", "Sesiones de observación y API para los juegos."] },
  { id: "7.1", fase: "Fase 7 · Futuro", titulo: "Planificar la siguiente etapa", estado: "pendiente",
    detalle: ["Revisar el estado del motor y decidir la siguiente etapa."] },
  { id: "1.1", fase: "Fase 1 · Errores", titulo: "Informe de Core, Events, Input, Window, Log y Utils", estado: "completada", archivo: "fase-1/1.1-informe.html", fecha: "2026-12-22" },
  { id: "0.1", fase: "Fase 0 · Preparación", titulo: "Preparar el proyecto para trabajar con Claude", estado: "completada", fecha: "2026-12-22",
    detalle: ["CLAUDE.md, roadmap, progreso, decisiones y documentación de los módulos."] },
];

// Ideas del usuario o que surjan por el camino.
// { fecha: "AAAA-MM-DD", texto: "...", destino: "tarea del roadmap a la que pasó" (opcional) }
const IDEAS = [];
