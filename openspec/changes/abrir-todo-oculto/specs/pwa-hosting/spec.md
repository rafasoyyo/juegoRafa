# Spec Delta

## MODIFIED Requirements

### Requirement: La versión se ve en la pantalla de inicio
La pantalla de inicio SHALL mostrar en una esquina, en pequeño, el número de versión de `package.json`: solo cifras y puntos en el juego publicado, y además la rama y el contador en una preview. Es para el adulto: SHALL NOT parecer un botón, tapar ningún dibujo ni hacer falta para jugar. Su único uso SHALL ser el gesto oculto de `world-map`.

#### Scenario: Saber qué versión tiene una tablet
- **WHEN** un adulto abre el juego publicado con la versión 1.0.0
- **THEN** en una esquina de la pantalla de inicio se lee «1.0.0»

#### Scenario: Saber qué preview se está probando
- **WHEN** un adulto abre la preview `1.0.0-mundo4.57`
- **THEN** en esa esquina se lee «1.0.0-mundo4.57»

#### Scenario: El niño toca el número
- **WHEN** el niño toca el número de versión una vez
- **THEN** no pasa nada y la pantalla de inicio sigue esperando
