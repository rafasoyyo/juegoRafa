# Design

## Context

`QuizScene` tenía un solo indicador, `busy`, para todas las animaciones, y descartaba los toques mientras estaba activo. Las pistas son cadenas de animaciones y esperas repartidas entre la escena y las vistas de `ui/quiz/`, y cada una se limpiaba sola al llegar al final.

## Goals / Non-Goals

**Goals:** que un toque corte cualquier ayuda sin dejar restos en pantalla, con una regla única y probada.

**Non-Goals:** cambiar las ayudas o el número de intentos.

## Decisions

1. **La regla es una función pura**, `answersDuringHelp` (`src/learning/quiz/help.ts`): decide con el tiempo desde el fallo, si la ayuda está bloqueada y si la opción ya no vale. Se prueba sin Phaser.
2. **Cada ayuda anota lo que pone en marcha** en un `HelpTrack` (animaciones, esperas y dibujos sueltos), y cortar es parar y borrar lo anotado. Alternativa descartada: redibujar la pregunta entera, porque volvería a enseñar las cartas de memoria y repetiría trabajo de dibujo en tablets lentas.
3. **Las vistas no cambian de forma de escribirse**: `ViewBase.tween`, `sleep`, `glow` y `temp` anotan solos mientras hay una pista. Lo que la pista mueve o apaga se devuelve en `restoreHelp()`. Al cortar, la promesa de `hint` no se resuelve, así que su código no sigue.
4. **`helpLocked()`** permite a una vista decir que todavía no se puede responder (las cartas a la vista). La escena previa (`intro`) bloquea siempre.

## Risks / Trade-offs

- [Un niño que toca sin mirar gasta antes los intentos] → medio segundo de margen tras cada fallo; la respuesta tras el tercer fallo se sigue viendo entera.
- [Una vista nueva anima su pista con `scene.tweens` y deja restos al cortarse] → el contrato de `hint` en `QuizView` lo dice.
