import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { closeChangelog, nextVersion, notesOf, previewVersion, recordRelease } from './version.mjs';

const LOG = `# Cambios

Intro.

## Próxima versión

### Mundos

- Mundo nuevo.

## 1.0.0 (24 de diciembre de 2026)

- Primera.
`;

describe('número de versión', () => {
  it('sube la parte que toca y pone a cero las siguientes', () => {
    expect(nextVersion('1.2.3', 'patch')).toBe('1.2.4');
    expect(nextVersion('1.2.3', 'minor')).toBe('1.3.0');
    expect(nextVersion('1.2.3', 'mayor')).toBe('2.0.0');
    expect(() => nextVersion('1.2.3', 'otra')).toThrow();
    expect(() => nextVersion('1.0.0-dev.3', 'patch')).toThrow();
  });

  it('una preview lleva la rama y el contador', () => {
    expect(previewVersion('1.0.0', 'mundo4', '57')).toBe('1.0.0-mundo4.57');
    expect(() => previewVersion('1.0.0', 'a/b', '57')).toThrow();
    expect(() => previewVersion('1.0.0', 'dev', '')).toThrow();
  });
});

describe('CHANGELOG', () => {
  const released = closeChangelog(LOG, '1.1.0', '28 de diciembre de 2026');

  it('pasa lo pendiente a la versión nueva y deja el apartado vacío', () => {
    expect(released).toContain('## Próxima versión\n\n## 1.1.0 (28 de diciembre de 2026)\n\n### Mundos\n\n- Mundo nuevo.\n\n## 1.0.0');
    expect(notesOf(released, '1.1.0')).toBe('### Mundos\n\n- Mundo nuevo.');
  });

  it('no publica sin novedades apuntadas', () => {
    expect(() => closeChangelog(released, '1.2.0', 'hoy')).toThrow(/vacío/);
    expect(() => closeChangelog(LOG.replace('- Mundo nuevo.\n', ''), '1.1.0', 'hoy')).toThrow(/vacío/);
  });

  it('al registrarla en dev conserva lo apuntado después', () => {
    expect(recordRelease(LOG, released, '1.1.0')).toBe(released);
    const later = recordRelease(LOG.replace('- Mundo nuevo.', '- Mundo nuevo.\n- Otra cosa.'), released, '1.1.0');
    expect(later).toContain('## Próxima versión\n\n### Mundos\n\n- Otra cosa.\n\n## 1.1.0');
    expect(notesOf(later, '1.1.0')).toBe('### Mundos\n\n- Mundo nuevo.');
    expect(recordRelease(later, released, '1.1.0')).toBe(later);
  });

  it('el del juego tiene el apartado de lo pendiente', () => {
    expect(readFileSync('CHANGELOG.md', 'utf8')).toMatch(/^## Próxima versión$/m);
  });
});
