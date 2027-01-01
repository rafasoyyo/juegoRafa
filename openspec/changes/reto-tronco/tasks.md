# Tasks

## 1. Preparación

- [x] 1.1 Traer a la rama `dev` y las piezas comunes (PR 72 a 78). Verificar que `BRIDGE_GAP` vale 4,5 y que `npm test` y `npm run build` pasan antes de empezar.

## 2. Lógica pura

- [x] 2.1 `src/learning/challenges/trunk.ts`: ancho de 3 o 4 manos, largos por franja, desplazamientos e índice correcto, con semilla. Verificar con `npx vitest run src/learning/challenges/trunk.test.ts`: en cada franja y con muchas semillas, un solo tronco justo, largos distintos, proporción de 1,6 o más para los pequeños, y que el justo es a veces el corto y a veces el largo.

## 3. Datos y geometría

- [x] 3.1 Tipo `trunk` en `levels/types.ts`, con su zona y su tiempo de calma en `CHALLENGE_SHAPES`. Verificar con `npx vitest run src/game/levels`, con una prueba de un escalón dentro de la zona que falla y nombra el reto.
- [x] 3.2 Prueba en `worlds/prehistoria/prehistoria.test.ts` de que ni el barranco de 3 manos ni el de 4 se saltan, desde el suelo y desde el bloque más cercano. Verificar con `npx vitest run src/game/worlds/prehistoria`.

## 4. Sonido

- [x] 4.1 Efectos de madera y de palmo, este con su índice cada vez más agudo. Verificar con `npx vitest run src/game/audio`.

## 5. Vista del reto

- [x] 5.1 `mechanics/mundo-4/trunk-view.ts` sobre la pieza `hueco`: barranco con muescas y nieve al fondo, cartel y bloques con troncos, todo horneado, y su entrada en `CHALLENGE_MECHANICS` con el planificador que alterna anchos. Verificar con `npm run build` y `npx vitest run src/game/worlds/isolation.test.ts`.
- [x] 5.2 Acierto (rueda, encaja y cierra el hueco), los tres fallos y la demostración, con las huellas en reserva. Verificar tras 6.1 con `npm run dev` a 844×390, en las tres franjas de edad.

## 6. Borrador del mundo

- [x] 6.1 `worlds/prehistoria/index.ts` con `devOnly` y sin `openAge`, `content/levels/prehistoria/nivel-1.json` con tres troncos (el primero, demostración), alta en `registry.ts` y pruebas que enumeran mundos y tipos al día. Verificar con `npx vitest run src/game/worlds`.
- [x] 6.2 Prueba de acceso: en publicado, `soon` también con 8 años y la isla hecha; en desarrollo y en las previews, `open` sin la isla; sin `devOnly`, `locked` sin la isla y `open` con ella. Verificar con `npx vitest run src/game/worlds/prehistoria`.

## 7. Comprobación final

- [x] 7.1 Nivel 1 completo a 844×390 y a 1024×768: bloques, cartel y barranco se ven sin que los tapen los controles, el barranco no se salta y caer no quita galletas. Verificar con capturas del navegador emulado.
- [x] 7.2 Presupuesto de `performance` en el nivel 1 con la CPU frenada ×4: media de 20 ms o menos y percentil 95 de 33 ms o menos. Verificar anotando las dos cifras en la PR.
- [x] 7.3 `npm test` y `npm run build` pasan.

## Workflow follow-up

- Archivar el cambio cuando Rafael dé por buena la PR.
- Hacer la prueba con niños del reto A (★ de `docs/MUNDO-4.md`) antes de proponer el reto B.
