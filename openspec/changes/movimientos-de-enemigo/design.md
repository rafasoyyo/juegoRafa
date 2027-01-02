# Design

## Context

Los movimientos actuales ya son funciones puras del tiempo (`frogState`, `volcanoState`, `trexState`), así que generalizarlos es sobre todo ponerles parámetros.

## Goals / Non-Goals

**Goals:** que un enemigo nuevo no necesite código de movimiento.

**Non-Goals:** cambiar la cantidad de enemigos por nivel o la regla del pinchazo.

## Decisions

### Función pura del tiempo

Cada movimiento da la posición, la postura, su avance (0 a 1; en el aviso, lo que falta para el peligro) y si es peligroso. La vista (`motion-view.ts`) lleva las cajas de choque, la sombra y el sonido del aviso, y el mundo solo dibuja. El estado se escribe siempre en el mismo objeto.

Un enemigo del catálogo es `motionEnemy('oca', patrulla({…}))` en `data.ts` y `motionView(…)` en `views.ts`.

### El aviso es obligatorio

Los movimientos que caen, asoman o bajan en picado llevan un aviso de 600 ms como mínimo, y no hacen daño mientras avisan. Si se pide menos, se queda en 600. También avisa el que rueda, que antes se balancea.

### El alcance sale del movimiento

`reach` se calcula de los valores, así que la colocación en zonas seguras vale para todos sin escribir nada.

### Siempre se puede pasar

Una prueba lanza a Rufo contra cada movimiento desde muchos momentos y saltos distintos, y exige que en cada ciclo haya al menos 400 ms en los que salir sirve para cruzar. En el que gira con dos brazos, uno es el reflejo del otro: los dos están arriba a la vez.

### Ejemplo

`motions/example/` tiene un enemigo por movimiento. En desarrollo, `__enemigos()` en la consola los pone en un nivel llano. No entra en el juego publicado.

## Risks / Trade-offs

- [Enemigos demasiado parecidos] → Los valores y el dibujo cambian el carácter; si un mundo necesita otro movimiento, lo añade al catálogo en una PR contra `dev`.
