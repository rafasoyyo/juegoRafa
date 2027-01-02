# Spec Delta

## ADDED Requirements

### Requirement: Acceso al álbum y a la madriguera
El mapa SHALL tener, junto al botón de mi personaje y fijos a la pantalla, un botón del álbum y otro de la madriguera, con dibujo y sin palabras, de 96 px o más. Salir de cualquiera de los dos SHALL volver al mapa del mismo mundo.

#### Scenario: Abrir el álbum
- **WHEN** el niño toca el botón del libro
- **THEN** se abre el álbum por la página del mundo que estaba viendo

#### Scenario: Tableta 4:3
- **WHEN** el mapa se abre en una tableta de 1024×768
- **THEN** los tres botones se ven enteros y sin tocarse
