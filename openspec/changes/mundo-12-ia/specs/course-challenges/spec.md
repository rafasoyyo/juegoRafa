# Spec Delta

## ADDED Requirements

### Requirement: Enséñale al robot
El reto A de la inteligencia artificial (`teach-robot`) SHALL mostrar una puerta con el robot delante y su bandeja de ejemplos, todos con algo en común; los bloques llevan tarjetas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** los ejemplos son tres animales y un niño de 5 años golpea la tarjeta de un pez
- **THEN** el robot la acepta y abre la puerta

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: Enséñale al robot: según la edad
El reto «Enséñale al robot» SHALL pedir, de 3 a 4 años: la tarjeta del mismo color que los ejemplos, entre dos; de 5 a 6: la tarjeta de la misma clase de cosa, entre tres; de 7 a 8: la tarjeta que cumple los dos rasgos de los ejemplos, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Enséñale al robot»
- **THEN** el reto pide la tarjeta del mismo color que los ejemplos, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Enséñale al robot»
- **THEN** el reto pide la tarjeta que cumple los dos rasgos de los ejemplos, entre tres

### Requirement: Enséñale al robot: acierto y fallos
Al acertar SHALL verse cómo el robot junta las tarjetas, dibuja la regla en su pantalla y abre la puerta. Al primer fallo, cómo el robot compara la tarjeta con las demás, enseña lo que no coincide y la devuelve; al segundo, cómo lo que tienen en común los ejemplos se ilumina en todos a la vez. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la tarjeta correcta va sola a la bandeja. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Enséñale al robot»
- **THEN** lo que tienen en común los ejemplos se ilumina en todos a la vez

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Enséñale al robot»
- **THEN** la tarjeta correcta va sola a la bandeja, el paso queda libre y el contador de galletas no baja

### Requirement: ¿Dónde se ha equivocado?
El reto B de la inteligencia artificial (`fix-robot`) SHALL mostrar un puente de tarjetas que el robot ha clasificado, con una mal puesta que deja un hueco; los bloques señalan tarjetas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el robot ha puesto un barco entre frutas y un niño de 4 años golpea el bloque del barco
- **THEN** el barco sale y el puente se cierra

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: ¿Dónde se ha equivocado?: según la edad
El reto «¿Dónde se ha equivocado?» SHALL pedir, de 3 a 4 años: la que es muy distinta de las demás, entre dos; de 5 a 6: la que se parece pero no cumple la regla, entre tres; de 7 a 8: el ejemplo que confundió al robot, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «¿Dónde se ha equivocado?»
- **THEN** el reto pide la que es muy distinta de las demás, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «¿Dónde se ha equivocado?»
- **THEN** el reto pide el ejemplo que confundió al robot, entre tres

### Requirement: ¿Dónde se ha equivocado?: acierto y fallos
Al acertar SHALL verse cómo la tarjeta mala sale, entra la buena y el puente se cierra. Al primer fallo, cómo la tarjeta señalada demuestra que cumple la regla y vuelve a su sitio; al segundo, cómo la regla aparece en la pantalla del robot y las tarjetas la pasan de una en una. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la tarjeta mala se aparta sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «¿Dónde se ha equivocado?»
- **THEN** la regla aparece en la pantalla del robot y las tarjetas la pasan de una en una

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «¿Dónde se ha equivocado?»
- **THEN** la tarjeta mala se aparta sola, el paso queda libre y el contador de galletas no baja

### Requirement: ¿Qué dirá el robot?
El reto C de la inteligencia artificial (`predict-robot`) SHALL mostrar un dron parado y el robot, que ha visto unos ejemplos con su respuesta y mira uno nuevo; los bloques llevan respuestas. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el robot ha visto que lo redondo va al cesto azul y un niño de 6 años, ante una pelota, golpea el cesto azul
- **THEN** el robot dice azul y el dron cruza

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: ¿Qué dirá el robot?: según la edad
El reto «¿Qué dirá el robot?» SHALL pedir, de 3 a 4 años: su respuesta tras 2 ejemplos, entre dos; de 5 a 6: su respuesta tras 3 ejemplos, entre tres; de 7 a 8: su respuesta cuando uno de los ejemplos dice que no, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «¿Qué dirá el robot?»
- **THEN** el reto pide su respuesta tras 2 ejemplos, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «¿Qué dirá el robot?»
- **THEN** el reto pide su respuesta cuando uno de los ejemplos dice que no, entre tres

### Requirement: ¿Qué dirá el robot?: acierto y fallos
Al acertar SHALL verse cómo el robot dice lo mismo que el niño, el dron arranca y cruza con Rufo. Al primer fallo, cómo el robot da otra respuesta, señala el ejemplo en que se fija y espera; al segundo, cómo los ejemplos se repiten uno a uno junto al nuevo. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el robot da la respuesta y el dron arranca. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «¿Qué dirá el robot?»
- **THEN** los ejemplos se repiten uno a uno junto al nuevo

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «¿Qué dirá el robot?»
- **THEN** el robot da la respuesta y el dron arranca, el paso queda libre y el contador de galletas no baja

### Requirement: La regla secreta
El reto D de la inteligencia artificial (`secret-rule`) SHALL mostrar un foso con plataformas dibujadas y el robot, que enseña un ejemplo que cumple su regla y otro que no. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Pisar una mala
- **WHEN** la regla es grande y rojo, y un niño de 8 años pisa una plataforma con un círculo rojo pequeño
- **THEN** la plataforma se hunde despacio y Rufo vuelve a la anterior sin perder galletas

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: La regla secreta: según la edad
El reto «La regla secreta» SHALL pedir, de 3 a 4 años: pisar las que tienen el rasgo del ejemplo; de 5 a 6: pisar las que cumplen la regla, que cambia de color a forma a mitad de camino con un aviso; de 7 a 8: pisar las que cumplen los dos rasgos. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La regla secreta»
- **THEN** el reto pide pisar las que tienen el rasgo del ejemplo

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La regla secreta»
- **THEN** el reto pide pisar las que cumplen los dos rasgos

### Requirement: La regla secreta: acierto y fallos
Al acertar SHALL verse cómo cada plataforma buena enciende una luz en la pantalla del robot. Al primer fallo, cómo el rasgo que importa se ilumina en el ejemplo; al segundo, cómo las plataformas buenas brillan de una en una. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo las plataformas malas se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La regla secreta»
- **THEN** las plataformas buenas brillan de una en una

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La regla secreta»
- **THEN** las plataformas malas se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja
