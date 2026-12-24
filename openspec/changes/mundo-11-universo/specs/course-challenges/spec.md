# Spec Delta

## ADDED Requirements

### Requirement: El robot de las flechas
El reto A del universo (`arrow-robot`) SHALL mostrar una puerta de la estación con una pantalla donde un robot, en una cuadrícula, tiene que llegar a una batería; los bloques llevan flechas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** la batería está dos casillas a la derecha y una arriba, a la tira le falta la última flecha y un niño de 6 años golpea la flecha hacia arriba
- **THEN** el robot llega a la batería y la puerta sube

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El robot de las flechas: según la edad
El reto «El robot de las flechas» SHALL pedir, de 3 a 4 años: la flecha que lleva a la batería de al lado, entre dos; de 5 a 6: la flecha que falta en una tira de 2 o 3, entre tres; de 7 a 8: la tira de 3 o 4 flechas que llega sin pisar un cráter, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El robot de las flechas»
- **THEN** el reto pide la flecha que lleva a la batería de al lado, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El robot de las flechas»
- **THEN** el reto pide la tira de 3 o 4 flechas que llega sin pisar un cráter, entre tres

### Requirement: El robot de las flechas: acierto y fallos
Al acertar SHALL verse cómo el robot camina casilla a casilla, coge la batería y la puerta sube. Al primer fallo, cómo el robot sigue la flecha elegida, se para en la casilla equivocada y vuelve a la salida; al segundo, cómo la batería parpadea y el camino bueno se dibuja con puntitos. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el robot hace el camino solo. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El robot de las flechas»
- **THEN** la batería parpadea y el camino bueno se dibuja con puntitos

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El robot de las flechas»
- **THEN** el robot hace el camino solo, el paso queda libre y el contador de galletas no baja

### Requirement: Las luces de la nave
El reto B del universo (`ship-lights`) SHALL mostrar una compuerta con un panel que enciende una secuencia de luces, cada una con su nota, su color y su forma, y un bloque con el color y la forma de cada una. Completar lo que pide SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el panel enciende azul, verde y azul, y un niño de 5 años golpea azul, verde y azul
- **THEN** la compuerta se abre con la melodía completa

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: Las luces de la nave: según la edad
El reto «Las luces de la nave» SHALL pedir, de 3 a 4 años: repetir 2 luces en orden; de 5 a 6: repetir 3 luces en orden; de 7 a 8: repetir 4 luces en orden, o 3 al revés cuando el panel lo indica. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Las luces de la nave»
- **THEN** el reto pide repetir 2 luces en orden

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Las luces de la nave»
- **THEN** el reto pide repetir 4 luces en orden, o 3 al revés cuando el panel lo indica

### Requirement: Las luces de la nave: acierto y fallos
Al acertar SHALL verse cómo las luces se encienden juntas con la melodía completa y la compuerta se abre. Al primer fallo, cómo la luz equivocada se apaga, el panel se vacía y repite la secuencia más despacio; al segundo, cómo cada bloque brilla cuando suena su luz. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo los bloques se golpean solos en orden. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Las luces de la nave»
- **THEN** cada bloque brilla cuando suena su luz

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Las luces de la nave»
- **THEN** los bloques se golpean solos en orden, el paso queda libre y el contador de galletas no baja

### Requirement: La lanzadera
El reto C del universo (`shuttle`) SHALL mostrar una lanzadera ante un cráter grande, con las pistas de su piloto dibujadas en la ventanilla; en los bloques hay alienígenas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** las pistas son antenas y color verde y un niño de 6 años golpea el bloque del alienígena verde con antenas
- **THEN** sube a la lanzadera y cruzan el cráter

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La lanzadera: según la edad
El reto «La lanzadera» SHALL pedir, de 3 a 4 años: el que cumple una pista, entre tres; de 5 a 6: el que cumple dos pistas, entre tres; de 7 a 8: el que cumple dos pistas, una de ellas con un «no», entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La lanzadera»
- **THEN** el reto pide el que cumple una pista, entre tres

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La lanzadera»
- **THEN** el reto pide el que cumple dos pistas, una de ellas con un «no», entre tres

### Requirement: La lanzadera: acierto y fallos
Al acertar SHALL verse cómo el alienígena sube, Rufo sube detrás y la lanzadera cruza el cráter. Al primer fallo, cómo la pista que el elegido no cumple se ilumina y vuelve a su bloque; al segundo, cómo uno de los que no cumplen se aparta y quedan dos. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el alienígena correcto sube solo. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La lanzadera»
- **THEN** uno de los que no cumplen se aparta y quedan dos

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La lanzadera»
- **THEN** el alienígena correcto sube solo, el paso queda libre y el contador de galletas no baja

### Requirement: Saltos entre asteroides
El reto D del universo (`asteroids`) SHALL mostrar un hueco con asteroides a dos alturas y una baliza que muestra el camino con flechas. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Pisar una mala
- **WHEN** la baliza marca arriba y abajo, y un niño de 6 años salta primero al de abajo
- **THEN** el asteroide se aleja despacio y Rufo vuelve a la orilla sin perder galletas

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: Saltos entre asteroides: según la edad
El reto «Saltos entre asteroides» SHALL pedir, de 3 a 4 años: ir por los asteroides de arriba, que son del color de la baliza; de 5 a 6: seguir una serie de 3 flechas, arriba y abajo; de 7 a 8: seguir 4 o 5 flechas, con diagonales. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Saltos entre asteroides»
- **THEN** el reto pide ir por los asteroides de arriba, que son del color de la baliza

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Saltos entre asteroides»
- **THEN** el reto pide seguir 4 o 5 flechas, con diagonales

### Requirement: Saltos entre asteroides: acierto y fallos
Al acertar SHALL verse cómo cada asteroide bueno suena al pisarlo y la baliza lanza un destello al final. Al primer fallo, cómo la flecha que tocaba se ilumina en la baliza; al segundo, cómo los asteroides buenos brillan de uno en uno siguiendo las flechas. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo los asteroides malos se alejan y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Saltos entre asteroides»
- **THEN** los asteroides buenos brillan de uno en uno siguiendo las flechas

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Saltos entre asteroides»
- **THEN** los asteroides malos se alejan y queda el camino bueno, el paso queda libre y el contador de galletas no baja
