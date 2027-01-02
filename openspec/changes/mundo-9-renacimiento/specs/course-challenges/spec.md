# Spec Delta

## ADDED Requirements

### Requirement: El taller de pintura
El reto A del Renacimiento (`paint-studio`) SHALL mostrar una puerta de taller con un cuadro de muestra, una paleta con pintura y un hueco en ella; los bloques llevan botes de color con su trama. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el cuadro es verde, la paleta tiene amarillo y un niño de 6 años golpea el bote azul
- **THEN** la mezcla sale verde y la puerta se abre

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El taller de pintura: según la edad
El reto «El taller de pintura» SHALL pedir, de 3 a 4 años: el mismo color que el cuadro, entre dos botes; de 5 a 6: el color que, mezclado con el de la paleta, da el del cuadro, entre tres; de 7 a 8: el bote que aclara, oscurece o cambia el color hasta el del cuadro, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El taller de pintura»
- **THEN** el reto pide el mismo color que el cuadro, entre dos botes

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El taller de pintura»
- **THEN** el reto pide el bote que aclara, oscurece o cambia el color hasta el del cuadro, entre tres

### Requirement: El taller de pintura: acierto y fallos
Al acertar SHALL verse cómo los colores se mezclan, el cuadro se completa y la puerta se abre. Al primer fallo, cómo la mezcla sale de otro color, se ve junto al cuadro y se limpia; al segundo, cómo la paleta enseña los dos colores que hacen el del cuadro, uno detrás de otro. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo el bote correcto se vuelca solo. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El taller de pintura»
- **THEN** la paleta enseña los dos colores que hacen el del cuadro, uno detrás de otro

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El taller de pintura»
- **THEN** el bote correcto se vuelca solo, el paso queda libre y el contador de galletas no baja

### Requirement: El puente del espejo
El reto B del Renacimiento (`mirror-bridge`) SHALL mostrar, en un cuadro encima del camino, un puente adornado del que solo existe la mitad, con un espejo en el centro; los bloques llevan mitades. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** medio puente tiene una torre junto al espejo y un niño de 5 años golpea la mitad con la torre junto al espejo
- **THEN** el puente queda simétrico y se puede cruzar

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: El puente del espejo: según la edad
El reto «El puente del espejo» SHALL pedir, de 3 a 4 años: la otra mitad de un dibujo sencillo, entre dos; de 5 a 6: la mitad con los detalles en su sitio, entre tres; de 7 a 8: la mitad que se refleja en el agua, de arriba abajo, entre tres. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «El puente del espejo»
- **THEN** el reto pide la otra mitad de un dibujo sencillo, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «El puente del espejo»
- **THEN** el reto pide la mitad que se refleja en el agua, de arriba abajo, entre tres

### Requirement: El puente del espejo: acierto y fallos
Al acertar SHALL verse cómo la mitad se despliega como un reflejo y cierra el puente. Al primer fallo, cómo la mitad se coloca, un detalle no coincide y se retira; al segundo, cómo una línea de luz une cada detalle con su reflejo. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la mitad correcta se despliega sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «El puente del espejo»
- **THEN** una línea de luz une cada detalle con su reflejo

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «El puente del espejo»
- **THEN** la mitad correcta se despliega sola, el paso queda libre y el contador de galletas no baja

### Requirement: La máquina voladora
El reto C del Renacimiento (`flying-machine`) SHALL mostrar un plano desplegado en un atril y, en los bloques, tres máquinas a escala, de las que una es la del plano. Golpear el bloque correcto SHALL resolverlo y dejar libre el paso. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el plano enseña desde arriba una máquina con cola redonda y un niño de 8 años golpea la que tiene cola redonda
- **THEN** la máquina despega y lleva a Rufo al otro lado

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y todos los bloques sin que los tapen los controles

### Requirement: La máquina voladora: según la edad
El reto «La máquina voladora» SHALL pedir, de 3 a 4 años: la máquina con la misma silueta, entre dos; de 5 a 6: la máquina que, vista de lado, es la del plano, entre tres; de 7 a 8: la máquina que, vista desde arriba, es la del plano, entre tres. De 5 a 6 años, los bloques SHALL enseñarlas en diagonal; de 7 a 8, SHALL distinguirse por la cola. Siempre SHALL haber una sola solución.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «La máquina voladora»
- **THEN** el reto pide la máquina con la misma silueta, entre dos

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «La máquina voladora»
- **THEN** el reto pide la máquina que, vista desde arriba, es la del plano, entre tres

### Requirement: La máquina voladora: acierto y fallos
Al acertar SHALL verse cómo la máquina crece, despliega las alas y cruza el canal con Rufo. Al primer fallo, cómo la máquina se pone junto al plano, la parte distinta se ilumina y vuelve; al segundo, cómo la máquina del plano gira despacio y se ve de frente, de lado y desde arriba. Al tercero, Lalo SHALL señalar la respuesta y SHALL verse cómo la máquina correcta despega sola. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «La máquina voladora»
- **THEN** la máquina del plano gira despacio y se ve de frente, de lado y desde arriba

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «La máquina voladora»
- **THEN** la máquina correcta despega sola, el paso queda libre y el contador de galletas no baja

### Requirement: Los lienzos
El reto D del Renacimiento (`canvases`) SHALL mostrar un patio inundado, un pedestal con un objeto de muestra y lienzos que asoman de pie sobre el agua: se pisa el borde de arriba y el dibujo se ve de frente. Cruzar pisando solo lo que pide la muestra SHALL resolverlo. Nada SHALL exigir leer.

#### Scenario: Resolverlo
- **WHEN** el pedestal muestra una jarra con un asa y un niño de 8 años pisa el lienzo con la jarra vista por detrás
- **THEN** el lienzo aguanta y se pinta de color

#### Scenario: En el móvil
- **WHEN** el niño llega al reto en un móvil horizontal de 844×390
- **THEN** ve la muestra y las primeras piedras sin que los tapen los controles

### Requirement: Los lienzos: según la edad
El reto «Los lienzos» SHALL pedir, de 3 a 4 años: pisar los lienzos con el mismo objeto; de 5 a 6: pisar los lienzos con el mismo objeto, aunque se vea más cerca o más lejos; de 7 a 8: pisar los lienzos con el mismo objeto visto por delante, por detrás o de lado. Siempre SHALL haber una sola solución y un camino que se pueda saltar.

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años llega a «Los lienzos»
- **THEN** el reto pide pisar los lienzos con el mismo objeto

#### Scenario: Perfil de 8 años
- **WHEN** un perfil de 8 años llega a «Los lienzos»
- **THEN** el reto pide pisar los lienzos con el mismo objeto visto por delante, por detrás o de lado

### Requirement: Los lienzos: acierto y fallos
Al acertar SHALL verse cómo cada lienzo bueno se pinta de color al pisarlo. Al primer fallo, cómo el objeto del pedestal se ilumina y gira una vez; al segundo, cómo los lienzos buenos brillan de uno en uno. Al tercero, Lalo SHALL volar sobre el camino bueno y SHALL verse cómo los lienzos malos se hunden del todo y queda el camino bueno. Fallar SHALL NOT quitar galletas.

#### Scenario: Segundo fallo
- **WHEN** el niño falla por segunda vez en «Los lienzos»
- **THEN** los lienzos buenos brillan de uno en uno

#### Scenario: Tercer fallo
- **WHEN** el niño falla por tercera vez en «Los lienzos»
- **THEN** los lienzos malos se hunden del todo y queda el camino bueno, el paso queda libre y el contador de galletas no baja
