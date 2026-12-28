# Spec Delta

## ADDED Requirements

### Requirement: Dificultad que sube
En los mundos del 4 en adelante, ningún nivel SHALL tener menos rivales, fosos o retos que el anterior del mismo mundo, ni menos rivales o fosos que el mismo nivel del mundo anterior desde el 4. Los niveles SHALL seguir durando de 90 a 150 s con calma.

#### Scenario: Dentro de un mundo
- **WHEN** se comparan los niveles 1 a 12 de un mundo en orden
- **THEN** los rivales, los fosos y los retos se mantienen o suben, y en el 12 hay más de cada uno que en el 1

#### Scenario: De un mundo al siguiente
- **WHEN** se compara el mismo nivel de dos mundos seguidos desde el 4
- **THEN** el segundo tiene al menos tantos rivales y tantos fosos como el primero
