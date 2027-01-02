# Tasks

Cada grupo es una rama y una PR contra `mundo6`. Los que dicen «en paralelo» se pueden repartir entre agentes en cuanto esté el primer grupo.

## 1. Borrador del mundo (rama `mundo6-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo6` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/roma/index.ts` con `devOnly`, su puerta sin `openAge`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: la legión en filas (rama `mundo6-reto-legion-rows`, en paralelo)

- [x] 2.1 `src/learning/challenges/legion-rows.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/legion-rows.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-6/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: los arcos del acueducto (rama `mundo6-reto-arch-stones`, en paralelo)

- [x] 3.1 `src/learning/challenges/arch-stones.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/arch-stones.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `hueco` y alta en `src/game/mechanics/mundo-6/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 4. Reto C: el carro del mercado (rama `mundo6-reto-market-cart`, en paralelo)

- [x] 4.1 `src/learning/challenges/market-cart.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/market-cart.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-6/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: las losas de la calzada (rama `mundo6-reto-road-slabs`, en paralelo)

- [x] 5.1 `src/learning/challenges/road-slabs.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/road-slabs.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-6/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: dos caminos a la vez (rama `mundo6-caminos`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `caminos` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

## 7. Enemigos (rama `mundo6-enemigos`, en paralelo)

- [x] 7.1 `goose`, `amphora`, `boar`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 7.2 `harbor-rat`, `magpie`, `guard-dog`: igual que 7.1. Verificar además con una prueba que falla si en este mundo sale un enemigo que no sea suyo.

## 8. Pruebas de la bandera (ramas `mundo6-pruebas-1` y `mundo6-pruebas-2`, en paralelo)

- [x] 8.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 8.2 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.

- [x] 8.3 Tercera pregunta de sumar, restar o leer en los niveles 1 a 6 y 8 a 11. Verificar con Vitest, con muchas semillas: una sola solución, sin resultados negativos, nada de esto con 3-4 años, cuentas hasta 10 o hasta 20 y palabras de dos o de tres sílabas como mucho, según la franja; y viendo una de cada clase a 844×390.

## 9. Mapa, meta y final (rama `mundo6-mapa`, en paralelo)

- [x] 9.1 Meta `aqueduct` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 7.

## 10. Castillo (rama `mundo6-castillo`, después de los retos)

- [x] 10.1 «La casa del agua» con la medalla del arco. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo6-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/roma/` según la tabla de `docs/MUNDO-6.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/roma`.
- [ ] 11.3 Música y efectos. Verificar con `npx vitest run src/game/audio` (pasa) y escuchando un nivel (falta: nadie lo ha oído aún).
- [x] 11.4 Escalera de dificultad: rivales y fosos por nivel de `docs/MUNDO-6.md`, y el grado de cada reto. Necesita `escalera-de-dificultad` en `dev`. Verificar con `npx vitest run src/game/worlds`, que comprueba que nada baja y que caben todos los rivales, y jugando los niveles 1, 6 y 12 con perfiles de 4 y de 7 años.

## 12. Comprobación final

- [x] 12.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [x] 12.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas. Hecho en móvil; a 1024×768, el mapa, las 12 pruebas y los niveles 8 y 12.
- [x] 12.3 `npm test` y `npm run build` pasan.

## 13. Amigos y poder (cambio `diversion`)

- [x] 13.1 Doce amigos con su dibujo, sin repetir. Verificar con `npx vitest run src/game/friends`.
- [x] 13.2 Poder `drive`: velocidad, losas y dibujo del carro. Verificar con `npx vitest run src/game/power` y cruzando un foso a 844×390.

## 14. Apertura (Rafael, 1-1-2027)

- [x] 14.1 Quitar `devOnly`: el mundo se abre al superar el nivel 12 de Egipto, sin atajo por edad. Verificar con `npx vitest run src/game/worlds` y en el navegador, con la versión compilada y un perfil de 8 años: candado con 11 niveles hechos y abierto con 12.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 6 años cuenta los grupos de un vistazo o vuelve a contar de uno en uno?
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
