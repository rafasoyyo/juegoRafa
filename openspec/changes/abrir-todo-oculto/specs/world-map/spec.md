# Spec Delta

## ADDED Requirements

### Requirement: Gesto oculto para abrir todo
Tocar 7 veces seguidas el número de versión de la pantalla de inicio SHALL mostrar un aviso para el adulto que pregunte si se abren todos los mundos y fases, con un botón de sí y otro de no. Sin el sí, SHALL NOT cambiar nada. Con todo abierto, un candado abierto SHALL verse junto al número, y repetir el gesto SHALL preguntar si se vuelven a cerrar. El juego SHALL NOT dar al niño ninguna pista del gesto.

#### Scenario: Activarlo
- **WHEN** el adulto toca 7 veces seguidas el número de versión y responde que sí
- **THEN** la pantalla de inicio muestra un candado abierto junto al número y sigue esperando un toque para empezar

#### Scenario: Toques lentos
- **WHEN** el adulto toca el número 7 veces, con un segundo entre toque y toque
- **THEN** la pantalla no cambia entre uno y otro y al séptimo sale el aviso

#### Scenario: Responder que no
- **WHEN** sale el aviso y se toca el botón de no o fuera del aviso
- **THEN** el aviso se cierra y los candados siguen como estaban

#### Scenario: Menos toques
- **WHEN** el niño toca el número de versión 3 veces y para
- **THEN** no sale ningún aviso y la pantalla de inicio sigue esperando

#### Scenario: Volver a cerrar
- **WHEN** todo está abierto, se repite el gesto en la pantalla de inicio y se responde que sí
- **THEN** el candado abierto desaparece y vuelven los candados de siempre

### Requirement: Todo abierto hasta recargar
Con todo abierto, todos los mundos de la versión, sus niveles y sus castillos SHALL poder abrirse con cualquier perfil, sin importar la edad ni el progreso. Un nivel que no sea hecho, pendiente ni el actual SHALL verse blanco, con su número y sin candado. Activarlo SHALL NOT cambiar galletas, estrellas, medallas ni progreso. SHALL NOT guardarse: al recargar o volver a abrir el juego SHALL regir el modo normal. Un mundo en construcción SHALL seguir sin existir en el juego publicado.

#### Scenario: Perfil nuevo
- **WHEN** todo está abierto y un perfil de 4 años sin progreso abre el mapa
- **THEN** ningún mundo, nivel ni castillo tiene candado, el nivel 1 es el actual y del 2 al 12 se ven blancos

#### Scenario: Fase adelantada
- **WHEN** todo está abierto y se toca el nivel 9 de un mundo sin empezar
- **THEN** se abre ese nivel

#### Scenario: Cambiar de perfil
- **WHEN** todo está abierto y se elige o se crea un perfil
- **THEN** todo sigue abierto y el progreso de ese perfil es el suyo

#### Scenario: Recargar
- **WHEN** se recarga el juego con todo abierto
- **THEN** los mundos, niveles y castillos vuelven a tener los candados que les tocan por edad y progreso

## MODIFIED Requirements

### Requirement: Pantalla de inicio
Al abrir la aplicación el juego SHALL mostrar una pantalla con el zorro y un botón grande de jugar, y
SHALL pasar al primer toque en cualquier punto de la pantalla, salvo la esquina del número de versión, a la
pantalla de perfil (elegir o crear el perfil del niño); una vez elegido o creado el perfil, SHALL abrir el
mapa con su progreso.

#### Scenario: Primer toque
- **WHEN** el niño toca la pantalla de inicio fuera de la esquina del número de versión
- **THEN** se abre la pantalla de perfil y, desde ese momento, el juego puede reproducir sonido también en iOS

#### Scenario: Del perfil al mapa
- **WHEN** el niño elige un perfil guardado o acepta uno nuevo
- **THEN** se abre el mapa del mundo con el progreso de ese perfil
