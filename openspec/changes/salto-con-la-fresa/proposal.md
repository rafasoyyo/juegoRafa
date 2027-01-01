# Proposal

## Why

La fresa hoy solo protege: Rufo brilla y los enemigos no le pinchan, pero corre y salta igual que siempre. Rafael quiere que comerla se note al jugar y sea más divertida.

## What Changes

- Mientras dura la fresa (8 s), Rufo corre a 1,25 veces su velocidad normal y salta 1,5 veces su altura normal.
- Cerca de un reto sin resolver, Rufo corre y salta como siempre, aunque siga brillando y siga sin pincharse. Con el salto de la fresa se pasarían por encima las puertas y los huecos.
- El cambio de carrera y salto se hace al pisar: un salto empezado con la fresa acaba entero aunque la fresa termine en el aire.
- No cambian la duración, el brillo, la protección, las galletas ni las estrellas. Tampoco cambia ningún nivel: todo sigue siendo alcanzable sin la fresa.

Habilidad educativa: ninguna.

Rendimiento (spec `performance`): no afecta. Es una comprobación al pisar mientras dura la fresa, sin dibujos nuevos y sin crear objetos en cada fotograma.

Aislamiento (spec `world-isolation`): es una regla común del motor. Usa la zona que ya declara cada tipo de reto, sin nombrar mundos ni tipos.

**Fuera de alcance:** otros poderes, niveles que necesiten la fresa, y agrandar las puertas y los huecos de los mundos hechos.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `power-fruit`: la fresa también hace correr y saltar más, sin que sirva para saltarse un reto.

## Impact

- `src/game/power/power.ts` y su prueba, `src/game/scenes/LevelScene.ts`, `docs/PROPUESTA.md` y `CHANGELOG.md`.
