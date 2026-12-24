# pwa-hosting Specification Delta

## ADDED Requirements

### Requirement: La versión se ve en la pantalla de inicio
La pantalla de inicio SHALL mostrar en una esquina, en pequeño, el número de versión de `package.json`, solo con cifras y puntos. Es para el adulto: SHALL NOT ser un botón, tapar ningún dibujo ni hacer falta para jugar.

#### Scenario: Saber qué versión tiene una tablet
- **WHEN** un adulto abre el juego publicado con la versión 1.0.0
- **THEN** en una esquina de la pantalla de inicio se lee «1.0.0»

#### Scenario: El niño toca el número
- **WHEN** el niño toca el número de versión
- **THEN** el juego empieza, como al tocar cualquier otro punto de la pantalla
