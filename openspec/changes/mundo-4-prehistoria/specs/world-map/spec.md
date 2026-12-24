# Spec Delta

## ADDED Requirements

### Requirement: Apertura de la prehistoria
Mientras el mundo 4 esté en construcción, su botón SHALL temblar en el juego publicado como el de un mundo que aún no existe. Terminado, SHALL abrirse cuando el nivel 12 de la isla esté hecho o pendiente, para todas las edades, y mostrar un candado hasta entonces. Su botón SHALL llevar una hoguera.

#### Scenario: Con 8 años y sin terminar
- **WHEN** un perfil de 8 años que no ha terminado el nivel 12 de la isla toca el botón, con el mundo ya terminado
- **THEN** tiembla con candado y el mapa no cambia

#### Scenario: Al terminar
- **WHEN** un perfil termina el nivel 12 de la isla, con el mundo ya terminado
- **THEN** el botón se abre y muestra su mapa

### Requirement: Meta del mapa de la prehistoria
El mapa del mundo 4 SHALL mostrar arriba la meta de 12 piezas: hogar de 12 piedras. Cada nivel terminado con estrellas SHALL verse como una pieza más: enciende una piedra del hogar, en círculo.

#### Scenario: Pieza nueva
- **WHEN** el niño termina el nivel 3 con estrellas y vuelve al mapa
- **THEN** la tercera pieza aparece con una animación y Rufo salta al nivel 4

#### Scenario: Sin estrellas
- **WHEN** el niño termina un nivel con 0 estrellas
- **THEN** la meta no cambia

### Requirement: Final de la prehistoria
Al volver al mapa con los 12 niveles hechos o pendientes, una vez por perfil, SHALL verse una escena sin texto que se salta tocando: Se enciende la última piedra y Rufo entrega el cuerno con la brasa a la pintora. La hoguera prende y el clan se acerca a calentarse, con el mamut al fondo. El paso siguiente está en el requisito del mundo que se abre.

#### Scenario: Se ve una vez
- **WHEN** el perfil que ya vio el final vuelve a abrir el mapa
- **THEN** el mapa se abre sin la escena

### Requirement: El final de la prehistoria abre el mundo 5
La última parte del final SHALL mostrar: La luz descubre en la roca un sol y tres triángulos, que se vuelven pirámides. SHALL verse solo si el mundo 5 está abierto en esa versión del juego.

#### Scenario: El siguiente aún no existe
- **WHEN** un perfil termina el mundo 4 en una versión sin el mundo 5
- **THEN** el final acaba en el paso anterior y no se abre ningún mundo

### Requirement: Mapa de la prehistoria
El mapa del mundo 4 SHALL tener dos pantallas con los 12 niveles y el castillo unidos por un camino que cruza sus paisajes en orden, sin que el selector tape ningún nivel ni sus estrellas.

#### Scenario: De principio a fin
- **WHEN** se desplaza el mapa del mundo 4 a 844×390
- **THEN** se ven los 12 niveles, el castillo tras el 12 y la meta entera

## MODIFIED Requirements

### Requirement: Final de la isla
Al volver al mapa con todos los niveles de la isla hechos o pendientes, una vez por perfil, Rufo SHALL saltar de alegría y SHALL verse una viñeta sin texto: el huevo en el nido del cráter, la mamá dinosaurio que se asoma, el huevo que se raja y se abre, y un bebé que da un saltito. Si la prehistoria se puede abrir en esa versión, después SHALL verse una cueva con pinturas y una hoguera apagada, y su botón SHALL perder el candado. Un toque SHALL saltarla.

#### Scenario: Se ve una vez
- **WHEN** un perfil que ya vio el final de la isla vuelve a abrir su mapa
- **THEN** el mapa se abre sin la viñeta

#### Scenario: Con la prehistoria en construcción
- **WHEN** un perfil termina la isla en el juego publicado y la prehistoria sigue en construcción
- **THEN** el final acaba con el saltito del bebé, como hasta ahora
