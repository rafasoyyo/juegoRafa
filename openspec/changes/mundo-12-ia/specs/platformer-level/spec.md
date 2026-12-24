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
