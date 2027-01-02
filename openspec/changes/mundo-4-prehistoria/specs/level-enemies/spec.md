# Spec Delta

## ADDED Requirements

### Requirement: Cría de rinoceronte lanudo de la prehistoria
Desde el nivel 1 del mundo 4 SHALL poder aparecer este enemigo (`woolly-rhino`), con el movimiento común «patrulla»: pasea de un lado a otro sin parar; se salta. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se salta
- **WHEN** Rufo llega corriendo a la cría y salta a tiempo
- **THEN** pasa por encima sin pincharse


### Requirement: Cuervo de la prehistoria
Desde el nivel 2 del mundo 4 SHALL poder aparecer este enemigo (`raven`), con el movimiento común «fila en ondas»: vuela solo, sube y baja, y se pasa por debajo cuando sube; su sombra en el suelo crece al bajar. Tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se pasa por debajo
- **WHEN** el cuervo está en lo alto y Rufo corre sin saltar
- **THEN** pasa por debajo sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 4, que es una cueva
- **THEN** este enemigo no aparece


### Requirement: Solo animales de la prehistoria
En el mundo 4 SHALL NOT aparecer erizos ni abejas: todos sus enemigos SHALL ser propios de este mundo.

#### Scenario: Cualquier nivel
- **WHEN** se juega cualquier nivel del mundo 4
- **THEN** no sale ningún erizo ni ninguna abeja

### Requirement: Carámbano de la prehistoria
Desde el nivel 3 del mundo 4 SHALL poder aparecer este enemigo (`icicle`), con el movimiento común «cae»: cuelga siempre en el mismo sitio; tiembla, cae en vertical, se rompe y vuelve a crecer. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 2 del mundo 4
- **THEN** este enemigo no aparece

### Requirement: Murciélagos de la prehistoria
Desde el nivel 5 del mundo 4 SHALL poder aparecer este enemigo (`cave-bat`), con el movimiento común «fila en ondas»: vuelan en fila de dos o tres; se pasa por debajo cuando suben. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 4 del mundo 4
- **THEN** este enemigo no aparece

### Requirement: Dientes de sable de la prehistoria
Desde el nivel 7 del mundo 4 SHALL poder aparecer este enemigo (`sabertooth`), con el movimiento común «patrulla con parada»: camina y cada pocos pasos se para a olfatear. Su dibujo SHALL ser más bajo que Rufo y SHALL poder saltarse parado, de frente o cuando se aleja, con el margen común para saltar a los enemigos. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Se salta mientras camina
- **WHEN** el dientes de sable viene de frente o se aleja y Rufo salta a tiempo
- **THEN** pasa por encima sin pincharse

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 6 del mundo 4
- **THEN** este enemigo no aparece
