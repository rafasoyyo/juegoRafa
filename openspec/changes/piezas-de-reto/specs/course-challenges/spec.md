# Spec Delta

## ADDED Requirements

### Requirement: Piezas comunes de los retos
Los retos de los mundos 4 en adelante SHALL montarse sobre una de cuatro piezas: puerta, hueco, transporte o piedras. La pieza SHALL cortar el paso hasta que el reto se resuelve y SHALL NOT poder saltarse, tampoco pegado a ella ni en el último momento.

#### Scenario: Intentar saltarse el reto
- **WHEN** el niño salta una y otra vez contra una puerta o un hueco sin resolver, desde cualquier punto
- **THEN** no pasa al otro lado y no pierde galletas

### Requirement: Escalera de fallos común
En las cuatro piezas, el primer fallo SHALL mostrar por qué la respuesta no vale, el segundo SHALL enseñar cómo encontrarla y al tercero Lalo SHALL resolver el reto. La cuenta SHALL ser por reto y empezar de cero en cada partida.

#### Scenario: Tres fallos
- **WHEN** el niño falla tres veces en el mismo reto
- **THEN** Lalo lo resuelve, el paso queda libre y el siguiente reto empieza sin fallos

### Requirement: Maneras de responder golpeando
Un reto SHALL poder responderse con un golpe, con varios golpes en orden o con golpes que suman. En los dos últimos, lo golpeado SHALL verse en todo momento, y equivocarse SHALL contar un solo fallo y devolver la muestra a su principio.

#### Scenario: Pasarse al sumar
- **WHEN** un reto pide 5 y el niño golpea 3 y 4
- **THEN** se ve que sobra, cuenta un fallo y la muestra vuelve a empezar
