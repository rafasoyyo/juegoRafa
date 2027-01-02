# course-challenges Delta

## MODIFIED Requirements

### Requirement: La compuerta corta el paso
Mientras el reto no esté resuelto, la compuerta (y la losa de la puerta de la cueva) SHALL impedir pasar, también saltando desde un bloque o saltando contra ella una y otra vez sin soltar la flecha. Una vez resuelto, SHALL dejar el paso libre hasta el final del nivel.

#### Scenario: Intentar saltar la compuerta
- **WHEN** el niño sube a un bloque del reto y salta hacia la compuerta cerrada
- **THEN** choca con ella y no pasa al otro lado

#### Scenario: Saltar pegado a la pared
- **WHEN** el niño salta varias veces contra la compuerta o la losa cerrada sin soltar la flecha
- **THEN** el zorro sigue siempre en el lado por el que llegó

### Requirement: El hueco del puente no se salta
El hueco SHALL ser más ancho que lo que alcanza el salto más apurado, dado cuando el zorro ya está dejando el borde, también desde encima de un bloque del reto, y SHALL cerrarse para siempre al colocar la tabla.

#### Scenario: Saltar el hueco
- **WHEN** el niño corre y salta hacia el hueco sin haber resuelto el reto
- **THEN** cae al agua y rebota fuera por el lado por el que entró

#### Scenario: Saltar en el último momento
- **WHEN** el niño corre hacia el hueco sin resolver y salta cuando el zorro ya está dejando el borde
- **THEN** no llega al otro lado: cae y rebota fuera por donde entró

### Requirement: El hueco de lava no se salta ni cuesta galletas
El hueco del camino de huellas SHALL ser más ancho que lo que alcanza el salto más apurado, dado cuando el zorro ya está dejando el borde, también desde encima de un bloque del reto. Caer en él SHALL hacer rebotar al zorro fuera por el lado por el que entró sin quitar galletas, y SHALL cerrarse para siempre al encajar la losa.

#### Scenario: Saltar el hueco
- **WHEN** el niño salta hacia el hueco sin haber resuelto el reto
- **THEN** cae a la lava, rebota fuera por donde entró y conserva sus galletas

#### Scenario: Saltar en el último momento
- **WHEN** el niño corre hacia el hueco sin resolver y salta cuando el zorro ya está dejando el borde
- **THEN** no llega al otro lado: cae y rebota fuera por donde entró
