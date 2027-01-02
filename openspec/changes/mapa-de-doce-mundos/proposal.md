# Proposal

## Why

El selector está hecho para 4 mundos: con 12 botones no cabe en un móvil. Además, la meta de 12 piezas y el final de cada mundo están escritos a medida en `MapScene`, así que nueve mundos lo tocarían a la vez.

## What Changes

- Selector que se desliza, con el mundo actual centrado.
- Metas del mapa y finales por registro: cada mundo aporta los suyos.
- La última parte de un final, la que abre el mundo siguiente, se ve solo si ese mundo se puede abrir.
- En desarrollo, un mundo cuyo anterior no está en la rama se abre sin candado. También uno en construcción (`devOnly`), aunque el anterior esté.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** cambiar los mapas, las metas o los finales de los mundos 1 a 3.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `world-map`: selector para 12 mundos, registro de metas y finales.
- `world-isolation`: probar un mundo sin tener el anterior.

## Impact

**Compartido** (spec `world-isolation`): `scenes/MapScene.ts`, `story/finale.ts`, `worlds/{types,access,registry}.ts`. Después, ningún mundo los toca.

**Rendimiento** (spec `performance`): afecta poco. Los botones se hornean y solo se dibujan los visibles.

**Depende de** `altas-por-mundo`.
