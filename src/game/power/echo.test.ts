import { describe, expect, it, vi } from 'vitest';
import type Phaser from 'phaser';
import type { EnemyView } from '../enemies/enemy-views';
import type { Rect } from '../enemies/enemy-motion';
import { Echo, STILL_MS } from './echo';
import { POWER_RULES } from './world-power';

vi.mock('../audio/audio-engine', () => ({ audio: { sfx: vi.fn() } }));
const image: Record<string, unknown> = {};
for (const name of ['setPosition', 'setDepth', 'setScale', 'setVisible', 'destroy']) image[name] = () => image;
vi.mock('../ui/bake', () => ({ bakeShared: () => image }));

const scene = { tweens: { add: vi.fn() }, add: { image: () => image } } as unknown as Phaser.Scene;
const rival = (box: Rect): EnemyView => ({ boxes: () => [box], gesture: vi.fn() }) as never;
const LEAD = POWER_RULES.echo.echo;
const SIZE = 78;
const at = (x: number, y = 500, vy = 0) => ({ x, y, width: 56, height: 87, velocity: { y: vy } });

/** Eco ya colocado a la derecha de Rufo. */
function settled(enemies: EnemyView[] = []): Echo {
  const echo = new Echo(scene, LEAD);
  for (let i = 0; i < 100; i++) echo.act(0, 16, at(-9999), 1, enemies, [], SIZE, () => {});
  return echo;
}

describe('eco: una copia de luz por delante', () => {
  it('no cambia el salto, así que no se pliega en los retos', () => {
    expect(POWER_RULES.echo.folds).toBe(false);
  });

  it('abre al subir el bloque que tiene encima, no el de Rufo, y solo al subir', () => {
    const echo = settled();
    const mine = { x: 128, y: 440 };
    const far = { x: 128 + LEAD, y: 440 };
    const hits: object[] = [];
    echo.act(0, 16, at(100, 470, 200), 1, [], [mine, far], SIZE, (b) => hits.push(b));
    expect(hits).toEqual([]);
    echo.act(0, 16, at(100, 470, -400), 1, [], [mine, far], SIZE, (b) => hits.push(b));
    expect(hits).toEqual([far]);
  });

  it('deja quieto al rival que toca y lo despierta después por donde iba', () => {
    const enemy = rival({ x: 100 + LEAD, y: 540, w: 40, h: 40 });
    const other = rival({ x: 100, y: 540, w: 40, h: 40 });
    const echo = settled();
    echo.act(1000, 16, at(100), 1, [enemy, other], [], SIZE, () => {});
    expect([echo.has(enemy), echo.has(other)]).toEqual([true, false]);
    echo.tick(1000 + STILL_MS - 1, at(0));
    expect(echo.has(enemy)).toBe(true);
    // No despierta con Rufo encima: lo pincharía sin avisar.
    echo.tick(1000 + STILL_MS + 500, at(100 + LEAD));
    expect(echo.has(enemy)).toBe(true);
    echo.tick(1000 + STILL_MS + 900, at(0));
    expect(echo.has(enemy)).toBe(false);
    expect(echo.lag(enemy)).toBe(STILL_MS + 900);
  });
});
