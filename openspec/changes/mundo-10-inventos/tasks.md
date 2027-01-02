# Tasks

Al final se programa entero en una sola rama, con una PR contra `mundo10`.

## 1. Borrador del mundo (rama `mundo10-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo10` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/inventos/index.ts` con su puerta sin `openAge` ni `devOnly`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: los engranajes (rama `mundo10-reto-gears`, en paralelo)

- [x] 2.1 `src/learning/challenges/gears.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/gears.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-10/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: el puente de la luz (rama `mundo10-reto-light-bridge`, en paralelo)

- [x] 3.1 `src/learning/challenges/light-bridge.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/light-bridge.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `hueco` y alta en `src/game/mechanics/mundo-10/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 4. Reto C: el tren de vapor (rama `mundo10-reto-steam-train`, en paralelo)

- [x] 4.1 `src/learning/challenges/steam-train.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/steam-train.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-10/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: la cinta de la fábrica (rama `mundo10-reto-factory-belt`, en paralelo)

- [x] 5.1 `src/learning/challenges/factory-belt.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/factory-belt.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-10/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: cintas y ruedas en marcha (rama `mundo10-cintas`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `cintas` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.3 Relojes con campana y la maquinista. Verificar con sus pruebas (uno por nivel, con su hora) y viéndolos a 844×390.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

## 7. Enemigos (rama `mundo10-enemigos`, en paralelo)

- [x] 7.1 `steam-cart`, `valve`, `drop-hammer`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 7.2 `windup-mouse`, `lamp-moth`, `iron-bull`: igual que 7.1. Verificar además con una prueba que falla si en este mundo sale un enemigo que no sea suyo.

## 8. Pruebas de la bandera (ramas `mundo10-pruebas-1` y `mundo10-pruebas-2`, en paralelo)

- [x] 8.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 8.2 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.

- [x] 8.3 Preguntas de leer y calcular de los niveles 2, 3, 4, 8, 9, 10 y 11, con su pista dibujada. Verificar con Vitest y muchas semillas: una sola solución, divisiones exactas de las tablas permitidas, solo en la tercera pregunta, nada de leer ni calcular de 3 a 4 años; y que los textos se leen enteros a 844×390.

## 9. Mapa, meta y final (rama `mundo10-mapa`, en paralelo)

- [x] 9.1 Meta `clock` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 11.

## 10. Castillo (rama `mundo10-castillo`, después de los retos)

- [x] 10.1 «La torre del reloj» con la medalla del engranaje. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo10-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/inventos/` según la tabla de `docs/MUNDO-10.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/inventos`.
- [ ] 11.3 Música y efectos. Verificar con `npx vitest run src/game/audio` y escuchando un nivel. Pendiente: que una persona escuche un nivel.
- [x] 11.4 Escalera de dificultad: rivales y fosos por nivel de `docs/MUNDO-10.md`, y el grado de cada reto. Necesita `escalera-de-dificultad` en `dev`. Verificar con `npx vitest run src/game/worlds`, que comprueba que nada baja y que caben todos los rivales, y jugando los niveles 1, 6 y 12 con perfiles de 4 y de 7 años.

## 12. Amigos, poder, paisaje y voz

- [x] 12.1 Los 12 amigos con `scripts/make-friends.mjs`. Verificar con `npx vitest run src/game/friends` y viendo los dibujos.
- [x] 12.2 Poder `magnet`. Verificar con `npx vitest run src/game/power` y, en un nivel, que abre una fila y no toca un reto.
- [x] 12.3 Lo que suelta cada adorno. Verificar con `npx vitest run src/game/friends src/game/worlds`.
- [x] 12.4 Audios de Lalo de las frases nuevas. Verificar con `npx vitest run src/game/audio`.

## 13. Comprobación final

- [x] 13.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [x] 13.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas. Hecho con un piloto automático, que acaba los 12 niveles y el castillo con 4, 6 y 8 años, y con capturas a 844×390 y una muestra a 1024×768.
- [x] 13.3 `npm test` y `npm run build` pasan.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 5 años entiende que un engranaje mueve al siguiente?
- Publicar el mundo 9 antes que este o a la vez: sin él, el 10 se queda con candado.
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
