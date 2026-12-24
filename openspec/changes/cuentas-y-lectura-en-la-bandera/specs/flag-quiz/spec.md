# Spec Delta

## ADDED Requirements

### Requirement: Cuentas y lectura por mundo y edad
Una prueba de la bandera MAY llevar una operación o palabras en su tercera pregunta si su mundo lo admite; las dos primeras SHALL NOT llevarlas. Una misma prueba SHALL NOT mezclar cuentas y lectura. En un repaso y en las preguntas de un castillo SHALL haber como mucho una pregunta de cuentas o de lectura, la última. Los mundos 1 a 3 SHALL seguir sin ellas. De 3 a 4 años SHALL NOT haber signos de operación ni palabras en ningún mundo.

#### Scenario: Una de las tres
- **WHEN** un perfil de 7 años hace una prueba con cuentas en el mundo 4
- **THEN** las dos primeras preguntas son las de siempre y la tercera lleva la operación

#### Scenario: Los pequeños
- **WHEN** un perfil de 4 años hace esa misma prueba
- **THEN** las tres preguntas son sin signos ni palabras

### Requirement: Cuentas en los mundos 4 a 12
A partir del mundo 4 las operaciones SHALL ser sumas y restas: de 5 a 6 años, con las cosas dibujadas junto a los signos, hasta 5 en el mundo 4 y hasta 10 después; de 7 a 8, hasta 10 en el mundo 4 y hasta 20 después. A partir del mundo 8 MAY haber además grupos iguales y repartos exactos: de 5 a 6 años, dibujados y sin los signos × ni ÷; de 7 a 8, con signos, en las tablas del 2, 3, 4, 5 y 10. Ningún resultado SHALL ser negativo ni dejar resto.

#### Scenario: Suma para 6 años en el mundo 4
- **WHEN** a un perfil de 6 años le sale una suma en el mundo 4
- **THEN** ve las cosas de cada grupo junto a los signos y el resultado es 5 como mucho

#### Scenario: División en el mundo 8
- **WHEN** a un perfil de 8 años le sale una división en el mundo 8
- **THEN** es exacta y de las tablas del 2, 3, 4, 5 o 10

### Requirement: Lectura en los mundos 4 a 12
En los mundos 4 a 7 la lectura SHALL ser de palabras sueltas en mayúsculas: de 5 a 6 años, de dos sílabas y junto a un dibujo; de 7 a 8, de tres sílabas como mucho y sin dibujo. En los mundos 8 a 12, de 5 a 6 años SHALL seguir siendo de palabras sueltas y de 7 a 8 MAY ser de frases de cinco palabras como mucho, en minúscula. Las palabras SHALL salir de una lista cerrada por prueba.

#### Scenario: Palabra para 7 años en el mundo 4
- **WHEN** a un perfil de 7 años le sale una pregunta de lectura en el mundo 4
- **THEN** ve una palabra en mayúsculas sin su dibujo, y Lalo señala dónde hay que tocar

### Requirement: Pista de cuentas y de lectura
Al fallar una pregunta de cuentas, la pista SHALL enseñar las cosas que se cuentan. Al fallar una de lectura, SHALL enseñar el dibujo de la palabra o de la frase. Con esa pista la pregunta SHALL poder resolverse sin leer ni saber la operación.

#### Scenario: No sabe leer todavía
- **WHEN** un perfil de 7 años falla la pregunta con la palabra «CORTO»
- **THEN** aparece el dibujo de su significado y puede acertar mirándolo

## MODIFIED Requirements

### Requirement: Consignas sin texto ni voz
Cada pregunta SHALL entenderse sin leer palabras ni oír voz: un pictograma del tipo de prueba, un modelo dibujado de lo que se busca cuando lo haya, y Lalo con una flecha animada que señala dónde hay que tocar. Las respuestas SHALL ser dibujos, puntos de dado, cifras o letras sueltas. Las palabras y las operaciones SHALL aparecer solo como contenido de una pregunta, según «Cuentas y lectura por mundo y edad», y SHALL NOT hacer falta para saber qué hay que hacer.

#### Scenario: Pantalla de pregunta
- **WHEN** aparece una pregunta de «Caza de formas»
- **THEN** se ve arriba, en un marco, la forma que hay que buscar, y Lalo señala con la flecha las piezas, sin ninguna palabra escrita

#### Scenario: Primera pregunta de la prueba
- **WHEN** aparece la primera pregunta
- **THEN** Lalo hace una pequeña demostración (la flecha recorre el modelo y luego las respuestas), que acaba sola o en cuanto el niño responde

### Requirement: Bocadillo de Lalo para el adulto
Al tocar a Lalo, la prueba SHALL mostrar un bocadillo de cómic, con la cola hacia Lalo, que SHALL llevar la etiqueta «Para el adulto», el nombre de la prueba, su objetivo educativo y una frase para guiar al niño. El texto SHALL estar en español, SHALL ser distinto para cada tipo de prueba y SHALL tener 35 palabras o menos entre objetivo y frase.

El bocadillo SHALL aparecer solo cuando se toca a Lalo y SHALL poder abrirse en cualquier pregunta, también después de fallar. La consigna sigue sin texto ni voz para el niño.

#### Scenario: Leer el objetivo
- **WHEN** el adulto toca a Lalo en la prueba «¿Cuántos hay?»
- **THEN** el bocadillo muestra la etiqueta «Para el adulto», el nombre «¿Cuántos hay?», su objetivo y una frase para guiar al niño

#### Scenario: Texto distinto por prueba
- **WHEN** se abre el bocadillo en dos tipos de prueba distintos
- **THEN** el nombre, el objetivo y la frase son los de cada prueba

#### Scenario: No aparece solo
- **WHEN** empieza la prueba o aparece una pregunta nueva
- **THEN** el bocadillo está cerrado hasta que se toque a Lalo
