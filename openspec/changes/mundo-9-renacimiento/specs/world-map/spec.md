# Spec Delta

## ADDED Requirements

### Requirement: Apertura del Renacimiento
Mientras el mundo 9 esté en construcción, su botón SHALL temblar en el juego publicado como el de un mundo que aún no existe. Terminado, SHALL abrirse cuando el nivel 12 de los caballeros esté hecho o pendiente, para todas las edades, y mostrar un candado hasta entonces. Su botón SHALL llevar un cuaderno con un ala dibujada.

#### Scenario: Con 8 años y sin terminar
- **WHEN** un perfil de 8 años que no ha terminado el nivel 12 de los caballeros toca el botón, con el mundo ya terminado
- **THEN** tiembla con candado y el mapa no cambia

#### Scenario: Al terminar
- **WHEN** un perfil termina el nivel 12 de los caballeros, con el mundo ya terminado
- **THEN** el botón se abre y muestra su mapa

### Requirement: Meta del mapa del Renacimiento
El mapa del mundo 9 SHALL mostrar arriba la meta de 12 piezas: cuaderno de 12 dibujos. Cada nivel terminado con estrellas SHALL verse como una pieza más: devuelve un dibujo al cuaderno.

#### Scenario: Pieza nueva
- **WHEN** el niño termina el nivel 3 con estrellas y vuelve al mapa
- **THEN** la tercera pieza aparece con una animación y Rufo salta al nivel 4

#### Scenario: Sin estrellas
- **WHEN** el niño termina un nivel con 0 estrellas
- **THEN** la meta no cambia

### Requirement: Final del Renacimiento
Al volver al mapa con los 12 niveles hechos o pendientes, una vez por perfil, SHALL verse una escena sin texto que se salta tocando: Vuelve la última página y el cuaderno se cierra con su cinta. La inventora lo abre por el final: hay un engranaje dibujado. El paso siguiente está en el requisito del mundo que se abre.

#### Scenario: Se ve una vez
- **WHEN** el perfil que ya vio el final vuelve a abrir el mapa
- **THEN** el mapa se abre sin la escena

### Requirement: El final del Renacimiento abre el mundo 10
La última parte del final SHALL mostrar: El engranaje empieza a girar en el papel, se levanta de la página y mueve otro, y otro más, hasta un gran reloj parado. SHALL verse solo si el mundo 10 está abierto en esa versión del juego.

#### Scenario: El siguiente aún no existe
- **WHEN** un perfil termina el mundo 9 en una versión sin el mundo 10
- **THEN** el final acaba en el paso anterior y no se abre ningún mundo

### Requirement: Mapa del Renacimiento
El mapa del mundo 9 SHALL tener dos pantallas con los 12 niveles y el castillo unidos por un camino que cruza sus paisajes en orden, sin que el selector tape ningún nivel ni sus estrellas.

#### Scenario: De principio a fin
- **WHEN** se desplaza el mapa del mundo 9 a 844×390
- **THEN** se ven los 12 niveles, el castillo tras el 12 y la meta entera
