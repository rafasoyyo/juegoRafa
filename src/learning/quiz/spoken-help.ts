/**
 * Lo que Lalo dice en voz alta al tocarlo en una prueba (spec `flag-quiz`, «Lalo lee la ayuda en voz alta»):
 * una frase corta para el niño, que explica qué hay que hacer sin dar la respuesta. El bocadillo escrito
 * sigue siendo para el adulto. Depende de la pregunta porque una misma prueba puede pedir lo contrario
 * (más o menos, subir o bajar), y aquí no hay un adulto que lo aclare.
 */

import { GUIDE_TEXT } from './guide-text';
import type { Operator, Question, QuizKind, Visual } from './types';

/** Tope de palabras: un niño pequeño no retiene más. */
export const SPOKEN_MAX_WORDS = 22;

type Phrase = string | ((q: Question) => string);

const asksMore = (q: Question): boolean => {
  const v = q.prompt.items[0];
  return v?.type === 'basket' && v.full;
};

const missingInFrame = (q: Question): boolean => q.prompt.scene?.kind === 'ten-frame' && q.prompt.scene.ask === 'missing';

function nameLetters(q: Question): string {
  if (q.answer.form === 'multi') return 'Toca las letras de tu nombre, en orden.';
  if (q.prompt.holeIndex !== undefined) return 'Falta una letra de tu nombre. ¿Cuál es?';
  return 'Mira la letra amarilla de tu nombre. ¿Cuál es igual?';
}

function recall(q: Question): string {
  const v = q.prompt.items[0];
  if (v?.type === 'topic') {
    if (v.icon === 'landscape') return '¿Te acuerdas? ¿Cómo era el sitio por donde has pasado?';
    if (v.icon === 'block') return '¿Te acuerdas? ¿Qué salía de los bloques?';
    return '¿Te acuerdas? ¿A quién has visto por el camino?';
  }
  if (v?.type === 'object') {
    if (v.object === 'cookie') return '¿Te acuerdas? ¿Cuántas galletas has cogido?';
    if (v.object === 'hedgehog') return '¿Te acuerdas? ¿Cuántos erizos había en el camino?';
    if (v.object === 'bee') return '¿Te acuerdas? ¿Cuántas abejas había en el camino?';
  }
  return GUIDE_TEXT.recall.how;
}

function balance(q: Question): string {
  const scene = q.prompt.scene;
  if (scene?.kind === 'balance' && scene.mode === 'gap') return 'Los dos lados tienen que pesar igual. ¿Cuántas galletas faltan?';
  if (scene?.kind === 'balance' && scene.mode === 'equiv') return 'Mira cuántas galletas pesa una fresa. ¿Cuántas galletas pesan todas las fresas?';
  return '¿Qué pesa más? Toca el lado que va a bajar.';
}

function neighbor(q: Question): string {
  if (q.prompt.holeIndex === 0) return '¿Qué número va justo antes?';
  if (q.prompt.holeIndex === q.prompt.items.length - 1) return '¿Qué número va justo después?';
  return '¿Qué número va en medio?';
}

/** Las que no están usan la frase del bocadillo (`how`), que ya vale para un niño solo. */
const SPOKEN: Partial<Record<QuizKind, Phrase>> = {
  count: '¿Cuántos hay? Cuéntalos con el dedo y toca la respuesta.',
  compare: (q) => (asksMore(q) ? '¿Dónde hay más?' : '¿Dónde hay menos?'),
  series: 'Mira la fila desde el principio. ¿Qué va en el hueco?',
  shapes: 'Mira la forma de arriba. Busca todas las que son iguales. El color no importa.',
  'name-letters': nameLetters,
  recall,
  share: (q) =>
    `Toca los platos para repartir las galletas. Todos tienen que tener las mismas.${
      q.prompt.scene?.kind === 'share' && q.prompt.scene.jar ? ' Las que sobran van al tarro.' : ''
    }`,
  order: (q) =>
    q.prompt.scene?.kind === 'order' && q.prompt.scene.direction === 'down'
      ? 'Toca primero el más grande, luego el siguiente, y al final el más pequeño.'
      : 'Toca primero el más pequeño, luego el siguiente, y al final el más grande.',
  'cable-car': 'Mira quién sube y quién baja. ¿Cuántos hay ahora en el teleférico?',
  tracks: (q) =>
    q.prompt.scene?.kind === 'tracks' && !q.prompt.scene.showStrip
      ? '¿Qué flechas llevan a Rufo hasta la fresa?'
      : 'Sigue las flechas con el dedo, una a una. ¿Dónde acaba Rufo?',
  balance,
  mirror: (q) =>
    q.prompt.scene?.kind === 'mirror' && q.prompt.scene.mode === 'grid'
      ? 'Toca las casillas para que los dos lados queden iguales, como en un espejo.'
      : '¿Qué mitad completa el dibujo?',
  fingers: '¿Cuántos dedos hay levantados?',
  'ten-frame': (q) => (missingInFrame(q) ? '¿Cuántas fichas faltan para llenar todas las casillas?' : '¿Cuántas fichas hay?'),
  memory: '¿Te acuerdas de las cartas? Busca la que es pareja de la de arriba.',
  neighbor,
  'number-line': '¿Dónde va este número? Busca su sitio en la fila.',
  biggest: (q) => (asksMore(q) ? '¿Cuál es el número más grande?' : '¿Cuál es el número más pequeño?'),
  'ten-friends': '¿Cuántas fichas faltan para llenar todas las casillas?',
  train: 'Cuenta los vagones desde la locomotora. Toca el que dice la tarjeta.',
  socks: (q) =>
    q.prompt.scene?.kind === 'socks' && q.prompt.scene.mode === 'parity'
      ? '¿Todos los calcetines tienen pareja, o sobra uno?'
      : 'Busca el calcetín que es igual que este.',
  'frog-jumps': 'La rana da saltos iguales. Cuéntalos con ella. ¿Dónde acaba?',
  boats: 'Toca los barcos en orden. Primero el del número más pequeño.',
  'shape-things': '¿Qué forma tiene? Recorre el borde con el dedo.',
  'stego-plates': (q) =>
    q.prompt.items[0]?.type === 'dots' ? 'Cuenta los puntos. ¿Qué placa tiene ese número de esquinas?' : '¿Qué placa tiene la misma forma?',
  nest: '¿Dónde está el bebé dinosaurio? Busca el dibujo donde el huevo está en el mismo sitio.',
  'odd-egg': 'Los huevos del nido son de la misma familia. ¿Cuál de los de abajo no es como ellos?',
  fossil: 'Mira el hueco. ¿Qué trozo encaja?',
  'growing-neck': 'Mira cómo crecen los cuellos. ¿Cuál va en el hueco?',
  'roll-or-not': (q) => {
    const v = q.prompt.items[0];
    return v?.type === 'ramp' && v.ask === 'stay' ? '¿Cuál se queda quieto y no rueda?' : '¿Cuál baja rodando por la cuesta?';
  },
  'hidden-triangles': '¿Cuántos triángulos hay? Cuenta los pequeños y también los grandes.',
};

/** Las preguntas de cuentas, en cualquier prueba. */
const SPOKEN_SUMS: Readonly<Record<Operator, string>> = {
  add: 'Junta los dos grupos. ¿Cuántos hay en total?',
  sub: 'Se quitan unos cuantos. ¿Cuántos quedan?',
  mul: 'Todos los grupos son iguales. ¿Cuántos hay en total?',
  div: 'Reparte a partes iguales. ¿Cuántos tocan a cada uno?',
};

/** Cuentas y lectura: se explican igual en todas las pruebas. La palabra nunca se dice, porque leerla es la prueba. */
function skillPhrase(v: Visual | undefined): string | undefined {
  if (v?.type === 'operation') return SPOKEN_SUMS[v.op];
  if (v?.type === 'word') return 'Lee despacio lo que pone arriba. ¿Qué respuesta es?';
  return undefined;
}

export function spokenHelp(q: Question): string {
  const skill = skillPhrase(q.prompt.items[0]);
  if (skill) return skill;
  const phrase = SPOKEN[q.kind] ?? GUIDE_TEXT[q.kind].how;
  return typeof phrase === 'string' ? phrase : phrase(q);
}
