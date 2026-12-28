/**
 * Grado de un reto del recorrido (spec `course-challenges`): lo parecidas que son las respuestas malas a la
 * buena. No cambia los límites de la edad, el número de opciones ni las pistas.
 */

/** 1: se distinguen a simple vista. 3: se parecen a la buena. */
export type Grade = 1 | 2 | 3;

/** Grado de los retos del castillo. */
export const CASTLE_GRADE: Grade = 2;

/** Primer nivel con retos de grado 3. */
const TOP_FROM = 10;
/** Un reto pasa al menos un nivel en el grado 2 antes de llegar al 3. */
const LEVELS_TO_TOP = 2;

/** Grado en el nivel `level` de un reto que sale por primera vez en el `first`. */
export function gradeAt(first: number, level: number): Grade {
  if (level <= first) return 1;
  return level >= Math.max(TOP_FROM, first + LEVELS_TO_TOP) ? 3 : 2;
}
