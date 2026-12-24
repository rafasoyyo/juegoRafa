# Spec Delta

## ADDED Requirements

### Requirement: Los engranajes
El reto A de los inventos (`gears`) SHALL mostrar una puerta de taller movida por una fila de engranajes a la que le falta uno; los bloques llevan ruedas dentadas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** hay un hueco mediano entre dos ruedas y un niño de 6 años golpea la rueda mediana
- **THEN** las tres giran y la puerta sube

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: Los engranajes: según la edad
El reto «Los engranajes» SHALL pedir, de 3 a 4 años: la rueda que cabe en el hueco, entre una grande y una pequeña; de 5 a 6: la rueda que toca a las dos vecinas, entre tres tamaños; de 7 a 8: la flecha que dice hacia dónde gira la última rueda, entre tres filas de 2 a 4 engranajes. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Los engranajes»
- **THEN** el reto pide la rueda que cabe en el hueco, entre una grande y una pequeña

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Los engranajes»
- **THEN** el reto pide la flecha que dice hacia dónde gira la última rueda, entre tres filas de 2 a 4 engranajes

### Requirement: Los engranajes: acierto y fallos
Al acertar SHALL verse cómo la fila gira entera, pieza a pieza, y la puerta sube. Al primer fallo, cómo la rueda no toca a la vecina o no cabe, la fila se atasca y la rueda vuelve; al segundo, cómo cada engranaje gira de uno en uno y enseña su sentido con una flecha. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la rueda correcta se coloca sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Los engranajes»
- **THEN** cada engranaje gira de uno en uno y enseña su sentido con una flecha

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Los engranajes»
- **THEN** la rueda correcta se coloca sola, el paso queda libre y el contador de galletas no baja

### Requirement: El puente de la luz
El reto B de los inventos (`light-bridge`) SHALL mostrar un puente que solo aparece cuando se enciende, con un circuito de una pila a una bombilla al que le falta un trozo; los bloques llevan trozos de cable. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el cable llega por la izquierda, sigue hacia abajo y un niño de 5 años golpea el trozo en curva
- **THEN** la bombilla se enciende y se puede cruzar

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El puente de la luz: según la edad
El reto «El puente de la luz» SHALL pedir, de 3 a 4 años: el trozo recto que cierra el camino, entre un trozo recto y uno roto; de 5 a 6: el trozo recto o en curva que une los dos lados, entre tres; de 7 a 8: el trozo que cierra el único camino que llega, con dos caminos y uno cortado, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El puente de la luz»
- **THEN** el reto pide el trozo recto que cierra el camino, entre un trozo recto y uno roto

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El puente de la luz»
- **THEN** el reto pide el trozo que cierra el único camino que llega, con dos caminos y uno cortado, entre tres

### Requirement: El puente de la luz: acierto y fallos
Al acertar SHALL verse cómo la corriente recorre el cable, la bombilla se enciende y el puente aparece firme. Al primer fallo, cómo la corriente llega al hueco, chisporrotea y vuelve a la pila; al segundo, cómo los dos extremos del hueco parpadean y se ve por dónde quiere seguir la luz. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el trozo correcto se coloca solo. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El puente de la luz»
- **THEN** los dos extremos del hueco parpadean y se ve por dónde quiere seguir la luz

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El puente de la luz»
- **THEN** el trozo correcto se coloca solo, el paso queda libre y el contador de galletas no baja

### Requirement: El tren de vapor
El reto C de los inventos (`steam-train`) SHALL mostrar un tren parado en la estación y un cartel que dice cuándo sale; los bloques llevan relojes. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el cartel marca las 3 y un niño de 6 años golpea el reloj con la aguja corta en el 3 y la larga en el 12
- **THEN** el tren arranca y lleva a Rufo

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El tren de vapor: según la edad
El reto «El tren de vapor» SHALL pedir, de 3 a 4 años: de día o de noche, entre dos relojes con sol o luna; de 5 a 6: la hora en punto del cartel, entre tres relojes; de 7 a 8: la hora en punto o y media del cartel, entre tres relojes. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El tren de vapor»
- **THEN** el reto pide de día o de noche, entre dos relojes con sol o luna

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El tren de vapor»
- **THEN** el reto pide la hora en punto o y media del cartel, entre tres relojes

### Requirement: El tren de vapor: acierto y fallos
Al acertar SHALL verse cómo suena el silbato y el tren cruza el viaducto con Rufo. Al primer fallo, cómo el reloj elegido se compara con el del cartel y el jefe de estación niega con la bandera; al segundo, cómo la aguja corta y la larga del cartel se iluminan, una después de otra. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el reloj correcto se cuelga solo. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El tren de vapor»
- **THEN** la aguja corta y la larga del cartel se iluminan, una después de otra

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El tren de vapor»
- **THEN** el reloj correcto se cuelga solo, el paso queda libre y el contador de galletas no baja

### Requirement: La cinta de la fábrica
El reto D de los inventos (`factory-belt`) SHALL mostrar un canal con placas que llevan piezas dibujadas y un panel con los pasos para montar un juguete. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Pisar una mala
- **WHEN** el panel pide ruedas, caja y techo, y un niño de 6 años que ya pisó las ruedas salta a la placa del techo
- **THEN** la placa se hunde despacio y Rufo vuelve a la anterior sin perder galletas

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: La cinta de la fábrica: según la edad
El reto «La cinta de la fábrica» SHALL pedir, de 3 a 4 años: pisar las placas con la pieza que va primero; de 5 a 6: pisar las piezas en el orden de los tres pasos; de 7 a 8: pisar las piezas en el orden de los cuatro pasos. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La cinta de la fábrica»
- **THEN** el reto pide pisar las placas con la pieza que va primero

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La cinta de la fábrica»
- **THEN** el reto pide pisar las piezas en el orden de los cuatro pasos

### Requirement: La cinta de la fábrica: acierto y fallos
Al acertar SHALL verse cómo cada pieza buena se suma al juguete del panel. Al primer fallo, cómo el paso que tocaba se ilumina en el panel; al segundo, cómo las placas buenas brillan de una en una siguiendo los pasos. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo las placas malas se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La cinta de la fábrica»
- **THEN** las placas buenas brillan de una en una siguiendo los pasos

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La cinta de la fábrica»
- **THEN** las placas malas se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja
