# Spec Delta

## ADDED Requirements

### Requirement: El principio del Renacimiento, en el nivel 1
En el nivel 1 del mundo 9, al pasar Rufo ante el taller, el pintor SHALL abrir la puerta y las páginas del cuaderno de la inventora SHALL salir volando. SHALL NOT cortar el paso ni tener texto.

#### Scenario: La ráfaga
- **WHEN** Rufo pasa ante el taller del pintor en el nivel 1
- **THEN** la puerta se abre, las páginas vuelan y Rufo puede seguir corriendo

### Requirement: Bocetos que se pintan solos
Los 12 niveles del mundo 9 SHALL tener caballetes con dibujos a tinta que se pintan de color al pasar Rufo. SHALL NOT dar galletas ni cortar el paso.

#### Scenario: Pasar ante un boceto
- **WHEN** Rufo pasa por delante de un caballete
- **THEN** su dibujo se pinta de color y se queda así hasta el final del nivel

### Requirement: Los 12 tramos del Renacimiento
El mundo 9 SHALL tener 12 niveles con los retos A `paint-studio`, B `mirror-bridge`, C `flying-machine`, D `canvases`: A×3 en el 1, 2 y 3; A×2 y B×2 en el 4 y el 6; B×4 en el 5; C×2 y A×2 en el 7; B×2 y C×2 en el 8; A, B, C×2 y D en el 9 y el 12; B×2, C×2 y D en el 10; A, B, C y D×2 en el 11. Cada nivel SHALL durar de 90 a 150 s con calma, y hasta 165 desde el 9. Los niveles 5, 8, 10, 11 y 12 SHALL tener un tramo con alas.

#### Scenario: Primera vez de cada reto
- **WHEN** se recorren los niveles en orden
- **THEN** Lalo hace la demostración en el primer A del nivel 1, el primer B del 4, el primer C del 7 y el D del 9, y en ninguno más

#### Scenario: Dificultad creciente
- **WHEN** se recorren los niveles en orden
- **THEN** los escalones aparecen en el 2, los fosos en el 4 y las plataformas en el 5

### Requirement: Paisajes del Renacimiento
Cada nivel del mundo 9 SHALL tener su propio paisaje, en este orden: colinas de cipreses, camino entre campos, puerta de la ciudad, mercado de colores y telas, calle de los talleres, canal con reflejos, puente con casas, jardín de setos, plaza de las estatuas, tejados con palomares, andamios de la cúpula, cúpula al atardecer. Cada uno SHALL cumplir el contraste de los demás mundos.

#### Scenario: Del primero al último
- **WHEN** se abren el nivel 1 y el 12 del mundo 9
- **THEN** el 1 muestra colinas de cipreses y el 12, cúpula al atardecer, con cielos y suelos distintos

### Requirement: Escalera de dificultad del Renacimiento
Del nivel 1 al 12, el mundo 9 SHALL tener 3, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11 y 12 rivales, y 0, 0, 0, 2, 3, 3, 4, 4, 5, 5, 5 y 6 fosos, de una baldosa hasta el nivel 5, salvo el que se cruza planeando. Con 3-4 años SHALL haber como mucho cuatro rivales. Cada reto SHALL seguir los grados de `docs/MUNDO-9.md` sin pasar los límites de la edad.

#### Scenario: Del primero al último
- **WHEN** se comparan el nivel 1 y el 12 con un perfil de 7 años
- **THEN** el 1 tiene 3 rivales y ningún foso, y el 12, 12 rivales y 6 fosos

#### Scenario: El reto A, más difícil al final
- **WHEN** se juega el reto A en el nivel 1 y en el 12
- **THEN** en el 1: botes de colores muy distintos; y en el 12: botes de colores vecinos, como naranja y rojo
