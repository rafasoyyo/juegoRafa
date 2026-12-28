# Proposal

## Why

La prehistoria pide su propia música, grietas de hielo, lajas de piedra y un crujido al hundirse una placa. El motor solo tiene una melodía de nivel para todos los mundos, fosos de pinchos o de lava, plataformas de tronco o de nube y un único aviso de fallo en las piedras. Los mundos 5 a 12 van a necesitar lo mismo.

## What Changes

- Un mundo puede dar de alta melodías y elegir la de sus niveles con `music` en su definición.
- Un paisaje puede llevar fosos de hielo (`pit: 'ice'`) y plataformas de piedra (`platform: 'slab'`).
- Un reto de la pieza `piedras` puede añadir un efecto a la piedra que se hunde (`sinkSfx`).

Sin estas opciones todo queda como está: los mundos 1 a 3 no cambian.

Habilidad educativa: ninguna; prepara el motor.

**Fuera de alcance:** la melodía y los paisajes de la prehistoria, que van en `mundo-4-prehistoria`, y una música de mapa por mundo.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `game-audio`: melodía de nivel por mundo.
- `platformer-level`: grietas de hielo y lajas de piedra.
- `course-challenges`: efecto propio de la piedra que se hunde.

## Impact

**Compartido** (spec `world-isolation`): `audio/score.ts`, `mechanics/{kinds,data,entry}.ts` y los dos archivos de cada `mundo-N/`, `worlds/types.ts`, `levels/ambients.ts`, `ui/widgets.ts`, `challenges/pieces/piedras.ts` y `scenes/LevelScene.ts`. Ninguno nombra un mundo.

**Rendimiento** (spec `performance`): los dos dibujos nuevos se hornean una vez, como los demás.
