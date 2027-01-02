# Tasks

Cada grupo es una rama y una PR contra `mundo4`. Los que dicen «en paralelo» se pueden repartir entre agentes en cuanto esté el primer grupo.

## 1. Preparación (después de `reto-tronco`)

- [x] 1.1 Traer `dev` a `mundo4` con los cambios comunes ya fusionados y pasar `trunk` a la pieza `hueco`. Verificar que sus pruebas siguen en verde y que el nivel 1 se juega igual a 844×390.

## 2. Reto B: la puerta de las manos (rama `mundo4-reto-hand-door`, en paralelo)

- [x] 2.1 `src/learning/challenges/hand-door.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/hand-door.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-4/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.
- [x] 2.3 Nivel 2 provisional del borrador con tres puertas, la primera con demostración, para probarlo en la preview. Lo sustituye 10.2. Verificar con `npx vitest run src/game/worlds`.

## 3. Reto C: el mamut (rama `mundo4-reto-mammoth`, en paralelo)

- [x] 3.1 `src/learning/challenges/mammoth.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/mammoth.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-4/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.
- [x] 3.3 Nivel 3 provisional del borrador con tres mamuts, el primero con demostración. Lo sustituye 10.2. Verificar con `npx vitest run src/game/worlds`.

## 4. Reto D: las placas de hielo (rama `mundo4-reto-ice-floes`, en paralelo)

- [x] 4.1 `src/learning/challenges/ice-floes.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/ice-floes.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-4/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.
- [x] 4.3 Nivel 4 provisional del borrador con tres lagos, el primero con demostración. Lo sustituye 10.2. Verificar con `npx vitest run src/game/worlds`.
- [x] 4.4 Crujido del hielo cuando se hunde una placa, con `sinkSfx` de la pieza `piedras`. Verificar pisando una mala a 844×390.

## 5. Novedad: cuevas a oscuras (rama `mundo4-penumbra`, en paralelo)

- [x] 5.1 Lectura, validación y duración de `penumbra` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 5.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.
- [x] 5.3 Nivel 5 provisional del borrador en penumbra, con antorchas y pinturas. Lo sustituye 10.2. Verificar con `npx vitest run src/game/worlds`.

## 6. Enemigos (rama `mundo4-enemigos`, en paralelo)

- [x] 6.1 `icicle`, `cave-bat`, `sabertooth`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 6.2 Niveles 6 y 7 provisionales del borrador, para que salgan los tres. Los sustituye 10.2. Verificar con `npx vitest run src/game/worlds`.
- [x] 6.3 Cría de rinoceronte lanudo y cuervo en lugar del erizo y la abeja, que no son de esta época ni de la nieve. Verificar con `npx vitest run src/game/mechanics` y viéndolos a 844×390.
- [x] 6.4 Dientes de sable más pequeño y más lento, para que un niño lo salte. Verificar con `npx vitest run src/game/mechanics/mundo-4` y saltándolo a 844×390.

## 7. Pruebas de la bandera (ramas `mundo4-pruebas-1` y `mundo4-pruebas-2`, en paralelo)

- [x] 7.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 7.2 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.
- [x] 7.3 Tercera pregunta de lectura (niveles 2, 3 y 10) y de cuentas (4, 9 y 11), con `cuentas-y-lectura-en-la-bandera` ya en `mundo4`. Verificar con Vitest que de 3 a 4 años no aparecen y que nada pasa de 5 ni de 10 en su franja, y fallando una vez cada una a 844×390 para ver su pista.
- [x] 7.4 Niveles 8 a 12 provisionales del borrador, para llegar a todas las pruebas. Los sustituye 10.2. Verificar con `npx vitest run src/game/worlds`.

## 8. Mapa, meta y final (rama `mundo4-mapa`, en paralelo)

- [x] 8.1 Meta `prehistoria-hearth-stones` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 8.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 5.
- [x] 8.3 Escena de la cueva al final de la isla. Verificar que el final de la isla sigue igual si la prehistoria no está abierta.

## 9. Castillo (rama `mundo4-castillo`, después de los retos)

- [x] 9.1 «El gran hogar» con la medalla de la mano. Verificar que siempre da la medalla y que se ve en el selector.

## 10. Contenido (rama `mundo4-niveles`, al final)

- [x] 10.1 Los adornos de los 12 paisajes (su paleta ya está: es la que pinta el mapa). Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 10.2 12 recorridos en `content/levels/prehistoria/` según la tabla de `docs/MUNDO-4.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/prehistoria`.
- [ ] 10.3 Música propia, grieta de hielo y laja de piedra, con las opciones de `musica-y-suelo-por-mundo`. Programado; falta que una persona escuche la melodía. Verificar con `npx vitest run src/game/audio` y escuchando un nivel.
- [x] 10.4 Dificultad creciente: rivales de 2 a 11 y grietas de 0 a 6, con los recorridos 4 a 12 ajustados para que quepan. Verificar con `npx vitest run src/game/worlds` y recorriéndolos en el navegador.

## 11. Comprobación final

- [x] 11.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [x] 11.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas.
- [x] 11.3 `npm test` y `npm run build` pasan.
- [x] 11.4 `risingDifficulty` en el mundo y grado en los cuatro retos. Verificar con `npx vitest run src/learning/challenges src/game/worlds` y con los niveles 1, 9 y 12 en las tres edades.

## 12. Apertura (Rafael, 1-1-2027)

- [x] 12.1 Quitar `devOnly`: el mundo se abre al superar el nivel 12 de la isla, sin atajo por edad. Verificar con `npx vitest run src/game/worlds` y en el navegador, con la versión compilada y un perfil de 8 años: candado con 11 niveles hechos y abierto con 12.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 4 años entiende que el tronco del bloque es el que cae?
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
- Al archivar, el requisito «Apertura de la prehistoria» sustituye a «La prehistoria en construcción», de `reto-tronco`.
