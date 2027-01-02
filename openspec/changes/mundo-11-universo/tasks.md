# Tasks

Cada grupo es una rama y una PR contra `mundo11`. Los que dicen «en paralelo» se pueden repartir entre agentes en cuanto esté el primer grupo.

## 1. Borrador del mundo (rama `mundo11-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo11` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/universo/index.ts` con su puerta sin `openAge` ni `devOnly`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: el robot de las flechas (rama `mundo11-reto-arrow-robot`, en paralelo)

- [x] 2.1 `src/learning/challenges/arrow-robot.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/arrow-robot.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-11/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: las luces de la nave (rama `mundo11-reto-ship-lights`, en paralelo)

- [x] 3.1 `src/learning/challenges/ship-lights.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/ship-lights.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-11/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 4. Reto C: la lanzadera (rama `mundo11-reto-shuttle`, en paralelo)

- [x] 4.1 `src/learning/challenges/shuttle.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/shuttle.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-11/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: saltos entre asteroides (rama `mundo11-reto-asteroids`, en paralelo)

- [x] 5.1 `src/learning/challenges/asteroids.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/asteroids.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-11/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: gravedad baja (rama `mundo11-gravedad`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `gravedad` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

## 7. Enemigos (rama `mundo11-enemigos`, en paralelo)

- [x] 7.1 `satellite`, `meteor`, `patrol-bot`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 7.2 `cargo-rover`, `eye-probe`, `little-comet`: igual que 7.1. Verificar además con una prueba que falla si en este mundo sale un enemigo que no sea suyo.

## 8. Pruebas de la bandera (ramas `mundo11-pruebas-1` y `mundo11-pruebas-2`, en paralelo)

- [x] 8.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 8.2 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.
- [x] 8.3 Preguntas de calcular y de leer de los niveles 1, 3, 5, 6, 8 y 9, después de 8.1 y 8.2, con su ayuda del segundo fallo. Verificar con Vitest, con muchas semillas: como mucho una por prueba, siempre la tercera, ninguna de 3 a 4 años, sin × ni ÷ antes de los 7, divisiones exactas, límites de números y una sola solución; y a 844×390, que las frases caben y se leen.

## 9. Mapa, meta y final (rama `mundo11-mapa`, en paralelo)

- [x] 9.1 Meta `constellation` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 12.

## 10. Castillo (rama `mundo11-castillo`, después de los retos)

- [x] 10.1 «El observatorio de las estrellas» con la medalla del cohete. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo11-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/universo/` según la tabla de `docs/MUNDO-11.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/universo`.
- [ ] 11.3 Música y efectos. Verificar con `npx vitest run src/game/audio` y escuchando un nivel. Pendiente: que una persona escuche un nivel.
- [x] 11.4 Escalera de dificultad: rivales y fosos por nivel de `docs/MUNDO-11.md`, y el grado de cada reto. Necesita `escalera-de-dificultad` en `dev`. Verificar con `npx vitest run src/game/worlds`, que comprueba que nada baja y que caben todos los rivales, y jugando los niveles 1, 6 y 12 con perfiles de 4 y de 7 años.

## 12. Amigos, poder, paisaje, traje y voz

- [x] 12.1 Los 12 amigos con `scripts/make-friends.mjs`. Verificar con `npx vitest run src/game/friends` y viendo los dibujos.
- [x] 12.2 Poder `orbit`. Verificar con `npx vitest run src/game/power` y, en un nivel, que atrapa a un rival y lo devuelve.
- [x] 12.3 Lo que suelta cada adorno. Verificar con `npx vitest run src/game/friends src/game/worlds`.
- [x] 12.4 Casco y gafas. Verificar viendo un gorro de la tienda dentro de la burbuja.
- [x] 12.5 Audios de Lalo de las frases nuevas. Verificar con `npx vitest run src/game/audio`.
- [x] 12.6 Asteroides que flotan, constelaciones y despegue. Verificar con `npx vitest run src/game/mechanics/mundo-11`.

## 13. Comprobación final

- [x] 13.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [x] 13.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas. Hecho con un piloto automático: los 12 niveles con 5 y 8 años, seis de ellos con 4, y el castillo con 4, 6 y 8; a 1024×768, solo una muestra de los retos.
- [x] 13.3 `npm test` y `npm run build` pasan.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 4 años entiende que la flecha mueve al robot?
- Publicar el mundo 10 antes que este o a la vez: sin él, el 11 se queda con candado.
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
