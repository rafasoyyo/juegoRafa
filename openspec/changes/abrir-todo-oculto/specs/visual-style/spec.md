# Spec Delta

## MODIFIED Requirements

### Requirement: Sin texto que leer
Ninguna pantalla SHALL mostrar palabras, salvo las del bocadillo de Lalo para el adulto, el aviso para el adulto del gesto oculto (ver `world-map`), el alias del perfil y las que son contenido de una pregunta de la bandera (ver `flag-quiz`). Fuera de esos casos, solo se permiten iconos, dibujos y dígitos.

#### Scenario: Celebración
- **WHEN** el niño completa un nivel
- **THEN** la celebración usa estrellas, confeti y el zorro, sin ninguna palabra escrita

#### Scenario: Palabra en una pregunta
- **WHEN** un perfil de 7 años ve una pregunta de lectura en un mundo que la admite
- **THEN** la palabra es parte de la pregunta y el resto de la pantalla sigue sin texto
