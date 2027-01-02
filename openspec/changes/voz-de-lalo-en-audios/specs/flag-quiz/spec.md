# Spec Delta

## ADDED Requirements

### Requirement: Aviso de voz generada
El bocadillo de Lalo para el adulto SHALL avisar de que la voz está generada por ordenador. El aviso SHALL NOT ser necesario para jugar ni contar en el tope de palabras del bocadillo.

#### Scenario: Ver el aviso
- **WHEN** se abre el bocadillo de Lalo
- **THEN** se lee «Voz generada por ordenador», fuera del cuadro del bocadillo, sin tapar su texto ni sus botones

### Requirement: El texto del bocadillo no queda tapado
En cualquier pantalla, de 4:3 a 21:9, el objetivo y la frase del bocadillo SHALL verse enteros, sin que los tape el botón «ver otra vez» ni la X. Un texto largo SHALL encogerse lo justo para caber.

#### Scenario: Tablet cuadrada
- **WHEN** se abre el bocadillo de la prueba con el texto más largo en una tablet de 1024×768
- **THEN** se leen enteros el objetivo y la frase, por encima del botón «ver otra vez»

## MODIFIED Requirements

### Requirement: Lalo lee la ayuda en voz alta
Al tocar a Lalo en una pregunta, una voz en español SHALL decir una frase de 22 palabras como mucho, dirigida al niño, que explica qué hay que hacer en esa pregunta sin dar la respuesta. La frase SHALL pedir lo mismo que la pregunta y SHALL NOT decir el nombre del niño ni la palabra que haya que leer. Volver a tocar a Lalo SHALL empezar la frase de nuevo.

La voz SHALL seguir al cerrar el bocadillo y SHALL callarse al responder, al salir de la prueba, al pasar la aplicación a segundo plano y al silenciar el juego. Con el juego en silencio SHALL NOT sonar.

Las frases de los mundos publicados SHALL ser audios incluidos en el juego, con la misma voz en todos los dispositivos, y SHALL sonar también sin conexión. Una frase sin audio SHALL leerse con una voz en español instalada en el dispositivo; si no hay ninguna, la prueba SHALL funcionar igual, sin voz y sin errores.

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

#### Scenario: Misma voz en todas partes
- **WHEN** se toca a Lalo en la misma pregunta en dos dispositivos distintos
- **THEN** suena el mismo audio

#### Scenario: Frase sin audio
- **WHEN** la frase no tiene audio y el dispositivo no tiene una voz en español instalada
- **THEN** se abre el bocadillo, sin voz
