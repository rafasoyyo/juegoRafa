# Spec Delta

## ADDED Requirements

### Requirement: Paleta de los caballeros
Los niveles, el mapa y los personajes del mundo 8 SHALL usar esta paleta: madera, piedra gris, verdes de bosque y telas de color vivo, con luz de mañana. Personas, animales y máquinas SHALL tener proporciones reales, sin contornos negros ni sonrisas en objetos o animales, y SHALL NOT imitar obras, películas ni marcas.

#### Scenario: Reconocer lo que se golpea
- **WHEN** se abre cualquier nivel del mundo 8 a 844×390
- **THEN** los bloques que se golpean destacan sobre el fondo

### Requirement: Imágenes inclinadas enteras
Una imagen girada, sola o dentro de un contenedor, SHALL verse entera en todos los mundos y dispositivos. El sombreador que elige la textura de cada punto SHALL compararla con margen y no con igualdad exacta, porque la GPU interpola ese número (`src/game/ui/texture-pick.ts`).

#### Scenario: Un dibujo que gira
- **WHEN** un dibujo con varias piezas se inclina, como la cometa dragón o la bala de paja
- **THEN** ninguna pieza sale recortada
