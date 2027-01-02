# Tasks

Cada grupo es una rama y una PR contra `mundo8`. Los que dicen «en paralelo» se pueden repartir entre agentes en cuanto esté el primer grupo.

## 1. Borrador del mundo (rama `mundo8-borrador`, primero)

- [x] 1.1 Traer `dev` a `mundo8` con los cambios comunes ya fusionados. Verificar con `npm test` y `npm run build`.
- [x] 1.2 `src/game/worlds/caballeros/index.ts` con `devOnly`, su puerta sin `openAge`, un nivel de prueba y su alta en `registry.ts`. Verificar con `npx vitest run src/game/worlds` y abriendo el mundo con `npm run dev`.

## 2. Reto A: el escudo partido (rama `mundo8-reto-split-shield`, en paralelo)

- [x] 2.1 `src/learning/challenges/split-shield.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/split-shield.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 2.2 Vista sobre la pieza `pared` y alta en `src/game/mechanics/mundo-8/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 3. Reto B: el puente levadizo (rama `mundo8-reto-drawbridge`, en paralelo)

- [x] 3.1 `src/learning/challenges/drawbridge.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/drawbridge.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 3.2 Vista sobre la pieza `hueco` y alta en `src/game/mechanics/mundo-8/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 4. Reto C: la tarta del banquete (rama `mundo8-reto-feast-cake`, en paralelo)

- [x] 4.1 `src/learning/challenges/feast-cake.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/feast-cake.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 4.2 Vista sobre la pieza `transporte` y alta en `src/game/mechanics/mundo-8/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 5. Reto D: el tablero gigante (rama `mundo8-reto-giant-board`, en paralelo)

- [x] 5.1 `src/learning/challenges/giant-board.ts` con sus tres franjas. Verificar con `npx vitest run src/learning/challenges/giant-board.test.ts`: con muchas semillas, una sola solución y opciones distintas en cada franja.
- [x] 5.2 Vista sobre la pieza `piedras` y alta en `src/game/mechanics/mundo-8/`. Verificar con `npm run build` y, a 844×390, el acierto, los tres fallos y la demostración, y que no se pasa sin resolver.

## 6. Novedad: tramos a caballo (rama `mundo8-caballo`, en paralelo)

- [x] 6.1 Lectura, validación y duración de `caballo` en la parte pura. Verificar con `npx vitest run src/game/levels`, con un caso mal colocado que falla y dice por qué.
- [x] 6.2 Comportamiento en el juego. Verificar con `npm run dev` a 844×390 la escena de la spec, que no permite saltarse un reto y que se mueve igual a 60 y a 120 Hz.

- [x] 6.3 Anillas de torneo: `ringsFor` con una prueba de que todas se alcanzan a caballo, y las cintas del poste. Verificar además a 844×390 con cero y con todas.

## 7. Enemigos (rama `mundo8-enemigos`, en paralelo)

- [x] 7.1 `dummy`, `hay-bale`, `dragon-kite`: valores, dibujo y alta, con su arte en `LICENSES.md`. Verificar con `npx vitest run src/game/enemies` y viendo cada aviso a 844×390.
- [x] 7.2 `ram`, `dragonfly`, `walking-armor`: igual que 7.1. Verificar además con una prueba que falla si en este mundo sale un enemigo que no sea suyo.

## 8. Pruebas de la bandera (ramas `mundo8-pruebas-1` y `mundo8-pruebas-2`, en paralelo)

- [x] 8.1 Pruebas de los niveles 1 a 6, con generador, texto para el adulto y dibujo. Verificar con sus pruebas de Vitest por franja y en la pantalla de la bandera a 844×390.
- [x] 8.2 Pruebas de los niveles 7 a 11 y el repaso. Verificar igual, y que el repaso no repite prueba.
- [x] 8.3 Terceras preguntas de cuenta y de lectura (niveles 1, 2, 4, 5, 6 y 10) y sus pistas, cuando esté en `dev` el cambio común que las permite. Verificar con Vitest y muchas semillas que las divisiones son exactas, que solo salen las tablas del 2, 3, 4, 5 y 10, que las frases tienen cinco palabras o menos y que de 3 a 4 no hay palabras ni signos; y a 844×390, una de cada clase con su pista.

## 9. Mapa, meta y final (rama `mundo8-mapa`, en paralelo)

- [x] 9.1 Meta `round-table` y mapa de dos pantallas. Verificar con pruebas de 0, 1 y 12 piezas, y que el selector no tapa nada a 844×390.
- [x] 9.2 Final del mundo. Verificar que se ve una vez, se salta tocando y se queda en el paso 2 si falta el mundo 9.

## 10. Castillo (rama `mundo8-castillo`, después de los retos)

- [x] 10.1 «El castillo de la mesa redonda» con la medalla del escudo. Verificar que siempre da la medalla y que se ve en el selector.

## 11. Contenido (rama `mundo8-niveles`, al final)

- [x] 11.1 12 paisajes y la paleta. Verificar con `npx vitest run src/game/levels/ambients.test.ts` y una captura de cada uno.
- [x] 11.2 12 recorridos en `content/levels/caballeros/` según la tabla de `docs/MUNDO-8.md`, con una prueba propia que compara retos, paisajes y novedades con ella. Verificar con `npx vitest run src/game/worlds/caballeros`.
- [ ] 11.3 Música y efectos. Verificar con `npx vitest run src/game/audio` y escuchando un nivel.
- [ ] 11.4 Escalera de dificultad: rivales y fosos por nivel de `docs/MUNDO-8.md`, y el grado de cada reto. Necesita `escalera-de-dificultad` en `dev`. Verificar con `npx vitest run src/game/worlds`, que comprueba que nada baja y que caben todos los rivales, y jugando los niveles 1, 6 y 12 con perfiles de 4 y de 7 años.

- [x] 11.5 Doce amigos, el escudo que rebota y el paisaje que responde al dedo. Verificar con `npx vitest run src/game/friends src/game/power` y viendo el rebote en un nivel.

## 12. Comprobación final

- [x] 12.1 Presupuesto de `performance` en el nivel más largo y en uno con la novedad, con la CPU frenada ×4. Verificar anotando media y percentil 95 en la PR.
- [ ] 12.2 Recorrido completo del mundo y del castillo a 844×390 y a 1024×768 en las tres franjas de edad. Verificar con capturas.
- [x] 12.3 `npm test` y `npm run build` pasan.

## Notas al programar (2 de enero de 2027)

- Se hizo en una sola rama y una sola PR, no en una por grupo.
- 11.3: la música y los efectos están y pasan sus pruebas; falta que alguien los escuche.
- 12.1, a 844×390 con la CPU frenada ×4 (media y percentil 95 por fotograma): nivel 12, 9,0 y 11,2 ms; nivel 10, 8,4 y 10,5 ms; nivel 5, 7,5 y 9,6 ms. El nivel 12 de Roma, en la misma máquina: 8,4 y 10,4 ms.
- 11.4 y 12.2: los retos, el caballo, los rivales, las pruebas, el mapa, el final y el castillo se comprobaron por partes, colocando a Rufo en cada sitio, no jugando cada nivel de principio a fin. Las pruebas automáticas de la escalera pasan; falta jugar los niveles enteros.
- Los audios de Lalo de las 13 frases nuevas están hechos con `scripts/voz-de-lalo/generar.py` y comprobados con la transcripción del propio guion; falta que alguien los escuche.

## 13. Apertura (Rafael, 2-1-2027)

- [x] 13.1 Quitar `devOnly`: el mundo se abre al superar el nivel 12 de los árabes, sin atajo por edad. Verificar con `npx vitest run src/game/worlds` y en el navegador, con la versión compilada y un perfil de 8 años: candado con 11 niveles hechos y abierto con 12.

## Workflow follow-up

- Hacer la prueba con niños del reto A antes de cerrar los valores: ¿Un niño de 5 años ve que las partes tienen que ser iguales o le basta con que haya dos?
- Sincronizar y archivar el cambio cuando el mundo esté fusionado.
