# Spec Delta

## ADDED Requirements

### Requirement: Los 12 tramos de Egipto
El mundo 5 SHALL tener 12 niveles con los retos A `sign-door`, B `scribe-bridge`, C `nile-boat`, D `temple-slabs`: A×3 en el 1, 2 y 3; A×2 y B×2 en el 4 y el 6; B×4 en el 5; C×2 y A×2 en el 7; B×2 y C×2 en el 8; A, B, C×2 y D en el 9 y el 12; B×2, C×2 y D en el 10; A, B, C y D×2 en el 11. Cada nivel SHALL durar de 90 a 150 s con calma.

#### Scenario: Primera vez de cada reto
- **WHEN** se recorren los niveles en orden
- **THEN** Lalo hace la demostración en el primer A del nivel 1, el primer B del 4, el primer C del 7 y el D del 9, y en ninguno más

### Requirement: La dificultad sube en Egipto
Del nivel 1 al 12, el número de enemigos SHALL ser 2, 3, 4, 5, 6, 7, 8, 8, 9, 10, 11 y 11, y el de fosos 0, 0, 0, 2, 2, 3, 3, 4, 4, 4, 5 y 6, estrechos hasta el nivel 6. Con 3-4 años SHALL haber como mucho cuatro enemigos. Cada reto SHALL usar el grado que le da la regla común (`escalera-de-dificultad`), con los valores de `docs/MUNDO-5.md`. El grado SHALL NOT sacar un reto de lo que pide su franja de edad ni cambiar su escalera de fallos.

#### Scenario: Dificultad creciente
- **WHEN** se recorren los niveles en orden
- **THEN** los escalones aparecen en el 2, los fosos en el 4 y las plataformas en el 5, y ningún nivel tiene menos enemigos ni menos fosos que el anterior

#### Scenario: El mismo reto, más tarde
- **WHEN** un niño de 7 años juega el puente de los escribas en el nivel 4 y después en el 12
- **THEN** en el 4 el número no pasa de 20 y en el 12 puede llegar a 50

### Requirement: Paisajes de Egipto
Cada nivel del mundo 5 SHALL tener su propio paisaje, en este orden: delta al amanecer, orilla de papiros, aldea de adobe, palmeral, cantera de caliza, embarcadero, desierto rojo, templo de columnas, jardín del templo, taller de papiro, rampa de la obra, pie de la gran pirámide. Cada uno SHALL cumplir el contraste de los demás mundos.

#### Scenario: Del primero al último
- **WHEN** se abren el nivel 1 y el 12 del mundo 5
- **THEN** el 1 muestra delta al amanecer y el 12, pie de la gran pirámide, con cielos y suelos distintos
