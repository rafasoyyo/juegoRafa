# Spec Delta

## ADDED Requirements

### Requirement: Tramos a caballo
En un tramo a caballo el zorro SHALL montar al tocar el caballo y bajar al llegar al poste, sin botones nuevos. El salto SHALL ser más largo solo dentro del tramo, y sus fosos SHALL poder cruzarse con ese salto. SHALL NOT haber retos en el tramo ni a menos de 3 baldosas del poste. Si el zorro retrocede más allá del inicio, SHALL bajar del caballo.

#### Scenario: En juego
- **WHEN** Rufo monta, salta un foso ancho y llega al poste
- **THEN** baja del caballo y vuelve a saltar como siempre

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo

#### Scenario: La fresa a caballo
- **WHEN** Rufo llega al poste con la fresa y salta justo antes
- **THEN** cae antes de la pared o del hueco del reto siguiente, porque el poste queda a 8 baldosas o más de su zona

### Requirement: Anillas de torneo
Cada tramo a caballo SHALL llevar anillas doradas: en arco sobre cada foso, por donde pasa un buen salto, y entre fosos, unas a la altura del jinete y otras que piden saltar. Al pasar por una, Rufo SHALL ensartarla y SHALL sonar una nota más aguda que la anterior. Al llegar al poste, SHALL colgar de él una cinta por anilla y el público SHALL celebrarlo, también con ninguna. Las anillas SHALL NOT dar ni quitar galletas ni estrellas.

#### Scenario: Ensartar anillas
- **WHEN** Rufo cruza el tramo y ensarta cinco anillas
- **THEN** suenan cinco notas que suben, el poste muestra cinco cintas y el público lanza pétalos

#### Scenario: Sin ninguna
- **WHEN** Rufo llega al poste sin ensartar ninguna
- **THEN** el público también lo saluda y no se pierde nada
