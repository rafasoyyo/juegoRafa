# Spec Delta

## ADDED Requirements

### Requirement: Apertura de Roma
Mientras el mundo 6 esté en construcción, su botón SHALL temblar en el juego publicado como el de un mundo que aún no existe. Terminado, SHALL abrirse cuando el nivel 12 de Egipto esté hecho o pendiente, para todas las edades, y mostrar un candado hasta entonces. Su botón SHALL llevar tres arcos de acueducto.

#### Scenario: Con 8 años y sin terminar
- **WHEN** un perfil de 8 años que no ha terminado el nivel 12 de Egipto toca el botón, con el mundo ya terminado
- **THEN** tiembla con candado y el mapa no cambia

#### Scenario: Al terminar
- **WHEN** un perfil termina el nivel 12 de Egipto, con el mundo ya terminado
- **THEN** el botón se abre y muestra su mapa

### Requirement: Meta del mapa de Roma
El mapa del mundo 6 SHALL mostrar arriba la meta de 12 piezas: acueducto de 12 arcos. Cada nivel terminado con estrellas SHALL verse como una pieza más: levanta un arco del acueducto, de izquierda a derecha.

#### Scenario: Pieza nueva
- **WHEN** el niño termina el nivel 3 con estrellas y vuelve al mapa
- **THEN** la tercera pieza aparece con una animación y Rufo salta al nivel 4

#### Scenario: Sin estrellas
- **WHEN** el niño termina un nivel con 0 estrellas
- **THEN** la meta no cambia

### Requirement: Final de Roma
Al volver al mapa con los 12 niveles hechos o pendientes, una vez por perfil, SHALL verse una escena sin texto que se salta tocando: Se cierra el último arco y el agua corre por encima de los doce. La fuente de la plaza vuelve a saltar y la gente la celebra. El paso siguiente está en el requisito del mundo que se abre.

#### Scenario: Se ve una vez
- **WHEN** el perfil que ya vio el final vuelve a abrir el mapa
- **THEN** el mapa se abre sin la escena

### Requirement: El final de Roma abre el mundo 7
La última parte del final SHALL mostrar: El agua que sobra sigue por una acequia, cruza el campo y llega a un jardín con azulejos. SHALL verse solo si el mundo 7 está abierto en esa versión del juego.

#### Scenario: El siguiente aún no existe
- **WHEN** un perfil termina el mundo 6 en una versión sin el mundo 7
- **THEN** el final acaba en el paso anterior y no se abre ningún mundo

### Requirement: Mapa de Roma
El mapa del mundo 6 SHALL tener dos pantallas con los 12 niveles y el castillo unidos por un camino que cruza sus paisajes en orden, sin que el selector tape ningún nivel ni sus estrellas.

#### Scenario: De principio a fin
- **WHEN** se desplaza el mapa del mundo 6 a 844×390
- **THEN** se ven los 12 niveles, el castillo tras el 12 y la meta entera
