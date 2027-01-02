# character-wardrobe Specification (delta)

## ADDED Requirements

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

## MODIFIED Requirements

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
