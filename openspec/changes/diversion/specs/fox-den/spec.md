# Spec Delta

## Purpose

Dar a Rufo una casa que el niño decora a su gusto y donde se ve lo que ha conseguido.

## ADDED Requirements

### Requirement: La madriguera
La madriguera SHALL mostrar a Rufo con lo que lleva puesto, los muebles elegidos, las medallas ganadas colgadas en la pared y amigos del álbum. Con más amigos de los que caben, SHALL salir unos u otros en cada visita. Tocar a un amigo SHALL hacerlo saltar con su sonido.

#### Scenario: Primera visita
- **WHEN** un perfil nuevo abre la madriguera
- **THEN** ve a Rufo en una habitación sencilla, con los huecos de los muebles marcados

#### Scenario: Amigos en casa
- **WHEN** el niño ha encontrado amigos y abre la madriguera
- **THEN** los ve viviendo allí y saltan al tocarlos

#### Scenario: Medallas
- **WHEN** el niño ha terminado el castillo de un mundo
- **THEN** su medalla cuelga de la pared

### Requirement: Decorar con galletas
Tocar un hueco SHALL abrir sus muebles. Tocar uno conseguido SHALL colocarlo; tocar uno sin conseguir SHALL enseñarlo puesto, sin gastar nada, con un botón con su precio. Comprarlo SHALL restar las galletas y dejarlo colocado. Sin galletas suficientes, el botón SHALL temblar y no cambiar nada. Un mueble comprado SHALL NOT perderse nunca.

#### Scenario: Comprar una cama
- **WHEN** el niño prueba una cama de 20 galletas, tiene 25 y toca el botón
- **THEN** la cama queda colocada y le quedan 5 galletas

#### Scenario: No llega
- **WHEN** el niño prueba una lámpara de 30 galletas, tiene 10 y toca el botón
- **THEN** el botón tiembla y conserva sus 10 galletas

#### Scenario: Probar y salir
- **WHEN** el niño prueba un mueble, no lo compra y se va
- **THEN** al volver está lo que había antes
