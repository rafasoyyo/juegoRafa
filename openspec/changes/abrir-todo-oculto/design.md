# Design

## Context

`isUnlocked`, `castleStatus` (`state.ts`) y `worldAccess` (`worlds/access.ts`) deciden qué se abre, a partir de `GameState`. El estado en uso es `session`, que se rellena campo a campo al elegir perfil y se guarda con `encodeProgress`, que enumera lo que escribe. En la pantalla de inicio, cualquier toque empieza el juego.

## Goals / Non-Goals

**Goals:** abrir todo en cualquier dispositivo, sin dejar rastro al recargar y sin que un niño lo active sin querer.

**Non-Goals:** una contraseña. Quien vea el gesto lo puede repetir; no da acceso a nada delicado.

## Decisions

- **Una marca `openAll` en `GameState`**, que no se escribe al guardar ni se toca al cambiar de perfil. Las tres funciones la consultan y quien las llama no cambia. Alternativa descartada: marcar niveles como hechos, porque alteraría el progreso del niño.
- **Los toques en el número no empiezan el juego.** Si lo hicieran, el primero cambiaría de pantalla (le pasó a Rafael el 2-1-2027). Alternativa descartada: esperar un momento por si llega otro toque, porque quien toca despacio se saldría a mitad. La zona mide 300×130 px lógicos (unos 160×70 en un móvil) y admite 1,5 s entre toques.
- **Estado de nivel nuevo, `open`**: abierto sin que le toque. Se ve blanco con su número, sin halo. Así el nivel actual sigue siendo el único coral. También lo usa un nivel que queda abierto por haber jugado salteado.
- **Aviso propio, `AdultQuestion`**, con la etiqueta «Para el adulto» del bocadillo de Lalo. No se usa `LaloBubble`, que es para la prueba de la bandera (objetivo, pregunta y «ver otra vez»). Tocar fuera equivale a «no».
- **Con todo abierto, el final de un mundo no anima ningún candado**, porque no hay ninguno cerrado.

## Risks / Trade-offs

- Jugar una fase adelantada la deja hecha en el perfil y, tras recargar, la siguiente sigue abierta. Para probar sin tocar el progreso de un niño conviene usar un perfil aparte.
- Desde el mapa no se vuelve a la pantalla de inicio: para cerrar todo una vez dentro, se recarga.
