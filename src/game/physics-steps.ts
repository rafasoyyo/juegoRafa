/**
 * Reparto de un fotograma en pasos cortos de física. Con un solo paso, un parón mientras Rufo cae lo
 * metería dentro del suelo o al otro lado de una plataforma. TypeScript puro.
 */

/**
 * Paso más largo (ms): a velocidad máxima, Rufo cae menos que el grosor de una plataforma. Es algo más
 * que un fotograma a 60 Hz, para que ahí siga habiendo un paso por fotograma.
 */
export const MAX_STEP_MS = 20;

/** En cuántos pasos iguales se reparte un fotograma de `delta` ms (al menos uno). */
export function stepCount(delta: number): number {
  return Math.max(1, Math.ceil(delta / MAX_STEP_MS));
}
