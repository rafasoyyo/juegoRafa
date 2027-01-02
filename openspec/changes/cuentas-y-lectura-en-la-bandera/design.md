# Design

## Context

La prueba tiene tres preguntas y tres franjas de edad. Acertar una da estrella; las tres hacen falta para las 3 estrellas. No hay voz grabada. El reparto por edades está en «Cuentas y lectura en la bandera» de `docs/PLAN-MUNDOS.md`.

## Goals / Non-Goals

**Goals:** que un niño que ya lee o calcula tenga dónde usarlo, sin dejar fuera al que aún no.

**Non-Goals:** enseñar a leer o las tablas desde cero, y cambiar lo que enseña cada mundo.

## Decisions

### Solo la tercera pregunta

Las dos primeras siguen como estaban, así que la estrella de la prueba nunca depende de leer ni de calcular. *Alternativa descartada:* niveles enteros de cuentas o de lectura, que desplazarían el tema del mundo y dejarían a algunos niños sin estrella.

### El mundo declara lo que admite

`WorldDef.quizSkills` es opcional: `{ sums: 'add' | 'multiply', reading: 'words' | 'sentences', max: { medium, big } }`. Sin él, ni cuentas ni palabras, como en los mundos 1 a 3. Así el motor no compara números de mundo. *Alternativa descartada:* deducirlo del orden del mundo, que obliga al motor a saber cuál es.

### Dos dibujos comunes

- `operation`: dos cantidades, el signo y el hueco del resultado. Lleva las cosas que se cuentan, que la pista enseña.
- `word`: el texto y la clave de su dibujo. En la franja de 5 a 6 el dibujo se ve siempre; en la de 7 a 8, solo como pista.

Las palabras salen de una lista cerrada por prueba, revisada a mano. Los generadores no componen texto.

### Mayúsculas primero

Mayúsculas en los mundos 4 a 7, como el alias del perfil, y minúsculas con las frases de los mundos 8 a 12. Baloo 2, ya incluida, con las tildes y la Ñ.

### La pista sale al primer fallo y se queda

En las demás pruebas el primer fallo repite la demostración. Aquí la demostración no ayuda a quien no sabe leer o no conoce el signo, así que la pista (`reveal`) sale ya al primero y sigue a la vista hasta que se acaba la pregunta. *Alternativa descartada:* enseñarla un momento, que obliga a recordarla.

### Al restar, una sola fila con cosas tachadas

Con 5 cosas a un lado del signo y 2 al otro, contarlas da 7. Se dibujan las 5 y se tachan las 2 que se van.

### Grupos y repartos, 30 cosas como mucho

Son las que caben dibujadas en la pista a 844×390 y se pueden contar. De 5 a 6 años, 10. `quizSkills.max` es solo para sumas y restas.

### La vigilancia busca en toda la pregunta

`skillProblems` recorre el modelo, las respuestas y la escena, así que también ve las cuentas de una prueba con vista propia si usan los dibujos `operation` y `word`. Una vista propia dibuja la pista cuando `state().revealed` es cierto.

## Risks / Trade-offs

- [El niño no lee todavía] → Las otras dos preguntas no piden leer, y la pista enseña el dibujo.
- [Perfil de 5 años que no conoce el signo +] → En su franja, las cosas se ven junto a los signos: se puede contar.
- [Una frase no cabe en el móvil] → Cinco palabras como mucho y comprobación a 844×390.
- [Traducir el juego] → Las palabras están en listas por prueba, no en el código de los generadores.
