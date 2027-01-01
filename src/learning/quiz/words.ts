/**
 * Preguntas de lectura para la tercera de una prueba de la bandera (spec `flag-quiz`, «Lectura en los
 * mundos 4 a 12»). Los textos salen siempre de una lista cerrada, revisada a mano: aquí no se compone nada.
 * Cada prueba trae la suya; estas dos usan dibujos que ya están en el juego.
 */

import type { Rng } from './rng';
import type { SkillBand } from './sums';
import { toOptions, visualKey, type Question, type QuizKind, type Visual } from './types';

export type WordVisual = Extract<Visual, { type: 'word' }>;

/** Una palabra o una frase, en minúscula, con el dibujo de lo que dice. */
export interface Reading {
  text: string;
  picture: Visual;
}

/** Palabras de hasta tres sílabas con dibujo en el juego. */
export const WORDS: readonly Reading[] = [
  { text: 'casa', picture: { type: 'thing', thing: 'house' } },
  { text: 'puerta', picture: { type: 'thing', thing: 'door' } },
  { text: 'libro', picture: { type: 'thing', thing: 'book' } },
  { text: 'reloj', picture: { type: 'thing', thing: 'clock' } },
  { text: 'rueda', picture: { type: 'thing', thing: 'wheel' } },
  { text: 'pizza', picture: { type: 'thing', thing: 'pizza' } },
  { text: 'regalo', picture: { type: 'thing', thing: 'gift' } },
  { text: 'ventana', picture: { type: 'thing', thing: 'window' } },
  { text: 'cometa', picture: { type: 'thing', thing: 'kite' } },
  { text: 'pino', picture: { type: 'landmark', id: 'pine' } },
  { text: 'iglú', picture: { type: 'landmark', id: 'igloo' } },
  { text: 'hoja', picture: { type: 'weight', id: 'leaf' } },
  { text: 'pluma', picture: { type: 'weight', id: 'feather' } },
  { text: 'fresa', picture: { type: 'weight', id: 'berry' } },
  { text: 'sandía', picture: { type: 'weight', id: 'melon' } },
  { text: 'galleta', picture: { type: 'object', object: 'cookie' } },
  { text: 'erizo', picture: { type: 'object', object: 'hedgehog' } },
  { text: 'abeja', picture: { type: 'object', object: 'bee' } },
  { text: 'estrella', picture: { type: 'object', object: 'star' } },
];

/** Frases de cinco palabras como mucho con dibujo en el juego. */
export const SENTENCES: readonly Reading[] = [
  { text: 'el huevo está dentro', picture: { type: 'place', rel: 'in', thing: 'egg', holder: 'nest' } },
  { text: 'el huevo está fuera', picture: { type: 'place', rel: 'out', thing: 'egg', holder: 'nest' } },
  { text: 'el huevo está encima', picture: { type: 'place', rel: 'on', thing: 'egg', holder: 'box' } },
  { text: 'el huevo está debajo', picture: { type: 'place', rel: 'under', thing: 'egg', holder: 'box' } },
];

export type LetterCase = 'upper' | 'lower';

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).length;
}

/** Sílabas de una palabra en español: cuenta los núcleos (los diptongos y triptongos valen uno). */
export function syllableCount(word: string): number {
  // La «u» de que, qui, gue y gui no suena; la «y» final sí es vocal.
  const w = word
    .toLocaleLowerCase('es')
    .replace(/qu(?=[eéií])/g, 'q')
    .replace(/gu(?=[eéií])/g, 'g')
    .replace(/y$/, 'i');
  let n = 0;
  let prev = '';
  for (const c of w) {
    // Dos vocales juntas son la misma sílaba si una es i o u sin tilde (y no son la misma vocal).
    if (/[aeiouáéíóúü]/.test(c) && (prev === '' || prev === c || !(/[iuü]/.test(c) || /[iuü]/.test(prev)))) n += 1;
    prev = /[aeiouáéíóúü]/.test(c) ? c : c === 'h' ? prev : '';
  }
  return n;
}

/** Las de una lista con `max` sílabas como mucho. */
export function withSyllables(list: readonly Reading[], max: number): Reading[] {
  return list.filter((r) => syllableCount(r.text) <= max);
}

/** Texto para leer: mayúsculas en los mundos de palabras y minúsculas en los de frases. */
export function wordVisual(r: Reading, letters: LetterCase, show = false): WordVisual {
  return { type: 'word', text: letters === 'upper' ? r.text.toLocaleUpperCase('es') : r.text, picture: r.picture, show };
}

export interface ReadingOptions {
  letters: LetterCase;
  /** Lista cerrada de la prueba: al menos tantas como respuestas (3 los medianos y 4 los mayores), con dibujos distintos. */
  list: readonly Reading[];
  /** La que hay que acertar; si no se da, una al azar. */
  target?: Reading;
}

/**
 * Pregunta de lectura. Los medianos ven el dibujo y tocan su palabra; los mayores leen la palabra o la
 * frase, sin dibujo, y tocan el suyo.
 */
export function readingQuestion(kind: QuizKind, band: SkillBand, rng: Rng, { letters, list, target }: ReadingOptions): Question {
  const right = target ?? rng.pick(list);
  const n = band === 'big' ? 4 : 3;
  const others = rng.shuffle(list.filter((r) => r.text !== right.text && visualKey(r.picture) !== visualKey(right.picture))).slice(0, n - 1);
  const shown = rng.shuffle([right, ...others]);
  const word = (r: Reading): Visual => wordVisual(r, letters);
  const options = toOptions(shown.map((r) => (band === 'big' ? r.picture : word(r))));
  return {
    kind,
    prompt: { layout: 'picture', items: [band === 'big' ? word(right) : right.picture] },
    options,
    answer: { form: 'choice', correct: [shown.indexOf(right)] },
    hint: 'reveal',
  };
}
