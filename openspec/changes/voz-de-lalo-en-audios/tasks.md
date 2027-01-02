# Tasks

## 1. Audios

- [x] 1.1 Lista de frases y generador en `scripts/voz-de-lalo/`. Verificar con `npx vitest run src/game/audio/lalo-clips.test.ts`.
- [x] 1.2 Audios en `public/assets/voice/` y su línea en `LICENSES.md`. Verificar transcribiéndolos y comparando con el texto.

## 2. Juego

- [x] 2.1 `lalo-clips.ts` y su uso en el motor de audio, con la voz del dispositivo de reserva. Verificar en 3.1.
- [x] 2.2 Aviso en el bocadillo y nota en `CHANGELOG.md`. Verificar en una captura a 844×390.

## 3. Comprobación

- [x] 3.1 En el juego: suena el audio, se calla al responder y al silenciar, y sin audio habla el dispositivo. Verificar con el registro de llamadas.
- [x] 3.2 `npm test` y `npm run build` pasan.

## 4. Bocadillo y mundo 6

- [x] 4.1 Ancho del bocadillo y tamaño del texto en `lalo-bubble.ts`. Verificar midiendo todos los textos a 844×390, 1024×768 y 1180×820: ninguno llega al botón.
- [x] 4.2 Audios de las frases del mundo 6. Verificar transcribiéndolos.
