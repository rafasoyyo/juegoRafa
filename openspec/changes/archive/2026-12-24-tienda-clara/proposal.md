# Proposal

## Why

En la tienda de gorros, lo que se puede comprar y lo que no se ven igual de apagados: hay que comparar dos cifras para saberlo, y quien juega aún no lee números grandes. Además, un solo toque gasta las galletas, sin probar antes ni deshacer.

## What Changes

- **Probar antes de comprar**: tocar un gorro que no se tiene se lo pone a Rufo en el escaparate, sin gastar nada. Se compra con un botón grande a sus pies.
- **Se ve lo que alcanza**: los gorros que se pueden comprar van a todo color. En los demás, la píldora del precio se llena según las galletas que hay.
- **Comprar se celebra**: las galletas vuelan al gorro y Rufo salta.
- **Más sitio**: volver y el contador de galletas pasan a lo alto del escaparate; la rejilla ya no roza el botón de listo en tabletas 4:3.

Habilidad educativa: cantidad (cuánto falta para llegar), sin prueba ni respuesta.

Rendimiento (spec `performance`): no toca los niveles. La tienda dibuja lo mismo que antes más una píldora por gorro, y como mucho 8 galletas y 12 destellos durante la compra.

Aislamiento (spec `world-isolation`): solo toca el motor común (`WardrobeScene`, `state.ts`). No nombra ningún mundo.

**Fuera de alcance:** gorros nuevos, cambio de precios, aviso en el mapa, y gafas, colores y capas (siguientes pasos del plan de la tienda).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `character-wardrobe`: probar antes de comprar, precio que se llena, celebración y colocación del escaparate.
- `game-audio`: el «todavía no» suena al intentar comprar sin galletas, no al probar.

## Impact

- `src/game/scenes/WardrobeScene.ts`, `src/game/state.ts` (`savedShare`).
- Sin dependencias, recursos ni cambios en lo que se guarda.
