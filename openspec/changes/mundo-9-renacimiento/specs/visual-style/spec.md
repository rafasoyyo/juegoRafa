# Spec Delta

## ADDED Requirements

### Requirement: Paleta del Renacimiento
Los niveles, el mapa y los personajes del mundo 9 SHALL usar esta paleta: ocres, terracota, verde salvia y azul de cielo italiano, con luz dorada. Personas, animales y máquinas SHALL tener proporciones reales, sin contornos negros ni sonrisas en objetos o animales, y SHALL NOT imitar obras, películas ni marcas.

#### Scenario: Reconocer lo que se golpea
- **WHEN** se abre cualquier nivel del mundo 9 a 844×390
- **THEN** los bloques que se golpean destacan sobre el fondo

### Requirement: Tramas de color del Renacimiento
Cada color de pintura del mundo 9 SHALL llevar su trama: puntos el amarillo, rayas el azul, rombos el rojo y liso el blanco. La trama de una mezcla SHALL sumar las de sus dos colores.

#### Scenario: Reconocer el verde sin ver el color
- **WHEN** se mira en escala de grises un bote verde
- **THEN** se distingue porque lleva a la vez puntos y rayas
