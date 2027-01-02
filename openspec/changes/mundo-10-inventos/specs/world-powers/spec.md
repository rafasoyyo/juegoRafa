# Spec Delta

## ADDED Requirements

### Requirement: El poder de los inventos, el electroimán
Con el electroimán, los bloques «?» que queden cerca de Rufo SHALL abrirse solos, de uno en uno, y su galleta SHALL volar hasta él. SHALL NOT cambiar el salto ni la carrera, así que SHALL NOT plegarse cerca de los retos, y SHALL NOT resolver ningún reto ni proteger de los rivales. Cada galleta SHALL contar una sola vez, igual que si Rufo golpeara el bloque.

#### Scenario: Pasar cerca de una fila
- **WHEN** Rufo lleva el electroimán y corre por debajo de una fila de tres bloques sin abrir
- **THEN** los tres se abren uno detrás de otro, sus galletas vuelan hasta Rufo y el contador sube tres

#### Scenario: Ante un reto
- **WHEN** Rufo llega con el electroimán a un reto sin resolver
- **THEN** los bloques del reto no se mueven y hay que elegir la respuesta
