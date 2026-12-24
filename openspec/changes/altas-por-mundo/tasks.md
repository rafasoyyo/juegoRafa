# Tasks

## 1. Altas por mundo

- [x] 1.1 Retos: juntar las altas de cada mundo en `CHALLENGE_SHAPES` y `CHALLENGE_MECHANICS`. Verificar con `npm run build` quitando una entrada a propósito: falla y dice cuál.
- [x] 1.2 Enemigos: `SPAWNERS`, `REACH` y `ENEMY_VIEWS`. Verificar igual.
- [x] 1.3 Pruebas: `QUIZ_GENERATORS`, `GUIDE_TEXT`, `AREAS`, `QUIZ_VIEWS` y el registro nuevo de dibujos. Verificar con `npx vitest run src/learning/quiz` y viendo una prueba de cada mundo.
- [x] 1.4 Ambientes, efectos y licencias. Verificar con `npx vitest run src/game/levels src/game/audio`.
- [x] 1.5 Archivos vacíos de los mundos 4 a 12. Verificar con `npm run build`.

## 2. Vigilancia

- [x] 2.1 Prueba de claves repetidas y de prefijo en los recursos de los mundos 4 en adelante. Verificar con un caso que falla.
- [x] 2.2 `worlds.test.ts` sin recuentos a mano. Verificar añadiendo un mundo de prueba sin tocar el archivo.

## 3. Comprobación

- [x] 3.1 `npm test` y `npm run build` pasan, y los mundos 1 a 3 se juegan igual: un nivel de cada uno a 844×390, comparado con una captura de antes.
