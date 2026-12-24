# Spec Delta

## ADDED Requirements

### Requirement: Cada mundo carga lo suyo
Al arrancar SHALL cargarse solo lo común y el mundo que se muestra. Los dibujos de otro mundo SHALL cargarse al abrirlo y liberarse al salir de él. Añadir un mundo SHALL NOT alargar el arranque de forma apreciable.

#### Scenario: Cambiar de mundo
- **WHEN** el niño pasa de un mundo a otro con la CPU frenada 4 veces
- **THEN** el mapa nuevo aparece en menos de 1,5 s, con una animación mientras tanto

#### Scenario: Ir y volver
- **WHEN** se cambia diez veces entre dos mundos
- **THEN** el número de texturas en memoria es el mismo que tras la primera vuelta
