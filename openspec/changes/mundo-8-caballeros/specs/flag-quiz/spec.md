# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de los caballeros por nivel
Cada nivel del mundo 8 SHALL tener siempre la misma prueba, en este orden: «Entero o partido», «Partes iguales», «La mitad que falta», «La mitad del grupo», «El estandarte igual», «El doble», «¿Qué trozo es mayor?», «Los sitios de la mesa», «Dobla la tela», «Las anillas», «Haz un entero» y «Repaso del torneo».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 8
- **THEN** las dos veces le toca «La mitad que falta», con preguntas distintas

### Requirement: Prueba «Entero o partido»
La prueba del nivel 1 del mundo 8 (`half-or-whole`) SHALL plantear, de 3 a 4 años: entero o partido; de 5 a 6: la mitad entre tres dibujos; de 7 a 8: mitad, tercio o cuarto. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas y plantean: la mitad entre tres dibujos

### Requirement: Prueba «Partes iguales»
La prueba del nivel 2 del mundo 8 (`fair-share`) SHALL plantear, de 3 a 4 años: ¿están iguales los dos trozos?; de 5 a 6: qué tarta está bien partida; de 7 a 8: qué corte vale para 3 y cuál para 4. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas y plantean: qué tarta está bien partida

### Requirement: Prueba «La mitad que falta»
La prueba del nivel 3 del mundo 8 (`other-half`) SHALL plantear, de 3 a 4 años: completar una mitad; de 5 a 6: completar con un cuarto; de 7 a 8: completar con dos trozos distintos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las tres preguntas son distintas y plantean: completar con un cuarto

### Requirement: Prueba «La mitad del grupo»
La prueba del nivel 4 del mundo 8 (`half-group`) SHALL plantear, de 3 a 4 años: repartir 2 entre 2; de 5 a 6: la mitad de 4, 6 u 8; de 7 a 8: la mitad hasta 20. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas y plantean: la mitad de 4, 6 u 8

### Requirement: Prueba «El estandarte igual»
La prueba del nivel 5 del mundo 8 (`banner-match`) SHALL plantear, de 3 a 4 años: el mismo estandarte; de 5 a 6: el mismo, girado; de 7 a 8: el que tiene la misma parte pintada. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas y plantean: el mismo, girado

### Requirement: Prueba «El doble»
La prueba del nivel 6 del mundo 8 (`double-it`) SHALL plantear, de 3 a 4 años: otro igual; de 5 a 6: el doble hasta 10; de 7 a 8: el doble hasta 20. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas y plantean: el doble hasta 10

### Requirement: Prueba «¿Qué trozo es mayor?»
La prueba del nivel 7 del mundo 8 (`bigger-piece`) SHALL plantear, de 3 a 4 años: grande o pequeño; de 5 a 6: la mitad o el cuarto; de 7 a 8: ordenar mitad, tercio y cuarto. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 7
- **THEN** las tres preguntas son distintas y plantean: la mitad o el cuarto

### Requirement: Prueba «Los sitios de la mesa»
La prueba del nivel 8 del mundo 8 (`round-seats`) SHALL plantear, de 3 a 4 años: el sitio vacío; de 5 a 6: el sitio de enfrente; de 7 a 8: sentar a 4 a la misma distancia. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 8
- **THEN** las tres preguntas son distintas y plantean: el sitio de enfrente

### Requirement: Prueba «Dobla la tela»
La prueba del nivel 9 del mundo 8 (`fold-it`) SHALL plantear, de 3 a 4 años: doblada queda igual o no; de 5 a 6: cómo queda al doblarla; de 7 a 8: cómo queda al doblarla dos veces. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 9
- **THEN** las tres preguntas son distintas y plantean: cómo queda al doblarla

### Requirement: Prueba «Las anillas»
La prueba del nivel 10 del mundo 8 (`ring-score`) SHALL plantear, de 3 a 4 años: cuántas anillas, hasta 3; de 5 a 6: la mitad son rojas: cuáles; de 7 a 8: cuántas en 3 lanzamientos iguales. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas y plantean: la mitad son rojas: cuáles

### Requirement: Prueba «Haz un entero»
La prueba del nivel 11 del mundo 8 (`build-whole`) SHALL plantear, de 3 a 4 años: dos mitades; de 5 a 6: cuatro cuartos; de 7 a 8: mitad más dos cuartos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y plantean: cuatro cuartos

### Requirement: Repaso del torneo
La prueba del nivel 12 del mundo 8 (`knights-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 8
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11
