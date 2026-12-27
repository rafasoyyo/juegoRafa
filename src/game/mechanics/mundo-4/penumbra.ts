/**
 * Novedad «Cuevas a oscuras» (`docs/MUNDO-4.md`): el nivel está en penumbra y la brasa ilumina lo que Rufo
 * tiene cerca. En el JSON, `"penumbra": true` o, con lo que se enciende al pasar,
 * `"penumbra": { "antorchas": [{ "x": 28 }], "pinturas": [{ "x": 32 }] }`. Con `"pintora": 9`, la pintora espera
 * ahí con la brasa y se la da a Rufo cuando llega. No cambia el salto. TypeScript puro.
 */

import { feature, type FeatureShape } from '../../features/feature';
import { FLAG_TILES_FROM_END, START_TILE, type ChallengeData, type LevelData } from '../../levels/types';

/** Radio del círculo de luz, en baldosas. */
export const LIGHT_RADIUS = 4;
/** A esta distancia se enciende una antorcha y aparece una pintura. */
export const NEAR = { torch: 1.5, painting: 3, painter: 2 } as const;
/** Media anchura de cada una, con su aire. */
const HALF = { torch: 0.6, painting: 1.6, painter: 1.2 } as const;

interface Spot {
  /** Centro, en baldosas. */
  x: number;
}

export interface Penumbra {
  torches: readonly Spot[];
  paintings: readonly Spot[];
  /** Dónde espera la pintora con la brasa; sin ella, Rufo ya la lleva. */
  painter?: Spot;
}

/** Tramo que ocupa un reto, en baldosas. Lo da quien la da de alta: este archivo no puede importar el registro de retos, que lo carga a él. */
export type ZoneOf = (c: ChallengeData) => { from: number; to: number };

/** Lo que taparía una antorcha o una pintura, o la dejaría en el aire. */
function obstacles(level: LevelData, zoneOf: ZoneOf): { name: string; from: number; to: number }[] {
  return [
    ...level.challenges.map((c, i) => ({ name: `challenges[${i}]`, ...zoneOf(c) })),
    ...(['steps', 'platforms', 'spikes'] as const).flatMap((key) => level[key].map((o, i) => ({ name: `${key}[${i}]`, from: o.x, to: o.x + o.width }))),
    ...level.blocks.map((b, i) => ({ name: `blocks[${i}]`, from: b.x - 0.5, to: b.x + 0.5 })),
  ];
}

export const penumbra = (zoneOf: ZoneOf): FeatureShape => feature<Penumbra>({
  parse(json, read) {
    if (json === true) return { torches: [], paintings: [] };
    if (typeof json !== 'object' || json === null || Array.isArray(json)) return read.fail('penumbra', 'debe ser true o un objeto con «antorchas», «pinturas» y «pintora»');
    const { antorchas = [], pinturas = [], pintora, ...rest } = json as Record<string, unknown>;
    const [unknown] = Object.keys(rest);
    if (unknown !== undefined) return read.fail('penumbra', `no conoce «${unknown}»`);
    if (pintora !== undefined && typeof pintora !== 'number') return read.fail('penumbra.pintora', 'no es un número');
    return { ...(pintora === undefined ? {} : { painter: { x: pintora } }), torches: read.list(antorchas, 'penumbra.antorchas', ['x']), paintings: read.list(pinturas, 'penumbra.pinturas', ['x']) };
  },
  // Todo el nivel, sin tramos propios: no estorba a los enemigos ni ayuda a saltarse un reto.
  everywhere: true,
  zones: () => [],
  validate({ torches, paintings, painter }, level) {
    const start = START_TILE;
    const flag = level.length - FLAG_TILES_FROM_END;
    const blocking = obstacles(level, zoneOf);
    const check = (list: readonly Spot[], name: string, half: number): { where: string; problem: string }[] =>
      list.flatMap(({ x }, i) => {
        const where = `penumbra.${name}[${i}]`;
        if (x - half < start || x + half > flag) return [{ where, problem: `está fuera del recorrido (de ${start} a ${flag})` }];
        return blocking.filter((o) => x - half < o.to && o.from < x + half).map((o) => ({ where, problem: `se cruza con ${o.name}` }));
      });
    return [...check(torches, 'antorchas', HALF.torch), ...check(paintings, 'pinturas', HALF.painting), ...check(painter ? [painter] : [], 'pintora', HALF.painter)];
  },
});
