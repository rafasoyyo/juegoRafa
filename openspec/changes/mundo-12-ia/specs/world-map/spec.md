# Spec Delta

## ADDED Requirements

### Requirement: Apertura de la inteligencia artificial
El mundo 12 SHALL abrirse cuando el nivel 12 del universo esté hecho o pendiente, para todas las edades, y mostrar un candado hasta entonces. Si el universo no está en esa versión del juego publicado, SHALL seguir con candado. Su botón SHALL llevar la cara del pequeño robot.

#### Scenario: Con 8 años y sin terminar
- **WHEN** un perfil de 8 años que no ha terminado el nivel 12 del universo toca el botón
- **THEN** tiembla con candado y el mapa no cambia

#### Scenario: Una versión sin el mundo 11
- **WHEN** el juego publicado lleva el mundo 12 pero aún no el universo
- **THEN** el botón del mundo 12 muestra un candado a todas las edades y no falla nada

#### Scenario: Al terminar
- **WHEN** un perfil termina el nivel 12 del universo
- **THEN** el botón se abre y muestra su mapa

### Requirement: Meta del mapa de la inteligencia artificial
El mapa del mundo 12 SHALL mostrar arriba la meta de 12 piezas: 12 recuerdos del robot. Cada nivel terminado con estrellas SHALL verse como una pieza más: enciende un recuerdo en la pantalla del robot.

#### Scenario: Pieza nueva
- **WHEN** el niño termina el nivel 3 con estrellas y vuelve al mapa
- **THEN** la tercera pieza aparece con una animación y Rufo salta al nivel 4

#### Scenario: Sin estrellas
- **WHEN** el niño termina un nivel con 0 estrellas
- **THEN** la meta no cambia

### Requirement: Final de la inteligencia artificial
Al volver al mapa con los 12 niveles hechos o pendientes, una vez por perfil, SHALL verse una escena sin texto que se salta tocando: Se enciende el último recuerdo y la pantalla del robot se llena de luz. El robot repasa el viaje: el río, el huevo, la hoguera, la pirámide, el acueducto, la estrella, la mesa, el cuaderno, el reloj y la constelación.

#### Scenario: Se ve una vez
- **WHEN** el perfil que ya vio el final vuelve a abrir el mapa
- **THEN** el mapa se abre sin la escena

### Requirement: El final del viaje
La última parte del final SHALL mostrar: El robot proyecta un arcoíris que llega hasta la madriguera de Rufo, donde empezó todo. Rufo, Lalo y el robot lo miran juntos. Es el final del viaje y ningún mundo se abre después.

#### Scenario: Después del final
- **WHEN** la escena acaba
- **THEN** el mapa queda como siempre y todos los mundos siguen abiertos para repetirlos

### Requirement: Mapa de la inteligencia artificial
El mapa del mundo 12 SHALL tener dos pantallas con los 12 niveles y el castillo unidos por un camino que cruza sus paisajes en orden, sin que el selector tape ningún nivel ni sus estrellas. La luz SHALL ir del amanecer en la colina a la noche en el observatorio, y los paisajes de los niveles sin hacer SHALL verse en penumbra, sin que cueste distinguir sus botones.

#### Scenario: De principio a fin
- **WHEN** se desplaza el mapa del mundo 12 a 844×390
- **THEN** se ven los 12 niveles, el castillo tras el 12 y la meta entera
