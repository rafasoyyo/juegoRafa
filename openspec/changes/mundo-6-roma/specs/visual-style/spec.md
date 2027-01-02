# Spec Delta

## ADDED Requirements

### Requirement: Paleta de Roma
Los niveles, el mapa y los personajes del mundo 6 SHALL usar esta paleta: piedra clara, terracota, rojo de teja y verde olivo, con luz de tarde mediterránea. Personas, animales y máquinas SHALL tener proporciones reales, sin contornos negros ni sonrisas en objetos o animales, y SHALL NOT imitar obras, películas ni marcas.

#### Scenario: Reconocer lo que se golpea
- **WHEN** se abre cualquier nivel del mundo 6 a 844×390
- **THEN** los bloques que se golpean destacan sobre el fondo

### Requirement: Marcos de los grupos de Roma
Los grupos de un mismo tamaño SHALL llevar siempre un marco del mismo color en retos, pruebas y castillo: 2 verde olivo `#6E7F3A`, 3 ocre `#C4872B`, 5 teja `#B5432E` y 10 azul de agua `#2F6D86`. El color SHALL NOT ser la única pista: las cosas del grupo se ven dentro.

#### Scenario: Reconocer un grupo
- **WHEN** aparece un grupo de 5 en un reto y en una prueba de la bandera del mundo 6
- **THEN** los dos llevan el mismo marco teja con sus cinco cosas dentro
