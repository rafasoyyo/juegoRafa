/**
 * Grado de un reto del recorrido (spec `course-challenges`): lo parecidas que son las respuestas malas a la
 * buena. No cambia los límites de la edad, el número de opciones ni las pistas.
 */

/** 1: se distinguen a simple vista. 3: se parecen a la buena. */
export type Grade = 1 | 2 | 3;

/** Grado de los retos del castillo. */
export const CASTLE_GRADE: Grade = 2;

/**
 * `wrong` en el orden en que conviene usarlas en el grado `grade`: en el 1, primero las más lejanas de la buena
 * según `distance`; en el 3, las más cercanas; en el 2, como vengan. Los empates conservan su orden.
 */
export function byGrade<T>(wrong: readonly T[], distance: (t: T) => number, grade: Grade): T[] {
  if (grade === 2) return [...wrong];
  const sign = grade === 1 ? -1 : 1;
  return [...wrong].sort((a, b) => sign * (distance(a) - distance(b)));
}

/** Primer nivel con retos de grado 3. */
const TOP_FROM = 10;
/** Un reto pasa al menos un nivel en el grado 2 antes de llegar al 3. */
const LEVELS_TO_TOP = 2;

/** Grado en el nivel `level` de un reto que sale por primera vez en el `first`. */
export function gradeAt(first: number, level: number): Grade {
  if (level <= first) return 1;
  return level >= Math.max(TOP_FROM, first + LEVELS_TO_TOP) ? 3 : 2;
}
