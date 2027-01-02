# Proposal

## Why

Rufo devuelve al cielo una estrellita caída. Aquí el niño aprende a pensar por pasos: orientarse, dar órdenes en secuencia y deducir a partir de pistas. El mundo 11 sigue a los inventos en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-11.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «El robot de las flechas», B, «Las luces de la nave», C, «La lanzadera», D, «Saltos entre asteroides», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: gravedad baja. La acompañan asteroides que flotan, una constelación que se enciende en cada nivel y el despegue del principio.
- **Poder propio**: el anillo de gravedad. **Amigos**: 12, uno por nivel. El paisaje responde al tocarlo.
- **Casco de burbuja** para Rufo y gafas de piloto para Lalo.
- **Rivales propios**: carrito de carga, sonda curiosa, satélite, meteorito, robot patrulla, cometa pequeño, sobre movimientos comunes. No salen el erizo ni la abeja.
- **Dificultad que sube**: rivales, fosos y grado de cada reto crecen del nivel 1 al 12.
- **Pruebas de la bandera**: once tipos nuevos y un repaso. En seis niveles, una de las tres preguntas puede ser de calcular (con multiplicaciones y divisiones) o de leer, según la edad.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (constelación de Rufo, de 12 estrellas), el final y el castillo «El observatorio de las estrellas».
- **Apertura** al acabar el nivel 12 de los inventos, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-11.md`.

Rafael aprobó el diseño de `docs/MUNDO-11.md` el 24 de diciembre de 2026. Si cambia, este cambio se actualiza antes de programar.

**Fuera de alcance:** la voz grabada, los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: la escalera de dificultad, los 12 tramos y sus paisajes.
- `platformer-level`: gravedad baja, asteroides que flotan, constelaciones y despegue.
- `world-powers`: el anillo de gravedad.
- `hidden-friends`: los 12 amigos.
- `touch-reactions`: lo que suelta cada adorno.
- `level-enemies`: seis enemigos propios y ninguno de otro mundo.
- `flag-quiz`: once pruebas, el repaso y las preguntas de calcular y de leer.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta, el casco y las gafas.
- `game-audio`: música y efectos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/universo/`, `content/levels/universo/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-11/` y `src/learning/quiz/worlds/mundo-11/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. El poder añade una entrada en `power/world-power.ts`, otra en `power/power-views.ts`, su lógica en `power/orbits.ts` y unas líneas en `LevelScene`; los amigos, la suya en `scripts/make-friends.mjs`. `WorldDef` gana `suit` (casco y gafas), que leen las escenas donde salen Rufo y Lalo, y `CastleDef` gana `features` (novedades del castillo).

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con gravedad baja.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.

El grado de los retos y el tope de rivales con 3-4 años dependen de `escalera-de-dificultad`, que tiene que estar en `dev` antes de cerrar los niveles.
