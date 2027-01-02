# Spec Delta

## ADDED Requirements

### Requirement: El poder de los árabes, el azulejo mágico
Con el azulejo, cada vez que Rufo salta en el aire SHALL aparecer un azulejo bajo sus pies desde el que vuelve a saltar. Cada azulejo SHALL durar poco más de un segundo, avisar antes de irse y atravesarse desde abajo; SHALL NOT haber más de tres a la vez. Cerca de un reto sin resolver el poder SHALL plegarse y SHALL NOT dejar azulejos.

#### Scenario: Una escalera en el aire
- **WHEN** Rufo lleva el azulejo y pulsa saltar tres veces sin tocar el suelo
- **THEN** sube por tres azulejos que aparecen bajo sus pies

#### Scenario: Ante un reto
- **WHEN** Rufo llega con el azulejo a un reto sin resolver
- **THEN** saltar en el aire no deja ningún azulejo y el reto no se puede pasar sin resolverlo
