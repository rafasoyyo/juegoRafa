# Spec Delta

## ADDED Requirements

### Requirement: La legión en filas
El reto A de Roma (`legion-rows`) SHALL mostrar una puerta de muralla cerrada y, delante, una legión en filas iguales a la que le faltan soldados en una fila; los bloques llevan grupos de soldados. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** hay dos filas de 4 y una de 1, y un niño de 6 años golpea el bloque de 3 soldados
- **THEN** la fila se iguala y la puerta se abre

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La legión en filas: según la edad
El reto «La legión en filas» SHALL pedir, de 3 a 4 años: completar una fila de 2, entre dos bloques; de 5 a 6: completar una fila de 3 a 5 para que todas sean iguales, entre tres bloques; de 7 a 8: elegir entre tres cifras cuántos soldados hay en total, con 2 a 4 filas de 2 a 5. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La legión en filas»
- **THEN** el reto pide completar una fila de 2, entre dos bloques

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La legión en filas»
- **THEN** el reto pide elegir entre tres cifras cuántos soldados hay en total, con 2 a 4 filas de 2 a 5

### Requirement: La legión en filas: acierto y fallos
Al acertar SHALL verse cómo la fila se completa, la legión saluda a la vez y abre la puerta. Al primer fallo, cómo los soldados elegidos se colocan, la fila queda corta o sobresale y vuelven a su bloque; al segundo, cómo las filas dan un paso de una en una, con un golpe de tambor por soldado. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo los soldados que faltan se colocan solos. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La legión en filas»
- **THEN** las filas dan un paso de una en una, con un golpe de tambor por soldado

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La legión en filas»
- **THEN** los soldados que faltan se colocan solos, el paso queda libre y el contador de galletas no baja

### Requirement: Los arcos del acueducto
El reto B de Roma (`arch-stones`) SHALL mostrar un puente al que le falta un arco y un cartel con las piedras que necesita; los bloques llevan montones de piedras. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el cartel muestra 4 parejas de piedras y un niño de 5 años golpea el bloque de 8 piedras
- **THEN** el arco se cierra y se puede cruzar

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: Los arcos del acueducto: según la edad
El reto «Los arcos del acueducto» SHALL pedir, de 3 a 4 años: elegir el montón de 1 a 5 piedras que pide el cartel, entre dos; de 5 a 6: contar de 2 en 2 hasta 10 y elegir el montón que lo completa, entre tres; de 7 a 8: contar de 5 en 5 hasta 30 o de 10 en 10 hasta 50 y elegir la cifra, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Los arcos del acueducto»
- **THEN** el reto pide elegir el montón de 1 a 5 piedras que pide el cartel, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Los arcos del acueducto»
- **THEN** el reto pide contar de 5 en 5 hasta 30 o de 10 en 10 hasta 50 y elegir la cifra, entre tres

### Requirement: Los arcos del acueducto: acierto y fallos
Al acertar SHALL verse cómo las piedras suben grupo a grupo y cierran el arco. Al primer fallo, cómo el arco se queda sin clave o le sobra una piedra, y se desmonta despacio; al segundo, cómo los grupos del cartel se encienden de uno en uno con una nota que sube. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo las piedras correctas cierran el arco solas. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Los arcos del acueducto»
- **THEN** los grupos del cartel se encienden de uno en uno con una nota que sube

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Los arcos del acueducto»
- **THEN** las piedras correctas cierran el arco solas, el paso queda libre y el contador de galletas no baja

### Requirement: El carro del mercado
El reto C de Roma (`market-cart`) SHALL mostrar un carro con cajas que deben llevar todas lo mismo y a las que les falta fruta; los bloques llevan fruta. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** la última caja de 5 lleva 2 manzanas y un niño de 6 años golpea el bloque de 3 manzanas
- **THEN** la caja se cierra y el carro cruza

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El carro del mercado: según la edad
El reto «El carro del mercado» SHALL pedir, de 3 a 4 años: llenar 2 cajas con lo mismo, de 1 a 3 frutas cada una; de 5 a 6: llenar cajas de 5: cuántas frutas faltan en la última; de 7 a 8: elegir cuántas cajas de 10 y cuántos sueltos hacen el número del pedido, hasta 50. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El carro del mercado»
- **THEN** el reto pide llenar 2 cajas con lo mismo, de 1 a 3 frutas cada una

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El carro del mercado»
- **THEN** el reto pide elegir cuántas cajas de 10 y cuántos sueltos hacen el número del pedido, hasta 50

### Requirement: El carro del mercado: acierto y fallos
Al acertar SHALL verse cómo las cajas se cierran, los bueyes arrancan y el carro cruza con Rufo. Al primer fallo, cómo la fruta no llena la caja o se desborda, y vuelve a su bloque; al segundo, cómo los huecos de la caja parpadean de uno en uno. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la fruta correcta llena la caja sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El carro del mercado»
- **THEN** los huecos de la caja parpadean de uno en uno

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El carro del mercado»
- **THEN** la fruta correcta llena la caja sola, el paso queda libre y el contador de galletas no baja

### Requirement: Las losas de la calzada
El reto D de Roma (`road-slabs`) SHALL mostrar un tramo de calzada inundado con losas que llevan grupos de puntos y, en la orilla, un miliario con el grupo que se busca. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el miliario muestra 5 puntos en fila y un niño de 5 años pisa una losa con 5 puntos en cruz
- **THEN** la losa aguanta y suena

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: Las losas de la calzada: según la edad
El reto «Las losas de la calzada» SHALL pedir, de 3 a 4 años: pisar las losas con el mismo grupo de 2 o 3; de 5 a 6: pisar las losas con la misma cantidad, hasta 6, aunque los puntos estén colocados de otra forma; de 7 a 8: pisar las losas que valen lo mismo que el miliario, con I, V y X como grupos de 1, 5 y 10. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Las losas de la calzada»
- **THEN** el reto pide pisar las losas con el mismo grupo de 2 o 3

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Las losas de la calzada»
- **THEN** el reto pide pisar las losas que valen lo mismo que el miliario, con I, V y X como grupos de 1, 5 y 10

### Requirement: Las losas de la calzada: acierto y fallos
Al acertar SHALL verse cómo cada losa buena suena con tantos golpes como puntos lleva. Al primer fallo, cómo el grupo del miliario se ilumina; al segundo, cómo las losas buenas brillan de una en una. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo las losas malas se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Las losas de la calzada»
- **THEN** las losas buenas brillan de una en una

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Las losas de la calzada»
- **THEN** las losas malas se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja
