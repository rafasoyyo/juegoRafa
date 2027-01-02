import { expect, it } from 'vitest';
import { BOOK, drawingAt, fullBook, PAGES } from './notebook';

it('cada nivel tiene su sitio en el cuaderno, dentro de su página y sin pisar a otro', () => {
  const spots = Array.from({ length: PAGES }, (_, i) => drawingAt(i + 1)!);
  spots.forEach((a, i) => {
    expect(Math.sign(a.x)).toBe(i < 6 ? -1 : 1);
    expect(Math.abs(a.x) + BOOK.drawing / 2).toBeLessThanOrEqual(BOOK.w / 2);
    expect(Math.abs(a.x) - BOOK.drawing / 2).toBeGreaterThanOrEqual(0);
    expect(Math.abs(a.y) + BOOK.drawing / 2).toBeLessThanOrEqual(BOOK.h / 2);
    for (const b of spots.slice(i + 1)) expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))).toBeGreaterThan(BOOK.drawing * 0.95);
  });
  expect(drawingAt(0)).toBeUndefined();
  expect(drawingAt(13)).toBeUndefined();
});

it('está completo con los doce dibujos, sin contar repetidos', () => {
  const all = Array.from({ length: PAGES }, (_, i) => i + 1);
  expect(fullBook(all)).toBe(true);
  expect(fullBook([...all.slice(0, 11), 3])).toBe(false);
});
