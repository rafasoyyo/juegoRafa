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
