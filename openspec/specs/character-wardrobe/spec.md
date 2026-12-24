# character-wardrobe Specification

## Purpose
Dejar que el niño personalice su zorro con gorros que consigue con las galletas del juego, para que
sienta suyo el personaje y tenga un motivo para seguir jugando.

## Requirements

### Requirement: Escaparate del zorro
La pantalla de mi personaje SHALL mostrar a la izquierda el zorro grande sobre el paisaje del juego,
con el gorro puesto o el que se está probando. En lo alto del escaparate SHALL estar el botón de
volver y el contador de galletas.

#### Scenario: Abrir mi personaje
- **WHEN** el niño abre mi personaje desde el mapa
- **THEN** ve su zorro grande con el gorro actual y sus galletas

#### Scenario: Tableta 4:3
- **WHEN** la pantalla se abre en una tableta de 1024×768
- **THEN** los botones, las categorías y la rejilla se ven enteros y sin tocarse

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

### Requirement: Comprar gorros con galletas
Mientras se prueba un gorro no conseguido, a los pies del zorro SHALL verse un botón grande con la
galleta y su precio. Con galletas suficientes el botón SHALL ser amarillo y latir, y tocarlo SHALL
restar el precio, desbloquear el gorro y ponérselo al zorro. Sin galletas suficientes SHALL verse gris,
y tocarlo SHALL NOT cambiar nada y SHALL hacerlo temblar.

#### Scenario: Compra con galletas suficientes
- **WHEN** el niño tiene 12 galletas, prueba un gorro que cuesta 10 y toca el botón de comprar
- **THEN** le quedan 2 galletas, el gorro queda desbloqueado y el zorro lo lleva puesto

#### Scenario: Galletas insuficientes
- **WHEN** el niño tiene 3 galletas, prueba un gorro que cuesta 10 y toca el botón de comprar
- **THEN** el botón tiembla y las galletas siguen siendo 3

### Requirement: Probar antes de comprar
Tocar un gorro no conseguido, alcancen o no las galletas, SHALL ponérselo al zorro del escaparate sin
gastar nada y SHALL marcar su casilla con borde amarillo. La prueba SHALL NOT guardarse: al salir o al
tocar un gorro conseguido, el zorro SHALL llevar un gorro que ya tiene.

#### Scenario: Probar sin comprar
- **WHEN** el niño lleva la gorra azul, toca la corona y vuelve al mapa sin comprarla
- **THEN** tiene las mismas galletas y el zorro del mapa lleva la gorra azul

### Requirement: Ver lo que se puede comprar
Los gorros no conseguidos SHALL mostrar su precio en una píldora (icono de la galleta y número) que se
llena de amarillo según la parte que ya cubren las galletas. Los que se pueden comprar SHALL verse a
todo color y con la píldora llena; los demás, atenuados. SHALL distinguirse sin leer el número.

#### Scenario: Uno alcanza y otro no
- **WHEN** el niño tiene 17 galletas
- **THEN** el gorro de 15 se ve a todo color con la píldora llena y el de 20, atenuado con la píldora casi llena

### Requirement: Celebrar la compra
Al comprar, las galletas SHALL volar del contador al gorro y el zorro SHALL celebrarlo. La compra SHALL
guardarse antes de la animación, y los toques durante ella SHALL NOT hacer nada.

#### Scenario: Girar la pantalla a mitad
- **WHEN** el niño compra un gorro y la pantalla cambia de tamaño durante la celebración
- **THEN** el gorro sigue comprado y puesto, y se descuenta una sola vez

### Requirement: Cambiar de gorro
Tocar un gorro ya conseguido o «sin gorro» SHALL ponérselo al zorro al instante sin coste. Al empezar,
la gorra azul y «sin gorro» SHALL estar conseguidos y la gorra azul puesta.

#### Scenario: Quitarse el gorro
- **WHEN** el niño toca «sin gorro»
- **THEN** el zorro del escaparate aparece sin gorro

### Requirement: El gorro se ve en todo el juego
El gorro elegido SHALL verse en el zorro del nivel, del mapa y de la pantalla de nivel completado. El
botón de listo (coral, con marca de verificación) SHALL volver al mapa.

#### Scenario: Volver y jugar
- **WHEN** el niño elige el gorro de fiesta, toca listo y abre un nivel
- **THEN** el zorro del mapa y el del nivel llevan el gorro de fiesta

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
