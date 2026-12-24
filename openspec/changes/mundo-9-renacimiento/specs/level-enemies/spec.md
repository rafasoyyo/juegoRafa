# Spec Delta

## ADDED Requirements

### Requirement: Palomas del Renacimiento
Desde el nivel 3 del mundo 9 SHALL poder aparecer este enemigo (`pigeon`), con el movimiento común «fila en ondas»: vuelan en fila de dos o tres; se pasa por debajo cuando suben. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 9
- **THEN** este enemigo no aparece

### Requirement: Bote de pintura del Renacimiento
Desde el nivel 5 del mundo 9 SHALL poder aparecer este enemigo (`paint-pot`), con el movimiento común «asoma»: salpica hacia arriba siempre en el mismo sitio; antes burbujea. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 9
- **THEN** este enemigo no aparece

### Requirement: León mecánico del Renacimiento
Desde el nivel 7 del mundo 9 SHALL poder aparecer este enemigo (`clock-lion`), con el movimiento común «patrulla con parada»: camina con pasos de cuerda y cada poco se para a darse cuerda: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 9
- **THEN** este enemigo no aparece
