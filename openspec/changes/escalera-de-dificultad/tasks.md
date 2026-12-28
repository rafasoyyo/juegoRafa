# Tasks

## 1. Grado de los retos

- [ ] 1.1 Función pura que da el grado de un reto a partir de los recorridos del mundo y del nivel. Verificar con Vitest: 1 en su primer nivel, 3 desde el 10 (desde el 11 si llega en el 9) y 2 en los demás y en el castillo.
- [ ] 1.2 El grado llega al `planner` de las cuatro piezas como dato opcional. Verificar con `npx vitest run src/game/challenges` y que los mundos 1 a 3 sacan los mismos retos con la misma semilla.

## 2. Rivales

- [ ] 2.1 `layoutEnemies` con la franja: cuatro como mucho y sin el rival del nivel 10 con 3-4 años. Verificar con `npx vitest run src/game/enemies`, con muchas semillas, y que los mundos 1 a 3 no cambian.
- [ ] 2.2 Prueba común de rivales propios y de dificultad que no baja, para los mundos desde el 4. Verificar con `npx vitest run src/game/worlds`, con un mundo inventado que baja y falla diciendo en qué nivel.

## 3. Comprobación

- [ ] 3.1 `npm test` y `npm run build` pasan, y un nivel de cada mundo registrado se juega a 844×390 con un perfil de 4 años y otro de 7.
