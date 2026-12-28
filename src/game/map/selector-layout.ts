/**
 * Medidas del selector de mundos del mapa. Si caben todos los botones, es un panel centrado; si no, una fila
 * de lado a lado de la pantalla que se desliza y siempre deja medio botón a la vista en el borde.
 * TypeScript puro (sin Phaser).
 */

export const SELECTOR = { button: 150, height: 96, gap: 12, pad: 12 } as const;
/** Lo que hay que mover el dedo para que un toque pase a ser un arrastre, en px. */
export const SELECTOR_DRAG_PX = 8;
/** Hueco mínimo entre el panel y cada borde de la pantalla cuando caben todos. */
const SIDE = 24;

export interface SelectorLayout {
  /** Ancho de todos los botones con sus márgenes. */
  contentW: number;
  /** De un botón al siguiente. */
  step: number;
  /** Borde izquierdo del panel en la pantalla. */
  left: number;
  /** Desplazamiento máximo; 0 si caben todos. */
  maxScroll: number;
}

export function selectorLayout(count: number, width: number): SelectorLayout {
  const { button, gap, pad } = SELECTOR;
  const fit = pad * 2 + count * button + (count - 1) * gap;
  if (fit <= width - SIDE * 2) return { contentW: fit, step: button + gap, left: (width - fit) / 2, maxScroll: 0 };
  // El hueco crece un poco para que el borde de la pantalla caiga en la mitad de un botón.
  const first = pad + button / 2;
  const whole = Math.max(1, Math.floor((width - first) / (button + gap)));
  const step = (width - first) / whole;
  const contentW = pad * 2 + button + (count - 1) * step;
  return { contentW, step, left: 0, maxScroll: Math.max(0, contentW - width) };
}

/** Centro del botón `i` dentro de la fila, sin desplazar. */
export function buttonX(layout: SelectorLayout, i: number): number {
  return SELECTOR.pad + SELECTOR.button / 2 + i * layout.step;
}

export function clampScroll(layout: SelectorLayout, x: number): number {
  return Math.min(Math.max(x, 0), layout.maxScroll);
}

/** Parada más cercana: un botón entero a la izquierda y medio a la derecha, o el final de la fila. */
export function snapScroll(layout: SelectorLayout, x: number): number {
  const at = clampScroll(layout, x);
  const stop = clampScroll(layout, Math.round(at / layout.step) * layout.step);
  return layout.maxScroll - at < Math.abs(stop - at) ? layout.maxScroll : stop;
}

/** Desplazamiento que deja el botón `i` lo más centrado posible. */
export function scrollToButton(layout: SelectorLayout, i: number, width: number): number {
  return snapScroll(layout, buttonX(layout, i) - width / 2);
}
