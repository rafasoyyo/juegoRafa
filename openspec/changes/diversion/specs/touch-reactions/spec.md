# Spec Delta

## Purpose

Que tocar cualquier cosa del juego tenga una respuesta alegre.

## ADDED Requirements

### Requirement: Cosquillas a Rufo
Tocar a Rufo en el nivel, en el mapa, en la tienda y en la madriguera SHALL hacer que se ría y se menee. En el nivel SHALL NOT pararlo ni cambiar su movimiento.

#### Scenario: En pleno nivel
- **WHEN** el niño toca a Rufo mientras corre
- **THEN** Rufo se ríe y se menea sin dejar de correr

### Requirement: El paisaje responde
Tocar una planta, una nube o un adorno del paisaje en el nivel o en el mapa SHALL moverlo y hacerle soltar algo suyo, que cae y desaparece. Lo que suelta SHALL NOT dar galletas. Un toque en la zona de los mandos SHALL NOT contar.

#### Scenario: Palmera del Nilo
- **WHEN** el niño toca una palmera del mundo de los egipcios
- **THEN** la palmera se sacude y caen dátiles

#### Scenario: Saltar
- **WHEN** el niño pulsa el botón de saltar con una palmera detrás
- **THEN** Rufo salta y la palmera no se mueve

#### Scenario: Arrastrar el mapa
- **WHEN** el niño arrastra el mapa empezando sobre un árbol
- **THEN** el mapa se desplaza y el árbol no responde

### Requirement: Lalo baila al acertar
Al acertar una respuesta de la bandera, Lalo SHALL bailar un momento, sin retrasar la pregunta siguiente.

#### Scenario: Respuesta correcta
- **WHEN** el niño acierta
- **THEN** Lalo baila mientras la respuesta celebra
