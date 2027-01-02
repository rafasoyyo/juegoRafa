# Spec Delta

## ADDED Requirements

### Requirement: Dos caminos a la vez
En un tramo de dos caminos, el de arriba y el de abajo SHALL llegar al mismo punto y ofrecer las mismas galletas. Cada bloque «?» SHALL tener su pareja en el otro camino; golpear uno SHALL apagar el otro, y la pareja SHALL contar una sola vez para las estrellas. Arriba SHALL subirse por una escalera, nunca de un salto desde el suelo, y desde arriba SHALL poder bajarse siempre. Ningún reto SHALL estar dentro de un tramo así.

#### Scenario: En juego
- **WHEN** el niño golpea todos los bloques del camino de arriba y ninguno del de abajo
- **THEN** tiene el 100 % de las galletas de ese tramo y los bloques de abajo se ven apagados

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo
