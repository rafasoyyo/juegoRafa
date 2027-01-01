# Spec Delta

## ADDED Requirements

### Requirement: Efecto propio de la piedra que se hunde
Un reto de piedras MAY añadir un efecto de sonido a la piedra equivocada. SHALL sonar a la vez que el aviso de fallo común, sin sustituirlo.

#### Scenario: Placa que cruje
- **WHEN** Rufo pisa una piedra equivocada de un reto con efecto propio
- **THEN** se oyen el aviso de fallo de siempre y ese efecto mientras la piedra se hunde
