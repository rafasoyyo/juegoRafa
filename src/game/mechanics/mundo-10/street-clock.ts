/**
 * Los relojes del camino (`docs/MUNDO-10.md`, «Decisiones»): un reloj de calle parado con una campana. Al tocarla
 * saltando, sus agujas van a la hora del nivel y da las campanadas. Solo se ve y se oye. En el JSON, `"relojes": [{
 * "x": 40, "hora": 3 }]`. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface StreetClock {
  /** Centro, en baldosas. */
  x: number;
  hora: number;
}

const SIDE = 0.8;
/** Alto de la boca de la campana sobre el suelo, en px: de pie no se toca; con un salto, sí. */
export const BELL_UP = 212;
export const BELL_HALF = 46;
/** Hora a la que están parados: ninguna en punto. */
export const STOPPED = { h: 10, m: 8 } as const;

export const streetClocks = feature<StreetClock[]>({
  parse: (json, read) => read.list(json, 'relojes', ['x', 'hora']),
  zones: (data) => data.map((c, i) => ({ name: `relojes[${i}]`, from: c.x - SIDE, to: c.x + SIDE })),
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((c, i) => {
      const err = (problem: string): void => void errors.push({ where: `relojes[${i}]`, problem });
      if (!Number.isInteger(c.hora) || c.hora < 1 || c.hora > 12) err(`da las ${c.hora} (de 1 a 12)`);
      const hits = (from: number, to: number): boolean => from < c.x + SIDE && to > c.x - SIDE;
      for (const s of level.steps) if (hits(s.x, s.x + s.width)) err(`está sobre el escalón de ${s.x}`);
      for (const z of level.spikes) if (hits(z.x - 1, z.x + z.width + 1)) err(`está junto al foso de ${z.x}`);
      for (const p of level.platforms) if (hits(p.x, p.x + p.width)) err(`choca con la plataforma de ${p.x}`);
      for (const b of level.blocks) if (hits(b.x - 0.6, b.x + 0.6)) err(`choca con el bloque de ${b.x}`);
    });
    return errors;
  },
});
