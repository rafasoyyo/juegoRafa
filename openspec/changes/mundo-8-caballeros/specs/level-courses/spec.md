# Spec Delta

## ADDED Requirements

### Requirement: Los 12 tramos de los caballeros
El mundo 8 SHALL tener 12 niveles con los retos A `split-shield`, B `drawbridge`, C `feast-cake`, D `giant-board`: A×3 en el 1, 2 y 3; A×2 y B×2 en el 4 y el 6; B×4 en el 5; C×2 y A×2 en el 7; B×2 y C×2 en el 8; A, B, C×2 y D en el 9 y el 12; B×2, C×2 y D en el 10; A, B, C y D×2 en el 11. Cada nivel SHALL durar de 90 a 150 s con calma, y hasta 165 desde el 10. Los niveles 5, 8, 10, 11 y 12 SHALL tener un tramo a caballo.

#### Scenario: Primera vez de cada reto
- **WHEN** se recorren los niveles en orden
- **THEN** Lalo hace la demostración en el primer A del nivel 1, el primer B del 4, el primer C del 7 y el D del 9, y en ninguno más

#### Scenario: Dificultad creciente
- **WHEN** se recorren los niveles en orden
- **THEN** los escalones aparecen en el 2, los fosos en el 4 y las plataformas en el 5

### Requirement: Paisajes de los caballeros
Cada nivel del mundo 8 SHALL tener su propio paisaje, en este orden: aldea de casas de madera, molino de viento, prado del torneo, bosque de robles, río con puente de piedra, posada, viñedos en otoño, ruinas con niebla clara, taller de estandartes, cocinas del castillo, muralla con vistas al reino, patio de armas. Cada uno SHALL cumplir el contraste de los demás mundos.

#### Scenario: Del primero al último
- **WHEN** se abren el nivel 1 y el 12 del mundo 8
- **THEN** el 1 muestra aldea de casas de madera y el 12, patio de armas, con cielos y suelos distintos

### Requirement: Escalera de dificultad de los caballeros
Del nivel 1 al 12, el mundo 8 SHALL tener 3, 4, 5, 5, 6, 7, 8, 9, 10, 10, 11 y 12 rivales, y 0, 0, 0, 2, 3, 3, 4, 4, 4, 5, 5 y 6 fosos, estrechos hasta el nivel 5, salvo los de los tramos a caballo. Con 3-4 años SHALL haber como mucho cuatro rivales. Cada reto SHALL seguir los grados de `docs/MUNDO-8.md` sin pasar los límites de la edad.

#### Scenario: Del primero al último
- **WHEN** se comparan el nivel 1 y el 12 con un perfil de 7 años
- **THEN** el 1 tiene 3 rivales y ningún foso, y el 12, 12 rivales y 6 fosos

#### Scenario: El reto A, más difícil al final
- **WHEN** se juega el reto A en el nivel 1 y en el 12
- **THEN** en el 1: el trozo que falta y los otros tienen tamaños muy distintos; y en el 12: los trozos se parecen y el hueco está girado
