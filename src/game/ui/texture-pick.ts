/**
 * Arreglo del sombreador de Phaser 4.2: al dibujar varias texturas a la vez, cada punto elige la suya comparando con
 * `==` un número que la GPU ha interpolado. En una imagen girada ese número puede llegar como 1,9999 en vez de 2 y el
 * punto se queda sin pintar: la imagen sale recortada. Aquí se compara con margen. TypeScript puro (sin Phaser).
 */

/** Código del sombreador con la textura elegida por cercanía. El que no elige textura queda igual. */
export function pickNearest(source: string): string {
  return source.replace(/outTexDatum == (float\(\w+\)|[\d.]+)/g, 'abs(outTexDatum - $1) < 0.5');
}

interface ProgramMaker {
  createProgram(vertex: string, fragment: string): unknown;
}

/** Lo aplica a todos los programas que cree `renderer` (el prototipo de `WebGLRenderer`). Antes de crear el juego. */
export function fixTexturePick(renderer: ProgramMaker): void {
  const { createProgram } = renderer;
  renderer.createProgram = function (this: ProgramMaker, vertex, fragment) {
    return createProgram.call(this, vertex, pickNearest(fragment));
  };
}
