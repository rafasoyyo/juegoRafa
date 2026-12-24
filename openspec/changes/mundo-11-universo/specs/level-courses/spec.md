# Spec Delta

## ADDED Requirements

### Requirement: Los 12 tramos del universo
El mundo 11 SHALL tener 12 niveles con los retos A `arrow-robot`, B `ship-lights`, C `shuttle`, D `asteroids`: A×3 en el 1, 2 y 3; A×2 y B×2 en el 4 y el 6; B×4 en el 5; C×2 y A×2 en el 7; B×2 y C×2 en el 8; A, B, C×2 y D en el 9 y el 12; B×2, C×2 y D en el 10; A, B, C y D×2 en el 11. Cada nivel SHALL durar de 90 a 150 s con calma.

#### Scenario: Primera vez de cada reto
- **WHEN** se recorren los niveles en orden
- **THEN** Lalo hace la demostración en el primer A del nivel 1, el primer B del 4, el primer C del 7 y el D del 9, y en ninguno más

#### Scenario: Dificultad creciente
- **WHEN** se recorren los niveles en orden
- **THEN** los escalones aparecen en el 2, los fosos en el 4 y las plataformas en el 6

### Requirement: Paisajes del universo
Cada nivel del mundo 11 SHALL tener su propio paisaje, en este orden: base de lanzamiento, pasillos de la estación espacial, invernadero de la estación, cráteres de la luna, cara oculta de la luna, cinturón de asteroides, planeta rojo, luna de hielo, planeta de anillos, nebulosa de colores, cola del cometa, puerta de las constelaciones. Cada uno SHALL cumplir el contraste de los demás mundos.

#### Scenario: Del primero al último
- **WHEN** se abren el nivel 1 y el 12 del mundo 11
- **THEN** el 1 muestra base de lanzamiento y el 12, puerta de las constelaciones, con cielos y suelos distintos

#### Scenario: Hielo que no resbala
- **WHEN** Rufo corre y frena en el nivel 8 del mundo 11, el de la luna de hielo
- **THEN** frena igual que en los demás niveles de gravedad normal
