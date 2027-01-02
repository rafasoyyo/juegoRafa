# world-map Specification Delta

## MODIFIED Requirements

### Requirement: Selector de mundos
El mapa SHALL mostrar abajo un selector con 4 mundos en este orden: números (`123`), el río (con un marco de diez como icono), formas y la prehistoria (con una hoguera como icono), con el mundo mostrado resaltado. Tocar un mundo abierto SHALL abrir su mapa. Tocar un mundo con candado o que aún no existe SHALL hacer que su botón tiemble sin cambiar el mapa. La prehistoria SHALL mostrarse como un mundo que aún no existe.

#### Scenario: Orden del selector
- **WHEN** se abre el mapa en un móvil horizontal de 844×390
- **THEN** abajo se ven, de izquierda a derecha, `123`, el marco de diez, las formas y la hoguera, sin tapar las estrellas de los niveles

#### Scenario: Mundo no disponible
- **WHEN** el niño toca la hoguera
- **THEN** el botón tiembla y el mapa no cambia

#### Scenario: Cambiar de mundo
- **WHEN** el río está abierto y el niño lo toca desde el mapa de los números
- **THEN** se abre el mapa del río con una transición suave y el botón del río queda resaltado

### Requirement: Mundos en desarrollo
Un mundo en construcción SHALL estar detrás de un interruptor que solo se activa en desarrollo. Con el interruptor apagado, como en el juego publicado, el mundo SHALL mostrarse en el selector como un mundo que aún no existe, sin candado, y SHALL NOT abrirse para ningún perfil. El río SHALL NOT depender de ningún interruptor: está terminado y se abre en el juego publicado según la edad y el progreso.

#### Scenario: Juego publicado
- **WHEN** un perfil de 6 años toca el río en el juego publicado
- **THEN** se abre el mapa del río

#### Scenario: En desarrollo
- **WHEN** un mundo tiene el interruptor apagado (como en el juego publicado) y un perfil de 8 años lo toca
- **THEN** el botón tiembla como el de un mundo que aún no existe, y el mapa no cambia
