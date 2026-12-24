# Spec Delta

## ADDED Requirements

### Requirement: El tronco del barranco
Un reto de tipo tronco SHALL mostrar un barranco que corta el camino, un cartel de piedra con su ancho y, antes del borde, bloques con un tronco dibujado cada uno, de los que solo uno mide lo mismo que el barranco. Golpear ese bloque SHALL hacer que su tronco salga del bloque, encaje en las muescas de los dos bordes y deje el barranco cruzable hasta el final del nivel. Nada del reto SHALL exigir leer.

#### Scenario: Acertar el tronco justo
- **WHEN** el barranco mide 4 manos y el niño golpea el bloque del tronco de 4 manos
- **THEN** el tronco sale del bloque, encaja en las dos muescas con un golpe de madera y el zorro puede cruzar por encima

#### Scenario: En el móvil
- **WHEN** el niño está ante el borde del barranco sin resolver en un móvil horizontal de 844×390
- **THEN** ve los bloques, el cartel y los dos bordes del barranco sin que los tapen los controles

### Requirement: El cartel y los troncos dicen la verdad
El ancho del barranco SHALL ser de 3 o 4 manos. El largo de cada tronco dibujado SHALL guardar con los demás la misma proporción que tienen sus medidas, y al colocarse el tronco correcto SHALL llegar de una muesca a la otra. De 3 a 6 años, la línea del cartel SHALL medir en pantalla lo mismo que el tronco correcto dibujado en su bloque.

#### Scenario: Comparar a ojo
- **WHEN** un perfil de 5 años mira un barranco de 3 manos
- **THEN** la línea del cartel y el tronco de uno de los bloques miden lo mismo en pantalla, y los otros dos troncos son más cortos o más largos

#### Scenario: Dos barrancos seguidos
- **WHEN** un nivel tiene varios retos de tronco
- **THEN** dos barrancos seguidos no miden lo mismo

### Requirement: Troncos según la edad
De 3 a 4 años SHALL haber dos bloques, y el tronco largo SHALL medir al menos 1,6 veces lo que el corto. De 5 a 6 años SHALL haber tres troncos de distinto largo, alineados por la izquierda. De 7 a 8 años SHALL haber tres troncos sin alinear, con una marca por cada mano que miden, y el cartel SHALL mostrar el ancho como una fila de manos a otra escala. Solo un tronco SHALL medir lo mismo que el barranco.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a un reto de tronco
- **THEN** hay dos bloques, uno con un tronco corto y otro con uno mucho más largo

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a un barranco de 4 manos
- **THEN** el cartel muestra 4 manos, los troncos empiezan en sitios distintos de su bloque y el correcto lleva 4 marcas

### Requirement: Escalera de fallos del tronco
Un fallo en el reto del tronco SHALL NOT quitar galletas. En el primero, el tronco elegido SHALL caer al fondo si es corto o chocar con la pared si es largo, y volver a su bloque. En el segundo, una mano de ocre SHALL dejar una huella por cada palmo del barranco y después de cada tronco, con un sonido por palmo. En el tercero, Lalo SHALL señalar el bloque correcto y el tronco SHALL colocarse solo.

#### Scenario: Primer fallo con un tronco corto
- **WHEN** el barranco mide 4 manos y el niño golpea el bloque del tronco de 2 manos
- **THEN** el tronco no llega al otro lado, cae al fondo y vuelve a su bloque, y el contador de galletas no baja

#### Scenario: Primer fallo con un tronco largo
- **WHEN** el barranco mide 3 manos y el niño golpea el bloque del tronco de 5 manos
- **THEN** el tronco choca con la pared, no encaja y vuelve a su bloque

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en un barranco de 3 manos
- **THEN** aparecen 3 huellas de lado a lado del barranco, una tras otra, y después las de cada tronco

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en el mismo reto
- **THEN** Lalo señala el bloque correcto, el tronco se coloca solo y el paso queda libre

### Requirement: Demostración del tronco
En un reto de tronco marcado como demostración, cuando el zorro se acerca, Lalo SHALL volar al cartel, hacer que la mano de ocre mida el barranco palmo a palmo, con la misma huella en el cartel, y señalar el bloque correcto hasta que el niño lo golpee.

#### Scenario: Primer reto de la prehistoria
- **WHEN** el niño se acerca al primer tronco del nivel 1 de la prehistoria
- **THEN** la mano mide el barranco, Lalo señala el bloque correcto y, al golpearlo, el tronco encaja

### Requirement: El barranco no se salta ni cuesta galletas
El barranco SHALL ser más ancho que lo que alcanza el salto más apurado, dado cuando el zorro ya está dejando el borde, también desde encima de un bloque del reto. Caer en él SHALL hacer rebotar al zorro fuera por el lado por el que entró sin quitar galletas. Su fondo SHALL verse distinto del de los fosos que sí pinchan.

#### Scenario: Saltar en el último momento
- **WHEN** el niño corre hacia el barranco sin resolver y salta cuando el zorro ya está dejando el borde
- **THEN** no llega al otro lado: cae en la nieve blanda del fondo, rebota fuera por donde entró y conserva sus galletas

#### Scenario: Saltar desde un bloque
- **WHEN** el niño salta hacia el barranco sin resolver desde encima del bloque más cercano al borde
- **THEN** no llega al otro lado
