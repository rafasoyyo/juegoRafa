# Spec Delta

## ADDED Requirements

### Requirement: Apertura de los inventos
El mundo 10 SHALL abrirse cuando el nivel 12 del Renacimiento esté hecho o pendiente, para todas las edades, y mostrar un candado hasta entonces. Si el Renacimiento no está en esa versión del juego publicado, SHALL seguir con candado. Su botón SHALL llevar un reloj con un engranaje.

#### Scenario: Con 8 años y sin terminar
- **WHEN** un perfil de 8 años que no ha terminado el nivel 12 del Renacimiento toca el botón
- **THEN** tiembla con candado y el mapa no cambia

#### Scenario: Una versión sin el mundo 9
- **WHEN** el juego publicado lleva el mundo 10 pero aún no el Renacimiento
- **THEN** el botón del mundo 10 muestra un candado a todas las edades y no falla nada

#### Scenario: Al terminar
- **WHEN** un perfil termina el nivel 12 del Renacimiento
- **THEN** el botón se abre y muestra su mapa

### Requirement: Meta del mapa de los inventos
El mapa del mundo 10 SHALL mostrar arriba la meta de 12 piezas: gran reloj de 12 horas. Cada nivel terminado con estrellas SHALL verse como una pieza más: devuelve su hora a la esfera, de la una a las doce.

#### Scenario: Pieza nueva
- **WHEN** el niño termina el nivel 3 con estrellas y vuelve al mapa
- **THEN** la tercera pieza aparece con una animación y Rufo salta al nivel 4

#### Scenario: Sin estrellas
- **WHEN** el niño termina un nivel con 0 estrellas
- **THEN** la meta no cambia

### Requirement: Final de los inventos
Al volver al mapa con los 12 niveles hechos o pendientes, una vez por perfil, SHALL verse una escena sin texto que se salta tocando: Vuelve la última hora y las agujas echan a andar. Dan las doce: los trenes silban, las fábricas arrancan y se encienden las farolas. El paso siguiente está en el requisito del mundo que se abre.

#### Scenario: Se ve una vez
- **WHEN** el perfil que ya vio el final vuelve a abrir el mapa
- **THEN** el mapa se abre sin la escena

### Requirement: El final de los inventos abre el mundo 11
La última parte del final SHALL mostrar: La torre del reloj abre un taller escondido. Dentro está el primer cohete y, por el tejado abierto, cae una estrellita que apenas brilla. SHALL verse solo si el mundo 11 está abierto en esa versión del juego.

#### Scenario: El siguiente aún no existe
- **WHEN** un perfil termina el mundo 10 en una versión sin el mundo 11
- **THEN** el final acaba en el paso anterior y no se abre ningún mundo

### Requirement: Mapa de los inventos
El mapa del mundo 10 SHALL tener dos pantallas con los 12 niveles y el castillo unidos por un camino que cruza sus paisajes en orden, sin que el selector tape ningún nivel ni sus estrellas.

#### Scenario: De principio a fin
- **WHEN** se desplaza el mapa del mundo 10 a 844×390
- **THEN** se ven los 12 niveles, el castillo tras el 12 y la meta entera
