# Spec Delta

## ADDED Requirements

### Requirement: La prehistoria en construcción
Mientras el mundo 4 esté en construcción, el botón de la hoguera SHALL temblar en el juego publicado como un mundo que aún no existe, sin candado y para cualquier edad. En desarrollo y en las previews SHALL abrirse sin candado, para cualquier edad y sin haber jugado la isla.

#### Scenario: Juego publicado
- **WHEN** un perfil de 8 años con la isla terminada toca la hoguera en el juego publicado
- **THEN** el botón tiembla, sin candado, y el mapa no cambia

#### Scenario: En una preview, sin partidas guardadas
- **WHEN** un perfil nuevo toca la hoguera en una preview
- **THEN** se abre el mapa de la prehistoria con su nivel 1
