# flag-quiz (delta)

## ADDED Requirements

### Requirement: Responder corta la ayuda
Mientras Lalo ayuda en una pregunta (la demostración o la pista propia de la prueba), tocar una respuesta SHALL cortar la ayuda y contar como respuesta, sea correcta o no. Al cortarse, SHALL desaparecer todo lo que la ayuda hubiera añadido y el dibujo de la pregunta SHALL quedar como antes de ella; lo ya acertado y las opciones apagadas SHALL conservarse. Esta regla SHALL valer para todas las pruebas de todos los mundos y para el castillo.

#### Scenario: Acertar durante la demostración
- **WHEN** el niño falla una vez y, un segundo después, toca la respuesta correcta mientras la flecha de Lalo sigue moviéndose
- **THEN** la flecha desaparece y la pregunta cuenta como acertada

#### Scenario: Fallar durante la demostración
- **WHEN** el niño falla una vez y, un segundo después, toca otra respuesta incorrecta mientras la flecha de Lalo sigue moviéndose
- **THEN** la flecha desaparece, cuenta como segundo fallo y Lalo da la pista propia de la prueba

#### Scenario: Responder antes de que acabe la primera demostración
- **WHEN** aparece una pregunta y el niño toca la respuesta correcta al cabo de un segundo
- **THEN** la demostración se corta y la pregunta cuenta como acertada

#### Scenario: Pista a medias
- **WHEN** Lalo ha soltado la balanza para dar su pista y el niño toca una respuesta
- **THEN** la balanza vuelve a estar sujeta y en equilibrio, y la respuesta cuenta

### Requirement: Toques que no cortan la ayuda
Un toque SHALL ignorarse, sin cortar la ayuda ni gastar un intento, en estos casos:

- En el primer medio segundo tras un fallo o tras aparecer la pregunta, para que tocar muy seguido no gaste los tres intentos.
- Sobre una opción apagada o ya usada.
- Mientras se ve la escena previa de una prueba, que es parte de la pregunta (los pasajeros de «El teleférico»).
- Mientras la ayuda deja a la vista la solución (las cartas boca arriba de la prueba de memoria).
- Mientras Lalo enseña la respuesta tras el tercer fallo.

#### Scenario: Tocar muy seguido
- **WHEN** el niño falla y vuelve a tocar tres veces en el medio segundo siguiente
- **THEN** solo cuenta el primer fallo y la ayuda de Lalo empieza igual

#### Scenario: Escena del teleférico
- **WHEN** el niño toca una respuesta mientras suben los pasajeros
- **THEN** no pasa nada y la escena sigue; en cuanto se cierra la puerta y aparece la flecha, ya puede responder

#### Scenario: Cartas a la vista
- **WHEN** Lalo destapa las cartas como pista y el niño toca una mientras se ven
- **THEN** el toque no cuenta, y cuando se vuelven a tapar el niño puede responder

## MODIFIED Requirements

### Requirement: Un tipo de prueba por nivel
Cada nivel del mundo de los números SHALL tener siempre el mismo tipo de prueba: nivel 1, «¿Cuántos hay?»; nivel 2, «¿Dónde hay más?»; nivel 3, «Sigue la serie»; nivel 4, «Caza de formas»; nivel 5, «Las letras de tu nombre»; nivel 6, «¿Te acuerdas?»; nivel 7, «Reparte las galletas»; nivel 8, «De pequeño a grande»; nivel 9, «El teleférico»; nivel 10, «Huellas en la nieve»; nivel 11, «La balanza»; nivel 12, «La otra mitad».

#### Scenario: Nivel 3
- **WHEN** el niño llega a la bandera del nivel 3
- **THEN** la prueba es «Sigue la serie»

#### Scenario: Repetir un nivel
- **WHEN** el niño repite el nivel 5 y llega a la bandera
- **THEN** la prueba vuelve a ser «Las letras de tu nombre»

#### Scenario: Niveles nuevos
- **WHEN** el niño llega a la bandera del nivel 7 y, más tarde, a la del nivel 12
- **THEN** la prueba del 7 es «Reparte las galletas» y la del 12 es «La otra mitad»

#### Scenario: Cada prueba nueva con su pictograma
- **WHEN** se abren una tras otra las pruebas de los niveles 7 a 12 en un móvil horizontal de 844×390
- **THEN** cada una muestra su propio pictograma, distinto del de las demás pruebas, y Lalo hace su demostración al aparecer la pregunta

### Requirement: Consignas sin texto ni voz
Cada pregunta SHALL entenderse sin leer palabras ni oír voz: un pictograma del tipo de prueba, un modelo dibujado de lo que se busca cuando lo haya, y Lalo con una flecha animada que señala dónde hay que tocar. Las respuestas SHALL ser dibujos, puntos de dado, cifras o letras sueltas.

#### Scenario: Pantalla de pregunta
- **WHEN** aparece una pregunta de «Caza de formas»
- **THEN** se ve arriba, en un marco, la forma que hay que buscar, y Lalo señala con la flecha las piezas, sin ninguna palabra escrita

#### Scenario: Primera pregunta de la prueba
- **WHEN** aparece la primera pregunta
- **THEN** Lalo hace una pequeña demostración (la flecha recorre el modelo y luego las respuestas), que acaba sola o en cuanto el niño responde

### Requirement: Pistas al fallar y tres intentos
Cada pregunta SHALL permitir 3 intentos. Un fallo SHALL dar un rebote suave y un sonido amable, nunca un castigo. Tras el 1.er fallo, Lalo SHALL repetir la demostración de la consigna. Tras el 2.º, Lalo SHALL dar la pista propia de esa prueba. Tras el 3.er fallo, la pregunta SHALL contar como fallada, Lalo SHALL señalar la respuesta correcta durante 2 s y la prueba SHALL pasar a la siguiente pregunta. El niño SHALL NOT tener que esperar a que acabe una ayuda para volver a intentarlo («Responder corta la ayuda»).

#### Scenario: Primer fallo
- **WHEN** el niño toca una respuesta incorrecta por primera vez en una pregunta
- **THEN** la respuesta rebota, suena un sonido suave, Lalo repite la demostración y el niño puede volver a intentarlo sin esperar a que acabe

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez la misma pregunta
- **THEN** su marca queda como círculo vacío, Lalo señala la respuesta correcta y aparece la siguiente pregunta

#### Scenario: Acierto tras una pista
- **WHEN** el niño acierta en el segundo o el tercer intento
- **THEN** la pregunta cuenta como acertada
