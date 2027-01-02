# platformer-level Delta

## ADDED Requirements

### Requirement: Suelo firme aunque el juego se congele
El zorro SHALL aterrizar siempre sobre la superficie que tiene debajo (suelo, escalón, plataforma o
bloque), aunque el juego se congele o vaya lento mientras cae. SHALL NOT quedar hundido en ella ni
atravesarla.

#### Scenario: Parón al caer al suelo
- **WHEN** el juego se congela un instante justo antes de que el zorro toque el suelo, a cualquier velocidad de caída
- **THEN** al seguir, el zorro está de pie sobre el suelo y se puede mover y saltar

#### Scenario: Parón al caer sobre una plataforma
- **WHEN** el juego se congela un instante mientras el zorro cae sobre una plataforma
- **THEN** al seguir, el zorro está de pie sobre la plataforma

#### Scenario: Dispositivo lento
- **WHEN** el juego va a 15 fotogramas por segundo de forma continuada
- **THEN** el zorro aterriza en el suelo y en las plataformas igual que a 60
