# Spec Delta

## ADDED Requirements

### Requirement: El poder de la inteligencia artificial, el eco
Con el eco, una copia de luz de Rufo SHALL ir por delante de él y repetir sus saltos. Cada bloque «?» que la copia golpee al saltar SHALL abrirse y su galleta SHALL volar hasta Rufo, y el rival que toque SHALL quedarse quieto y sin pinchar unos segundos. SHALL NOT cambiar el salto ni la carrera, así que SHALL NOT plegarse cerca de los retos, y SHALL NOT resolver ningún reto. Cada galleta SHALL contar una sola vez.

#### Scenario: Saltar antes de llegar
- **WHEN** Rufo lleva el eco y salta cuando la copia pasa bajo un bloque sin abrir
- **THEN** el bloque se abre, su galleta vuela hasta Rufo y el contador sube uno

#### Scenario: Un rival por delante
- **WHEN** la copia toca a un rival
- **THEN** el rival se queda quieto, Rufo puede pasar por encima sin pincharse y al rato sigue su camino

#### Scenario: Ante un reto
- **WHEN** Rufo llega con el eco a un reto sin resolver y salta
- **THEN** los bloques del reto no responden a la copia y hay que elegir la respuesta
