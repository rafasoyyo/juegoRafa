import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { draftsOpen } from './drafts';

const WORKFLOWS = join(__dirname, '..', '..', '..', '.github', 'workflows');
const workflow = (name: string): string => readFileSync(join(WORKFLOWS, name), 'utf8');

describe('mundos en construcción', () => {
  it('se abren en desarrollo y en las previews, no en el juego publicado', () => {
    expect(draftsOpen({ DEV: true })).toBe(true);
    expect(draftsOpen({ DEV: false, VITE_DRAFT_WORLDS: '1' })).toBe(true);
    expect(draftsOpen({ DEV: false })).toBe(false);
    expect(draftsOpen({ DEV: false, VITE_DRAFT_WORLDS: '' })).toBe(false);
  });

  it('solo el workflow de preview lleva la variable', () => {
    expect(workflow('firebase-deploy-preview.yml')).toMatch(/VITE_DRAFT_WORLDS: '1'/);
    expect(workflow('firebase-deploy-produccion.yml')).not.toContain('VITE_DRAFT_WORLDS');
    const { scripts } = JSON.parse(readFileSync(join(WORKFLOWS, '..', '..', 'package.json'), 'utf8')) as { scripts: Record<string, string> };
    expect(JSON.stringify(scripts)).not.toContain('VITE_DRAFT_WORLDS');
  });

  it('las dos listas de ramas del workflow de preview son dev y mundo1 a mundo12', () => {
    const branches = ['dev', ...Array.from({ length: 12 }, (_, i) => `mundo${i + 1}`)];
    const text = workflow('firebase-deploy-preview.yml');
    expect(text).toContain(`branches: [${branches.join(', ')}]`);
    expect(text).toContain(`fromJSON('${JSON.stringify(branches)}')`);
  });
});
