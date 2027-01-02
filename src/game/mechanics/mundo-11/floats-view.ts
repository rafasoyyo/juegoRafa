/**
 * Los asteroides que flotan en el nivel (`floats.ts`). No tienen cuerpo: cuando uno recoge a Rufo, un apoyo invisible se
 * pone bajo sus pies y se mueve con él, así que corre, se para y salta como en el suelo.
 */

import type Phaser from 'phaser';
import { audio } from '../../audio/audio-engine';
import { featureView } from '../../features/feature-view';
import { GROUND_TOP, TILE } from '../../levels/types';
import { bakeShared } from '../../ui/bake';
import { glow, paintRock, TEAL } from './art';
import { FLOAT_W, floatAt, lands, type Float, type FloatState } from './floats';

/** Por detrás de Rufo y delante del paisaje. */
const DEPTH = 4;
const W = FLOAT_W * TILE;
const H = 46;
/** Apoyo: más grueso que lo que se cae en un fotograma. */
const PERCH_H = 40;

export const floatsView = featureView<Float[]>((host, data) => {
  const { scene, fox } = host;
  const views = data.map((f) => {
    const light = glow(scene, 0, 0, 120, TEAL).setDepth(DEPTH - 1);
    const rock = bakeShared(scene, 'universo-flotante', { x: -W / 2 - 1, y: -1, width: W + 2, height: H + 3 }, (g) => paintRock(g, W, H, 0xa9a3c6, 0x6a6490)).setDepth(DEPTH);
    light.setDisplaySize(W * 0.8, 46);
    return { f, light, rock, dip: 0 };
  });
  const perch = scene.add.zone(0, 0, W, PERCH_H);
  scene.physics.add.existing(perch, true);
  const body = perch.body as Phaser.Physics.Arcade.StaticBody;
  body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
  body.enable = false;
  host.solid(perch);

  const now: FloatState = { x: 0, up: 0 };
  const was: FloatState = { x: 0, up: 0 };
  let riding: (typeof views)[number] | undefined;
  let feetWas = 0;
  let timeWas = 0;
  return {
    update(time, delta) {
      const cam = scene.cameras.main;
      const before = timeWas === 0 ? time - delta : timeWas;
      timeWas = time;
      const { body: b } = fox;
      const feet = GROUND_TOP - b.bottom;
      const vy = b.velocity.y;
      for (const v of views) {
        // Cede un poco al pisarlo.
        v.dip += ((v === riding ? 7 : 0) - v.dip) * Math.min(1, delta / 120);
        const x = v.f.x * TILE;
        if (x < cam.scrollX - 5 * TILE || x > cam.scrollX + cam.width + 5 * TILE) continue;
        floatAt(v.f, time, now);
        v.rock.setPosition(now.x, GROUND_TOP - now.up + v.dip);
        v.light.setPosition(now.x, GROUND_TOP - now.up + H + 4 + v.dip).setAlpha(0.5 + 0.2 * Math.sin(time / 260));
      }
      if (riding) {
        floatAt(riding.f, time, now);
        if (vy < -50 || Math.abs(b.center.x - now.x) > W / 2 + b.width * 0.35) {
          riding = undefined;
          body.enable = false;
        }
      }
      if (!riding) {
        for (const v of views) {
          if (Math.abs(v.f.x * TILE - b.center.x) > 5 * TILE) continue;
          floatAt(v.f, time, now);
          if (Math.abs(b.center.x - now.x) > W / 2) continue;
          floatAt(v.f, before, was);
          if (!lands(feet, feetWas, now.up, was.up, vy)) continue;
          riding = v;
          fox.setVelocityY(0);
          audio.sfx('universo-flota');
          break;
        }
      }
      feetWas = feet;
      if (!riding) return;
      floatAt(riding.f, time, now);
      floatAt(riding.f, before, was);
      host.carry(now.x - was.x, feet - now.up);
      feetWas = now.up;
      perch.setPosition(now.x, GROUND_TOP - now.up + PERCH_H / 2);
      body.enable = true;
      body.updateFromGameObject();
      fox.setVelocityY(0);
      host.support();
    },
  };
});
