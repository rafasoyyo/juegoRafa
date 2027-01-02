# Spec Delta

## ADDED Requirements

### Requirement: Solo rivales de la inteligencia artificial
En el mundo 12 SHALL NOT aparecer el erizo, la abeja ni otro enemigo de otro mundo: todos SHALL ser propios de este.

#### Scenario: Cualquier nivel
- **WHEN** se abre muchas veces cualquier nivel del mundo 12
- **THEN** todos los enemigos que salen son de este mundo

### Requirement: Bicho de píxeles de la inteligencia artificial
Desde el nivel 1 del mundo 12 SHALL poder aparecer este enemigo (`glitch-bug`), con el movimiento común «patrulla con parada»: un fallo del recuerdo, hecho de cuadritos; corre y cada poco se queda congelado: entonces se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

### Requirement: Correo volador de la inteligencia artificial
Desde el nivel 2 del mundo 12 SHALL poder aparecer este enemigo (`winged-mail`), con el movimiento común «fila en ondas»: un sobre con alas y sin texto que sube y baja; se pasa por debajo cuando sube. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** este enemigo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 12
- **THEN** este enemigo no aparece

### Requirement: Chispas de la inteligencia artificial
Desde el nivel 3 del mundo 12 SHALL poder aparecer este enemigo (`spark`), con el movimiento común «asoma»: saltan hacia arriba siempre en el mismo sitio; antes el cable parpadea. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 12
- **THEN** este enemigo no aparece

### Requirement: Dron despistado de la inteligencia artificial
Desde el nivel 5 del mundo 12 SHALL poder aparecer este enemigo (`lost-drone`), con el movimiento común «gira»: da vueltas en círculo alrededor de un punto fijo. Su dibujo SHALL distinguirse a simple vista del dron que ayuda en el reto C: pequeño, gris y con luz coral, frente a uno ancho, crema y con plataforma. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 12
- **THEN** este enemigo no aparece

### Requirement: Robot aspirador de la inteligencia artificial
Desde el nivel 7 del mundo 12 SHALL poder aparecer este enemigo (`vacuum-bot`), con el movimiento común «patrulla»: va de un lado a otro, despacio, y se da la vuelta con un pitido. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 12
- **THEN** este enemigo no aparece

### Requirement: Brazo de garra de la inteligencia artificial
Desde el nivel 10 del mundo 12 SHALL poder aparecer este enemigo (`claw-arm`), con el movimiento común «cae»: cuelga de su carril, enciende una luz y su sombra crece; baja en su columna y sube despacio: entonces se pasa. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 12
- **THEN** este enemigo no aparece
