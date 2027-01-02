/**
 * Final del viaje (`docs/MUNDO-12.md`, «Cómo empieza y cómo acaba»): se enciende el último recuerdo, el robot repasa los
 * diez que Rufo trajo de los otros mundos y proyecta un arcoíris hasta la madriguera, donde empezó todo. Ningún mundo
 * se abre después: no hay pasos `next`.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece, bakeShared } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import * as art from './art';
import { bigHead, memory } from './memories-goal-view';

const FLOOR = 96;
/** Lo que trajo de cada mundo: río, huevo, hoguera, pirámide, acueducto, estrella, mesa, cuaderno, reloj y constelación. */
const TRIP = ['recuerdo-2', 'repaso-huevo', 'recuerdo-4', 'recuerdo-5', 'recuerdo-6', 'recuerdo-7', 'repaso-mesa', 'repaso-cuaderno', 'recuerdo-10', 'recuerdo-11'] as const;
const TRIP_MS = 430;

const BANDS = [0xf28b82, 0xf7b27a, 0xf9dc7c, 0x9bd48a, 0x8cc4ee, 0xa99be0] as const;
const ARC = { x: 20, y: FLOOR + 2, r: 232, parts: 18 } as const;

type Box = Phaser.GameObjects.Container;

export const rainbowFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  /** Dibujo fijo del tamaño de la viñeta. */
  const layer = (into: Box, draw: (g: Phaser.GameObjects.Graphics) => void): void => {
    const g = scene.add.graphics();
    draw(g);
    into.add(bakePiece(scene, g, area));
  };
  const glint = (into: Box, x: number, y: number, n: number, tint: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 24, y, 'sparkle').setTint(tint).setScale(0.35);
      into.add(s);
      tween({ targets: s, y: y - 34 - (i % 3) * 14, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };
  const stars = (g: Phaser.GameObjects.Graphics, n: number): void => {
    for (let k = 0; k < n; k++) g.fillStyle(0xffffff, 0.35 + (k % 3) * 0.2).fillCircle(((k * 137) % (w - 40)) - w / 2 + 20, ((k * 71) % 170) - h / 2 + 18, 1.6 + (k % 3) * 0.7);
  };

  // 1 y 2. La cabeza del robot, con once recuerdos encendidos.
  const room = scene.add.container(0, 0);
  card.add(room);
  layer(room, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(0x1c2a52).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    stars(g, 40);
  });
  const halo = art.drawGlow(scene, 0, -6, 560).setAlpha(0.15);
  const { image: head, sw, sh } = bigHead(scene, Math.min(470, w * 0.86));
  const grid = scene.add.container(0, 0);
  for (let l = 1; l < 12; l++) grid.add(memory(scene, l, sw, sh)!);
  const last = memory(scene, 12, sw, sh)!;
  const lastTo = { x: last.x, y: last.y, scale: last.scaleX };
  last.setPosition(0, 0).setScale(lastTo.scale * 2.6).setAlpha(0);
  grid.add(last);
  const light = bakeShared(scene, `ia-pantalla-${Math.round(sw)}`, { x: -sw / 2, y: -sh / 2, width: sw, height: sh }, (g) => g.fillStyle(art.GLOW).fillRoundedRect(-sw / 2, -sh / 2, sw, sh, 26)).setAlpha(0);
  const face = scene.add.container(0, -6, [head, grid, light]);
  room.add([halo, face]);
  const trip = TRIP.map((key) => art.picture(scene, `ia-${key}`, 150).setAlpha(0));
  face.add(trip);

  // 3. De noche, junto a la madriguera.
  const home = scene.add.container(0, 0).setAlpha(0);
  card.add(home);
  layer(home, (g) => {
    g.fillStyle(0x2c3d72).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(0x3b4f88).fillRect(-w / 2, -20, w, 90);
    stars(g, 34);
    g.fillStyle(0x3f6b5c).fillEllipse(-190, FLOOR + 20, 420, 150).fillEllipse(200, FLOOR + 26, 460, 130);
    g.fillStyle(0x5c9a63).fillRoundedRect(-w / 2, FLOOR, w, h / 2 - FLOOR, { tl: 0, tr: 0, bl: 36, br: 36 });
    // La madriguera de Rufo: su montículo, la puerta redonda y la ventana con luz.
    g.fillStyle(0x6fb070).fillEllipse(232, FLOOR + 6, 190, 170);
    g.fillStyle(0x6d4a2c).fillCircle(218, FLOOR - 22, 31).fillStyle(0xb9814a).fillCircle(218, FLOOR - 22, 25).fillStyle(0xf3d27a).fillCircle(228, FLOOR - 20, 4);
    g.fillStyle(0x6d4a2c).fillCircle(276, FLOOR - 36, 15).fillStyle(0xffe08a).fillCircle(276, FLOOR - 36, 11);
    g.fillStyle(0x5c9a63).fillRect(132, FLOOR + 6, 190, 20);
  });
  const rainbow = Array.from({ length: ARC.parts }, (_, k) => {
    const part = bakeShared(scene, `ia-arco-${k}`, { x: -ARC.r - 50, y: -ARC.r - 50, width: 2 * ARC.r + 100, height: ARC.r + 56 }, (g) => {
      const from = Math.PI + (k / ARC.parts) * Math.PI;
      const to = from + Math.PI / ARC.parts + 0.012;
      BANDS.forEach((c, b) => g.lineStyle(12, c).beginPath().arc(0, 0, ARC.r - b * 11, from, to).strokePath());
    });
    return part.setPosition(ARC.x, ARC.y).setScale(1, 0.86).setAlpha(0);
  });
  home.add(rainbow);
  const robot = new art.Robot(scene, -198, FLOOR + 48, 150, 'point');
  const host = drawFox(scene, 40, FLOOR + 60, 'idle', session.outfit, 104);
  const owl = scene.add.image(-58, FLOOR + 58, 'lalo').setOrigin(0.5, 1);
  owl.setScale(84 / owl.height);
  home.add([robot.root, owl, host]);

  return [
    { ms: 400, run: () => {} },
    // 1: se enciende el último recuerdo y la pantalla se llena de luz.
    {
      ms: 2200,
      run: () => {
        tween({ targets: last, alpha: 1, duration: 260 });
        tween({ targets: last, ...lastTo, delay: 420, duration: 480, ease: 'Back.easeIn' });
        audio.sfx('ia-recuerdo', { index: 3 });
        at(900, () => {
          audio.sfx('ia-luz', { index: 5 });
          glint(face, lastTo.x, lastTo.y, 4, art.MINT);
          tween({ targets: halo, alpha: 0.9, duration: 700 });
          tween({ targets: light, alpha: 1, duration: 500, delay: 250 });
        });
      },
    },
    // 2: repasa el viaje, un recuerdo de cada mundo.
    {
      ms: TRIP.length * TRIP_MS + 500,
      run: () => {
        grid.setVisible(false);
        tween({ targets: light, alpha: 0, duration: 260 });
        trip.forEach((img, k) => {
          const size = img.scaleX;
          at(k * TRIP_MS, () => {
            audio.sfx('ia-recuerdo', { index: k });
            img.setX(70).setScale(size * 0.7);
            tween({ targets: img, x: 0, scale: size, alpha: 1, duration: 150, ease: 'Sine.easeOut' });
            tween({ targets: img, x: -70, scale: size * 0.7, alpha: 0, delay: TRIP_MS - 90, duration: 150, ease: 'Sine.easeIn' });
          });
        });
      },
    },
    // 3: el arcoíris llega hasta la madriguera.
    { ms: 700, run: () => tween({ targets: home, alpha: 1, duration: 500 }) },
    {
      ms: 2000,
      run: () => {
        robot.pose('up');
        audio.sfx('ia-gracias');
        rainbow.forEach((part, k) =>
          at(200 + k * 80, () => {
            tween({ targets: part, alpha: 1, duration: 260 });
            if (k % 3 === 0) audio.sfx('ia-luz', { index: k / 3 });
          }),
        );
        at(200 + ARC.parts * 80, () => glint(home, ARC.x + ARC.r - 30, FLOOR - 30, 6, art.GLOW));
      },
    },
    // Lo miran juntos.
    {
      ms: 2800,
      run: () => {
        audio.sfx('prize');
        robot.face('thanks').hop(3);
        tween({ targets: host, y: host.y - 24, duration: 220, yoyo: true, repeat: 3, ease: 'Quad.easeOut' });
        tween({ targets: owl, y: owl.y - 14, delay: 120, duration: 240, yoyo: true, repeat: 2, ease: 'Quad.easeOut' });
        for (let k = 0; k < 4; k++) at(500 + k * 420, () => glint(home, -200 + k * 130, -70 - (k % 2) * 30, 4, BANDS[k + 1]!));
      },
    },
  ];
};
