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

### Requirement: Asteroides que flotan
En los niveles 6, 8, 9, 10, 11 y 12 del mundo 11 SHALL haber asteroides que van y vienen o suben y bajan despacio y que llevan a Rufo encima sin tirarlo. SHALL NOT estar en la zona de un reto.

#### Scenario: Dejarse llevar
- **WHEN** Rufo se sube a un asteroide que flota y se queda quieto
- **THEN** el asteroide lo lleva y Rufo no se cae

### Requirement: Constelaciones del camino
Cada nivel del mundo 11 SHALL tener un grupo de estrellas apagadas que se encienden al pasar saltando, cada una con su nota; con todas encendidas SHALL verse la figura que forman. SHALL NOT hacer falta para pasar, ni dar galletas, ni estorbar a un reto.

#### Scenario: Encenderlas todas
- **WHEN** Rufo toca la última estrella apagada de la constelación de un nivel
- **THEN** las líneas de luz dibujan la figura y suena un remate

#### Scenario: Pasar de largo
- **WHEN** Rufo pasa corriendo por debajo sin saltar
- **THEN** no ocurre nada y el camino sigue libre

### Requirement: El despegue del principio
Al principio del nivel 1 del mundo 11 SHALL verse, sin texto, cómo cae una estrellita que se apaga y el cohete que espera para devolverla. SHALL NOT cortar el paso ni aparecer en otro nivel.

#### Scenario: Llegar al cohete
- **WHEN** Rufo llega junto al cohete en el nivel 1
- **THEN** ve caer la estrellita y puede seguir corriendo
