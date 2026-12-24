# Tasks

## 1. Regla

- [x] 1.1 `answersDuringHelp` y `HELP_SHIELD_MS` en `src/learning/quiz/help.ts`. Verificar con `npm test` (`help.test.ts`).

## 2. Cortar las ayudas

- [x] 2.1 `HelpTrack` y su uso en `ViewBase`. Verificar con `npm test` (`help-track.test.ts`).
- [x] 2.2 Pasar por él la demostración y las pistas de `QuizScene` y de las vistas, con `restoreHelp()` donde la pista mueve algo. Verificar en el navegador a 844×390 que, al cortar la ayuda de cada prueba de los tres mundos, el dibujo queda como antes.
- [x] 2.3 Excepciones: escena del teleférico, cartas a la vista y respuesta del tercer fallo. Verificar en el navegador que un toque en esos momentos no cuenta.

## 3. Cierre

- [x] 3.1 `npm test`, `npm run build` y `openspec validate` pasan.
