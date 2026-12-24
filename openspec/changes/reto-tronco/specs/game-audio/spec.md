# Spec Delta

## ADDED Requirements

### Requirement: Sonidos del tronco
Al encajar un tronco SHALL sonar un golpe de madera, corto y más agudo que el de piedra. Cada palmo que mide la mano de ocre SHALL sonar con un toque suave, más agudo que el del palmo anterior. Los dos SHALL respetar el silencio.

#### Scenario: Medir el barranco
- **WHEN** la mano de ocre mide un barranco de 4 manos
- **THEN** suenan 4 toques, cada uno más agudo que el anterior

#### Scenario: Sonido silenciado
- **WHEN** el sonido está silenciado y un tronco encaja
- **THEN** no suena nada y la animación se ve igual
