# Spec Delta

## ADDED Requirements

### Requirement: Bloques que se empujan
Un bloque empujable SHALL moverse por su carril mientras el zorro anda contra él, pararse en el tope y sostener al zorro encima. SHALL NOT salirse del carril, caer a un foso, entrar en la zona de un reto ni dejar al zorro sin salida. El nivel SHALL poder terminarse sin empujar ninguno.

#### Scenario: En juego
- **WHEN** el niño anda contra un bloque empujable hasta el tope y salta desde encima
- **THEN** llega a la plataforma alta, y el bloque se queda en el tope

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
