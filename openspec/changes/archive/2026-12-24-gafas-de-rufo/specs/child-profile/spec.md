# child-profile (delta)

## ADDED Requirements

### Requirement: Complementos guardados
Los complementos comprados y puestos de todas las categorías SHALL guardarse en el perfil al comprarlos
o ponérselos, y SHALL ser los mismos en todos los mundos. Un perfil guardado antes de existir una
categoría SHALL conservar sus gorros y sus galletas y empezar sin nada comprado en ella.

#### Scenario: Recargar con gafas
- **WHEN** el niño compra las gafas de sol y recarga la página
- **THEN** al volver con su perfil sigue teniéndolas, puestas, y las galletas restantes

#### Scenario: Perfil anterior a las gafas
- **WHEN** se abre un perfil guardado con la corona puesta, antes de que hubiera gafas
- **THEN** el zorro lleva la corona y va sin gafas
