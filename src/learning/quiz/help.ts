/**
 * Qué hace un toque en una respuesta mientras Lalo ayuda (la demostración o la pista). TypeScript puro.
 * La regla está en la spec `flag-quiz`, «Responder corta la ayuda».
 */

/** Tras un fallo (y al salir una pregunta) los toques no cuentan este rato, para que tocar seguido no gaste intentos. */
export const HELP_SHIELD_MS = 500;

export interface HelpState {
  /** Tiempo desde el fallo, o desde que salió la pregunta. */
  sinceMs: number;
  /** La ayuda enseña algo sin lo que no se puede responder (el teleférico) o la propia solución (las cartas boca arriba). */
  locked: boolean;
  /** La opción tocada está apagada o ya usada: su toque no hace nada. */
  spent: boolean;
}

/** Si el toque corta la ayuda y cuenta como respuesta; si no, se ignora y la ayuda sigue. */
export function answersDuringHelp(h: HelpState): boolean {
  return !h.locked && !h.spent && h.sinceMs >= HELP_SHIELD_MS;
}
