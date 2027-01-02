# Spec Delta

## ADDED Requirements

### Requirement: Lalo lee la ayuda en voz alta
Al tocar a Lalo en una pregunta, una voz en español SHALL decir una frase de 22 palabras como mucho, dirigida al niño, que explica qué hay que hacer en esa pregunta sin dar la respuesta. La frase SHALL pedir lo mismo que la pregunta y SHALL NOT decir el nombre del niño ni la palabra que haya que leer. Volver a tocar a Lalo SHALL empezar la frase de nuevo.

La voz SHALL seguir al cerrar el bocadillo y SHALL callarse al responder, al salir de la prueba, al pasar la aplicación a segundo plano y al silenciar el juego. Con el juego en silencio SHALL NOT sonar.

SHALL usarse solo una voz instalada en el dispositivo. Si no hay ninguna en español, la prueba SHALL funcionar igual, sin voz y sin errores.

#### Scenario: Pedir ayuda
- **WHEN** el niño toca a Lalo en una pregunta de «¿Dónde hay más?» con la cesta casi vacía
- **THEN** la voz dice «¿Dónde hay menos?»

#### Scenario: Oír mirando la pregunta
- **WHEN** el niño cierra el bocadillo mientras la voz habla
- **THEN** la voz acaba la frase con la pregunta a la vista

#### Scenario: Responder
- **WHEN** el niño toca una respuesta mientras la voz habla
- **THEN** la voz se calla y la respuesta cuenta

#### Scenario: Juego en silencio
- **WHEN** el juego está en silencio y se toca a Lalo
- **THEN** se abre el bocadillo y no suena nada

#### Scenario: Dispositivo sin voz en español
- **WHEN** el dispositivo no tiene una voz en español instalada y se toca a Lalo
- **THEN** se abre el bocadillo, sin voz

## MODIFIED Requirements

### Requirement: Bocadillo de Lalo para el adulto
Al tocar a Lalo, la prueba SHALL mostrar un bocadillo de cómic, con la cola hacia Lalo, que SHALL llevar la etiqueta «Para el adulto», el nombre de la prueba, su objetivo educativo y una frase para guiar al niño. El texto SHALL estar en español, SHALL ser distinto para cada tipo de prueba y SHALL tener 35 palabras o menos entre objetivo y frase.

El bocadillo SHALL aparecer solo cuando se toca a Lalo y SHALL poder abrirse en cualquier pregunta, también después de fallar. La consigna sigue sin texto ni voz para el niño; la voz es una ayuda que se pide («Lalo lee la ayuda en voz alta»).

#### Scenario: Leer el objetivo
- **WHEN** el adulto toca a Lalo en la prueba «¿Cuántos hay?»
- **THEN** el bocadillo muestra la etiqueta «Para el adulto», el nombre «¿Cuántos hay?», su objetivo y una frase para guiar al niño

#### Scenario: Texto distinto por prueba
- **WHEN** se abre el bocadillo en dos tipos de prueba distintos
- **THEN** el nombre, el objetivo y la frase son los de cada prueba

#### Scenario: No aparece solo
- **WHEN** empieza la prueba o aparece una pregunta nueva
- **THEN** el bocadillo está cerrado hasta que se toque a Lalo
