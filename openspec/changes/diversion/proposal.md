# Proposal

## Why

Rafael quiere que el juego sea más divertido y atractivo para los niños. Hoy, terminado un nivel, hay pocos motivos para volver a él, el mundo no responde cuando el niño lo toca, las galletas solo sirven para vestir a Rufo y el único poder es la fresa.

## What Changes

- **Álbum de amigos escondidos**: en cada nivel se esconde un animalito entre tres matas. Al encontrarlo entra en el álbum; los que faltan se ven en silueta.
- **Un mundo que responde al tocarlo**: Rufo se ríe con las cosquillas, las plantas, las nubes y los adornos se mueven y sueltan algo suyo (las palmeras del Nilo, dátiles), y Lalo baila cuando el niño acierta.
- **La madriguera de Rufo**: una casa que se decora con galletas, donde viven los amigos encontrados y se cuelgan las medallas.
- **Un poder distinto en cada mundo**, además de la fresa: la cometa (planear), la pompa (otro salto en el aire), las patas de dinosaurio (pisotón que abre bloques), la antorcha (los rivales van despacio) y el escarabajo volador.

Para los cinco mundos programados. Los mundos 6 a 12 añaden lo suyo como datos de su definición.

Habilidad educativa: ninguna nueva. Explorar y repetir niveles da más práctica de los retos y las pruebas que ya hay.

**Fuera de alcance:**

- Rachas diarias, premios al azar, clasificaciones, cuentas atrás y avisos para volver: no encajan con niños tan pequeños ni con las normas del proyecto.
- La mejora de la fresa (correr y saltar más), que va en su propio cambio.
- Los amigos y el poder de los mundos 6 a 12, que van en el cambio de cada mundo.

## Capabilities

### New Capabilities

- `hidden-friends`: amigos escondidos en los niveles y su álbum.
- `touch-reactions`: respuesta de Rufo, Lalo y el paisaje a los toques.
- `fox-den`: la madriguera que se decora.
- `world-powers`: el poder propio de cada mundo.

### Modified Capabilities

- `child-profile`: se guardan los amigos y la madriguera.
- `world-map`: accesos al álbum y a la madriguera.

## Impact

**Compartido** (spec `world-isolation`): es motor común. Toca `LevelScene`, `MapScene`, `QuizScene`, `WardrobeScene`, `state.ts`, el guardado del perfil, `worlds/types.ts` y `ui/widgets.ts`. Cada mundo dice en su definición quiénes son sus amigos, de qué color son sus matas y cuál es su poder; ninguna escena pregunta en qué mundo está.

**Rendimiento** (spec `performance`): afecta. Las matas y los adornos son imágenes; los toques se miran solo al tocar, no en cada fotograma; los efectos usan reservas de objetos; y los dibujos de amigos, muebles y poderes se cargan con la escena que los usa y se sueltan al salir.

**Datos del niño**: solo se añaden al perfil local los amigos encontrados y los muebles. Nada sale del dispositivo.
