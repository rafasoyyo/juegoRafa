# Proposal

## Why

En las preguntas de la bandera, los toques se ignoran mientras Lalo ayuda. Los niños intentan responder enseguida y la pantalla no les hace caso durante unos 2,5 s (hasta 5,6 s), ni siquiera si tocan la respuesta correcta. El bloqueo se puso para que no gastaran intentos sin querer, pero hace que el juego parezca parado.

## What Changes

- **Responder corta la ayuda**: tocar una respuesta durante la demostración o la pista las corta y cuenta como respuesta.
- **Margen de medio segundo** tras un fallo o al aparecer la pregunta, para que tocar muy seguido no gaste los tres intentos.
- **Excepciones**: la escena del teleférico (es la pregunta), las cartas boca arriba de la prueba de memoria (se vería la solución) y la respuesta que se enseña tras el tercer fallo.

Vale para las pruebas de los tres mundos y para las de los que vengan.

Habilidad educativa: ninguna nueva; las pistas y los tres intentos no cambian.

Rendimiento (spec `performance`): no afecta al presupuesto. No hay dibujos nuevos ni trabajo por fotograma; solo se anota lo que cada ayuda pone en marcha para poder pararlo.

Aislamiento (spec `world-isolation`): solo toca el motor común de las pruebas (`QuizScene`, `ui/quiz/`, `learning/quiz/`), porque la regla es la misma en todos los mundos. No nombra ninguno.

**Fuera de alcance:** los retos del recorrido (ya se pueden seguir jugando durante la pista) y acortar o cambiar las ayudas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `flag-quiz`: requisitos nuevos «Responder corta la ayuda» y «Toques que no cortan la ayuda» y ajuste de los que decían que la demostración va antes de poder tocar.

## Impact

- `src/learning/quiz/help.ts` (nuevo), `src/game/ui/quiz/help-track.ts` (nuevo), `src/game/ui/quiz/view.ts` y las vistas con pista propia, `src/game/scenes/QuizScene.ts`.
- `openspec/specs/flag-quiz/spec.md`.
- Sin dependencias nuevas.
