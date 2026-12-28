# Spec Delta

## ADDED Requirements

### Requirement: Solo rivales de los inventos
En el mundo 10 SHALL NOT aparecer el erizo, la abeja ni otro enemigo de otro mundo: todos SHALL ser propios de este.

#### Scenario: Cualquier nivel
- **WHEN** se abre muchas veces cualquier nivel del mundo 10
- **THEN** todos los enemigos que salen son de este mundo

### Requirement: Ratón de cuerda de los inventos
Desde el nivel 1 del mundo 10 SHALL poder aparecer este enemigo (`windup-mouse`), con el movimiento común «patrulla»: un juguete de hojalata que va de lado a lado con la llave girando; se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

### Requirement: Polilla de farol de los inventos
Desde el nivel 2 del mundo 10 SHALL poder aparecer este enemigo (`lamp-moth`), con el movimiento común «fila en ondas»: vuela sola, sube y baja alrededor de la luz; se pasa por debajo cuando sube. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** este enemigo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 10
- **THEN** este enemigo no aparece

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

### Requirement: Toro de vapor de los inventos
Desde el nivel 10 del mundo 10 SHALL poder aparecer este enemigo (`iron-bull`), con el movimiento común «rueda»: una máquina de hierro; suelta vapor por el morro para avisar y corre hasta el otro extremo: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 10
- **THEN** este enemigo no aparece
