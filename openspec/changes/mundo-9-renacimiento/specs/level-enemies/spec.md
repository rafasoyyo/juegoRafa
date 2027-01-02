# Spec Delta

## ADDED Requirements

### Requirement: Solo rivales del Renacimiento
En el mundo 9 SHALL NOT aparecer el erizo, la abeja ni otro enemigo de otro mundo: todos SHALL ser propios de este.

#### Scenario: Cualquier nivel
- **WHEN** se abre muchas veces cualquier nivel del mundo 9
- **THEN** todos los enemigos que salen son de este mundo

### Requirement: Lagartija del Renacimiento
Desde el nivel 1 del mundo 9 SHALL poder aparecer este enemigo (`lizard`), con el movimiento común «patrulla»: corre pegada al suelo de un lado a otro; se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

### Requirement: Tornillo volador del Renacimiento
Desde el nivel 2 del mundo 9 SHALL poder aparecer este enemigo (`air-screw`), con el movimiento común «fila en ondas»: un juguete de tela y madera que sube y baja girando; se pasa por debajo cuando sube. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** este enemigo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 9
- **THEN** este enemigo no aparece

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

### Requirement: Gato de los tejados del Renacimiento
Desde el nivel 10 del mundo 9 SHALL poder aparecer este enemigo (`roof-cat`), con el movimiento común «rueda»: se agacha y mueve la cola para avisar, y corre hasta el otro extremo: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 9
- **THEN** este enemigo no aparece
