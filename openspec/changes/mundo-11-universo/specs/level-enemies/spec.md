# Spec Delta

## ADDED Requirements

### Requirement: Solo rivales del universo
En el mundo 11 SHALL NOT aparecer el erizo, la abeja ni otro enemigo de otro mundo: todos SHALL ser propios de este.

#### Scenario: Cualquier nivel
- **WHEN** se abre muchas veces cualquier nivel del mundo 11
- **THEN** todos los enemigos que salen son de este mundo

### Requirement: Carrito de carga del universo
Desde el nivel 1 del mundo 11 SHALL poder aparecer este enemigo (`cargo-rover`), con el movimiento común «patrulla»: lleva cajas de un lado a otro con una luz ámbar; se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

### Requirement: Sonda curiosa del universo
Desde el nivel 2 del mundo 11 SHALL poder aparecer este enemigo (`eye-probe`), con el movimiento común «fila en ondas»: una cámara redonda que flota, sube y baja; se pasa por debajo cuando sube. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** este enemigo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 11
- **THEN** este enemigo no aparece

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

### Requirement: Cometa pequeño del universo
Desde el nivel 10 del mundo 11 SHALL poder aparecer este enemigo (`little-comet`), con el movimiento común «picado»: una bola de hielo con cola; su sombra crece en el suelo, baja, pasa rozando y vuelve a subir. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 11
- **THEN** este enemigo no aparece
