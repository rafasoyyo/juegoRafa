# Proposal

## Why

Los mundos 4 a 12 tienen 36 retos, pero solo cuatro maneras de cortar el paso: una puerta, un hueco, un transporte y piedras que se pisan. En los mundos 2 y 3 cada reto repite su física, su demostración y su escalera de fallos. Repetirlo 36 veces en ramas distintas daría 36 versiones del mismo fallo.

## What Changes

- Cuatro piezas comunes: `pared`, `hueco`, `transporte` y `piedras`.
- Tres modos de responder golpeando: elegir uno, golpear en orden y golpes que suman.
- Cada mundo solo aporta la lógica, el dibujo y las dos pistas.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** pasar los retos de los mundos 1 a 3 a las piezas: funcionan y están publicados.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: contrato común de las cuatro piezas y los tres modos.

## Impact

**Compartido** (spec `world-isolation`): carpeta nueva `src/game/challenges/pieces/` y `src/learning/challenges/ladder.ts`. Los retos de los mundos 1 a 3 no cambian.

**Rendimiento** (spec `performance`): afecta. Las piezas se hornean y no crean objetos en `update`.

**Depende de** `altas-por-mundo`.
