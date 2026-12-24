# Proposal

## Why

Si el juego se congela un instante mientras Rufo cae, puede acabar hundido en el suelo, sin poder salir. La física avanza de una vez todo el tiempo del parón: en ese salto Rufo llega al borde inferior del mundo, y el motor lo empuja hacia abajo en vez de devolverlo arriba. Por lo mismo puede atravesar las plataformas, que son más finas. Ya ocurría antes de la tienda de Rufo: producción tiene el mismo fallo.

## What Changes

- **La física del nivel avanza en pasos cortos**: un fotograma largo se reparte en varios pasos, de modo que Rufo nunca cae en un paso más de lo que mide el cuerpo de una plataforma.
- A 60 Hz o más nada cambia: cada fotograma sigue siendo un solo paso.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): sin coste a 60 Hz o más. En un fotograma lento se repite solo el paso de física, no el dibujo ni la lógica. Se mantiene el paso variable (`fixedStep: false`).

Aislamiento (spec `world-isolation`): solo toca el motor común. No nombra ningún mundo.

**Fuera de alcance:** evitar los parones, y cambiar la velocidad, el salto o la gravedad de Rufo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `platformer-level`: requisito nuevo de suelo firme aunque el juego se congele.

## Impact

- `src/game/physics-steps.ts` (nuevo), `src/game/level-course.ts` y `LevelScene`.
