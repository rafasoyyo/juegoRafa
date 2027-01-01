# Spec Delta

## ADDED Requirements

### Requirement: Cuevas a oscuras
En un nivel en penumbra, el escenario SHALL verse en azul oscuro y un círculo de luz cálida, de unas 4 baldosas a cada lado, SHALL acompañar al zorro. Los retos, bloques, fosos y enemigos SHALL distinguirse también fuera del círculo. Las antorchas apagadas SHALL encenderse al pasar y dejar iluminado su tramo. La pantalla SHALL NOT verse nunca negra del todo.

#### Scenario: En juego
- **WHEN** el niño juega un nivel en penumbra a 844×390 y hay un foso fuera del círculo de luz
- **THEN** el foso se distingue por su borde claro antes de llegar a él

#### Scenario: Antorcha y pintura
- **WHEN** Rufo pasa junto a una antorcha apagada y a una pintura de la pared
- **THEN** la antorcha se enciende y su tramo queda iluminado al alejarse, y la pintura aparece con una nota

#### Scenario: La pintora entrega la brasa
- **WHEN** Rufo llega junto a la pintora al empezar el nivel 1
- **THEN** el cuerno con la brasa pasa a su mano y la luz lo acompaña desde entonces

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
