# Spec Delta

## MODIFIED Requirements

### Requirement: Audio propio y sin archivos de terceros
Toda la música y los efectos SHALL generarse en el propio juego a partir de melodías y sonidos
compuestos para este proyecto, sin archivos de audio ni música de terceros. La única excepción SHALL ser la
voz de Lalo, que son audios hechos para este proyecto con un generador de voz y anotados en
`public/assets/LICENSES.md`. Si el navegador no puede
reproducir audio, el juego SHALL funcionar igual, en silencio y sin errores.

#### Scenario: Navegador sin audio
- **WHEN** se abre el juego en un navegador sin Web Audio
- **THEN** se puede jugar con normalidad, sin sonido y sin mensajes de error

#### Scenario: Sin conexión
- **WHEN** se abre la PWA instalada sin conexión
- **THEN** la música y los efectos suenan igual que con conexión
