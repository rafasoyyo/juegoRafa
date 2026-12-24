/** Pasos de un final y cuándo empieza cada uno. TypeScript puro (sin Phaser). */

export interface FinaleStep {
  /** Lo que dura hasta el paso siguiente, en ms. */
  ms: number;
  /** Presenta el mundo siguiente: se omite si en esta versión no se puede abrir. */
  next?: boolean;
  run(): void;
}

/** Lo que tarda en irse la viñeta y lo que se espera a que se haya ido, en ms. */
export const FINALE_OUT_MS = 380;
export const FINALE_END_MS = 400;

/** Los pasos que se ven, con su momento de inicio, y el del cierre (`out`). */
export function finaleTimeline(steps: readonly FinaleStep[], hasNext: boolean): { steps: { at: number; run(): void }[]; out: number } {
  let t = 0;
  const shown = steps.filter((s) => hasNext || !s.next).map((s) => {
    const at = t;
    t += s.ms;
    return { at, run: () => s.run() };
  });
  return { steps: shown, out: t };
}
