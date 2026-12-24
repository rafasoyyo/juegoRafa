# Spec Delta

## ADDED Requirements

### Requirement: Los 12 tramos de Egipto
El mundo 5 SHALL tener 12 niveles con los retos A `sign-door`, B `scribe-bridge`, C `nile-boat`, D `temple-slabs`: A×3 en el 1, 2 y 3; A×2 y B×2 en el 4 y el 6; B×4 en el 5; C×2 y A×2 en el 7; B×2 y C×2 en el 8; A, B, C×2 y D en el 9 y el 12; B×2, C×2 y D en el 10; A, B, C y D×2 en el 11. Cada nivel SHALL durar de 90 a 150 s con calma.

#### Scenario: Primera vez de cada reto
- **WHEN** se recorren los niveles en orden
- **THEN** Lalo hace la demostración en el primer A del nivel 1, el primer B del 4, el primer C del 7 y el D del 9, y en ninguno más

#### Scenario: Dificultad creciente
- **WHEN** se recorren los niveles en orden
- **THEN** los escalones aparecen en el 2, los fosos en el 4 y las plataformas en el 5

### Requirement: Paisajes de Egipto
Cada nivel del mundo 5 SHALL tener su propio paisaje, en este orden: delta al amanecer, orilla de papiros, aldea de adobe, palmeral, cantera de caliza, embarcadero, desierto rojo, templo de columnas, jardín del templo, taller de papiro, rampa de la obra, pie de la gran pirámide. Cada uno SHALL cumplir el contraste de los demás mundos.

#### Scenario: Del primero al último
- **WHEN** se abren el nivel 1 y el 12 del mundo 5
- **THEN** el 1 muestra delta al amanecer y el 12, pie de la gran pirámide, con cielos y suelos distintos
