/** Pruebas del Renacimiento sobre colores, tonos, sombras y tramas (`docs/MUNDO-9.md`). */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import type { Reading } from '../../words';
import { art, operation, others, pickOne, reading, row, some } from './choice';
import type { Light } from './kinds';

/** Lo que sale de cada pareja de botes: los tres colores nuevos y, con blanco o negro, uno más claro o más oscuro. */
export const MIXES: readonly (readonly [a: string, b: string, out: string])[] = [
  ['y', 'b', 'g'], ['r', 'b', 'm'], ['y', 'r', 'o'],
  ['b', 'w', 'b2'], ['r', 'w', 'r2'], ['y', 'w', 'y2'], ['b', 'n', 'b0'], ['r', 'n', 'r0'],
];
const PLAIN = ['y', 'b', 'r', 'g', 'o', 'm'] as const;
const spot = (c: string): Visual => art(`mancha-${c}`);
const pair = ([a, b]: readonly string[]): Visual => row(`mancha-${a}`, `mancha-${b}`);

const COLOR_WORDS: readonly Reading[] = [['verde', 'g'], ['azul', 'b'], ['rojo', 'r'], ['naranja', 'o'], ['morado', 'm']].map(([text, c]) => ({ text: text!, picture: spot(c!) }));
const MIX_SENTENCES: readonly Reading[] = [
  ['azul con amarillo', 'g'], ['rojo con azul', 'm'], ['rojo con amarillo', 'o'], ['azul con blanco', 'b2'], ['rojo con blanco', 'r2'],
].map(([text, c]) => ({ text: text!, picture: spot(c!) }));

/** El mismo color; qué sale de dos; y qué dos colores hacen este. */
export function mixColorsQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const c = rng.pick(PLAIN);
      return pickOne('mix-colors', rng, spot(c), c, some(rng, others(PLAIN, c), 2), spot);
    }
    if (i === 2) return reading('mix-colors', band, rng, band === 'big' ? MIX_SENTENCES : COLOR_WORDS);
    if (band === 'medium') {
      const mix = rng.pick(MIXES.slice(0, 3));
      const [a, b] = rng.shuffle(mix.slice(0, 2)) as [string, string];
      return pickOne('mix-colors', rng, row(`mancha-${a}`, 'signo-mas', `mancha-${b}`, 'signo-igual', 'signo-hueco'), mix[2], others(['g', 'm', 'o'], mix[2]), spot);
    }
    const right = rng.pick(MIXES);
    // Las otras parejas comparten un color con la buena: no basta con ver uno.
    const near = MIXES.filter((m) => m !== right && m.slice(0, 2).some((c) => c === right[0] || c === right[1]));
    return pickOne('mix-colors', rng, spot(right[2]), right, some(rng, near, 2), pair);
  });
}

const HUES = ['azul', 'rojo', 'verde'] as const;

/** La tela más clara o la más oscura; y tenderlas en orden, tres o cinco. */
export function lightDarkQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    const hue = rng.pick(HUES);
    const cloth = (k: number): Visual => art(`tela-${hue}-${k}`);
    const dark = rng.next() < 0.5;
    if (band === 'small') return pickOne('light-dark', rng, art(`tono-${hue}-${dark ? 'oscura' : 'clara'}`), dark ? 5 : 1, dark ? [1, 3] : [3, 5], cloth);
    const tones = band === 'medium' ? [1, 3, 5] : [1, 2, 3, 4, 5];
    let shown = rng.shuffle(tones);
    const order = dark ? [...tones].reverse() : tones;
    // Ya en orden no habría nada que pensar.
    while (shown.every((t, k) => t === order[k])) shown = rng.shuffle(tones);
    return {
      kind: 'light-dark',
      prompt: { layout: 'picture', items: [{ type: 'renacimiento-line', n: tones.length, dark }] },
      options: toOptions(shown.map(cloth)),
      answer: { form: 'multi', targets: order.map((t) => shown.indexOf(t)), ordered: true },
      hint: 'count-up',
    };
  });
}

/** Cosas del taller con su silueta. La jarra de un asa y la de dos solo se distinguen por el asa. */
const MODELS = ['jarra', 'jarra2', 'copa', 'laud', 'viola', 'silla', 'taburete', 'candil', 'vela'] as const;
/** Las que no dan luz: su sombra tiene sentido. */
const SHADED = ['jarra2', 'copa', 'viola', 'silla', 'taburete'] as const;
const LIGHTS: readonly Light[] = ['izq', 'der', 'alto'];

/** La silueta; la sombra que hace una luz; y la luz que hace una sombra. */
export function shadowArtistQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions(() => {
    if (band === 'small') {
      const m = rng.pick(MODELS);
      return pickOne('shadow-artist', rng, art(`${m}-f`), m, some(rng, others<string>(MODELS, m), 2), (x) => art(`${x}-f-n`));
    }
    const thing = `${rng.pick(SHADED)}-f`;
    const light = rng.pick(LIGHTS);
    const draw = (show: 'luz' | 'sombra') => (l: Light): Visual => ({ type: 'renacimiento-shadow', art: thing, light: l, show });
    const [model, option] = band === 'medium' ? (['luz', 'sombra'] as const) : (['sombra', 'luz'] as const);
    return pickOne('shadow-artist', rng, draw(model)(light), light, others(LIGHTS, light), draw(option));
  });
}

const TILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
/** Azulejos que no quedan igual al girarlos ni en el espejo. */
const TURNING = ['a', 'e', 'h'] as const;
const tile = (t: string): Visual => art(`azulejo-${t}`);
/** Tramas que se repiten: la letra que sigue sale de contarlas. */
const PATTERNS = ['ababa', 'abcab', 'aabaa', 'abbab'] as const;
const NEXT = { ababa: 'b', abcab: 'c', aabaa: 'b', abbab: 'b' } as const;

/** El mismo azulejo; el que sigue; y el que sale al girarlo un cuarto de vuelta. */
export function patternTilesQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const t = rng.pick(TILES);
      return pickOne('pattern-tiles', rng, tile(t), t, some(rng, others(TILES, t), 2), tile);
    }
    if (band === 'medium') {
      const pattern = rng.pick(PATTERNS);
      const [a, b, c] = some(rng, TILES, 3) as [string, string, string];
      const of = { a, b, c };
      const right = of[NEXT[pattern]];
      return pickOne('pattern-tiles', rng, row(...[...pattern].map((k) => `azulejo-${of[k as 'a' | 'b' | 'c']}`), 'signo-hueco'), right, others([a, b, c], right), tile);
    }
    if (i === 2) return operation('pattern-tiles', band, rng, 'div', 'azulejo-b', (o) => o.b < 10);
    const t = rng.pick(TURNING);
    const turned = (x: string, angle: number, flip = false): Visual => ({ type: 'renacimiento-art', art: `azulejo-${x}`, angle, ...(flip && { flip }) });
    const wrong = [turned(t, 0, true), rng.pick([turned(t, 180), turned(rng.pick(others(TURNING, t)), 90)])];
    return pickOne('pattern-tiles', rng, row(`azulejo-${t}`, 'signo-giro'), turned(t, 90), wrong, (v) => v);
  });
}
