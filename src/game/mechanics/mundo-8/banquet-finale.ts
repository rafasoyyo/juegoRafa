/**
 * Final de los caballeros (`docs/MUNDO-8.md`, «Cómo empieza y cómo acaba»): el último estandarte ocupa su sitio y los
 * invitados se sientan; el escudero ensarta su anilla al galope y la tarta se parte en trozos iguales. Si hay un mundo
 * siguiente, un pintor viajero enseña en su lienzo una ciudad con una gran cúpula.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { CREAM, GOLD, GOLD_DARK, paintWall, RED, roundCut, WOOD_DARK, WOOD_MID } from './art';
import { seatAt, SEATS } from './table';
import { bakeTable, banner } from './table-view';

const SKY = 0xa9cfe0;
const DUSK = 0xf2c18e;
const HILL = 0x9cc19a;
const GRASS = 0x6fa050;
const GRASS_DARK = 0x4f7f3e;
const FLOOR = 112;
const TABLE_R = 118;
const TABLE_Y = 8;

type G = Phaser.GameObjects.Graphics;
type Box = Phaser.GameObjects.Container;

export const banquetFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  /** Dibujo fijo del tamaño de la viñeta. */
  const layer = (into: Box, draw: (g: G) => void): void => {
    const g = scene.add.graphics();
    draw(g);
    into.add(bakePiece(scene, g, area));
  };
  /** Dibujo de `height` px de alto, con el pie en (x, y). */
  const stand = (into: Box, key: string, x: number, y: number, height: number): Phaser.GameObjects.Image => {
    const img = scene.add.image(x, y, `caballeros-${key}`).setOrigin(0.5, 1);
    img.setScale(height / img.height);
    into.add(img);
    return img;
  };
  const foot = { tl: 0, tr: 0, bl: 36, br: 36 };
  /** Destellos que suben desde (x, y). */
  const sparks = (into: Box, x: number, y: number, n: number, tint: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 22, y, 'sparkle').setTint(tint).setScale(0.35);
      into.add(s);
      tween({ targets: s, y: y - 34 - (i % 3) * 14, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };
  const hop = (target: Phaser.GameObjects.Image | Box, up: number, repeat: number, delay = 0): void => tween({ targets: target, y: target.y - up, delay, duration: 220, yoyo: true, repeat, ease: 'Quad.easeOut' });

  // 1. La sala, con la mesa redonda y el sitio que falta.
  const hall = scene.add.container(0, 0);
  card.add(hall);
  layer(hall, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(0xa9a69c).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    paintWall(g, -w / 2 + 20, -h / 2 + 20, w - 40, h / 2);
    g.fillStyle(WOOD_MID).fillRoundedRect(-w / 2, 30, w, h / 2 - 30, foot);
    g.fillStyle(WOOD_DARK, 0.35);
    for (let y = 52; y < h / 2 - 12; y += 24) g.fillRect(-w / 2 + 8, y, w - 16, 3);
  });
  for (const x of [-250, 250]) stand(hall, 'vidriera', x, 20, 150);
  hall.add(bakeTable(scene, TABLE_R).setPosition(0, TABLE_Y));
  const seat = (level: number, r = TABLE_R * 0.8): { x: number; y: number } => {
    const p = seatAt(level, r)!;
    return { x: p.x, y: p.y + TABLE_Y };
  };
  for (let l = 1; l < SEATS; l++) {
    const p = seat(l);
    hall.add(banner(scene, l, 38).setPosition(p.x, p.y));
  }
  const end = seat(SEATS);
  const last = banner(scene, SEATS, 38).setPosition(end.x, end.y - 120);
  const { scaleX: lastX, scaleY: lastY } = last;
  last.setScale(lastX * 2.4, lastY * 2.4);
  hall.add(last);
  const arriving = [-1, 1, -1, 1].map((side, k) => stand(hall, `comensal-${k + 1}`, side * (w / 2 - 50), 60 + (k > 1 ? 74 : 0), 118).setAlpha(0));
  const host = drawFox(scene, 0, FLOOR + 62, 'idle', session.outfit, 88);
  hall.add(host);

  // 2. El prado del torneo: la anilla cuelga de su poste y el escudero llega al galope.
  const field = scene.add.container(0, 0).setAlpha(0);
  card.add(field);
  layer(field, (g) => {
    g.fillStyle(SKY).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(HILL).fillEllipse(-190, FLOOR - 6, 460, 150).fillEllipse(200, FLOOR, 440, 120);
    g.fillStyle(GRASS).fillRoundedRect(-w / 2, FLOOR - 34, w, h / 2 - FLOOR + 34, foot);
    g.fillStyle(GRASS_DARK).fillRect(-w / 2, FLOOR - 34, w, 5);
    // El poste de la anilla.
    g.fillStyle(WOOD_DARK).fillRoundedRect(98, -104, 11, 216, 5).fillRoundedRect(40, -104, 66, 9, 4);
    g.fillStyle(RED).fillTriangle(104, -126, 104, -104, 138, -115);
  });
  stand(field, 'tienda', -236, FLOOR - 24, 150);
  stand(field, 'tienda-verde', 240, FLOOR - 24, 140);
  stand(field, 'dama', -150, FLOOR + 30, 128);
  const ringG = scene.add.graphics();
  ringG.lineStyle(8, GOLD_DARK).strokeCircle(0, 1, 15).lineStyle(6, GOLD).strokeCircle(0, 0, 15);
  const ring = bakePiece(scene, ringG, { x: -20, y: -20, width: 40, height: 42 }).setPosition(46, -76);
  field.add(ring);
  const rider = scene.add.container(-w / 2 + 96, FLOOR + 40).setAlpha(0);
  const squire = scene.add.image(-4, -66, 'caballeros-escudero').setOrigin(0.5, 1);
  squire.setScale(112 / squire.height).setCrop(0, 0, squire.width, squire.height * 0.62).setY(-14);
  const horse = scene.add.image(0, 0, 'caballeros-caballo-salta').setOrigin(0.5, 1);
  horse.setScale(170 / horse.width);
  const lance = scene.add.image(44, -98, 'caballeros-pica').setDisplaySize(150, 9);
  rider.add([squire, horse, lance]);
  field.add(rider);

  // La tarta se parte en cuatro trozos iguales, uno para cada uno.
  const feast = scene.add.container(0, 0).setAlpha(0);
  card.add(feast);
  layer(feast, (g) => {
    g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(0xb98d6a).fillEllipse(0, FLOOR, w * 0.98, 190);
    g.fillStyle(GRASS).fillRoundedRect(-w / 2, FLOOR - 20, w, h / 2 - FLOOR + 20, foot);
    for (let k = 0; k < 11; k++) g.fillStyle([RED, GOLD, 0x2e5f96, CREAM][k % 4]!).fillTriangle(-w / 2 + 12 + k * ((w - 24) / 11), -h / 2 + 26, -w / 2 + 12 + (k + 0.8) * ((w - 24) / 11), -h / 2 + 26, -w / 2 + 12 + (k + 0.4) * ((w - 24) / 11), -h / 2 + 56);
  });
  const eaters = [-216, -96, 96, 216].map((x, k) => stand(feast, `comensal-${k + 1}`, x, 66, 130));
  layer(feast, (g) => {
    g.fillStyle(0xe2cfa6).fillRoundedRect(-w / 2 + 34, 56, w - 68, 74, 10);
    g.fillStyle(CREAM).fillRoundedRect(-w / 2 + 34, 56, w - 68, 30, 10);
    for (const x of [-216, -96, 96, 216]) g.fillStyle(0xffffff).fillEllipse(x, 74, 74, 18);
  });
  const slices = roundCut(scene, 'tarta', [3, 3, 3, 3], 52);
  const cake = scene.add.container(0, 24, slices);
  feast.add(cake);
  const dancer = drawFox(scene, 0, FLOOR + 62, 'celebrate', session.outfit, 84);
  feast.add(dancer);

  // 3. El pintor viajero, con su lienzo.
  const road = scene.add.container(0, 0).setAlpha(0);
  card.add(road);
  layer(road, (g) => {
    g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(0xb3a377).fillEllipse(-120, FLOOR, 560, 170).fillEllipse(230, FLOOR + 4, 420, 130);
    g.fillStyle(0x93a457).fillRoundedRect(-w / 2, FLOOR - 26, w, h / 2 - FLOOR + 26, foot);
    g.fillStyle(WOOD_DARK).fillRect(34, -40, 9, FLOOR + 66).fillRect(214, -40, 9, FLOOR + 66).fillRect(20, 62, 218, 11);
  });
  stand(road, 'castillo', -232, FLOOR - 20, 170);
  stand(road, 'pintor', -70, FLOOR + 50, 196);
  const canvas = scene.add.image(128, -24, 'caballeros-lienzo');
  canvas.setScale(236 / canvas.width, 0);
  const canvasY = 236 / canvas.width;
  road.add(canvas);
  const curious = drawFox(scene, 24, FLOOR + 62, 'idle', session.outfit, 84);
  road.add(curious);

  return [
    { ms: 400, run: () => {} },
    // 1: el último estandarte ocupa su sitio…
    {
      ms: 1400,
      run: () => {
        tween({ targets: last, x: end.x, y: end.y, scaleX: lastX, scaleY: lastY, duration: 800, ease: 'Bounce.easeOut' });
        audio.sfx('caballeros-tela');
        at(320, () => audio.sfx('caballeros-laud', { index: 7 }));
        at(800, () => sparks(hall, end.x, end.y, 4, GOLD));
      },
    },
    // …y los invitados se sientan.
    {
      ms: 1900,
      run: () => {
        audio.sfx('caballeros-trompeta');
        arriving.forEach((g, k) => tween({ targets: g, alpha: 1, x: (k % 2 ? 1 : -1) * (164 + (k > 1 ? 14 : 0)), delay: k * 160, duration: 700, ease: 'Sine.easeOut' }));
        at(1100, () => hop(host, 24, 1));
      },
    },
    // 2: el escudero ensarta la anilla al galope…
    { ms: 700, run: () => tween({ targets: field, alpha: 1, duration: 400 }) },
    {
      ms: 2100,
      run: () => {
        for (let i = 0; i < 8; i++) at(i * 210, () => audio.sfx('caballeros-casco'));
        tween({ targets: rider, alpha: 1, duration: 260 });
        tween({ targets: rider, x: w / 2 - 134, duration: 1900, ease: 'Sine.easeInOut' });
        tween({ targets: rider, y: rider.y - 10, duration: 150, yoyo: true, repeat: 5 });
        // La punta de la lanza pasa por la anilla a mitad de camino.
        at(1000, () => {
          audio.sfx('caballeros-anilla', { index: 6 });
          field.bringToTop(ring);
          tween({ targets: ring, x: w / 2 - 44, duration: 900, ease: 'Sine.easeOut' });
          tween({ targets: ring, y: FLOOR - 58, duration: 300 });
          sparks(field, 46, -76, 5, GOLD);
        });
      },
    },
    // …y la tarta se reparte en partes iguales.
    {
      ms: 2800,
      run: () => {
        tween({ targets: feast, alpha: 1, duration: 400 });
        slices.forEach((s, k) => {
          // El trozo de cada uno, de pie en su plato.
          at(900 + k * 160, () => audio.sfx('caballeros-laud', { index: k * 2 }));
          tween({ targets: s, x: [96, 216, -216, -96][k]!, y: 74 - 24, angle: -45, scale: 0.8, delay: 900 + k * 160, duration: 480, ease: 'Sine.easeInOut' });
        });
        at(2000, () => {
          audio.sfx('prize');
          eaters.forEach((e, k) => hop(e, 12, 2, k * 50));
          hop(dancer, 22, 2);
        });
      },
    },
    // 3: el pintor abre su lienzo: una ciudad con una gran cúpula.
    { ms: 900, next: true, run: () => tween({ targets: road, alpha: 1, duration: 500 }) },
    {
      ms: 2600,
      next: true,
      run: () => {
        audio.sfx('caballeros-tela');
        tween({ targets: canvas, scaleY: canvasY, duration: 500, ease: 'Back.easeOut' });
        for (let i = 0; i < 5; i++) at(500 + i * 150, () => audio.sfx('caballeros-laud', { index: i * 2 }));
        at(900, () => {
          sparks(road, 128, -40, 7, GOLD);
          hop(curious, 22, 1);
        });
      },
    },
  ];
};
