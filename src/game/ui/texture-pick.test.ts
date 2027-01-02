import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { fixTexturePick, pickNearest } from './texture-pick';

const SOURCE = readFileSync('node_modules/phaser/src/renderer/webgl/shaders/src/GetTexture.glsl', 'utf8');

describe('elección de textura de Phaser', () => {
  it('el sombreador de esta versión compara con «==», y el arreglo lo cambia en todas partes', () => {
    // Si falla al subir de versión, mira si Phaser ya lo ha arreglado y quita este archivo.
    expect(SOURCE).toContain('outTexDatum ==');
    const fixed = pickNearest(SOURCE);
    expect(fixed).not.toContain('outTexDatum ==');
    expect(fixed).toContain('abs(outTexDatum - 0.0) < 0.5');
    expect(fixed).toContain('abs(outTexDatum - float(INDEX)) < 0.5');
  });

  it('solo toca el sombreador de los puntos, y no cambia otros', () => {
    const made: string[][] = [];
    const renderer = { createProgram: (v: string, f: string) => made.push([v, f]) };
    fixTexturePick(renderer);
    renderer.createProgram('outTexDatum == 0.0', 'outTexDatum == 0.0');
    renderer.createProgram('a', 'b == 0.0');
    expect(made).toEqual([['outTexDatum == 0.0', 'abs(outTexDatum - 0.0) < 0.5'], ['a', 'b == 0.0']]);
  });
});
