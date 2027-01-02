import { describe, expect, it } from 'vitest';
import { createRng } from '../../../learning/quiz/rng';
import { courseFor, enemyCount, layoutEnemies, spawnReach } from '../../enemies/enemy-layout';
import { overlaps, type Rect } from '../../enemies/enemy-motion';
import { JUMP_MARGIN_MS, jumpMarginMs, TAP_MARGIN_MS, TAP_MS } from '../../enemies/jump-margin';
import { boxOf, emptyState, WARN_MIN_MS, type Motion, type Placement } from '../../enemies/motions/motions';
import { FOX_BODY } from '../../fox-body';
import { challengeZone } from '../../levels/challenge-shapes';
import { NORMAL_JUMP, type JumpProfile } from '../../levels/jump';
import { toWorld } from '../../levels/parse';
import { RUN_SPEED, TILE } from '../../levels/types';
import { UNIVERSO } from '../../worlds/universo';
import { BOT_SPEED, CARGO_ROVER, EYE_PROBE, LITTLE_COMET, METEOR, PATROL_BOT, ROVER_SPEED, SATELLITE } from './enemies';
import { MOON_JUMP } from './gravity';

const GROUND = 618;
const WIDE = { from: 1000, to: 1700 };
/** El tramo libre más corto que dejan los recorridos: poco más de 3 baldosas. */
const SHORT = { from: 1000, to: 1000 + 3.2 * TILE };
const rngOf = (seed: number): (() => number) => {
  const r = createRng(seed);
  return () => r.int(0, 9999) / 10000;
};

/** ¿Pasa corriendo quien sale en `start`, saltando o no al llegar a `jumpX`? */
function crosses(m: Motion, p: Placement, start: number, jumpX?: number, jump: Readonly<JumpProfile> = NORMAL_JUMP): boolean {
  const reach = m.reach(p);
  const s = emptyState();
  const box: Rect = { x: 0, y: 0, w: 0, h: 0 };
  const from = reach.from - reach.half - 200;
  for (let t = 0; ; t += 1 / 60) {
    const x = from + RUN_SPEED * t;
    if (x > reach.to + reach.half + 60) return true;
    const air = jumpX === undefined ? 0 : Math.max(0, t - (jumpX - from) / RUN_SPEED);
    const up = Math.max(0, jump.speed * air - (jump.gravity * air * air) / 2);
    const fox = { x: x - FOX_BODY.width / 2, y: GROUND - up - FOX_BODY.height, w: FOX_BODY.width, h: FOX_BODY.height };
    for (let i = 0; i < p.of; i++) {
      m.state(start + t * 1000, p, i, s);
      boxOf(m, s, GROUND, box);
      if (overlaps(fox, box)) return false;
    }
  }
}

/** Tiempo de cada ciclo, en ms, en el que se puede salir y pasar. */
function passable(m: Motion, p: Placement, jumping: boolean, jump: Readonly<JumpProfile> = NORMAL_JUMP): number {
  const r = m.reach(p);
  const jumps: (number | undefined)[] = [undefined];
  if (jumping) for (let x = r.from - r.half - 150; x < r.to + r.half; x += 40) jumps.push(x);
  let ms = 0;
  for (let start = 0; start < m.periodMs(p); start += 100) if (jumps.some((j) => crosses(m, p, start, j, jump))) ms += 100;
  return ms;
}

/** Los que se saltan, con su velocidad al andar. */
const JUMPED = [
  ['carrito', CARGO_ROVER, ROVER_SPEED],
  ['robot patrulla', PATROL_BOT, BOT_SPEED],
] as const;
/** Los que se pasan andando cuando suben, se esconden o descansan. */
const WALKED = [
  ['sonda', EYE_PROBE],
  ['satélite', SATELLITE],
  ['meteorito', METEOR],
  ['cometa pequeño', LITTLE_COMET],
] as const;

describe('enemigos del universo', () => {
  it.each(JUMPED)('%s: se salta con margen parado, de frente, alejándose y con un toque corto', (_name, m, speed) => {
    for (const away of [0, -speed, speed]) expect(jumpMarginMs(m.box, away)).toBeGreaterThanOrEqual(JUMP_MARGIN_MS);
    expect(jumpMarginMs(m.box, 0, TAP_MS)).toBeGreaterThanOrEqual(TAP_MARGIN_MS);
  });

  it.each(JUMPED)('%s: se pasa saltando, también en un tramo corto y en la luna', (_name, m) => {
    for (const jump of [NORMAL_JUMP, MOON_JUMP]) for (const stretch of [WIDE, SHORT]) for (let seed = 1; seed <= 8; seed++) expect(passable(m, m.place(stretch, rngOf(seed)), true, jump)).toBeGreaterThan(1000);
  });

  it.each(WALKED)('%s: se pasa andando, también en un tramo corto', (_name, m) => {
    for (const stretch of [WIDE, SHORT]) for (let seed = 1; seed <= 12; seed++) expect(passable(m, m.place(stretch, rngOf(seed)), false)).toBeGreaterThan(400);
  });

  it('la sonda va sola', () => {
    for (let seed = 1; seed <= 12; seed++) expect(EYE_PROBE.place(WIDE, rngOf(seed)).of).toBe(1);
  });

  it.each([['meteorito', METEOR], ['cometa pequeño', LITTLE_COMET]] as const)('%s: avisa antes y mientras avisa no pincha', (_name, m) => {
    const p = m.place(WIDE, rngOf(1));
    const s = emptyState();
    let warned = 0;
    let strikes = 0;
    for (let t = 0; t < 3 * m.periodMs(p); t++) {
      m.state(t, p, 0, s);
      if (s.pose === 'warn' || s.pose === 'hide') expect(s.danger).toBe(false);
      if (s.pose === 'warn') warned++;
      else if (s.pose === 'strike') {
        if (warned > 0 && t > m.periodMs(p)) {
          expect(warned).toBeGreaterThanOrEqual(WARN_MIN_MS);
          strikes++;
        }
        warned = 0;
      }
    }
    expect(strikes).toBeGreaterThan(0);
  });

  it('cada uno sale desde su nivel, y nunca en la zona de un reto', () => {
    const from = { 'cargo-rover': 1, 'eye-probe': 2, satellite: 3, meteor: 5, 'patrol-bot': 7, 'little-comet': 10 } as const;
    const seen = new Set<string>();
    UNIVERSO.levels.forEach((level, i) => {
      const course = courseFor(toWorld(level));
      const zones = level.challenges.map(challengeZone);
      for (let seed = 1; seed <= 60; seed++) {
        const enemies = layoutEnemies(UNIVERSO.enemies, i + 1, course, rngOf(seed));
        expect(enemies).toHaveLength(enemyCount(UNIVERSO.enemies, i + 1));
        for (const e of enemies) {
          seen.add(e.kind);
          // Solo rivales de este mundo: ni erizos ni abejas.
          expect(from).toHaveProperty(e.kind);
          expect(i + 1).toBeGreaterThanOrEqual(from[e.kind as keyof typeof from]);
          const r = spawnReach(e);
          for (const z of zones) expect(r.to + r.half <= z.from * TILE || r.from - r.half >= z.to * TILE).toBe(true);
        }
      }
    });
    for (const kind of Object.keys(from)) expect(seen).toContain(kind);
  });

  it('con 3-4 años, en el nivel 12 no sale el cometa y hay como mucho cuatro', () => {
    const level = UNIVERSO.levels.at(-1)!;
    for (let seed = 1; seed <= 60; seed++) {
      const enemies = layoutEnemies(UNIVERSO.enemies, 12, courseFor(toWorld(level)), rngOf(seed), 'small');
      expect(enemies.length).toBeLessThanOrEqual(4);
      expect(enemies.map((e) => e.kind)).not.toContain('little-comet');
    }
  });
});
