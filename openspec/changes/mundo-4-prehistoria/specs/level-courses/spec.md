# Spec Delta

## ADDED Requirements

### Requirement: Los 12 tramos de la prehistoria
El mundo 4 SHALL tener 12 niveles con los retos A `trunk`, B `hand-door`, C `mammoth`, D `ice-floes`: A×3 en el 1, 2 y 3; A×2 y B×2 en el 4 y el 6; B×4 en el 5; C×2 y A×2 en el 7; B×2 y C×2 en el 8; A, B, C×2 y D en el 9 y el 12; B×2, C×2 y D en el 10; A, B, C y D×2 en el 11. Cada nivel SHALL durar de 90 a 150 s con calma.

#### Scenario: Primera vez de cada reto
- **WHEN** se recorren los niveles en orden
- **THEN** Lalo hace la demostración en el primer A del nivel 1, el primer B del 4, el primer C del 7 y el D del 9, y en ninguno más

#### Scenario: Dificultad creciente
- **WHEN** se recorren los niveles en orden
- **THEN** los escalones aparecen en el 2, los fosos en el 4 y las plataformas en el 5

#### Scenario: Más peligros en cada nivel
- **WHEN** se cuentan los rivales y los fosos de cada nivel del mundo 4
- **THEN** cada nivel tiene más que el anterior, de 2 en el 1 a 17 en el 12, y nunca menos rivales que el anterior

#### Scenario: Primer tronco, muy distinto
- **WHEN** un niño de 5 a 6 años juega el nivel que presenta el tronco
- **THEN** cada tronco que no encaja mide al menos dos manos más o menos que el barranco

### Requirement: Paisajes de la prehistoria
Cada nivel del mundo 4 SHALL tener su propio paisaje, en este orden: cueva de las pinturas, tundra al amanecer, bosque de abedules nevado, río helado, pradera de los mamuts, abrigo de roca, ventisca suave, glaciar, cueva de hielo, cantera de sílex, desfiladero con aurora, campamento del clan. Cada uno SHALL cumplir el contraste de los demás mundos.

#### Scenario: Del primero al último
- **WHEN** se abren el nivel 1 y el 12 del mundo 4
- **THEN** el 1 muestra cueva de las pinturas y el 12, campamento del clan, con cielos y suelos distintos
