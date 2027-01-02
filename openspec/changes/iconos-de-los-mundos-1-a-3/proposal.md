# Proposal

## Why

En el selector del mapa, los mundos 4 en adelante llevan un dibujo de su mundo, pero los tres primeros llevan símbolos de lo que se aprende (`123`, un marco de diez y dos formas). No se reconoce en ellos el arcoíris, el río ni la isla, y Rafael pide que sigan el estilo de los demás.

## What Changes

- Mundo 1: un arcoíris entre dos nubes, en lugar de `123`.
- Mundo 2: un río que baja de la montaña, en lugar del marco de diez.
- Mundo 3: un dinosaurio de cuello largo con su volcán, en lugar del triángulo y el círculo.
- Los tres se ven también en las pestañas del álbum de amigos, que usa el mismo botón.
- Se quitan los dos dibujos que ya no se usan (`icon-shapes` e `icon-ten-frame`).

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): no afecta. Son tres SVG pequeños que se cargan al arrancar en lugar de dos, y los botones se siguen horneando.

Aislamiento (spec `world-isolation`): cada icono es una opción del `WorldDef` de su mundo. Fuera de las carpetas de los mundos solo se toca `src/game/scenes/BootScene.ts`, que carga los iconos comunes.

**Fuera de alcance:** los iconos de los mundos 4 en adelante, los colores de los botones y los mapas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `world-map`: los tres primeros botones del selector.
- `visual-style`: `123` deja de ser una excepción a «sin texto que leer».

## Impact

- `src/game/worlds/{arcoiris,rio,isla}/index.ts`, `src/game/scenes/BootScene.ts`, `src/game/worlds/worlds.test.ts`, `public/assets/`, `docs/MUNDO-{1,2,3}.md` y `CHANGELOG.md`.
- Los deltas de «Selector de mundos» y «Sin texto que leer» parten de los de `mapa-de-doce-mundos` y `cuentas-y-lectura-en-la-bandera`: este cambio se archiva después de esos dos.
