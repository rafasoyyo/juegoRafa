# Spec Delta

## ADDED Requirements

### Requirement: El poder del Renacimiento, el pincel mágico
Con el pincel, el rival que Rufo toque SHALL quedarse quieto y pintado, con un marco como el de un cuadro, y SHALL NOT volver a moverse ni a quitar galletas en lo que queda de nivel. Mientras dure, los rivales SHALL NOT quitar galletas; los pinchos sí. El pincel SHALL NOT cambiar el salto ni la velocidad de Rufo, así que SHALL NOT permitir saltarse un reto.

#### Scenario: Pintar a un rival
- **WHEN** Rufo lleva el pincel y toca una lagartija
- **THEN** la lagartija se queda quieta en su cuadro y no se pierde ninguna galleta

#### Scenario: Después del poder
- **WHEN** el pincel se acaba y Rufo vuelve a pasar por un rival pintado
- **THEN** el rival sigue en su cuadro y no pincha

#### Scenario: Ante un reto
- **WHEN** Rufo llega con el pincel a un reto sin resolver
- **THEN** el reto no se puede pasar sin resolverlo
