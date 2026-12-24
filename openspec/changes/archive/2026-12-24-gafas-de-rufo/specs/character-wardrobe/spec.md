# character-wardrobe (delta)

## ADDED Requirements

### Requirement: Gafas
La tienda SHALL ofrecer cuatro gafas: redondas, de sol, de estrellas y de corazones. Rufo SHALL poder
llevarlas a la vez que el gorro, y SHALL verse sobre sus ojos en todo el juego, en cualquier postura y
mirando a los dos lados. Un perfil nuevo SHALL empezar sin gafas.

#### Scenario: Gorro y gafas
- **WHEN** el niño lleva la corona y compra las gafas de sol
- **THEN** el zorro lleva las dos cosas en la tienda, en el mapa y en el nivel

#### Scenario: Quitarse las gafas
- **WHEN** el niño toca la casilla de ir sin gafas
- **THEN** el zorro se queda sin gafas y conserva el gorro

## MODIFIED Requirements

### Requirement: Categorías de complementos
La pantalla SHALL mostrar cuatro categorías con icono (gorros, gafas, capas y colores). Las de gorros y
gafas SHALL abrir su rejilla al tocarlas; las demás SHALL verse atenuadas y temblar. Las reglas de
probar, comprar, celebrar y ver lo que alcanza SHALL ser las mismas en todas.

#### Scenario: Abrir las gafas
- **WHEN** el niño toca la categoría de gafas
- **THEN** ve la casilla de ir sin gafas y las cuatro gafas con su precio

#### Scenario: Categoría no disponible
- **WHEN** el niño toca la categoría de capas
- **THEN** el botón tiembla y sigue viéndose la rejilla que estaba abierta
