# Spec Delta

## ADDED Requirements

### Requirement: Pruebas del universo por nivel
Cada nivel del mundo 11 SHALL tener siempre la misma prueba, en este orden: «¿Hacia dónde va el cohete?», «Las luces de la nave», «El camino del robot», «Izquierda y derecha del astronauta», «Los planetas en fila», «¿Quién es el alienígena?», «La constelación», «Las viñetas del despegue», «Cada cosa en su caja», «La nave vista desde arriba», «El laberinto del cometa» y «Repaso del espacio».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 11
- **THEN** las dos veces le toca «El camino del robot», con preguntas distintas

### Requirement: Prueba «¿Hacia dónde va el cohete?»
La prueba del nivel 1 del mundo 11 (`rocket-way`) SHALL plantear, de 3 a 4 años: la flecha que apunta al planeta (arriba o abajo); de 5 a 6: las cuatro direcciones; de 7 a 8: el cohete gira un cuarto de vuelta: ¿hacia dónde apunta ahora?. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: las cuatro direcciones

### Requirement: Prueba «Las luces de la nave»
La prueba del nivel 2 del mundo 11 (`light-sequence`) SHALL plantear, de 3 a 4 años: 2 luces: elegir la tira igual; de 5 a 6: 3 luces; de 7 a 8: 4 luces, o la tira al revés. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y plantean: 3 luces

### Requirement: Prueba «El camino del robot»
La prueba del nivel 3 del mundo 11 (`robot-program`) SHALL plantear, de 3 a 4 años: ¿a qué casilla llega con 1 flecha?; de 5 a 6: con 2 o 3 flechas; de 7 a 8: elegir el programa que llega sin pisar un cráter. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo la de «Preguntas de calcular y de leer del universo».

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las tres preguntas son distintas y plantean: con 2 o 3 flechas

### Requirement: Prueba «Izquierda y derecha del astronauta»
La prueba del nivel 4 del mundo 11 (`astronaut-sides`) SHALL plantear, de 3 a 4 años: encima o debajo de la nave; de 5 a 6: izquierda o derecha, mirando como el niño; de 7 a 8: izquierda o derecha del astronauta que mira de frente. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas y plantean: izquierda o derecha, mirando como el niño

### Requirement: Prueba «Los planetas en fila»
La prueba del nivel 5 del mundo 11 (`planet-row`) SHALL plantear, de 3 a 4 años: el planeta más grande; de 5 a 6: ordenar 3 de pequeño a grande; de 7 a 8: ¿cuál falta en la fila? (por tamaño y por anillos). Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: ordenar 3 de pequeño a grande

### Requirement: Prueba «¿Quién es el alienígena?»
La prueba del nivel 6 del mundo 11 (`who-is-alien`) SHALL plantear, de 3 a 4 años: 1 pista; de 5 a 6: 2 pistas; de 7 a 8: 2 pistas con un «no». Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo la de «Preguntas de calcular y de leer del universo».

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: 2 pistas

### Requirement: Prueba «La constelación»
La prueba del nivel 7 del mundo 11 (`copy-constellation`) SHALL plantear, de 3 a 4 años: la constelación igual entre tres; de 5 a 6: poner la estrella que falta; de 7 a 8: poner una estrella en su fila y su columna. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las tres preguntas son distintas y plantean: poner la estrella que falta

### Requirement: Prueba «Las viñetas del despegue»
La prueba del nivel 8 del mundo 11 (`launch-strip`) SHALL plantear, de 3 a 4 años: 2 viñetas: ¿qué pasa antes?; de 5 a 6: ordenar 3 viñetas; de 7 a 8: ordenar 4 viñetas, o encontrar la única que, al moverla, deja la fila en orden. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo la de «Preguntas de calcular y de leer del universo».

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: ordenar 3 viñetas

### Requirement: Prueba «Cada cosa en su caja»
La prueba del nivel 9 del mundo 11 (`sort-one-box`) SHALL plantear, de 3 a 4 años: por color; de 5 a 6: por forma; de 7 a 8: por dos rasgos; lo que va en las dos cajas a la vez. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas y plantean: por forma

### Requirement: Prueba «La nave vista desde arriba»
La prueba del nivel 10 del mundo 11 (`ship-from-above`) SHALL plantear, de 3 a 4 años: la sombra igual; de 5 a 6: ¿cómo se ve desde arriba? (cosas sencillas); de 7 a 8: desde arriba y de lado. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y plantean: ¿cómo se ve desde arriba? (cosas sencillas)

### Requirement: Prueba «El laberinto del cometa»
La prueba del nivel 11 del mundo 11 (`comet-maze`) SHALL plantear, de 3 a 4 años: 2 caminos: ¿cuál llega?; de 5 a 6: 3 salidas; de 7 a 8: con una regla: solo por las estrellas azules. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y plantean: 3 salidas

### Requirement: Preguntas de calcular y de leer del universo
En los niveles 1, 3, 5, 6, 8 y 9 del mundo 11, la tercera pregunta MAY ser de calcular o de leer; las otras dos SHALL ser las propias de la prueba. De 3 a 4 años SHALL NOT haber ninguna. SHALL leerse el contenido, nunca la consigna. Es la única excepción de este mundo a que todo se entienda sin leer.

#### Scenario: Como mucho una
- **WHEN** un perfil de 8 años llega a la bandera del nivel 5
- **THEN** como mucho una pregunta es de multiplicar y las otras son de planetas en fila

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a la bandera del nivel 6
- **THEN** ninguna pregunta lleva palabras ni cuentas

### Requirement: Preguntas de calcular del universo
De 5 a 6 años SHALL ser, en el nivel 1, restar con la cuenta atrás, que apaga luces de la torre, y en el 5, sumar las lunas de dos planetas, hasta 10. De 7 a 8 SHALL ser, en el nivel 5, multiplicar planetas con las mismas lunas, y en el 9, dividir piezas en cajas iguales: tablas del 2, 3, 4, 5 y 10, exactas y hasta 20. Cada cuenta SHALL verse también con objetos que se puedan contar y tener una sola solución.

#### Scenario: Dividir
- **WHEN** a un perfil de 7 años le sale repartir 12 piezas en 3 cajas
- **THEN** ve «12 ÷ 3», las 12 piezas y las 3 cajas, y la única respuesta buena es 4

#### Scenario: Sin signos nuevos a los 6 años
- **WHEN** un perfil de 6 años juega cualquier prueba del mundo 11
- **THEN** no ve los signos × ni ÷

### Requirement: Preguntas de leer del universo
De 5 a 6 años SHALL ser, en el nivel 6, una de las dos pistas escrita con una palabra corta. De 7 a 8 SHALL ser, en el nivel 3, el programa de flechas con palabras; en el 6, las dos pistas con una frase cada una; y en el 8, ordenar tres frases en vez de viñetas. Las frases SHALL tener cinco palabras como mucho. Cada pregunta SHALL tener una sola solución.

#### Scenario: Pistas escritas
- **WHEN** a un perfil de 8 años le salen las pistas «Tiene tres ojos.» y «No es verde.»
- **THEN** solo uno de los tres alienígenas las cumple

### Requirement: Ayuda en las preguntas de calcular y de leer
Al segundo fallo en una pregunta de leer, cada palabra o frase SHALL enseñar su dibujo. Al segundo fallo en una de calcular, los grupos SHALL iluminarse de uno en uno para poder contarlos.

#### Scenario: No sabe leer una palabra
- **WHEN** el niño falla por segunda vez con la pista «verde»
- **THEN** junto a la palabra aparece la mancha verde de las pistas dibujadas

### Requirement: Repaso del espacio
La prueba del nivel 12 del mundo 11 (`space-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba. De esas tres, como mucho una SHALL ser de calcular o de leer.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 11
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11
