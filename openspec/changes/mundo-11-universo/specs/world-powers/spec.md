# Spec Delta

## ADDED Requirements

### Requirement: El poder del universo, el anillo de gravedad
Con el anillo, los rivales que se acerquen a Rufo SHALL quedarse girando a su alrededor como lunas y SHALL NOT pincharlo. Al acabar SHALL volver a su camino, y SHALL NOT pinchar mientras vuelven ni mientras sigan tocando a Rufo. SHALL NOT cambiar el salto ni la carrera, así que SHALL NOT plegarse cerca de los retos, y SHALL NOT resolver ningún reto.

#### Scenario: Un carrito de carga
- **WHEN** Rufo lleva el anillo y corre hacia un carrito de carga
- **THEN** el carrito se pone a girar a su alrededor y el contador de galletas no baja

#### Scenario: Se acaba el poder
- **WHEN** el anillo se acaba con un rival girando
- **THEN** el rival vuelve a su camino sin pinchar a Rufo por el trayecto

#### Scenario: Ante un reto
- **WHEN** Rufo llega con el anillo a un reto sin resolver
- **THEN** el reto no cambia y hay que elegir la respuesta
