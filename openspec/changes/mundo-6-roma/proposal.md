# Proposal

## Why

La fuente de la ciudad está seca. Rufo sigue la calzada hasta el manantial y ayuda a la ingeniera a terminar el acueducto. Aquí el niño aprende a agrupar y contar por grupos: hacer filas iguales, contar de 2 en 2, de 5 en 5 y de 10 en 10, y separar decenas y sueltos. Es la semilla de la multiplicación. El mundo 6 sigue a Egipto en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-6.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «La legión en filas», B, «Los arcos del acueducto», C, «El carro del mercado», D, «Las losas de la calzada», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: dos caminos a la vez.
- **Enemigos**: oca, ánfora, jabalí, sobre movimientos comunes.
- **Pruebas de la bandera**: once tipos nuevos y un repaso. En diez de ellos, la tercera pregunta es de sumar, restar o leer una palabra corta, según la edad.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (acueducto de 12 arcos), el final y el castillo «La casa del agua».
- **Apertura** al acabar el nivel 12 de Egipto, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-6.md`.

**Fuera de alcance:** la voz grabada, los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: los 12 tramos y sus paisajes.
- `platformer-level`: dos caminos a la vez.
- `level-enemies`: tres enemigos nuevos.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música y efectos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/roma/`, `content/levels/roma/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-6/` y `src/learning/quiz/worlds/mundo-6/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. Ninguna escena cambia.

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con dos caminos a la vez.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.
