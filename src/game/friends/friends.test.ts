import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { challengeZone } from '../levels/challenge-shapes';
import { toWorld } from '../levels/parse';
import { TILE } from '../levels/types';
import { createGameState } from '../state';
import { WORLDS } from '../worlds/registry';
import { addFriend, foundFriends, friendFile, hasFriend } from './friends';
import { BUSH_HALF, HIDEOUTS, hideouts } from './hideouts';

const SVG = join(__dirname, '../../../public/assets/svg');

describe('amigos de cada mundo', () => {
  it.each(WORLDS.filter((w) => w.friends || !w.gate?.devOnly).map((w) => [w.id, w] as const))('%s tiene uno por nivel, con su dibujo', (id, world) => {
    expect(world.friends ?? [], 'le falta algún amigo').toHaveLength(world.levelCount);
    for (const f of world.friends ?? []) expect(existsSync(join(SVG, `${friendFile(id, f)}.svg`)), `falta ${friendFile(id, f)}.svg`).toBe(true);
  });

  it('no se repite ninguno', () => {
    const all = WORLDS.flatMap((w) => w.friends ?? []);
    expect(all.filter((f, i) => all.indexOf(f) !== i)).toEqual([]);
  });

  it('se apuntan una sola vez y salen en el orden del álbum', () => {
    const s = createGameState();
    const [a, b] = [WORLDS[0]!, WORLDS[1]!];
    expect(addFriend(s, b.id, b.friends![0]!)).toBe(true);
    expect(addFriend(s, a.id, a.friends![2]!)).toBe(true);
    expect(addFriend(s, a.id, a.friends![2]!)).toBe(false);
    expect(hasFriend(s, a.id, a.friends![0]!)).toBe(false);
    expect(foundFriends(s, WORLDS).map((f) => f.friend)).toEqual([a.friends![2], b.friends![0]]);
  });
});

describe.each(WORLDS.map((w) => [w.id, w] as const))('matas de %s', (_id, world) => {
  it.each(world.levels.map((l) => [l.id, toWorld(l)] as const))('%s: tres, en orden, a mano y sin estorbar', (_n, level) => {
    const spots = hideouts(level);
    expect(spots).toHaveLength(HIDEOUTS);
    for (const [i, s] of spots.entries()) {
      if (i > 0) expect(s.x - spots[i - 1]!.x).toBeGreaterThan(8 * TILE);
      expect(s.x).toBeGreaterThan(level.startX);
      expect(s.x).toBeLessThan(level.flagX);
      for (const z of level.spikes) expect(s.x + BUSH_HALF < z.x || s.x - BUSH_HALF > z.x + z.width).toBe(true);
      for (const c of level.challenges) {
        const zone = challengeZone({ kind: c.kind, x: c.x / TILE });
        expect(s.x < zone.from * TILE || s.x > zone.to * TILE).toBe(true);
      }
    }
  });
});
