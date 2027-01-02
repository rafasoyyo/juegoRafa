# Design

## Context

El icono de cada mundo es la opción `selector` de su `WorldDef`. Lo usan el selector del mapa (78 px de dibujo) y las pestañas del álbum (70 px).

## Decisions

- **Un objeto propio de cada mundo, no lo que se enseña en él.** El arcoíris y el río dan nombre a sus mundos; el dinosaurio y el volcán se ven en todo el mundo 3.
- **Silueta sencilla y reconocible a 70 px**, sin letras ni cifras.
- **El dinosaurio sigue la dirección de arte de `docs/MUNDO-3.md`**: tres tonos, ojo ámbar con pupila vertical y sin sonrisa.
- **Se cargan en `BootScene`**, como el de la hoguera, porque se ven desde cualquier mundo.

## Risks / Trade-offs

- Un niño que ya juega tiene que reconocer el botón nuevo → conservan su sitio, su color y su medalla.
