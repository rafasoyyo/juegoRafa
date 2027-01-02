# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de los árabes por nivel
Cada nivel del mundo 7 SHALL tener siempre la misma prueba, en este orden: «Uno más», «Pesa lo mismo», «Paga justo», «Los que se van», «Se juntan las cestas», «¿Cuántos hay debajo?», «La estrella que falta», «El tablero», «Faroles dobles», «El cuento del zoco», «Haz el número» y «Repaso del jardín».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 7
- **THEN** las dos veces le toca «Paga justo», con preguntas distintas

### Requirement: Cuentas escritas en las pruebas de los árabes
La tercera pregunta de «Los que se van» SHALL ser una resta escrita y la de «Se juntan las cestas» una suma escrita, con 5 a 6 años y con 7 a 8. De 5 a 6 SHALL llegar hasta 10 y mostrar la cuenta con su signo junto al dibujo; de 7 a 8 SHALL llegar hasta 20 y mostrar solo la cuenta. La pista SHALL enseñar las cosas que se cuentan. Con 3 a 4 años SHALL NOT haber signos ni cuentas escritas.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la tercera pregunta de la bandera del nivel 5
- **THEN** ve dos cestas y su suma escrita, como «4 + 3», y elige el resultado

#### Scenario: Perfil de 3 años
- **WHEN** un perfil de 3 años llega a la misma pregunta
- **THEN** ve solo las cestas, sin cuenta

### Requirement: Primeras lecturas en las pruebas de los árabes
La tercera pregunta de «Paga justo» y la de «La estrella que falta» SHALL ser de leer una palabra de su paisaje, con 5 a 6 años y con 7 a 8. De 5 a 6 SHALL mostrar un dibujo y tres palabras de dos sílabas para elegir la suya; de 7 a 8, una palabra de hasta tres sílabas sin dibujo, y tres dibujos para elegir. Las palabras SHALL ir en mayúsculas y SHALL NOT decir lo que hay que hacer. La pista SHALL enseñar el dibujo de cada palabra. Con 3 a 4 años SHALL NOT haber palabras.

#### Scenario: Aún no lee
- **WHEN** un perfil de 5 años falla la pregunta de la cesta
- **THEN** cada palabra muestra al lado su dibujo y puede elegir sin leer

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a la bandera del nivel 3 o del 7
- **THEN** ninguna de las tres preguntas tiene palabras

### Requirement: Prueba «Uno más»
La prueba del nivel 1 del mundo 7 (`one-more`) SHALL plantear, de 3 a 4 años: uno más, hasta 5; de 5 a 6: uno más o uno menos, hasta 10; de 7 a 8: diez más o diez menos, hasta 50. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: uno más o uno menos, hasta 10

### Requirement: Prueba «Pesa lo mismo»
La prueba del nivel 2 del mundo 7 (`scale-equal`) SHALL plantear, de 3 a 4 años: qué plato pesa igual; de 5 a 6: qué pesa falta, hasta 10; de 7 a 8: qué pesa falta, hasta 20. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y plantean: qué pesa falta, hasta 10

### Requirement: Prueba «Paga justo»
La prueba del nivel 3 del mundo 7 (`pay-exact`) SHALL plantear, de 3 a 4 años: monedas de 1, hasta 3; de 5 a 6: monedas de 1, 2 y 5, hasta 10; de 7 a 8: dos formas de pagar lo mismo. Desde los 5 años, la tercera pregunta sigue el requisito «Primeras lecturas en las pruebas de los árabes». Cada pregunta SHALL tener una sola solución, y lo que hay que hacer SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las dos primeras preguntas son distintas y plantean: monedas de 1, 2 y 5, hasta 10

### Requirement: Prueba «Los que se van»
La prueba del nivel 4 del mundo 7 (`camels-left`) SHALL plantear, de 3 a 4 años: de 3 se va 1; de 5 a 6: restar hasta 10 con dibujos; de 7 a 8: restar hasta 20. Desde los 5 años, la tercera pregunta sigue el requisito «Cuentas escritas en las pruebas de los árabes». Cada pregunta SHALL tener una sola solución, y lo que hay que hacer SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las dos primeras preguntas son distintas y plantean: restar hasta 10 con dibujos

### Requirement: Prueba «Se juntan las cestas»
La prueba del nivel 5 del mundo 7 (`join-baskets`) SHALL plantear, de 3 a 4 años: juntar 1 y 1, o 2 y 1; de 5 a 6: sumar hasta 10 con dibujos; de 7 a 8: sumar hasta 20. Desde los 5 años, la tercera pregunta sigue el requisito «Cuentas escritas en las pruebas de los árabes». Cada pregunta SHALL tener una sola solución, y lo que hay que hacer SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las dos primeras preguntas son distintas y plantean: sumar hasta 10 con dibujos

### Requirement: Prueba «¿Cuántos hay debajo?»
La prueba del nivel 6 del mundo 7 (`hidden-dates`) SHALL plantear, de 3 a 4 años: hay 2 o 3 y alguno está tapado; de 5 a 6: cuántos hay tapados, hasta 8; de 7 a 8: cuántos hay tapados, hasta 15. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: cuántos hay tapados, hasta 8

### Requirement: Prueba «La estrella que falta»
La prueba del nivel 7 del mundo 7 (`missing-tile`) SHALL plantear, de 3 a 4 años: la pieza de otro color; de 5 a 6: la pieza que sigue la trama; de 7 a 8: la pieza que cierra una estrella con giro. Desde los 5 años, la tercera pregunta sigue el requisito «Primeras lecturas en las pruebas de los árabes». Cada pregunta SHALL tener una sola solución, y lo que hay que hacer SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las dos primeras preguntas son distintas y plantean: la pieza que sigue la trama

### Requirement: Prueba «El tablero»
La prueba del nivel 8 del mundo 7 (`chess-path`) SHALL plantear, de 3 a 4 años: la casilla del color que toca; de 5 a 6: avanzar 2 o 3 casillas; de 7 a 8: avanzar y retroceder en el tablero. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: avanzar 2 o 3 casillas

### Requirement: Prueba «Faroles dobles»
La prueba del nivel 9 del mundo 7 (`double-lamp`) SHALL plantear, de 3 a 4 años: dos iguales; de 5 a 6: el doble, hasta 10; de 7 a 8: el doble o la mitad, hasta 20. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas y plantean: el doble, hasta 10

### Requirement: Prueba «El cuento del zoco»
La prueba del nivel 10 del mundo 7 (`market-story`) SHALL plantear, de 3 a 4 años: qué pasa: vienen o se van; de 5 a 6: elegir el dibujo que cuenta la suma; de 7 a 8: elegir la operación escrita que cuenta el dibujo. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y plantean: elegir el dibujo que cuenta la suma

### Requirement: Prueba «Haz el número»
La prueba del nivel 11 del mundo 7 (`make-number`) SHALL plantear, de 3 a 4 años: formar 3 de dos maneras; de 5 a 6: formar 5 a 10 con dos grupos; de 7 a 8: formar 10 a 20 con tres grupos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y plantean: formar 5 a 10 con dos grupos

### Requirement: Repaso del jardín
La prueba del nivel 12 del mundo 7 (`garden-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba. Como mucho una SHALL ser de cuentas escritas o de leer.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 7
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11

### Requirement: Las cuentas de los árabes se ven moverse
En «Uno más», «Los que se van», «Se juntan las cestas» y «El cuento del zoco», lo que llega SHALL verse llegar y lo que se va, irse, una y otra vez. La pista SHALL repetirlo despacio y contar uno a uno los que quedan.

#### Scenario: Se van dos camellos
- **WHEN** el niño falla «Los que se van»
- **THEN** los camellos se marchan otra vez, despacio, y los que se quedan se iluminan uno a uno

### Requirement: Se responde tocando la escena
En «La estrella que falta», de 3 a 4 años, SHALL tocarse el azulejo distinto en la propia pared. En «El tablero», desde los 5 años, SHALL tocarse la casilla a la que llega el caballo; al acertar, el caballo SHALL saltar hasta ella casilla a casilla.

#### Scenario: Acertar en el tablero
- **WHEN** un perfil de 6 años toca la casilla correcta
- **THEN** el caballo va saltando hasta ella

#### Scenario: Fallar en el tablero
- **WHEN** toca otra casilla dos veces
- **THEN** el caballo hace el camino despacio, con el número de cada salto, y vuelve a su sitio
