# Spec Delta

## Purpose

Dar a cada mundo un poder propio, además de la fresa, que lo haga distinto de jugar.

## ADDED Requirements

### Requirement: Un poder propio en cada mundo
Cada nivel SHALL esconder en un bloque «?», distinto del de la fresa, el objeto del poder de su mundo. Ese bloque SHALL verse como los demás. Ningún mundo SHALL repetir el poder de otro. El castillo no tiene poder.

#### Scenario: Encontrar el poder
- **WHEN** el niño golpea todos los bloques «?» de un nivel
- **THEN** uno suelta la fresa y otro, el objeto del poder de ese mundo

### Requirement: Los cinco primeros poderes
Coger el objeto SHALL dar el poder durante 12 segundos de juego, con el objeto a la vista sobre Rufo y un aviso antes de acabarse. Los poderes SHALL ser:

- Arcoíris, la cometa: con el salto pulsado, Rufo cae despacio.
- Río, la pompa: Rufo puede saltar otra vez en el aire, una vez por salto.
- Isla, las patas de dinosaurio: al caer de un salto, el pisotón abre los bloques «?» cercanos.
- Prehistoria, la antorcha: los rivales se mueven despacio; en las cuevas ilumina más.
- Egipto, el escarabajo: con el salto pulsado en el aire, Rufo sube volando hasta un tope.

#### Scenario: Planear
- **WHEN** Rufo lleva la cometa, salta y el niño mantiene pulsado el salto
- **THEN** baja despacio y llega más lejos

#### Scenario: Volar
- **WHEN** Rufo va en el escarabajo y el niño mantiene pulsado el salto
- **THEN** sube hasta una altura fija sin salirse de la pantalla y, al soltar, baja

#### Scenario: Pisotón
- **WHEN** Rufo lleva las patas de dinosaurio y cae de un salto junto a un bloque «?»
- **THEN** el suelo tiembla un momento y el bloque da su galleta

### Requirement: Ningún poder salta un reto
Cerca de un reto, los poderes que cambian el salto SHALL plegarse y su tiempo SHALL pararse; al alejarse, SHALL seguir con el tiempo que quedaba. Ningún poder SHALL permitir pasar un reto sin resolverlo.

#### Scenario: Cometa ante una puerta
- **WHEN** Rufo llega con un poder de salto a la puerta de un reto
- **THEN** el objeto se pliega, el salto es el normal y, tras resolverlo, el poder vuelve
