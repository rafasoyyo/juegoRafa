# Spec Delta

## ADDED Requirements

### Requirement: Muñeco giratorio de los caballeros
Desde el nivel 3 del mundo 8 SHALL poder aparecer este enemigo (`dummy`), con el movimiento común «gira»: gira sobre su poste con un brazo a cada lado; se pasa cuando los brazos están arriba. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 8
- **THEN** este enemigo no aparece

### Requirement: Bala de paja de los caballeros
Desde el nivel 5 del mundo 8 SHALL poder aparecer este enemigo (`hay-bale`), con el movimiento común «rueda»: rueda por un tramo corto; antes se balancea. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 8
- **THEN** este enemigo no aparece

### Requirement: Cuervo de los caballeros
Desde el nivel 7 del mundo 8 SHALL poder aparecer este enemigo (`crow`), con el movimiento común «picado»: su sombra crece en el suelo, baja, pasa rozando y vuelve a subir. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 8
- **THEN** este enemigo no aparece
