# Spec Delta

## ADDED Requirements

### Requirement: Mundos en construcción en las previews
En una preview, un mundo en construcción SHALL poder abrirse según sus reglas. En el juego publicado SHALL seguir sin poder abrirse.

#### Scenario: Probar en la tablet
- **WHEN** un adulto abre la preview de `mundo6` en una tablet con el mundo 6 a medias
- **THEN** el botón de Roma abre su mapa

#### Scenario: Producción
- **WHEN** se publica una versión con un mundo en construcción
- **THEN** su botón tiembla y no se abre

## MODIFIED Requirements

### Requirement: Cada rama de integración publica su propia preview
Cada push o merge en `dev` y en las ramas `mundo1` a `mundo12` SHALL lanzar el workflow de preview, que SHALL ejecutar las pruebas, compilar y publicar en un canal de Firebase Hosting del proyecto `juegorafa-edu` cuyo `channelId` MUST ser igual al nombre de la rama. Los despliegues de una rama MUST NOT cancelar los de otra, y el despliegue a producción (canal `live`) MUST seguir siendo solo manual desde `main`.

#### Scenario: Merge en una rama de mundo
- **WHEN** se mergea una PR en la rama `mundo9`
- **THEN** se publica una preview en el canal `mundo9` de Firebase Hosting y su URL aparece en el resumen del job

#### Scenario: Merge en dev
- **WHEN** se mergea una PR en la rama `dev`
- **THEN** se publica la preview en el canal `dev`, como hasta ahora

#### Scenario: Ramas a la vez
- **WHEN** llegan pushes casi simultáneos a `dev` y a `mundo2`
- **THEN** se publican las dos previews, cada una en su canal, sin que una cancele a la otra

#### Scenario: Rama de trabajo o main
- **WHEN** se hace push a una rama de trabajo como `mundo3-reto-geiser` o a `main`
- **THEN** no se publica ninguna preview ni se despliega a producción
