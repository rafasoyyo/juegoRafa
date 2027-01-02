/**
 * El robot que imita en el nivel (`companion.ts`): su piso de luz, el botón, la marca del suelo y el escalón que baja.
 * El robot no tiene cuerpo: repite el sitio que tenía Rufo medio segundo antes.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import { BAD, BRASS, BRASS_DARK, CREAM, CREAM_DARK, drawGlow, GLOW, MINT, MINT_DARK, NIGHT, Robot, sparks } from './art';
import { BUTTON_HALF, BUTTON_UP, ECHO_MS, FLOOR_UP, pushes, ROBOT_H, ROBOT_JUMP, robotX, STEP_LOW, STEP_W, stepX, TRIES, type Companion } from './companion';

/** Por detrás de Rufo y delante del paisaje. */
const DEPTH = 4;
/** Apoyo del escalón: más grueso que lo que se cae en un fotograma. */
const PERCH_H = 40;
const DROP_MS = 620;
/** Sitios de Rufo que se guardan: medio segundo a 120 Hz, y de sobra. */
const TRAIL = 128;
/** Lo que levanta los pies para contar como salto, en px. */
const AIR = 30;

export const companionView = featureView<Companion[]>((host, data) => {
  const { scene, fox, band, lalo } = host;
  const half = BUTTON_HALF[band];
  const views = data.map((c) => {
    const [x, w] = [c.x * TILE, c.width * TILE];
    const floorY = GROUND_TOP - FLOOR_UP;
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    // Piso de luz: se ve que no es para Rufo.
    g.fillStyle(MINT, 0.18).fillRoundedRect(x, floorY, w, 26, 10);
    g.fillStyle(MINT, 0.85).fillRoundedRect(x, floorY, w, 7, 4);
    for (let px = x + 20; px < x + w - 12; px += 42) g.fillStyle(MINT, 0.4).fillRect(px, floorY + 12, 20, 4);
    // El botón cuelga de un brazo.
    const bx = c.boton * TILE;
    const by = floorY - BUTTON_UP;
    g.fillStyle(CREAM_DARK).fillRect(bx - 5, by - 74, 10, 52).fillStyle(CREAM).fillRoundedRect(bx - half * 0.7, by - 84, half * 1.4, 16, 7);
    bakePiece(scene, g, { x, y: by - 86, width: w, height: BUTTON_UP + 116 });
    const button = bakeShared(scene, `ia-boton-${half}`, { x: -half - 2, y: -24, width: half * 2 + 4, height: 26 }, (b) => {
      b.fillStyle(BRASS_DARK).fillRoundedRect(-half * 0.8, -24, half * 1.6, 14, 6).fillStyle(0xa93029).fillRoundedRect(-half * 0.66, -12, half * 1.32, 12, 6).fillStyle(BAD).fillRoundedRect(-half * 0.66, -14, half * 1.32, 9, 5);
    }).setPosition(bx, by).setDepth(DEPTH);
    // La marca del suelo, justo debajo: ahí tiene que saltar Rufo.
    const spot = bakeShared(scene, `ia-marca-salto-${half}`, { x: -half, y: -66, width: half * 2, height: 72 }, (b) => {
      b.fillStyle(MINT_DARK).fillEllipse(0, 0, half * 1.8, 12).fillStyle(GLOW).fillEllipse(0, -1, half * 1.5, 7);
      b.fillStyle(GLOW, 0.9).fillTriangle(-15, -40, 15, -40, 0, -62).fillRect(-5, -42, 10, 20);
    }).setPosition(bx, GROUND_TOP + 2).setDepth(DEPTH - 1).setAlpha(0.5);
    const glow = drawGlow(scene, bx, GROUND_TOP - 10, half * 2.6).setDepth(DEPTH - 1).setAlpha(0);
    const robot = new Robot(scene, x + 60, floorY + 3, ROBOT_H);
    robot.root.setDepth(DEPTH);
    const sx = (stepX(c) + STEP_W / 2) * TILE;
    const step = bakeShared(scene, 'ia-escalon', { x: (-STEP_W * TILE) / 2, y: 0, width: STEP_W * TILE, height: 30 }, (b) => {
      const sw = STEP_W * TILE;
      b.fillStyle(BRASS_DARK).fillRoundedRect(-sw / 2, 4, sw, 24, 10).fillStyle(BRASS).fillRoundedRect(-sw / 2, 0, sw, 22, 10).fillStyle(GLOW).fillRoundedRect(-sw / 2 + 6, 2, sw - 12, 6, 3);
      for (const k of [-1, 0, 1]) b.fillStyle(NIGHT).fillCircle(k * 44, 14, 4);
    }).setPosition(sx, floorY - 150).setDepth(DEPTH).setAlpha(0.35);
    const perch = scene.add.zone(sx, GROUND_TOP - STEP_LOW * TILE + PERCH_H / 2, STEP_W * TILE, PERCH_H);
    scene.physics.add.existing(perch, true);
    const body = perch.body as Phaser.Physics.Arcade.StaticBody;
    body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    body.enable = false;
    host.solid(perch);
    return { c, x, w, bx, floorY, button, spot, glow, robot, step, body, done: false, helped: false, tries: 0, jumping: false, pose: 'down' };
  });

  const press = (v: (typeof views)[number]): void => {
    v.done = true;
    audio.sfx('ia-boton');
    scene.tweens.add({ targets: v.button, y: v.button.y - 7, duration: 90 });
    v.spot.setVisible(false);
    v.glow.setAlpha(0);
    v.robot.face('thanks');
    sparks(scene, v.bx, v.button.y, DEPTH + 2);
    scene.tweens.add({ targets: v.step, alpha: 1, duration: 160 });
    scene.tweens.add({
      targets: v.step,
      y: GROUND_TOP - STEP_LOW * TILE,
      duration: DROP_MS,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        v.body.enable = true;
        audio.sfx('ia-luz', { index: 3 });
      },
    });
  };

  const xs = new Float64Array(TRAIL);
  const ups = new Float64Array(TRAIL);
  const ts = new Float64Array(TRAIL).fill(-Infinity);
  let head = 0;
  let read = 0;
  return {
    update(time) {
      const { body } = fox;
      const up = Math.max(0, GROUND_TOP - body.bottom);
      xs[head] = body.center.x;
      ups[head] = up;
      ts[head] = time;
      head = (head + 1) % TRAIL;
      // Lo que hacía Rufo hace medio segundo: el último sitio guardado que ya tiene esa edad.
      while ((read + 1) % TRAIL !== head && ts[(read + 1) % TRAIL]! <= time - ECHO_MS) read = (read + 1) % TRAIL;
      const wasX = xs[read]!;
      const robotUp = ups[read]! * ROBOT_JUMP;
      const cam = scene.cameras.main;
      for (const v of views) {
        if (v.x > cam.scrollX + cam.width + TILE || v.x + v.w < cam.scrollX - TILE) continue;
        const { root } = v.robot;
        const x = robotX(v.c, wasX);
        if (Math.abs(x - root.x) > 0.4) root.scaleX = x > root.x ? 1 : -1;
        const moving = Math.abs(x - root.x) > 0.4 && robotUp === 0;
        root.setPosition(x, v.floorY + 3 - robotUp);
        root.angle = moving ? Math.sin(time / 70) * 4 : 0;
        const pose = robotUp > 6 ? 'salta' : 'down';
        if (pose !== v.pose) v.robot.pose((v.pose = pose));
        if (v.done) continue;
        const under = Math.abs(body.center.x - v.bx) <= half;
        v.glow.setAlpha(under ? 1 : 0.25 + 0.2 * Math.sin(time / 260));
        v.spot.setAlpha(under ? 1 : 0.55);
        if (!v.helped && pushes(v.c, x, robotUp, half)) {
          press(v);
          continue;
        }
        // Un salto del robot que no da en el botón: al tercero, lo pulsa Lalo.
        if (robotUp > AIR * ROBOT_JUMP && wasX > v.x && wasX < v.x + v.w) v.jumping = true;
        else if (v.jumping && robotUp === 0) {
          v.jumping = false;
          v.robot.face('on');
          if (++v.tries >= TRIES && !v.helped && !lalo.flying) {
            v.helped = true;
            lalo.flyTo(v.bx, v.button.y + 40, () => {
              press(v);
              scene.time.delayedCall(500, () => lalo.home());
            });
          }
        }
      }
    },
  };
});
