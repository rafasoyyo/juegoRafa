# Spec Delta

## ADDED Requirements

### Requirement: Apertura de los árabes
Mientras el mundo 7 esté en construcción, su botón SHALL temblar en el juego publicado como el de un mundo que aún no existe. Terminado, SHALL abrirse cuando el nivel 12 de Roma esté hecho o pendiente, para todas las edades, y mostrar un candado hasta entonces. Su botón SHALL llevar una estrella de azulejos.

#### Scenario: Con 8 años y sin terminar
- **WHEN** un perfil de 8 años que no ha terminado el nivel 12 de Roma toca el botón, con el mundo ya terminado
- **THEN** tiembla con candado y el mapa no cambia

#### Scenario: Al terminar
- **WHEN** un perfil termina el nivel 12 de Roma, con el mundo ya terminado
- **THEN** el botón se abre y muestra su mapa

### Requirement: Meta del mapa de los árabes
El mapa del mundo 7 SHALL mostrar arriba la meta de 12 piezas: estrella de azulejos de 12 puntas. Cada nivel terminado con estrellas SHALL verse como una pieza más: coloca una punta de la estrella, en el sentido del reloj.

#### Scenario: Pieza nueva
- **WHEN** el niño termina el nivel 3 con estrellas y vuelve al mapa
- **THEN** la tercera pieza aparece con una animación y Rufo salta al nivel 4

#### Scenario: Sin estrellas
- **WHEN** el niño termina un nivel con 0 estrellas
- **THEN** la meta no cambia

### Requirement: Final de los árabes
Al volver al mapa con los 12 niveles hechos o pendientes, una vez por perfil, SHALL verse una escena sin texto que se salta tocando: Se coloca la última punta y la luz atraviesa la cúpula de colores. La sabia regala a Rufo un tablero de ajedrez. El paso siguiente está en el requisito del mundo que se abre.

#### Scenario: Se ve una vez
- **WHEN** el perfil que ya vio el final vuelve a abrir el mapa
- **THEN** el mapa se abre sin la escena

### Requirement: El final de los árabes abre el mundo 8
La última parte del final SHALL mostrar: El sol baja, y la sombra del caballo de ajedrez crece en la pared hasta dibujar un castillo. SHALL verse solo si el mundo 8 está abierto en esa versión del juego.

#### Scenario: El siguiente aún no existe
- **WHEN** un perfil termina el mundo 7 en una versión sin el mundo 8
- **THEN** el final acaba en el paso anterior y no se abre ningún mundo

### Requirement: Mapa de los árabes
El mapa del mundo 7 SHALL tener dos pantallas con los 12 niveles y el castillo unidos por un camino que cruza sus paisajes en orden, sin que el selector tape ningún nivel ni sus estrellas.

#### Scenario: De principio a fin
- **WHEN** se desplaza el mapa del mundo 7 a 844×390
- **THEN** se ven los 12 niveles, el castillo tras el 12 y la meta entera
