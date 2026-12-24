# Spec Delta

## ADDED Requirements

### Requirement: Planear con alas de tela
En un tramo con alas, mantener pulsado el salto durante la caída SHALL hacer que el zorro caiga despacio y avance más, y soltarlo SHALL devolver la caída normal. Las alas SHALL ponerse y quitarse solas al empezar y al acabar el tramo. SHALL NOT haber retos en el tramo ni a menos de 3 baldosas de su final. Los huecos del tramo SHALL poder cruzarse planeando.

#### Scenario: En juego
- **WHEN** Rufo salta desde un tejado con las alas y mantiene pulsado el salto
- **THEN** cae despacio, cruza el hueco ancho y llega al otro tejado

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
