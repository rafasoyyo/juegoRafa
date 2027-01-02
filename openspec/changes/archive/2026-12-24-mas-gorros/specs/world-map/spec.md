# world-map (delta)

## ADDED Requirements

### Requirement: Aviso de que hay algo que comprar
Con galletas suficientes para algún complemento que el niño no tiene, el botón de mi personaje del mapa
SHALL llevar el dibujo de una galleta y dar un saltito de vez en cuando. Si no alcanzan para ninguno o
ya los tiene todos, SHALL verse quieto y sin galleta.

#### Scenario: Alcanza para un gorro
- **WHEN** el niño abre el mapa con 12 galletas y solo tiene la gorra azul
- **THEN** el botón con la cara del zorro lleva una galleta y salta de vez en cuando

#### Scenario: No alcanza
- **WHEN** el niño abre el mapa con 5 galletas
- **THEN** el botón con la cara del zorro está quieto y sin galleta
