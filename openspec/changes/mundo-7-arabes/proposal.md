# Proposal

## Why

El agua de Roma lleva a Rufo a un jardín andalusí. A la cúpula de la casa de los sabios le falta su estrella de azulejos, y las piezas están repartidas entre el zoco, las caravanas y los patios. Aquí el niño aprende a sumar, restar y equilibrar como cosas que pasan: suben y bajan camellos, se paga justo y lo que pesa igual vale igual. El mundo 7 sigue a Roma en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-7.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «La balanza del zoco», B, «La puerta de las monedas», C, «La caravana», D, «Los azulejos de la fuente», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: surtidores que elevan.
- **Rivales propios**: jerbo, langosta, escorpión, brasero, halcón, pavo real autómata, sobre movimientos comunes. No salen el erizo ni la abeja.
- **Dificultad que sube**: rivales, fosos y grado de cada reto crecen del nivel 1 al 12.
- **Pruebas de la bandera**: once tipos nuevos y un repaso, con cuentas escritas en dos niveles y primeras lecturas en otros dos, desde los 5 años.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (estrella de azulejos de 12 puntas), el final y el castillo «La casa de los sabios».
- **Variedad**, añadida al programarlo (2 de enero de 2027, Rafael pidió que no resultara aburrido ni repetitivo): cuerdas que suenan, surtidores de cuatro formas, pruebas en las que se ve moverse lo que llega o se va y otras que se responden tocando la escena.
- **Amigos y poder**: 12 amigos escondidos y el azulejo mágico.
- **Apertura** al acabar el nivel 12 de Roma, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-7.md`. Las primeras lecturas tocan además las letras.

**Fuera de alcance:** la voz grabada, los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: la escalera de dificultad, los 12 tramos y sus paisajes.
- `platformer-level`: surtidores que elevan, cuerdas que suenan y la sabia.
- `hidden-friends`: los 12 amigos del mundo.
- `world-powers`: el azulejo mágico.
- `level-enemies`: seis enemigos propios y ninguno de otro mundo.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música y efectos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/arabes/`, `content/levels/arabes/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-7/` y `src/learning/quiz/worlds/mundo-7/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. El poder nuevo toca además `src/game/power/` y el punto de `LevelScene` que lo usa; los amigos, `scripts/make-friends.mjs`, y las frases, `scripts/voz-de-lalo/`.

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con surtidores que elevan.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.

El grado de los retos y el tope de rivales con 3-4 años dependen de `escalera-de-dificultad`, que tiene que estar en `dev` antes de cerrar los niveles.
