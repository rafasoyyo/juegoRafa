# Spec Delta

## ADDED Requirements

### Requirement: Movimientos comunes con aviso
Los enemigos de los mundos 4 en adelante SHALL usar un movimiento de un catálogo común. Los que caen, asoman o bajan SHALL avisar al menos 600 ms antes con un gesto visible y SHALL NOT pinchar mientras avisan. Todos SHALL dejar un hueco para pasar en cada ciclo.

#### Scenario: Esperar y pasar
- **WHEN** un niño se para delante de un enemigo que cae y mira un ciclo entero
- **THEN** ve el aviso, la caída y un momento en que puede pasar sin tocarlo
