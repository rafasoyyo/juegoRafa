import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { castleTexture } from '../castle/castle';
import { AMBIENTS, DECOR_TEXTURES } from '../levels/ambients';
import { WORLD_SVGS } from '../mechanics/data';
import { WORLDS } from './registry';
import { svgKey, worldTextures } from './world-textures';

const root = new URL('../../../', import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), 'utf8');
const boot = read('src/game/scenes/BootScene.ts');
/** Claves que carga el arranque, sean del código o de los mundos (`common`). */
const common = new Set([...[...boot.matchAll(/svg\('([^']+)'/g)].map((m) => m[1]!), ...WORLD_SVGS.filter((a) => a.common).map(svgKey)]);

describe('texturas de cada mundo', () => {
  for (const def of WORLDS) {
    const { svgs, decor, skies } = worldTextures(def);
    const has = new Set<string>([...common, ...svgs.map(svgKey), ...decor]);

    it(`${def.id}: tiene lo que usan su mapa, su castillo y sus niveles`, () => {
      const used = [...def.map.decor.map((d) => d.key), ...(def.castle ? [castleTexture(def.castle)] : []), ...(def.selector.icon ? [def.selector.icon] : [])];
      expect(used.filter((key) => !has.has(key))).toEqual([]);
      for (const level of def.levels) expect(skies).toContain(level.ambient);
      for (const id of skies) expect(AMBIENTS[id]).toBeDefined();
    });

    it(`${def.id}: sus dibujos existen y no están ya en el arranque`, () => {
      for (const a of svgs) {
        expect(existsSync(new URL(`public/assets/svg/${a.file}.svg`, root)), a.file).toBe(true);
        expect(common.has(svgKey(a)), svgKey(a)).toBe(false);
      }
    });
  }

  it('los dibujos de los enemigos comunes están en el arranque o en los mundos que los sacan', () => {
    const views = read('src/game/enemies/enemy-views.ts');
    const drawn = [...views.matchAll(/\.image\([^;]*?'([a-z-]+)'\)/g)].map((m) => m[1]!);
    const loaded = new Set([...common, ...WORLDS.flatMap((def) => worldTextures(def).svgs.map(svgKey))]);
    expect(drawn.length).toBeGreaterThan(5);
    expect(drawn.filter((key) => !loaded.has(key))).toEqual([]);
  });

  it('cada adorno dibujado por código lo usa algún mundo', () => {
    const used = new Set(WORLDS.flatMap((def) => worldTextures(def).decor));
    expect(DECOR_TEXTURES.filter((key) => !used.has(key))).toEqual([]);
  });

  it('ningún SVG de la carpeta se queda sin cargar', () => {
    const files = readdirSync(new URL('public/assets/svg/', root)).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));
    const world = new Set([...WORLDS.flatMap((def) => worldTextures(def).svgs), ...WORLD_SVGS].map((a) => a.file));
    expect(files.filter((f) => !world.has(f) && !boot.includes(f.split('-')[0]!))).toEqual([]);
  });
});
