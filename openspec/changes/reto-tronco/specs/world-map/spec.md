# Spec Delta

## ADDED Requirements

### Requirement: La prehistoria en construcción
Mientras el mundo 4 esté en construcción, el botón de la hoguera SHALL temblar en el juego publicado como un mundo que aún no existe, sin candado y para cualquier edad. En desarrollo SHALL abrirse al llegar al nivel 12 de la isla y, si no, temblar con candado, sin atajo por edad.

#### Scenario: Juego publicado
- **WHEN** un perfil de 8 años con la isla terminada toca la hoguera en el juego publicado
- **THEN** el botón tiembla, sin candado, y el mapa no cambia

#### Scenario: En desarrollo, con la isla terminada
- **WHEN** en desarrollo un perfil con el nivel 12 de la isla hecho toca la hoguera
- **THEN** se abre el mapa de la prehistoria con su nivel 1

#### Scenario: En desarrollo, con 8 años y sin la isla
- **WHEN** en desarrollo un perfil de 8 años que no ha llegado al nivel 12 de la isla toca la hoguera
- **THEN** el botón tiembla con candado
