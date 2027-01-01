/**
 * Cuentas y lectura en la bandera (spec `flag-quiz`): qué admite cada mundo, la pista que las enseña con
 * dibujos y la comprobación de que una prueba cumple los límites de su mundo y su franja.
 */

import { isGrouped, MAX_GROUPED, resultOf, sizeOf, TABLES, type OperationVisual, type SkillBand } from './sums';
import type { AgeBand, Question, Visual } from './types';
import { syllableCount, wordCount, type WordVisual } from './words';

/** Lo que un mundo admite en la tercera pregunta de sus pruebas (`WorldDef.quizSkills`). */
export interface QuizSkills {
  /** Sumas y restas, o además grupos iguales y repartos exactos. */
  sums: 'add' | 'multiply';
  /** Palabras sueltas en mayúsculas, o palabras y frases en minúscula. */
  reading: 'words' | 'sentences';
  /** Tope de las sumas y restas de cada franja. */
  max: Readonly<Record<SkillBand, number>>;
}

/** Palabras de una frase como mucho. */
export const MAX_SENTENCE_WORDS = 5;

type SkillVisual = OperationVisual | WordVisual;

/** Cuentas y palabras que hay en cualquier parte de un dato: el modelo, las respuestas o la escena de una vista propia. */
function skillVisuals(data: unknown): SkillVisual[] {
  if (typeof data !== 'object' || data === null) return [];
  const type = (data as { type?: unknown }).type;
  const own = type === 'operation' || type === 'word' ? [data as SkillVisual] : [];
  return [...own, ...Object.values(data).flatMap(skillVisuals)];
}

/** Si la pregunta es de cuentas o de lectura. */
export function hasSkill(q: Question): boolean {
  return skillVisuals([q.prompt, q.options]).length > 0;
}

/**
 * La pregunta de una prueba que entra en un repaso o en el castillo: la primera o, si es la última de
 * todas, la de cuentas o de lectura cuando la prueba la tiene.
 */
export function reviewQuestion(questions: readonly Question[], last: boolean): Question[] {
  const q = (last ? questions.find(hasSkill) : questions.find((x) => !hasSkill(x))) ?? questions[0];
  return q ? [q] : [];
}

function revealVisual(v: Visual): Visual {
  if (v.type === 'operation') return { ...v, help: true };
  if (v.type === 'word') return { ...v, show: true };
  return v;
}

/** La pregunta con la pista `reveal` a la vista: las cosas de cada cuenta y el dibujo de cada palabra. */
export function revealQuestion(q: Question): Question {
  return {
    ...q,
    prompt: { ...q.prompt, items: q.prompt.items.map(revealVisual) },
    options: q.options.map((o) => ({ ...o, visual: revealVisual(o.visual) })),
  };
}

function operationProblems(v: OperationVisual, band: SkillBand, skills: QuizSkills): string[] {
  const name = `la cuenta ${v.op} ${v.a}, ${v.b}`;
  const out: string[] = [];
  const result = resultOf(v);
  if (![v.a, v.b, result].every((n) => Number.isInteger(n) && n >= 0) || v.b === 0) out.push(`${name}: sin negativos ni resto`);
  if (isGrouped(v.op)) {
    if (skills.sums !== 'multiply') out.push(`${name}: el mundo solo admite sumas y restas`);
    if (!TABLES.some((t) => t === v.b || (v.op === 'mul' && t === v.a))) out.push(`${name}: fuera de las tablas`);
    if (sizeOf(v) > MAX_GROUPED[band]) out.push(`${name}: pasa de ${MAX_GROUPED[band]}`);
    if (band === 'medium' && v.show !== 'things') out.push(`${name}: de 5 a 6 años, sin × ni ÷`);
  } else {
    if (sizeOf(v) > skills.max[band]) out.push(`${name}: pasa de ${skills.max[band]}`);
    if (band === 'medium' && v.show !== 'both') out.push(`${name}: de 5 a 6 años, con las cosas junto a los signos`);
  }
  if (band === 'big' && v.show === 'things') out.push(`${name}: de 7 a 8 años, con signos`);
  return out;
}

function wordProblems(v: WordVisual, band: SkillBand, skills: QuizSkills): string[] {
  const name = `«${v.text}»`;
  const out: string[] = [];
  const words = wordCount(v.text);
  const sentences = skills.reading === 'sentences';
  const maxWords = sentences && band === 'big' ? MAX_SENTENCE_WORDS : 1;
  if (words > maxWords) out.push(`${name}: ${maxWords === 1 ? 'solo palabras sueltas' : `más de ${maxWords} palabras`}`);
  if (sentences) {
    // Una frase puede empezar por mayúscula.
    const rest = words > 1 ? v.text.slice(1) : v.text;
    if (rest !== rest.toLocaleLowerCase('es')) out.push(`${name}: en minúscula`);
  } else {
    const max = band === 'big' ? 3 : 2;
    if (v.text !== v.text.toLocaleUpperCase('es')) out.push(`${name}: en mayúsculas`);
    if (syllableCount(v.text) > max) out.push(`${name}: más de ${max} sílabas`);
  }
  if (band === 'big' && v.show) out.push(`${name}: de 7 a 8 años, el dibujo solo con la pista`);
  return out;
}

/** Si en el modelo se ve algún dibujo además de palabras (o la pregunta tiene su propia escena). */
function hasDrawing(q: Question): boolean {
  return q.prompt.scene !== undefined || q.prompt.items.some((v) => v.type !== 'word' || v.show);
}

/**
 * Lo que una prueba (o las preguntas de un castillo) incumple de la regla de cuentas y lectura, en frases
 * para la prueba automática. `skills` es lo que admite su mundo; sin él, nada.
 */
export function skillProblems(questions: readonly Question[], band: AgeBand, skills: QuizSkills | undefined): string[] {
  return questions.flatMap((q, i) => {
    const found = skillVisuals([q.prompt, q.options]);
    if (found.length === 0) return [];
    const at = (text: string): string => `${q.kind}, pregunta ${i + 1}: ${text}`;
    if (!skills) return [at('el mundo no admite cuentas ni lectura')];
    if (band === 'small') return [at('de 3 a 4 años no hay cuentas ni palabras')];
    const out: string[] = [];
    if (i !== questions.length - 1) out.push('solo la última puede ser de cuentas o de lectura');
    if (new Set(found.map((v) => v.type)).size > 1) out.push('mezcla cuentas y lectura');
    if (q.hint !== 'reveal') out.push('su pista tiene que ser `reveal`');
    if (band === 'medium' && found.some((v) => v.type === 'word') && !hasDrawing(q)) out.push('de 5 a 6 años, las palabras van junto a un dibujo');
    for (const v of found) out.push(...(v.type === 'word' ? wordProblems(v, band, skills) : operationProblems(v, band, skills)));
    return out.map(at);
  });
}
