# Spec Delta

## ADDED Requirements

### Requirement: Cintas y ruedas en marcha
Una cinta SHALL mover al zorro en el sentido de sus flechas a menos de la mitad de su velocidad de carrera, también si está quieto, y SHALL NOT llevarlo a un foso ni a un enemigo. Una rueda SHALL girar despacio con sus plataformas siempre planas y sostener al zorro sin tirarlo. SHALL NOT haber cintas ni ruedas en la zona de un reto.

#### Scenario: En juego
- **WHEN** Rufo corre contra una cinta que va hacia la izquierda
- **THEN** avanza hacia la derecha, más despacio, y al pararse la cinta lo devuelve hacia atrás

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
