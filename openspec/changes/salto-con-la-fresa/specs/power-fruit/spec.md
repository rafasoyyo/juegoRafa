# Spec Delta: power-fruit

## ADDED Requirements

### Requirement: La fresa hace correr y saltar más
Mientras dura el modo invencible, Rufo SHALL correr a 1,25 veces su velocidad normal y SHALL saltar 1,5 veces su altura normal. El cambio SHALL hacerse al pisar: un salto empezado con la fresa SHALL acabar con el mismo arco aunque el modo termine en el aire. Ningún nivel SHALL necesitar la fresa para llegar a la bandera ni a un bloque.

#### Scenario: Correr con la fresa
- **WHEN** Rufo come la fresa y el niño mantiene la flecha en suelo llano, lejos de un reto
- **THEN** recorre en el mismo tiempo 1,25 veces la distancia de siempre

#### Scenario: Saltar con la fresa
- **WHEN** Rufo invencible salta con el botón mantenido, lejos de un reto
- **THEN** sus pies suben 1,5 veces la altura de un salto normal

#### Scenario: Se acaba en el suelo
- **WHEN** el modo invencible termina con Rufo corriendo por el suelo
- **THEN** vuelve a correr y a saltar como siempre

#### Scenario: Se acaba en el aire
- **WHEN** el modo invencible termina en mitad de un salto
- **THEN** Rufo completa el salto sin frenazos y, al pisar, vuelve a correr y a saltar como siempre

### Requirement: La fresa no salta un reto
Cerca de un reto sin resolver y dentro de él, Rufo SHALL correr y saltar como siempre aunque dure el modo invencible, y SHALL seguir brillando y sin pincharse. Ningún salto con la fresa SHALL permitir pasar un reto sin resolverlo.

#### Scenario: Llegar brillando a una puerta cerrada
- **WHEN** Rufo invencible salta hacia una puerta cerrada desde el suelo o desde encima de un bloque del reto
- **THEN** no pasa por encima de ella

#### Scenario: Llegar brillando a un hueco
- **WHEN** Rufo invencible salta lo más tarde posible hacia el hueco de un reto sin resolver
- **THEN** no llega al otro lado

#### Scenario: Salto largo desde fuera del reto
- **WHEN** Rufo invencible salta hacia el reto justo antes de que su salto vuelva a ser el normal
- **THEN** cae antes de la puerta, del hueco o del agua

#### Scenario: Reto resuelto
- **WHEN** Rufo invencible está en un reto de puerta o de hueco ya resuelto
- **THEN** corre y salta con la fuerza de la fresa
