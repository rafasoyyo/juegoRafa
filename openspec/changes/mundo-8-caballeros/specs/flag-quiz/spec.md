# Spec Delta

## ADDED Requirements

### Requirement: Pruebas de los caballeros por nivel
Cada nivel del mundo 8 SHALL tener siempre la misma prueba, en este orden: «Entero o partido», «Partes iguales», «La mitad que falta», «La mitad del grupo», «El estandarte igual», «El doble», «¿Qué trozo es mayor?», «Los sitios de la mesa», «Dobla la tela», «Las anillas», «Haz un entero» y «Repaso del torneo».

#### Scenario: Repetir un nivel
- **WHEN** el niño juega dos veces el nivel 3 del mundo 8
- **THEN** las dos veces le toca «La mitad que falta», con preguntas distintas

### Requirement: Cuentas y lectura en las pruebas de los caballeros
En los niveles 1, 2, 4, 5, 6 y 10 del mundo 8, la tercera pregunta SHALL llevar, de 5 a 8 años, una cuenta (2, 4, 6 y 10) o algo que leer (1 y 5), y nunca las dos cosas. Lo que se lee SHALL ser el contenido, nunca la consigna. De 3 a 4 años SHALL NOT haber cuentas con signos ni palabras. Las fracciones SHALL NOT escribirse con cifras. Las demás pruebas SHALL seguir solo con dibujos, puntos o cifras.

#### Scenario: No sabe leer la frase
- **WHEN** un perfil de 7 años falla una vez la pregunta «un tercio de la tarta»
- **THEN** la pista enseña el dibujo de un tercio y la pregunta se puede resolver sin leer

#### Scenario: No sabe la cuenta
- **WHEN** un perfil de 8 años falla una vez la pregunta 3 × 4
- **THEN** la pista enseña 3 grupos de 4 cosas que se pueden contar

#### Scenario: Perfil de 4 años
- **WHEN** un perfil de 4 años juega cualquier prueba del mundo 8
- **THEN** no ve ninguna palabra ni ningún signo de operación

### Requirement: Cuentas y lectura de los caballeros por edad
De 5 a 6 años SHALL ser grupos iguales o repartos exactos dibujados, sin × ni ÷, o una palabra suelta. De 7 a 8 SHALL ser multiplicaciones de las tablas del 2, 3, 4, 5 y 10 o sus divisiones exactas, con signos, o una frase de hasta cinco palabras en minúscula.

#### Scenario: Una división para 8 años
- **WHEN** a un perfil de 8 años le sale una cuenta en el nivel 2 del mundo 8
- **THEN** es una división exacta de las tablas del 2, 3, 4, 5 o 10, como 12 ÷ 4

### Requirement: Prueba «Entero o partido»
La prueba del nivel 1 del mundo 8 (`half-or-whole`) SHALL plantear, de 3 a 4 años: entero o partido; de 5 a 6: la mitad entre tres dibujos; de 7 a 8: mitad, tercio o cuarto. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo lo que se lee o calcula en la tercera. La tercera SHALL ser, de 5 a 6, una palabra («mitad» o «entero») y tocar su trozo; de 7 a 8, una frase como «un tercio de la tarta».

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 1
- **THEN** las tres preguntas son distintas: las dos primeras plantean la mitad entre tres dibujos, y la tercera, una palabra que nombra un trozo

### Requirement: Prueba «Partes iguales»
La prueba del nivel 2 del mundo 8 (`fair-share`) SHALL plantear, de 3 a 4 años: ¿están iguales los dos trozos?; de 5 a 6: qué tarta está bien partida; de 7 a 8: qué corte vale para 3 y cuál para 4. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo lo que se lee o calcula en la tercera. La tercera SHALL ser, de 5 a 6, un reparto exacto dibujado; de 7 a 8, una división exacta como 12 ÷ 4.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 2
- **THEN** las tres preguntas son distintas: las dos primeras plantean qué tarta está bien partida, y la tercera, un reparto exacto dibujado

### Requirement: Prueba «La mitad que falta»
La prueba del nivel 3 del mundo 8 (`other-half`) SHALL mostrar una vidriera redonda a la que le falta una parte y plantear, de 3 a 4 años: completar una mitad; de 5 a 6: completar con un cuarto; de 7 a 8: completar con dos trozos distintos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 3
- **THEN** las tres preguntas son distintas y plantean: completar con un cuarto

### Requirement: Prueba «La mitad del grupo»
La prueba del nivel 4 del mundo 8 (`half-group`) SHALL plantear, de 3 a 4 años: repartir 2 entre 2; de 5 a 6: la mitad de 4, 6 u 8; de 7 a 8: la mitad hasta 20. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo lo que se lee o calcula en la tercera. La tercera SHALL ser, de 5 a 6, un reparto exacto entre dos platos; de 7 a 8, una división entre 2 como 16 ÷ 2.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 4
- **THEN** las tres preguntas son distintas: las dos primeras plantean la mitad de 4, 6 u 8, y la tercera, un reparto exacto entre dos platos

### Requirement: Prueba «El estandarte igual»
La prueba del nivel 5 del mundo 8 (`banner-match`) SHALL plantear, de 3 a 4 años: el mismo estandarte; de 5 a 6: el mismo, girado; de 7 a 8: el que tiene la misma parte pintada. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo lo que se lee o calcula en la tercera. La tercera SHALL ser, de 5 a 6, la palabra de un color y tocar su estandarte; de 7 a 8, una frase como «la mitad es azul» y tocar su tela.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 5
- **THEN** las tres preguntas son distintas: las dos primeras plantean el mismo, girado, y la tercera, la palabra de un color

### Requirement: Prueba «El doble»
La prueba del nivel 6 del mundo 8 (`double-it`) SHALL plantear, de 3 a 4 años: otro igual; de 5 a 6: el doble hasta 10; de 7 a 8: el doble hasta 20. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo lo que se lee o calcula en la tercera. La tercera SHALL ser, de 5 a 6, dos grupos iguales dibujados; de 7 a 8, una multiplicación por 2 como 9 × 2.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 6
- **THEN** las tres preguntas son distintas: las dos primeras plantean el doble hasta 10, y la tercera, dos grupos iguales dibujados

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
La prueba del nivel 10 del mundo 8 (`ring-score`) SHALL plantear, de 3 a 4 años: cuántas anillas, hasta 3; de 5 a 6: la mitad son rojas: cuáles; de 7 a 8: cuántas en 3 lanzamientos iguales. Cada pregunta SHALL tener una sola solución y entenderse sin leer, salvo lo que se lee o calcula en la tercera. La tercera SHALL ser, de 5 a 6, postes con las mismas anillas; de 7 a 8, una multiplicación como 3 × 4.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 10
- **THEN** las tres preguntas son distintas: las dos primeras plantean la mitad son rojas: cuáles, y la tercera, postes con las mismas anillas

### Requirement: Prueba «Haz un entero»
La prueba del nivel 11 del mundo 8 (`build-whole`) SHALL plantear, de 3 a 4 años: dos mitades; de 5 a 6: cuatro cuartos; de 7 a 8: mitad más dos cuartos. Cada pregunta SHALL tener una sola solución y entenderse sin leer.

#### Scenario: Perfil de 6 años
- **WHEN** un perfil de 6 años llega a la bandera del nivel 11
- **THEN** las tres preguntas son distintas y plantean: cuatro cuartos

### Requirement: Repaso del torneo
La prueba del nivel 12 del mundo 8 (`knights-review`) SHALL hacer una pregunta de cada una de tres pruebas anteriores de este mundo, distintas entre sí, con el dibujo y la pista de su prueba. De 5 a 8 años, la tercera SHALL ser una pregunta de cuenta o de lectura de su prueba, y las otras dos SHALL NOT serlo.

#### Scenario: Tres pruebas distintas
- **WHEN** el niño llega a la bandera del nivel 12 del mundo 8
- **THEN** cada pregunta es de una prueba distinta de los niveles 1 a 11
