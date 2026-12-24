# Spec Delta

## Purpose

Definir cómo un nivel añade una novedad de juego y las reglas que todas cumplen.

## ADDED Requirements

### Requirement: Novedades como datos del nivel
Un nivel SHALL poder activar una novedad de juego con un dato en su JSON. Un nivel sin ese dato SHALL jugarse exactamente igual que antes. Añadir una novedad SHALL NOT requerir cambiar las escenas ni los niveles de otros mundos.

#### Scenario: Nivel sin novedad
- **WHEN** se juega cualquier nivel de los mundos 1 a 3
- **THEN** el salto, los huecos y la duración son los de siempre

### Requirement: Ninguna novedad salta un reto
Ninguna novedad SHALL permitir pasar un reto sin resolverlo. Las que ayudan a llegar más alto o más lejos SHALL quedar a 3 baldosas o más de cualquier reto; si cambian el salto en todo el nivel, los huecos y las puertas SHALL agrandarse a su medida.

#### Scenario: Novedad junto a un reto
- **WHEN** un nivel coloca un surtidor a una baldosa de una puerta
- **THEN** `npm test` falla y dice el nivel y el reto

### Requirement: Todo tramo se puede pasar
Cada foso, escalón y plataforma SHALL comprobarse con el salto que tiene el zorro en ese punto. El zorro SHALL poder seguir siempre hacia la bandera, también si no usa bien la novedad, y SHALL NOT quedarse atascado.

#### Scenario: Foso ancho fuera de su tramo
- **WHEN** un foso que solo se cruza a caballo queda fuera del tramo a caballo
- **THEN** `npm test` falla y dice qué foso es

#### Scenario: Sin explicación escrita
- **WHEN** un niño llega por primera vez a una novedad
- **THEN** entiende qué hacer por el dibujo o por Lalo, sin leer
