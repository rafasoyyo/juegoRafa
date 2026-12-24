# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de la prehistoria por nivel
Cada nivel del mundo 4 SHALL tener siempre la misma prueba, en este orden: «¿Quién cabe en la cueva?», «El bastón más largo», «¿De quién es la huella?», «¿Cuántas manos mide?», «La fila de las herramientas», «¿Quién es más alto?», «¿Dónde cabe más?», «La balsa que se hunde», «La cuerda estirada y la enrollada», «¿Qué dura más?», «El camino más corto» y «Repaso del clan».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 4
- **THEN** las dos veces le toca «¿De quién es la huella?», con preguntas distintas

### Requirement: Prueba «¿Quién cabe en la cueva?»
La prueba del nivel 1 del mundo 4 (`cave-fit`) SHALL plantear, de 3 a 4 años: un animal grande y uno pequeño; de 5 a 6: tres animales y una entrada; de 7 a 8: el más grande de los que caben. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: tres animales y una entrada

### Requirement: Prueba «El bastón más largo»
La prueba del nivel 2 del mundo 4 (`longest-stick`) SHALL plantear, de 3 a 4 años: dos, alineados; de 5 a 6: tres, alineados; de 7 a 8: tres, sin alinear. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y las dos primeras plantean: tres, alineados

### Requirement: Prueba «¿De quién es la huella?»
La prueba del nivel 3 del mundo 4 (`whose-print`) SHALL plantear, de 3 a 4 años: grande o pequeña; de 5 a 6: tres tamaños; de 7 a 8: por tamaño, con dos huellas de la misma forma. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las tres preguntas son distintas y las dos primeras plantean: tres tamaños

### Requirement: Prueba «¿Cuántas manos mide?»
La prueba del nivel 4 del mundo 4 (`hand-spans`) SHALL plantear, de 3 a 4 años: 1 o 2 manos; de 5 a 6: hasta 5; de 7 a 8: hasta 10, con la fila de manos sin terminar. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas y las dos primeras plantean: hasta 5

### Requirement: Prueba «La fila de las herramientas»
La prueba del nivel 5 del mundo 4 (`tool-row`) SHALL plantear, de 3 a 4 años: ¿cuál es la más grande?; de 5 a 6: ¿cuál va en el hueco?; de 7 a 8: ¿cuál está fuera de sitio?. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: ¿cuál va en el hueco?

### Requirement: Prueba «¿Quién es más alto?»
La prueba del nivel 6 del mundo 4 (`who-is-taller`) SHALL plantear, de 3 a 4 años: dos, en el mismo suelo; de 5 a 6: tres, en el mismo suelo; de 7 a 8: subidos a piedras distintas. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: tres, en el mismo suelo

### Requirement: Prueba «¿Dónde cabe más?»
La prueba del nivel 7 del mundo 4 (`holds-more`) SHALL plantear, de 3 a 4 años: lleno o vacío; de 5 a 6: el mismo cesto, distinta cantidad; de 7 a 8: cestos de distinta forma, medidos con cuencos. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las tres preguntas son distintas y plantean: el mismo cesto, distinta cantidad

### Requirement: Prueba «La balsa que se hunde»
La prueba del nivel 8 del mundo 4 (`sinking-raft`) SHALL plantear, de 3 a 4 años: ¿cuál lleva más peso?; de 5 a 6: tres balsas; de 7 a 8: ordenar por peso; el bulto grande puede ser el ligero. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: tres balsas

### Requirement: Prueba «La cuerda estirada y la enrollada»
La prueba del nivel 9 del mundo 4 (`rolled-rope`) SHALL plantear, de 3 a 4 años: la cuerda más larga, las dos estiradas; de 5 a 6: la misma cuerda antes y después de enrollarla; de 7 a 8: contar tramos para saber cuál es más larga. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas y las dos primeras plantean: la misma cuerda antes y después de enrollarla

### Requirement: Prueba «¿Qué dura más?»
La prueba del nivel 10 del mundo 4 (`lasts-longer`) SHALL plantear, de 3 a 4 años: un salto o una noche; de 5 a 6: la hoguera con más leña; de 7 a 8: ordenar 3 cosas por lo que duran. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y las dos primeras plantean: la hoguera con más leña

### Requirement: Prueba «El camino más corto»
La prueba del nivel 11 del mundo 4 (`shortest-path`) SHALL plantear, de 3 a 4 años: dos caminos, uno recto; de 5 a 6: tres caminos; de 7 a 8: contar pasos en cada camino. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y las dos primeras plantean: tres caminos

### Requirement: Repaso del clan
La prueba del nivel 12 del mundo 4 (`clan-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba. Como mucho la última SHALL ser de cuentas o de lectura.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 4
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11

### Requirement: Lectura en las pruebas de la prehistoria
La tercera pregunta de `longest-stick`, `whose-print` y `lasts-longer` SHALL ser de lectura desde los 5 años, según «Lectura en los mundos 4 a 12». En `longest-stick` la palabra SHALL decir qué bastón tocar; en `whose-print` y `lasts-longer`, las respuestas SHALL ser palabras.

#### Scenario: Palabras de 5 a 6 años
- **WHEN** a un perfil de 6 años le sale la tercera pregunta de los niveles 2, 3 y 10
- **THEN** en el 2 ve LARGO con su dibujo; en el 3, el animal y su huella, y elige entre MAMUT y RENO; en el 10 elige lo que dura más entre SALTO y NOCHE, con sus dibujos

#### Scenario: Palabras de 7 a 8 años
- **WHEN** a un perfil de 8 años le sale la tercera pregunta de los niveles 2, 3 y 10
- **THEN** en el 2 ve LARGO o CORTO sin dibujo; en el 3, solo la huella, y elige entre MAMUT, RENO y LIEBRE; en el 10 elige entre SALTO, NOCHE e INVIERNO sin dibujo

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años hace la prueba del nivel 3
- **THEN** ninguna de las tres preguntas lleva palabras

### Requirement: Cuentas en las pruebas de la prehistoria
La tercera pregunta de `hand-spans`, `rolled-rope` y `shortest-path` SHALL ser de cuentas desde los 5 años, hasta 5 de 5 a 6 y hasta 10 de 7 a 8. En `hand-spans` SHALL sumar las manos de dos palos en fila; en `rolled-rope`, restar los tramos que se cortan; en `shortest-path`, sumar los pasos de las dos partes de un camino.

#### Scenario: Dos palos en fila
- **WHEN** a un perfil de 6 años le salen un palo de 3 manos y otro de 2
- **THEN** ve 3 + 2 con sus manos dibujadas y la respuesta buena es 5

#### Scenario: Dos caminos
- **WHEN** a un perfil de 7 años le salen, en el nivel 11, los caminos 3 + 4 y 2 + 6
- **THEN** elige el más corto, y la respuesta buena es el camino 3 + 4
