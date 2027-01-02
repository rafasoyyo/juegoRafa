/** Las alas de tela en el nivel (`wings.ts`): percheros, aire caliente, toldos para los pequeños y páginas que se hacen pájaros. */

import Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { JUMP_SPEED, MAX_VELOCITY } from '../../level-course';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import * as art from './art';
import { catches, DRAUGHT_FROM, draughtAt, glide, pagesFor, type WingRun } from './wings';

/** Detrás del zorro (10). */
const BACK = 4.6;
const WINGS_DEPTH = 9.4;
const BIRD_DEPTH = 11.5;
const WINGS_W = 150;
/** Rebote en el toldo: algo más que un salto, para salir del foso. */
const BOUNCE = 1.08;
/** Estela de pintura al planear. */
const TRAIL = 26;
const TRAIL_EVERY = 45;
const TRAIL_MS = 1100;
const PAINTS = [0xc9473a, 0xe58338, 0xedbe42, 0x5d9a58, 0x3f7db3, 0x86548e] as const;
const WIND = 5;

interface Run extends WingRun {
  x0: number;
  x1: number;
  hung: Phaser.GameObjects.Image;
  rack: Phaser.GameObjects.Image;
  pages: { x: number; up: number; image: Phaser.GameObjects.Image; order: number }[];
  done: boolean;
}

export const wingsView = featureView<WingRun[]>((host, data) => {
  const { scene, fox, world, band } = host;
  const pits = world.spikes.map((z) => ({ x: z.x / TILE, width: z.width / TILE }));
  const mine = pits.filter((p) => data.some((r) => p.x >= r.inicio && p.x <= r.fin));

  const bird = (): Phaser.GameObjects.Image =>
    bakeShared(scene, 'renacimiento-pajarita', { x: -24, y: -20, width: 48, height: 38 }, (g) => {
      const tri = (color: number, ...p: [number, number, number, number, number, number]): void => void g.fillStyle(color).fillTriangle(...p);
      tri(art.PAPER_SHADE, -22, 8, 4, -18, 6, 8);
      tri(0xffffff, -6, 10, 10, -14, 14, 8);
      tri(art.PAPER, -20, -6, 14, 8, -4, 14);
      tri(art.TILE_RED, 12, 2, 23, -3, 13, 9);
    }).setDepth(BIRD_DEPTH);

  const runs: Run[] = data.map((r) => {
    const [x0, x1] = [r.inicio * TILE, r.fin * TILE];
    const rack = (x: number): Phaser.GameObjects.Image => {
      const image = scene.add.image(x, GROUND_TOP + 4, 'renacimiento-perchero').setOrigin(0.5, 1).setDepth(BACK);
      return image.setScale(190 / image.height);
    };
    const hang = (x: number): Phaser.GameObjects.Image => {
      const image = scene.add.image(x, GROUND_TOP - 140, 'renacimiento-alas').setDepth(BACK + 0.1);
      return image.setScale(128 / image.width);
    };
    rack(x0);
    return { ...r, x0, x1, rack: rack(x1), hung: hang(x0), done: false, pages: pagesFor(r, pits).map((p) => ({ ...p, order: -1, image: art.cell(scene, 'pagina', 46, p.x, GROUND_TOP - p.up).setDepth(BIRD_DEPTH) })) };
  });
  drawSigns();

  /** Junto al primer perchero, cómo se vuela: el botón de saltar con el dedo puesto y el zorro con las alas. */
  function drawSigns(): void {
    const first = runs[0];
    if (!first) return;
    const x = first.x0 - 112;
    const y = GROUND_TOP - 232;
    const g = scene.add.graphics().setDepth(BACK - 0.1);
    art.paintLegs(g, x - 84, y + 46, 168, GROUND_TOP);
    art.paintPanel(g, x - 84, y - 58, 168, 112);
    // Botón hundido, el dedo encima y tres ondas: se deja pulsado.
    g.fillStyle(0xd9b458).fillCircle(x - 38, y + 8, 25).fillStyle(0xffe6a0).fillCircle(x - 38, y + 5, 21);
    g.fillStyle(art.TILE_RED).fillTriangle(x - 50, y + 11, x - 26, y + 11, x - 38, y - 6);
    g.fillStyle(0xd99a72).fillRoundedRect(x - 30, y + 8, 15, 40, 7).fillRoundedRect(x - 30, y + 26, 30, 24, 8);
    g.lineStyle(3, art.TILE_RED);
    for (const r of [30, 36]) g.beginPath().arc(x - 38, y + 6, r, Math.PI * 1.15, Math.PI * 1.75).strokePath();
    bakePiece(scene, g, { x: x - 110, y: y - 60, width: 220, height: GROUND_TOP - y + 62 });
    const w = scene.add.image(x + 38, y - 14, 'renacimiento-alas').setDepth(BACK);
    w.setScale(70 / w.width);
    art.cell(scene, 'fox', 52, x + 38, y + 4).setDepth(BACK);
  }

  // Aire caliente: rayas que suben de cada foso ancho.
  const wind = mine
    .filter((p) => p.width >= DRAUGHT_FROM)
    .flatMap((p) =>
      Array.from({ length: WIND }, (_, k) => ({
        x: (p.x + ((k + 0.5) * p.width) / WIND) * TILE,
        phase: (k * 0.37) % 1,
        image: bakeShared(scene, 'renacimiento-aire', { x: -14, y: -34, width: 28, height: 68 }, (g) => {
          g.fillStyle(0xffffff, 0.75);
          for (let i = 0; i < 9; i++) g.fillCircle(Math.sin(i * 0.7) * 7, -26 + i * 6.5, 4 - Math.abs(i - 4) * 0.4);
        }).setDepth(BACK),
      })),
    );

  // Con 3-4 años, un toldo a ras de suelo devuelve a Rufo arriba.
  const awnings = band !== 'small' ? [] : mine.map((p) => {
    const image = scene.add.image((p.x + p.width / 2) * TILE, GROUND_TOP + 2, 'renacimiento-toldo').setOrigin(0.5, 0.1).setDepth(5);
    image.setDisplaySize(p.width * TILE + 12, 40);
    return { from: p.x * TILE, to: (p.x + p.width) * TILE, image, scale: image.scaleY };
  });

  const wear = scene.add.image(0, 0, 'renacimiento-alas').setDepth(WINGS_DEPTH).setVisible(false);
  const full = WINGS_W / wear.width;
  const trail = Array.from({ length: TRAIL }, (_, k) => {
    const color = PAINTS[k % PAINTS.length]!;
    return { born: -Infinity, image: bakeShared(scene, `renacimiento-gota-${color}`, { x: -9, y: -9, width: 18, height: 18 }, (g) => void g.fillStyle(color).fillCircle(0, 0, 8)).setDepth(WINGS_DEPTH - 0.2).setVisible(false) };
  });

  let flying: Run | undefined;
  let open = 0;
  let gliding = false;
  let caught = 0;
  let drop = 0;
  let nextDrop = 0;
  let now = 0;

  const putOn = (r: Run): void => {
    flying = r;
    caught = r.pages.filter((p) => p.order >= 0).length;
    wear.setVisible(true);
    r.hung.setVisible(false);
    audio.sfx('renacimiento-lona');
  };
  const takeOff = (): void => {
    const r = flying!;
    flying = undefined;
    gliding = false;
    wear.setVisible(false);
    fox.setMaxVelocity(fox.body.maxVelocity.x, MAX_VELOCITY.y);
    const done = fox.x > r.x1;
    r.hung.setVisible(true).setX(done ? r.x1 : r.x0);
    if (!done || r.done) return;
    r.done = true;
    audio.sfx('renacimiento-lona');
    // Los pájaros de papel dan una vuelta y se van volando al cuaderno.
    r.pages.filter((p) => p.order >= 0).sort((a, b) => a.order - b.order).forEach((p, k) => {
      scene.tweens.add({ targets: p.image, x: r.x1 + Math.cos(k * 1.1) * 90, y: GROUND_TOP - 260 + Math.sin(k * 1.1) * 46, duration: 420, delay: k * 40, ease: 'Sine.easeInOut' });
      scene.tweens.add({ targets: p.image, x: r.x1 + 420 + k * 30, y: -60, delay: 620 + k * 110, duration: 900, ease: 'Quad.easeIn', onStart: () => audio.sfx('renacimiento-campana', { index: k }), onComplete: () => p.image.setVisible(false) });
    });
  };

  // Tras la física, como lo que Rufo lleva puesto.
  const follow = (): void => {
    const r = flying;
    if (!r) return;
    const side = fox.flipX ? 1 : -1;
    const flap = gliding ? Math.sin(now / 130) * 0.06 : 0;
    wear.setPosition(fox.x - side * 4, fox.y - 74).setScale(full * (0.45 + 0.55 * open) * (1 + flap), full * (0.8 + 0.3 * open)).setAngle(side * (gliding ? 4 : 0)).setAlpha(fox.alpha);
    for (const p of r.pages) {
      if (p.order < 0) continue;
      // Vuelan detrás de Rufo, en dos filas.
      const back = 52 + Math.floor(p.order / 2) * 34;
      const tx = fox.x - side * back;
      const ty = fox.y - 92 + (p.order % 2 ? 40 : 0) + Math.sin(now / 190 + p.order) * 7;
      p.image.setPosition(p.image.x + (tx - p.image.x) * 0.16, p.image.y + (ty - p.image.y) * 0.16).setFlipX(side < 0);
      p.image.scaleY = 0.8 + 0.2 * Math.sin(now / 80 + p.order);
    }
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow));

  return {
    update(time, delta) {
      now = time;
      for (const w of wind) {
        const u = (time / 1500 + w.phase) % 1;
        w.image.setPosition(w.x, GROUND_TOP + 30 - u * 250).setAlpha(Math.sin(u * Math.PI) * 0.55);
      }
      for (const t of trail) {
        if (!t.image.visible) continue;
        const u = (time - t.born) / TRAIL_MS;
        if (u >= 1) t.image.setVisible(false);
        else t.image.setAlpha(1 - u).setScale(1.1 - 0.7 * u);
      }
      if (flying && (fox.x < flying.x0 || fox.x > flying.x1)) takeOff();
      if (!flying) for (const r of runs) if (fox.x >= r.x0 && fox.x <= r.x1) putOn(r);
      const r = flying;
      if (!r) return;
      const { body } = fox;
      const feet = GROUND_TOP - body.bottom;
      // El tope de caída del salto con alas es solo para medir los fosos: sin pulsar se cae como siempre.
      if (body.maxVelocity.y !== MAX_VELOCITY.y) fox.setMaxVelocity(body.maxVelocity.x, MAX_VELOCITY.y);
      const vy = host.grounded ? undefined : glide(body.velocity.y, host.pressed.jump, draughtAt(data, mine, fox.x / TILE), feet);
      if (vy !== undefined) {
        fox.setVelocityY(vy);
        if (!gliding) audio.sfx('renacimiento-lona');
        if (time >= nextDrop) {
          nextDrop = time + TRAIL_EVERY;
          const t = trail[drop++ % TRAIL]!;
          t.born = time;
          t.image.setPosition(fox.x - (fox.flipX ? 30 : -30), fox.y - 66 + Math.sin(time / 120) * 12).setVisible(true).setAlpha(1).setScale(1.1);
        }
      }
      gliding = vy !== undefined;
      open += ((gliding ? 1 : 0) - open) * Math.min(1, delta / 90);
      for (const a of awnings) {
        if (body.velocity.y <= 0 || feet > 4 || fox.x < a.from || fox.x > a.to) continue;
        fox.setVelocityY(-BOUNCE * JUMP_SPEED);
        host.support();
        audio.sfx('renacimiento-lona');
        scene.tweens.killTweensOf(a.image);
        a.image.scaleY = a.scale;
        scene.tweens.add({ targets: a.image, scaleY: a.scale * 1.7, duration: 110, yoyo: true });
      }
      for (const p of r.pages) {
        if (p.order >= 0) continue;
        // Las que esperan se mecen en el aire.
        p.image.setAngle(Math.sin(time / 380 + p.x) * 12).setY(GROUND_TOP - p.up + Math.sin(time / 520 + p.x) * 6);
        if (r.done || !catches(p, fox.x, feet)) continue;
        p.order = caught++;
        audio.sfx('renacimiento-papel');
        audio.sfx('renacimiento-campana', { index: p.order });
        const { x, y } = p.image;
        p.image.destroy();
        p.image = bird().setPosition(x, y);
      }
    },
  };
});
