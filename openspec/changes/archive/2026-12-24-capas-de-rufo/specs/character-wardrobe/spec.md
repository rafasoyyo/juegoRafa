# character-wardrobe (delta)

## ADDED Requirements

### Requirement: Capas
La tienda SHALL ofrecer tres capas: roja, de estrellas y arcoíris. La capa SHALL verse por detrás del zorro
en todo el juego y combinarse con cualquier otro complemento. En los niveles SHALL irse hacia atrás al
correr, levantarse al caer y colgar cuando el zorro está quieto, sin saltos bruscos. SHALL NOT cambiar cómo
se mueve o salta el zorro. Un perfil nuevo SHALL empezar sin capa.

#### Scenario: Correr con capa
- **WHEN** el niño corre hacia la derecha con la capa roja
- **THEN** la capa ondea hacia la izquierda, por detrás del zorro

#### Scenario: Pararse
- **WHEN** el zorro deja de correr
- **THEN** la capa baja poco a poco hasta colgar

## MODIFIED Requirements

### Requirement: Categorías de complementos
La pantalla SHALL mostrar cuatro categorías con icono (gorros, gafas, capas y colores). Tocar una SHALL
abrir su rejilla, y la abierta SHALL verse marcada. Las reglas de probar, comprar, celebrar y ver lo que
alcanza SHALL ser las mismas en todas.

#### Scenario: Abrir las gafas
- **WHEN** el niño toca la categoría de gafas
- **THEN** ve la casilla de ir sin gafas y las cuatro gafas con su precio

#### Scenario: Cambiar de categoría mientras se prueba
- **WHEN** el niño se prueba una capa sin comprarla y toca la categoría de gorros
- **THEN** ve los gorros y el zorro vuelve a llevar lo que ya tenía
