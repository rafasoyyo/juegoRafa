# Spec Delta: spike-zones

## MODIFIED Requirements

### Requirement: El rebote saca a Rufo de la zona
El pinchazo de los pinchos SHALL lanzar a Rufo desde el fondo del foso hacia arriba y hacia el lado por el que entró en la zona, y SHALL hacerle aterrizar en el suelo firme junto a ese borde, fuera del foso. Hasta que aterrice, el niño SHALL NOT poder dirigir a Rufo ni hacerle saltar, pulse lo que pulse, y SHALL recuperar el control en cuanto pise suelo firme. Con el salto normal, el rebote SHALL durar menos de 0,6 s.

#### Scenario: Entrar andando
- **WHEN** Rufo entra andando hacia la derecha en un foso de 2 baldosas
- **THEN** rebota hacia la izquierda y aterriza en el suelo a la izquierda del foso, sin tocar los pinchos

#### Scenario: Caer en medio
- **WHEN** Rufo cae de un salto hacia la izquierda en el centro de un foso
- **THEN** rebota hacia la derecha, por donde venía, y aterriza fuera del foso

#### Scenario: Salir del foso
- **WHEN** Rufo rebota desde el fondo de cualquier foso
- **THEN** pasa por encima del borde sin chocar con la pared del foso

#### Scenario: Niño que no se mueve
- **WHEN** tras un pinchazo de los pinchos el niño no toca ningún control durante 5 s
- **THEN** Rufo sigue en el suelo fuera del foso y no pierde más galletas

#### Scenario: Flecha pulsada durante el rebote
- **WHEN** Rufo cae en un foso y el niño no suelta la flecha que lleva hacia él
- **THEN** Rufo completa el rebote y aterriza fuera del foso antes de volver a obedecer a la flecha

#### Scenario: Niño que pulsa salto sin parar
- **WHEN** Rufo cae en un foso de 2 baldosas y el niño mantiene la flecha y pulsa el salto una y otra vez
- **THEN** Rufo no se queda rebotando dentro del foso y acaba cruzándolo
