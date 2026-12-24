# Spec Delta

## ADDED Requirements

### Requirement: Satélite del universo
Desde el nivel 3 del mundo 11 SHALL poder aparecer este enemigo (`satellite`), con el movimiento común «gira»: gira en círculo alrededor de un punto fijo; se pasa cuando está arriba. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 11
- **THEN** este enemigo no aparece

### Requirement: Meteorito del universo
Desde el nivel 5 del mundo 11 SHALL poder aparecer este enemigo (`meteor`), con el movimiento común «cae»: cae siempre en la misma columna después de que su sombra crezca. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 11
- **THEN** este enemigo no aparece

### Requirement: Robot patrulla del universo
Desde el nivel 7 del mundo 11 SHALL poder aparecer este enemigo (`patrol-bot`), con el movimiento común «patrulla con parada»: va de un lado a otro y cada pocos pasos se para a girar la antena: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 11
- **THEN** este enemigo no aparece
