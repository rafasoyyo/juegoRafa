/**
 * Preguntas de cuentas para la tercera de una prueba de la bandera (spec `flag-quiz`, «Cuentas en los
 * mundos 4 a 12»): sumas y restas, y en los mundos que lo admiten, grupos iguales y repartos exactos.
 */

import { numberChoices } from './helpers';
import type { Rng } from './rng';
import { toOptions, type AgeBand, type Operator, type Question, type QuizKind, type Visual } from './types';

/** Franjas con cuentas: los pequeños no tienen. */
export type SkillBand = Exclude<AgeBand, 'small'>;

export type OperationVisual = Extract<Visual, { type: 'operation' }>;

/** Tablas de multiplicar que se usan. */
export const TABLES = [2, 3, 4, 5, 10] as const;

/** Cosas que hay como mucho en grupos y repartos: las que caben dibujadas en la pista. */
export const MAX_GROUPED: Readonly<Record<SkillBand, number>> = { medium: 10, big: 30 };

/** Una cuenta: `a` + `b`, `a` − `b`, `a` grupos de `b` cosas o `a` cosas entre `b`. */
export interface Operation {
  op: Operator;
  a: number;
  b: number;
}

export function resultOf({ op, a, b }: Operation): number {
  switch (op) {
    case 'add':
      return a + b;
    case 'sub':
      return a - b;
    case 'mul':
      return a * b;
    case 'div':
      return a / b;
  }
}

/** Todas las cosas que intervienen en la cuenta: el número más grande que hay que contar. */
export function sizeOf(o: Operation): number {
  return o.op === 'add' || o.op === 'mul' ? resultOf(o) : o.a;
}

/** Si la cuenta es de grupos o repartos. */
export function isGrouped(op: Operator): boolean {
  return op === 'mul' || op === 'div';
}

/** Parejas de factores (de 2 a 10, con al menos uno de las tablas) cuyo producto no pasa de `max`. */
function factorPairs(max: number): [number, number][] {
  const out: [number, number][] = [];
  for (let a = 2; a <= 10; a++) {
    for (let b = 2; b <= 10; b++) {
      if (a * b <= max && TABLES.some((t) => t === a || t === b)) out.push([a, b]);
    }
  }
  return out;
}

/**
 * Una cuenta al azar. `max` es el tope del mundo para sumar y restar (`quizSkills.max` de su franja); los
 * grupos y repartos tienen el suyo (`MAX_GROUPED`). Los mayores no sacan las cuentas más pequeñas.
 */
export function makeOperation(rng: Rng, op: Operator, band: SkillBand, max: number): Operation {
  if (isGrouped(op)) {
    const cap = MAX_GROUPED[band];
    if (op === 'mul') {
      const [a, b] = rng.pick(factorPairs(cap));
      return { op, a, b };
    }
    // Se reparte entre un número de las tablas.
    const [b, each] = rng.pick(factorPairs(cap).filter(([d]) => TABLES.some((t) => t === d)));
    return { op, a: b * each, b };
  }
  const total = rng.int(band === 'big' ? Math.floor(max / 2) + 1 : Math.min(3, max), max);
  const part = rng.int(1, total - 1);
  return op === 'add' ? { op, a: part, b: total - part } : { op, a: total, b: part };
}

/** Qué se ve desde el principio: los medianos, las cosas (con los signos + y −, nunca × ni ÷); los mayores, solo la cuenta. */
export function operationVisual(o: Operation, band: SkillBand, thing: Visual): OperationVisual {
  const show = band === 'big' ? 'signs' : isGrouped(o.op) ? 'things' : 'both';
  return { type: 'operation', ...o, thing, show };
}

/** Pregunta con la cuenta arriba y los resultados abajo, en cifras. */
export function operationQuestion(kind: QuizKind, band: SkillBand, rng: Rng, o: Operation, thing: Visual): Question {
  const right = resultOf(o);
  const values = numberChoices(rng, right, band === 'big' ? 4 : 3, 1, Math.max(sizeOf(o), right + 3));
  const options = toOptions(values.map((value): Visual => ({ type: 'digit', value })));
  return {
    kind,
    prompt: { layout: 'picture', items: [operationVisual(o, band, thing)] },
    options,
    answer: { form: 'choice', correct: options.filter((x) => values[x.id] === right).map((x) => x.id) },
    hint: 'reveal',
  };
}
