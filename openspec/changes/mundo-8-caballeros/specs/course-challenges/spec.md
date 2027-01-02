# Spec Delta

## ADDED Requirements

### Requirement: El escudo partido
El reto A de los caballeros (`split-shield`) SHALL mostrar una puerta con un escudo grande y redondo, para que sus cuartos sean iguales, al que le falta una parte; los bloques llevan trozos de escudo. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** al escudo le falta la mitad derecha y un niño de 8 años golpea el bloque con dos cuartos
- **THEN** los dos cuartos llenan la mitad y la puerta se abre

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El escudo partido: según la edad
El reto «El escudo partido» SHALL pedir, de 3 a 4 años: la mitad que falta, entre dos trozos; de 5 a 6: la mitad o el cuarto que falta, entre tres trozos; de 7 a 8: los tres cuartos que faltan, o los dos cuartos que hacen una mitad, entre tres trozos. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El escudo partido»
- **THEN** el reto pide la mitad que falta, entre dos trozos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El escudo partido»
- **THEN** el reto pide los tres cuartos que faltan, o los dos cuartos que hacen una mitad, entre tres trozos

### Requirement: El escudo partido: acierto y fallos
Al acertar SHALL verse cómo el trozo encaja, el escudo brilla y la puerta se abre. Al primer fallo, cómo el trozo se posa en el hueco, sobra o falta un borde y vuelve; al segundo, cómo unas líneas dividen el escudo en partes iguales y el hueco se cuenta con ellas. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el trozo correcto encaja solo. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El escudo partido»
- **THEN** unas líneas dividen el escudo en partes iguales y el hueco se cuenta con ellas

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El escudo partido»
- **THEN** el trozo correcto encaja solo, el paso queda libre y el contador de galletas no baja

### Requirement: El puente levadizo
El reto B de los caballeros (`drawbridge`) SHALL mostrar un puente levadizo subido, con una cadena de muestra y un cartel con dos barras, la gris de la muestra y la roja de la que hace falta, que dice si es igual, la mitad o el doble; los bloques llevan cadenas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** la muestra tiene 8 eslabones, el cartel pide la mitad y un niño de 6 años golpea la cadena de 4
- **THEN** el puente baja y se puede cruzar

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El puente levadizo: según la edad
El reto «El puente levadizo» SHALL pedir, de 3 a 4 años: la cadena igual de larga que la muestra, entre dos; de 5 a 6: la cadena que mide la mitad que la muestra, entre tres, con hasta 8 eslabones; de 7 a 8: la mitad o el doble, entre tres cifras de eslabones, hasta 20. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El puente levadizo»
- **THEN** el reto pide la cadena igual de larga que la muestra, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El puente levadizo»
- **THEN** el reto pide la mitad o el doble, entre tres cifras de eslabones, hasta 20

### Requirement: El puente levadizo: acierto y fallos
Al acertar SHALL verse cómo la cadena se engancha y el puente baja con un golpe. Al primer fallo, cómo el puente baja poco o se pasa, y vuelve a subir; al segundo, cómo la muestra se dobla por la mitad, o se repite, eslabón a eslabón. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la cadena correcta se engancha sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El puente levadizo»
- **THEN** la muestra se dobla por la mitad, o se repite, eslabón a eslabón

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El puente levadizo»
- **THEN** la cadena correcta se engancha sola, el paso queda libre y el contador de galletas no baja

### Requirement: La tarta del banquete
El reto C de los caballeros (`feast-cake`) SHALL mostrar un carro de banquete con invitados y una tarta; los bloques muestran maneras de cortarla. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** hay 4 invitados y un niño de 5 años golpea la tarta partida en 4 trozos iguales
- **THEN** cada uno recibe su trozo y el carro cruza

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La tarta del banquete: según la edad
El reto «La tarta del banquete» SHALL pedir, de 3 a 4 años: cortarla para 2, entre una tarta en mitades y otra sin cortar; de 5 a 6: cortarla para 3 o 4, con todos los trozos iguales, entre tres; de 7 a 8: elegir qué trozo es mayor o qué corte da el mismo trozo, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La tarta del banquete»
- **THEN** el reto pide cortarla para 2, entre una tarta en mitades y otra sin cortar

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La tarta del banquete»
- **THEN** el reto pide elegir qué trozo es mayor o qué corte da el mismo trozo, entre tres

### Requirement: La tarta del banquete: acierto y fallos
Al acertar SHALL verse cómo cada invitado recibe su trozo y el carro cruza con Rufo. Al primer fallo, cómo los trozos se reparten y a un invitado le falta o le toca uno más pequeño; al segundo, cómo un trozo se pone sobre otro para ver si son iguales. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la tarta se corta bien sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La tarta del banquete»
- **THEN** un trozo se pone sobre otro para ver si son iguales

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La tarta del banquete»
- **THEN** la tarta se corta bien sola, el paso queda libre y el contador de galletas no baja

### Requirement: El tablero gigante
El reto D de los caballeros (`giant-board`) SHALL mostrar un foso con casillas de tablero partidas con líneas y un estandarte que muestra cómo tienen que estar partidas. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Pisar una mala
- **WHEN** el estandarte muestra dos mitades y un niño de 6 años pisa una casilla partida en dos trozos distintos
- **THEN** la casilla se hunde despacio y Rufo vuelve a la anterior sin perder galletas

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: El tablero gigante: según la edad
El reto «El tablero gigante» SHALL pedir, de 3 a 4 años: pisar las casillas partidas, no las enteras; de 5 a 6: pisar las casillas partidas en dos mitades iguales; de 7 a 8: pisar las partidas en el número de partes iguales del estandarte: 2, 3 o 4. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El tablero gigante»
- **THEN** el reto pide pisar las casillas partidas, no las enteras

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El tablero gigante»
- **THEN** el reto pide pisar las partidas en el número de partes iguales del estandarte: 2, 3 o 4

### Requirement: El tablero gigante: acierto y fallos
Al acertar SHALL verse cómo cada casilla buena suena una vez por parte. Al primer fallo, cómo el estandarte se ilumina y sus partes se separan un momento; al segundo, cómo las casillas buenas brillan de una en una. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo las casillas malas se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El tablero gigante»
- **THEN** las casillas buenas brillan de una en una

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El tablero gigante»
- **THEN** las casillas malas se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja
