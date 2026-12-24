# Spec Delta

## ADDED Requirements

### Requirement: Meta de 12 piezas por mundo
Cada mundo SHALL poder poner en su mapa una meta propia de 12 piezas, una por nivel hecho o pendiente. Al volver con una pieza nueva, la cámara SHALL ir a ella, la pieza SHALL aparecer con una animación y después Rufo SHALL saltar al nivel siguiente. Un toque SHALL acabar la animación. Las piezas ya ganadas SHALL NOT animarse al abrir el perfil.

#### Scenario: Pieza nueva
- **WHEN** el niño termina por primera vez el nivel 5 de un mundo con meta propia
- **THEN** la cámara muestra la quinta pieza, que aparece, y Rufo salta al nivel 6

### Requirement: El final enlaza con el mundo siguiente
El final de un mundo SHALL poder terminar con una parte que presenta el mundo siguiente. Esa parte SHALL verse solo si ese mundo se puede abrir en esa versión; si no, el final SHALL acabar antes sin que falte nada. Un mundo que se abra después SHALL aparecer abierto sin repetir el final.

#### Scenario: Llega un mundo nuevo
- **WHEN** un perfil terminó un mundo antes de que existiera el siguiente y actualiza el juego
- **THEN** el mundo nuevo aparece abierto en el selector y el final no se repite

## MODIFIED Requirements

### Requirement: Selector de mundos
El mapa SHALL mostrar abajo un selector con los mundos en su orden, de números a inteligencia artificial, con el mostrado resaltado y centrado. SHALL desplazarse con el dedo cuando no quepan todos, con botones de al menos 96 px y dejando medio botón a la vista en el borde si hay más. Tocar un mundo abierto SHALL abrir su mapa; tocar uno con candado o que aún no existe SHALL hacer que tiemble. De los que aún no existen SHALL verse solo el primero.

#### Scenario: Orden del selector
- **WHEN** se abre el mapa en un móvil horizontal de 844×390 con tres mundos terminados
- **THEN** abajo se ven, de izquierda a derecha, `123`, el marco de diez, las formas y la hoguera, sin tapar las estrellas de los niveles

#### Scenario: Doce mundos
- **WHEN** existen los 12 mundos y el niño desliza el selector hacia la izquierda
- **THEN** aparecen los mundos siguientes, sin abrir ninguno ni mover el mapa

#### Scenario: Mundo no disponible
- **WHEN** el niño toca un mundo que aún no existe
- **THEN** el botón tiembla y el mapa no cambia

#### Scenario: Cambiar de mundo
- **WHEN** el río está abierto y el niño lo toca desde el mapa de los números
- **THEN** se abre el mapa del río con una transición suave y el botón del río queda resaltado
