# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de Roma por nivel
Cada nivel del mundo 6 SHALL tener siempre la misma prueba, en este orden: «Filas iguales», «De dos en dos», «Manos de cinco», «Cajas con lo mismo», «Decenas y sueltos», «¿Cuántos grupos?», «Los arcos que siguen», «El mosaico», «El que sobra», «I, V y X», «Las jarras del agua» y «Repaso de Roma».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 6
- **THEN** las dos veces le toca «Manos de cinco», con preguntas distintas

### Requirement: Sumas, restas y primeras palabras en Roma
En las pruebas del mundo 6 que lo indican, la tercera pregunta, y solo ella, SHALL ser una suma, una resta o una palabra. Un nivel SHALL llevar cuentas o lectura, no las dos. De 3 a 4 años SHALL NOT haber operaciones escritas ni palabras. El mundo 6 SHALL NOT usar signos de multiplicar ni de dividir.

#### Scenario: Los pequeños no leen
- **WHEN** un perfil de 4 años hace cualquier prueba del mundo 6
- **THEN** ninguna pregunta lleva palabras, ni signos de sumar o restar

### Requirement: Cuentas de Roma por edad
Las cuentas del mundo 6 SHALL tratar de lo que enseña su nivel. De 5 a 6 años SHALL llegar hasta 10, con dibujos y signos; de 7 a 8, hasta 20, en cifras. La pista de Lalo SHALL enseñar las cosas que se cuentan.

#### Scenario: Suma con dibujo
- **WHEN** un perfil de 6 años llega a la tercera pregunta del nivel 3 del mundo 6
- **THEN** ve una mano de cinco y unos dedos sueltos sobre la suma, como «5 + 3», y elige entre tres cifras

### Requirement: Primeras palabras de Roma por edad
Las palabras del mundo 6 SHALL ir en mayúsculas y ser el contenido de la pregunta, nunca su consigna. De 5 a 6 años SHALL ser de dos sílabas y elegirse mirando un dibujo. De 7 a 8 SHALL ser de hasta tres sílabas, sin su dibujo al lado, y responderse tocando un dibujo. La pista de Lalo SHALL enseñar el dibujo de la palabra.

#### Scenario: Primera palabra
- **WHEN** un perfil de 7 años llega a la tercera pregunta del nivel 4 del mundo 6
- **THEN** ve una caja con una palabra, como «GRANADA», y toca su dibujo entre tres

#### Scenario: Pista de una palabra
- **WHEN** ese perfil pide la pista a Lalo
- **THEN** aparece junto a la palabra el dibujo de lo que dice

### Requirement: Prueba «Filas iguales»
La prueba del nivel 1 del mundo 6 (`equal-rows`) SHALL plantear, de 3 a 4 años: la fila que tiene lo mismo; de 5 a 6: cuántos faltan en la fila; de 7 a 8: qué grupo hace filas iguales. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 7 a 8: una resta que dice cuántos faltan en la fila.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: cuántos faltan en la fila

### Requirement: Prueba «De dos en dos»
La prueba del nivel 2 del mundo 6 (`count-pairs`) SHALL plantear, de 3 a 4 años: cuántas sandalias, hasta 4; de 5 a 6: contar parejas hasta 10; de 7 a 8: contar parejas hasta 20. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 5 a 6: una suma de doses.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas, las dos primeras plantean: contar parejas hasta 10, y la tercera es una suma de doses

### Requirement: Prueba «Manos de cinco»
La prueba del nivel 3 del mundo 6 (`fives`) SHALL plantear, de 3 a 4 años: una mano, 5 dedos; de 5 a 6: dos manos: 10; de 7 a 8: de 5 en 5 hasta 30. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 5 a 6: una suma de 5 y sueltos.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las tres preguntas son distintas, las dos primeras plantean: dos manos: 10, y la tercera es una suma de 5 y sueltos

### Requirement: Prueba «Cajas con lo mismo»
La prueba del nivel 4 del mundo 6 (`same-boxes`) SHALL plantear, de 3 a 4 años: la caja igual entre dos; de 5 a 6: repartir 6 en 2 cajas; de 7 a 8: repartir 12 en 3 o 4 cajas. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 5 a 6: ver un dibujo y tocar su palabra y de 7 a 8: leer la palabra de la caja y tocar su dibujo.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas, las dos primeras plantean: repartir 6 en 2 cajas, y la tercera es ver un dibujo y tocar su palabra

### Requirement: Prueba «Decenas y sueltos»
La prueba del nivel 5 del mundo 6 (`tens-ones`) SHALL plantear, de 3 a 4 años: un puñado y uno más; de 5 a 6: una caja de 10 y sueltos, hasta 15; de 7 a 8: hasta 5 cajas y sueltos. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 7 a 8: una suma de una decena y sueltos.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: una caja de 10 y sueltos, hasta 15

### Requirement: Prueba «¿Cuántos grupos?»
La prueba del nivel 6 del mundo 6 (`how-many-groups`) SHALL plantear, de 3 a 4 años: contar 2 o 3 cestas; de 5 a 6: grupos de 3 dentro de 9; de 7 a 8: grupos de 2 a 5 dentro de 20. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 5 a 6: una resta que dice cuántas quedan y de 7 a 8: una resta que quita un grupo.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas, las dos primeras plantean: grupos de 3 dentro de 9, y la tercera es una resta que dice cuántas quedan

### Requirement: Prueba «Los arcos que siguen»
La prueba del nivel 7 del mundo 6 (`arch-pattern`) SHALL plantear, de 3 a 4 años: serie de alto y bajo; de 5 a 6: serie que crece de 2 en 2; de 7 a 8: serie que crece de 5 en 5. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las tres preguntas son distintas y plantean: serie que crece de 2 en 2

### Requirement: Prueba «El mosaico»
La prueba del nivel 8 del mundo 6 (`mosaic-count`) SHALL plantear, de 3 a 4 años: cuántas piezas de un color, hasta 3; de 5 a 6: cuántas en 2 filas iguales; de 7 a 8: cuántas en un rectángulo, por filas. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 5 a 6: ver un dibujo y tocar su palabra y de 7 a 8: leer la palabra del mosaico y tocar su dibujo.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas, las dos primeras plantean: cuántas en 2 filas iguales, y la tercera es ver un dibujo y tocar su palabra

### Requirement: Prueba «El que sobra»
La prueba del nivel 9 del mundo 6 (`leftover`) SHALL plantear, de 3 a 4 años: quién se queda sin pareja; de 5 a 6: si sobra uno al hacer parejas; de 7 a 8: cuántos sobran al hacer grupos de 3. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 5 a 6: una resta que dice cuántos sobran y de 7 a 8: una resta que dice cuántos sobran.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas, las dos primeras plantean: si sobra uno al hacer parejas, y la tercera es una resta que dice cuántos sobran

### Requirement: Prueba «I, V y X»
La prueba del nivel 10 del mundo 6 (`roman-signs`) SHALL plantear, de 3 a 4 años: uno o muchos; de 5 a 6: un grupo de 5 y uno suelto; de 7 a 8: leer I, V y X hasta 20. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 7 a 8: una suma con los signos I, V y X y su cifra debajo.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y plantean: un grupo de 5 y uno suelto

### Requirement: Prueba «Las jarras del agua»
La prueba del nivel 11 del mundo 6 (`water-jars`) SHALL plantear, de 3 a 4 años: llenar 2 jarras iguales; de 5 a 6: cuántas jarras con 2 cubos cada una; de 7 a 8: cuántos cubos para 4 jarras. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer. La tercera pregunta SHALL ser, de 5 a 6: ver un dibujo y tocar su palabra y de 7 a 8: leer LLENA o VACÍA y tocar la jarra.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas, las dos primeras plantean: cuántas jarras con 2 cubos cada una, y la tercera es ver un dibujo y tocar su palabra

### Requirement: Repaso de Roma
La prueba del nivel 12 del mundo 6 (`roman-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba. Como mucho la tercera SHALL ser de sumar, restar o leer.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 6
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11
