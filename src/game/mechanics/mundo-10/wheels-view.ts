/**
 * Ruedas en el nivel (`wheels.ts`). Las plataformas no tienen cuerpo: cuando una recoge a Rufo, un apoyo invisible se
 * pone bajo sus pies y se mueve con ella, así que corre, se para y salta como en el suelo.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakePiece, bakeShared } from '../../ui/bake';
import { BRASS, COPPER, COPPER_DARK, COPPER_LIGHT, gear, IRON, IRON_DARK, NIGHT, WOOD } from './art';
import { boards, SEAT_LOW, SEAT_W, SEATS, seatAt, WHEEL_PERIOD, type SeatState, type Wheel } from './wheels';

/** Por detrás de Rufo y delante del paisaje. */
const DEPTH = 4;
/** Del eje de la plataforma a su cara de arriba: cuelga. */
const HANG = 34;
/** Apoyo: más grueso que lo que se cae en un fotograma. */
const PERCH_H = 40;
/** En cuánto se acomoda Rufo a la plataforma, en ms. */
const SETTLE_MS = 70;

const seatImage = (scene: Phaser.Scene): Phaser.GameObjects.Image =>
  bakeShared(scene, 'inventos-asiento', { x: -SEAT_W / 2 - 2, y: -HANG - 8, width: SEAT_W + 4, height: HANG + 30 }, (g) => {
    g.lineStyle(5, IRON_DARK).lineBetween(0, -HANG, -SEAT_W * 0.36, 2).lineBetween(0, -HANG, SEAT_W * 0.36, 2);
    g.fillStyle(COPPER_DARK).fillRoundedRect(-SEAT_W / 2, 2, SEAT_W, 18, 6);
    g.fillStyle(COPPER).fillRoundedRect(-SEAT_W / 2, 0, SEAT_W, 13, 6);
    g.fillStyle(COPPER_LIGHT).fillRoundedRect(-SEAT_W / 2 + 5, 1, SEAT_W - 10, 4, 2);
    g.fillStyle(BRASS).fillCircle(0, -HANG, 7).fillStyle(NIGHT).fillCircle(0, -HANG, 3);
  });

export const wheelsView = featureView<Wheel[]>((host, data) => {
  const { scene, fox } = host;
  const views = data.map((w) => {
    const r = w.radius * TILE;
    const x = w.x * TILE;
    const cy = GROUND_TOP - SEAT_LOW - r - HANG;
    const g = scene.add.graphics().setDepth(DEPTH - 1);
    // Caballete.
    g.lineStyle(14, IRON).lineBetween(x, cy, x - r * 0.62, GROUND_TOP).lineBetween(x, cy, x + r * 0.62, GROUND_TOP);
    g.fillStyle(WOOD).fillRoundedRect(x - r * 0.62 - 22, GROUND_TOP - 10, r * 1.24 + 44, 14, 5);
    bakePiece(scene, g, { x: x - r * 0.62 - 24, y: cy - 8, width: r * 1.24 + 48, height: GROUND_TOP - cy + 14 });
    const rim = scene.add.graphics();
    rim.lineStyle(9, IRON_DARK).strokeCircle(0, 0, r).lineStyle(4, IRON).strokeCircle(0, 0, r);
    for (let k = 0; k < SEATS; k++) {
      const a = (k / SEATS) * Math.PI * 2 + Math.PI / 2;
      rim.lineStyle(8, IRON).lineBetween(0, 0, Math.cos(a) * r, Math.sin(a) * r);
    }
    const ring = bakePiece(scene, rim, { x: -r - 6, y: -r - 6, width: 2 * r + 12, height: 2 * r + 12 }).setPosition(x, cy).setDepth(DEPTH);
    const hub = gear(scene, 16, 5.2, BRASS).setPosition(x, cy).setDepth(DEPTH);
    const seats = Array.from({ length: SEATS }, () => seatImage(scene).setDepth(DEPTH));
    return { w, x, ring, hub, seats };
  });
  const perch = scene.add.zone(0, 0, SEAT_W, PERCH_H);
  // Fijo: se coloca a mano en cada fotograma, y Rufo lo pisa como al suelo.
  scene.physics.add.existing(perch, true);
  const body = perch.body as Phaser.Physics.Arcade.StaticBody;
  body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
  body.enable = false;
  host.solid(perch);

  const now: SeatState = { x: 0, up: 0 };
  const was: SeatState = { x: 0, up: 0 };
  let riding: { wheel: Wheel; seat: number } | undefined;
  const rides = data.map((wheel) => Array.from({ length: SEATS }, (_, seat) => ({ wheel, seat })));
  /** Diferencia entre los pies y la plataforma al subirse: se deshace enseguida. */
  let gap = 0;
  let feetWas = 0;
  let timeWas = 0;
  const leave = (): void => {
    riding = undefined;
    body.enable = false;
  };
  return {
    update(time, delta) {
      const cam = scene.cameras.main;
      const before = timeWas === 0 ? time - delta : timeWas;
      timeWas = time;
      for (const v of views) {
        if (v.x < cam.scrollX - 4 * TILE || v.x > cam.scrollX + cam.width + 4 * TILE) continue;
        v.ring.rotation = -v.w.dir * (time / WHEEL_PERIOD) * Math.PI * 2;
        v.hub.rotation = v.ring.rotation;
        for (let k = 0; k < SEATS; k++) {
          seatAt(v.w, k, time, now);
          v.seats[k]!.setPosition(now.x, GROUND_TOP - now.up);
        }
      }
      const { body: b } = fox;
      const feet = GROUND_TOP - b.bottom;
      const vy = b.velocity.y;
      if (riding) {
        seatAt(riding.wheel, riding.seat, time, now);
        if (vy < -50 || Math.abs(b.center.x - now.x) > SEAT_W / 2 + b.width * 0.35) leave();
      }
      if (!riding && !host.pressed.jump) {
        for (const wheel of rides) {
          if (riding || Math.abs(wheel[0]!.wheel.x * TILE - b.center.x) > 3 * TILE) continue;
          for (const r of wheel) {
            seatAt(r.wheel, r.seat, time, now);
            if (Math.abs(b.center.x - now.x) > SEAT_W / 2) continue;
            seatAt(r.wheel, r.seat, before, was);
            if (!boards(feet, feetWas, now.up, was.up, vy, host.grounded)) continue;
            riding = r;
            gap = feet - now.up;
            fox.setVelocityY(0);
            audio.sfx('inventos-engranaje', { index: r.seat });
            break;
          }
        }
      }
      feetWas = feet;
      if (!riding) return;
      seatAt(riding.wheel, riding.seat, time, now);
      seatAt(riding.wheel, riding.seat, before, was);
      gap *= Math.exp(-delta / SETTLE_MS);
      const up = now.up + gap;
      host.carry(now.x - was.x, feet - up);
      feetWas = up;
      perch.setPosition(now.x, GROUND_TOP - up + PERCH_H / 2);
      body.enable = true;
      body.updateFromGameObject();
      fox.setVelocityY(0);
      host.support();
    },
  };
});
