# Spec Delta

## ADDED Requirements

### Requirement: Altas en el archivo de cada mundo
Cada mundo del 4 en adelante SHALL dar de alta sus retos, enemigos, pruebas, ambientes, dibujos y efectos en archivos propios, y el registro común SHALL juntarlos. Añadir un tipo a un mundo SHALL NOT requerir editar una lista que usen otros mundos.

#### Scenario: Dos mundos a la vez
- **WHEN** dos ramas de mundos distintos añaden retos, enemigos y pruebas y se fusionan una tras otra
- **THEN** la segunda fusión no tiene conflictos en los registros

#### Scenario: Nombre repetido
- **WHEN** dos mundos dan de alta un tipo con el mismo nombre
- **THEN** `npm test` falla y dice el nombre y los dos mundos

### Requirement: Recursos con el prefijo de su mundo
Todo SVG, textura o efecto de sonido nuevo de un mundo del 4 en adelante SHALL llevar el prefijo de su mundo en el nombre y SHALL anotarse en el apartado de ese mundo de `public/assets/LICENSES.md`. Los recursos comunes SHALL NOT llevar prefijo.

#### Scenario: Recurso sin prefijo
- **WHEN** un mundo añade un SVG sin prefijo que solo usa él
- **THEN** `npm test` falla y dice qué archivo es
