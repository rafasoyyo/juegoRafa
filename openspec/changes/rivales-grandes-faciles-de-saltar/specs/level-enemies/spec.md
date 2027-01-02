# Spec Delta

## ADDED Requirements

### Requirement: Margen para saltar a los enemigos
Todo enemigo que se pasa saltando SHALL dejar al menos 0,2 s para acertar con el momento del salto, con Rufo corriendo y el salto entero, tanto si el enemigo está parado como si viene de frente o se aleja. Con un toque corto del botón (0,1 s) y el enemigo parado, SHALL dejar al menos 0,08 s. La zona de choque SHALL ser menor que el dibujo.

#### Scenario: El enemigo viene de frente
- **WHEN** Rufo corre hacia un enemigo que camina hacia él y salta dentro de ese margen
- **THEN** pasa por encima sin pincharse

#### Scenario: El enemigo se aleja
- **WHEN** Rufo alcanza a un enemigo que camina en su mismo sentido y salta dentro de ese margen
- **THEN** pasa por encima sin pincharse

#### Scenario: Toque corto
- **WHEN** el niño corre hacia un enemigo parado y toca el botón de saltar solo un instante, junto al enemigo
- **THEN** puede pasar por encima sin pincharse

## MODIFIED Requirements

### Requirement: El tiranosaurio de la isla
El tiranosaurio SHALL caminar despacio de un lado a otro de su tramo y pararse cada pocos pasos a rugir, con un rugido grave que crece y un temblor suave del suelo, sin sangre, sin boca abierta hacia el jugador ni gestos de ataque. Mientras ruge SHALL estar quieto. SHALL poder saltarse por encima con un salto normal mientras ruge y también mientras camina, de frente o alejándose. Su dibujo SHALL ser más bajo que Rufo.

#### Scenario: Saltar mientras ruge
- **WHEN** el tiranosaurio se para a rugir y el zorro salta hacia él
- **THEN** pasa por encima sin tocarlo

#### Scenario: Saltar mientras camina
- **WHEN** el tiranosaurio camina hacia el zorro o en su mismo sentido y el zorro salta a tiempo
- **THEN** pasa por encima sin tocarlo
