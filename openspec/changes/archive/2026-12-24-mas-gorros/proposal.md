# Proposal

## Why

Los cuatro gorros de pago suman 75 galletas y se tienen todos hacia el nivel 7 del mundo 1. Desde ahí las galletas no sirven para nada, y tampoco hay nada en el mapa que invite a entrar en la tienda.

## What Changes

- **Seis gorros nuevos** con dibujo propio: corona de flores (30), sombrero de paja (35), gorra de capitán (40), cáscara de huevo (45), gorro de cocinero (50) y sombrero de mago (60). Los que había no cambian de precio.
- **La rejilla se adapta al ancho** y, si no caben todos, tiene páginas con flechas grandes. «Sin gorro» pasa a la primera casilla.
- **Aviso en el mapa**: con galletas para un gorro nuevo, el botón de Rufo lleva una galleta y da un saltito.

Habilidad educativa: ninguna nueva.

Rendimiento (spec `performance`): los niveles no cambian. Doce texturas más al arrancar (96 y 320 px de lado) y una sola animación en el mapa.

Aislamiento (spec `world-isolation`): solo toca el motor común. No nombra ningún mundo ni ata gorros a mundos.

**Fuera de alcance:** gafas, colores y capas (siguientes pasos del plan de la tienda).

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `character-wardrobe`: rejilla de 12 casillas que se adapta al ancho, con páginas.
- `world-map`: aviso en el botón de mi personaje.

## Impact

- `src/game/hats.ts` (nuevo), `src/game/ui/shop-grid.ts` (nuevo), `state.ts`, `ui/characters.ts`, `BootScene`, `WardrobeScene`, `MapScene`.
- Seis SVG en `public/assets/svg/`, anotados en `LICENSES.md`.
- Los perfiles guardados siguen valiendo tal cual.
