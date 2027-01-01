# Tasks

Cada grupo es una rama y una PR contra `mundo5`. Los que dicen «en paralelo» se pueden repartir entre agentes en cuanto esté el primer grupo.

## 1. Borrador del mundo (rama `mundo5-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo5` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/egipto/index.ts` con `devOnly`, su puerta sin `openAge`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: la puerta de los signos (rama `mundo5-reto-sign-door`, en paralelo)

- [x] 2.1 `src/learning/challenges/sign-door.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/sign-door.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-5/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: el puente de los escribas (rama `mundo5-reto-scribe-bridge`, en paralelo)

- [x] 3.1 `src/learning/challenges/scribe-bridge.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/scribe-bridge.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `hueco` y alta en `src/game/mechanics/mundo-5/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3 bis. Grado de los retos

- [x] 3.3 Con `escalera-de-dificultad` ya en `dev`: grados 1, 2 y 3 en `sign-door` y `scribe-bridge`; los retos C y D nacen ya con ellos. Verificar con Vitest y muchas semillas que cada grado respeta los valores de `docs/MUNDO-5.md`.

## 4. Reto C: la barca del Nilo (rama `mundo5-reto-nile-boat`, en paralelo)

- [x] 4.1 `src/learning/challenges/nile-boat.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/nile-boat.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-5/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: las losas del templo (rama `mundo5-reto-temple-slabs`, en paralelo)

- [x] 5.1 `src/learning/challenges/temple-slabs.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/temple-slabs.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-5/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: bloques que se empujan (rama `mundo5-empujables`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `empujables` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

## 7. Enemigos (rama `mundo5-enemigos`, en paralelo)

- [x] 7.1 `nile-croc`, `pied-kingfisher`, `scarab`, `cobra`, `dust-devil`, `nile-kite`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.

## 8. Pruebas de la bandera (ramas `mundo5-pruebas-1` y `mundo5-pruebas-2`, en paralelo)

- [x] 8.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 8.2 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.
- [x] 8.3 Tercera pregunta de cuentas o de lectura en los niveles 2, 3, 6, 9, 10 y 11, con su lista de palabras. Verificar con Vitest y muchas semillas: ninguna a los 3-4 años, solo la tercera en las demás franjas, sin pasar de 10 ni de 20 y con una sola solución.

## 9. Mapa, meta y final (rama `mundo5-mapa`, en paralelo)

- [x] 9.1 Meta `pyramid-blocks` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 6.

## 10. Castillo (rama `mundo5-castillo`, después de los retos)

- [x] 10.1 «El taller de la escriba» con la medalla del ojo. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo5-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/egipto/` según la tabla de `docs/MUNDO-5.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/egipto`.
- [ ] 11.3 Música y efectos. Verificar con `npx vitest run src/game/audio` y escuchando un nivel.

## 12. Comprobación final

- [x] 12.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [x] 12.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas.
- [x] 12.3 `npm test` y `npm run build` pasan.

## 13. Apertura (Rafael, 1-1-2027)

- [x] 13.1 Quitar `devOnly`: el mundo se abre al superar el nivel 12 de la prehistoria, sin atajo por edad. Verificar con `npx vitest run src/game/worlds` y en el navegador, con la versión compilada y un perfil de 8 años: candado con 11 niveles hechos y abierto con 12.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 5 años usa la leyenda o elige el dibujo que más le gusta?
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
