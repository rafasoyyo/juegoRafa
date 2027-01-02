# Proposal

## Why

Si el niño cae en un foso y mantiene pulsada la flecha, Rufo puede quedarse rebotando dentro sin salir. El rebote dura unos 0,56 s, pero las flechas solo se ignoran 0,3 s: en ese momento la velocidad del rebote se cambia por la de correr hacia el foso, y Rufo vuelve a caer en él. Pasa en todos los mundos, y un niño de 4 años juega justo así.

## What Changes

- Las flechas y el salto se ignoran hasta que Rufo aterriza fuera del foso, no solo los primeros 0,3 s.
- Vale para todos los fosos: pinchos, lava, hielo y el agua de los retos.
- No cambia el choque con los enemigos, ni las galletas, ni las estrellas, ni ningún nivel.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): no afecta; es una comparación por fotograma.

Aislamiento (spec `world-isolation`): es una regla común del motor. No nombra ni toca ningún mundo.

**Fuera de alcance:** que Rufo no caiga si el niño mantiene la flecha y no salta. Volverá a caer al llegar al foso, como hasta ahora.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `spike-zones`: el niño recupera el control al aterrizar, no a medio rebote.

## Impact

- `src/game/levels/spikes.ts` y su prueba, `src/game/scenes/LevelScene.ts` y `CHANGELOG.md`.
