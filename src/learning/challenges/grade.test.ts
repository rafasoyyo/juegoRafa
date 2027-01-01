import { describe, expect, it } from 'vitest';
import { gradeAt } from './grade';

const grades = (first: number): number[] => Array.from({ length: 13 - first }, (_, i) => gradeAt(first, first + i));

describe('gradeAt', () => {
  it('1 en el primer nivel del reto, 3 desde el 10 y 2 en los demás', () => {
    expect(grades(1)).toEqual([1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3]);
    expect(grades(7)).toEqual([1, 2, 2, 3, 3, 3]);
  });

  it('un reto que llega en el 9 no pasa del 1 al 3: el 3 empieza en el 11', () => {
    expect(grades(9)).toEqual([1, 2, 3, 3]);
  });
});
