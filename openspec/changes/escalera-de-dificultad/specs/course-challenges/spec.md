# Spec Delta

## ADDED Requirements

### Requirement: Grado de cada reto
En los mundos del 4 en adelante, cada reto SHALL tener un grado: 1 en el primer nivel que lo lleva, 3 desde el nivel 10 y 2 en los demás y en el castillo. Un reto que llega en el nivel 9 SHALL tener el grado 3 desde el 11. Con más grado, las respuestas malas SHALL parecerse más a la buena. El grado SHALL NOT cambiar los límites de la edad, el número de opciones ni las pistas.

#### Scenario: El mismo reto al principio y al final
- **WHEN** un perfil de 6 años juega el reto A en el nivel 1 y en el 12 de un mundo
- **THEN** en el 1 las respuestas malas se distinguen a simple vista y en el 12 se parecen a la buena, con el mismo número de opciones

#### Scenario: Con 4 años
- **WHEN** un perfil de 4 años juega un reto de grado 3
- **THEN** sigue habiendo dos opciones y ninguna cantidad pasa de las de su edad
