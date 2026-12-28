# Spec Delta

## ADDED Requirements

### Requirement: Enemigos propios de Egipto
El mundo 5 SHALL usar solo enemigos de su tema: cría de cocodrilo, martín pescador, escarabajo, cobra, remolino de arena y milano. SHALL NOT aparecer el erizo ni la abeja de los primeros mundos.

#### Scenario: Ningún enemigo de otro mundo
- **WHEN** se recorren los 12 niveles del mundo 5
- **THEN** todos los enemigos que salen son de esa lista

### Requirement: Cría de cocodrilo de Egipto
Desde el nivel 1 del mundo 5 SHALL poder aparecer este enemigo (`nile-croc`), con el movimiento común «patrulla»: pasea despacio pegada al suelo, de un lado a otro, y se salta. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

### Requirement: Martín pescador de Egipto
Desde el nivel 2 del mundo 5 SHALL poder aparecer este enemigo (`pied-kingfisher`), con el movimiento común «fila en ondas»: vuela solo, sube y baja, y se pasa por debajo cuando sube. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 1 del mundo 5
- **THEN** este enemigo no aparece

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

### Requirement: Milano de Egipto
Desde el nivel 10 del mundo 5 SHALL poder aparecer este enemigo (`nile-kite`), con el movimiento común «picado»: espera en lo alto, su sombra crece en el suelo, baja, pasa rozando y vuelve a subir; se pasa mientras espera. SHALL avisar antes de ser peligroso, tocarlo SHALL ser un pinchazo y SHALL NOT colocarse junto a un reto.

#### Scenario: Se ve venir
- **WHEN** Rufo se acerca a este enemigo en un móvil de 844×390
- **THEN** el aviso se ve antes de que pueda tocarlo, con tiempo para parar o saltar

#### Scenario: Antes de su nivel
- **WHEN** se juega el nivel 9 del mundo 5
- **THEN** este enemigo no aparece

#### Scenario: Con 3 o 4 años
- **WHEN** un perfil de 4 años juega el nivel 12 del mundo 5
- **THEN** el milano no aparece y hay como mucho cuatro enemigos
