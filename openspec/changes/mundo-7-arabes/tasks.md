# Tasks

Cada grupo es una rama y una PR contra `mundo7`. Al programarlo se hizo todo en una sola PR, como el mundo 6. Los que dicen «en paralelo» se pueden repartir entre agentes en cuanto esté el primer grupo.

## 1. Borrador del mundo (rama `mundo7-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo7` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/arabes/index.ts` con `devOnly`, su puerta sin `openAge`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: la balanza del zoco (rama `mundo7-reto-souk-scale`, en paralelo)

- [x] 2.1 `src/learning/challenges/souk-scale.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/souk-scale.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `hueco` y alta en `src/game/mechanics/mundo-7/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: la puerta de las monedas (rama `mundo7-reto-coin-gate`, en paralelo)

- [x] 3.1 `src/learning/challenges/coin-gate.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/coin-gate.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-7/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 4. Reto C: la caravana (rama `mundo7-reto-caravan`, en paralelo)

- [x] 4.1 `src/learning/challenges/caravan.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/caravan.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-7/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: los azulejos de la fuente (rama `mundo7-reto-fountain-tiles`, en paralelo)

- [x] 5.1 `src/learning/challenges/fountain-tiles.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/fountain-tiles.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-7/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: surtidores que elevan (rama `mundo7-surtidores`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `surtidores` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

## 7. Enemigos (rama `mundo7-enemigos`, en paralelo)

- [x] 7.1 `scorpion`, `brazier`, `falcon`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 7.2 `jerboa`, `locust`, `water-peacock`: igual que 7.1. Verificar además con una prueba que falla si en este mundo sale un enemigo que no sea suyo.

## 8. Pruebas de la bandera (ramas `mundo7-pruebas-1` y `mundo7-pruebas-2`, en paralelo)

- [x] 8.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. La tercera pregunta del 3 es de leer y las del 4 y el 5, cuentas escritas, desde los 5 años. Verificar con sus pruebas de Vitest por franja (con 3-4 años, sin palabras ni signos) y en la pantalla de la bandera a 844×390, con sus pistas.
- [x] 8.2 Pruebas de los niveles 7 a 11 y el repaso. La tercera pregunta del 7 es de leer desde los 5 años. Verificar igual, y que el repaso no repite prueba ni lleva más de una pregunta de cuentas escritas o de leer.

## 9. Mapa, meta y final (rama `mundo7-mapa`, en paralelo)

- [x] 9.1 Meta `arabes-star` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 8.

## 10. Castillo (rama `mundo7-castillo`, después de los retos)

- [x] 10.1 «La casa de los sabios» con la caravana de madera y la medalla de la estrella de azulejos. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo7-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/arabes/` según la tabla de `docs/MUNDO-7.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/arabes`.
- [ ] 11.3 Música y efectos. Verificar con `npx vitest run src/game/audio` y escuchando un nivel. (Pasan las pruebas; falta que alguien la escuche.)
- [x] 11.4 Escalera de dificultad: rivales y fosos por nivel de `docs/MUNDO-7.md`, y el grado de cada reto. Necesita `escalera-de-dificultad` en `dev`. Verificar con `npx vitest run src/game/worlds`, que comprueba que nada baja y que caben todos los rivales, y jugando los niveles 1, 6 y 12 con perfiles de 4 y de 7 años.

## 11b. Diversión y variedad (2 de enero de 2027)

- [x] 11b.1 Cuerdas que suenan (`melodia`) en los 12 niveles. Verificar con `npx vitest run src/game/mechanics/mundo-7/melody.test.ts src/game/worlds/arabes`, que comprueba que ninguna melodía se repite.
- [x] 11b.2 Poder del azulejo mágico. Verificar con `npx vitest run src/game/power` y subiendo tres azulejos a 844×390.
- [x] 11b.3 Los 12 amigos. Verificar con `npx vitest run src/game/friends src/game/worlds` y con sus dibujos a la vista.
- [x] 11b.4 Pruebas que se mueven o se tocan. Verificar en la bandera de los niveles 1, 4, 5, 7, 8 y 10, con un acierto y dos fallos en cada una.
- [x] 11b.5 Audios de Lalo para las frases nuevas. Verificar con `npx vitest run src/game/audio/lalo-clips.test.ts`.

## 12. Comprobación final

- [x] 12.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [x] 12.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas.
- [x] 12.3 `npm test` y `npm run build` pasan.

## 13. Apertura (Rafael, 2-1-2027)

- [x] 13.1 Quitar `devOnly`: el mundo se abre al superar el nivel 12 de Roma, sin atajo por edad. Verificar con `npx vitest run src/game/worlds` y en el navegador, con la versión compilada y un perfil de 8 años: candado con 11 niveles hechos y abierto con 12.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 5 años ve que la balanza se iguala o solo prueba pesas?
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
