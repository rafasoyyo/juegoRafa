# Spec Delta

## ADDED Requirements

### Requirement: Troncos del barranco en los datos del recorrido
El archivo de un nivel SHALL poder declarar retos de tipo tronco (`trunk`) con el borde izquierdo del barranco. La validación SHALL comprobar que el cartel, los bloques y el barranco más ancho posible, con un margen, quedan sobre suelo llano y libre, entre la salida y la bandera, como el resto de retos.

#### Scenario: Tronco junto a un escalón
- **WHEN** un archivo de nivel pone un escalón entre el cartel y el borde de un barranco
- **THEN** las pruebas automáticas fallan e indican el nivel y el reto

#### Scenario: Barranco de 3 manos
- **WHEN** en una partida a un reto de tronco le toca el ancho menor
- **THEN** lo que sobra de su zona es suelo firme por el que se camina
