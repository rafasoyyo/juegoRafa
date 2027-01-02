/**
 * Final del Renacimiento (`docs/MUNDO-9.md`, «Cómo empieza y cómo acaba»): vuelve la última página y el cuaderno se
 * cierra con su cinta; la inventora lo abre por el final y hay un engranaje dibujado. Si hay un mundo siguiente, el
 * engranaje se levanta del papel y mueve otros hasta un gran reloj parado.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { COLORS } from '../../config';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import * as art from './art';
import { BOOK, drawingAt, PAGES } from './notebook';
import { bakeBook } from './notebook-view';

const FLOOR = 112;
const BOOK_SIZE = 236;
/** Dientes de la casilla del engranaje: los vecinos giran al revés y a otro ritmo según su tamaño. */
const TURN = 300;

type G = Phaser.GameObjects.Graphics;
type Box = Phaser.GameObjects.Container;

export const gearsFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  /** Dibujo fijo del tamaño de la viñeta. */
  const layer = (into: Box, draw: (g: G) => void): void => {
    const g = scene.add.graphics();
    draw(g);
    into.add(bakePiece(scene, g, area));
  };
  /** Dibujo de `height` px de alto, con el pie en (x, y). */
  const stand = (into: Box, key: string, x: number, y: number, height: number): Phaser.GameObjects.Image => {
    const img = scene.add.image(x, y, `renacimiento-${key}`).setOrigin(0.5, 1);
    img.setScale(height / img.height);
    into.add(img);
    return img;
  };
  const foot = { tl: 0, tr: 0, bl: 36, br: 36 };
  const sparks = (into: Box, x: number, y: number, n: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 24, y, 'sparkle').setTint(art.BRASS).setScale(0.35);
      into.add(s);
      tween({ targets: s, y: y - 34 - (i % 3) * 14, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };
  const hop = (target: Phaser.GameObjects.Image | Box, up: number, repeat: number, delay = 0): void => tween({ targets: target, y: target.y - up, delay, duration: 220, yoyo: true, repeat, ease: 'Quad.easeOut' });

  // 1. El taller, con el cuaderno abierto sobre la mesa.
  const shop = scene.add.container(0, 0);
  card.add(shop);
  layer(shop, (g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(0xead2a0).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    // Dos ventanas con la ciudad al fondo y una viga.
    for (const x of [-w / 2 + 92, w / 2 - 92]) {
      g.fillStyle(art.STONE_LIGHT).fillRoundedRect(x - 54, -h / 2 + 34, 108, 138, { tl: 54, tr: 54, bl: 4, br: 4 });
      g.fillStyle(0x8fc3d6).fillRoundedRect(x - 44, -h / 2 + 44, 88, 122, { tl: 44, tr: 44, bl: 0, br: 0 });
      g.fillStyle(art.SAGE).fillCircle(x, -h / 2 + 140, 28);
      g.fillStyle(art.TILE_RED).fillRect(x - 44, -h / 2 + 140, 88, 26);
      g.fillStyle(art.STONE_LIGHT).fillRect(x - 3, -h / 2 + 44, 6, 122);
    }
    g.fillStyle(art.WOOD_DARK).fillRect(-w / 2, -h / 2 + 14, w, 14);
    g.fillStyle(art.WOOD).fillRoundedRect(-w / 2, 78, w, h / 2 - 78, foot);
    g.fillStyle(art.WOOD_LIGHT).fillRect(-w / 2, 78, w, 10);
  });
  const size = BOOK_SIZE;
  const book = scene.add.container(0, 4);
  shop.add(book);
  book.add(bakeBook(scene, size * BOOK.w, size * BOOK.h));
  const side = size * BOOK.drawing;
  for (let l = 1; l < PAGES; l++) {
    const p = drawingAt(l)!;
    book.add(art.cell(scene, `dibujo-${l}`, side, p.x * size, p.y * size));
  }
  const end = drawingAt(PAGES)!;
  const last = scene.add.container(w / 2 + 40, -h / 2 - 50, [art.cell(scene, 'pagina', side * 1.15), art.cell(scene, `dibujo-${PAGES}`, side)]).setAngle(160);
  book.add(last);
  // Cerrado, con su cinta.
  const shut = scene.add.graphics();
  const [cw, ch] = [size * BOOK.w * 0.52, size * BOOK.h];
  shut.fillStyle(0x000000, 0.16).fillRoundedRect(-cw / 2, -ch / 2 + 10, cw, ch, 12);
  shut.fillStyle(art.PAPER_SHADE).fillRoundedRect(-cw / 2 + 6, -ch / 2 + 5, cw, ch, 10);
  shut.fillStyle(art.TILE_DARK).fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 12);
  shut.fillStyle(art.TILE_RED).fillRoundedRect(-cw / 2 + 12, -ch / 2, cw - 12, ch - 5, 12);
  shut.fillStyle(art.BRASS).fillRect(cw / 2 - 34, -ch / 2, 12, ch);
  shut.fillStyle(art.PAPER).fillRoundedRect(-cw / 2 + 30, -46, cw - 84, 74, 8);
  const closed = scene.add.container(0, 4, [bakePiece(scene, shut, { x: -cw / 2 - 4, y: -ch / 2 - 4, width: cw + 14, height: ch + 18 })]).setVisible(false);
  const seal = scene.add.image(-12, -10, 'renacimiento-alas');
  closed.add(seal.setScale((cw * 0.42) / seal.width));
  shop.add(closed);
  const inventor = stand(shop, 'inventora', -w / 2 + 96, h / 2 - 20, 190);
  const fox = drawFox(scene, w / 2 - 92, FLOOR + 62, 'idle', session.outfit, 92);
  shop.add(fox);

  // 2. El cuaderno de cerca, abierto por el final: un engranaje a tinta.
  const close = scene.add.container(0, 0).setAlpha(0);
  card.add(close);
  layer(close, (g) => {
    g.fillStyle(art.WOOD).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(art.WOOD_DARK, 0.4);
    for (let y = -h / 2 + 46; y < h / 2 - 12; y += 52) g.fillRect(-w / 2 + 6, y, w - 12, 4);
  });
  close.add(bakeBook(scene, w - 130, h - 64));
  const gear = art.cell(scene, 'engranaje', 176, (w - 130) * 0.25, -4).setAlpha(0);
  close.add(gear);

  // 3. El engranaje sale del papel y mueve otros, hasta el gran reloj.
  const tower = scene.add.container(0, 0).setAlpha(0);
  card.add(tower);
  layer(tower, (g) => {
    g.fillStyle(0x4b4674).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(0x6a5f92).fillRoundedRect(-w / 2, -h / 2 + 80, w, h - 80, foot);
    g.fillStyle(0x3a3658);
    for (const [x, tw, th] of [[-300, 90, 120], [-196, 70, 170], [-110, 110, 96], [40, 80, 130]] as const) g.fillRect(x, h / 2 - 40 - th, tw, th + 4);
    // La torre del reloj.
    g.fillStyle(art.OCHRE_DARK).fillRect(112, -h / 2 + 8, 196, h - 44);
    g.fillStyle(art.OCHRE).fillRect(112, -h / 2 + 8, 158, h - 44);
    g.fillStyle(0x3a3658).fillRoundedRect(-w / 2, h / 2 - 44, w, 44, foot);
  });
  const clock = art.cell(scene, 'reloj', 172, 196, -44);
  tower.add(clock);
  const gears = ([[-232, 48, 148], [-118, -18, 126], [-8, 44, 126], [86, -12, 96]] as const).map(([x, y, s], k) => {
    const image = art.cell(scene, k === 0 ? 'engranaje' : 'pieza-engranaje', s * (k === 0 ? 1 : 1.5), x, y).setData({ dir: k % 2 ? -1 : 1, speed: 148 / s });
    tower.add(image);
    return image;
  });
  const looker = drawFox(scene, -60, FLOOR + 66, 'idle', session.outfit, 78);
  tower.add(looker);

  return [
    { ms: 400, run: () => {} },
    // 1: vuelve la última página…
    {
      ms: 1700,
      run: () => {
        audio.sfx('renacimiento-papel');
        tween({ targets: last, x: end.x * size, duration: 1150, ease: 'Sine.easeOut' });
        tween({ targets: last, y: end.y * size, angle: 0, duration: 1150, ease: 'Sine.easeInOut' });
        at(1150, () => {
          audio.sfx('renacimiento-campana', { index: 7 });
          sparks(shop, end.x * size, end.y * size, 4);
        });
      },
    },
    // …y el cuaderno se cierra con su cinta.
    {
      ms: 1600,
      run: () => {
        tween({ targets: book, scaleX: 0.5, duration: 360, ease: 'Quad.easeIn', onComplete: () => book.setVisible(false) });
        at(360, () => {
          audio.sfx('renacimiento-madera');
          closed.setVisible(true).setScale(0.95, 1.05);
          tween({ targets: closed, scaleX: 1, scaleY: 1, duration: 240, ease: 'Back.easeOut' });
          hop(fox, 26, 2, 150);
          hop(inventor, 8, 1, 200);
        });
      },
    },
    // 2: la inventora lo abre por el final: hay un engranaje dibujado.
    {
      ms: 1900,
      run: () => {
        audio.sfx('renacimiento-papel');
        tween({ targets: close, alpha: 1, duration: 420 });
        at(650, () => {
          audio.sfx('renacimiento-pincel');
          tween({ targets: gear, alpha: 1, duration: 600 });
        });
      },
    },
    // 3: empieza a girar en el papel y se levanta…
    {
      ms: 1700,
      next: true,
      run: () => {
        for (let i = 0; i < 3; i++) at(i * 420, () => audio.sfx('renacimiento-cuerda'));
        tween({ targets: gear, angle: TURN, duration: 1700, ease: 'Quad.easeIn' });
        tween({ targets: gear, scale: gear.scale * 1.35, delay: 900, duration: 800, ease: 'Sine.easeIn' });
      },
    },
    // …mueve otro, y otro más, hasta un gran reloj parado.
    {
      ms: 3000,
      next: true,
      run: () => {
        tween({ targets: tower, alpha: 1, duration: 420 });
        gears.forEach((g, k) => {
          const { dir, speed } = g.data.getAll() as { dir: number; speed: number };
          at(300 + k * 420, () => {
            audio.sfx('renacimiento-cuerda');
            audio.sfx('renacimiento-campana', { index: k });
            tween({ targets: g, angle: dir * speed * TURN, duration: 3000 - 300 - k * 420, ease: 'Linear' });
          });
        });
        // El reloj tiembla, pero no anda: eso queda para el mundo siguiente.
        at(2100, () => {
          audio.sfx('renacimiento-madera');
          tween({ targets: clock, angle: 4, duration: 90, yoyo: true, repeat: 3 });
          sparks(tower, 196, -110, 5);
          hop(looker, 20, 1);
        });
      },
    },
  ];
};
