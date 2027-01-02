# game-audio Specification (delta)

## MODIFIED Requirements

### Requirement: Efectos de los botones
Todo botón que responde a un toque SHALL sonar con un «pop» suave al pulsarlo. Tocar algo bloqueado
o no disponible (nivel con candado, mundo o categoría bloqueados, botón de comprar un gorro sin galletas suficientes)
SHALL sonar con un «todavía no» amable mientras tiembla. Los botones de mover y saltar del nivel
SHALL NOT sonar al tocarlos.

#### Scenario: Botón normal
- **WHEN** el niño toca el botón de la casa en el nivel
- **THEN** suena el «pop» y se vuelve al mapa

#### Scenario: Nivel bloqueado
- **WHEN** el niño toca un nivel con candado
- **THEN** suena el «todavía no» mientras el candado tiembla

#### Scenario: Gorro sin galletas suficientes
- **WHEN** el niño toca el botón de comprar un gorro que cuesta más galletas de las que tiene
- **THEN** suena el «todavía no» mientras el botón tiembla
