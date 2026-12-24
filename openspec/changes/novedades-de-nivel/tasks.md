# Tasks

## 1. Parte pura

- [ ] 1.1 `JumpProfile` en validación, duración y pinchos. Verificar que los 36 niveles dan los mismos resultados.
- [ ] 1.2 Registro con `parse`, `validate`, `duration` y `jumpAt`. Verificar con una novedad de prueba bien y mal colocada.

## 2. Parte de juego

- [ ] 2.1 Ganchos en `LevelScene`. Verificar con la novedad de prueba a 844×390 y a 60 y 120 Hz.
- [ ] 2.2 Repaso del contrato con las nueve novedades, anotado en `design.md`. Verificar que ninguna necesita tocar la escena.
- [ ] 2.3 Medir el nivel más largo con la CPU frenada ×4. Verificar que cumple `performance`.

## 3. Comprobación

- [ ] 3.1 `npm test` y `npm run build` pasan, y los mundos 1 a 3 se juegan igual: un nivel de cada uno a 844×390, comparado con una captura de antes.
