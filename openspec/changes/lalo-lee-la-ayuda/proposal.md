# Proposal

## Why

La ayuda de Lalo en las preguntas de la bandera está escrita y es para el adulto. Un niño que juega solo y no entiende la pregunta no tiene a quién preguntar. Rafael quiere probar que, al tocar al búho, una voz le lea la ayuda.

## What Changes

- Al tocar a Lalo en una pregunta de la bandera o del castillo, además de abrirse el bocadillo del adulto, una voz dice una frase corta para el niño: qué hay que hacer, sin dar la respuesta.
- La frase depende de la pregunta: «¿Dónde hay más?» o «¿Dónde hay menos?», según lo que se pida.
- La voz sigue al cerrar el bocadillo, para oírla mirando la pregunta, y se calla al responder, al salir y con el juego en silencio.
- Tocar a Lalo mientras hace la demostración la corta y abre la ayuda, como ya decía la spec; hasta ahora ese toque se perdía.
- Es un **ensayo** con la voz del propio dispositivo. `docs/PROPUESTA.md` (3.5) pide audios grabados para la versión final, y eso no cambia: el ensayo sirve para decidir si la ayuda hablada funciona y qué frases grabar.

Habilidad educativa: ninguna nueva; más autonomía en todas.

Rendimiento (spec `performance`): sin archivos ni trabajo por fotograma.

Aislamiento (spec `world-isolation`): las pruebas de los mundos 4 en adelante leen la frase de su bocadillo; ningún archivo común nombra un mundo.

Privacidad: solo voces instaladas en el dispositivo; el texto no sale de él ni lleva el nombre del niño.

**Fuera de alcance:** voz grabada, leer la consigna sin que se toque a Lalo, y la voz en los retos del recorrido.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `flag-quiz`: Lalo lee la ayuda en voz alta al tocarlo.

## Impact

- `src/learning/quiz/spoken-help.ts` y `src/game/audio/speech.ts` (nuevos, con sus pruebas), `src/game/audio/audio-engine.ts`, `src/game/scenes/QuizScene.ts` y `CHANGELOG.md`.
