# Design

## Context

El bocadillo (`GUIDE_TEXT`) habla al adulto («Contad…», «Enséñale…»), y su texto es uno por tipo de prueba, aunque un mismo tipo pueda pedir lo contrario de una pregunta a otra (más o menos, subir o bajar).

## Decisions

1. **Voz del dispositivo (`speechSynthesis`) para el ensayo.** No hay que grabar nada ni pesa al cargar. A cambio, suena distinta en cada aparato, que es la razón de la propuesta para preferir audios grabados. Todo lo que depende de ella está en `speech.ts`; cambiar a grabaciones no toca las frases ni la escena.
2. **Solo voces locales en español.** Las de red mandan el texto a un servidor, y el juego es para menores. Se prefiere es-ES y, si no hay, otro español. Sin ninguna, no suena nada y el bocadillo funciona como siempre.
3. **Frases propias en `spoken-help.ts`.** Son una función de la pregunta. Los tipos sin frase propia usan la del bocadillo.
4. **El bocadillo se mantiene.** El adulto lo sigue teniendo en el mismo toque. La voz no se corta al cerrarlo, porque tapa la pregunta de la que habla.
5. **Se habla al levantar el dedo.** iOS solo permite empezar a hablar en ese momento del toque.
6. **Al leer una palabra, Lalo no la dice**, porque leerla es la prueba.

## Risks

- Tablets antiguas sin voz en español instalada: silencio. Es parte de lo que mide el ensayo.
- El cambio `cuentas-y-lectura-en-la-bandera` modifica el mismo requisito del bocadillo. Este parte de su texto, así que se archiva después.
