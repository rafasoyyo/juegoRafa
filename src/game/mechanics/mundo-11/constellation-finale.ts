/**
 * Final del universo (`docs/MUNDO-11.md`, «Cómo empieza y cómo acaba»): la última estrella cierra la silueta; el cohete
 * sube y la estrellita vuela a su sitio, que es el ojo; la constelación guiña y el cohete se posa junto al
 * observatorio. Si hay un mundo siguiente, dentro espera un robot apagado que abre los ojos y saluda a Rufo.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import * as art from './art';
import { foxFigure } from './constellation-goal';

const SKY_TOP = 0x23264f;
const SKY_MID = 0x3a3676;
const FLOOR = 122;
const FIGURE_W = 330;
/** Los ojos del robot, en las unidades de su dibujo (127×186), y su tamaño en la viñeta. */
const ROBOT = { h: 226, units: 180, eyes: [[48.7, 55], [78.3, 55]], lid: [15, 24] } as const;
const WALL = 0x3e3f78;

type G = Phaser.GameObjects.Graphics;
type Box = Phaser.GameObjects.Container;

export const constellationFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  const foot = { tl: 0, tr: 0, bl: 36, br: 36 };
  /** Dibujo fijo del tamaño de la viñeta. */
  const layer = (into: Box, draw: (g: G) => void): void => {
    const g = scene.add.graphics();
    draw(g);
    into.add(bakePiece(scene, g, area));
  };
  const put = (into: Box, key: string, x: number, y: number, height: number): Phaser.GameObjects.Image => {
    const img = art.stand(scene, `universo-${key}`, x, y, height);
    into.add(img);
    return img;
  };
  const glint = (into: Box, x: number, y: number, n: number, tint: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x, y, 'sparkle').setTint(tint).setScale(0.5);
      into.add(s);
      const a = (i / n) * Math.PI * 2;
      tween({ targets: s, x: x + Math.cos(a) * 54, y: y + Math.sin(a) * 46, scale: 0.1, alpha: 0, duration: 700, onComplete: () => s.destroy() });
    }
  };
  const hop = (target: Phaser.GameObjects.Image | Box, up: number, repeat: number): void => tween({ targets: target, y: target.y - up, duration: 240, yoyo: true, repeat, ease: 'Quad.easeOut' });

  // 1 a 3. El cielo sobre la luna.
  const sky = scene.add.container(0, 0);
  card.add(sky);
  layer(sky, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(SKY_TOP).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(SKY_MID, 0.7).fillEllipse(0, FLOOR - 20, w * 1.1, h * 0.7);
    g.fillStyle(0xffffff, 0.7);
    for (let k = 0; k < 46; k++) g.fillCircle(-w / 2 + 20 + ((k * 137) % (w - 40)), -h / 2 + 14 + ((k * 89) % (h - 120)), 1.2 + (k % 3) * 0.6);
    g.fillStyle(art.MOON).fillRoundedRect(-w / 2, FLOOR, w, h / 2 - FLOOR, foot).fillStyle(art.DUST).fillRect(-w / 2, FLOOR, w, 9);
    g.fillStyle(art.MOON_DARK).fillEllipse(-60, FLOOR + 32, 90, 18).fillEllipse(150, FLOOR + 44, 70, 14);
  });
  const figure = foxFigure(scene, 0, -46, FIGURE_W, Array.from({ length: 11 }, (_, i) => i + 1));
  sky.add(figure.root);
  const observatory = put(sky, 'castillo', w / 2 - 74, FLOOR + 10, 104);
  const flame = scene.add.image(0, -4, 'universo-llama').setOrigin(0.5, 0).setDisplaySize(26, 40).setVisible(false);
  const body = scene.add.image(0, 0, 'universo-cohete').setOrigin(0.5, 1);
  body.setScale(128 / body.height);
  const rocket = scene.add.container(-w / 2 + 66, FLOOR + 10, [flame, body]);
  const rufo = drawFox(scene, -w / 2 + 146, FLOOR + 26, 'idle', session.outfit, 88, 'universo-casco');
  const little = scene.add.image(-w / 2 + 66, FLOOR - 64, 'universo-estrellita').setDisplaySize(30, 30).setVisible(false);
  sky.add([rocket, rufo, little]);

  // 4. Dentro del observatorio.
  const room = scene.add.container(0, 0).setAlpha(0);
  card.add(room);
  layer(room, (g) => {
    g.fillStyle(WALL).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    art.paintScreen(g, -w / 2 + 34, -h / 2 + 26, 244, 148);
    // El rincón del que sale: un armario de máquinas con luces.
    g.fillStyle(0x34366a).fillRoundedRect(20, -h / 2 + 34, 284, FLOOR + h / 2 - 34, { tl: 18, tr: 18, bl: 0, br: 0 });
    g.fillStyle(art.TEAL, 0.6);
    for (const [x, y, l] of [[44, -92, 62], [44, -60, 40], [230, -104, 52], [246, -72, 34]] as const) g.fillRoundedRect(x, y, l, 7, 3);
    g.fillStyle(art.METAL_DARK).fillRoundedRect(-w / 2, FLOOR, w, h / 2 - FLOOR, foot).fillStyle(art.PANEL).fillRect(-w / 2, FLOOR, w, 10);
  });
  room.add(foxFigure(scene, -w / 2 + 156, -h / 2 + 100, 190, Array.from({ length: 12 }, (_, i) => i + 1)).root);
  const halo = art.glow(scene, 160, 0, 330, 0xffe7a3).setAlpha(0.12);
  room.add(halo);
  const robot = put(room, 'robot-12', 160, FLOOR + 22, ROBOT.h);
  const u = ROBOT.h / ROBOT.units;
  // Apagado: los ojos tapados con el color de su pantalla.
  const lids = ROBOT.eyes.map(([x, y]) => scene.add.rectangle(robot.x + (x - 62) * u, robot.y + (y - ROBOT.units) * u, ROBOT.lid[0] * u, ROBOT.lid[1] * u, 0x15223f));
  room.add(lids);
  const guest = drawFox(scene, -96, FLOOR + 34, 'idle', session.outfit, 112, 'universo-casco');
  room.add(guest);

  return [
    { ms: 400, run: () => {} },
    // 1: la última estrella cierra la silueta.
    {
      ms: 2000,
      run: () => {
        figure.light(12);
        const last = figure.star(12)!;
        const to = { x: last.x, y: last.y };
        last.setPosition(to.x + 90, to.y - 120).setScale(2.2);
        tween({ targets: last, ...to, scale: 1, duration: 800, ease: 'Sine.easeIn' });
        at(820, () => {
          audio.sfx('universo-estrella', { index: 11 });
          glint(figure.root, to.x, to.y, 8, art.STAR);
          hop(rufo, 20, 1);
        });
        for (let l = 1; l <= 12; l++) at(1000 + l * 60, () => tween({ targets: figure.star(l)!, scale: 1.5, duration: 130, yoyo: true }));
      },
    },
    // 2: el cohete sube y la estrellita vuela a su sitio: el ojo.
    {
      ms: 3400,
      run: () => {
        audio.sfx('universo-despegue');
        flame.setVisible(true);
        tween({ targets: flame, scaleX: flame.scaleX * 0.75, duration: 80, yoyo: true, repeat: 18 });
        tween({ targets: rocket, x: -w / 2 + 150, y: -10, angle: 24, duration: 1500, ease: 'Sine.easeIn' });
        at(1450, () => {
          little.setVisible(true).setPosition(-w / 2 + 170, -60);
          audio.sfx('universo-fuuu');
          tween({ targets: little, x: figure.eye.x, y: figure.root.y + figure.eye.y, displayWidth: 58, displayHeight: 58, angle: 360, duration: 1100, ease: 'Sine.easeInOut' });
        });
        at(2600, () => {
          audio.sfx('universo-bateria');
          glint(sky, figure.eye.x, figure.root.y + figure.eye.y, 10, 0xffffff);
        });
      },
    },
    // 3: la constelación guiña y el cohete se posa junto al observatorio.
    {
      ms: 3000,
      run: () => {
        const size = little.scaleY;
        tween({ targets: little, scaleY: size * 0.12, duration: 150, yoyo: true, repeat: 1, hold: 90 });
        tween({ targets: figure.root, scale: 1.05, duration: 300, yoyo: true });
        for (let k = 0; k < 5; k++) at(k * 150, () => audio.sfx('universo-estrella', { index: 4 + k * 2 }));
        tween({ targets: rocket, x: observatory.x - 84, y: FLOOR + 10, angle: 0, duration: 1700, ease: 'Sine.easeInOut' });
        at(1700, () => {
          flame.setVisible(false);
          audio.sfx('universo-polvo');
          audio.sfx('prize');
          hop(rufo, 26, 2);
        });
      },
    },
    // 4: en el observatorio hay alguien dormido…
    { ms: 1300, next: true, run: () => tween({ targets: room, alpha: 1, duration: 500 }) },
    {
      ms: 1700,
      next: true,
      run: () => {
        // Parpadea una vez y abre los ojos.
        for (const [k, ms] of [[0, 0], [1, 700]] as const) at(ms, () => audio.sfx('universo-pitido', { index: k }));
        tween({ targets: lids, scaleY: 0.1, duration: 130, yoyo: true });
        at(700, () => {
          tween({ targets: lids, scaleY: 0, duration: 260 });
          tween({ targets: halo, alpha: 0.55, duration: 500 });
        });
      },
    },
    // …y saluda a Rufo.
    {
      ms: 2200,
      next: true,
      run: () => {
        audio.sfx('universo-saludo');
        tween({ targets: [robot, ...lids], angle: { from: -3, to: 3 }, duration: 190, yoyo: true, repeat: 3, ease: 'Sine.easeInOut' });
        hop(guest, 26, 2);
        at(900, () => glint(room, 30, -20, 7, 0xffe7a3));
      },
    },
  ];
};
