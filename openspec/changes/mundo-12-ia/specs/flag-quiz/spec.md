# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de la inteligencia artificial por nivel
Cada nivel del mundo 12 SHALL tener siempre la misma prueba, en este orden: «¿Con quién va?», «El que no va», «La respuesta del robot», «Corrige la etiqueta», «¿Cuál es la regla?», «¿Qué ejemplo le falta?», «¿Está seguro?», «Los pasos del robot», «Dos cajas», «De verdad o dibujado», «¿Lo decide el robot?» y «Repaso del viaje».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 12
- **THEN** las dos veces le toca «La respuesta del robot», con preguntas distintas

### Requirement: Prueba «¿Con quién va?»
La prueba del nivel 1 del mundo 12 (`goes-with`) SHALL plantear, de 3 a 4 años: por color; de 5 a 6: por clase de cosa; de 7 a 8: por dos rasgos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: por clase de cosa

### Requirement: Prueba «El que no va»
La prueba del nivel 2 del mundo 12 (`odd-example`) SHALL plantear, de 3 a 4 años: uno muy distinto; de 5 a 6: uno parecido; de 7 a 8: uno que cumple solo un rasgo. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y plantean: uno parecido

### Requirement: Prueba «La respuesta del robot»
La prueba del nivel 3 del mundo 12 (`robot-guess`) SHALL plantear, de 3 a 4 años: con 2 ejemplos; de 5 a 6: con 3 ejemplos; de 7 a 8: con un ejemplo que dice que no. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las tres preguntas son distintas y plantean: con 3 ejemplos

### Requirement: Prueba «Corrige la etiqueta»
La prueba del nivel 4 del mundo 12 (`fix-label`) SHALL plantear, de 3 a 4 años: una etiqueta mal puesta de dos; de 5 a 6: una de tres; de 7 a 8: dos de cuatro. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas y plantean: una de tres

### Requirement: Prueba «¿Cuál es la regla?»
La prueba del nivel 5 del mundo 12 (`find-rule`) SHALL plantear, de 3 a 4 años: color o forma; de 5 a 6: color, forma o tamaño; de 7 a 8: dos reglas a la vez. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: color, forma o tamaño

### Requirement: Prueba «¿Qué ejemplo le falta?»
La prueba del nivel 6 del mundo 12 (`more-examples`) SHALL plantear, de 3 a 4 años: otro igual; de 5 a 6: uno que ayude a distinguir; de 7 a 8: el ejemplo que resuelve la duda. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: uno que ayude a distinguir

### Requirement: Prueba «¿Está seguro?»
La prueba del nivel 7 del mundo 12 (`sure-unsure`) SHALL plantear, de 3 a 4 años: se parece mucho o nada; de 5 a 6: a cuál se parece más; de 7 a 8: con cuál dudará el robot. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las tres preguntas son distintas y plantean: a cuál se parece más

### Requirement: Prueba «Los pasos del robot»
La prueba del nivel 8 del mundo 12 (`robot-steps`) SHALL plantear, de 3 a 4 años: qué hace primero; de 5 a 6: ordenar 3 pasos; de 7 a 8: encontrar el paso que sobra. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: ordenar 3 pasos

### Requirement: Prueba «Dos cajas»
La prueba del nivel 9 del mundo 12 (`sort-boxes`) SHALL plantear, de 3 a 4 años: por color; de 5 a 6: por clase; de 7 a 8: por dos rasgos, con una caja compartida. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas y plantean: por clase

### Requirement: Prueba «De verdad o dibujado»
La prueba del nivel 10 del mundo 12 (`real-or-picture`) SHALL plantear, de 3 a 4 años: el gato y su dibujo; de 5 a 6: cuál es una foto y cuál un dibujo; de 7 a 8: qué le confunde al robot. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y plantean: cuál es una foto y cuál un dibujo

### Requirement: Prueba «¿Lo decide el robot?»
La prueba del nivel 11 del mundo 12 (`kind-choice`) SHALL plantear, de 3 a 4 años: a quién pedir ayuda; de 5 a 6: qué puede hacer el robot y qué una persona; de 7 a 8: cuándo hay que preguntar a un adulto. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y plantean: qué puede hacer el robot y qué una persona

### Requirement: Repaso del viaje
La prueba del nivel 12 del mundo 12 (`robot-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 12
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11
