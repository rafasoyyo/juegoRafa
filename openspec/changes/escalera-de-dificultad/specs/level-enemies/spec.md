# Spec Delta

## ADDED Requirements

### Requirement: Rivales propios desde el mundo 4
Cada mundo del 4 en adelante SHALL usar solo enemigos dados de alta por él y acordes a su tema. SHALL NOT usar el erizo, la abeja ni otro enemigo de otro mundo. SHALL haber uno de suelo desde el nivel 1 y uno de aire desde el 2, o desde el primer nivel al aire libre. Los enemigos SHALL ser animales, máquinas o cosas, nunca personas.

#### Scenario: Cualquier nivel desde el mundo 4
- **WHEN** se abre muchas veces cualquier nivel de un mundo del 4 en adelante
- **THEN** todos los enemigos que salen son de ese mundo

### Requirement: Rivales con 3 y 4 años
En los mundos del 4 en adelante, con un perfil de 3 o 4 años SHALL haber como mucho cuatro enemigos por nivel, y SHALL NOT salir el enemigo que llega en el nivel 10 o después.

#### Scenario: Último nivel con 4 años
- **WHEN** un perfil de 4 años abre el nivel 12 de un mundo del 4 en adelante
- **THEN** hay cuatro enemigos como mucho y ninguno es el último del mundo

#### Scenario: El mismo nivel con 7 años
- **WHEN** un perfil de 7 años abre ese nivel
- **THEN** salen todos los enemigos que fija el mundo para el nivel 12

## MODIFIED Requirements

### Requirement: Cantidad de enemigos por nivel
En los mundos 1 a 3, el número de enemigos SHALL crecer con el nivel: 2 en el nivel 1, 3 en el 2, 4 en el 3, 5 en el 4, 6 en el 5, 7 en el 6, 7 en el 7, 8 en el 8, 8 en el 9, 9 en el 10, 9 en el 11 y 10 en el 12. En el nivel 1 SHALL salir solo el erizo; la abeja SHALL poder salir a partir del nivel 2. Desde el mundo 4, la cantidad SHALL ser la que fije cada mundo.

#### Scenario: Primer nivel
- **WHEN** se abre el nivel 1 del mundo 1
- **THEN** hay exactamente dos enemigos y ambos son erizos

#### Scenario: Sexto nivel
- **WHEN** se abre el nivel 6 del mundo 1
- **THEN** hay exactamente siete enemigos, que pueden ser erizos, abejas o una mezcla

#### Scenario: Último nivel
- **WHEN** se abre el nivel 12 del mundo 1
- **THEN** hay exactamente diez enemigos, que pueden ser erizos, abejas o una mezcla

#### Scenario: Caben todos
- **WHEN** se abre cualquiera de los niveles 1 a 12, muchas veces seguidas
- **THEN** salen siempre todos los enemigos de su nivel, cada uno en un tramo distinto de suelo llano y respetando las zonas seguras
