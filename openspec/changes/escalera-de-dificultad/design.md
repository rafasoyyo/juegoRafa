# Design

## Context

`layoutEnemies` elige rivales sin saber la edad. El `planner` de cada pieza de reto recibe la franja y el azar, no el nivel. El tronco del mundo 4 ya facilita el nivel que lo presenta y lo deduce de la demostración.

## Goals / Non-Goals

**Goals:** que subir la dificultad sea un dato, y que una prueba avise si baja.

**Non-Goals:** cambiar los mundos 1 a 3 o adaptar la dificultad a cada niño.

## Decisions

### El grado sale del nivel y del reto

Es 1 en el primer nivel del mundo que lleva ese reto y 3 desde el nivel 10. Un reto que llega en el 9 tiene el grado 3 desde el 11 (siempre pasa un nivel, al menos, en el grado 2). El resto, y el castillo, llevan el 2. Se calcula en una función pura a partir de los recorridos del mundo y llega al `planner` como tercer dato opcional. *Alternativa descartada:* escribirlo a mano en cada JSON, que se olvida y no se puede comprobar.

### Cada mundo lo activa con un dato

`risingDifficulty: true` en su `WorldDef` activa el grado, el tope de 3-4 años y la prueba común. El motor no puede preguntar en qué mundo está (spec `world-isolation`), y un mundo en construcción aún no tiene sus números. La prueba lo exige a todo mundo desde el 4 que ya no lleve `devOnly`. Los mundos 1 a 3 no lo llevan. *Alternativa descartada:* activarlo por la posición en el registro, que haría fallar los borradores.

### El grado cambia lo parecidas que son las respuestas, no la edad

Los límites de números, el número de opciones y las pistas de cada franja no cambian. Así un niño de 4 años nunca recibe lo de 5.

### El tope de 3-4 años va en el reparto de rivales

`layoutEnemies` recibe la franja. En la de 3-4 años corta en cuatro y quita el rival que llega en el nivel 10 o después. Sin franja, que es como lo llaman los mundos 1 a 3, todo sale como hoy, también con la misma semilla.

### La subida se comprueba con los datos de cada mundo

`worlds.test.ts` compara `perLevel` y `spikesPerLevel` de cada mundo desde el 4, nivel a nivel, con el mundo registrado anterior y con los mundos 1 a 3. Así un niño que pasa de la isla a la prehistoria no encuentra menos.

## Risks / Trade-offs

- [Más rivales alargan el nivel] → La prueba de que todos caben ya existe, y la duración sigue entre 90 y 150 s.
- [El grado 3 se hace difícil] → Las pistas y la ayuda de Lalo al tercer fallo no cambian; los valores se ajustan con niños.
- [Dos mundos ya se están programando] → El grado es opcional en el `planner`: ningún reto hecho se rompe.
