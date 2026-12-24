# Spec Delta

## ADDED Requirements

### Requirement: Escarabajo de Egipto
Desde el nivel 3 del mundo 5 SHALL poder aparecer este enemigo (`scarab`), con el movimiento común «patrulla»: empuja su bola de un lado a otro, despacio, y se da la vuelta al llegar al final. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 5
- **THEN** este enemigo no aparece

### Requirement: Cobra de Egipto
Desde el nivel 5 del mundo 5 SHALL poder aparecer este enemigo (`cobra`), con el movimiento común «asoma»: sale de un cesto siempre en el mismo sitio; antes, el cesto tiembla. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 5
- **THEN** este enemigo no aparece

### Requirement: Remolino de arena de Egipto
Desde el nivel 7 del mundo 5 SHALL poder aparecer este enemigo (`dust-devil`), con el movimiento común «patrulla con parada»: avanza girando y cada poco se para y se encoge: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 5
- **THEN** este enemigo no aparece
