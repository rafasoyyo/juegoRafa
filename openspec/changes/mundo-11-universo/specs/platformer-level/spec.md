# Spec Delta

## ADDED Requirements

### Requirement: Gravedad baja
En un nivel de gravedad baja, el salto del zorro SHALL subir como mucho un tercio más y durar alrededor de una vez y media más, con el mismo control en el aire y sin salirse de la pantalla. La caída SHALL tener una velocidad máxima. Los huecos, escalones y fosos SHALL validarse con el salto de ese nivel. Los demás niveles SHALL jugarse igual que antes.

#### Scenario: En juego
- **WHEN** Rufo salta en un nivel de gravedad baja y suelta el botón pronto
- **THEN** hace un salto corto, más lento que con gravedad normal, y cae donde el niño lo dirige

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
