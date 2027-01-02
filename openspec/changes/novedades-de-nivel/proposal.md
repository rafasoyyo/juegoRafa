# Proposal

## Why

Cada mundo del 4 al 12 trae una novedad de juego: penumbra, bloques que se empujan, dos caminos, surtidores, caballo, alas, cintas y ruedas, gravedad baja y un robot que imita. Hoy todas tendrían que escribirse dentro de `LevelScene`, `validate.ts` y `duration.ts`.

## What Changes

- Un registro de novedades de nivel, cada una con su clave en el JSON del nivel.
- La validación y la duración calculan el salto de cada tramo, en vez de usar una constante.
- Una regla común: ninguna novedad permite saltarse un reto ni deja al zorro atascado.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** programar las nueve novedades, que van en el cambio de cada mundo.

## Capabilities

### New Capabilities

- `level-features`: novedades de juego por nivel, con sus reglas comunes.

### Modified Capabilities

Ninguna.

## Impact

**Compartido** (spec `world-isolation`): `scenes/LevelScene.ts`, `levels/{types,parse,validate,duration,spikes}.ts`. Después, cada novedad vive en archivos de su mundo.

**Rendimiento** (spec `performance`): afecta. Las novedades se llaman en cada fotograma solo en los niveles que las usan y no crean objetos en `update`.

**Depende de** `altas-por-mundo`.
