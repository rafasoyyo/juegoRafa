/**
 * Final de la prehistoria (`docs/MUNDO-4.md`, «El hogar y el final»): se enciende la última piedra, Rufo entrega
 * el cuerno con la brasa a la pintora, la hoguera prende y el clan se acerca a calentarse, con el mamut al
 * fondo. Si hay un mundo siguiente, la luz descubre en la roca un sol y tres triángulos que se vuelven pirámides.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { COLORS } from '../../config';
import { session } from '../../state';
import type { FinaleDef } from '../../story/finale';
import { bakePiece } from '../../ui/bake';
import { drawFox } from '../../ui/characters';
import { fitImage } from '../../ui/round-button';
import { OCHRE, SNOW, SNOW_SHADE } from './art';
import { EMBER, paintLogs, paintStone } from './hearth-view';

const NIGHT = 0x1f2b40;
const PEAK = 0x33435a;
const ROCK = 0x5d4e47;
const ROCK_LIGHT = 0x75635a;
const EARTH = 0x4a5262;
const GOLD = 0xe9a23b;
const GOLD_DARK = 0xb5652b;

/** Dónde está cada cosa en la viñeta, desde su centro. */
const FLOOR = 112;
const FIRE_X = 0;
const PAINTER_X = 112;
const FOX_X = -62;
/** Piedras de delante del hogar: la última en encenderse, la del medio. */
const FRONT: readonly (readonly [number, number])[] = [[-62, 8], [-33, 17], [33, 17], [62, 8], [0, 21]];
/** Triángulos de la pared: centro, pie, ancho y alto. */
const TRIANGLES: readonly (readonly [number, number, number, number])[] = [[118, -48, 96, 78], [196, -48, 74, 58], [258, -48, 54, 42]];
const SUN = { x: 246, y: -138, r: 17 } as const;

type G = Phaser.GameObjects.Graphics;

/** Persona del clan de `height` px, con los pies en (0, 0). */
const person = (scene: Phaser.Scene, height: number): Phaser.GameObjects.Image => {
  const img = scene.add.image(0, 0, 'prehistoria-persona').setOrigin(0.4, 1);
  return img.setScale(height / img.height);
};

export const hearthFinale: FinaleDef = ({ scene, card, w, h, at, tween }) => {
  const area = { x: -w / 2 - 4, y: -h / 2 - 4, width: w + 8, height: h + 16 };
  /** Dibujo fijo del tamaño de la viñeta. */
  const layer = (draw: (g: G) => void): Phaser.GameObjects.Image => {
    const g = scene.add.graphics();
    draw(g);
    const img = bakePiece(scene, g, area);
    card.add(img);
    return img;
  };
  const right = w / 2;

  // Noche helada a la izquierda y la pared de roca a la derecha.
  layer((g) => {
    g.fillStyle(COLORS.shadow).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 36);
    g.fillStyle(NIGHT).fillRoundedRect(-w / 2, -h / 2, w, h, 36);
    g.fillStyle(COLORS.white, 0.8);
    for (const [x, y, r] of [[-270, -150, 2.4], [-190, -120, 2], [-110, -160, 2.4], [-60, -90, 2], [-240, -80, 2]] as const) g.fillCircle(x, y, r);
    g.fillStyle(PEAK).fillTriangle(-w / 2, FLOOR, -w / 2, 10, -170, FLOOR).fillTriangle(-270, FLOOR, -130, -50, 40, FLOOR);
    g.fillStyle(ROCK).fillRoundedRect(44, -h / 2, right - 44, h / 2 + FLOOR + 6, { tl: 0, tr: 36, bl: 0, br: 0 });
    g.fillStyle(ROCK).fillTriangle(10, -h / 2, 46, -h / 2, 46, 40).fillTriangle(46, 0, 46, FLOOR, 22, FLOOR);
    g.fillStyle(ROCK_LIGHT).fillTriangle(10, -h / 2, 70, -h / 2, 62, 30).fillTriangle(60, -20, 72, FLOOR, 30, FLOOR);
  });
  // Lo que alumbra la hoguera: luz por capas, apagada al principio.
  const glow = layer((g) => {
    for (let r = 210; r >= 40; r -= 14) g.fillStyle(EMBER, 0.05).fillEllipse(FIRE_X, FLOOR - 40, r * 2.1, r * 1.05);
  }).setAlpha(0);

  // La pared: triángulos de ocre que se vuelven pirámides, con su sol.
  const painted = layer((g) => {
    g.lineStyle(5, OCHRE);
    for (const [x, y, tw, th] of TRIANGLES) g.strokeTriangle(x - tw / 2, y, x, y - th, x + tw / 2, y);
    g.strokeCircle(SUN.x, SUN.y, SUN.r);
    paintRays(g, OCHRE);
  }).setAlpha(0);
  const golden = layer((g) => {
    for (const [x, y, tw, th] of [...TRIANGLES].reverse()) {
      g.fillStyle(GOLD).fillTriangle(x - tw / 2, y, x, y - th, x + tw / 2, y);
      g.fillStyle(GOLD_DARK).fillTriangle(x + tw * 0.14, y, x, y - th, x + tw / 2, y);
    }
    g.fillStyle(GOLD).fillCircle(SUN.x, SUN.y, SUN.r + 2);
    paintRays(g, GOLD);
  }).setAlpha(0);

  const mammoth = fitImage(scene.add.image(0, 0, 'prehistoria-mamut'), 190).setOrigin(0.5, 1).setPosition(-222, FLOOR + 2).setAlpha(0.55);
  card.add(mammoth);
  const ground = scene.add.graphics();
  ground.fillStyle(EARTH).fillRoundedRect(-w / 2, FLOOR, w, h / 2 - FLOOR, { tl: 0, tr: 0, bl: 36, br: 36 });
  ground.fillStyle(SNOW_SHADE).fillRect(-w / 2, FLOOR, w, 16);
  ground.fillStyle(SNOW).fillRect(-w / 2, FLOOR - 4, w, 12);
  card.add(bakePiece(scene, ground, area));

  // El clan espera a la derecha; la pintora, junto al hogar.
  const adult = person(scene, 122).setPosition(282, FLOOR + 4).setFlipX(true);
  const child = person(scene, 84).setPosition(236, FLOOR + 8).setFlipX(true);
  const painter = person(scene, 132).setPosition(PAINTER_X, FLOOR + 6).setFlipX(true);
  card.add([adult, child, painter]);
  const fire = scene.add.image(FIRE_X, FLOOR + 8, 'icon-campfire').setOrigin(0.5, 0.92);
  const fireScale = 104 / fire.height;
  fire.setScale(0);
  const logs = scene.add.graphics();
  paintLogs(logs, FIRE_X, FLOOR + 10, 76);
  const woodpile = bakePiece(scene, logs, { x: -60, y: FLOOR - 40, width: 120, height: 60 });
  card.add([woodpile, fire]);
  const stones = scene.add.graphics();
  FRONT.forEach(([x, y], i) => paintStone(stones, FIRE_X + x, FLOOR + y, 17, 10, i < FRONT.length - 1));
  card.add(bakePiece(scene, stones, area));
  const [lastX, lastY] = FRONT[FRONT.length - 1]!;
  const lastG = scene.add.graphics();
  paintStone(lastG, 0, 0, 17, 10, true);
  const last = bakePiece(scene, lastG, { x: -28, y: -18, width: 56, height: 36 }).setPosition(FIRE_X + lastX, FLOOR + lastY).setScale(0);
  card.add(last);

  const fox = drawFox(scene, -150, FLOOR + 6, 'idle', session.outfit, 92);
  const horn = fitImage(scene.add.image(-118, FLOOR - 34, 'prehistoria-cuerno'), 46);
  card.add([fox, horn]);

  /** Chispas que suben desde (`x`, `y`). */
  const sparks = (x: number, y: number, n: number, tint: number): void => {
    for (let i = 0; i < n; i++) {
      const s = scene.add.image(x + (i - (n - 1) / 2) * 16, y, 'sparkle').setTint(tint).setScale(0.35);
      card.add(s);
      tween({ targets: s, y: y - 50 - (i % 3) * 18, scale: 1.1, alpha: 0, angle: 90, delay: i * 70, duration: 650, onComplete: () => s.destroy() });
    }
  };

  return [
    { ms: 400, run: () => {} },
    // 1: se enciende la última piedra.
    {
      ms: 800,
      run: () => {
        audio.sfx('prehistoria-llama');
        tween({ targets: last, scale: 1, duration: 480, ease: 'Back.easeOut' });
        sparks(FIRE_X + lastX, FLOOR + lastY, 3, EMBER);
      },
    },
    // 2: Rufo se acerca con el cuerno y se lo da a la pintora.
    {
      ms: 1900,
      run: () => {
        tween({ targets: fox, x: FOX_X - 32, duration: 700, ease: 'Sine.easeInOut' });
        tween({ targets: horn, x: FOX_X, duration: 700, ease: 'Sine.easeInOut' });
        for (let i = 0; i < 3; i++) at(i * 230, () => audio.sfx('tick', { index: i }));
        at(850, () => {
          audio.sfx('jump');
          tween({ targets: horn, x: PAINTER_X - 46, duration: 700, ease: 'Sine.easeInOut' });
          tween({ targets: horn, y: FLOOR - 118, duration: 350, yoyo: true, ease: 'Quad.easeOut' });
        });
      },
    },
    // 3: ella deja la brasa entre la leña y la hoguera prende.
    {
      ms: 1500,
      run: () => {
        tween({ targets: horn, angle: -70, x: PAINTER_X - 56, y: FLOOR - 52, duration: 380, ease: 'Sine.easeInOut' });
        const ember = scene.add.circle(PAINTER_X - 74, FLOOR - 58, 7, EMBER).setAlpha(0);
        card.add(ember);
        tween({ targets: ember, alpha: 1, duration: 60, delay: 380 });
        tween({ targets: ember, x: FIRE_X, y: FLOOR - 10, delay: 420, duration: 380, ease: 'Quad.easeIn', onComplete: () => ember.destroy() });
        at(800, () => {
          audio.sfx('prize');
          audio.sfx('prehistoria-llama');
          woodpile.setVisible(false);
          tween({ targets: fire, scale: fireScale, duration: 520, ease: 'Back.easeOut' });
          tween({ targets: glow, alpha: 1, duration: 700 });
          tween({ targets: horn, alpha: 0, duration: 300 });
          sparks(FIRE_X, FLOOR - 70, 6, EMBER);
        });
      },
    },
    // 4: el clan se acerca a calentarse y el mamut sale de la oscuridad.
    {
      ms: 2400,
      run: () => {
        tween({ targets: fire, scaleY: fireScale * 1.06, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        tween({ targets: child, x: 178, duration: 1000, ease: 'Sine.easeInOut' });
        tween({ targets: adult, x: 238, duration: 1200, ease: 'Sine.easeInOut' });
        tween({ targets: mammoth, x: -200, alpha: 1, duration: 1300, ease: 'Sine.easeInOut' });
        at(350, () => audio.sfx('prehistoria-mamut'));
        at(1300, () => {
          audio.sfx('jump');
          tween({ targets: fox, y: fox.y - 34, duration: 230, yoyo: true, ease: 'Quad.easeOut' });
        });
      },
    },
    // 5: la luz descubre el dibujo de la roca, que se vuelve de oro: el mundo siguiente.
    {
      ms: 1300,
      next: true,
      run: () => {
        audio.sfx('prehistoria-soplo');
        tween({ targets: painted, alpha: 1, duration: 900 });
      },
    },
    {
      ms: 2000,
      next: true,
      run: () => {
        audio.sfx('prize');
        tween({ targets: golden, alpha: 1, duration: 800 });
        tween({ targets: painted, alpha: 0, duration: 500, delay: 600 });
        sparks(190, -70, 7, GOLD);
      },
    },
  ];
};

/** Rayos del sol de la pared. */
function paintRays(g: G, color: number): void {
  g.lineStyle(5, color);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.lineBetween(SUN.x + Math.cos(a) * (SUN.r + 8), SUN.y + Math.sin(a) * (SUN.r + 8), SUN.x + Math.cos(a) * (SUN.r + 17), SUN.y + Math.sin(a) * (SUN.r + 17));
  }
}
