/**
 * Dibujo de las cuevas a oscuras (`penumbra.ts`). La sombra es una sola imagen con el hueco de luz, pintada
 * una vez y movida con Rufo. Va por encima del paisaje y del suelo, y por debajo de los retos, los fosos, los
 * enemigos y las galletas, que se ven siempre; los bloques suben por encima de ella y las superficies llevan
 * un borde claro.
 */

import Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { GAME_H, MAX_W } from '../../config';
import { featureView, type FeatureHost } from '../../features/feature-view';
import { AMBIENTS } from '../../levels/ambients';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakeShape, bakeShared } from '../../ui/bake';
import { OCHRE, paintHand } from './art';
import { hangFromRoof } from './enemies-view';
import { LIGHT_RADIUS, NEAR, type Penumbra } from './penumbra';

/** Todo entre el paisaje (0) y lo que nunca se oscurece (de 2 en adelante). */
const PAINT_DEPTH = 0.5;
const SHADE_DEPTH = 1;
const GLOW_DEPTH = 1.2;
const EDGE_DEPTH = 1.4;
const TORCH_DEPTH = 1.6;
const HORN_DEPTH = 10.5;

/** La sombra se pinta pequeña y se amplía: es un degradado y no se nota. */
const SHADE_SCALE = 1 / 8;
const DARK = '26, 39, 64';
const DARK_ALPHA = 0.52;
const WARM = '255, 158, 74';
/** Lo que tarda en apagarse la luz por fuera del círculo (px). */
const FADE = 110;

const EDGE = 0xbcd3ee;
const EDGE_ALPHA = 0.75;

const TORCH_H = 132;
const WOOD = 0x8a6038;
const WOOD_DARK = 0x5e3d22;
const EMBER = 0xff8a3c;
const EMBER_LIGHT = 0xffd27a;
const TORCH_GLOW = 4.5 * TILE;
const LIGHT_MS = 420;

const PAINT_UP = 250;
const PAINT_MS = 700;

/** Mano y codo de Rufo: dónde lleva el cuerno, desde sus pies y mirando a la derecha. */
const HORN = { x: 44, y: 40, w: 44, h: 38 };

/** La pintora: su alto, la mano con la que ofrece el cuerno y lo que tarda en dárselo a Rufo. */
const PAINTER = { h: 206, handX: -66, handY: 118 };
const GIVE_MS = 650;

/** Círculo en degradado, en una textura que se suelta con la escena. `stops`: sitio (de 0 a 1), color y opacidad. */
function radial(scene: Phaser.Scene, key: string, w: number, h: number, r: number, stops: readonly (readonly [number, string, number])[]): string {
  if (scene.textures.exists(key)) return key;
  const canvas = scene.textures.createCanvas(key, w, h)!;
  const ctx = canvas.getContext();
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, r);
  for (const [at, rgb, alpha] of stops) g.addColorStop(at, `rgba(${rgb}, ${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  canvas.refresh();
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.textures.remove(key));
  return key;
}

/** La sombra cubre la pantalla más ancha aunque Rufo esté en una esquina. */
function drawShade(scene: Phaser.Scene): Phaser.GameObjects.Image {
  const outer = LIGHT_RADIUS * TILE + FADE;
  const edge = (LIGHT_RADIUS * TILE - FADE) / outer;
  const key = radial(scene, 'prehistoria-sombra', Math.ceil(MAX_W * 2.1 * SHADE_SCALE), Math.ceil(GAME_H * 2.1 * SHADE_SCALE), outer * SHADE_SCALE, [
    [0, WARM, 0.3],
    [edge, WARM, 0],
    [edge, DARK, 0],
    [1, DARK, DARK_ALPHA],
  ]);
  return scene.add.image(0, 0, key).setScale(1 / SHADE_SCALE).setDepth(SHADE_DEPTH);
}

/** Borde claro de lo que se pisa y de los fosos. */
function drawEdges({ scene, world }: FeatureHost): void {
  const line = (x: number, y: number, w: number, h: number): void => {
    scene.add.rectangle(x, y, w, h, EDGE, EDGE_ALPHA).setOrigin(0, 0).setDepth(EDGE_DEPTH);
  };
  for (const s of [...world.steps, ...world.platforms]) line(s.x + 12, s.top - 2, s.width - 24, 5);
  for (const p of world.spikes) {
    line(p.x - 70, GROUND_TOP - 2, 70, 5);
    line(p.x + p.width, GROUND_TOP - 2, 70, 5);
    line(p.x - 5, GROUND_TOP - 2, 5, 46);
    line(p.x + p.width, GROUND_TOP - 2, 5, 46);
  }
}

/** Pintura de la pared: por turnos, un bisonte y un grupo de manos. */
function drawPainting(scene: Phaser.Scene, i: number): Phaser.GameObjects.GameObject[] {
  if (i % 2 === 0) return [scene.add.image(0, 0, 'prehistoria-bisonte').setDisplaySize(230, 150).setFlipX(i % 4 === 2)];
  return ([[-66, 18, 74, -12], [4, -26, 84, 6], [72, 22, 66, 16]] as const).map(([x, y, size, angle]) =>
    bakeShared(scene, 'mano-pared', { x: 0, y: 0, width: 96, height: 96 }, (g) => paintHand(g, 96))
      .setDisplayOrigin(48, 48)
      .setPosition(x, y)
      .setScale(size / 96)
      .setAngle(angle),
  );
}

export const penumbraView = featureView<Penumbra>((host, data) => {
  const { scene, fox } = host;
  const shade = drawShade(scene);
  drawEdges(host);
  // Sin nubes en el paisaje, es una cueva: los carámbanos cuelgan del techo.
  if (AMBIENTS[host.world.ambient].cloud.alpha === 0) hangFromRoof(scene);
  for (const o of scene.children.list) if (o instanceof Phaser.GameObjects.Sprite && o.texture.key === 'block') o.setDepth(EDGE_DEPTH);

  const glow = radial(scene, 'prehistoria-resplandor', 128, 128, 64, [
    [0, '255, 176, 96', 0.52],
    [0.45, '230, 140, 80', 0.3],
    [1, '200, 110, 60', 0],
  ]);
  const stick = bakeShape(scene, 26, TORCH_H, (g) => {
    g.fillStyle(WOOD).fillRoundedRect(8, 14, 10, TORCH_H - 14, 5);
    g.fillStyle(WOOD_DARK).fillRoundedRect(3, 4, 20, 30, 7);
    g.fillStyle(OCHRE).fillRect(3, 20, 20, 5);
  });
  const flame = bakeShape(scene, 44, 58, (g) => {
    g.fillStyle(EMBER).fillEllipse(22, 38, 36, 38).fillTriangle(6, 32, 38, 32, 24, 0);
    g.fillStyle(EMBER_LIGHT).fillEllipse(22, 43, 20, 24).fillTriangle(13, 40, 31, 40, 23, 20);
  });
  const torches = data.torches.map((t) => {
    const x = t.x * TILE;
    const top = GROUND_TOP - TORCH_H;
    scene.add.image(x, top, stick).setOrigin(0.5, 0).setDepth(TORCH_DEPTH);
    return {
      x,
      lit: false,
      // Suma luz: devuelve el color al tramo por encima de la sombra.
      light: scene.add.image(x, top, glow).setDisplaySize(TORCH_GLOW * 2, TORCH_GLOW * 2).setBlendMode(Phaser.BlendModes.ADD).setDepth(GLOW_DEPTH).setAlpha(0).setVisible(false),
      fire: scene.add.image(x, top + 16, flame).setOrigin(0.5, 0.95).setDepth(TORCH_DEPTH).setVisible(false),
    };
  });
  const paintings = data.paintings.map((p, i) => ({
    x: p.x * TILE,
    seen: false,
    art: scene.add.container(p.x * TILE, GROUND_TOP - PAINT_UP, drawPainting(scene, i)).setDepth(PAINT_DEPTH).setAlpha(0),
  }));
  let notes = 0;

  const horn = scene.add.image(0, 0, 'prehistoria-cuerno').setDisplaySize(HORN.w, HORN.h).setDepth(HORN_DEPTH);
  const flicker = scene.add.image(0, 0, glow).setBlendMode(Phaser.BlendModes.ADD).setDepth(HORN_DEPTH);
  // Hasta que Rufo llega, la brasa la tiene la pintora; `given` va de 0 (en su mano) a 1 (en la de Rufo).
  const painter = data.painter && scene.add.image(data.painter.x * TILE, GROUND_TOP + 4, 'prehistoria-persona').setOrigin(0.5, 1).setFlipX(true).setDepth(TORCH_DEPTH);
  painter?.setScale(PAINTER.h / painter.height);
  const from = painter && { x: painter.x + PAINTER.handX, y: GROUND_TOP - PAINTER.handY };
  const gift = { given: painter ? 0 : 1, asked: !painter };
  const give = (): void => {
    gift.asked = true;
    audio.sfx('prehistoria-llama');
    scene.tweens.add({ targets: gift, given: 1, duration: GIVE_MS, ease: 'Sine.easeInOut' });
  };
  // La física mueve a Rufo después de `update`: la luz y el cuerno lo siguen entonces, como lo que lleva puesto.
  let light = 1;
  const follow = (time: number): void => {
    // Rufo está dibujado mirando a la izquierda.
    const dir = fox.flipX ? 1 : -1;
    const cos = Math.cos(fox.rotation);
    const sin = Math.sin(fox.rotation);
    const x = HORN.x * dir;
    horn.setPosition(fox.x + x * cos + HORN.y * sin, fox.y + x * sin - HORN.y * cos).setRotation(fox.rotation).setFlipX(dir < 0).setAlpha(fox.alpha);
    let lightX = fox.x;
    if (from && gift.given < 1) {
      const u = gift.given;
      // De una mano a otra, con un pequeño arco.
      horn.setPosition(from.x + (horn.x - from.x) * u, from.y + (horn.y - from.y) * u - Math.sin(Math.PI * u) * 46).setAlpha(1);
      lightX = from.x + (fox.x - from.x) * u;
    }
    const pulse = Math.sin(time / 210) * 0.5 + Math.sin(time / 130) * 0.5;
    flicker.setPosition(horn.x + 9 * dir, horn.y - 11).setDisplaySize(78 + pulse * 6, 78 + pulse * 6).setAlpha(horn.alpha);
    light += (host.light - light) * 0.12;
    shade.setPosition(lightX, fox.y - 60).setScale((light * (1 + pulse * 0.008)) / SHADE_SCALE);
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow));
  follow(0);

  const ignite = (t: (typeof torches)[number]): void => {
    t.lit = true;
    audio.sfx('prehistoria-llama');
    t.light.setVisible(true);
    t.fire.setVisible(true).setScale(0.2);
    scene.tweens.add({ targets: t.light, alpha: 1, duration: LIGHT_MS });
    scene.tweens.add({
      targets: t.fire,
      scale: 1,
      duration: LIGHT_MS,
      ease: 'Back.easeOut',
      onComplete: () => scene.tweens.add({ targets: t.fire, scaleY: 1.12, scaleX: 0.94, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }),
    });
  };

  return {
    update() {
      if (painter && !gift.asked && fox.x > painter.x - NEAR.painter * TILE) give();
      for (const t of torches) if (!t.lit && Math.abs(fox.x - t.x) < NEAR.torch * TILE) ignite(t);
      for (const p of paintings) {
        if (p.seen || Math.abs(fox.x - p.x) >= NEAR.painting * TILE) continue;
        p.seen = true;
        audio.sfx('prehistoria-palmo', { index: notes++ % 5 });
        scene.tweens.add({ targets: p.art, alpha: 1, duration: PAINT_MS });
      }
    },
  };
});
