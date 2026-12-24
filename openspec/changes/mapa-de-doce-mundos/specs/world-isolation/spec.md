# Spec Delta

## ADDED Requirements

### Requirement: Probar un mundo sin el anterior
Con `npm run dev` y en las previews, un mundo cuyo mundo anterior no está en esa versión SHALL abrirse sin candado. En el juego publicado SHALL seguir cerrado.

#### Scenario: Rama de un mundo suelto
- **WHEN** se abre en desarrollo la rama del mundo 9, que no tiene el mundo 8
- **THEN** el botón del mundo 9 abre su mapa

#### Scenario: Publicado
- **WHEN** se publica por error una versión con el mundo 9 y sin el 8
- **THEN** el mundo 9 no se puede abrir

### Requirement: Probar un mundo en construcción sin candado
Con `npm run dev` y en las previews, un mundo en construcción SHALL abrirse sin candado, para cualquier edad y sin haber jugado los anteriores. En el juego publicado SHALL NOT abrirse. Al quitar el interruptor de construcción, SHALL valer su puerta de siempre en todas partes.

#### Scenario: Preview sin partidas guardadas
- **WHEN** un perfil nuevo toca en una preview el botón de un mundo en construcción
- **THEN** se abre su mapa

#### Scenario: Mundo terminado
- **WHEN** un mundo deja de estar en construcción y el perfil no ha llegado al final del anterior
- **THEN** su botón lleva candado, también en una preview
