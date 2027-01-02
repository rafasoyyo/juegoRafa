# Proposal

## Why

La categoría de colores se ve en la tienda, pero solo tiembla. Es el paso 4 del plan de la tienda de Rufo.

## What Changes

- **Cuatro pelajes** además del naranja: chocolate (20 galletas), plata (30), rosa (40) y azul (50).
- **Cambia Rufo entero**: cuerpo, orejas, cola, pies y las piernas al correr, y también su cara en el mapa y en la barra del nivel.
- **Mismas reglas de siempre** para probar, comprar y guardar.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): el color se calcula al entrar en el nivel, no mientras se juega, y solo quedan en memoria las texturas del que lleva puesto.

Aislamiento (spec `world-isolation`): solo toca el motor común. No nombra ningún mundo.

**Fuera de alcance:** capas y teñir los complementos.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `character-wardrobe`: categoría de colores.

## Impact

- `src/game/outfit.ts`, `src/game/ui/fox-colors.ts` (nuevo), `ui/characters.ts`, `LevelScene`, `MapScene`, `WardrobeScene` y la prueba de las huellas.
- Sin recursos nuevos.
