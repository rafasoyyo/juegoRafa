# Spec Delta

## MODIFIED Requirements

### Requirement: Hilo musical por pantalla
El juego SHALL reproducir en bucle una melodía tranquila en el mapa y en mi personaje, y otra más
rápida y saltarina dentro del nivel. Un mundo MAY tener su propia melodía de nivel, que SHALL sonar en
sus niveles y en su castillo; los que no la tengan SHALL usar la común. Al cambiar de una pantalla a
otra con distinta melodía, la anterior SHALL apagarse en un fundido y la nueva SHALL empezar sin cortes
bruscos; entre pantallas con la misma melodía, la música SHALL seguir sin reiniciarse.

#### Scenario: Del mapa al nivel
- **WHEN** el niño toca un nivel en el mapa
- **THEN** la melodía del mapa se apaga en un fundido y empieza la melodía del nivel

#### Scenario: Del mapa a mi personaje
- **WHEN** el niño va del mapa a mi personaje y vuelve
- **THEN** la misma melodía sigue sonando sin volver a empezar

#### Scenario: Nivel largo
- **WHEN** el niño pasa varios minutos dentro de un nivel
- **THEN** la melodía del nivel se repite en bucle sin silencios ni saltos audibles

#### Scenario: Mundo con su melodía
- **WHEN** el niño entra en un nivel de un mundo con melodía propia
- **THEN** suena esa melodía, y en los mundos que no la tienen, la de siempre
