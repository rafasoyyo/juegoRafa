# Spec Delta

## ADDED Requirements

### Requirement: Carretilla de vapor de los inventos
Desde el nivel 3 del mundo 10 SHALL poder aparecer este enemigo (`steam-cart`), con el movimiento común «patrulla»: va de un lado a otro con un silbido al girar. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 10
- **THEN** este enemigo no aparece

### Requirement: Válvula de los inventos
Desde el nivel 5 del mundo 10 SHALL poder aparecer este enemigo (`valve`), con el movimiento común «asoma»: suelta un chorro de vapor hacia arriba siempre en el mismo sitio; antes tiembla y silba. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 10
- **THEN** este enemigo no aparece

### Requirement: Martillo de los inventos
Desde el nivel 7 del mundo 10 SHALL poder aparecer este enemigo (`drop-hammer`), con el movimiento común «cae»: baja en su columna después de que su sombra crezca, y sube despacio: entonces se pasa. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 10
- **THEN** este enemigo no aparece
