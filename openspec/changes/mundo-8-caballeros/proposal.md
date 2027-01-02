# Proposal

## Why

Va a haber un gran torneo, pero los invitados no han llegado. Rufo recorre el reino a caballo y reúne los 12 estandartes de la mesa redonda, que está partida en 12 trozos iguales. Aquí el niño aprende las partes iguales: mitades, tercios y cuartos, y cuánto es el doble y la mitad. El mundo 8 sigue a los árabes en la ruta que aprobó Rafael (`docs/PLAN-MUNDOS.md`). Su rumbo está en `docs/MUNDO-8.md`; esta propuesta lo convierte en requisitos para que uno o varios agentes lo programen a la vez que los demás mundos.

## What Changes

- **Retos**: A, «El escudo partido», B, «El puente levadizo», C, «La tarta del banquete», D, «El tablero gigante», cada uno con tres franjas de edad y su escalera de fallos.
- **Novedad de juego**: tramos a caballo, con anillas de torneo que Rufo ensarta al pasar.
- **Amigos y poder**: 12 animales escondidos propios y un poder que no tiene ningún otro mundo, el escudo que rebota.
- **Rivales propios**: carnero, libélula, muñeco giratorio, bala de paja, cometa dragón, armadura andante, sobre movimientos comunes. No salen el erizo ni la abeja.
- **Dificultad que sube**: rivales, fosos y grado de cada reto crecen del nivel 1 al 12.
- **Pruebas de la bandera**: once tipos nuevos y un repaso. En seis, la tercera pregunta lleva una cuenta o algo que leer a partir de 5 años.
- **Contenido**: 12 niveles, 12 paisajes, el mapa con la meta de 12 piezas (mesa redonda de 12 sitios), el final y el castillo «El castillo de la mesa redonda».
- **Apertura** al acabar el nivel 12 de los árabes, sin atajo por edad.

Habilidad educativa: ver «La idea» en `docs/MUNDO-8.md`.

**Fuera de alcance:** la voz grabada, los demás mundos y las piezas comunes, que tienen sus propios cambios.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `course-challenges`: los retos del mundo, por edad y con sus pistas.
- `level-courses`: la escalera de dificultad, los 12 tramos y sus paisajes.
- `platformer-level`: tramos a caballo.
- `level-enemies`: seis enemigos propios y ninguno de otro mundo.
- `flag-quiz`: once pruebas y el repaso.
- `world-map`: mapa, meta, final y apertura.
- `world-castle`: el castillo y su medalla.
- `visual-style`: la paleta.
- `game-audio`: música y efectos.
- `hidden-friends`: los 12 amigos.
- `world-powers`: el escudo que rebota.

## Impact

**Propio del mundo** (nadie más lo toca): `src/game/worlds/caballeros/`, `content/levels/caballeros/`, y los archivos nuevos con su prefijo en `src/learning/`, `src/game/challenges/`, `src/game/enemies/` y `public/assets/svg/`.

**Compartido** (spec `world-isolation`): solo sus carpetas de altas (`src/game/mechanics/mundo-8/` y `src/learning/quiz/worlds/mundo-8/`, que `altas-por-mundo` deja creadas y vacías), una línea en `worlds/registry.ts` y su apartado de `LICENSES.md`. La escena del nivel cambia en dos puntos comunes y pequeños: una novedad puede levantar el dibujo de Rufo sin mover su cuerpo (`FeatureHost.lift`) y el poder `bounce` responde al tocar a un rival. Ninguna otra escena cambia. Al girar las piezas de los rivales apareció un fallo del motor que recortaba las imágenes inclinadas en todos los mundos; se arregla en `src/game/ui/texture-pick.ts` (ver `visual-style`).

**Rendimiento** (spec `performance`): afecta. Escenario y retos se hornean; se miden el nivel más largo y uno con tramos a caballo.

**Espera** al cambio común que permite cuentas y lectura en la bandera, solo para esas terceras preguntas.

**Depende de** estos cambios comunes, ya fusionados en `dev`: `altas-por-mundo`, `mapa-de-doce-mundos`, `novedades-de-nivel`, `piezas-de-reto`, `movimientos-de-enemigo` y `carga-por-mundo`. No depende del código de ningún otro mundo.

El grado de los retos y el tope de rivales con 3-4 años dependen de `escalera-de-dificultad`, que tiene que estar en `dev` antes de cerrar los niveles.
