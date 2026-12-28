# Spec Delta

## ADDED Requirements

### Requirement: Dificultad que sube
En los mundos del 4 en adelante, ningún nivel SHALL tener menos rivales, fosos o retos que el anterior del mismo mundo, ni menos rivales o fosos que el mismo nivel del mundo anterior. Los niveles SHALL seguir durando de 90 a 150 s con calma.

#### Scenario: Dentro de un mundo
- **WHEN** se comparan los niveles 1 a 12 de un mundo en orden
- **THEN** los rivales, los fosos y los retos se mantienen o suben, y en el 12 hay más de cada uno que en el 1

#### Scenario: De un mundo al siguiente
- **WHEN** se compara el mismo nivel de un mundo del 4 en adelante y del mundo anterior
- **THEN** el primero tiene al menos tantos rivales y tantos fosos como el segundo
