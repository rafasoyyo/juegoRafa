# Spec Delta

## ADDED Requirements

### Requirement: Los 12 tramos de Roma
El mundo 6 SHALL tener 12 niveles con los retos A `legion-rows`, B `arch-stones`, C `market-cart`, D `road-slabs`: A×3 en el 1, 2 y 3; A×2 y B×2 en el 4 y el 6; B×4 en el 5; C×2 y A×2 en el 7; B×2 y C×2 en el 8; A, B, C×2 y D en el 9 y el 12; B×2, C×2 y D en el 10; A, B, C y D×2 en el 11. Cada nivel SHALL durar de 90 a 150 s con calma, y hasta 165 s desde el 10. Los niveles 5, 8, 10 y 12 SHALL tener un tramo con dos caminos.

#### Scenario: Primera vez de cada reto
- **WHEN** se recorren los niveles en orden
- **THEN** Lalo hace la demostración en el primer A del nivel 1, el primer B del 4, el primer C del 7 y el D del 9, y en ninguno más

#### Scenario: Dificultad creciente
- **WHEN** se recorren los niveles en orden
- **THEN** los escalones aparecen en el 2, los fosos en el 4 y las plataformas en el 5

### Requirement: Paisajes de Roma
Cada nivel del mundo 6 SHALL tener su propio paisaje, en este orden: puerto al amanecer, calzada entre cipreses, mercado, campo de olivos, campamento de la legión, taller de ánforas, puente sobre el río, acueducto en obras, colina de los pinos, termas con vapor, foro de columnas, plaza de la fuente. Cada uno SHALL cumplir el contraste de los demás mundos.

#### Scenario: Del primero al último
- **WHEN** se abren el nivel 1 y el 12 del mundo 6
- **THEN** el 1 muestra puerto al amanecer y el 12, plaza de la fuente, con cielos y suelos distintos

### Requirement: Escalera de dificultad de Roma
Del nivel 1 al 12, el mundo 6 SHALL tener 3, 3, 4, 5, 6, 7, 8, 9, 9, 10, 11 y 11 rivales, y 0, 0, 0, 2, 2, 3, 3, 4, 4, 5, 5 y 6 fosos, estrechos hasta el nivel 6. Con 3-4 años SHALL haber como mucho cuatro rivales. Cada reto SHALL seguir los grados de `docs/MUNDO-6.md` sin pasar los límites de la edad.

#### Scenario: Del primero al último
- **WHEN** se comparan el nivel 1 y el 12 con un perfil de 7 años
- **THEN** el 1 tiene 3 rivales y ningún foso, y el 12, 11 rivales y 6 fosos

#### Scenario: El reto A, más difícil al final
- **WHEN** se juega el reto A en el nivel 1 y en el 12
- **THEN** en el 1: falta un soldado o sobran varios: se ve de lejos; y en el 12: las opciones se llevan uno y las filas son las más largas de su edad
