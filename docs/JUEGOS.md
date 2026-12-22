# Juegos de práctica

Hay juegos pequeños que se hacen **con el motor** a medida que cada capacidad está disponible. Tienen dos objetivos:
1. Que el usuario aprenda desarrollo de videojuegos (diseño, estados, game feel, contenido).
2. Probar el motor con casos reales y encontrar lo que falta o falla. Cada juego que destapa una carencia la convierte en una tarea del roadmap.

**Recurso principal:** *CS50's Introduction to Game Development* (Harvard, `cs50.harvard.edu/games`). Cada clase enseña conceptos a partir de un género. Se usa como **teoría**: ver la clase correspondiente y luego diseñar e implementar nuestra versión.

**Regla:** son **diseños propios inspirados en un género o mecánica**, no recreaciones de juegos existentes. No se copian nombres, personajes, arte, música ni niveles. Antes de empezar cada juego se escribe un mini documento de diseño: un párrafo, la mecánica principal, un giro propio y su alcance.

**Assets:** el arte, el audio, los modelos 3D y los shaders o efectos visuales propios de cada juego los crea o los da el usuario como parte del desarrollo. Claude no genera ninguno salvo que se lo pidan (ADR-006). En el mini documento de diseño se apunta qué assets hacen falta.

**Cuándo proponerlos:** al cerrar una tarea que desbloquea los requisitos de un juego de esta lista, Claude lo propone como posible siguiente tarea. Cada juego es una tarea (o varias) del roadmap, con su verificación. En cuanto exista el módulo MCP (Fase 6), incluye una sesión de testeo intensivo y un informe.

---

## 2D (clases de CS50 2D)
Cada juego lleva lo que necesita del motor, lo que se aprende y su clase de CS50.

1. **Juego tipo Pong** *(ya existe: `Game/`)*
   - Necesita: quads, input y colisión AABB.
   - Se aprende: el bucle de juego, delta time y estados básicos.
   - CS50: clase 0.
2. **Endless runner de un botón** (género *flappy*)
   - Necesita: sprites, scroll con parallax, generación procedural de obstáculos, audio y una máquina de estados (menú, juego, game over).
   - CS50: clase 1.
3. **Rompebloques con power-ups**
   - Necesita: atlas de sprites (`SubTexture`), partículas, niveles generados, guardar la puntuación y el patrón de diseño *state*.
   - CS50: clase 2.
4. **Puzzle de emparejar fichas** (match-3)
   - Necesita: lógica de cuadrícula, *tweening* y temporizadores, y entrada de ratón.
   - CS50: clase 3.
5. **Plataformas con tilemap**
   - Necesita: tilemaps, animación de sprites, una cámara que sigue al jugador, niveles procedurales y físicas de plataforma.
   - CS50: clase 4.
6. **Acción top-down de mazmorras**
   - Necesita: hitboxes y hurtboxes, IA sencilla, máquinas de estados de entidades y salas generadas.
   - CS50: clase 5.
7. **Puzzle físico con tirachinas**
   - Necesita: Box2D (cuerpos, *joints* y debug draw), arrastrar con el ratón y destrucción.
   - CS50: clase 6.
8. **RPG por turnos de criaturas**
   - Necesita: una pila de estados, UI y **texto (MSDF)**, diálogos y datos de criaturas cargados desde archivos.
   - CS50: clase 7.
9. **Roguelike de cartas** (el género de Balatro)
   - Necesita: UI y *tweening* avanzados, **shaders 2D y post-proceso** (Fase 4.5), RNG con semilla, balance y escalado de puntuación.
   - Es ideal para usar el MCP en sesiones de balance: simular miles de partidas y sacar estadísticas.

## 3D (cuando llegue la Fase 4)
10. **Laberinto en primera persona con exploración por sectores** (el género de Doom)
    - Necesita: el renderer 3D (4.1), texturas (4.3), luces (4.4), colisión con el mapa y sprites billboard.
11. **Escape en un laberinto oscuro con generación procedural**
    - Necesita: niebla, luz limitada y audio posicional.
    - CS50: clase de *Dreadhalls*.
12. **Prototipo de puzzles con portales** (el género de Portal)
    - Necesita: render a textura o con stencil por portal, recursión limitada, oblique near plane y teletransporte de cámara y física.
    - Lecturas: RTR4 y papers.
13. **Escena PBR de exhibición**
    - Necesita: PBR (4.7), IBL (4.8), sombras (4.6) y HDR (4.5).
    - Sirve para validar el renderer contra el path tracer de referencia (4.9).
