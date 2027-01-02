# Tasks

Programado entero en una sola rama el 2 de enero de 2027; las ramas de cada grupo eran el reparto previsto.

## 1. Borrador del mundo (rama `mundo9-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo9` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/renacimiento/index.ts` con su puerta sin `openAge` ni `devOnly`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: el taller de pintura (rama `mundo9-reto-paint-studio`, en paralelo)

- [x] 2.1 `src/learning/challenges/paint-studio.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/renacimiento.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-9/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: el puente del espejo (rama `mundo9-reto-mirror-bridge`, en paralelo)

- [x] 3.1 `src/learning/challenges/mirror-bridge.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/renacimiento.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `hueco` y alta en `src/game/mechanics/mundo-9/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 4. Reto C: la máquina voladora (rama `mundo9-reto-flying-machine`, en paralelo)

- [x] 4.1 `src/learning/challenges/flying-machine.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/renacimiento.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-9/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: los lienzos (rama `mundo9-reto-canvases`, en paralelo)

- [x] 5.1 `src/learning/challenges/canvases.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/renacimiento.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-9/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: planear con alas de tela (rama `mundo9-alas`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `alas` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

## 7. Enemigos (rama `mundo9-enemigos`, en paralelo)

- [x] 7.1 `pigeon`, `paint-pot`, `clock-lion`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 7.2 `lizard`, `air-screw`, `roof-cat`: igual que 7.1. Verificar además con una prueba que falla si en este mundo sale un enemigo que no sea suyo.

## 8. Pruebas de la bandera (ramas `mundo9-pruebas-1` y `mundo9-pruebas-2`, en paralelo)

- [x] 8.1 Cuentas y frases en `src/learning/quiz/worlds/mundo-9/`. Verificar con Vitest y muchas semillas: límites respetados, repartos exactos, una sola respuesta correcta, frases de cinco palabras como mucho y un dibujo de pista por cada texto.
- [x] 8.2 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 8.3 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.
- [x] 8.4 Tercera pregunta de cuentas o de lectura en las pruebas y edades de la tabla. Verificar con Vitest que de 3 a 4 años no sale ninguna y que las dos primeras nunca lo son, y a 844×390 que la frase más larga cabe.

## 9. Mapa, meta y final (rama `mundo9-mapa`, en paralelo)

- [x] 9.1 Meta `renacimiento-notebook` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 10.

## 10. Castillo (rama `mundo9-castillo`, después de los retos)

- [x] 10.1 «El taller de la inventora» con la medalla del ala. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo9-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/renacimiento/` según la tabla de `docs/MUNDO-9.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/renacimiento`.
- [ ] 11.3 Música y efectos. Verificar con `npx vitest run src/game/audio` y escuchando un nivel.
- [x] 11.4 Escalera de dificultad: rivales y fosos por nivel de `docs/MUNDO-9.md`, y el grado de cada reto. Necesita `escalera-de-dificultad` en `dev`. Verificar con `npx vitest run src/game/worlds`, que comprueba que nada baja y que caben todos los rivales, y jugando los niveles 1, 6 y 12 con perfiles de 4 y de 7 años.

## 12. Diversión: amigos, poder y voz

- [x] 12.1 Poder `paint` con su pincel y los retratos. Verificar con `npx vitest run src/game/power` y tocando a un rival con el pincel a 844×390.
- [x] 12.2 Los 12 amigos en `scripts/make-friends.mjs` y sus matas. Verificar con `npx vitest run src/game/friends` y abriendo una mata.
- [x] 12.3 Bocetos que se pintan y el principio del nivel 1. Verificar a 844×390.
- [x] 12.4 Audios de la ayuda de Lalo. Verificar con `npx vitest run src/game/audio/lalo-clips.test.ts`.

## 13. Comprobación final

- [x] 13.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [x] 13.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas.
- [x] 13.3 `npm test` y `npm run build` pasan.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 6 años sabe qué color falta o prueba los tres botes?
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
