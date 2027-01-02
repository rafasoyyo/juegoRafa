/**
 * Final de los inventos (`docs/MUNDO-10.md`, «Cómo empieza y cómo acaba»): vuelve la última hora y el reloj anda; dan
 * las doce, y los trenes silban, las fábricas arrancan y se encienden las farolas. Si hay un mundo siguiente, la torre
 * abre un taller escondido con el primer cohete y una estrellita que apenas brilla.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import * as art from './art';
import { emptyFace, hourPlate } from './clock-goal-view';

const DUSK = 0xd9a07a;
const EVENING = 0x3b4560;
const FAR = 0x8b6a5c;
const STONE = 0x6d625c;
const FLOOR = 112;
const CLOCK = { x: 0, y: -24, r: 112 } as const;
const STRIKE_MS = 190;

type G = Phaser.GameObjects.Graphics;
type Box = Phaser.GameObjects.Container;

export const strikesFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  const foot = { tl: 0, tr: 0, bl: 36, br: 36 };
  /** Dibujo fijo del tamaño de la viñeta. */
  const layer = (into: Box, draw: (g: G) => void): Phaser.GameObjects.Image => {
    const g = scene.add.graphics();
    draw(g);
    const img = bakePiece(scene, g, area);
    into.add(img);
    return img;
  };
  const put = (into: Box, key: string, x: number, y: number, height: number): Phaser.GameObjects.Image => {
    const img = art.stand(scene, `inventos-${key}`, x, y, height);
    into.add(img);
    return img;
  };
  const glint = (into: Box, x: number, y: number, n: number, tint: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 22, y, 'sparkle').setTint(tint).setScale(0.35);
      into.add(s);
      tween({ targets: s, y: y - 34 - (i % 3) * 14, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };
  const vapour = (into: Box, x: number, y: number, n: number): void => {
    for (let i = 0; i < n; i++) {
      const s = art.steam(scene).setPosition(x, y).setScale(0.15).setAlpha(0);
      into.add(s);
      tween({ targets: s, y: y - 60, x: x - 30, scale: 0.6, alpha: { from: 0.9, to: 0 }, delay: i * 260, duration: 900, onComplete: () => s.destroy() });
    }
  };
  const hop = (target: Phaser.GameObjects.Image | Box, up: number, repeat: number, delay = 0): void => tween({ targets: target, y: target.y - up, delay, duration: 220, yoyo: true, repeat, ease: 'Quad.easeOut' });

  // 1. La torre, con la hora que falta.
  const tower = scene.add.container(0, 0);
  card.add(tower);
  layer(tower, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(FAR, 0.5).fillEllipse(-220, FLOOR, 420, 170).fillEllipse(230, FLOOR, 400, 140);
    g.fillStyle(STONE).fillRoundedRect(-w / 2, FLOOR - 20, w, h / 2 - FLOOR + 20, foot);
    art.paintBricks(g, -150, -h / 2 + 12, 300, FLOOR + h / 2 - 20);
  });
  const dial = scene.add.container(CLOCK.x, CLOCK.y, [emptyFace(scene, CLOCK.r)]);
  for (let l = 1; l < 12; l++) dial.add(hourPlate(scene, CLOCK.r, l));
  const last = hourPlate(scene, CLOCK.r, 12);
  const { y: lastY } = last;
  last.setScale(2.2).setY(lastY - 90);
  const hands = art.clockHands(scene, CLOCK.r);
  hands.set({ h: 11, m: 0 });
  dial.add([last, ...hands.parts]);
  tower.add(dial);
  put(tower, 'relojero', -230, FLOOR + 46, 176);
  const host = drawFox(scene, 214, FLOOR + 56, 'idle', session.outfit, 96);
  tower.add(host);

  // 2. La ciudad: todo arranca a la vez.
  const city = scene.add.container(0, 0).setAlpha(0);
  card.add(city);
  layer(city, (g) => {
    g.fillStyle(EVENING).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(0x4d4a5e).fillEllipse(-160, FLOOR, 520, 220).fillEllipse(220, FLOOR, 460, 190);
    g.fillStyle(STONE).fillRoundedRect(-w / 2, FLOOR - 24, w, h / 2 - FLOOR + 24, foot);
    g.fillStyle(art.WOOD);
    for (let x = -w / 2 + 14; x < w / 2 - 24; x += 34) g.fillRect(x, FLOOR + 48, 18, 14);
    g.fillStyle(art.STEEL_LIGHT).fillRect(-w / 2 + 6, FLOOR + 46, w - 12, 6);
  });
  put(city, 'telares', -210, FLOOR - 14, 170);
  put(city, 'estacion', 40, FLOOR - 14, 176);
  const lamps = [-90, 150, 282].map((x) => ({ x, post: put(city, 'farola', x, FLOOR + 8, 176) }));
  const lights = lamps.map(({ x, post }) => art.drawGlow(scene, x, post.y - 148, 170).setAlpha(0));
  city.add(lights);
  const wheels = [gearAt(-36, -96, 14, art.COPPER), gearAt(37, -75, 10, art.BRASS)];
  function gearAt(x: number, y: number, teeth: number, color: number): Phaser.GameObjects.Image {
    const g = art.gear(scene, teeth, 6, color).setPosition(x - 190, y);
    city.add(g);
    return g;
  }
  const engine = put(city, 'locomotora', -w / 2 + 110, FLOOR + 50, 118);
  const waver = put(city, 'maquinista', 250, FLOOR + 50, 132);
  const dancer = drawFox(scene, 176, FLOOR + 58, 'celebrate', session.outfit, 84);
  city.add(dancer);

  // 3. El taller escondido, con el techo abierto al cielo.
  const shop = scene.add.container(0, 0).setAlpha(0);
  card.add(shop);
  layer(shop, (g) => {
    g.fillStyle(0x1b2138).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    for (const [x, y] of [[-120, -128], [-40, -150], [70, -120], [150, -146], [20, -96], [-170, -96]] as const) g.fillStyle(0xf4f1ea, 0.7).fillCircle(x, y, 2.4);
    // Dos hojas de tejado que dejan ver la noche y las paredes de ladrillo.
    art.paintBricks(g, -w / 2, -40, 84, FLOOR + 30);
    art.paintBricks(g, w / 2 - 84, -40, 84, FLOOR + 30);
    g.fillStyle(art.IRON_DARK).fillTriangle(-w / 2, -40, -w / 2 + 84, -40, -w / 2, -150).fillTriangle(w / 2, -40, w / 2 - 84, -40, w / 2, -150);
    g.fillStyle(0x453b3a).fillRoundedRect(-w / 2, FLOOR - 20, w, h / 2 - FLOOR + 20, foot);
  });
  const rocket = put(shop, 'cohete', 30, FLOOR + 26, 236);
  put(shop, 'electricista', -170, FLOOR + 48, 162);
  const curious = drawFox(scene, 190, FLOOR + 56, 'idle', session.outfit, 88);
  shop.add(curious);
  const star = scene.add.image(-90, -h / 2 + 30, 'inventos-estrellita').setAlpha(0);
  star.setScale(64 / star.width);
  const starGlow = art.drawGlow(scene, star.x, star.y, 130).setAlpha(0);
  shop.add([starGlow, star]);

  return [
    { ms: 400, run: () => {} },
    // 1: vuelve la última hora y las agujas echan a andar.
    {
      ms: 2300,
      run: () => {
        tween({ targets: last, y: lastY, scale: 1, duration: 800, ease: 'Bounce.easeOut' });
        at(320, () => {
          audio.sfx('inventos-encaja');
          glint(dial, last.x, lastY, 4, art.BRASS);
        });
        at(1000, () => {
          for (let i = 0; i < 4; i++) at(i * 260, () => audio.sfx('inventos-tictac', { index: i }));
          tween({ targets: hands.hour, angle: hands.hour.angle + 30, duration: 1100, ease: 'Sine.easeInOut' });
          tween({ targets: hands.minute, angle: 360, duration: 1100, ease: 'Sine.easeInOut' });
          hop(host, 20, 1);
        });
      },
    },
    // Dan las doce.
    {
      ms: 12 * STRIKE_MS + 500,
      run: () => {
        for (let i = 0; i < 12; i++) {
          at(i * STRIKE_MS, () => {
            audio.sfx('inventos-campana', { index: i % 2 ? 2 : 0 });
            tween({ targets: dial, scale: 1.03, duration: 70, yoyo: true });
          });
        }
      },
    },
    // 2: los trenes silban, las fábricas arrancan y se encienden las farolas.
    { ms: 600, run: () => tween({ targets: city, alpha: 1, duration: 400 }) },
    {
      ms: 3600,
      run: () => {
        wheels.forEach((g, k) => tween({ targets: g, angle: k ? -504 : 360, duration: 3600 }));
        for (let i = 0; i < 6; i++) at(i * 420, () => audio.sfx('inventos-engranaje', { index: i }));
        lights.forEach((l, k) =>
          at(500 + k * 320, () => {
            audio.sfx('inventos-luz');
            tween({ targets: l, alpha: 0.9, duration: 300 });
          }),
        );
        at(1500, () => {
          audio.sfx('inventos-silbato');
          vapour(city, engine.x + 20, engine.y - 104, 4);
          tween({ targets: engine, x: 70, duration: 1900, ease: 'Sine.easeInOut' });
        });
        at(2200, () => {
          audio.sfx('prize');
          hop(dancer, 24, 3);
          hop(waver, 12, 2);
        });
      },
    },
    // 3: la torre abre su taller: el primer cohete…
    { ms: 900, next: true, run: () => tween({ targets: shop, alpha: 1, duration: 500 }) },
    {
      ms: 1300,
      next: true,
      run: () => {
        audio.sfx('inventos-vapor');
        tween({ targets: rocket, scaleY: rocket.scaleY * 1.04, duration: 260, yoyo: true, repeat: 1 });
        glint(shop, 30, -60, 5, art.BRASS);
      },
    },
    // …y una estrellita que cae y apenas brilla.
    {
      ms: 2600,
      next: true,
      run: () => {
        tween({ targets: [star, starGlow], alpha: 0.7, duration: 300 });
        tween({ targets: [star, starGlow], x: 118, y: FLOOR + 22, duration: 1300, ease: 'Sine.easeIn' });
        for (let i = 0; i < 5; i++) at(i * 240, () => audio.sfx('inventos-campana', { index: 9 - i * 2 }));
        at(1400, () => {
          hop(curious, 22, 1);
          tween({ targets: starGlow, alpha: 0.25, duration: 420, yoyo: true, repeat: 1 });
        });
      },
    },
  ];
};
