# platformer-level Delta

## ADDED Requirements

### Requirement: Cuerpo de tamaño fijo
La caja con la que choca el zorro SHALL medir siempre lo mismo. Estirarse al saltar, aplastarse al
aterrizar o respirar SHALL cambiar solo el dibujo. El zorro SHALL NOT atravesar una pared cerrada.

#### Scenario: Aterrizar pegado a una pared
- **WHEN** el zorro aterriza aplastándose pegado a una pared mientras el niño mantiene la flecha hacia ella
- **THEN** la pared lo sigue frenando y no se mete en ella
