/**
 * Los 12 signos del mundo de los egipcios (`docs/MUNDO-5.md`). Son un repertorio propio y cerrado: no son
 * jeroglíficos reales ni forman palabras. Cada signo significa siempre el dibujo de su mismo nombre.
 * TypeScript puro.
 */

export const SIGNS = ['sol', 'agua', 'ave', 'ojo', 'pan', 'barca', 'junco', 'estrella', 'mano', 'casa', 'pez', 'flor'] as const;
export type Sign = (typeof SIGNS)[number];
