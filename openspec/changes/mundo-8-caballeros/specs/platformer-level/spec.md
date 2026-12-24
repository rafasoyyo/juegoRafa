# Spec Delta

## ADDED Requirements

### Requirement: Tramos a caballo
En un tramo a caballo el zorro SHALL montar al tocar el caballo y bajar al llegar al poste, sin botones nuevos. El salto SHALL ser más largo solo dentro del tramo, y sus fosos SHALL poder cruzarse con ese salto. SHALL NOT haber retos en el tramo ni a menos de 3 baldosas del poste. Si el zorro retrocede más allá del inicio, SHALL bajar del caballo.

#### Scenario: En juego
- **WHEN** Rufo monta, salta un foso ancho y llega al poste
- **THEN** baja del caballo y vuelve a saltar como siempre

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
