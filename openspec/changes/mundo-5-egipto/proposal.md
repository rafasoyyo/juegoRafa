# Proposal

## Why

A la gran pirámide le falta su punta dorada. Rufo la lleva Nilo arriba, del delta a la obra, y los escribas le dejan mensajes con dibujos. Aquí el niño aprende que un signo puede significar otra cosa, la idea que hay detrás de leer: busca signos en una leyenda, lee un número egipcio y sigue un mensaje en orden. El mundo 5 sigue a la prehistoria en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-5.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «La puerta de los signos», B, «El puente de los escribas», C, «La barca del Nilo», D, «Las losas del templo», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: bloques que se empujan.
- **Enemigos**: seis propios de Egipto (cría de cocodrilo, martín pescador, escarabajo, cobra, remolino de arena y milano), sobre movimientos comunes. No salen el erizo ni la abeja.
- **Dificultad creciente**: del nivel 1 al 12 suben los enemigos, los fosos y el grado de los retos.
- **Pruebas de la bandera**: once tipos nuevos y un repaso. En seis, la tercera pregunta es de cuentas o de lectura a partir de los 5-6 años.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (pirámide de 12 bloques), el final y el castillo «El taller de la escriba».
- **Apertura** al acabar el nivel 12 de la prehistoria, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-5.md`.

**Fuera de alcance:** la voz grabada, los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: los 12 tramos y sus paisajes.
- `platformer-level`: bloques que se empujan.
- `level-enemies`: tres enemigos nuevos.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música y efectos.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/egipto/`, `content/levels/egipto/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-5/` y `src/learning/quiz/worlds/mundo-5/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. Ninguna escena cambia.

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con bloques que se empujan.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.
