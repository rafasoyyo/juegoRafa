/** Dibujo de la novedad de ejemplo (`data.ts`): cada muelle se aplasta cuando el zorro lo pisa. */

import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece } from '../../ui/bake';
import { featureView } from '../feature-view';
import type { Spring } from './data';

const H = 14;

export const springsView = featureView<Spring[]>((host, data) => {
  const mats = data.map((s) => {
    const w = s.width * TILE;
    const g = host.scene.add.graphics().setDepth(4);
    g.fillStyle(0xe8604c).fillRoundedRect(0, -H, w, H, H / 2);
    return { from: s.x * TILE, to: s.x * TILE + w, image: bakePiece(host.scene, g.setPosition(s.x * TILE, GROUND_TOP), { x: 0, y: -H, width: w, height: H }) };
  });
  return {
    update() {
      for (const m of mats) m.image.setScale(1, host.grounded && host.fox.x >= m.from && host.fox.x < m.to ? 0.5 : 1);
    },
  };
});
