# Proposal

## Why

La categoría de gafas se ve en la tienda, pero solo tiembla. Es el paso 3 del plan de la tienda de Rufo.

## What Changes

- **Cuatro gafas**: redondas (15 galletas), de sol (25), de estrellas (35) y de corazones (45), y la casilla de ir sin gafas.
- **Se llevan a la vez que el gorro** y se ven en todo el juego, con las mismas reglas de probar, comprar y celebrar.
- **Se guardan en el perfil**; los perfiles de antes siguen valiendo y empiezan sin gafas.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): una imagen más que sigue a Rufo en el nivel, sin objetos nuevos por fotograma.

Aislamiento (spec `world-isolation`): solo toca el motor común. No nombra ningún mundo.

**Fuera de alcance:** colores y capas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `character-wardrobe`: categoría de gafas, y lo que se dice de los gorros pasa a valer para cualquier complemento.
- `child-profile`: las gafas compradas y puestas se guardan.

## Impact

- `src/game/outfit.ts` (sustituye a `hats.ts`), `state.ts`, `profile/progress-codec.ts`, `profile/active.ts`, `ui/characters.ts`, `story/prologue.ts` y las escenas que dibujan a Rufo.
- Cuatro SVG en `public/assets/svg/`, anotados en `LICENSES.md`.
