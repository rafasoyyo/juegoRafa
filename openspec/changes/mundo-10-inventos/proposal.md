# Proposal

## Why

El gran reloj de la ciudad se ha parado y, con él, los trenes y las fábricas. Rufo recupera las 12 horas de la esfera, una por nivel. Aquí el niño aprende causa y efecto: en una máquina cada pieza mueve a la siguiente, una luz se enciende si el camino está completo y cada cosa pasa a su hora. El mundo 10 sigue al Renacimiento en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-10.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «Los engranajes», B, «El puente de la luz», C, «El tren de vapor», D, «La cinta de la fábrica», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: cintas y ruedas en marcha.
- **Rivales propios**: ratón de cuerda, polilla de farol, carretilla de vapor, válvula, martillo, toro de vapor, sobre movimientos comunes. No salen el erizo ni la abeja.
- **Dificultad que sube**: rivales, fosos y grado de cada reto crecen del nivel 1 al 12.
- **Pruebas de la bandera**: once tipos nuevos y un repaso, con preguntas de leer y calcular desde los 5 años: sumas, restas, multiplicaciones, divisiones, palabras y frases.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (gran reloj de 12 horas), el final y el castillo «La torre del reloj».
- **Lo acordado después de diciembre**: 12 amigos escondidos, el poder del electroimán, paisaje que responde al dedo, relojes con campana en cada nivel, la maquinista del principio y la voz de Lalo.
- **Apertura** al acabar el nivel 12 del Renacimiento, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-10.md`. Además, número y lectura en las pruebas de la bandera (regla de Rafael del 24 de diciembre de 2026).

**Fuera de alcance:** los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: la escalera de dificultad, los 12 tramos y sus paisajes.
- `platformer-level`: cintas y ruedas en marcha, relojes con campana y la maquinista.
- `world-powers`: el electroimán.
- `hidden-friends`: los 12 amigos.
- `touch-reactions`: lo que suelta cada adorno.
- `level-enemies`: seis enemigos propios y ninguno de otro mundo.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música y efectos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/inventos/`, `content/levels/inventos/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-10/` y `src/learning/quiz/worlds/mundo-10/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. El poder añade una entrada en `power/world-power.ts`, otra en `power/power-views.ts` y unas líneas en `LevelScene`; los amigos, la suya en `scripts/make-friends.mjs`.

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con cintas y ruedas en marcha.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.

El grado de los retos y el tope de rivales con 3-4 años dependen de `escalera-de-dificultad`, que tiene que estar en `dev` antes de cerrar los niveles.
