# character-wardrobe (delta)

## ADDED Requirements

### Requirement: Colores de Rufo
La tienda SHALL ofrecer cinco pelajes: naranja, que se tiene y se lleva al empezar, chocolate, plata, rosa
y azul. El pelaje SHALL cambiar a la vez el cuerpo, las orejas, la cola y los pies, también al correr, y
la cara del zorro del mapa y de la barra del nivel. SHALL combinarse con cualquier otro complemento.

#### Scenario: Correr con otro color
- **WHEN** el niño lleva el pelaje azul y corre en un nivel
- **THEN** el cuerpo y las piernas del zorro son azules

#### Scenario: Volver al naranja
- **WHEN** el niño toca el pelaje naranja
- **THEN** el zorro vuelve a ser naranja, sin coste, y conserva el gorro y las gafas

## MODIFIED Requirements

### Requirement: Categorías de complementos
La pantalla SHALL mostrar cuatro categorías con icono (gorros, gafas, capas y colores). Las de
gorros, gafas y colores SHALL abrir su rejilla al tocarlas; la de capas SHALL verse atenuada y temblar. Las reglas de
probar, comprar, celebrar y ver lo que alcanza SHALL ser las mismas en todas.

#### Scenario: Abrir las gafas
- **WHEN** el niño toca la categoría de gafas
- **THEN** ve la casilla de ir sin gafas y las cuatro gafas con su precio

#### Scenario: Categoría no disponible
- **WHEN** el niño toca la categoría de capas
- **THEN** el botón tiembla y sigue viéndose la rejilla que estaba abierta
