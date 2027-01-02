# Spec Delta

## ADDED Requirements

### Requirement: El robot que imita
En un tramo con el robot, este SHALL seguir al zorro por su propio piso y repetir sus saltos medio segundo después. Pulsar un botón con el salto del robot SHALL abrir un camino extra. El robot SHALL NOT chocar, caerse ni cortar el paso. Tras tres saltos sin acertar, Lalo SHALL pulsar el botón. SHALL NOT haber retos dentro del tramo.

#### Scenario: En juego
- **WHEN** Rufo salta cuando el robot está debajo del botón
- **THEN** medio segundo después el robot salta, pulsa el botón y baja la plataforma con galletas

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo

#### Scenario: Con 4 años
- **WHEN** un perfil de 4 años llega a un tramo con el robot
- **THEN** el botón es más ancho y se ilumina cuando Rufo está en su sitio para saltar

#### Scenario: Lalo ayuda
- **WHEN** el robot ha repetido tres saltos sin dar al botón
- **THEN** Lalo vuela hasta él, lo pulsa y baja la plataforma

### Requirement: La cámara de los recuerdos
Cada nivel del mundo 12 SHALL tener una cámara con un botón que se toca saltando. Al tocarlo SHALL saltar un destello y SHALL salir una foto de Rufo con el recuerdo de ese nivel, con la ropa que lleve puesta. La foto SHALL quedarse solo en la pantalla: SHALL NOT usar la cámara del dispositivo ni guardarse. SHALL NOT hacer falta para pasar, ni dar galletas, ni estorbar a un reto.

#### Scenario: Una foto en el Nilo
- **WHEN** Rufo salta y toca el botón de la cámara del nivel 5
- **THEN** salta un destello y en el marco aparece Rufo junto a la pirámide

#### Scenario: Pasar de largo
- **WHEN** Rufo pasa bajo la cámara sin tocar el botón
- **THEN** no ocurre nada y el camino sigue libre

### Requirement: El robot despierta
En el nivel 1 del mundo 12 SHALL esperar el robot apagado y, al llegar Rufo, SHALL abrir los ojos con la pantalla vacía; entonces Lalo SHALL enseñarle sin texto un dibujo del arcoíris y SHALL encenderse una luz pequeña. SHALL NOT cortar el paso ni repetirse en otro nivel.

#### Scenario: Llegar junto al robot
- **WHEN** Rufo llega junto al robot en el nivel 1
- **THEN** el robot abre los ojos, aparece el arcoíris, se enciende su luz y Rufo puede seguir corriendo
