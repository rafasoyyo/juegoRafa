# Spec Delta

## Purpose

Dar un motivo para explorar y repetir niveles: un animalito escondido en cada uno, que se colecciona en un álbum.

## ADDED Requirements

### Requirement: Un amigo escondido en cada nivel
Cada nivel SHALL esconder un amigo propio en una de sus tres matas, repartidas por el recorrido. La mata que lo esconde SHALL elegirse al azar en cada partida y SHALL moverse de vez en cuando. Las matas SHALL NOT estorbar: se pasa por delante de ellas y quedan lejos de los retos y de los fosos. El castillo no tiene amigo.

#### Scenario: Buscar al amigo
- **WHEN** el niño juega un nivel en un móvil horizontal
- **THEN** ve tres matas a lo largo del camino y una se mueve de vez en cuando

#### Scenario: Mata vacía
- **WHEN** Rufo pasa por una mata sin amigo
- **THEN** la mata se sacude, suelta unas hojas y no pasa nada más

### Requirement: Encontrar al amigo
Al llegar Rufo a la mata que lo esconde, el amigo SHALL salir de un salto con una celebración breve que no para el juego, y SHALL quedar guardado en ese momento, aunque no se termine el nivel. Encontrarlo SHALL NOT cambiar las galletas ni las estrellas.

#### Scenario: Primer encuentro
- **WHEN** Rufo llega a la mata del amigo
- **THEN** el amigo sale con destellos, sube al álbum y Rufo sigue corriendo

#### Scenario: Salir sin terminar
- **WHEN** el niño encuentra al amigo y vuelve al mapa sin llegar a la bandera
- **THEN** el amigo está en el álbum

#### Scenario: Repetir el nivel
- **WHEN** el niño vuelve a un nivel cuyo amigo ya tiene
- **THEN** el amigo sale a saludarle, sin repetir la entrada en el álbum

### Requirement: Álbum
El álbum SHALL tener una página por cada mundo que el perfil puede abrir, con un hueco por nivel. Los amigos encontrados SHALL verse en color y los que faltan, en silueta. Tocar uno encontrado SHALL hacerlo saltar con su sonido. El álbum SHALL NOT llevar palabras ni SHALL exigir completarlo para nada.

#### Scenario: Silueta
- **WHEN** el niño abre la página de un mundo con 3 amigos encontrados
- **THEN** ve 3 en color y 9 siluetas que dejan adivinar qué animal es cada uno

#### Scenario: Cambiar de página
- **WHEN** el niño toca el botón de otro mundo
- **THEN** ve los amigos de ese mundo

### Requirement: Amigos de un mundo nuevo
Los amigos SHALL ser datos de la definición de su mundo. Un mundo publicado SHALL tener un amigo por nivel, sin repetir los de otro mundo.

#### Scenario: Mundo sin amigos
- **WHEN** se publica un mundo al que le falta algún amigo
- **THEN** `npm test` falla y dice cuál
