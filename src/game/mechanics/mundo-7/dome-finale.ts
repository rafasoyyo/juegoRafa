/**
 * Final de los árabes (`docs/MUNDO-7.md`, «Cómo empieza y cómo acaba»): la última punta cierra la estrella y la luz
 * cruza la cúpula de colores; la sabia regala a Rufo un tablero de ajedrez. Si hay un mundo siguiente, el sol baja y
 * la sombra del caballo crece en la pared hasta dibujar un castillo.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { CLAY, COBALT, COBALT_DARK, COBALT_LIGHT, GOLD, GREEN, INK, LIGHT, paintFrieze, PLASTER, PLASTER_SHADE, poly, range, WHITE, WOOD, WOOD_DARK } from './art';
import { paintGap, paintHeart, paintPoint } from './star-goal-view';
import { POINTS } from './star-goal';

const FLOOR = 112;
const DUSK = 0xf2b27c;
/** La estrella de la cúpula. */
const STAR = { x: 0, y: -62, r: 104 } as const;

type G = Phaser.GameObjects.Graphics;

/** Tablero de ajedrez en perspectiva, con el borde de madera; (x, y) es el centro. */
function paintBoard(g: G, x: number, y: number, w: number, h: number): void {
  const lean = 0.78;
  const at = (u: number, v: number): { x: number; y: number } => ({ x: x + (u - 0.5) * w * (lean + (1 - lean) * v), y: y + (v - 0.5) * h });
  const quad = (u0: number, v0: number, u1: number, v1: number) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
  g.fillStyle(WOOD_DARK);
  poly(g, quad(-0.06, -0.1, 1.06, 1.1).map((p) => ({ x: p.x, y: p.y + 7 })));
  g.fillStyle(WOOD);
  poly(g, quad(-0.06, -0.1, 1.06, 1.1));
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 4; j++) {
      g.fillStyle((i + j) % 2 ? COBALT : WHITE);
      poly(g, quad(i / 6, j / 4, (i + 1) / 6, (j + 1) / 4));
    }
  }
}

/** Silueta de un castillo de `w` px de ancho con el pie en (0, 0). */
function paintCastle(g: G, w: number, color: number): void {
  const u = w / 100;
  const tower = (x: number, width: number, height: number): void => {
    g.fillStyle(color).fillRect(x * u, -height * u, width * u, height * u);
    for (let k = 0; k < 3; k++) g.fillRect((x - 1 + k * (width / 2 - 1)) * u, -(height + 6) * u, (width / 4) * u, 7 * u);
  };
  tower(-50, 20, 74);
  tower(30, 20, 74);
  tower(-12, 24, 98);
  g.fillStyle(color).fillRect(-34 * u, -46 * u, 68 * u, 46 * u);
  for (let k = 0; k < 6; k++) g.fillRect((-32 + k * 11.4) * u, -52 * u, 6 * u, 7 * u);
  // Un banderín en la torre más alta.
  g.fillRect(-0.8 * u, -122 * u, 1.6 * u, 24 * u);
  g.fillTriangle(0.8 * u, -122 * u, 0.8 * u, -111 * u, 15 * u, -116.5 * u);
}

export const domeFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  const layer = (into: Phaser.GameObjects.Container, draw: (g: G) => void): Phaser.GameObjects.Image => {
    const g = scene.add.graphics();
    draw(g);
    const img = bakePiece(scene, g, area);
    into.add(img);
    return img;
  };
  /** Dibujo de `width` px, con el pie en (x, y). */
  const stand = (into: Phaser.GameObjects.Container, key: string, x: number, y: number, width: number): Phaser.GameObjects.Image => {
    const img = scene.add.image(x, y, key).setOrigin(0.5, 1);
    img.setScale(width / img.width);
    into.add(img);
    return img;
  };
  const sparks = (into: Phaser.GameObjects.Container, x: number, y: number, n: number, tint: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 22, y, 'sparkle').setTint(tint).setScale(0.35);
      into.add(s);
      tween({ targets: s, y: y - 34 - (i % 3) * 14, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };
  const foot = { tl: 0, tr: 0, bl: 36, br: 36 };

  // 1. La cúpula por dentro, con el hueco de la última punta.
  const dome = scene.add.container(0, 0);
  card.add(dome);
  layer(dome, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(COBALT_DARK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    for (const [r, c] of [[170, 0x1d4890], [140, COBALT]] as const) g.fillStyle(c).fillCircle(STAR.x, STAR.y, Math.min(r, h / 2 + STAR.y));
    for (const k of range(24)) {
      const a = (k * Math.PI) / 12;
      g.fillStyle(COBALT_LIGHT).fillCircle(STAR.x + Math.cos(a) * 122, STAR.y + Math.sin(a) * 122, 3.5);
    }
    g.fillStyle(0x12264f).fillCircle(STAR.x, STAR.y, STAR.r + 4);
    for (let l = 1; l < POINTS; l++) paintPoint(g, l, STAR.r, STAR.x, STAR.y);
    paintGap(g, POINTS, STAR.r, STAR.x, STAR.y, WHITE, 0.35);
    paintHeart(g, STAR.r, STAR.x, STAR.y);
    paintFrieze(g, -w / 2, FLOOR - 52, w, 22);
    g.fillStyle(PLASTER).fillRoundedRect(-w / 2, FLOOR - 27, w, h / 2 - FLOOR + 27, foot);
    g.fillStyle(PLASTER_SHADE).fillRect(-w / 2, FLOOR - 27, w, 5);
  });
  // La luz: un haz por color, del centro de la cúpula al suelo.
  const light = layer(dome, (g) => {
    [COBALT_LIGHT, GREEN, GOLD, CLAY, COBALT_LIGHT, GREEN].forEach((c, k) => {
      const x = -250 + k * 100;
      g.fillStyle(c, 0.3);
      poly(g, [{ x: STAR.x - 26 + k * 10, y: STAR.y }, { x: STAR.x - 16 + k * 10, y: STAR.y }, { x: x + 52, y: FLOOR + 30 }, { x: x - 52, y: FLOOR + 30 }]);
      g.fillStyle(c, 0.5).fillEllipse(x, FLOOR + 32, 96, 24);
    });
  }).setAlpha(0);
  const pg = scene.add.graphics();
  paintPoint(pg, POINTS, STAR.r);
  const last = bakePiece(scene, pg, { x: -STAR.r, y: -STAR.r, width: 2 * STAR.r, height: 2 * STAR.r }).setPosition(STAR.x - 90, STAR.y + 120).setAngle(-70);
  dome.add(last);
  stand(dome, 'arabes-sabia', 120, FLOOR + 52, 66);
  const fox = drawFox(scene, -120, FLOOR + 50, 'idle', session.outfit, 86);
  dome.add(fox);

  // 2. El patio: la sabia y el tablero.
  const patio = scene.add.container(0, 0).setAlpha(0);
  card.add(patio);
  layer(patio, (g) => {
    g.fillStyle(0xbfe0e2).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(0xfbf1dc).fillRoundedRect(-w / 2, FLOOR - 30, w, h / 2 - FLOOR + 30, foot);
  });
  stand(patio, 'arabes-arcada-verde', -150, FLOOR - 26, 320);
  stand(patio, 'arabes-arcada-verde', 166, FLOOR - 26, 320);
  stand(patio, 'arabes-sabia', -176, FLOOR + 50, 84);
  const dancer = drawFox(scene, 176, FLOOR + 46, 'idle', session.outfit, 92);
  patio.add(dancer);
  const bg = scene.add.graphics();
  paintBoard(bg, 0, 0, 176, 74);
  const board = bakePiece(scene, bg, { x: -110, y: -60, width: 220, height: 120 }).setPosition(-130, 10).setScale(0);
  patio.add(board);
  const pieces = (['arabes-caballo', 'arabes-caballo-barro'] as const).map((key, k) => stand(patio, key, k ? 38 : -38, FLOOR + 16, 44).setAlpha(0));
  pieces[1]!.setFlipX(true);

  // 3. La pared a última hora: el caballo, su sombra y el castillo.
  const wall = scene.add.container(0, 0).setAlpha(0);
  card.add(wall);
  layer(wall, (g) => {
    g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(0xf8cf9a).fillCircle(60, -10, Math.min(170, h / 2 - 12));
    g.fillStyle(WOOD).fillRoundedRect(-w / 2, FLOOR - 6, w, h / 2 - FLOOR + 6, foot);
    g.fillStyle(WOOD_DARK).fillRect(-w / 2, FLOOR - 6, w, 7);
    paintBoard(g, -150, FLOOR + 32, 190, 44);
  });
  const glow = scene.add.circle(-w / 2 + 70, -h / 2 + 80, 34, LIGHT);
  wall.add(glow);
  const shade = stand(wall, 'arabes-caballo', 70, FLOOR - 4, 60).setTintMode(1).setTint(INK).setAlpha(0);
  const cg = scene.add.graphics();
  paintCastle(cg, 230, INK);
  const castle = bakePiece(scene, cg, { x: -130, y: -290, width: 270, height: 292 }).setPosition(70, FLOOR - 4).setAlpha(0).setScale(0.9);
  wall.add(castle);
  stand(wall, 'arabes-caballo', -150, FLOOR + 34, 62);

  const shadeScale = shade.scaleX;
  return [
    { ms: 400, run: () => {} },
    // 1: la última punta sube girando a su sitio…
    {
      ms: 1300,
      run: () => {
        tween({ targets: last, x: STAR.x, y: STAR.y, angle: 0, duration: 900, ease: 'Back.easeInOut' });
        at(900, () => {
          audio.sfx('stone');
          sparks(dome, STAR.x, STAR.y - 70, 5, GOLD);
        });
      },
    },
    // …y la luz cruza la cúpula.
    {
      ms: 2400,
      run: () => {
        audio.sfx('prize');
        tween({ targets: light, alpha: 1, duration: 800, ease: 'Sine.easeOut' });
        tween({ targets: light, alpha: 0.65, duration: 700, delay: 900, yoyo: true });
        for (let i = 0; i < 6; i++) at(i * 190, () => audio.sfx('arabes-laud', { index: i * 2 }));
        at(1100, () => {
          audio.sfx('jump');
          tween({ targets: fox, y: fox.y - 28, duration: 220, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
        });
      },
    },
    // 2: la sabia le regala el tablero.
    { ms: 800, run: () => tween({ targets: patio, alpha: 1, duration: 500 }) },
    {
      ms: 2500,
      run: () => {
        audio.sfx('rustle');
        tween({ targets: board, x: 0, y: FLOOR + 14, scale: 1, duration: 800, ease: 'Back.easeOut' });
        pieces.forEach((p, k) => {
          at(850 + k * 260, () => {
            p.setAlpha(1).setY(FLOOR - 40);
            tween({ targets: p, y: FLOOR + 16, duration: 320, ease: 'Bounce.easeOut' });
            audio.sfx('block');
          });
        });
        at(1500, () => {
          audio.sfx('prize');
          sparks(patio, 0, FLOOR - 50, 6, GOLD);
          tween({ targets: dancer, y: dancer.y - 26, duration: 240, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
        });
      },
    },
    // 3: el sol baja y la sombra del caballo crece en la pared…
    {
      ms: 2600,
      next: true,
      run: () => {
        tween({ targets: wall, alpha: 1, duration: 500 });
        tween({ targets: glow, y: FLOOR - 40, duration: 2300, ease: 'Sine.easeInOut' });
        tween({ targets: shade, alpha: 0.5, duration: 500, delay: 400 });
        tween({ targets: shade, scale: shadeScale * 2.9, duration: 1900, delay: 500, ease: 'Sine.easeInOut' });
        for (let i = 0; i < 4; i++) at(500 + i * 420, () => audio.sfx('arabes-laud', { index: 4 - i }));
      },
    },
    // …hasta que dibuja un castillo.
    {
      ms: 2000,
      next: true,
      run: () => {
        tween({ targets: shade, alpha: 0, duration: 500 });
        tween({ targets: castle, alpha: 0.62, scale: 1, duration: 600, ease: 'Sine.easeOut' });
        audio.sfx('prize');
        sparks(wall, 70, -110, 7, GOLD);
      },
    },
  ];
};
