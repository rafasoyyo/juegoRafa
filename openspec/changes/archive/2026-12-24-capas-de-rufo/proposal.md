# Proposal

## Why

Las capas son la última categoría de la tienda que solo tiembla. Es el paso 5 y último del plan de la tienda de Rufo.

## What Changes

- **Tres capas**: roja (40 galletas), de estrellas (60) y arcoíris (80), y la casilla de ir sin capa.
- **Ondean**: al correr se van hacia atrás, al caer se levantan y, quieto Rufo, cuelgan.
- **Mismas reglas de siempre** para probar, comprar y guardar. Ya no queda ninguna categoría que tiemble.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): una sola imagen más que gira y se estira con Rufo; ni `Graphics` ni objetos nuevos por fotograma. Se mide el nivel con y sin todo puesto.

Aislamiento (spec `world-isolation`): solo toca el motor común. No nombra ningún mundo.

**Fuera de alcance:** que la capa haga volar, planear o cualquier otra ventaja. Es solo adorno.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `character-wardrobe`: categoría de capas, y todas las categorías disponibles.

## Impact

- `src/game/outfit.ts`, `src/game/ui/cape-sway.ts` (nuevo), `ui/characters.ts`, `LevelScene`, `BootScene`, `WardrobeScene`.
- Tres SVG en `public/assets/svg/`, anotados en `LICENSES.md`.
