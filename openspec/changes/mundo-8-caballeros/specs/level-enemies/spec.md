# Spec Delta

## ADDED Requirements

### Requirement: Solo rivales de los caballeros
En el mundo 8 SHALL NOT aparecer el erizo, la abeja ni otro enemigo de otro mundo: todos SHALL ser propios de este.

#### Scenario: Cualquier nivel
- **WHEN** se abre muchas veces cualquier nivel del mundo 8
- **THEN** todos los enemigos que salen son de este mundo

### Requirement: Carnero de los caballeros
Desde el nivel 1 del mundo 8 SHALL poder aparecer este enemigo (`ram`), con el movimiento común «patrulla»: pasea de lado a lado con la cabeza baja; se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

### Requirement: Libélula de los caballeros
Desde el nivel 2 del mundo 8 SHALL poder aparecer este enemigo (`dragonfly`), con el movimiento común «fila en ondas»: vuela sola, sube y baja; se pasa por debajo cuando sube. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** este enemigo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 8
- **THEN** este enemigo no aparece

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

### Requirement: Cometa dragón de los caballeros
Desde el nivel 7 del mundo 8 SHALL poder aparecer este enemigo (`dragon-kite`), con el movimiento común «picado»: una cometa de tela con forma de dragón; su sombra crece en el suelo, baja, pasa rozando y vuelve a subir. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 8
- **THEN** este enemigo no aparece

### Requirement: Armadura andante de los caballeros
Desde el nivel 10 del mundo 8 SHALL poder aparecer este enemigo (`walking-armor`), con el movimiento común «patrulla con parada»: una armadura vacía que camina con pasos de lata; cada poco se le cae la visera y se para a subirla: entonces se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 8
- **THEN** este enemigo no aparece
