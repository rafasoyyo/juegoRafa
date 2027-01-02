/**
 * Efectos de sonido como datos: capas de tono o de ruido con su envolvente. TypeScript puro; el
 * motor (`audio-engine.ts`) las convierte en nodos de Web Audio. Todos los tiempos en segundos.
 *
 * Envolvente de cada capa: sube de 0 a `gain` en `attack` y cae exponencialmente hasta el final
 * de la capa (`start + dur`). Timbres suaves (seno y triangular) para un público de 4 a 6 años.
 */
import { WORLD_SFX } from '../mechanics/data';
import { WORLD_SFX_NAMES } from '../mechanics/kinds';
import { hz, tone, type Layer, type NoiseLayer, type Recipe, type ToneLayer, type Wave } from './layers';
import { midiToHz } from './notes';
import { secondsPerBeat, TRACKS } from './score';

export type { Layer, NoiseLayer, Recipe, ToneLayer, Wave };

/** Todos los efectos; los de los mundos 4 en adelante, en su carpeta. */
export const SFX_NAMES = [
  'tap',
  'nope',
  'jump',
  'block',
  'cookie',
  'bump',
  'spikes',
  'fruit',
  'power',
  'power-off',
  'prize',
  'star',
  'goal',
  'gate',
  'tick',
  'scale',
  'horn',
  'band',
  'roar',
  'rumble',
  'stone',
  'glyph',
  'brachio',
  'hiss',
  'steam',
  'giggle',
  'rustle',
  'friend',
  'float',
  'stomp',
  'rebound',
  ...WORLD_SFX_NAMES,
] as const;
export type SfxName = (typeof SFX_NAMES)[number];
export interface SfxOptions {
  /**
   * Para `star`: 0, 1 o 2; cada una más aguda. Para `tick`: el número que se cuenta (1, 2…), cada uno más agudo.
   * Para `band`: la banda del gajo del arcoíris, de 0 (fuera) a 5 (dentro), cada una más aguda.
   * Para `glyph`: la nota del grabado (0, 1, 2…): cada forma de la serie suena siempre igual.
   */
  index?: number;
}

const STAR_NOTES = ['C6', 'E6', 'G6'];
/** Notas de los grabados de la isla: pentatónica de Do, sin choques entre formas seguidas. */
const GLYPH_NOTES = ['C5', 'E5', 'G5', 'A5', 'C6'];
/** Notas de las 6 bandas de un gajo del arcoíris del mapa, de fuera adentro: una escala que sube. */
export const BAND_NOTES = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'];

/** Jingle de victoria a partir de la partitura `victory`. */
function victoryRecipe(): Recipe {
  const track = TRACKS.victory;
  const spb = secondsPerBeat(track);
  const layers = track.events.map((e) => {
    const bass = e.voice === 'bass';
    return tone(e.beat * spb, e.dur * spb, bass ? 'sine' : 'triangle', midiToHz(e.midi!), bass ? 0.45 : 0.35, 0.01);
  });
  return { layers };
}

const VICTORY = victoryRecipe();

/** Receta de un efecto. */
export function recipe(name: SfxName, opts: SfxOptions = {}): Recipe {
  switch (name) {
    case 'tap':
      // «Pop» corto y redondo al hundir un botón.
      return { layers: [tone(0, 0.08, 'triangle', [[0, 620], [0.06, 900]], 0.3, 0.005)] };
    case 'nope':
      // «Ah-ah» amable, dos notas que bajan, nada de zumbidos de error.
      return {
        layers: [tone(0, 0.13, 'sine', [[0, 392], [0.12, 349]], 0.4, 0.01), tone(0.16, 0.17, 'sine', [[0, 330], [0.16, 277]], 0.4, 0.01)],
      };
    case 'jump':
      // «Buip» que sube.
      return { layers: [tone(0, 0.18, 'triangle', [[0, 300], [0.15, 720]], 0.32, 0.006)] };
    case 'block':
      // Golpe de madera: seno grave que cae y un pellizco de ruido.
      return {
        layers: [
          tone(0, 0.12, 'sine', [[0, 190], [0.1, 120]], 0.55, 0.005),
          { kind: 'noise', start: 0, dur: 0.06, attack: 0.005, gain: 0.25, filterHz: 900, q: 1.2 },
        ],
      };
    case 'cookie':
      // Tintineo de dos campanitas.
      return { layers: [tone(0.08, 0.25, 'sine', hz('E6'), 0.3), tone(0.15, 0.4, 'sine', hz('A6'), 0.3)] };
    case 'bump':
      // «Boing»: baja y vuelve a subir con un poco de vibrato. Gracioso, no de castigo.
      return {
        layers: [{ ...tone(0, 0.36, 'sine', [[0, 330], [0.12, 200], [0.32, 440]], 0.45, 0.008), vibrato: { rate: 14, depth: 22 } }],
      };
    case 'spikes':
      // «¡Uy!» corto: el tono sube y baja deprisa, triangular y suave. Más corto y más agudo que el
      // «boing» del enemigo, sin vibrato, para que se distingan.
      return {
        layers: [
          tone(0, 0.22, 'triangle', [[0, 520], [0.07, 780], [0.2, 440]], 0.36, 0.008),
          tone(0.02, 0.18, 'sine', [[0, 260], [0.07, 390], [0.16, 220]], 0.18, 0.008),
        ],
      };
    case 'fruit':
      // «Plop» de aparición: tres notas rápidas que suben, después del tintineo de la galleta.
      return {
        layers: [
          ...['A5', 'D6', 'F#6'].map((n, i) => tone(0.3 + i * 0.06, 0.16, 'triangle', hz(n), 0.26, 0.006)),
          tone(0.42, 0.3, 'triangle', [[0, hz('F#6')], [0.12, hz('A6')]], 0.2, 0.008),
        ],
      };
    case 'power':
      // Poder: barrido largo que sube con un trino y una escalera brillante encima; más largo que `prize`.
      return {
        layers: [
          { ...tone(0, 0.9, 'triangle', [[0, hz('C4')], [0.8, hz('C6')]], 0.24, 0.02), vibrato: { rate: 9, depth: 12 } },
          ...['C5', 'E5', 'G5', 'C6', 'E6', 'G6', 'C7'].map((n, i) => tone(0.1 + i * 0.09, 0.22, 'triangle', hz(n), 0.2, 0.006)),
          tone(0.74, 0.7, 'sine', hz('C7'), 0.14, 0.01),
        ],
      };
    case 'power-off':
      // Fin del poder: tres campanitas suaves que bajan, en seno. Nada de error.
      return { layers: ['G6', 'E6', 'C6'].map((n, i) => tone(i * 0.15, 0.32, 'sine', hz(n), 0.22, 0.01)) };
    case 'prize':
      // Arpegio de premio que sube hasta Do agudo con un brillo final.
      return {
        layers: [
          ...['C6', 'E6', 'G6', 'C7'].map((n, i) => tone(i * 0.08, 0.3, 'triangle', hz(n), 0.28)),
          tone(0.32, 0.6, 'sine', hz('G6'), 0.18),
        ],
      };
    case 'star': {
      const i = Math.max(0, Math.min(STAR_NOTES.length - 1, Math.round(opts.index ?? 0)));
      const f = hz(STAR_NOTES[i]!);
      // Campana: fundamental y una octava más suave.
      return { layers: [tone(0, 0.6, 'sine', f, 0.35, 0.006), tone(0, 0.35, 'sine', f * 2, 0.12, 0.006)] };
    }
    case 'goal':
      return VICTORY;
    case 'gate':
      // Compuerta que se levanta: madera que cruje hacia arriba y cuatro notas que suben.
      return {
        layers: [
          tone(0, 0.5, 'triangle', [[0, 160], [0.45, 320]], 0.22, 0.02),
          ...['G5', 'C6', 'E6', 'G6'].map((n, i) => tone(0.1 + i * 0.08, 0.24, 'triangle', hz(n), 0.24, 0.006)),
        ],
      };
    case 'scale':
      // Tabla del puente en su sitio: escala de Do que sube, una nota por tramo y la última más larga.
      return {
        layers: ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'].map((n, i) => tone(i * 0.07, i === 7 ? 0.4 : 0.14, 'triangle', hz(n), 0.24, 0.006)),
      };
    case 'band': {
      // Banda del gajo del arcoíris: campana corta y clara, más aguda de fuera adentro.
      const i = Math.max(0, Math.min(BAND_NOTES.length - 1, Math.round(opts.index ?? 0)));
      const f = hz(BAND_NOTES[i]!);
      return { layers: [tone(0, 0.32, 'sine', f, 0.26, 0.005), tone(0, 0.2, 'triangle', f * 2, 0.08, 0.005)] };
    }
    case 'horn':
      // Bocina de la barca: dos toques graves y redondos (una quinta), el segundo más largo.
      return {
        layers: [0, 0.3].flatMap((start, i) => {
          const dur = i === 0 ? 0.2 : 0.55;
          return [tone(start, dur, 'triangle', hz('G3'), 0.32, 0.03), tone(start, dur, 'sine', hz('D4'), 0.18, 0.03), tone(start, dur, 'square', hz('G2'), 0.06, 0.03)];
        }),
      };
    case 'roar':
      // Rugido del tiranosaurio: grave y corto, que crece despacio (se oye venir, nunca de golpe).
      return {
        layers: [
          { ...tone(0, 1.1, 'triangle', [[0, 92], [0.5, 120], [1.0, 80]], 0.4, 0.35), vibrato: { rate: 18, depth: 8 } },
          tone(0, 1.0, 'sine', [[0, 70], [0.5, 86], [0.9, 64]], 0.3, 0.35),
          { kind: 'noise', start: 0.1, dur: 0.9, attack: 0.3, gain: 0.16, filterHz: 320, q: 0.8 },
        ],
      };
    case 'rumble':
      // Temblor del volcancito: retumbo grave y suave que sube un poco.
      return {
        layers: [
          { kind: 'noise', start: 0, dur: 0.7, attack: 0.25, gain: 0.3, filterHz: 140, q: 0.7 },
          tone(0, 0.7, 'sine', [[0, 62], [0.6, 78]], 0.3, 0.25),
        ],
      };
    case 'stone':
      // Losa de piedra que encaja: golpe seco y grave, sin rebote.
      return {
        layers: [
          tone(0, 0.18, 'sine', [[0, 140], [0.15, 70]], 0.6, 0.005),
          { kind: 'noise', start: 0, dur: 0.12, attack: 0.005, gain: 0.35, filterHz: 420, q: 0.9 },
        ],
      };
    case 'glyph': {
      // Grabado que se ilumina: campana de piedra, una nota de la pentatónica por forma.
      const i = Math.max(0, Math.min(GLYPH_NOTES.length - 1, Math.round(opts.index ?? 0)));
      const f = hz(GLYPH_NOTES[i]!);
      return { layers: [tone(0, 0.3, 'triangle', f, 0.26, 0.006), tone(0, 0.18, 'sine', f * 2, 0.08, 0.006)] };
    }
    case 'brachio':
      // Llamada del braquiosaurio: un mugido grave y suave que sube y baja, sin susto.
      return {
        layers: [
          { ...tone(0, 0.9, 'sine', [[0, 98], [0.35, 131], [0.85, 110]], 0.34, 0.12), vibrato: { rate: 5, depth: 3 } },
          tone(0, 0.85, 'triangle', [[0, 196], [0.35, 262], [0.8, 220]], 0.1, 0.12),
        ],
      };
    case 'hiss':
      // Piedra que se hunde en la lava: siseo suave que se apaga despacio, sin golpe.
      return {
        layers: [
          { kind: 'noise', start: 0, dur: 0.8, attack: 0.08, gain: 0.22, filterHz: 3200, q: 0.7 },
          tone(0, 0.6, 'sine', [[0, 180], [0.55, 120]], 0.12, 0.05),
        ],
      };
    case 'steam':
      // Columna de vapor del géiser: soplido que sube y se abre.
      return {
        layers: [
          { kind: 'noise', start: 0, dur: 1.1, attack: 0.25, gain: 0.3, filterHz: 1400, q: 0.6 },
          { kind: 'noise', start: 0.15, dur: 0.9, attack: 0.3, gain: 0.16, filterHz: 3600, q: 0.8 },
        ],
      };
    case 'giggle':
      // Risa de Rufo: cinco «ji» cortos que suben y bajan, redondos.
      return {
        layers: [[560, 760], [640, 860], [700, 940], [640, 840], [560, 720]].map(([from, to], i) =>
          tone(i * 0.09, 0.085, 'triangle', [[0, from!], [0.05, to!]], 0.26, 0.008),
        ),
      };
    case 'rustle':
      // Hojas que se sacuden: dos soplidos cortos.
      return {
        layers: [0, 0.1].map((start): NoiseLayer => ({ kind: 'noise', start, dur: 0.14, attack: 0.02, gain: 0.2, filterHz: 2600, q: 0.8 })),
      };
    case 'friend':
      // «¡Aquí estoy!»: un salto y una fanfarria corta y alegre.
      return {
        layers: [
          tone(0, 0.16, 'triangle', [[0, 340], [0.13, 860]], 0.28, 0.006),
          ...['G5', 'C6', 'E6', 'G6', 'E6', 'G6'].map((n, i) => tone(0.16 + i * 0.1, 0.24, 'triangle', hz(n), 0.24, 0.006)),
          tone(0.66, 0.6, 'sine', hz('C6'), 0.16, 0.01),
        ],
      };
    case 'float':
      // Aire bajo la cometa o salto de la pompa: un «fiu» que sube.
      return {
        layers: [
          tone(0, 0.28, 'sine', [[0, 420], [0.24, 980]], 0.26, 0.02),
          { kind: 'noise', start: 0, dur: 0.3, attack: 0.08, gain: 0.1, filterHz: 1800, q: 0.7 },
        ],
      };
    case 'rebound': {
      // Escudo que rebota: un muelle corto y, encima, la nota de la cadena, cada vez más aguda.
      const note = BAND_NOTES[Math.max(0, Math.min(BAND_NOTES.length - 1, Math.round(opts.index ?? 0)))]!;
      return { layers: [tone(0, 0.18, 'sine', [[0, 190], [0.15, 430]], 0.3, 0.005), tone(0.02, 0.4, 'triangle', hz(note), 0.3, 0.005)] };
    }
    case 'stomp':
      // Pisotón de dinosaurio: golpe grave y redondo con un poco de tierra.
      return {
        layers: [
          tone(0, 0.34, 'sine', [[0, 130], [0.28, 66]], 0.6, 0.006),
          { kind: 'noise', start: 0, dur: 0.22, attack: 0.01, gain: 0.24, filterHz: 260, q: 0.8 },
        ],
      };
    case 'tick': {
      // «Tic» de contar: corto, más agudo con cada número (una escala que sube).
      const k = Math.max(0, Math.min(20, Math.round(opts.index ?? 1) - 1));
      return { layers: [tone(0, 0.09, 'sine', 523 * Math.pow(2, k / 12), 0.3, 0.006)] };
    }
    default:
      return (WORLD_SFX as Record<string, (o: SfxOptions) => Recipe>)[name]!(opts);
  }
}

/** Duración total de una receta en segundos. */
export function recipeDuration(r: Recipe): number {
  return Math.max(0, ...r.layers.map((l) => l.start + l.dur));
}

/** Todas las frecuencias que aparecen en una receta (tonos, vibrato incluido, y filtros). */
export function recipeFrequencies(r: Recipe): number[] {
  const out: number[] = [];
  for (const l of r.layers) {
    if (l.kind === 'noise') {
      out.push(l.filterHz);
      continue;
    }
    const base = typeof l.freq === 'number' ? [l.freq] : l.freq.map(([, f]) => f);
    const depth = l.vibrato?.depth ?? 0;
    for (const f of base) out.push(f - depth, f + depth);
  }
  return out;
}
