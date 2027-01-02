# Spec Delta

## ADDED Requirements

### Requirement: Solo rivales de los árabes
En el mundo 7 SHALL NOT aparecer el erizo, la abeja ni otro enemigo de otro mundo: todos SHALL ser propios de este.

#### Scenario: Cualquier nivel
- **WHEN** se abre muchas veces cualquier nivel del mundo 7
- **THEN** todos los enemigos que salen son de este mundo

### Requirement: Jerbo de los árabes
Desde el nivel 1 del mundo 7 SHALL poder aparecer este enemigo (`jerboa`), con el movimiento común «patrulla con parada»: va a saltitos y cada poco se para a mirar alrededor: entonces se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

### Requirement: Langosta de los árabes
Desde el nivel 2 del mundo 7 SHALL poder aparecer este enemigo (`locust`), con el movimiento común «fila en ondas»: vuela sola, sube y baja; se pasa por debajo cuando sube. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** este enemigo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 7
- **THEN** este enemigo no aparece

### Requirement: Escorpión de los árabes
Desde el nivel 3 del mundo 7 SHALL poder aparecer este enemigo (`scorpion`), con el movimiento común «patrulla»: camina un tramo corto con la cola en alto. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 7
- **THEN** este enemigo no aparece

### Requirement: Brasero de los árabes
Desde el nivel 5 del mundo 7 SHALL poder aparecer este enemigo (`brazier`), con el movimiento común «asoma»: suelta chispas hacia arriba siempre en el mismo sitio; antes se pone más rojo. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 7
- **THEN** este enemigo no aparece

### Requirement: Halcón de los árabes
Desde el nivel 7 del mundo 7 SHALL poder aparecer este enemigo (`falcon`), con el movimiento común «picado»: su sombra crece en el suelo, baja, pasa rozando y vuelve a subir. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 7
- **THEN** este enemigo no aparece

### Requirement: Pavo real autómata de los árabes
Desde el nivel 10 del mundo 7 SHALL poder aparecer este enemigo (`water-peacock`), con el movimiento común «rueda»: es una máquina de latón; abre la cola en abanico para avisar y corre hasta el otro extremo: entonces se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega a este enemigo y salta a tiempo
- **THEN** pasa por encima sin pincharse

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 7
- **THEN** este enemigo no aparece

### Requirement: Rivales de los árabes fáciles de saltar
Los rivales del mundo 7 que se saltan SHALL dejar al menos 200 ms de margen para pulsar saltar, también cuando vienen de frente, como los del resto de mundos.

#### Scenario: De frente
- **WHEN** el jerbo, el escorpión o el pavo vienen hacia Rufo
- **THEN** hay al menos 200 ms en los que saltar evita el pinchazo
