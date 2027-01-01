# Proposal

## Why

Rafael ha escuchado el ensayo de `lalo-lee-la-ayuda` y la voz del dispositivo suena muy robótica. Entre cinco muestras ha elegido la 2, la voz grave de Supertonic.

## What Changes

- Las frases de ayuda de Lalo son audios ya hechos que van con el juego: suenan igual en todos los dispositivos y también sin conexión.
- Una frase que aún no tenga audio, como las de un mundo en construcción, se lee con la voz del dispositivo, como hasta ahora.
- El bocadillo del adulto avisa de que la voz está generada por ordenador, como pide la licencia del modelo.
- El botón «ver otra vez» deja de tapar el texto del bocadillo en las tablets cuadradas.
- No cambian las frases, ni cuándo habla o se calla Lalo.

Habilidad educativa: ninguna nueva.

Rendimiento (spec `performance`): cada frase se descarga y se prepara al salir su pregunta, y solo se guarda la última. Entre 1 y 2 MB más de descarga en total, en segundo plano.

Aislamiento (spec `world-isolation`): el audio se busca por el texto de la frase; ningún archivo común nombra un mundo.

**Fuera de alcance:** voz en otras pantallas y cambiar frases.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `flag-quiz`: la ayuda hablada usa los audios del juego.
- `game-audio`: excepción de la voz de Lalo a los sonidos sintetizados.

## Impact

- `public/assets/voice/` y `public/assets/LICENSES.md`, `scripts/voz-de-lalo/` (lista de frases y generador), `src/game/audio/` (`lalo-clips.ts`, `audio-engine.ts`, `speech.ts`), `src/game/scenes/QuizScene.ts`, `src/game/ui/lalo-bubble.ts` y `CHANGELOG.md`.
