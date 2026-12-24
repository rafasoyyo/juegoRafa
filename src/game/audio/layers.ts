/** Capas de un efecto de sonido: tono o ruido con su envolvente. Tiempos en segundos. */

import { midiToHz, noteToMidi } from './notes';

export type Wave = 'sine' | 'triangle' | 'square' | 'sawtooth';

interface LayerBase {
  start: number;
  dur: number;
  attack: number;
  /** Ganancia de pico (0..1). */
  gain: number;
}

export interface ToneLayer extends LayerBase {
  kind: 'tone';
  wave: Wave;
  /** Frecuencia fija o puntos `[segundos desde el inicio de la capa, Hz]` unidos con rampas. */
  freq: number | readonly (readonly [number, number])[];
  vibrato?: { rate: number; depth: number };
}

export interface NoiseLayer extends LayerBase {
  kind: 'noise';
  /** Frecuencia central del filtro paso banda. */
  filterHz: number;
  q?: number;
}

export type Layer = ToneLayer | NoiseLayer;
export interface Recipe {
  layers: readonly Layer[];
}

/** Frecuencia de una nota (`C5`). */
export const hz = (note: string): number => midiToHz(noteToMidi(note));

export const tone = (start: number, dur: number, wave: Wave, freq: ToneLayer['freq'], gain: number, attack = 0.008): ToneLayer => ({
  kind: 'tone',
  start,
  dur,
  wave,
  freq,
  gain,
  attack,
});
