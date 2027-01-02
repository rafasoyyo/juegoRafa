# Spec Delta

## ADDED Requirements

### Requirement: Pruebas del Renacimiento por nivel
Cada nivel del mundo 9 SHALL tener siempre la misma prueba, en este orden: «Mezcla los colores», «Claro y oscuro», «El reflejo», «Cerca y lejos», «Desde la torre», «La sombra del modelo», «El retrato», «La trama», «El plano», «¿Quién lo ve así?», «Encuentra el cambio» y «Repaso del taller».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 9
- **THEN** las dos veces le toca «El reflejo», con preguntas distintas

### Requirement: Prueba «Mezcla los colores»
La prueba del nivel 1 del mundo 9 (`mix-colors`) SHALL plantear, de 3 a 4 años: el mismo color; de 5 a 6: qué sale de dos colores; de 7 a 8: qué dos colores hacen este. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las dos primeras preguntas son distintas y plantean: qué sale de dos colores; la tercera, leer el nombre de un color

### Requirement: Prueba «Claro y oscuro»
La prueba del nivel 2 del mundo 9 (`light-dark`) SHALL plantear, de 3 a 4 años: el más claro; de 5 a 6: ordenar 3 tonos; de 7 a 8: ordenar 5 tonos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y plantean: ordenar 3 tonos

### Requirement: Prueba «El reflejo»
La prueba del nivel 3 del mundo 9 (`art-mirror`) SHALL plantear, de 3 a 4 años: la otra mitad; de 5 a 6: la mitad con detalles; de 7 a 8: el reflejo en el agua. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las dos primeras preguntas son distintas y plantean: la mitad con detalles; la tercera, cuántas ventanas suman dos mitades iguales

### Requirement: Prueba «Cerca y lejos»
La prueba del nivel 4 del mundo 9 (`near-far`) SHALL plantear, de 3 a 4 años: cuál está más cerca; de 5 a 6: ordenar 3 por cercanía, de cerca a lejos o al revés, según el cartel; de 7 a 8: qué se ve al alejarse. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas y plantean: ordenar 3 por cercanía

### Requirement: Prueba «Desde la torre»
La prueba del nivel 5 del mundo 9 (`top-view`) SHALL plantear, de 3 a 4 años: la misma silueta; de 5 a 6: cómo se ve desde arriba; de 7 a 8: desde arriba, una escena de 3 cosas. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: cómo se ve desde arriba

### Requirement: Prueba «La sombra del modelo»
La prueba del nivel 6 del mundo 9 (`shadow-artist`) SHALL plantear, de 3 a 4 años: la sombra igual; de 5 a 6: la sombra con la luz del otro lado; de 7 a 8: qué luz hace esta sombra. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: la sombra con la luz del otro lado

### Requirement: Prueba «El retrato»
La prueba del nivel 7 del mundo 9 (`half-face`) SHALL plantear, de 3 a 4 años: qué le falta a la cara; de 5 a 6: qué expresión sigue; de 7 a 8: el retrato visto de lado. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las dos primeras preguntas son distintas y plantean: qué expresión sigue; la tercera, leer un gesto o una parte de la cara y elegir su dibujo

### Requirement: Prueba «La trama»
La prueba del nivel 8 del mundo 9 (`pattern-tiles`) SHALL plantear, de 3 a 4 años: la misma trama; de 5 a 6: la trama que sigue; de 7 a 8: la trama girada. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: la trama que sigue

### Requirement: Prueba «El plano»
La prueba del nivel 9 del mundo 9 (`blueprint`) SHALL plantear, de 3 a 4 años: la pieza del plano; de 5 a 6: dónde va la pieza; de 7 a 8: qué máquina sale del plano. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las dos primeras preguntas son distintas y plantean: dónde va la pieza; la tercera, para cuántas máquinas hay ruedas

### Requirement: Prueba «¿Quién lo ve así?»
La prueba del nivel 10 del mundo 9 (`who-sees`) SHALL plantear, de 3 a 4 años: qué ve Rufo; de 5 a 6: qué ve Lalo desde arriba; de 7 a 8: quién hizo cada dibujo, entre tres puntos de vista. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y plantean: qué ve Lalo desde arriba

### Requirement: Prueba «Encuentra el cambio»
La prueba del nivel 11 del mundo 9 (`spot-difference`) SHALL plantear, de 3 a 4 años: un cambio grande; de 5 a 6: dos cambios; de 7 a 8: tres cambios pequeños. Cada pregunta SHALL tener una sola solución y su consigna SHALL entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y plantean: dos cambios

### Requirement: Repaso del taller
La prueba del nivel 12 del mundo 9 (`workshop-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba. Solo la tercera SHALL poder ser de cuentas o de lectura.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 9
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11

### Requirement: Cuentas en las pruebas del Renacimiento
La tercera pregunta SHALL ser de cuentas en estos casos: de 5 a 6 años, contar dos mitades iguales en «El reflejo» y repartir ruedas entre máquinas en «El plano»; de 7 a 8, multiplicar en «El reflejo» y «Desde la torre» y dividir en «La trama» y «El plano». De 3 a 4 años SHALL NOT haber cuentas.

#### Scenario: El huerto desde la torre
- **WHEN** un perfil de 8 años llega a la tercera pregunta del nivel 5 y sale un huerto de 3 filas con 4 árboles
- **THEN** ve el huerto desde arriba con 3 × 4 y tres números, de los que solo 12 es correcto

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años juega cualquier prueba del mundo 9
- **THEN** ninguna pregunta lleva cuentas ni lectura

### Requirement: Límites de las cuentas del Renacimiento
Las cuentas SHALL verse junto al dibujo de lo que se cuenta. De 5 a 6 años SHALL ser grupos iguales y repartos exactos de hasta 10 cosas, sin signos de multiplicar ni de dividir. De 7 a 8 SHALL ser multiplicaciones por 2, 3, 4, 5 o 10 y divisiones exactas de esas tablas, con sus signos. La pista SHALL contar las cosas grupo a grupo.

#### Scenario: Muchas partidas
- **WHEN** se generan muchas preguntas de cuentas con semillas distintas
- **THEN** ninguna sale de sus límites y todas tienen una sola respuesta correcta

#### Scenario: Reparto a los 6 años
- **WHEN** un perfil de 6 años ve 6 ruedas dibujadas y una máquina con 2
- **THEN** no aparece ningún signo de dividir y solo la respuesta de 3 máquinas es correcta

### Requirement: Lectura en las pruebas del Renacimiento
La tercera pregunta SHALL ser de lectura en estos casos: de 5 a 6 años, una palabra suelta en «Mezcla los colores» y «El retrato»; de 7 a 8, una frase de cinco palabras como mucho en esas dos y en «Cerca y lejos», «¿Quién lo ve así?» y «Encuentra el cambio». El texto SHALL ir en minúscula y nombrar cosas ya vistas en dibujo en el mundo. SHALL leerse el contenido, nunca la consigna. Ningún reto ni otra pantalla del mundo SHALL exigir leer.

#### Scenario: Leer quién lo dice
- **WHEN** a un perfil de 7 años le sale «la veo desde arriba» en la prueba del nivel 10
- **THEN** elige entre escenas en las que Rufo mira una jarra, y solo es correcta aquella en la que la ve desde arriba

#### Scenario: Aún no lee
- **WHEN** el niño necesita la pista en una pregunta de lectura
- **THEN** aparece el dibujo de la palabra o de la frase y puede responder sin leer
