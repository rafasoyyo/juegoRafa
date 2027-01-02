# Spec Delta

## ADDED Requirements

### Requirement: Amigos y madriguera guardados
El perfil SHALL guardar los amigos encontrados en cada mundo y los muebles conseguidos y colocados. Un perfil guardado antes de que existieran SHALL abrirse sin perder nada. Los amigos de un mundo que la versión instalada no conoce SHALL conservarse.

#### Scenario: Volver otro día
- **WHEN** el niño encuentra un amigo, compra una cama y cierra el juego
- **THEN** al volver a abrir su perfil tiene el amigo y la cama

#### Scenario: Perfil antiguo
- **WHEN** se abre un perfil guardado con la versión anterior
- **THEN** conserva estrellas, galletas y complementos, con el álbum vacío y la madriguera sencilla

#### Scenario: Dos hermanos
- **WHEN** dos perfiles juegan en la misma tableta
- **THEN** cada uno tiene su álbum y su madriguera
