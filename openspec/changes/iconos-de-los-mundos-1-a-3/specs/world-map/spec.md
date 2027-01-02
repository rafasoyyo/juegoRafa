# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Medalla en el botón 123`
- TO: `### Requirement: Medalla en el botón del arcoíris`

## ADDED Requirements

### Requirement: Dibujo del mundo en su botón
El botón de cada mundo, en el selector y en el álbum de amigos, SHALL llevar un dibujo propio de ese mundo, sin letras ni cifras y distinto de los demás. El del mundo 1 SHALL ser un arcoíris; el del 2, un río que baja de la montaña; y el del 3, un dinosaurio con un volcán.

#### Scenario: Tres primeros mundos
- **WHEN** se abre el mapa a 844×390
- **THEN** los tres primeros botones muestran, enteros y centrados, el arcoíris, el río y el dinosaurio

## MODIFIED Requirements

### Requirement: Selector de mundos
El mapa SHALL mostrar abajo un selector con los mundos en su orden, de números a inteligencia artificial, con el mostrado resaltado y centrado. SHALL desplazarse con el dedo cuando no quepan todos, con botones de al menos 96 px y dejando medio botón a la vista en el borde si hay más. Tocar un mundo abierto SHALL abrir su mapa; tocar uno con candado o que aún no existe SHALL hacer que tiemble. De los que aún no existen SHALL verse solo el primero.

#### Scenario: Orden del selector
- **WHEN** se abre el mapa en un móvil horizontal de 844×390 con tres mundos terminados
- **THEN** abajo se ven, de izquierda a derecha, el arcoíris, el río, el dinosaurio y la hoguera, sin tapar las estrellas de los niveles

#### Scenario: Doce mundos
- **WHEN** existen los 12 mundos y el niño desliza el selector hacia la izquierda
- **THEN** aparecen los mundos siguientes, sin abrir ninguno ni mover el mapa

#### Scenario: Mundo no disponible
- **WHEN** el niño toca un mundo que aún no existe
- **THEN** el botón tiembla y el mapa no cambia

#### Scenario: Cambiar de mundo
- **WHEN** el río está abierto y el niño lo toca desde el mapa de los números
- **THEN** se abre el mapa del río con una transición suave y el botón del río queda resaltado

### Requirement: Medalla en el botón del arcoíris
Con la medalla del arcoíris ganada, el botón del arcoíris del selector SHALL mostrarla en su esquina.

#### Scenario: Medalla del arcoíris en el selector
- **WHEN** el niño ha ganado la medalla del arcoíris y abre cualquier mapa
- **THEN** el botón del arcoíris muestra la medalla en su esquina

### Requirement: La isla en construcción
El tercer botón del selector (el dinosaurio) SHALL abrir el mundo 3, «La isla de los dinosaurios», también en el juego publicado, sin depender de ningún interruptor: con 7 años o más, o al llegar al nivel 12 del río, y con candado en otro caso.

#### Scenario: Juego publicado
- **WHEN** un niño de 8 años toca el botón del dinosaurio en el juego publicado
- **THEN** se abre el mapa de la isla

#### Scenario: Con 6 años
- **WHEN** un perfil de 6 años que no ha llegado al nivel 12 del río toca el botón del dinosaurio
- **THEN** el botón tiembla con candado

### Requirement: Medalla de la huella en el mapa
El mapa de la isla SHALL mostrar el castillo como la parada siguiente a su último nivel y, ganada su medalla, la medalla de la huella junto a él y en la esquina del botón del dinosaurio del selector.

#### Scenario: Medalla en el selector
- **WHEN** un perfil gana el castillo de la isla y vuelve al mapa
- **THEN** el botón del dinosaurio del selector lleva la medalla de la huella
