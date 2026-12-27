/**
 * Vigilancia de las altas por mundo (spec `world-isolation`): nadie repite un nombre, cada mundo solo usa
 * lo suyo y lo común, y sus recursos llevan su prefijo y su licencia.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { QUIZ_KINDS } from '../../learning/quiz';
import { TRACKS } from '../audio/score';
import { SFX_NAMES } from '../audio/sfx';
import { ENEMY_KINDS } from '../enemies/enemy-layout';
import { FEATURE_KINDS } from '../features/registry';
import { AMBIENTS } from '../levels/ambients';
import { AMBIENT_IDS, CHALLENGE_KINDS } from '../levels/types';
import { WORLDS } from '../worlds/registry';
import { FINALE_KINDS } from '../story/finale-kinds';
import { GOAL_KINDS } from '../map/goal-kinds';
import { WORLD_FINALE_KINDS, WORLD_GOAL_KINDS, WORLD_SFX_NAMES, WORLD_TRACK_IDS } from './kinds';
import { WORLD_SVGS } from './data';
import { duplicates, unprefixed } from './names';

const ROOT = join(__dirname, '..', '..', '..');
const SVG_DIR = join(ROOT, 'public', 'assets', 'svg');
const FOLDERS = [join(__dirname), join(ROOT, 'src', 'learning', 'quiz', 'worlds')];
const worldDirs = (dir: string): string[] => readdirSync(dir).filter((d) => /^mundo-\d+$/.test(d));

describe('altas por mundo', () => {
  it.each([
    ['retos', CHALLENGE_KINDS],
    ['enemigos', ENEMY_KINDS],
    ['pruebas', QUIZ_KINDS],
    ['ambientes', AMBIENT_IDS],
    ['efectos', SFX_NAMES],
    // Las novedades son claves del JSON del nivel: tampoco pueden llamarse como las que ya hay.
    ['novedades', [...FEATURE_KINDS, 'id', 'ambient', 'length', 'steps', 'platforms', 'blocks', 'spikes', 'challenges', 'features']],
    ['metas del mapa', GOAL_KINDS],
    ['finales', FINALE_KINDS],
    ['melodías', Object.keys(TRACKS)],
    ['dibujos', WORLD_SVGS.map((a) => a.key ?? a.file)],
  ] as const)('%s: ningún nombre repetido entre mundos', (_what, names) => {
    expect(duplicates(names)).toEqual([]);
  });

  it('la comprobación de repetidos y la del prefijo saltan cuando toca', () => {
    expect(duplicates(['a', 'b', 'a'])).toEqual(['a']);
    expect(unprefixed(['egipto-losa', 'losa'], ['egipto', 'roma'])).toEqual(['losa']);
  });

  it('el id de cada ambiente es su clave', () => {
    for (const [key, ambient] of Object.entries(AMBIENTS)) expect(ambient.id).toBe(key);
  });

  it('los dibujos, los efectos y las melodías de un mundo llevan su prefijo, existen y tienen licencia', () => {
    const ids = WORLDS.map((w) => w.id);
    expect(unprefixed(WORLD_SVGS.map((a) => a.key ?? a.file), ids)).toEqual([]);
    expect(unprefixed(WORLD_SFX_NAMES, ids)).toEqual([]);
    expect(unprefixed(WORLD_TRACK_IDS, ids)).toEqual([]);
    expect(unprefixed([...WORLD_GOAL_KINDS, ...WORLD_FINALE_KINDS], ids)).toEqual([]);
    const licenses = readFileSync(join(ROOT, 'public', 'assets', 'LICENSES.md'), 'utf8');
    for (const { file } of WORLD_SVGS) {
      expect(existsSync(join(SVG_DIR, `${file}.svg`)), file).toBe(true);
      expect(licenses, file).toContain(`svg/${file}.svg`);
    }
  });

  it('todo SVG con el prefijo de un mundo está dado de alta', () => {
    const later = WORLDS.slice(3).map((w) => `${w.id}-`);
    const files = readdirSync(SVG_DIR).map((f) => f.replace(/\.svg$/, ''));
    const declared = new Set(WORLD_SVGS.map((a) => a.file));
    expect(files.filter((f) => later.some((p) => f.startsWith(p)) && !declared.has(f))).toEqual([]);
  });

  it('las altas de un mundo no importan las de otro', () => {
    const found = FOLDERS.flatMap((folder) =>
      worldDirs(folder).flatMap((dir) =>
        readdirSync(join(folder, dir))
          .filter((f) => f.endsWith('.ts'))
          .flatMap((f) => {
            const others = [...readFileSync(join(folder, dir, f), 'utf8').matchAll(/from '[^']*\/(mundo-\d+)\//g)].map((m) => m[1]!);
            return others.filter((o) => o !== dir).map((o) => `${dir}/${f} importa ${o}`);
          }),
      ),
    );
    expect(found).toEqual([]);
  });
});
