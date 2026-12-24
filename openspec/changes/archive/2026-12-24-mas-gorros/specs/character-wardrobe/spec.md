# character-wardrobe (delta)

## MODIFIED Requirements

### Requirement: Rejilla de gorros
La rejilla SHALL mostrar 12 casillas: «sin gorro», gorra azul, gorro de lana, gorro de fiesta, casco de
explorador, corona, corona de flores, sombrero de paja, gorra de capitán, cáscara de huevo, gorro de
cocinero y sombrero de mago. El gorro puesto SHALL llevar borde verde y una marca de verificación. Si
no caben todas en el ancho de la pantalla, SHALL repartirse en páginas con flechas grandes, y la tienda
SHALL abrirse en la página del gorro puesto.

#### Scenario: Gorro puesto
- **WHEN** el zorro lleva la gorra azul
- **THEN** la casilla de la gorra azul tiene borde verde y la marca de verificación

#### Scenario: Móvil horizontal
- **WHEN** la tienda se abre en un móvil de 844×390
- **THEN** se ven las 12 casillas a la vez, sin flechas

#### Scenario: Tableta con páginas
- **WHEN** la tienda se abre en una tableta de 1024×768 y el niño toca la flecha de la derecha
- **THEN** se ven las otras 6 casillas y aparece la flecha para volver
