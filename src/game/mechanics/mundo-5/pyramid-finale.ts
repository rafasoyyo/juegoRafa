/**
 * Final de Egipto (`docs/MUNDO-5.md`, «Cómo empieza y cómo acaba»): los obreros suben el último bloque por la
 * rampa, Rufo corona la pirámide con la punta dorada y el sol la enciende. Si hay un mundo siguiente, el brillo
 * cruza el mar y lo ve un barco cargado de trigo, que zarpa hacia una ciudad de arcos.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { GOLD, LIGHT, LIMESTONE_SHADE, SAND, SAND_LIGHT } from './art';

const SKY = 0x9fd6dc;
const DUSK = 0xf3b27a;
const DUNE = 0xe9c485;
const DUNE_DARK = 0xd6a765;
const RAMP = 0xc89753;
const NOTCH = 0x8f6433;
const SEA = 0x2f9fa8;
const SEA_LIGHT = 0xbfede6;

/** Dónde está cada cosa en la viñeta, desde su centro. */
const FLOOR = 112;
const PYRAMID = { x: -60, w: 330 } as const;
/** Cara de arriba de la pirámide sin punta. */
const TOP = { x: -60, y: -86 } as const;
/** Rampa: del suelo a lo alto. */
const FOOT = { x: 268, y: FLOOR } as const;
const HEAD = { x: -32, y: -84 } as const;
/** Hueco del último bloque, en el borde de la cara clara. */
const GAP = { x: -54, y: -73, w: 38, h: 20 } as const;

type G = Phaser.GameObjects.Graphics;

/** Punto de la rampa: `u` va de 0 (abajo) a 1 (arriba). */
const onRamp = (u: number): { x: number; y: number } => ({ x: FOOT.x + (HEAD.x - FOOT.x) * u, y: FOOT.y + (HEAD.y - FOOT.y) * u });

export const pyramidFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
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
  const right = w / 2;
  const foot = { tl: 0, tr: 0, bl: 36, br: 36 };

  // La obra: cielo de día, que se vuelve dorado, dunas, la pirámide y su rampa.
  const site = scene.add.container(0, 0);
  card.add(site);
  layer(site, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(SKY).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
  });
  const dusk = layer(site, (g) => g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36)).setAlpha(0);
  const glow = layer(site, (g) => {
    for (let r = 150; r >= 20; r -= 10) g.fillStyle(LIGHT, 0.05).fillCircle(TOP.x, TOP.y - 14, r);
  }).setAlpha(0);
  layer(site, (g) => {
    g.fillStyle(DUNE).fillEllipse(-210, FLOOR + 6, 420, 110).fillEllipse(210, FLOOR + 10, 420, 90);
    g.fillStyle(DUNE_DARK).fillRoundedRect(-w / 2, FLOOR, w, h / 2 - FLOOR, foot);
  });
  stand(site, 'egipto-gran-piramide', PYRAMID.x, FLOOR + 8, PYRAMID.w);
  layer(site, (g) => {
    g.fillStyle(RAMP).fillTriangle(FOOT.x, FOOT.y, HEAD.x, HEAD.y, 96, FLOOR);
    g.fillStyle(SAND_LIGHT).fillPoints([{ x: HEAD.x, y: HEAD.y - 4 }, { x: FOOT.x + 8, y: FOOT.y }, { x: FOOT.x - 14, y: FOOT.y }, { x: HEAD.x, y: HEAD.y + 12 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(NOTCH).fillRect(GAP.x - GAP.w / 2, GAP.y - GAP.h / 2, GAP.w, GAP.h);
  });

  const block = scene.add.graphics();
  block.fillStyle(LIMESTONE_SHADE).fillRect(-GAP.w / 2, -GAP.h / 2, GAP.w, GAP.h);
  block.fillStyle(SAND).fillRect(-GAP.w / 2, -GAP.h / 2, GAP.w, GAP.h - 5);
  block.fillStyle(SAND_LIGHT).fillRect(-GAP.w / 2, -GAP.h / 2, GAP.w, 5);
  const low = onRamp(0.3);
  const last = bakePiece(scene, block, { x: -GAP.w / 2, y: -GAP.h / 2, width: GAP.w, height: GAP.h }).setPosition(low.x, low.y - 13);
  const tall = { x: low.x + 42, y: low.y + 32 };
  const worker = stand(site, 'egipto-obrero', tall.x, tall.y, 36).setFlipX(true);
  site.add(last);
  // Rufo espera al pie de la rampa con la punta delante.
  const HELD = { x: -34, y: -22 };
  const fox = drawFox(scene, FOOT.x - 20, FLOOR + 10, 'idle', session.outfit, 74);
  site.add(fox);
  const tip = stand(site, 'egipto-punta', fox.x + HELD.x, fox.y + HELD.y, 46);
  /** El zorro y la punta que lleva van juntos. */
  const carry = (x: number, y: number, duration: number): void => {
    tween({ targets: fox, x, y, duration, ease: 'Sine.easeInOut' });
    tween({ targets: tip, x: x + HELD.x, y: y + HELD.y, duration, ease: 'Sine.easeInOut' });
  };

  // Roma, al otro lado del mar: la pirámide lejos, el barco del trigo y la ciudad de arcos.
  const sea = scene.add.container(0, 0).setAlpha(0);
  card.add(sea);
  layer(sea, (g) => {
    g.fillStyle(DUSK).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    for (let r = 120; r >= 20; r -= 10) g.fillStyle(LIGHT, 0.06).fillCircle(-right + 78, -20, r);
    g.fillStyle(SEA).fillRoundedRect(-w / 2, 46, w, h / 2 - 46, foot);
    g.fillStyle(DUNE_DARK).fillEllipse(-right + 84, 48, 150, 26).fillEllipse(right - 96, 48, 180, 30);
    g.fillStyle(SEA).fillRect(-right, 50, w, 20);
    g.fillStyle(SEA_LIGHT, 0.7);
    for (const [x, y, s] of [[-240, 84, 44], [-150, 128, 60], [-40, 160, 50], [90, 150, 64], [200, 96, 50], [240, 140, 40]] as const) g.fillRoundedRect(x, y, s, 5, 2.5);
  });
  stand(sea, 'egipto-piramide', -right + 78, 50, 92);
  stand(sea, 'egipto-arcos', right - 92, 50, 160);
  const beam = scene.add.graphics();
  for (let k = 0; k < 5; k++) beam.fillStyle(LIGHT, 0.24).fillEllipse(0, 0, 120 - k * 20, 22 - k * 4);
  const light = bakePiece(scene, beam, { x: -60, y: -11, width: 120, height: 22 }).setPosition(-right + 78, 66).setAlpha(0);
  sea.add(light);
  const ship = stand(sea, 'egipto-trigo', -50, 122, 190);

  /** Destellos que suben desde (x, y). */
  const sparks = (into: Phaser.GameObjects.Container, x: number, y: number, n: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 20, y, 'sparkle').setTint(GOLD).setScale(0.35);
      into.add(s);
      tween({ targets: s, y: y - 34 - (i % 3) * 14, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };

  return [
    { ms: 400, run: () => {} },
    // 1: el último bloque sube por la rampa y cierra la pirámide.
    {
      ms: 2600,
      run: () => {
        const end = onRamp(0.94);
        const go = { duration: 1700, ease: 'Sine.easeInOut' };
        tween({ targets: last, x: end.x, y: end.y - 13, ...go });
        tween({ targets: worker, x: end.x + 42, y: end.y + 32, ...go });
        for (let i = 0; i < 6; i++) at(i * 270, () => audio.sfx('egipto-arrastre'));
        at(1750, () => tween({ targets: last, x: GAP.x, y: GAP.y, duration: 260, ease: 'Quad.easeIn' }));
        at(2010, () => {
          audio.sfx('egipto-tope');
          sparks(site, GAP.x, GAP.y, 3);
        });
        at(2100, () => tween({ targets: worker, x: tall.x + 60, y: tall.y + 44, duration: 900, ease: 'Sine.easeIn' }));
      },
    },
    // 2: Rufo sube con la punta dorada y la pone en lo alto.
    {
      ms: 2700,
      run: () => {
        const end = onRamp(0.97);
        carry(end.x + 14, end.y + 2, 1700);
        for (let i = 0; i < 6; i++) at(i * 280, () => audio.sfx('tick', { index: i % 3 }));
        at(1800, () => {
          audio.sfx('jump');
          tween({ targets: fox, y: fox.y - 26, duration: 220, yoyo: true, ease: 'Quad.easeOut' });
          tween({ targets: tip, x: TOP.x, duration: 480, ease: 'Sine.easeInOut' });
          tween({ targets: tip, y: TOP.y + 2, duration: 480, ease: 'Back.easeIn' });
        });
      },
    },
    // El sol la enciende.
    {
      ms: 2300,
      run: () => {
        audio.sfx('prize');
        tween({ targets: dusk, alpha: 0.75, duration: 900 });
        tween({ targets: glow, alpha: 1, duration: 600 });
        tween({ targets: tip, scale: tip.scaleX * 1.12, duration: 260, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' });
        sparks(site, TOP.x, TOP.y - 40, 7);
        for (let i = 0; i < 5; i++) at(i * 130, () => audio.sfx('egipto-arpa', { index: i }));
      },
    },
    // 3: el brillo cruza el mar…
    {
      ms: 2000,
      next: true,
      run: () => {
        tween({ targets: sea, alpha: 1, duration: 500 });
        tween({ targets: light, alpha: 1, duration: 300, delay: 500 });
        tween({ targets: light, x: ship.x, duration: 1100, delay: 600, ease: 'Sine.easeInOut' });
        tween({ targets: ship, angle: 2, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        at(600, () => audio.sfx('egipto-arpa', { index: 4 }));
      },
    },
    // …y el barco del trigo zarpa hacia la ciudad de arcos.
    {
      ms: 2200,
      next: true,
      run: () => {
        audio.sfx('egipto-vela');
        sparks(sea, ship.x, 0, 4);
        tween({ targets: light, alpha: 0, duration: 500 });
        tween({ targets: ship, x: 96, y: 112, duration: 1900, ease: 'Sine.easeInOut' });
      },
    },
  ];
};
