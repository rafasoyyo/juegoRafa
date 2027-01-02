/**
 * Final de Roma (`docs/MUNDO-6.md`, «Cómo empieza y cómo acaba»): se cierra el último arco y el agua corre por
 * encima de los doce; la fuente de la plaza vuelve a saltar y la gente la celebra. Si hay un mundo siguiente, el agua
 * que sobra cruza el campo por una acequia hasta un jardín con azulejos.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { paintArches } from './aqueduct-goal-view';
import { GOLD, OLIVE, STONE, STONE_LIGHT, STONE_SHADE, WATER, WATER_LIGHT } from './art';

const SKY = 0xa9d3da;
const DUSK = 0xf2c08c;
const HILL = 0xb9c08a;
const FIELD = 0x8f9c58;
const PAVING = 0xd9c39a;
const FLOOR = 112;
/** El acueducto de la primera viñeta. */
const AQ = { x: -282, y: -96, w: 564, h: 176 } as const;

type G = Phaser.GameObjects.Graphics;

export const aqueductFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  /** Dibujo fijo del tamaño de la viñeta. */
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
  const foot = { tl: 0, tr: 0, bl: 36, br: 36 };
  /** Agua que avanza: un rectángulo que crece desde su izquierda. */
  const stream = (into: Phaser.GameObjects.Container, x: number, y: number, width: number, height: number): Phaser.GameObjects.Image => {
    const g = scene.add.graphics();
    g.fillStyle(WATER).fillRect(0, 0, width, height);
    g.fillStyle(WATER_LIGHT).fillRect(0, 0, width, height * 0.35);
    const img = bakePiece(scene, g, { x: 0, y: 0, width, height }).setPosition(x, y).setScale(0, 1);
    into.add(img);
    return img;
  };
  /** Destellos que suben desde (x, y). */
  const sparks = (into: Phaser.GameObjects.Container, x: number, y: number, n: number, tint: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 22, y, 'sparkle').setTint(tint).setScale(0.35);
      into.add(s);
      tween({ targets: s, y: y - 34 - (i % 3) * 14, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };

  // 1. El valle, con los doce arcos y el hueco del último.
  const valley = scene.add.container(0, 0);
  card.add(valley);
  const aw = AQ.w / 12;
  layer(valley, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(SKY).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(HILL).fillEllipse(-170, FLOOR, 460, 150).fillEllipse(210, FLOOR + 6, 420, 120);
    g.fillStyle(FIELD).fillRoundedRect(-w / 2, FLOOR - 38, w, h / 2 - FLOOR + 38, foot);
    paintArches(g, AQ.x, AQ.y, AQ.w - aw, AQ.h, 11, STONE, STONE_SHADE);
    paintArches(g, AQ.x + AQ.w - aw + 1, AQ.y, aw - 1, AQ.h, 1, 0x5c5646, 0x5c5646, 0.3);
  });
  const arch = scene.add.graphics();
  paintArches(arch, -aw / 2, 0, aw, AQ.h, 1, STONE, STONE_SHADE);
  const last = bakePiece(scene, arch, { x: -aw / 2, y: 0, width: aw, height: AQ.h }).setPosition(AQ.x + AQ.w - aw / 2, AQ.y - 110);
  valley.add(last);
  const flow = stream(valley, AQ.x, AQ.y - 8, AQ.w, 11);
  stand(valley, 'roma-ingeniera', 60, FLOOR + 46, 62);
  for (const x of [118, 156]) stand(valley, 'roma-soldado', x, FLOOR + 48, 42);
  const fox = drawFox(scene, -30, FLOOR + 46, 'idle', session.outfit, 84);
  valley.add(fox);

  // 2. La plaza, al atardecer, con la fuente.
  const square = scene.add.container(0, 0).setAlpha(0);
  card.add(square);
  layer(square, (g) => {
    g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    paintArches(g, -w / 2 + 6, -66, w - 12, 120, 9, 0xd8b48e, 0xb08a68);
    g.fillStyle(WATER).fillRect(-w / 2 + 6, -72, w - 12, 8);
    g.fillStyle(PAVING).fillRoundedRect(-w / 2, FLOOR - 40, w, h / 2 - FLOOR + 40, foot);
    g.fillStyle(STONE_LIGHT).fillRect(-w / 2, FLOOR - 40, w, 5);
  });
  stand(square, 'roma-templo', -196, FLOOR - 34, 190);
  stand(square, 'roma-casa', 214, FLOOR - 34, 150);
  const dry = stand(square, 'roma-fuente', 0, FLOOR + 40, 170);
  const wet = stand(square, 'roma-fuente-llena', 0, FLOOR + 40, 170).setAlpha(0);
  const people = [stand(square, 'roma-gente', -170, FLOOR + 54, 150), stand(square, 'roma-gente', 190, FLOOR + 54, 150).setFlipX(true)];
  const dancer = drawFox(scene, 100, FLOOR + 50, 'idle', session.outfit, 80);
  square.add(dancer);

  // 3. El campo, con la acequia, hasta el jardín de azulejos.
  const country = scene.add.container(0, 0).setAlpha(0);
  card.add(country);
  const DITCH = { x: -w / 2, y: FLOOR - 4, w: w / 2 + 96 } as const;
  layer(country, (g) => {
    g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    paintArches(g, -w / 2 + 4, -50, 150, 100, 3, 0xd8b48e, 0xb08a68);
    g.fillStyle(0xb39a74).fillEllipse(-80, 62, 520, 120).fillEllipse(230, 66, 360, 100);
    g.fillStyle(OLIVE).fillRoundedRect(-w / 2, 48, w, h / 2 - 48, foot);
    g.fillStyle(STONE_SHADE).fillRect(DITCH.x, DITCH.y - 5, DITCH.w, 26);
    g.fillStyle(0x6b5a40).fillRect(DITCH.x, DITCH.y, DITCH.w, 16);
  });
  stand(country, 'roma-olivo', -120, 92, 100);
  stand(country, 'roma-olivo', -20, 84, 84);
  const garden = stand(country, 'roma-jardin', 192, FLOOR + 30, 210);
  const ditch = stream(country, DITCH.x, DITCH.y, DITCH.w, 16);

  return [
    { ms: 400, run: () => {} },
    // 1: el último arco baja a su sitio…
    {
      ms: 1500,
      run: () => {
        tween({ targets: last, y: AQ.y, duration: 900, ease: 'Bounce.easeOut' });
        at(330, () => audio.sfx('stone'));
        at(900, () => sparks(valley, last.x, AQ.y, 4, GOLD));
      },
    },
    // …y el agua corre por encima de los doce.
    {
      ms: 2400,
      run: () => {
        audio.sfx('roma-agua');
        tween({ targets: flow, scaleX: 1, duration: 1800, ease: 'Sine.easeInOut' });
        for (let i = 0; i < 5; i++) at(i * 360, () => audio.sfx('roma-flauta', { index: i }));
        at(1500, () => {
          audio.sfx('jump');
          tween({ targets: fox, y: fox.y - 26, duration: 220, yoyo: true, repeat: 1, ease: 'Quad.easeOut' });
        });
      },
    },
    // 2: la fuente de la plaza vuelve a saltar y la gente la celebra.
    { ms: 900, run: () => tween({ targets: square, alpha: 1, duration: 500 }) },
    {
      ms: 2600,
      run: () => {
        audio.sfx('roma-agua');
        audio.sfx('prize');
        tween({ targets: wet, alpha: 1, duration: 350 });
        tween({ targets: dry, alpha: 0, duration: 350, delay: 200 });
        sparks(square, 0, -50, 7, WATER_LIGHT);
        for (const p of people) tween({ targets: p, y: p.y - 14, duration: 240, yoyo: true, repeat: 4, ease: 'Quad.easeOut' });
        tween({ targets: dancer, y: dancer.y - 24, duration: 260, yoyo: true, repeat: 3, ease: 'Quad.easeOut' });
        for (let i = 0; i < 5; i++) at(i * 150, () => audio.sfx('roma-flauta', { index: i }));
      },
    },
    // 3: el agua que sobra sigue por la acequia hasta el jardín de azulejos.
    {
      ms: 2600,
      next: true,
      run: () => {
        tween({ targets: country, alpha: 1, duration: 500 });
        tween({ targets: ditch, scaleX: 1, duration: 1700, delay: 600, ease: 'Sine.easeInOut' });
        at(600, () => audio.sfx('roma-agua'));
      },
    },
    {
      ms: 1700,
      next: true,
      run: () => {
        audio.sfx('roma-flauta', { index: 4 });
        sparks(country, garden.x, 20, 7, GOLD);
        tween({ targets: garden, scale: garden.scaleX * 1.04, duration: 260, yoyo: true, ease: 'Sine.easeInOut' });
      },
    },
  ];
};
