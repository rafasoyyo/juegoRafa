/**
 * Escalera de fallos de un reto del recorrido (`docs/MUNDO-2.md`): común a las tres mecánicas.
 * TypeScript puro.
 */

/**
 * Qué pasa al golpear un bloque: `correct` (resuelto), `wobble` (1.er fallo), `count-up` (2.º fallo)
 * o `solved-by-lalo` (3.er fallo: Lalo lo resuelve). `ignored` si el reto ya estaba resuelto.
 */
export type ChallengeEvent = 'correct' | 'wobble' | 'count-up' | 'solved-by-lalo' | 'ignored';

export const FAILS_UNTIL_LALO = 3;

export interface ChallengeRun {
  readonly correct: number;
  fails: number;
  solved: boolean;
  /** Resuelto con el primer golpe. */
  firstTry: boolean;
}

export function startChallenge(correct: number): ChallengeRun {
  return { correct, fails: 0, solved: false, firstTry: false };
}

export function hitBlock(run: ChallengeRun, index: number): ChallengeEvent {
  if (run.solved) return 'ignored';
  return index === run.correct ? passRun(run) : failRun(run);
}

/** La respuesta entera es buena. */
export function passRun(run: ChallengeRun): ChallengeEvent {
  if (run.solved) return 'ignored';
  run.firstTry = run.fails === 0;
  run.solved = true;
  return 'correct';
}

/** La respuesta entera es mala: un fallo, aunque haya llevado varios golpes. */
export function failRun(run: ChallengeRun): ChallengeEvent {
  if (run.solved) return 'ignored';
  run.fails += 1;
  if (run.fails >= FAILS_UNTIL_LALO) {
    run.solved = true;
    return 'solved-by-lalo';
  }
  return run.fails === 1 ? 'wobble' : 'count-up';
}

/**
 * Manera de responder golpeando bloques (spec `course-challenges`). Los bloques se nombran por su índice.
 * - `uno`: un golpe responde.
 * - `orden`: los golpes forman una secuencia, que se comprueba al completarla.
 * - `suma`: cada golpe añade lo que vale su bloque; pasarse es fallar. Con `maxHits`, también lo es
 *   gastar todos los golpes sin llegar (pagar con el menor número de monedas).
 */
export type AnswerRule =
  | { mode: 'uno'; correct: number }
  | { mode: 'orden'; sequence: readonly number[] }
  | { mode: 'suma'; amounts: readonly number[]; target: number; maxHits?: number };

/** `partial`: falta algún golpe. `ignored`: el golpe no cuenta. */
export type AnswerResult = 'right' | 'wrong' | 'partial' | 'ignored';

/** Lo que llevan sumado los golpes `hits`. */
export function sumOf(amounts: readonly number[], hits: readonly number[]): number {
  return hits.reduce((sum, i) => sum + (amounts[i] ?? 0), 0);
}

/** Qué pasa al golpear el bloque `index` cuando ya se han golpeado `hits`. */
export function judge(rule: AnswerRule, hits: readonly number[], index: number): AnswerResult {
  if (rule.mode === 'uno') return index === rule.correct ? 'right' : 'wrong';
  if (rule.mode === 'orden') {
    const { sequence } = rule;
    // Si nada se repite, volver a dar al mismo bloque es un descuido, no una respuesta.
    if (hits.includes(index) && new Set(sequence).size === sequence.length) return 'ignored';
    if (hits.length + 1 < sequence.length) return 'partial';
    return sequence.every((s, i) => s === (i < hits.length ? hits[i] : index)) ? 'right' : 'wrong';
  }
  const sum = sumOf(rule.amounts, hits) + (rule.amounts[index] ?? 0);
  if (sum === rule.target) return 'right';
  return sum > rule.target || hits.length + 1 >= (rule.maxHits ?? Infinity) ? 'wrong' : 'partial';
}

/**
 * Golpes que faltan para acertar desde `hits`: lo que hace Lalo. Al sumar, los menos posibles y los
 * mayores primero. Vacío si desde ahí ya no se puede.
 */
export function solution(rule: AnswerRule, hits: readonly number[] = []): number[] {
  if (rule.mode === 'uno') return [rule.correct];
  if (rule.mode === 'orden') return hits.every((h, i) => h === rule.sequence[i]) ? rule.sequence.slice(hits.length) : [];
  const left = rule.target - sumOf(rule.amounts, hits);
  if (left <= 0) return [];
  // `best[n]`: los golpes que suman n.
  const best: (number[] | undefined)[] = [[]];
  for (let n = 1; n <= left; n++) {
    rule.amounts.forEach((a, i) => {
      const before = a > 0 ? best[n - a] : undefined;
      if (before && (!best[n] || before.length + 1 < best[n]!.length)) best[n] = [...before, i];
    });
  }
  const found = (best[left] ?? []).sort((a, b) => rule.amounts[b]! - rule.amounts[a]!);
  return hits.length + found.length <= (rule.maxHits ?? Infinity) ? found : [];
}

/** Recuento del nivel: los de demostración no cuentan. */
export interface ChallengeTally {
  firstTry: number;
  total: number;
}

export function tally(runs: readonly { run: ChallengeRun; demo: boolean }[]): ChallengeTally {
  const counted = runs.filter((r) => !r.demo);
  return { firstTry: counted.filter((r) => r.run.solved && r.run.firstTry).length, total: counted.length };
}
