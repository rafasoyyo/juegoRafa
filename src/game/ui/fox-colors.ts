/**
 * Pelajes de Rufo a partir de su dibujo naranja. Sus dibujos son planos: cada píxel es un color de la
 * paleta o, en los bordes suavizados, la mezcla de dos. Se busca esa mezcla y se rehace con el naranja del
 * cuerpo y el marrón de los pies cambiados por los del pelaje; lo demás no se toca.
 */

import type Phaser from 'phaser';
import { COLORS } from '../config';
import { furColors, START_OUTFIT, type ColorId } from '../outfit';

type Rgb = readonly [number, number, number];

const rgb = (c: number): Rgb => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const BELLY = 0xfff4e0;
const EAR = 0xffb5a0;
/** Colorete, a media opacidad sobre el cuerpo y sobre el hocico. */
const BLUSH = 0xff8f8f;

/** Colores planos de los dibujos de Rufo con un pelaje. */
function palette(id: ColorId): Rgb[] {
  const { body, foot } = furColors(id);
  const blush = rgb(BLUSH);
  return [rgb(body), rgb(foot), rgb(COLORS.white), rgb(COLORS.ink), rgb(BELLY), rgb(EAR), mix(rgb(body), blush, 0.5), mix(rgb(BELLY), blush, 0.5)];
}

/** Función que lleva cada color (`0xRRGGBB`) de Rufo naranja al del pelaje `id`. */
export function furMapper(id: ColorId): (color: number) => number {
  const from = palette(START_OUTFIT.color);
  const to = palette(id);
  const known = new Map<number, number>();
  return (color) => {
    let out = known.get(color);
    if (out === undefined) {
      out = remap(rgb(color), from, to);
      known.set(color, out);
    }
    return out;
  };
}

/** Busca la mezcla de dos colores de `from` más parecida a `c` y la rehace con los de `to`. */
function remap(c: Rgb, from: readonly Rgb[], to: readonly Rgb[]): number {
  let best = Infinity;
  let out: Rgb = c;
  for (let i = 0; i < from.length; i++) {
    for (let j = i + 1; j < from.length; j++) {
      const a = from[i]!;
      const b = from[j]!;
      const d: Rgb = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const along = (c[0] - a[0]) * d[0] + (c[1] - a[1]) * d[1] + (c[2] - a[2]) * d[2];
      const t = Math.max(0, Math.min(1, along / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)));
      const p = mix(a, b, t);
      const dist = (c[0] - p[0]) ** 2 + (c[1] - p[1]) ** 2 + (c[2] - p[2]) ** 2;
      if (dist < best) {
        best = dist;
        out = mix(to[i]!, to[j]!, t);
      }
    }
  }
  return (Math.round(out[0]) << 16) | (Math.round(out[1]) << 8) | Math.round(out[2]);
}

const MARK = '@';

/** Textura `key` (un dibujo de Rufo) con el pelaje `id`: la crea la primera vez que se pide. */
export function furTexture(scene: Phaser.Scene, key: string, id: ColorId): string {
  if (id === START_OUTFIT.color) return key;
  const name = `${key}${MARK}${id}`;
  if (scene.textures.exists(name)) return name;
  const source = scene.textures.get(key).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  const tex = scene.textures.createCanvas(name, source.width, source.height);
  if (!tex) return key;
  const ctx = tex.context;
  ctx.drawImage(source, 0, 0);
  const img = ctx.getImageData(0, 0, source.width, source.height);
  const map = furMapper(id);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const c = map((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!);
    d[i] = c >> 16;
    d[i + 1] = (c >> 8) & 255;
    d[i + 2] = c & 255;
  }
  ctx.putImageData(img, 0, 0);
  tex.refresh();
  return name;
}

/** Suelta las texturas de los pelajes que no son `keep`. Llamar cuando nada en pantalla las use. */
export function dropOtherFurs(scene: Phaser.Scene, keep: ColorId): void {
  for (const key of scene.textures.getTextureKeys()) {
    const at = key.lastIndexOf(MARK);
    if (at > 0 && key.slice(at + 1) !== keep && (key.startsWith('fox-') || key.startsWith('icon-fox'))) scene.textures.remove(key);
  }
}
