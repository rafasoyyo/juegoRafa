# Spec Delta

## ADDED Requirements

### Requirement: La puerta de las manos
El reto B de la prehistoria (`hand-door`) SHALL mostrar una losa que cierra el paso, con una fila de manos pintadas de pequeña a grande a la que le faltan una o dos; los bloques llevan manos de distinto tamaño. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** en la fila falta la tercera de cuatro manos y un niño de 6 años golpea el bloque de ese tamaño
- **THEN** la mano se estampa y la losa se aparta

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La puerta de las manos: según la edad
El reto «La puerta de las manos» SHALL pedir, de 3 a 4 años: completar una fila de tres a la que le falta la más grande; de 5 a 6: completar una fila de cuatro a la que le falta una de en medio; de 7 a 8: completar una fila de cinco con dos huecos, que se llenan de izquierda a derecha. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La puerta de las manos»
- **THEN** el reto pide completar una fila de tres a la que le falta la más grande

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La puerta de las manos»
- **THEN** el reto pide completar una fila de cinco con dos huecos, que se llenan de izquierda a derecha

### Requirement: La puerta de las manos: acierto y fallos
Al acertar SHALL verse cómo la mano se estampa con un soplo de ocre y la losa se aparta. Al primer fallo, cómo la mano se posa en el hueco, sobresale o se queda corta y vuelve a su bloque; al segundo, cómo una línea une las puntas de los dedos y dibuja la escalera, con su escalón vacío. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la mano correcta se coloca sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La puerta de las manos»
- **THEN** una línea une las puntas de los dedos y dibuja la escalera, con su escalón vacío

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La puerta de las manos»
- **THEN** la mano correcta se coloca sola, el paso queda libre y el contador de galletas no baja

### Requirement: La puerta de las manos: dos huecos
Con dos huecos, SHALL verse cuál toca llenar, cada golpe SHALL responder en el momento y cada hueco SHALL contar sus fallos por separado. Una mano ya colocada SHALL quedarse en la losa aunque se falle el hueco siguiente, y su bloque SHALL dejar de responder. La losa SHALL apartarse solo con los dos huecos llenos.

#### Scenario: Fallar el segundo hueco
- **WHEN** un niño de 7 años llena el primer hueco tras un fallo y se equivoca en el segundo
- **THEN** ve la pista del primer fallo, la primera mano sigue en la losa y la losa no se aparta

#### Scenario: Tres fallos en el primer hueco
- **WHEN** un niño de 7 años falla tres veces en el primer hueco
- **THEN** Lalo señala el bloque, esa mano se coloca sola y el niño sigue con el segundo hueco, sin fallos

### Requirement: La puerta de las manos: manos que se comparan
Una mano SHALL medir lo mismo en su bloque que en la losa, y las de los bloques y las de la fila SHALL apoyarse a la misma altura. Una mano equivocada SHALL verse claramente fuera de sitio: más grande que la vecina mayor del hueco o más pequeña que la menor, y nunca igual que una de ellas. En una demostración, Lalo SHALL volar a la fila, dibujar la escalera y señalar el bloque.

#### Scenario: Comparar a ojo
- **WHEN** un niño de 5 años mira una fila a la que le falta la segunda mano
- **THEN** solo una de las tres manos de los bloques es más grande que la primera y más pequeña que la tercera

### Requirement: El mamut
El reto C de la prehistoria (`mammoth`) SHALL mostrar un mamut junto a un río con placas de hielo y un cesto con una marca de ocre; los bloques llevan cestos con más o menos hierba. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** la marca está a media altura y un niño de 5 años golpea el cesto lleno hasta la mitad
- **THEN** el mamut come y cruza el río con Rufo

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El mamut: según la edad
El reto «El mamut» SHALL pedir, de 3 a 4 años: el cesto lleno, entre uno lleno y otro vacío o con la mitad de hierba como mucho; de 5 a 6: el cesto que llega a la marca, entre tres cestos iguales con distinta cantidad; de 7 a 8: el cesto que lleva los puñados de la marca, entre tres de forma distinta. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El mamut»
- **THEN** el reto pide el cesto lleno, entre uno lleno y otro vacío o con la mitad de hierba como mucho

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El mamut»
- **THEN** el reto pide el cesto que lleva los puñados de la marca, entre tres de forma distinta

### Requirement: El mamut: acierto y fallos
Al acertar SHALL verse cómo el mamut come, dobla la pata para que Rufo suba y cruza despacio. Al primer fallo, cómo la hierba queda por debajo o por encima de la marca y el mamut la devuelve; al segundo, de 3 a 6 años, cómo la marca de ocre se alarga hasta los bloques y, de 7 a 8, cómo se cuentan los puñados uno a uno. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el cesto correcto se llena solo. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** un niño de 5 años falla por segunda vez en «El mamut»
- **THEN** la marca de ocre se alarga hasta los bloques, para comparar a la misma altura

#### Scenario: Segundo fallo con cestos de distinta forma
- **WHEN** un niño de 7 años falla por segunda vez en «El mamut»
- **THEN** se encienden uno a uno los puñados de la marca y después los de cada bloque

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El mamut»
- **THEN** el cesto correcto se llena solo, el paso queda libre y el contador de galletas no baja

### Requirement: El mamut: cestos que se comparan
El cesto del mamut SHALL colgar de su trompa con el pie a la misma altura que los de los bloques. De 3 a 6 años todos los cestos SHALL medir lo mismo. De 7 a 8, cada bloque SHALL llevar un cesto de distinta forma, la hierba SHALL subir más cuanto más estrecho es, junto a cada cesto y a la marca SHALL verse un punto por puñado, y la respuesta SHALL NOT ser el cesto que tiene la forma del del mamut. Dos marcas seguidas SHALL ser distintas de 5 a 8 años.

#### Scenario: En una tablet 4:3
- **WHEN** el niño está bajo el primer bloque en una pantalla de 1024×768
- **THEN** ve los tres cestos de los bloques y el del mamut con su marca

#### Scenario: Alto no es más
- **WHEN** un niño de 8 años echa los 3 puñados de un cesto alto y estrecho en el del mamut, que pide 3
- **THEN** la hierba, que en el bloque quedaba más alta que la marca, llega justo a ella

### Requirement: Las placas de hielo
El reto D de la prehistoria (`ice-floes`) SHALL mostrar un lago helado roto en placas de distinto tamaño, de una baldosa y media como mínimo, y una piedra pintada con una huella. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Pisar una mala
- **WHEN** un niño de 5 años pisa una placa más pequeña que la huella
- **THEN** la placa se hunde despacio y Rufo vuelve a la anterior sin perder galletas

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: Las placas de hielo: según la edad
El reto «Las placas de hielo» SHALL pedir, de 3 a 4 años: pisar las placas mayores que la huella, con placas muy grandes o muy pequeñas; de 5 a 6: pisar las placas mayores que la huella, con una diferencia menor; de 7 a 8: pisar las placas mayores que una huella y menores que otra. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

Sobre una placa demasiado grande para saltarla SHALL haber otra buena, más arriba, a la que se llega con el salto normal.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Las placas de hielo»
- **THEN** el reto pide pisar las placas mayores que la huella, con placas muy grandes o muy pequeñas

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Las placas de hielo»
- **THEN** el reto pide pisar las placas mayores que una huella y menores que otra

### Requirement: Las placas de hielo: acierto y fallos
Al acertar SHALL verse cómo cada placa buena suena al pisarla. Al primer fallo, cómo la huella de la piedra se ilumina; al segundo, cómo la huella aparece un momento dibujada sobre cada placa. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo las placas que no valen se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Las placas de hielo»
- **THEN** la huella aparece un momento dibujada sobre cada placa

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Las placas de hielo»
- **THEN** las placas que no valen se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja

### Requirement: Grado de los retos de la prehistoria
Los cuatro retos SHALL usar el grado del nivel (`escalera-de-dificultad`). En el grado 1, los otros troncos SHALL estar a dos manos o más del justo, las manos que sobran SHALL ser las más distintas de la que falta y los otros cestos SHALL estar a dos puñados o más de la marca. En el grado 3 SHALL ser los más parecidos que admite la edad. Las placas SHALL diferenciarse menos de la huella con más grado, y siempre a simple vista. El número de opciones y las pistas SHALL NOT cambiar.

#### Scenario: El tronco al principio y al final
- **WHEN** un perfil de 6 años juega «El tronco del barranco» en el nivel 1 y en el 12
- **THEN** en el 1 los otros troncos miden dos manos más o menos que el justo, y en el 12, una sola

#### Scenario: Las placas con más grado
- **WHEN** un perfil de cualquier edad llega a «Las placas de hielo» en el nivel 12
- **THEN** siguen siendo tantas placas malas como en el 9 y hay un camino de placas buenas que se puede saltar
