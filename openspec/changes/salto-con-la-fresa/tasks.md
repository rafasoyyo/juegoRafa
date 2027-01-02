# Tasks

## 1. Regla

- [x] 1.1 `boostedJump` y `blocksBoost` en `src/game/power/power.ts`, con la prueba de que ningún salto de fuera llega a lo que corta el paso en los niveles de todos los mundos. Verificar con `npx vitest run src/game/power`.
- [x] 1.2 Uso en `LevelScene.applyJump`. Verificar con `npx tsc --noEmit`.

## 2. Textos

- [x] 2.1 `docs/PROPUESTA.md` y `CHANGELOG.md`. Verificar leyéndolos.

## 3. Comprobación

- [x] 3.1 En el juego a 844×390, medir la carrera y el salto con y sin fresa, el final de la fresa en el suelo y en el aire, y una puerta y un hueco cerrados y resueltos. Verificar que se cumplen los escenarios.
- [x] 3.2 `npm test` y `npm run build` pasan.
