# Proposal

## Why

Los mundos 4 a 12 se van a programar a la vez, en ramas distintas. Hoy cada tipo de reto, enemigo, prueba, ambiente, dibujo y sonido se da de alta en listas compartidas, varias de una sola línea (`CHALLENGE_KINDS`, `AMBIENT_IDS`). Nueve ramas que tocan la misma línea chocan en cada fusión.

## What Changes

- Las altas de cada mundo pasan a un archivo suyo por registro, y el registro común solo las junta.
- El dibujo de las pruebas (`quiz/art.ts`) deja el `switch` y pasa a un registro.
- Los nombres de SVG, texturas y efectos nuevos llevan el prefijo de su mundo.
- Las tablas de `worlds.test.ts` se calculan a partir de los registros, sin recuentos escritos a mano.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** cambiar el comportamiento de los mundos 1 a 3 o renombrar sus archivos.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `world-isolation`: altas en archivos por mundo, sin líneas compartidas, y nombres con prefijo.

## Impact

**Compartido** (spec `world-isolation`): `levels/types.ts`, `levels/ambients.ts`, `challenges/registry.ts`, `enemies/enemy-layout.ts`, `learning/quiz/{types,index,catalog}.ts`, `ui`/`quiz/art.ts`, `audio/sfx.ts`, `worlds/worlds.test.ts` y `LICENSES.md`. Es el cambio que evita que los nueve mundos los toquen.

**Rendimiento** (spec `performance`): no afecta; solo cambia dónde se escriben los datos.

**Orden**: va el primero y solo. Los demás cambios comunes y todos los mundos parten de él.
