# Tasks

Al final se programa entero en una sola rama, con una PR contra `mundo12`.

## 1. Borrador del mundo (rama `mundo12-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo12` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/ia/index.ts` con su puerta sin `openAge` ni `devOnly`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: enséñale al robot (rama `mundo12-reto-teach-robot`, en paralelo)

- [x] 2.1 `src/learning/challenges/teach-robot.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/teach-robot.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-12/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: ¿Dónde se ha equivocado? (rama `mundo12-reto-fix-robot`, en paralelo)

- [x] 3.1 `src/learning/challenges/fix-robot.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/fix-robot.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `hueco` y alta en `src/game/mechanics/mundo-12/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 4. Reto C: ¿Qué dirá el robot? (rama `mundo12-reto-predict-robot`, en paralelo)

- [x] 4.1 `src/learning/challenges/predict-robot.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/predict-robot.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-12/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: la regla secreta (rama `mundo12-reto-secret-rule`, en paralelo)

- [x] 5.1 `src/learning/challenges/secret-rule.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/secret-rule.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-12/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: el robot que imita (rama `mundo12-companero`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `companero` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

- [x] 6.3 `fotos` en todos los niveles y `despertar` en el 1. Verificar con sus pruebas y, a 844×390, la foto y el despertar.

## 7. Enemigos (rama `mundo12-enemigos`, en paralelo)

- [x] 7.1 `spark`, `lost-drone`, `vacuum-bot`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 7.2 `glitch-bug`, `winged-mail`, `claw-arm`: igual que 7.1. Verificar además con una prueba que falla si en este mundo sale un enemigo que no sea suyo.

## 8. Pruebas de la bandera (ramas `mundo12-pruebas-1` y `mundo12-pruebas-2`, en paralelo)

- [x] 8.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 8.2 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.

- [x] 8.3 Tercera pregunta con cálculo o lectura en los niveles 1, 2, 3, 4, 8, 9 y 11, con `quizSkills` y la lista de palabras, cuando `cuentas-y-lectura-en-la-bandera` esté en `dev`. Verificar con Vitest y muchas semillas: una sola solución, límites de la spec y nada escrito en la franja de 3 a 4; y a 844×390, que las frases caben y que al fallar sale el dibujo.

## 9. Mapa, meta y final (rama `mundo12-mapa`, en paralelo)

- [x] 9.1 Meta `robot-memories` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del viaje. Verificar que se ve una vez y se salta tocando.

## 10. Castillo (rama `mundo12-castillo`, después de los retos)

- [x] 10.1 «El observatorio» con la medalla del robot. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo12-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/ia/` según la tabla de `docs/MUNDO-12.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/ia`.
- [ ] 11.3 (falta que alguien escuche la música) Música y efectos. Verificar con `npx vitest run src/game/audio` y escuchando un nivel.
- [x] 11.4 Escalera de dificultad: rivales y fosos por nivel de `docs/MUNDO-12.md`, y el grado de cada reto. Necesita `escalera-de-dificultad` en `dev`. Verificar con `npx vitest run src/game/worlds`, que comprueba que nada baja y que caben todos los rivales, y jugando los niveles 1, 6 y 12 con perfiles de 4 y de 7 años.

- [x] 11.5 Amigos escondidos, adornos que responden y poder `echo`. Verificar con `npx vitest run src/game/friends src/game/power src/game/touch` y jugando un nivel con el poder.
- [x] 11.6 Voz de Lalo en las 12 pruebas. Verificar con `npx vitest run src/game/audio/lalo-clips.test.ts`.

## 12. Comprobación final

- [x] 12.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [ ] 12.2 (hecho con piloto automático a 844×390, cada nivel en una franja, y vistas sueltas a 1024×768; falta jugarlo a mano y en dispositivos reales) Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas.
- [x] 12.3 `npm test` y `npm run build` pasan.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 5 años dice qué tienen en común los ejemplos o elige la tarjeta que más le gusta?
- El mundo 11 tiene que entrar en `dev` antes o a la vez que este.
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
