/** Números egipcios simplificados: un palito vale 1 y un asa, 10. Reparto en el dibujo; TypeScript puro. */

/** Un signo del número. (x, y) es su centro, respecto al centro del número. */
export interface Mark {
  /** Lo que vale: 10, un asa; 1, un palito. */
  value: 1 | 10;
  x: number;
  y: number;
  h: number;
}

/** Ancho de un asa según su alto. */
export const HANDLE_W = 0.62;
const STICK_STEP = 0.27;
const GAP = 0.2;
/** Con más de cinco palitos van en dos filas. */
const ROW = 5;

/** Los signos de `n`, de izquierda a derecha y de arriba abajo, en un renglón de `h` de alto, y el ancho que ocupan. */
export function numeral(n: number, h: number): { marks: Mark[]; width: number } {
  const tens = Math.floor(n / 10);
  const units = n % 10;
  const handle = h * HANDLE_W;
  const gap = h * GAP;
  const step = h * STICK_STEP;
  const cols = Math.min(units, ROW);
  const tensW = tens * handle + Math.max(0, tens - 1) * gap;
  const unitsW = cols * step;
  const width = tensW + (tens && units ? gap : 0) + unitsW;
  const marks: Mark[] = [];
  for (let i = 0; i < tens; i++) marks.push({ value: 10, x: -width / 2 + handle / 2 + i * (handle + gap), y: 0, h });
  const from = width / 2 - unitsW + step / 2;
  const rows = units > ROW ? 2 : 1;
  const stickH = rows === 1 ? h : h * 0.45;
  for (let i = 0; i < units; i++) {
    const row = Math.floor(i / ROW);
    marks.push({ value: 1, x: from + (i % ROW) * step, y: rows === 1 ? 0 : (row - 0.5) * (h - stickH), h: stickH });
  }
  return { marks, width };
}

/** Los diez palitos en los que se abre un asa: dos filas de cinco en su mismo sitio. */
export function openHandle(mark: Mark): Mark[] {
  const w = mark.h * HANDLE_W;
  const h = mark.h * 0.45;
  return Array.from({ length: 10 }, (_, i) => ({ value: 1 as const, x: mark.x + ((i % ROW) - 2) * (w / ROW), y: mark.y + (i < ROW ? -1 : 1) * ((mark.h - h) / 2), h }));
}
