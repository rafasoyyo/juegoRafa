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

### Requirement: Surtidores de varias formas
Los surtidores SHALL variar de un nivel a otro: uno junto a su plataforma (5), uno a cada lado de un balcón (6), una escalera de chorros cada vez más altos (8) y tres que suben en ola (10). Todos SHALL ser opcionales: el camino por el suelo SHALL llegar siempre a la bandera.

#### Scenario: Seguir por abajo
- **WHEN** el niño corre por el suelo sin subirse a ningún surtidor
- **THEN** llega a la bandera sin perder ningún reto

### Requirement: Cuerdas que suenan
Cada nivel del mundo 7 SHALL tener al menos una cuerda con adornos colgados que suenan al rozarlos, más agudos cuanto más altos. Ninguna melodía SHALL repetirse en el mundo. Al tocar todos los de una cuerda, la melodía SHALL sonar entera. SHALL NOT pinchar, cortar el paso, tapar otra cosa ni dar galletas.

#### Scenario: La melodía entera
- **WHEN** Rufo roza todos los adornos de una cuerda
- **THEN** la cuerda repite su melodía y los adornos se iluminan uno a uno

#### Scenario: Pasar de largo
- **WHEN** el niño pasa sin rozarlos
- **THEN** no pierde nada y el nivel sigue igual

### Requirement: La sabia de la cúpula
En el nivel 1 del mundo 7, antes del primer reto, una sabia SHALL enseñar la cúpula con el hueco de su estrella, con dibujos y sin texto. SHALL NOT parar a Rufo.

#### Scenario: Primer nivel
- **WHEN** Rufo llega junto a la sabia
- **THEN** ve la cúpula, el hueco y las piezas que faltan, y puede seguir corriendo
