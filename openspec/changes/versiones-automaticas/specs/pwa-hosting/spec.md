# Spec Delta

## ADDED Requirements

### Requirement: Cada preview lleva su propio número
El workflow de preview SHALL compilar con la versión `<versión de package.json>-<rama>.<contador>`, distinta en cada ejecución. MUST NOT crear commits ni etiquetas.

#### Scenario: Merge en un mundo
- **WHEN** se mergea una PR en `mundo4` con la versión 1.0.0 en `package.json` y es la ejecución 57 del workflow
- **THEN** la preview se publica como `1.0.0-mundo4.57` y el número aparece en el resumen del job

### Requirement: La versión de producción se numera al publicar
El despliegue a producción SHALL lanzarse a mano desde `main` eligiendo en un desplegable `mayor`, `minor` o `patch`, que explica con un ejemplo cómo queda el número. El workflow SHALL subir esa parte de la última versión, poner a cero las siguientes y escribir el número en `package.json`, `package-lock.json` y `CHANGELOG.md` antes de compilar. El resumen del job SHALL mostrar el número anterior y el nuevo.

#### Scenario: Los tres valores
- **WHEN** la última versión es la 1.4.2
- **THEN** `mayor` publica la 2.0.0, `minor` la 1.5.0 y `patch` la 1.4.3

#### Scenario: Sin novedades apuntadas
- **WHEN** se lanza el despliegue con el apartado «Próxima versión» vacío
- **THEN** el workflow se detiene sin publicar y dice qué falta

#### Scenario: main sin poner al día
- **WHEN** se lanza el despliegue y `main` no trae aún el número de la última versión
- **THEN** el workflow se detiene sin publicar y pide fusionar `dev` en `main`

### Requirement: Cada versión publicada queda registrada
Solo después de publicar, el workflow SHALL crear la etiqueta `v<número>`, la versión de GitHub con las novedades del CHANGELOG y un commit en `dev` con `package.json`, `package-lock.json` y `CHANGELOG.md` al día.

#### Scenario: Publicar una versión
- **WHEN** se lanza el despliegue con `minor` y la última versión es la 1.0.0
- **THEN** se publica la 1.1.0, existen la etiqueta y la versión de GitHub `v1.1.0`, y `package.json` dice 1.1.0 en `dev`

#### Scenario: Falla la publicación
- **WHEN** fallan las pruebas, la compilación o Firebase
- **THEN** no se crea ninguna etiqueta y el siguiente intento usa el mismo número

#### Scenario: Novedades apuntadas mientras tanto
- **WHEN** `dev` tiene en «Próxima versión» algo que no iba en la versión publicada
- **THEN** sigue en «Próxima versión» después del commit automático

## MODIFIED Requirements

### Requirement: La versión se ve en la pantalla de inicio
La pantalla de inicio SHALL mostrar en una esquina, en pequeño, el número de versión de `package.json`: solo cifras y puntos en el juego publicado, y además la rama y el contador en una preview. Es para el adulto: SHALL NOT ser un botón, tapar ningún dibujo ni hacer falta para jugar.

#### Scenario: Saber qué versión tiene una tablet
- **WHEN** un adulto abre el juego publicado con la versión 1.0.0
- **THEN** en una esquina de la pantalla de inicio se lee «1.0.0»

#### Scenario: Saber qué preview se está probando
- **WHEN** un adulto abre la preview `1.0.0-mundo4.57`
- **THEN** en esa esquina se lee «1.0.0-mundo4.57»

#### Scenario: El niño toca el número
- **WHEN** el niño toca el número de versión
- **THEN** el juego empieza, como al tocar cualquier otro punto de la pantalla
