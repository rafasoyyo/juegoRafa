# Spec Delta

## ADDED Requirements

### Requirement: La puerta de los signos
El reto A de Egipto (`sign-door`) SHALL mostrar una puerta de templo con un signo grabado y, al lado, un muro con la leyenda que dice qué dibujo corresponde a cada signo; los bloques llevan dibujos. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** la leyenda une la onda con el agua, la puerta muestra la onda y un niño de 5 años golpea el bloque del agua
- **THEN** el signo se ilumina y la puerta sube

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La puerta de los signos: según la edad
El reto «La puerta de los signos» SHALL pedir, de 3 a 4 años: encontrar entre dos bloques el mismo dibujo que hay en la puerta; de 5 a 6: mirar la leyenda de tres signos y elegir entre tres bloques lo que significa el de la puerta; de 7 a 8: leer un mensaje de 2 o 3 signos y elegir entre tres bloques la tira de dibujos que dice lo mismo. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La puerta de los signos»
- **THEN** el reto pide encontrar entre dos bloques el mismo dibujo que hay en la puerta

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La puerta de los signos»
- **THEN** el reto pide leer un mensaje de 2 o 3 signos y elegir entre tres bloques la tira de dibujos que dice lo mismo

### Requirement: La puerta de los signos: acierto y fallos
Al acertar SHALL verse cómo el dibujo vuela a la puerta, el signo se ilumina y la puerta sube. Al primer fallo, cómo el dibujo elegido se posa junto al signo, no se ilumina y vuelve a su bloque; al segundo, cómo el signo de la puerta brilla a la vez que su pareja en la leyenda. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el dibujo correcto vuela solo a la puerta. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La puerta de los signos»
- **THEN** el signo de la puerta brilla a la vez que su pareja en la leyenda

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La puerta de los signos»
- **THEN** el dibujo correcto vuela solo a la puerta, el paso queda libre y el contador de galletas no baja

### Requirement: El puente de los escribas
El reto B de Egipto (`scribe-bridge`) SHALL mostrar un puente de piedra con un hueco y, encima, una losa con un número escrito con palitos, que valen 1, y asas, que valen 10; los bloques llevan cantidades de piedras. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** la losa muestra un asa y tres palitos y un niño de 6 años golpea el bloque de una cesta y tres piedras
- **THEN** el puente se completa

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El puente de los escribas: según la edad
El reto «El puente de los escribas» SHALL pedir, de 3 a 4 años: leer de 1 a 5 palitos y elegir entre dos grupos de piedras; de 5 a 6: leer un asa y de 0 a 5 palitos (de 10 a 15) y elegir entre tres grupos, con las decenas en cestas de 10; de 7 a 8: leer de 1 a 5 asas y hasta 9 palitos, como mucho 50, y elegir entre tres cifras. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El puente de los escribas»
- **THEN** el reto pide leer de 1 a 5 palitos y elegir entre dos grupos de piedras

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El puente de los escribas»
- **THEN** el reto pide leer de 1 a 5 asas y hasta 9 palitos, como mucho 50, y elegir entre tres cifras

### Requirement: El puente de los escribas: acierto y fallos
Al acertar SHALL verse cómo las piedras vuelan al hueco y forman el tramo que falta. Al primer fallo, cómo las piedras elegidas no llenan el hueco o no caben, y vuelven; al segundo, cómo cada asa se abre en diez palitos y todos suenan de uno en uno. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo las piedras correctas se colocan solas. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El puente de los escribas»
- **THEN** cada asa se abre en diez palitos y todos suenan de uno en uno

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El puente de los escribas»
- **THEN** las piedras correctas se colocan solas, el paso queda libre y el contador de galletas no baja

### Requirement: La barca del Nilo
El reto C de Egipto (`nile-boat`) SHALL mostrar una barca de papiro en la orilla y un mensaje de signos que dice qué hay que cargar; los bloques llevan cargas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el mensaje pide 3 panes y un niño de 8 años golpea el bloque de 3 panes
- **THEN** la barca se carga y cruza el río con Rufo

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La barca del Nilo: según la edad
El reto «La barca del Nilo» SHALL pedir, de 3 a 4 años: cargar la cosa que muestra el mensaje, entre dos bloques; de 5 a 6: cargar las dos cosas del mensaje, elegidas en un solo bloque entre tres; de 7 a 8: cargar la cosa y la cantidad que piden el signo y los palitos, entre tres bloques. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La barca del Nilo»
- **THEN** el reto pide cargar la cosa que muestra el mensaje, entre dos bloques

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La barca del Nilo»
- **THEN** el reto pide cargar la cosa y la cantidad que piden el signo y los palitos, entre tres bloques

### Requirement: La barca del Nilo: acierto y fallos
Al acertar SHALL verse cómo la carga sube a la barca, se iza la vela y la barca cruza con Rufo. Al primer fallo, cómo la carga baja a la barca, el barquero niega con la cabeza y la devuelve; al segundo, cómo cada signo del mensaje se enciende junto a su dibujo. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la carga correcta sube sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La barca del Nilo»
- **THEN** cada signo del mensaje se enciende junto a su dibujo

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La barca del Nilo»
- **THEN** la carga correcta sube sola, el paso queda libre y el contador de galletas no baja

### Requirement: Las losas del templo
El reto D de Egipto (`temple-slabs`) SHALL mostrar un estanque con losas grabadas y, en la orilla, un mensaje de signos que marca el orden en que se pisan. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Pisar una mala
- **WHEN** el mensaje es sol y agua, y un niño de 6 años que acaba de pisar el sol salta a una losa con el sol
- **THEN** la losa se hunde despacio y Rufo vuelve a la anterior sin perder galletas

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: Las losas del templo: según la edad
El reto «Las losas del templo» SHALL pedir, de 3 a 4 años: pisar solo las losas con el signo del mensaje; de 5 a 6: pisar alternando los dos signos del mensaje, siempre en su orden; de 7 a 8: pisar repitiendo los tres signos del mensaje, siempre en su orden. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Las losas del templo»
- **THEN** el reto pide pisar solo las losas con el signo del mensaje

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Las losas del templo»
- **THEN** el reto pide pisar repitiendo los tres signos del mensaje, siempre en su orden

### Requirement: Las losas del templo: acierto y fallos
Al acertar SHALL verse cómo cada losa buena suena con su nota y el mensaje avanza un signo. Al primer fallo, cómo el signo que tocaba se ilumina en el mensaje; al segundo, cómo las losas buenas brillan de una en una siguiendo el mensaje. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo las losas malas se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Las losas del templo»
- **THEN** las losas buenas brillan de una en una siguiendo el mensaje

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Las losas del templo»
- **THEN** las losas malas se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja
