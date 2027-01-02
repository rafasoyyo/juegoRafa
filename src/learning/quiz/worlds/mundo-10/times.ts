/**
 * Pruebas del tiempo: los momentos del día, la hora, antes y después, causa y efecto y los trenes (`docs/MUNDO-10.md`).
 */

import { TOYS, type Toy } from '../../../challenges/factory-belt';
import { apart, clockAt, halves, sameTime, skyOf, type ClockTime, type Moment } from '../../../challenges/steam-train';
import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import { readingQuestion, wordVisual, type Reading } from '../../words';
import { choice, digit, howMany, ints, obj, ordered, pickOne, sumQuestion } from './choice';
import type { Obj, TrainColor } from './kinds';

export const MOMENTS: readonly Moment[] = ['manana', 'mediodia', 'tarde', 'noche'];
const sky = (moment: Moment): Visual => ({ type: 'inventos-sky', moment });
const row = (items: (Visual | null)[], tap = false): Visual => ({ type: 'inventos-row', items, ...(tap ? { tap } : {}) });
const clock = (t: ClockTime, numbers = false): Visual => ({ type: 'inventos-clock', h: t.h, m: t.m, ...(numbers ? { numbers } : {}) });
const reading = (text: string, id: Obj): Reading => ({ text, picture: obj(id) });
const WORDS: readonly Reading[] = [reading('luna', 'luna'), reading('sol', 'sol'), reading('casa', 'casa'), reading('pan', 'pan'), reading('tren', 'tren'), reading('mano', 'mano'), reading('rueda', 'rueda')];

/** De día o de noche, y los momentos del día en su orden. */
export function dayNightQuiz(band: AgeBand, rng: Rng): Question[] {
  const day = rng.pick(MOMENTS.slice(0, 3));
  const starts = rng.shuffle([1, 2, 3]);
  const trios: readonly (readonly Moment[])[] = rng.shuffle([['manana', 'mediodia', 'noche'], ['manana', 'tarde', 'noche'], ['mediodia', 'tarde', 'noche']]);
  return distinctQuestions((i) => {
    if (band === 'small') {
      // Del paisaje a su astro, de noche y de día; y al revés, del astro a su paisaje.
      if (i < 2) {
        const moment = i === 0 ? 'noche' : day;
        const night = skyOf(moment) === 'noche';
        return pickOne('day-night', rng, sky(moment), night ? 'luna' : 'sol', [night ? 'sol' : 'luna'], (o: Obj) => obj(o));
      }
      const night = rng.next() < 0.5;
      const light = rng.pick<Moment>(['manana', 'mediodia']);
      return pickOne('day-night', rng, obj(night ? 'luna' : 'sol'), night ? 'noche' : light, [night ? light : 'noche'], sky);
    }
    if (band === 'medium') {
      if (i === 2) return readingQuestion('day-night', 'medium', rng, { letters: 'lower', list: WORDS });
      const trio = trios[i]!;
      return ordered('day-night', rng, row(trio.map(() => null)), trio.map(sky));
    }
    if (i === 0) return ordered('day-night', rng, row(MOMENTS.map(() => null)), MOMENTS.map(sky));
    // El primero ya está puesto: el día sigue donde se quedó.
    const from = starts[i]!;
    const cycle = MOMENTS.map((_, k) => MOMENTS[(from + k) % 4]!);
    return ordered('day-night', rng, row([sky(cycle[0]!), null, null, null]), cycle.slice(1).map(sky));
  });
}

const NAMES = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
export const sayTime = ({ h, m }: ClockTime): string => `${h === 1 ? 'es la' : 'son las'} ${NAMES[h]}${m ? ' y media' : ''}`;
const TIMES: readonly Reading[] = ints(0, 23).map((k) => ({ text: sayTime(clockAt(k)), picture: clock(clockAt(k)) }));

/** El reloj igual, las campanadas en punto y las medias. */
export function oclockQuiz(band: AgeBand, rng: Rng): Question[] {
  const hours = rng.shuffle(ints(1, 12));
  const half = rng.int(0, 1);
  return distinctQuestions((i) => {
    if (band === 'big' && i === 2) return readingQuestion('oclock', 'big', rng, { letters: 'lower', list: TIMES });
    const right: ClockTime = { h: hours[i]!, m: band === 'big' && i === half ? 30 : 0 };
    if (band === 'small') {
      const far = ints(1, 12).map((h): ClockTime => ({ h, m: 0 })).filter((t) => apart(t, right) >= 6);
      return pickOne('oclock', rng, clock(right), right, [rng.pick(far)], (t) => clock(t), 'rhythm');
    }
    const model: Visual = { type: 'inventos-strikes', n: right.h, half: right.m === 30 };
    const near = band === 'medium' ? [4, 6, 8, -4, -6] : [1, -1, 2, -2];
    const wrong = rng.shuffle(near).map((d) => clockAt((halves(right) + d + 24) % 24)).filter((t, k, all) => all.findIndex((o) => sameTime(o, t)) === k);
    return pickOne('oclock', rng, model, right, wrong.slice(0, 2), (t) => clock(t), 'rhythm');
  });
}

/** Historias de tres dibujos en su orden. */
export const STORIES: readonly (readonly Obj[])[] = [['oveja', 'ovillo', 'bufanda'], ['huevo', 'pollito', 'gallina'], ['trigo', 'harina', 'pan']];
const TOY_IDS = Object.keys(TOYS) as Toy[];

/** Filas de cuatro dibujos en orden, para colar uno fuera de sitio. */
function sequences(rng: Rng): readonly (readonly Visual[])[] {
  const first = rng.int(1, 9);
  return [
    (['vela-1', 'vela-2', 'vela-3', 'vela-4'] as const).map(obj),
    MOMENTS.map(sky),
    ...TOY_IDS.map((toy) => ints(1, 4).map((n): Visual => ({ type: 'inventos-toy', toy, pieces: TOYS[toy].slice(0, n) }))),
    ints(0, 3).map((k) => clock({ h: first + k, m: 0 }, true)),
  ];
}

/** Saca un dibujo de su sitio y lo lleva dos más allá: solo él estorba. De punta a punta no, que el día vuelve a empezar. */
export function misplace(rng: Rng, n: number): { order: number[]; at: number } {
  const [from, to] = rng.pick([[0, 2], [1, 3], [2, 0], [3, 1]] as const);
  const order = ints(0, n - 1).filter((k) => k !== from);
  order.splice(to, 0, from);
  return { order, at: to };
}

/** Lo que pasa después, la historia en orden y el dibujo fuera de sitio. */
export function beforeAfterQuiz(band: AgeBand, rng: Rng): Question[] {
  const stories = rng.shuffle(STORIES);
  const rows = rng.shuffle(sequences(rng));
  return distinctQuestions((i) => {
    if (band === 'big') {
      const good = rows[i]!;
      const { order, at } = misplace(rng, 4);
      const items = order.map((k) => good[k]!);
      return choice('before-after', row(items, true), items, at, 'misfit', 'scene');
    }
    const story = stories[i]!;
    if (band === 'medium') return ordered('before-after', rng, row([null, null, null]), story.map(obj));
    const step = rng.int(0, 1);
    const other = rng.pick(STORIES.filter((s) => s !== story))[step + 1]!;
    return pickOne('before-after', rng, row([obj(story[step]!), null]), story[step + 1]!, [other], obj);
  });
}

/** Cada causa con su efecto. */
export const CAUSES: readonly (readonly [Obj, Obj])[] = [['pelota', 'volcado'], ['lluvia', 'paraguas'], ['fuego', 'silba'], ['interruptor', 'encendida'], ['mano', 'campana']];
/** Cadenas de tres causas y su final. */
export const CHAINS: readonly (readonly [Obj, Obj, Obj, Obj])[] = [['lluvia', 'noria', 'engranaje', 'encendida'], ['mano', 'pelota', 'domino', 'campana'], ['fuego', 'silba', 'rueda', 'tren']];
interface Why {
  effect: Reading;
  cause: Reading;
}
export const WHYS: readonly Why[] = [
  { effect: reading('la bombilla no se enciende', 'apagada'), cause: reading('el cable está roto', 'cable-roto') },
  { effect: reading('el vaso se ha caído', 'volcado'), cause: reading('la pelota le ha dado', 'pelota') },
  { effect: reading('el paraguas está abierto', 'paraguas'), cause: reading('llueve mucho', 'lluvia') },
  { effect: reading('el agua está muy caliente', 'silba'), cause: reading('el fuego está encendido', 'fuego') },
];

/** Qué lo ha causado, qué pasa después y una cadena de tres causas. */
export function causeEffectQuiz(band: AgeBand, rng: Rng): Question[] {
  const pairs = rng.shuffle(CAUSES);
  const chains = rng.shuffle(CHAINS);
  return distinctQuestions((i) => {
    if (band === 'big') {
      if (i < 2) {
        const [a, b, c, end] = chains[i]!;
        return ordered('cause-effect', rng, row([null, null, null, obj(end)]), [a, b, c].map(obj));
      }
      const shown = rng.shuffle(WHYS).slice(0, 3);
      const right = rng.int(0, 2);
      const word = (r: Reading): Visual => wordVisual(r, 'lower');
      return { kind: 'cause-effect', prompt: { layout: 'picture', items: [word(shown[right]!.effect)] }, options: toOptions(shown.map((w) => word(w.cause))), answer: { form: 'choice', correct: [right] }, hint: 'reveal' };
    }
    const [cause, effect] = pairs[i]!;
    const others = pairs.filter((p) => p[0] !== cause).slice(0, band === 'small' ? 1 : 2);
    if (band === 'small') return pickOne('cause-effect', rng, row([null, obj(effect)]), cause, others.map((p) => p[0]), obj);
    return pickOne('cause-effect', rng, row([obj(cause), null]), effect, others.map((p) => p[1]), obj);
  });
}

const COLORS: readonly TrainColor[] = ['verde', 'roja', 'azul'];

/** El tren que va delante, el que sale antes y las horas que faltan. */
export function trainTimesQuiz(band: AgeBand, rng: Rng): Question[] {
  const turn = rng.int(0, 1);
  const waits = rng.shuffle([2, 3, 4, 5]);
  return distinctQuestions((i) => {
    if (band === 'small') {
      const trains = rng.shuffle(COLORS).slice(0, i === 2 ? 3 : 2);
      const dir = (i + turn) % 2 ? 1 : -1;
      return choice('train-times', { type: 'inventos-track', trains, dir }, trains.map((train): Visual => ({ type: 'inventos-departure', train, h: 0 })), trains.length - 1, 'rhythm', 'scene');
    }
    if (band === 'medium') {
      if (i === 2) {
        const a = rng.int(4, 9);
        return sumQuestion('train-times', rng, 'medium', { op: 'sub', a, b: rng.int(1, Math.min(4, a - 2)) }, obj('viajero'));
      }
      const now = rng.int(1, 6);
      const hours = rng.shuffle(ints(now + 1, now + 6)).slice(0, 3);
      const trains = rng.shuffle(COLORS);
      const options = hours.map((h, k): Visual => ({ type: 'inventos-departure', train: trains[k]!, h }));
      return choice('train-times', clock({ h: now, m: 0 }, true), options, hours.indexOf(Math.min(...hours)), 'rhythm');
    }
    if (i === 2) {
      const [a, b] = rng.pick([[12, 3], [12, 4], [10, 2], [15, 3], [20, 4], [16, 4], [15, 5], [20, 5]] as const);
      return sumQuestion('train-times', rng, 'big', { op: 'div', a, b }, obj('viajero'));
    }
    const wait = waits[i]!;
    const now = rng.int(1, 12 - wait);
    return howMany('train-times', rng, { type: 'inventos-wait', now, h: now + wait }, wait, digit, { errors: [now + wait, now], hint: 'rhythm', max: 12 });
  });
}
