/**
 * Final de la isla (`docs/MUNDO-3.md`, «El huevo y el final»): el huevo con sus 12 manchas está en el nido
 * del cráter; la mamá dinosaurio se asoma, el huevo se mueve, se abre y sale un bebé que da un saltito.
 * Si el mundo siguiente se puede abrir, después el bebé lleva a Rufo a una cueva con pinturas y una hoguera
 * apagada; si no, se queda ahí.
 */

import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { COLORS } from '../config';
import { DINO_COLORS } from '../ui/quiz/island-art';
import { drawIslandEgg, drawSpot, eggPoints, SHELL, SHELL_DARK } from '../ui/island-egg';
import { bakePiece } from '../ui/bake';
import { drawFox } from '../ui/characters';
import { session } from '../state';
import type { FinaleDef } from './finale';

const SKY = 0x5a5f7d;
const SKY_LOW = 0xc98a7e;
const BASALT = 0x3a3540;
const BASALT_LIGHT = 0x524b58;
const NEST = 0x8a6a3f;
const NEST_LIGHT = 0xb08a52;
const GLOW = 0xff9b4a;
const EYE = 0xf3b23a;
const INK = 0x2b2233;
const EGG = 150;
const CAVE = 0x3b3034;
const CAVE_WALL = 0x8a6f5f;
const CAVE_LIGHT = 0xa88a74;
const OCHRE = 0x9c3f26;
const CHARCOAL = 0x40302e;
/** Alto del suelo de la cueva. */
const CAVE_FLOOR = 84;

export const hatchFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  // Tarjeta: cielo de atardecer volcánico, resplandor del cráter y su borde de basalto.
  const g = scene.add.graphics();
  g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
  g.fillStyle(SKY).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
  g.fillStyle(SKY_LOW).fillRect(-w / 2, -h / 2 + h * 0.45, w, h * 0.25);
  g.fillStyle(GLOW, 0.35).fillEllipse(0, h / 2 - 90, w * 0.9, 120);
  card.add(g);

  // La mamá se asoma por detrás del borde del cráter, a la derecha: empieza escondida tras la roca.
  const rimTop = h / 2 - 96;
  const mother = scene.add.container(w * 0.3, rimTop + 46, [drawMother(scene)]).setAlpha(0);
  card.add(mother);
  const rim = scene.add.graphics();
  rim.fillStyle(BASALT).fillRoundedRect(-w / 2, rimTop, w, 96, { tl: 0, tr: 0, bl: 36, br: 36 });
  rim.fillStyle(BASALT_LIGHT).fillEllipse(-w * 0.26, rimTop + 2, w * 0.4, 24).fillEllipse(w * 0.27, rimTop + 6, w * 0.36, 20);
  card.add(rim);

  // El nido con el huevo.
  const nestY = h / 2 - 96;
  const nestBack = scene.add.graphics();
  nestBack.fillStyle(NEST).fillEllipse(-20, nestY - 6, 230, 64);
  card.add(nestBack);
  const egg = scene.add.container(-20, nestY - EGG / 2 + 4, [drawIslandEgg(scene, EGG, Array.from({ length: 12 }, (_, i) => i + 1))]);
  card.add(egg);
  const nestFront = scene.add.graphics();
  nestFront.fillStyle(NEST_LIGHT).fillEllipse(-20, nestY + 12, 250, 52);
  nestFront.fillStyle(NEST);
  for (let i = 0; i < 8; i++) nestFront.fillRoundedRect(-130 + i * 30, nestY + 2 + (i % 2) * 8, 34, 7, 3);
  card.add(nestFront);
  const crack = scene.add.graphics();
  card.add(crack);
  const baby = scene.add.container(egg.x, egg.y + 10, [drawBaby(scene)]).setScale(0.2).setAlpha(0);
  card.add(baby);

  return [
    { ms: 400, run: () => {} },
    // 1: la mamá se asoma despacio, con su llamada grave.
    {
      ms: 1100,
      run: () => {
        audio.sfx('brachio');
        tween({ targets: mother, y: rimTop - 44, alpha: 1, duration: 1000, ease: 'Sine.easeOut' });
      },
    },
    // 2: el huevo se mueve, tres veces.
    {
      ms: 1200,
      run: () => {
        for (let i = 0; i < 3; i++) at(i * 380, () => audio.sfx('tick', { index: 3 + i }));
        tween({ targets: egg, angle: { from: -8, to: 8 }, duration: 120, yoyo: true, repeat: 4, onComplete: () => egg.setAngle(0) });
      },
    },
    // 3: se raja.
    {
      ms: 600,
      run: () => {
        audio.sfx('stone');
        crack.lineStyle(5, SHELL_DARK).strokePoints(
          [-34, -6, -20, -20, -6, -4, 8, -20, 22, -4, 34, -16].reduce<Phaser.Math.Vector2[]>((pts, v, i, a) => (i % 2 === 0 ? [...pts, new Phaser.Math.Vector2(egg.x + v, egg.y + a[i + 1]! - 6)] : pts), []),
        );
        tween({ targets: egg, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => egg.setAngle(0) });
      },
    },
    // 4: la parte de arriba sale volando, el bebé asoma y da un saltito.
    {
      ms: 800,
      run: () => {
        audio.sfx('prize');
        crack.clear();
        // La cáscara se parte por encima de la fila de en medio: la tapa (con las manchas de arriba) sale volando.
        const cut = -EGG * 0.06;
        const cap = scene.add.graphics();
        cap.fillStyle(SHELL).fillPoints(eggPoints(EGG).filter((p) => p.y < cut), true);
        for (let l = 9; l <= 12; l++) drawSpot(cap, l, EGG, true);
        cap.setPosition(egg.x, egg.y);
        card.add(cap);
        const whole = egg.list[0] as Phaser.GameObjects.Graphics;
        whole.setVisible(false);
        const bottom = scene.add.graphics();
        bottom.fillStyle(SHELL_DARK).fillPoints(eggPoints(EGG).filter((p) => p.y > cut), true);
        bottom.fillStyle(SHELL).fillPoints(eggPoints(EGG * 0.97).filter((p) => p.y > cut + 4), true);
        for (let l = 1; l <= 8; l++) drawSpot(bottom, l, EGG, true);
        egg.add(bottom);
        card.bringToTop(baby);
        card.bringToTop(egg);
        card.bringToTop(nestFront);
        card.bringToTop(cap);
        tween({ targets: cap, x: egg.x + 90, y: egg.y - 150, angle: 140, alpha: 0, duration: 700, ease: 'Quad.easeOut' });
        tween({ targets: baby, y: egg.y - 46, scale: 1, alpha: 1, duration: 450, ease: 'Back.easeOut' });
        for (let i = 0; i < 6; i++) {
          const s = scene.add.image(egg.x + Phaser.Math.Between(-40, 40), egg.y - 50, 'sparkle').setTint(EYE).setScale(0.4);
          card.add(s);
          tween({ targets: s, y: s.y - 60, scale: 1.3, alpha: 0, angle: 90, delay: i * 80, duration: 600, onComplete: () => s.destroy() });
        }
      },
    },
    // 5: saltito del bebé; la mamá baja la cabeza hacia él.
    {
      ms: 1700,
      run: () => {
        audio.sfx('jump');
        tween({ targets: baby, y: egg.y - 96, duration: 260, yoyo: true, ease: 'Quad.easeOut' });
        tween({ targets: mother, x: w * 0.24, angle: -10, duration: 700, ease: 'Sine.easeInOut' });
      },
    },
    // 6: la cueva: el bebé entra tirando de Rufo y las pinturas aparecen una a una.
    {
      ms: 4200,
      next: true,
      run: () => {
        const { root, paintings } = drawCave(scene, w, h);
        card.add(root);
        const floor = h / 2 - CAVE_FLOOR;
        const guide = scene.add.container(w * 0.4, floor - 50, [drawBaby(scene)]).setAlpha(0);
        const fox = drawFox(scene, w * 0.4 + 90, floor + 8, 'idle', session.outfit, 104).setAlpha(0);
        root.add([guide, fox]);
        tween({ targets: root, alpha: 1, duration: 500 });
        for (const [who, x] of [[guide, w * 0.12], [fox, w * 0.12 + 96]] as const) {
          tween({ targets: who, alpha: 1, duration: 250, delay: 350 });
          tween({ targets: who, x, duration: 1300, delay: 350, ease: 'Sine.easeInOut' });
          tween({ targets: who, y: '-=12', duration: 163, delay: 350, yoyo: true, repeat: 3, ease: 'Sine.easeOut' });
        }
        paintings.forEach((p, i) =>
          at(1500 + i * 380, () => {
            audio.sfx('glyph', { index: i });
            tween({ targets: p, alpha: 1, duration: 420 });
          }),
        );
      },
    },
  ];
};

/** Cabeza y arranque del cuello de la mamá, mirando a la izquierda (hacia el nido). Estilo documental, sin sonrisa. */
function drawMother(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const [body, dark, light] = DINO_COLORS.brachio;
  const g = scene.add.graphics();
  // Cuello hacia abajo (lo tapa el borde del cráter) y cabeza alargada encima.
  g.fillStyle(dark).fillRoundedRect(12, -6, 44, 110, 20);
  g.fillStyle(body).fillRoundedRect(8, -10, 44, 110, 20);
  g.fillStyle(dark).fillEllipse(-8, -14, 104, 50);
  g.fillStyle(body).fillEllipse(-4, -20, 104, 48);
  g.fillStyle(light, 0.6).fillEllipse(-12, -4, 76, 12);
  g.fillStyle(EYE).fillCircle(10, -30, 8);
  g.fillStyle(INK).fillEllipse(10, -30, 3.5, 12);
  g.fillStyle(dark).fillCircle(-46, -24, 3);
  return g;
}

/** El bebé: cuerpo redondo, cuello corto y cabeza grande, mirando a la izquierda. */
function drawBaby(scene: Phaser.Scene): Phaser.GameObjects.Graphics {
  const [body, dark, light] = DINO_COLORS.brachio;
  const g = scene.add.graphics();
  g.fillStyle(dark).fillEllipse(6, 34, 70, 44);
  g.fillStyle(body).fillEllipse(4, 30, 68, 40);
  g.fillStyle(body).fillRoundedRect(-18, -14, 22, 44, 10);
  g.fillStyle(dark).fillEllipse(-22, -18, 50, 32);
  g.fillStyle(body).fillEllipse(-22, -22, 50, 30);
  g.fillStyle(light, 0.7).fillEllipse(6, 42, 40, 10);
  g.fillStyle(EYE).fillCircle(-26, -26, 6);
  g.fillStyle(INK).fillEllipse(-26, -26, 3, 9);
  return g;
}

/** Interior de la cueva, con sus pinturas (aún sin ver) y una hoguera apagada. Tapa toda la viñeta. */
function drawCave(scene: Phaser.Scene, w: number, h: number): { root: Phaser.GameObjects.Container; paintings: Phaser.GameObjects.Image[] } {
  const area = { x: -w / 2, y: -h / 2, width: w, height: h };
  const root = scene.add.container(0, 0).setAlpha(0);
  const layer = (draw: (g: Phaser.GameObjects.Graphics) => void): Phaser.GameObjects.Image => {
    const g = scene.add.graphics();
    draw(g);
    const img = bakePiece(scene, g, area);
    root.add(img);
    return img;
  };
  const floor = h / 2 - CAVE_FLOOR;
  layer((g) => {
    g.fillStyle(CAVE).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(CAVE_WALL).fillEllipse(0, floor - 90, w * 0.94, 330);
    g.fillStyle(CAVE_LIGHT, 0.6).fillEllipse(w * 0.06, floor - 100, w * 0.7, 230);
    g.fillStyle(CAVE).fillRoundedRect(-w / 2, floor, w, CAVE_FLOOR, { tl: 0, tr: 0, bl: 36, br: 36 });
    for (const [x, len] of [[-0.36, 60], [-0.2, 38], [0.05, 46], [0.24, 34], [0.38, 64]] as const) g.fillTriangle(w * x - 24, -h / 2, w * x + 24, -h / 2, w * x, -h / 2 + 20 + len);
    // La hoguera apagada: piedras grises y leña sin llama.
    const fx = -w * 0.25;
    g.lineStyle(13, NEST).lineBetween(fx - 36, floor - 16, fx + 34, floor + 6);
    g.lineStyle(13, NEST_LIGHT).lineBetween(fx + 36, floor - 16, fx - 34, floor + 6);
    g.fillStyle(0x857d86);
    for (const [dx, dy] of [[-58, 4], [-32, 14], [0, 18], [32, 14], [58, 4]] as const) g.fillEllipse(fx + dx, floor + dy, 32, 20);
  });
  const hand = (g: Phaser.GameObjects.Graphics, x: number, y: number, s: number): void => {
    g.fillEllipse(x, y, s * 0.52, s * 0.56);
    g.lineStyle(s * 0.13, OCHRE);
    for (const [dx, dy] of [[-0.44, -0.12], [-0.2, -0.62], [-0.03, -0.7], [0.14, -0.64], [0.3, -0.48]] as const) {
      g.lineBetween(x + dx * s * 0.45, y - s * 0.05, x + dx * s, y + dy * s).fillCircle(x + dx * s, y + dy * s, s * 0.065);
    }
  };
  const paintings = [
    layer((g) => {
      g.fillStyle(OCHRE);
      hand(g, -w * 0.33, floor - 120, 50);
      hand(g, -w * 0.24, floor - 160, 44);
    }),
    // Un bisonte de perfil: la joroba, la cabeza baja con el cuerno y las patas.
    layer((g) => {
      const [x, y] = [-w * 0.02, floor - 140];
      g.fillStyle(OCHRE).fillEllipse(x + 26, y + 4, 104, 50).fillEllipse(x - 18, y - 8, 74, 68).fillEllipse(x - 58, y + 14, 44, 38);
      g.lineStyle(8, OCHRE);
      for (const dx of [-30, -14, 48, 64]) g.lineBetween(x + dx, y + 16, x + dx - 3, y + 54);
      g.lineStyle(4, CHARCOAL).lineBetween(x + 76, y, x + 88, y + 24);
      g.lineStyle(5, CHARCOAL).beginPath().arc(x - 72, y - 8, 12, 0.2, Math.PI * 0.95).strokePath();
      g.fillStyle(CHARCOAL).fillCircle(x - 60, y + 10, 3);
    }),
    // Una hoguera pintada: lo que falta en esa cueva.
    layer((g) => {
      const [x, y] = [w * 0.26, floor - 130];
      g.fillStyle(OCHRE).fillTriangle(x - 26, y + 14, x + 26, y + 14, x, y - 44).fillTriangle(x - 34, y + 14, x, y + 14, x - 22, y - 18).fillTriangle(x + 34, y + 14, x, y + 14, x + 22, y - 18);
      g.lineStyle(6, CHARCOAL).lineBetween(x - 34, y + 30, x + 34, y + 18).lineBetween(x + 34, y + 30, x - 34, y + 18);
    }),
  ];
  for (const p of paintings) p.setAlpha(0);
  return { root, paintings };
}
