/**
 * La cámara de los recuerdos (`docs/MUNDO-12.md`, «Decisiones»): al tocar su botón saltando sale una foto de Rufo en la
 * época del nivel. Es un dibujo del juego: no usa la cámara del dispositivo ni guarda nada. En el JSON, `"fotos": [{
 * "x": 40, "recuerdo": 3 }]`. TypeScript puro.
 */

import { feature } from '../../features/feature';

export interface PhotoSpot {
  /** Centro de la cámara, en baldosas; el marco queda a su derecha. */
  x: number;
  /** Del 1 al 12. */
  recuerdo: number;
}

const LEFT = 0.8;
const RIGHT = 2.6;
/** Base del botón sobre el suelo, en px: de pie no se toca; con un salto, sí. */
export const SHUTTER_UP = 206;
export const SHUTTER_HALF = 46;

export const photoSpots = feature<PhotoSpot[]>({
  parse: (json, read) => read.list(json, 'fotos', ['x', 'recuerdo']),
  zones: (data) => data.map((c, i) => ({ name: `fotos[${i}]`, from: c.x - LEFT, to: c.x + RIGHT })),
  validate(data, level) {
    const errors: { where: string; problem: string }[] = [];
    data.forEach((c, i) => {
      const err = (problem: string): void => void errors.push({ where: `fotos[${i}]`, problem });
      if (!Number.isInteger(c.recuerdo) || c.recuerdo < 1 || c.recuerdo > 12) err(`no hay recuerdo ${c.recuerdo} (de 1 a 12)`);
      const hits = (from: number, to: number): boolean => from < c.x + RIGHT && to > c.x - LEFT;
      for (const s of level.steps) if (hits(s.x, s.x + s.width)) err(`está sobre el escalón de ${s.x}`);
      for (const z of level.spikes) if (hits(z.x - 1, z.x + z.width + 1)) err(`está junto al foso de ${z.x}`);
      for (const p of level.platforms) if (hits(p.x, p.x + p.width)) err(`choca con la plataforma de ${p.x}`);
      for (const b of level.blocks) if (hits(b.x - 0.6, b.x + 0.6)) err(`choca con el bloque de ${b.x}`);
    });
    return errors;
  },
});
