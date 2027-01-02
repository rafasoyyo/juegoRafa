# Spec Delta

## ADDED Requirements

### Requirement: Cintas y ruedas en marcha
Una cinta SHALL mover al zorro en el sentido de sus flechas a menos de la mitad de su velocidad de carrera, también si está quieto, y SHALL NOT llevarlo a un foso ni a un enemigo. Una rueda SHALL girar despacio con sus plataformas siempre planas y sostener al zorro sin tirarlo. SHALL NOT haber cintas ni ruedas en la zona de un reto.

#### Scenario: En juego
- **WHEN** Rufo corre contra una cinta que va hacia la izquierda
- **THEN** avanza hacia la derecha, más despacio, y al pararse la cinta lo devuelve hacia atrás

#### Scenario: Sin saltarse un reto
- **WHEN** el niño usa la novedad cerca de un reto sin resolver
- **THEN** no puede pasar al otro lado hasta resolverlo

#### Scenario: Subir con la rueda
- **WHEN** una plataforma de la rueda pasa junto al suelo y Rufo se pone encima
- **THEN** la plataforma lo sube sin tirarlo, y desde arriba puede pasar a un piso al que no se llega saltando

#### Scenario: Igual en todas las pantallas
- **WHEN** Rufo da una vuelta en la rueda a 30, a 60 y a 120 fotogramas por segundo
- **THEN** pasa por los mismos sitios y no se separa de la plataforma

### Requirement: Los relojes del camino
Cada nivel del mundo 10 SHALL tener un reloj de calle parado con una campana que se toca saltando. Al tocarla, las agujas SHALL girar hasta la hora del nivel (la una en el 1, las doce en el 12) y SHALL dar tantas campanadas como horas, con una luz por campanada. SHALL NOT hacer falta para pasar, ni dar galletas, ni estorbar a un reto.

#### Scenario: Las tres
- **WHEN** Rufo salta y toca la campana del reloj del nivel 3
- **THEN** la aguja corta acaba en el 3 y la larga en el 12, y suenan tres campanadas con tres luces

#### Scenario: Pasar de largo
- **WHEN** Rufo pasa bajo el reloj sin tocar la campana
- **THEN** no ocurre nada y el camino sigue libre

### Requirement: La maquinista del principio
En el nivel 1 del mundo 10 SHALL esperar la maquinista junto a un tren quieto y, al llegar Rufo, SHALL enseñarle sin texto el gran reloj parado y la hora que falta. SHALL NOT cortar el paso ni aparecer en otro nivel.

#### Scenario: Llegar a la plaza
- **WHEN** Rufo llega junto a la maquinista en el nivel 1
- **THEN** se ve el gran reloj sin horas, se enciende la una y Rufo puede seguir corriendo
