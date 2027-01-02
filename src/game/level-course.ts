/**
 * Constantes geométricas comunes a todos los niveles. Los recorridos de cada nivel están en
 * `content/levels/<mundo>/` (ver `src/game/levels/` y `src/game/worlds/`). TypeScript puro.
 */

// Recorrido y físicas de la fase 0 escalados ×3,2 (de 225 a 720 px de alto).
export const SCALE = 3.2;
export const GROUND_TOP = 620;
export const BLOCK_SIZE = 84;

/** Física del zorro (px/s y px/s²): gravedad del mundo, impulso del salto y velocidad máxima. */
export const GRAVITY = 900 * SCALE;
export const JUMP_SPEED = 330 * SCALE;
/** Salto variable: al soltar el botón, mientras sube a más de esta velocidad (px/s), se frena por este factor en cada fotograma. */
export const VARIABLE_JUMP_MIN = 140 * SCALE;
export const VARIABLE_JUMP_CUT = 0.6;
export const MAX_VELOCITY = { x: 300 * SCALE, y: 600 * SCALE } as const;
/** Margen para saltar aunque Rufo ya haya dejado el borde, en ms. */
export const COYOTE_MS = 100;
/** Impulso vertical del brinco de un pinchazo (enemigo o pinchos). */
export const KNOCK_VY = 0.8 * JUMP_SPEED;
/**
 * Grosor del cuerpo físico de una plataforma: más que lo que cae el zorro en un paso de física a
 * velocidad máxima (ver `physics-steps.ts`), para que nunca la atraviese al caer.
 */
export const PLATFORM_BODY = 40;
