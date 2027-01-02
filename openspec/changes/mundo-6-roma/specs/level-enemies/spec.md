# Spec Delta

## ADDED Requirements

### Requirement: Solo rivales de Roma
En el mundo 6 SHALL NOT aparecer el erizo, la abeja ni otro enemigo de otro mundo: todos SHALL ser propios de este.

#### Scenario: Cualquier nivel
- **WHEN** se abre muchas veces cualquier nivel del mundo 6
- **THEN** todos los enemigos que salen son de este mundo

### Requirement: Rata de puerto de Roma
Desde el nivel 1 del mundo 6 SHALL poder aparecer este enemigo (`harbor-rat`), con el movimiento común «patrulla»: corretea de un lado a otro con el rabo en alto; es baja y se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

### Requirement: Urraca de Roma
Desde el nivel 2 del mundo 6 SHALL poder aparecer este enemigo (`magpie`), con el movimiento común «fila en ondas»: vuela sola, sube y baja; se pasa por debajo cuando sube. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** este enemigo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 6
- **THEN** este enemigo no aparece

### Requirement: Oca de Roma
Desde el nivel 3 del mundo 6 SHALL poder aparecer este enemigo (`goose`), con el movimiento común «patrulla»: pasea de lado a lado y grazna al darse la vuelta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 6
- **THEN** este enemigo no aparece

### Requirement: Ánfora de Roma
Desde el nivel 5 del mundo 6 SHALL poder aparecer este enemigo (`amphora`), con el movimiento común «rueda»: rueda por un tramo corto; antes se balancea. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 6
- **THEN** este enemigo no aparece

### Requirement: Jabalí de Roma
Desde el nivel 7 del mundo 6 SHALL poder aparecer este enemigo (`boar`), con el movimiento común «patrulla con parada»: trota y cada poco se para a escarbar: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 6
- **THEN** este enemigo no aparece

### Requirement: Perro guardián de Roma
Desde el nivel 10 del mundo 6 SHALL poder aparecer este enemigo (`guard-dog`), con el movimiento común «rueda»: vigila sentado, se agacha y gruñe para avisar, y corre hasta el otro extremo: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 6
- **THEN** este enemigo no aparece
