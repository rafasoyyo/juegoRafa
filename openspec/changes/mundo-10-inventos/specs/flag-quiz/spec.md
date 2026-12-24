# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de los inventos por nivel
Cada nivel del mundo 10 SHALL tener siempre la misma prueba, en este orden: «¿Qué se mueve?», «La rueda que falta», «De día y de noche», «¿Qué hora es?», «Antes y después», «¿Se enciende?», «¿Hacia dónde gira?», «El juguete a medias», «¿Por qué ha pasado?», «El tren que sale antes», «La palanca» y «Repaso del reloj».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 10
- **THEN** las dos veces le toca «De día y de noche», con preguntas distintas

### Requirement: Prueba «¿Qué se mueve?»
La prueba del nivel 1 del mundo 10 (`what-moves`) SHALL plantear, de 3 a 4 años: qué se mueve al empujar; de 5 a 6: qué pieza se mueve después; de 7 a 8: qué pieza se mueve la última. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: qué pieza se mueve después

### Requirement: Prueba «La rueda que falta»
La prueba del nivel 2 del mundo 10 (`gear-size`) SHALL plantear, de 3 a 4 años: la que cabe; de 5 a 6: la que toca a las dos; de 7 a 8: la que gira más deprisa. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y plantean: la que toca a las dos

### Requirement: Prueba «De día y de noche»
La prueba del nivel 3 del mundo 10 (`day-night`) SHALL plantear, de 3 a 4 años: de día o de noche; de 5 a 6: ordenar mañana, tarde y noche; de 7 a 8: ordenar 4 momentos del día. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las dos primeras preguntas son distintas y plantean: ordenar mañana, tarde y noche

### Requirement: Prueba «¿Qué hora es?»
La prueba del nivel 4 del mundo 10 (`oclock`) SHALL plantear, de 3 a 4 años: el reloj igual; de 5 a 6: horas en punto; de 7 a 8: en punto y y media. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas y plantean: horas en punto

### Requirement: Prueba «Antes y después»
La prueba del nivel 5 del mundo 10 (`before-after`) SHALL plantear, de 3 a 4 años: qué pasa después; de 5 a 6: ordenar 3 viñetas; de 7 a 8: encontrar la que está fuera de sitio. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: ordenar 3 viñetas

### Requirement: Prueba «¿Se enciende?»
La prueba del nivel 6 del mundo 10 (`circuit`) SHALL plantear, de 3 a 4 años: el cable entero o roto; de 5 a 6: qué trozo falta; de 7 a 8: qué bombilla se enciende. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: qué trozo falta

### Requirement: Prueba «¿Hacia dónde gira?»
La prueba del nivel 7 del mundo 10 (`spin-way`) SHALL plantear, de 3 a 4 años: gira o no gira; de 5 a 6: igual o al revés que la vecina; de 7 a 8: hacia dónde gira la tercera. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las tres preguntas son distintas y plantean: igual o al revés que la vecina

### Requirement: Prueba «El juguete a medias»
La prueba del nivel 8 del mundo 10 (`assembly`) SHALL plantear, de 3 a 4 años: qué pieza falta; de 5 a 6: qué va antes; de 7 a 8: qué paso sobra. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: qué va antes

### Requirement: Prueba «¿Por qué ha pasado?»
La prueba del nivel 9 del mundo 10 (`cause-effect`) SHALL plantear, de 3 a 4 años: qué ha hecho caer el vaso; de 5 a 6: unir causa y efecto; de 7 a 8: una cadena de tres causas. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas y plantean: unir causa y efecto

### Requirement: Prueba «El tren que sale antes»
La prueba del nivel 10 del mundo 10 (`train-times`) SHALL plantear, de 3 a 4 años: el que va delante; de 5 a 6: el que sale antes, en punto; de 7 a 8: cuánto falta, en horas. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las dos primeras preguntas son distintas y plantean: el que sale antes, en punto

### Requirement: Prueba «La palanca»
La prueba del nivel 11 del mundo 10 (`levers`) SHALL plantear, de 3 a 4 años: qué lado baja; de 5 a 6: dónde empujar para subir; de 7 a 8: qué contrapeso lo equilibra. Cada una de estas preguntas SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las dos primeras preguntas son distintas y plantean: dónde empujar para subir

### Requirement: Leer y calcular en las pruebas de los inventos
En los niveles 2, 3, 4, 8, 9, 10 y 11 del mundo 10, la tercera pregunta SHALL ser de leer o de calcular en las franjas que dicen los dos requisitos siguientes; las otras dos SHALL ser las propias de la prueba. SHALL leerse el contenido, nunca la consigna. De 3 a 4 años SHALL NOT haber nada que leer ni que calcular. Para estas preguntas, este requisito SHALL prevalecer sobre la regla común de entenderse sin leer.

#### Scenario: Solo la tercera
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las dos primeras preguntas plantean dónde empujar para subir y la tercera es una suma con pesas

#### Scenario: Con 4 años
- **WHEN** un perfil de 4 años juega cualquier prueba del mundo 10
- **THEN** ninguna pregunta le pide leer palabras ni calcular

### Requirement: Lectura en las pruebas de los inventos
De 5 a 6 años, `day-night` SHALL pedir leer una palabra suelta. De 7 a 8, `oclock` SHALL pedir leer la hora escrita y `cause-effect`, una frase y su causa. Las frases SHALL tener cinco palabras como mucho, en minúscula, y una sola respuesta correcta.

#### Scenario: Leer la hora a los 7 años
- **WHEN** la tercera pregunta del nivel 4 dice «son las cuatro y media» a un perfil de 7 años
- **THEN** solo es correcto el reloj que marca las cuatro y media

### Requirement: Cálculo en las pruebas de los inventos
De 5 a 6 años, `train-times` SHALL pedir una resta y `levers`, una suma, hasta 10 y sin × ni ÷. De 7 a 8, `assembly` y `levers` SHALL pedir una multiplicación, y `gear-size` y `train-times`, una división exacta, con signos y de las tablas del 2, 3, 4, 5 y 10. SHALL haber una sola respuesta correcta.

#### Scenario: Dividir a los 8 años
- **WHEN** un perfil de 8 años llega a la tercera pregunta del nivel 2 y ve una rueda de 30 dientes que da una vuelta y otra de 10
- **THEN** las opciones son números y solo es correcta 3, las vueltas que da la pequeña

### Requirement: Leer y calcular en el castillo de los inventos
De las dos preguntas del castillo del mundo 10, como mucho una SHALL ser de leer o calcular, con las mismas franjas que en la bandera.

#### Scenario: Castillo a los 4 años
- **WHEN** un perfil de 4 años juega el castillo del mundo 10
- **THEN** ninguna de las dos preguntas le pide leer ni calcular

### Requirement: Pistas de leer y calcular en los inventos
Al fallar una pregunta de leer o calcular del mundo 10, la pista SHALL mostrar lo mismo con dibujos: la palabra o la frase, con su dibujo; la cuenta, con puntos que se juntan, se quitan, se repiten o se reparten. Quien aún no lee SHALL poder terminar la prueba con esa pista.

#### Scenario: Fallar una división
- **WHEN** el niño falla «12 viajeros en 3 vagones»
- **THEN** doce puntos se reparten uno a uno entre los tres vagones, y se ve que tocan cuatro a cada uno

### Requirement: Repaso del reloj
La prueba del nivel 12 del mundo 10 (`clock-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba; como mucho la tercera SHALL ser de leer o calcular.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 10
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11
