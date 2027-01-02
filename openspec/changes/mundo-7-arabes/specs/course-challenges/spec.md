# Spec Delta

## ADDED Requirements

### Requirement: La balanza del zoco
El reto A de los árabes (`souk-scale`) SHALL mostrar una balanza gigante cuyo brazo hace de pasarela sobre una acequia ancha; en un plato hay un peso y en el otro falta algo; los bloques llevan pesas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** un plato lleva 8, el otro 5, y un niño de 6 años golpea la pesa de 3
- **THEN** los platos se igualan y el brazo queda plano

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La balanza del zoco: según la edad
El reto «La balanza del zoco» SHALL pedir, de 3 a 4 años: elegir entre dos pesas la que es igual a la del otro plato; de 5 a 6: elegir entre tres la pesa que falta para llegar al otro plato, hasta 10; de 7 a 8: elegir entre tres cifras lo que falta para llegar al otro plato, hasta 20. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La balanza del zoco»
- **THEN** el reto pide elegir entre dos pesas la que es igual a la del otro plato

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La balanza del zoco»
- **THEN** el reto pide elegir entre tres cifras lo que falta para llegar al otro plato, hasta 20

### Requirement: La balanza del zoco: acierto y fallos
Al acertar SHALL verse cómo los platos se igualan, el brazo queda plano y sirve de puente. Al primer fallo, cómo el brazo se inclina hacia el lado que pesa más, y la pesa vuelve; al segundo, cómo los puntos de los dos platos se emparejan de uno en uno y los que faltan parpadean. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la pesa correcta sube sola al plato. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La balanza del zoco»
- **THEN** los puntos de los dos platos se emparejan de uno en uno y los que faltan parpadean

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La balanza del zoco»
- **THEN** la pesa correcta sube sola al plato, el paso queda libre y el contador de galletas no baja

### Requirement: La puerta de las monedas
El reto B de los árabes (`coin-gate`) SHALL mostrar una puerta del zoco con un precio en puntos y bloques con monedas de 1, 2 y 5; cada golpe echa una moneda en la bandeja. Completar lo que pide SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el precio es 7 y un niño de 6 años golpea la moneda de 5 y la de 2
- **THEN** la bandeja llega a 7 y la puerta se abre

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La puerta de las monedas: según la edad
El reto «La puerta de las monedas» SHALL pedir, de 3 a 4 años: pagar justo de 1 a 3 con monedas de 1; de 5 a 6: pagar justo hasta 10 con monedas de 1, 2 y 5; de 7 a 8: pagar justo hasta 20 con el menor número de monedas o con la forma que pide el cartel. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La puerta de las monedas»
- **THEN** el reto pide pagar justo de 1 a 3 con monedas de 1

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La puerta de las monedas»
- **THEN** el reto pide pagar justo hasta 20 con el menor número de monedas o con la forma que pide el cartel

### Requirement: La puerta de las monedas: acierto y fallos
Al acertar SHALL verse cómo la bandeja suena, el mercader asiente y la puerta se abre. Al primer fallo, cómo sobra dinero: las monedas vuelven a los bloques y el precio parpadea; al segundo, cómo los puntos del precio se tapan con los de las monedas y se ve cuánto falta. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo las monedas justas caen solas. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La puerta de las monedas»
- **THEN** los puntos del precio se tapan con los de las monedas y se ve cuánto falta

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La puerta de las monedas»
- **THEN** las monedas justas caen solas, el paso queda libre y el contador de galletas no baja

### Requirement: La caravana
El reto C de los árabes (`caravan`) SHALL mostrar una caravana de camellos a la que suben o de la que bajan camellos a la vista del niño, y que espera saber cuántos quedan; los bloques llevan cantidades. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** hay 6 camellos, se van 2 y un niño de 5 años golpea el bloque de 4
- **THEN** la caravana arranca y lleva a Rufo

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La caravana: según la edad
El reto «La caravana» SHALL pedir, de 3 a 4 años: uno más o uno menos, hasta 5; de 5 a 6: suben o bajan hasta 4 camellos, hasta 10 en total; de 7 a 8: dos cambios seguidos, hasta 20. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La caravana»
- **THEN** el reto pide uno más o uno menos, hasta 5

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La caravana»
- **THEN** el reto pide dos cambios seguidos, hasta 20

### Requirement: La caravana: acierto y fallos
Al acertar SHALL verse cómo los camellos se ponen en marcha y uno lleva a Rufo al otro lado del desierto. Al primer fallo, cómo los camellos se numeran con campanadas y la cantidad elegida no coincide; al segundo, cómo se repite despacio cómo suben o bajan los camellos. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la cantidad correcta se marca sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La caravana»
- **THEN** se repite despacio cómo suben o bajan los camellos

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La caravana»
- **THEN** la cantidad correcta se marca sola, el paso queda libre y el contador de galletas no baja

### Requirement: Los azulejos de la fuente
El reto D de los árabes (`fountain-tiles`) SHALL mostrar un estanque con azulejos que llevan puntos o sumas y una fuente que muestra un número. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** la fuente muestra 5 y un niño de 6 años pisa el azulejo de 3 y 2 puntos
- **THEN** el azulejo aguanta y se enciende un chorro

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: Los azulejos de la fuente: según la edad
El reto «Los azulejos de la fuente» SHALL pedir, de 3 a 4 años: pisar los azulejos con tantos puntos como la fuente, hasta 3; de 5 a 6: pisar los azulejos cuyos dos grupos de puntos suman el número de la fuente, hasta 5; de 7 a 8: pisar los azulejos cuya suma en cifras da el número de la fuente, hasta 10. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Los azulejos de la fuente»
- **THEN** el reto pide pisar los azulejos con tantos puntos como la fuente, hasta 3

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Los azulejos de la fuente»
- **THEN** el reto pide pisar los azulejos cuya suma en cifras da el número de la fuente, hasta 10

### Requirement: Los azulejos de la fuente: acierto y fallos
Al acertar SHALL verse cómo cada azulejo bueno enciende un chorro de la fuente. Al primer fallo, cómo el número de la fuente se ilumina con sus puntos; al segundo, cómo los azulejos buenos brillan de uno en uno. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo los azulejos malos se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Los azulejos de la fuente»
- **THEN** los azulejos buenos brillan de uno en uno

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Los azulejos de la fuente»
- **THEN** los azulejos malos se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja
