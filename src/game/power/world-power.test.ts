import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GRAVITY, GROUND_TOP, JUMP_SPEED } from '../level-course';
import { NORMAL_JUMP } from '../levels/jump';
import { toWorld } from '../levels/parse';
import { RUN_SPEED, TILE } from '../levels/types';
import { WORLDS } from '../worlds/registry';
import { BOOST_HEIGHT, boostedJump } from './power';
import {
  fasterJump,
  FLY_CAP,
  FLY_RISE,
  FOLD_BEFORE,
  foldZones,
  freeTrack,
  GLIDE_FALL,
  landsOn,
  MAGNET_MS,
  PAVE_REACH,
  paveState,
  pickPowerBlock,
  POWER_RULES,
  powerBlocks,
  PowerClock,
  powerRule,
  TILE_STEP_W,
  tileStepFeet,
  type PowerEffect,
  WORLD_POWER_MS,
} from './world-power';

const SVG = join(__dirname, '../../../public/assets/svg/power');
const AIR = { vy: 0, feet: 100, held: false, pressed: false, jump: JUMP_SPEED };

describe('poder de cada mundo', () => {
  it('todos los mundos publicados tienen uno, con su dibujo y sin repetir', () => {
    for (const w of WORLDS) {
      if (!w.gate?.devOnly) expect(w.power, `a «${w.id}» le falta su poder`).toBeDefined();
      if (w.power) expect(existsSync(join(SVG, `${w.power.item}.svg`)), w.power.item).toBe(true);
    }
    const effects = WORLDS.flatMap((w) => (w.power ? [w.power.effect] : []));
    expect(new Set(effects).size).toBe(effects.length);
  });

  it.each(WORLDS.filter((w) => w.power).map((w) => [w.id, w] as const))('%s: en todos los niveles hay un bloque para él, distinto del de la fresa y con sitio para usarlo', (_id, world) => {
    for (const data of world.levels) {
      const level = toWorld(data);
      for (let fruit = 0; fruit < level.blocks.length; fruit++) {
        const at = pickPowerBlock(level, world.power!.effect, fruit);
        expect(at, data.id).toBeGreaterThanOrEqual(0);
        expect(at).not.toBe(fruit);
        for (const i of powerBlocks(level, world.power!.effect, fruit)) {
          const track = powerRule(world.power!.effect).folds ? freeTrack(level, level.blocks[i]!.x) : Infinity;
          expect(track / TILE, `${data.id}, bloque ${i}`).toBeGreaterThanOrEqual(5);
        }
      }
    }
  });
});

describe('efectos', () => {
  const clock = (effect: PowerEffect, zones: { from: number; to: number }[] = []): PowerClock => {
    const c = new PowerClock(powerRule(effect), zones);
    c.take();
    return c;
  };

  it('cometa: solo frena la caída, y solo con el salto pulsado', () => {
    const c = clock('glide');
    expect(c.air({ ...AIR, vy: 600, held: true })).toBe(GLIDE_FALL);
    expect(c.air({ ...AIR, vy: 600 })).toBeUndefined();
    expect(c.air({ ...AIR, vy: -500, held: true })).toBeUndefined();
  });

  it('pompa: un salto de más por cada vez que pisa', () => {
    const c = clock('bubble');
    expect(c.air({ ...AIR, pressed: true })).toBe(-JUMP_SPEED);
    expect(c.air({ ...AIR, pressed: true })).toBeUndefined();
    c.tick(0, 16, true, true);
    expect(c.air({ ...AIR, pressed: true })).toBe(-JUMP_SPEED);
  });

  it('escarabajo: sube hasta el tope y al soltar baja sin prisa', () => {
    const c = clock('fly');
    expect(c.air({ ...AIR, held: true })).toBe(-FLY_RISE);
    expect(Math.abs(c.air({ ...AIR, feet: FLY_CAP + 5, held: true })!)).toBe(0);
    expect(c.air({ ...AIR, vy: 900 })).toBeLessThan(900);
  });

  it('carro: las losas salen al acercarse, aguantan hasta que Rufo sale y nunca lo pillan dentro', () => {
    const pit = { index: 0, x: 1000, width: 144 };
    const at = (x: number, on: boolean, driving: boolean, bottom = GROUND_TOP): boolean => paveState(pit, on, driving, x, 50, bottom);
    expect(at(1000 - PAVE_REACH - 60, false, true)).toBe(false);
    expect(at(1000 - PAVE_REACH, false, true)).toBe(true);
    expect(at(900, false, false)).toBe(false);
    // El poder se acaba o se pliega con Rufo encima: siguen hasta que pisa fuera.
    expect(at(1050, true, false)).toBe(true);
    expect(at(1150, true, false)).toBe(false);
    // Lo coge cayendo dentro: no salen bajo sus pies.
    expect(at(1050, false, true, GROUND_TOP + 30)).toBe(false);
  });

  it('azulejo: sale a la altura de los pies, sin pasar del tope ni quedarse dentro de un foso', () => {
    expect(tileStepFeet(150)).toBe(150);
    expect(tileStepFeet(FLY_CAP + 80)).toBe(FLY_CAP);
    expect(tileStepFeet(-30)).toBe(0);
    // Más ancho que lo que Rufo pisa, y más corto que un foso: no es un puente.
    expect(TILE_STEP_W).toBeLessThan(2 * TILE);
    // No cambia la velocidad en el aire por su cuenta.
    expect(clock('tiles').air({ ...AIR, pressed: true, held: true })).toBeUndefined();
  });

  it('escudo: rebota si cae encima, y no si lo toca de lado o subiendo', () => {
    const box = { y: 560, h: 48 };
    expect(landsOn(400, 575, box.y, box.h)).toBe(true);
    expect(landsOn(400, GROUND_TOP, box.y, box.h)).toBe(false);
    expect(landsOn(-400, 575, box.y, box.h)).toBe(false);
    expect(landsOn(0, 575, box.y, box.h)).toBe(false);
  });

  it('a caballo se pliega y espera, también el que no cambia el salto', () => {
    for (const effect of ['bounce', 'calm'] as const) {
      const c = clock(effect);
      c.tick(0, 500, true, true, true);
      expect([c.folded, c.left]).toEqual([true, WORLD_POWER_MS]);
      c.tick(0, 500, true, true);
      expect([c.folded, c.left]).toEqual([false, WORLD_POWER_MS - 500]);
    }
  });

  it('dura su tiempo de juego y, si se acaba en el aire, espera a que pise', () => {
    const c = clock('fly');
    expect(c.tick(0, WORLD_POWER_MS - 1, true, true)).toBe(false);
    expect(c.tick(0, 5, false, true)).toBe(false);
    expect(c.active).toBe(true);
    // Ya no sube, pero baja despacio.
    expect(c.air({ ...AIR, vy: 900, held: true })).toBeGreaterThan(0);
    expect(c.tick(0, 5, true, true)).toBe(true);
    expect(c.active).toBe(false);
  });

  it('cerca de un reto se pliega y el tiempo se para; al salir sigue', () => {
    const c = clock('glide', [{ from: 100, to: 200 }]);
    c.tick(150, 500, true, true);
    expect([c.folded, c.left]).toEqual([true, WORLD_POWER_MS]);
    expect(c.air({ ...AIR, vy: 600, held: true })).toBeUndefined();
    c.tick(250, 500, true, true);
    expect([c.folded, c.left]).toEqual([false, WORLD_POWER_MS - 500]);
  });

  it('los que no cambian el salto no se pliegan', () => {
    for (const effect of ['stomp', 'calm', 'magnet', 'orbit'] as const) {
      const c = clock(effect, [{ from: 0, to: 1000 }]);
      c.tick(500, 100, true, true);
      expect(c.folded).toBe(false);
      expect(c.air({ ...AIR, vy: 600, held: true, pressed: true })).toBeUndefined();
    }
  });
});

describe('electroimán', () => {
  it('alcanza un bloque desde más lejos que un cabezazo, pero no los que ya no se ven cerca', () => {
    const { magnet } = POWER_RULES.magnet;
    expect(magnet).toBeGreaterThan(2 * TILE);
    expect(magnet).toBeLessThan(4 * TILE);
    // Una fila entera se abre mientras Rufo pasa por debajo, aunque corra.
    expect((MAGNET_MS / 1000) * RUN_SPEED).toBeLessThan(1.2 * TILE);
  });
});

describe('ningún poder salta un reto', () => {
  /** Lo que avanza Rufo desde que se pliega, subiendo a `vy` con los pies a `feet`, hasta pisar el suelo. */
  const carry = (vy: number, feet: number, run: number): number => (run * (vy + Math.sqrt(vy * vy + 2 * GRAVITY * feet))) / GRAVITY;
  const RISE = JUMP_SPEED ** 2 / (2 * GRAVITY);

  it('plegado a tiempo, cae antes de la zona del reto', () => {
    const folds = Object.values(POWER_RULES).filter((r) => r.folds);
    expect(folds.length).toBeGreaterThan(0);
    const before = FOLD_BEFORE * TILE;
    // Desde una plataforma a baldosa y media, el peor momento de cada uno.
    const ledge = 1.5 * TILE;
    expect(carry(0, ledge + RISE, RUN_SPEED)).toBeLessThan(before);
    expect(carry(JUMP_SPEED, ledge + RISE, RUN_SPEED)).toBeLessThan(before);
    expect(carry(FLY_RISE, Math.max(FLY_CAP, ledge + RISE), RUN_SPEED)).toBeLessThan(before);
    // El carro corre más, pero salta lo de siempre.
    expect(carry(JUMP_SPEED, ledge, fasterJump(NORMAL_JUMP, powerRule('drive').run!).run)).toBeLessThan(before);
    // También con la fuerza de la fresa.
    const berry = boostedJump(NORMAL_JUMP);
    // Saltando desde un azulejo puesto en lo más alto, justo antes de plegarse (al plegarse desaparece).
    for (const j of [NORMAL_JUMP, berry]) expect(carry(j.speed, tileStepFeet(Infinity), j.run)).toBeLessThan(before);
    // El escudo rebota sobre un rival que vuela (el más alto que se alcanza saltando), también corriendo con la fresa.
    expect(carry(JUMP_SPEED, RISE, RUN_SPEED)).toBeLessThan(before);
    expect(carry(JUMP_SPEED, RISE * BOOST_HEIGHT, berry.run)).toBeLessThan(before);
    // Rebotando de uno a otro, en lo más alto al que llega la cometa dragón.
    expect(carry(JUMP_SPEED, 2 * RISE, RUN_SPEED)).toBeLessThan(before);
    expect(carry(berry.speed, RISE * BOOST_HEIGHT, berry.run)).toBeLessThan(before);
    // Y si además sale de una plataforma, sin llegar ni a media baldosa de la entrada de la zona.
    expect(carry(berry.speed, ledge + RISE * BOOST_HEIGHT, berry.run)).toBeLessThan(before + 0.5 * TILE);
  });

  it('las zonas de todos los retos de todos los niveles quedan cubiertas', () => {
    for (const w of WORLDS) {
      for (const l of w.levels) {
        const level = toWorld(l);
        for (const c of level.challenges) expect(foldZones(level).some((z) => c.x > z.from && c.x < z.to)).toBe(true);
      }
    }
  });
});
