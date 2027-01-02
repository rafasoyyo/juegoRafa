/** Pruebas del Renacimiento sobre mirar: reflejos, distancias, alturas, retratos, planos y cambios (`docs/MUNDO-9.md`). */

import { distinctQuestions } from '../../helpers';
import type { Rng } from '../../rng';
import { toOptions, type AgeBand, type Question, type Visual } from '../../types';
import type { Reading } from '../../words';
import { art, operation, others, pickOne, reading, some } from './choice';
import type { Detail, OnRoad, Spot, Viewer } from './kinds';

/** Opciones que se tocan dentro de la escena. */
const inScene = (visuals: readonly Visual[]): Question['options'] => toOptions([...visuals]).map((o) => ({ ...o, place: 'scene' as const }));

/** Medias fachadas: torre (0 o 1), cómo van las ventanas (1 o 2) y bandera (0 o 1). */
const FACADES = ['010', '011', '020', '021', '110', '111', '120', '121'] as const;
const apart = (a: string, b: string): number => [...a].filter((c, k) => c !== b[k]).length;
const BOATS = ['dd', 'di', 'id', 'ii'] as const;

/** La otra mitad; la mitad con sus detalles; y el reflejo en el agua. */
export function artMirrorQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const all = [0, 1, 2, 3];
      const n = rng.pick(all);
      return pickOne('art-mirror', rng, { type: 'renacimiento-mirror', art: `mariposa-${n}`, axis: 'lado' }, n, some(rng, others(all, n), 2), (k) => art(`mariposa-${k}`));
    }
    if (i === 2) return operation('art-mirror', band, rng, 'mul', 'ventana', (o) => o.a === 2 && o.b <= 10);
    if (band === 'medium') {
      const code = rng.pick(FACADES);
      const near = FACADES.filter((c) => apart(c, code) === 1);
      return pickOne('art-mirror', rng, { type: 'renacimiento-mirror', art: `fachada-${code}`, axis: 'lado' }, code, some(rng, near, 2), (c) => art(`fachada-${c}`));
    }
    const boat = rng.pick(BOATS);
    const turned = BOATS[3 - BOATS.indexOf(boat)]!;
    const water = (b: string, kind: 'espejo' | 'igual'): Visual => ({ type: 'renacimiento-art', art: `barco-${b}`, water: kind });
    // Los otros dos: vuelto también de lado, y el mismo barco sin darle la vuelta.
    return pickOne('art-mirror', rng, { type: 'renacimiento-mirror', art: `barco-${boat}`, axis: 'agua' }, water(boat, 'espejo'), [water(turned, 'espejo'), water(boat, 'igual')], (v) => v);
  });
}

const ON_ROAD = ['carro', 'puesto'] as const;
const WINDOWS = ['10', '11', '20', '21'] as const;
const two = (near: string, far: string): Visual => ({ type: 'renacimiento-road', items: [{ art: far, depth: 2, x: 0.3 }, { art: near, depth: 0, x: 0.66 }] });
const DISTANCES: readonly Reading[] = [
  { text: 'el pozo está más lejos', picture: two('arbol', 'pozo') },
  { text: 'el pozo está más cerca', picture: two('pozo', 'arbol') },
  { text: 'el carro está más lejos', picture: two('puesto', 'carro') },
  { text: 'el carro está más cerca', picture: two('carro', 'puesto') },
];

/** El que está más cerca; del más cercano al más lejano, o al revés; y qué casa es la de la ventana. */
export function nearFarQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'big') {
      if (i === 2) return reading('near-far', band, rng, DISTANCES);
      const w = rng.pick(WINDOWS);
      return pickOne('near-far', rng, art(`cerca-${w}`), w, some(rng, others(WINDOWS, w), 2), (c) => art(`lejos-${c}`));
    }
    const thing = rng.pick(ON_ROAD);
    const xs = rng.shuffle([0.2, 0.5, 0.8]);
    const items: OnRoad[] = [0, 1, 2].map((depth) => ({ art: thing, depth, x: xs[depth]! }));
    const order = band === 'small' ? undefined : rng.pick(['alejar', 'acercar'] as const);
    return {
      kind: 'near-far',
      // El modelo repite la escena: así cada camino cuenta como una pregunta distinta.
      prompt: { layout: 'near-far', items: [{ type: 'renacimiento-road', items }], scene: { kind: 'near-far', items, ...(order && { order }) } },
      options: inScene(items.map((_, n): Visual => ({ type: 'renacimiento-item', n }))),
      answer: order ? { form: 'multi', targets: order === 'alejar' ? [0, 1, 2] : [2, 1, 0], ordered: true } : { form: 'choice', correct: [0] },
      hint: 'count-up',
    };
  });
}

const BUILDINGS = ['torre', 'casa', 'cupula', 'pozo', 'arbol', 'molino'] as const;
/** Lo que se ve de lado y su dibujo desde arriba, por familias: las respuestas malas son de la misma. */
export const FROM_ABOVE: readonly (readonly (readonly [side: string, top: string])[])[] = [
  (['torre', 'casa', 'pozo', 'arbol', 'cupula'] as const).map((n) => [n, `${n}-t`] as const),
  (['jarra', 'jarra2', 'copa', 'silla', 'taburete', 'laud'] as const).map((n) => [`${n}-f`, `${n}-t`] as const),
];

/** La silueta; cómo se ve desde arriba; y el plano de tres cosas. */
export function topViewQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const b = rng.pick(BUILDINGS);
      return pickOne('top-view', rng, art(b), b, some(rng, others(BUILDINGS, b), 2), (x) => art(`${x}-n`));
    }
    if (band === 'medium') {
      const family = rng.pick(FROM_ABOVE);
      const right = rng.pick(family);
      return pickOne('top-view', rng, art(right[0]), right[1], some(rng, others(family, right), 2).map(([, top]) => top), art);
    }
    if (i === 2) return operation('top-view', band, rng, 'mul', 'arbol-t', (o) => o.a <= 5 && o.b <= 6);
    const things = some(rng, FROM_ABOVE[0]!, 3).map(([side]) => side) as [string, string, string];
    const [a, b, c] = things;
    const plan = (list: readonly string[]): Visual => ({ type: 'renacimiento-row', arts: list.map((n) => `${n}-t`), on: 'plan' });
    return pickOne('top-view', rng, { type: 'renacimiento-row', arts: things, on: 'suelo' }, things, some(rng, [[b, a, c], [a, c, b], [c, b, a]], 2), plan);
  });
}

const PEOPLE = ['a', 'b'] as const;
const PARTS = ['mouth', 'nose', 'eye'] as const;
const GESTURES = ['risa', 'susto', 'enfado'] as const;
const LOOKS = ['00', '01', '10', '11'] as const;

const faceWords = (p: string): readonly (readonly Reading[])[] => [
  GESTURES.map((g) => ({ text: g, picture: art(`gesto-${p}-${g}`) })),
  [['boca', 'mouth'], ['nariz', 'nose'], ['ojo', 'eye']].map(([text, part]) => ({ text: text!, picture: art(`parte-${part}`) })),
];
const faceSentences = (p: string): readonly Reading[] => [
  { text: 'con gorra y sin barba', picture: art(`cara-${p}-10`) },
  { text: 'con barba y sin gorra', picture: art(`cara-${p}-01`) },
  { text: 'con gorra y con barba', picture: art(`cara-${p}-11`) },
  { text: 'sin gorra y sin barba', picture: art(`cara-${p}-00`) },
];

/** Qué le falta a la cara; qué expresión sigue; y el retrato visto de lado. */
export function halfFaceQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    const p = rng.pick(PEOPLE);
    if (band === 'small') {
      const part = rng.pick(PARTS);
      return pickOne('half-face', rng, art(`falta-${p}-${part}`), part, others(PARTS, part), (x) => art(`parte-${x}`));
    }
    if (i === 2) return reading('half-face', band, rng, band === 'big' ? faceSentences(p) : rng.pick(faceWords(p)));
    if (band === 'medium') {
      const [a, b, c] = some(rng, [`cara-${p}-10`, ...GESTURES.map((g) => `gesto-${p}-${g}`)], 3) as [string, string, string];
      return pickOne('half-face', rng, { type: 'renacimiento-row', arts: [a, b, a, b, 'signo-hueco'] }, a, [b, c], art);
    }
    const look = rng.pick(LOOKS);
    return pickOne('half-face', rng, art(`cara-${p}-${look}`), look, some(rng, others(LOOKS, look), 2), (l) => art(`perfil-${p}-${l}`));
  });
}

const PIECES = ['rueda', 'engranaje', 'ala', 'helice', 'cola', 'polea'] as const;
const SPOTS: readonly Spot[] = ['rueda', 'ala', 'cola'];
/** Máquinas: alas (1 o 2), cola (en punta, redonda o partida) y ruedas (0 o 1). */
const MACHINES = [1, 2].flatMap((w) => ['t', 'r', 'f'].flatMap((t) => [0, 1].map((r) => `${w}-${t}-${r}`)));

/** La pieza del plano; en qué sitio va; y qué máquina sale. */
export function blueprintQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const piece = rng.pick(PIECES);
      return pickOne('blueprint', rng, art(`pieza-${piece}-i`), piece, some(rng, others(PIECES, piece), 2), (x) => art(`pieza-${x}`));
    }
    if (i === 2) return operation('blueprint', band, rng, 'div', 'pieza-rueda', (o) => o.b === 2);
    if (band === 'medium') {
      const missing = rng.pick(SPOTS);
      const flip = rng.next() < 0.5;
      return {
        kind: 'blueprint',
        prompt: { layout: 'blueprint', items: [{ type: 'renacimiento-art', art: `pieza-${missing}`, ...(flip && { flip }) }], scene: { kind: 'blueprint', missing, flip } },
        options: inScene(SPOTS.map((spot): Visual => ({ type: 'renacimiento-spot', spot }))),
        answer: { form: 'choice', correct: [SPOTS.indexOf(missing)] },
        hint: 'count-up',
      };
    }
    const code = rng.pick(MACHINES);
    return pickOne('blueprint', rng, art(`p-${code}`), code, some(rng, MACHINES.filter((m) => apart(m, code) === 1), 2), (m) => art(`o-${m}`));
  });
}

/** Lo que ve cada uno de una cosa que, de frente, se dibuja como `shown`. */
export const SEEN: readonly { shown: string; from: Readonly<Record<Viewer, string>> }[] = [
  { shown: 'jarra-f', from: { fox: 'jarra-p', inventora: 'jarra-s', lalo: 'jarra-t' } },
  { shown: 'silla-s', from: { fox: 'silla-b', inventora: 'silla-f', lalo: 'silla-t' } },
  { shown: 'laud-s', from: { fox: 'laud-b', inventora: 'laud-f', lalo: 'laud-t' } },
];
const VIEWERS: readonly Viewer[] = ['fox', 'lalo', 'inventora'];
const ON_TABLE = ['jarra', 'jarra2', 'copa', 'candil'] as const;
/** Cosas que se ven igual a los dos lados del muro: al pequeño solo se le pregunta cuál ve Rufo. */
const BY_WALL = ['jarra2-f', 'copa-f', 'viola-f', 'silla-f', 'vela-f', 'arbol', 'pozo'] as const;
const SEEN_FROM: readonly Reading[] = [
  { text: 'la veo desde arriba', picture: { type: 'renacimiento-view', from: 'arriba' } },
  { text: 'la veo desde abajo', picture: { type: 'renacimiento-view', from: 'abajo' } },
  { text: 'la veo de lejos', picture: { type: 'renacimiento-view', from: 'lejos' } },
  { text: 'no la veo', picture: { type: 'renacimiento-view', from: 'tapada' } },
];

/** Qué ve Rufo; qué ve Lalo desde arriba; y quién ha hecho el dibujo. */
export function whoSeesQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'small') {
      const [seen, hidden, other] = some(rng, BY_WALL, 3) as [string, string, string];
      return pickOne('who-sees', rng, { type: 'renacimiento-look', arts: [seen], viewers: ['fox'], hidden }, seen, [hidden, other], art);
    }
    if (band === 'medium') {
      const [a, b] = some(rng, ON_TABLE, 2) as [string, string];
      const c = rng.pick(others<string>(ON_TABLE, a, b));
      const top = (...list: string[]): Visual => ({ type: 'renacimiento-row', arts: list.map((n) => `${n}-t`) });
      const front: Visual = { type: 'renacimiento-row', arts: [`${a}-f`, `${b}-f`] };
      return pickOne('who-sees', rng, { type: 'renacimiento-look', arts: [`${a}-f`, `${b}-f`], viewers: ['lalo'] }, top(a, b), [front, top(a, c)], (v) => v);
    }
    if (i === 2) return reading('who-sees', band, rng, SEEN_FROM);
    const { shown, from } = rng.pick(SEEN);
    const who = rng.pick(VIEWERS);
    return pickOne('who-sees', rng, { type: 'renacimiento-look', arts: [shown], viewers: [...VIEWERS], drawing: from[who] }, who, others(VIEWERS, who), art);
  });
}

export const DETAILS: readonly Detail[] = ['sol', 'nube', 'pajaro', 'cipres', 'puerta', 'bandera', 'flor'];
const LARGE: readonly Detail[] = ['sol', 'nube', 'cipres', 'bandera'];
const CHANGES: readonly Reading[] = [['la bandera', 'bandera'], ['el sol', 'sol'], ['la nube', 'nube'], ['la flor', 'flor']].map(([text, gone]) => ({ text: `ahora falta ${text}`, picture: { type: 'renacimiento-picture', gone: [gone as Detail], changed: [] } }));

/** Un cambio grande, dos, o tres entre los que siempre hay alguno pequeño. */
export function spotDifferenceQuiz(band: AgeBand, rng: Rng): Question[] {
  return distinctQuestions((i) => {
    if (band === 'big' && i === 2) return reading('spot-difference', band, rng, CHANGES);
    const chosen = band === 'small' ? [rng.pick(LARGE)] : band === 'medium' ? some(rng, DETAILS, 2) : ['pajaro' as Detail, ...some(rng, others(DETAILS, 'pajaro'), 2)];
    // La puerta no se quita: cambia de color.
    const gone = chosen.filter((d) => d !== 'puerta').sort();
    const changed = chosen.filter((d) => d === 'puerta');
    const ids = chosen.map((d) => DETAILS.indexOf(d));
    return {
      kind: 'spot-difference',
      prompt: { layout: 'spot-difference', items: [{ type: 'renacimiento-picture', gone, changed }], scene: { kind: 'spot-difference', gone, changed } },
      options: inScene(DETAILS.map((detail): Visual => ({ type: 'renacimiento-detail', detail }))),
      answer: band === 'small' ? { form: 'choice', correct: ids } : { form: 'multi', targets: ids, ordered: false },
      hint: 'count-up',
    };
  });
}
