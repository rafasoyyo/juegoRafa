# Design

## Context

Rumbo en `docs/MUNDO-4.md` y reglas de trabajo en `docs/MUNDOS-EN-PARALELO.md`. El mundo se monta con piezas comunes ya hechas; aquí solo se decide qué pieza usa cada cosa y qué es propio.

## Goals / Non-Goals

**Goals:** un mundo completo que se pueda programar por partes, sin esperar a otros mundos y sin tocar sus archivos.

**Non-Goals:** ampliar el motor. Si una pieza común no llega, se amplía en su propio cambio.

## Decisions

### Cada reto es una pieza común con otra cara

| Reto | Nombre | Tipo | Pieza | Modo |
|---|---|---|---|---|
| B | La puerta de las manos | `hand-door` | `pared` | elegir uno |
| C | El mamut | `mammoth` | `transporte` | elegir uno |
| D | Las placas de hielo | `ice-floes` | `piedras` | piedras |

La lógica va en `src/learning/challenges/<tipo>.ts`, pura y con semilla. La vista solo dibuja la muestra, las opciones y las dos pistas; la pieza pone el cuerpo, el hueco, el viaje y la escalera de fallos. *Alternativa descartada:* una vista entera por reto, como en los mundos 2 y 3, que repite la física en cada uno.

### La puerta de las manos lleva su propia cuenta de huecos

`docs/MUNDO-4.md` pide que cada hueco cuente sus fallos por separado, y el modo `orden` de las piezas cuenta uno solo por respuesta completa y borra lo golpeado. Por eso `hand-door` amplía `PieceView` en la carpeta del mundo: el primer hueco lo lleva la vista del reto y el último, la pieza de siempre. Las medidas y la regla de no saltarse salen de `paredShape`. *Alternativas descartadas:* el modo `orden`, que no responde hasta el segundo golpe y contradice el documento, y un modo nuevo en la pieza común, que tocaría a los demás mundos y de momento solo usa este.

Los tamaños son niveles enteros. Los bloques equivocados se eligen con la misma regla con la que se mira la fila (entre la vecina menor y la mayor), así que nunca hay dos soluciones. Los dos huecos de los mayores nunca van seguidos: si lo fueran, valdrían dos manos en el primero.

### El mamut levanta el cesto

El mamut espera mirando a Rufo y sostiene su cesto con la trompa entre el último bloque y el agua, a la altura de los bloques: así la marca se compara en horizontal y se ve también en una tablet 4:3. Después de comer se da la vuelta y se agacha. Es el dibujo del boceto aprobado, en dos SVG (cuerpo y trompa) para que la trompa gire. Con los mayores, alargar la marca engañaría, porque los cestos no tienen la misma forma: la segunda pista cuenta los puñados.

### Las placas se comparan a tamaño real

La huella de la piedra mide lo mismo que la que sale sobre las placas en la segunda pista: cabe en las buenas y se sale de las pequeñas. Con dos huellas salen una detrás de otra, porque juntas no se distinguen. Un salto cómodo cruza unas 2,4 baldosas, así que una placa demasiado grande (3,1) no se puede saltar: encima hay una buena, en la fila de arriba de la pieza `piedras`, sobre una columna de hielo. Al pisar una buena solo se ve la huella en ella, sin dar pistas de las vecinas.

### La novedad es un dato del nivel

`penumbra` se da de alta en el registro de novedades: su lectura y validación en la parte pura, y su comportamiento en la del juego. La sombra es una sola imagen con el hueco de luz, dibujada una vez y movida con Rufo; se mide en el nivel en penumbra más cargado.

La sombra va justo encima del paisaje, del suelo, de los escalones y de las plataformas, y por debajo de todo lo demás: retos, fosos, enemigos y galletas se ven siempre sin luz propia. Los bloques se suben por encima, y escalones, plataformas y fosos llevan un borde claro. Las antorchas suman luz sobre la sombra, así que los niveles en penumbra necesitan un paisaje oscuro: sobre uno claro, como `nieve`, el tramo se ve quemado. Las antorchas y las pinturas se colocan en el JSON y fallan la validación si se cruzan con un reto, un foso, un escalón, una plataforma o un bloque.

### Enemigos con movimientos del catálogo

- `woolly-rhino`: movimiento «patrulla». Cría de rinoceronte lanudo que pasea; se salta. Va al paso del erizo y ocupa su lugar.
- `raven`: movimiento «fila en ondas», con uno solo. Sube y baja como la abeja y ocupa su lugar desde el nivel 2, porque el 1 es una cueva.
- `icicle`: movimiento «cae». Cuelga siempre en el mismo sitio; tiembla, cae en vertical, se rompe y vuelve a crecer.
- `cave-bat`: movimiento «fila en ondas». Vuelan en fila de dos o tres; se pasa por debajo cuando suben.
- `sabertooth`: movimiento «patrulla con parada». Camina y cada pocos pasos se para a olfatear. Caja de 72×48 px, dibujo de 149×86 px y 40 px/s, para que se salte con el margen común (`jump-margin.ts`) parado, de frente o alejándose.

El carámbano trae su propio abedul, con la rama de la que cuelga, para no depender del paisaje. La punta queda a 320 px, por encima del salto de Rufo, así que solo pincha al caer. Dentro de una cueva (un paisaje sin nubes) no hay abedul: `penumbra` lo cambia por una roca que baja del techo, en el mismo sitio.

### Cuentas y lectura solo donde miden o comparan

La prehistoria admite `quizSkills: { sums: 'add', reading: 'words', max: { medium: 5, big: 10 } }`. Se suma y se resta lo que ya se mide (manos, tramos y pasos) y se leen las palabras que ya se comparan (largo, corto, los animales y lo que dura). Es la tercera pregunta de seis pruebas. *Alternativa descartada:* pruebas nuevas de cuentas, que quitarían niveles a comparar y medir.

### Las pruebas comparan a la misma escala

Los animales, la entrada de la cueva, los bastones, las hachas y las personas llevan su medida en píxeles en la propia pregunta, y se dibujan igual de grandes arriba y en las respuestas. Así lo que se ve es lo que se compara, y las pruebas de Vitest comprueban que solo una respuesta vale. Donde la pregunta no se ve en el dibujo (el más largo, el más grande, el más alto, el que está fuera de sitio) hay una consigna dibujada, y la de «el más largo» es también el dibujo de la palabra LARGO. No llevan vista propia: usan las piezas de `QuizScene`, con la pista de apagar una respuesta, y `reveal` en las de cuentas y lectura.

En las de cantidad (niveles 7 a 11) se compara igual, y lo que se ve es verdad: los cestos de los mayores traen debajo los cuencos que llenan, la balsa baja según el peso de la carga, no según su tamaño, y los caminos van por una cuadrícula para que todos los pasos midan lo mismo. En las de ordenar, la fila de arriba enseña el orden con la balsa cada vez más hundida o la barra de tiempo cada vez más larga. «Lo que dura más» solo compara cosas de duración muy distinta: la galleta y el salto nunca salen juntos, ni la hoguera y la noche.

### Los 12 niveles

Los paisajes usan las capas que ya había (sol, luna, copos, picos) más dibujos propios plantados entre las colinas (`plants`), sin tocar el motor. La aurora del desfiladero es uno de ellos. La pintora del nivel 1 es un dato de `penumbra` (`"pintora": 9.8`): tiene la brasa, y la luz, hasta que Rufo llega; entonces el cuerno vuela a su mano.

En el nivel que presenta el tronco (el que lleva la demostración), los largos de 5 a 6 años se separan al menos dos manos del justo; en los demás se parecen más. Las dos cuevas y el abrigo son los niveles en penumbra: 1, 6 y 9.

Todos los paisajes llevan grietas de hielo (`pit: 'ice'`) y lajas de piedra (`platform: 'slab'`), y los niveles y el castillo, su melodía (`music`): una marcha de tambor más lenta que la común, que descansa en La en vez de en Do. Son opciones del cambio común `musica-y-suelo-por-mundo`. La placa que se hunde cruje a la vez que suena el aviso de fallo.

### Nombres reservados

Ambientes: `cueva-pinturas`, `tundra`, `abedules`, `rio-helado`, `pradera-mamuts`, `abrigo-roca`, `ventisca`, `glaciar`, `cueva-hielo`, `cantera-silex`, `desfiladero`, `campamento-clan`. Pruebas: `cave-fit`, `longest-stick`, `whose-print`, `hand-spans`, `tool-row`, `who-is-taller`, `holds-more`, `sinking-raft`, `rolled-rope`, `lasts-longer`, `shortest-path` y `clan-review`. Meta: `prehistoria-hearth-stones`. Final: `prehistoria-hearth`. Texturas, SVG y efectos llevan el prefijo `prehistoria-`. Nadie más usa estos nombres.

### El mapa se pinta con la paleta de los paisajes

El cielo del mapa mezcla los colores de los 12 paisajes, que son los mismos que llevan los niveles y en el mismo orden (lo comprueba una prueba). El hogar son 12 piedras en un círculo visto desde arriba, y su leña arde en el mapa solo con las 12 encendidas. En los dos finales, lo que presenta el mundo siguiente son pasos `next`, que se saltan solos si ese mundo no se puede abrir.

### El mundo anterior no hace falta para programar

Mientras `isla` no esté en la rama, el mundo se abre en desarrollo sin candado (`mapa-de-doce-mundos`). La puerta real se escribe desde el principio y se prueba con un progreso inventado.

## Risks / Trade-offs

- [Cuevas a oscuras] → La sombra es una sola imagen con el hueco de luz, dibujada una vez y movida con Rufo; se mide en el nivel en penumbra más cargado.
- [El reto A no se entiende] → Prueba con niños antes de cerrar valores: ¿Un niño de 4 años entiende que el tronco del bloque es el que cae?
- [Se programa a la vez que otros mundos] → Solo se tocan las carpetas de altas propias; lo que falte en una pieza común se pide en un cambio contra `dev`.
