# Tasks

## 1. Lógica (rama `comun-4-12`, contra `dev`)

- [x] 1.1 Tipos `operation` y `word` y campo `quizSkills` en `WorldDef`. Verificar con `npm run build` y con las pruebas de los mundos 1 a 3 sin cambios.
- [x] 1.2 `src/learning/quiz/sums.ts`: sumas, restas, grupos y repartos con semilla. Verificar con `npx vitest run src/learning/quiz/sums.test.ts`: con muchas semillas, nada pasa del tope, no hay restas negativas ni divisiones con resto, y las opciones son distintas.
- [x] 1.3 `src/learning/quiz/words.ts`: listas cerradas de palabras y frases. Verificar con `npx vitest run src/learning/quiz/words.test.ts`: sílabas y palabras dentro del tope de su franja, y cada palabra con su dibujo.

## 2. Pantalla

- [x] 2.1 Dibujo de la operación y de la palabra en `src/game/ui/quiz/skills-art.ts`. Verificar a 844×390 con la operación más larga y la frase más larga: todo cabe y cada respuesta mide al menos 44 px.
- [x] 2.2 Pistas: las cosas que se cuentan y el dibujo de la palabra. Verificar fallando una vez cada pregunta en las franjas de 5 a 6 y de 7 a 8.

- [x] 2.3 Ejemplo visible solo en desarrollo: `__cuentas()` y `__lectura()` en la consola. Verificar con `npm run dev` en las dos franjas.

## 3. Vigilancia

- [x] 3.1 Prueba que recorre todos los mundos, pruebas y franjas: nada de cuentas ni palabras de 3 a 4 años ni en las dos primeras preguntas, y nada que el mundo no admita. Verificar con `npx vitest run src/game/worlds`, con un mundo inventado que falla.
- [x] 3.2 `npm test` y `npm run build` pasan.
