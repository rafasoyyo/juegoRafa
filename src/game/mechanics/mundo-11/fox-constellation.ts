/** La constelación de Rufo: 12 estrellas que dibujan su silueta, una por nivel. La comparten el mapa, el despegue y el final. TypeScript puro. */

/** Unidades del boceto: 268×150. La figura mira a la derecha; el orden es el de los niveles. */
export const FOX_STARS: readonly (readonly [number, number])[] = [
  [262, 62], [228, 36], [212, 4], [190, 38], [130, 56], [78, 70], [6, 26], [46, 104], [80, 146], [118, 104], [204, 146], [220, 92],
];
/** Cada estrella con la siguiente, y la última con la primera. */
export const FOX_LINES: readonly (readonly [number, number])[] = FOX_STARS.map((_, i) => [i, (i + 1) % FOX_STARS.length] as const);
/** El ojo: el sitio de la estrellita. */
export const FOX_EYE: readonly [number, number] = [230, 58];
export const FOX_SIZE = { w: 268, h: 150 } as const;
