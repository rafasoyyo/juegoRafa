# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de Egipto por nivel
Cada nivel del mundo 5 SHALL tener siempre la misma prueba, en este orden: «El mismo signo», «¿Qué significa?», «El número de los palitos», «El mensaje en orden», «El signo borrado», «La carga del barco», «Dos signos, una cosa», «Busca en el muro», «Escribe el mensaje», «El código secreto», «La pirámide de bloques» y «Repaso de Egipto».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 5
- **THEN** las dos veces le toca «El número de los palitos», con preguntas distintas

### Requirement: Prueba «El mismo signo»
La prueba del nivel 1 del mundo 5 (`sign-pairs`) SHALL plantear, de 3 a 4 años: el signo igual entre dos; de 5 a 6: el signo igual entre tres parecidos; de 7 a 8: el signo igual entre cuatro, con uno girado. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: el signo igual entre tres parecidos

### Requirement: Prueba «¿Qué significa?»
La prueba del nivel 2 del mundo 5 (`sign-legend`) SHALL plantear, de 3 a 4 años: unir un signo con su dibujo, con la leyenda a la vista; de 5 a 6: leyenda de tres signos; de 7 a 8: leyenda de cuatro signos y mensaje de dos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y plantean: leyenda de tres signos

### Requirement: Prueba «El número de los palitos»
La prueba del nivel 3 del mundo 5 (`egypt-count`) SHALL plantear, de 3 a 4 años: de 1 a 5 palitos; de 5 a 6: un asa y hasta 5 palitos; de 7 a 8: de 1 a 5 asas con palitos, hasta 50. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las tres preguntas son distintas y plantean: un asa y hasta 5 palitos

### Requirement: Prueba «El mensaje en orden»
La prueba del nivel 4 del mundo 5 (`sign-order`) SHALL plantear, de 3 a 4 años: qué signo va primero; de 5 a 6: ordenar tres dibujos según el mensaje; de 7 a 8: encontrar el dibujo que no está en su sitio. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas y plantean: ordenar tres dibujos según el mensaje

### Requirement: Prueba «El signo borrado»
La prueba del nivel 5 del mundo 5 (`missing-sign`) SHALL plantear, de 3 a 4 años: serie de un signo que se repite; de 5 a 6: serie de dos signos; de 7 a 8: serie de tres signos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: serie de dos signos

### Requirement: Prueba «La carga del barco»
La prueba del nivel 6 del mundo 5 (`boat-load`) SHALL plantear, de 3 a 4 años: una cosa; de 5 a 6: dos cosas; de 7 a 8: cosa y cantidad. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: dos cosas

### Requirement: Prueba «Dos signos, una cosa»
La prueba del nivel 7 del mundo 5 (`two-for-one`) SHALL plantear, de 3 a 4 años: elegir qué dibujo forman dos partes iguales; de 5 a 6: unir dos signos para formar otro; de 7 a 8: deducir qué signo falta para formarlo. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las tres preguntas son distintas y plantean: unir dos signos para formar otro

### Requirement: Prueba «Busca en el muro»
La prueba del nivel 8 del mundo 5 (`sign-hunt`) SHALL plantear, de 3 a 4 años: encontrar un signo grande; de 5 a 6: encontrar tres iguales; de 7 a 8: contar cuántas veces sale un signo. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: encontrar tres iguales

### Requirement: Prueba «Escribe el mensaje»
La prueba del nivel 9 del mundo 5 (`write-message`) SHALL plantear, de 3 a 4 años: poner un signo; de 5 a 6: poner dos signos en orden; de 7 a 8: poner tres signos en orden. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas y plantean: poner dos signos en orden

### Requirement: Prueba «El código secreto»
La prueba del nivel 10 del mundo 5 (`secret-code`) SHALL plantear, de 3 a 4 años: cambiar un color por un signo; de 5 a 6: cambiar dos dibujos por sus signos; de 7 a 8: leer tres signos con una leyenda nueva. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y plantean: cambiar dos dibujos por sus signos

### Requirement: Prueba «La pirámide de bloques»
La prueba del nivel 11 del mundo 5 (`pyramid-rows`) SHALL plantear, de 3 a 4 años: completar la fila de abajo; de 5 a 6: qué bloque sigue la regla de la fila; de 7 a 8: qué signo va arriba según los dos de abajo. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y plantean: qué bloque sigue la regla de la fila

### Requirement: Repaso de Egipto
La prueba del nivel 12 del mundo 5 (`egypt-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 5
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11
