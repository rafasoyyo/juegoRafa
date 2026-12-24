# Spec Delta

## ADDED Requirements

### Requirement: Surtidores que elevan
Un surtidor SHALL subir y bajar con un ritmo fijo, avisar con un borboteo antes de subir y llevar al zorro que esté encima hasta su altura, de 3 baldosas como mucho, sin lanzarlo. El zorro SHALL poder dirigirse y salir en cualquier momento. SHALL NOT haber surtidores en la zona de un reto ni a menos de 3 baldosas de ella.

#### Scenario: En juego
- **WHEN** Rufo se pone sobre un surtidor cuando empieza a subir
- **THEN** sube con el agua hasta la altura de la plataforma y puede pasar a ella andando

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
