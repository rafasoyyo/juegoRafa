/**
 * Reglas del poder propio de cada mundo (spec `world-powers`), sin Phaser: qué hace cada efecto, qué bloque lo
 * esconde, cuánto dura y dónde se pliega. Tiempos en ms y distancias en px. La fresa es otra cosa: `power.ts`.
 */

import { GROUND_TOP } from '../level-course';
import { challengeZone } from '../levels/challenge-shapes';
import type { JumpProfile } from '../levels/jump';
import { TILE, type WorldLevel, type WorldSpike } from '../levels/types';

/** Lo que el poder necesita saber del fotograma. */
export interface PowerMoment {
  /** Velocidad vertical de Rufo (negativa al subir) y altura de sus pies sobre el suelo. */
  vy: number;
  feet: number;
  /** El niño tiene pulsado el salto y si acaba de pulsarlo. */
  held: boolean;
  pressed: boolean;
  /** Le queda el salto de más (uno por cada vez que pisa). */
  spare: boolean;
  /** El tiempo se ha acabado en el aire: solo queda bajar con suavidad. */
  spent: boolean;
  /** Impulso de un salto normal en este momento. */
  jump: number;
}

export interface PowerRule {
  /** Cambia el salto: se pliega cerca de los retos. */
  folds: boolean;
  /** Velocidad vertical que toca en el aire, o `undefined` si el poder no la cambia. */
  air?(m: PowerMoment): number | undefined;
  /** Al caer de un salto abre los bloques «?» que tenga a esta distancia o menos. */
  stomp?: number;
  /** A qué ritmo se mueven los rivales (1, el de siempre). */
  rivals?: number;
  /** Cuánto crece la luz de Rufo en las cuevas. */
  light?: number;
  /** Cuánto más corre, sin sumarse a la fresa. */
  run?: number;
  /** Cubre con losas los fosos por los que pasa. */
  paves?: boolean;
  /** Al saltar en el aire pone un azulejo bajo los pies (`tile-steps.ts`). */
  tiles?: boolean;
  /** Abre solos, uno a uno, los bloques «?» que tenga a esta distancia o menos, y sus galletas van hacia Rufo. */
  magnet?: number;
  /** Rebota al caer sobre un rival y al pisar con el salto pulsado; ni rivales ni pinchos quitan galletas. */
  bounces?: boolean;
  /** Los rivales que toca se quedan quietos, hechos un retrato (`portraits.ts`). */
  paints?: boolean;
  /** Los rivales que se acercan giran a su alrededor como lunas hasta que se acaba (`orbits.ts`). */
  orbits?: boolean;
  /** Una copia de luz va a esta distancia por delante: abre los bloques que golpea y deja quietos a los rivales (`echo.ts`). */
  echo?: number;
}

/** Caída con la cometa y subida, bajada y tope (altura de los pies) del escarabajo. */
export const GLIDE_FALL = 170;
export const FLY_RISE = 250;
export const FLY_FALL = 230;
export const FLY_CAP = 300;
/** Cerca del tope sube cada vez más despacio (1/s). */
const FLY_SOFT = 6;

/** Un efecto nuevo es una entrada aquí y otra en `power-views.ts`. */
export const POWER_RULES = {
  /** Cometa: con el salto pulsado, cae despacio. */
  glide: { folds: true, air: (m) => (m.held && m.vy > GLIDE_FALL ? GLIDE_FALL : undefined) },
  /** Pompa: otro salto en el aire. */
  bubble: { folds: true, air: (m) => (m.pressed && m.spare && !m.spent ? -m.jump : undefined) },
  /** Patas de dinosaurio: el pisotón abre los bloques cercanos. */
  stomp: { folds: false, stomp: 2.6 * TILE },
  /** Antorcha: los rivales van despacio. */
  calm: { folds: false, rivals: 0.3, light: 1.45 },
  /** Escarabajo: con el salto pulsado sube hasta el tope; al soltar, baja sin prisa. */
  fly: {
    folds: true,
    air: (m) => {
      if (m.held && !m.spent && m.vy > -FLY_RISE) return -Math.max(0, Math.min(FLY_RISE, (FLY_CAP - m.feet) * FLY_SOFT));
      return m.vy > FLY_FALL ? FLY_FALL : undefined;
    },
  },
  /** Carro: corre más y los fosos se cubren de losas a su paso. */
  drive: { folds: true, run: 1.25, paves: true },
  /** Azulejo mágico: al saltar en el aire, un azulejo bajo los pies; Rufo sube por la escalera que se hace. */
  tiles: { folds: true, tiles: true },
  /** Escudo: rebota sobre los rivales y sobre el suelo. */
  bounce: { folds: true, bounces: true },
  /** Pincel: el rival que toca queda pintado en su marco y ya no molesta. */
  paint: { folds: false, paints: true },
  /** Electroimán: abre de lejos los bloques por los que pasa. */
  magnet: { folds: false, magnet: 2.9 * TILE },
  /** Anillo de gravedad: los rivales que se acercan giran como lunas. */
  orbit: { folds: false, orbits: true },
  /** Eco: una copia de luz repite sus saltos un poco más adelante. */
  echo: { folds: false, echo: 2.3 * TILE },
} as const satisfies Record<string, PowerRule>;

export type PowerEffect = keyof typeof POWER_RULES;
export const powerRule = (effect: PowerEffect): PowerRule => POWER_RULES[effect];

/** El salto `jump` yendo `factor` veces más deprisa. */
export const fasterJump = (jump: Readonly<JumpProfile>, factor: number): JumpProfile => ({ ...jump, run: jump.run * factor });

/** ¿Cae Rufo sobre el rival? Con los pies por encima de su centro, o casi: un roce por arriba también vale. */
export const landsOn = (vy: number, feetY: number, boxY: number, boxH: number): boolean => vy > 0 && feetY <= boxY + boxH / 2 + BOUNCE_SLACK;
const BOUNCE_SLACK = 12;

/** Hasta dónde llegan las losas por delante y por detrás de Rufo, en px. */
export const PAVE_REACH = 6 * TILE;

/**
 * ¿Hay losas sobre el foso `pit`? Salen al acercarse con el poder (nunca con Rufo ya dentro, que lo encajarían) y,
 * si se acaba o se pliega encima, no se quitan hasta que sale. El cuerpo va de `x` a `x + width`, con los pies en `bottom`.
 */
export function paveState(pit: WorldSpike, on: boolean, driving: boolean, x: number, width: number, bottom: number): boolean {
  const over = x < pit.x + pit.width && x + width > pit.x;
  if (over) return on || (driving && bottom <= GROUND_TOP + 1);
  return driving && x < pit.x + pit.width + PAVE_REACH && x + width > pit.x - PAVE_REACH;
}

/** Entre un bloque y el siguiente que abre el electroimán, en ms. */
export const MAGNET_MS = 150;

/** Lo que aguanta cada azulejo del aire, en ms, y su ancho. */
export const TILE_MS = 1300;
export const TILE_STEP_W = 124;

/** Altura de los pies en el azulejo que sale con ellos a `feet`: nunca tan arriba que Rufo se meta tras los botones, ni dentro de un foso. */
export const tileStepFeet = (feet: number): number => Math.max(0, Math.min(FLY_CAP, feet));

/** Poder de un mundo: su efecto y el dibujo del objeto, `public/assets/svg/power/<item>.svg`. */
export interface WorldPower {
  effect: PowerEffect;
  item: string;
}

/** Lo que dura, sin contar el tiempo plegado, y cuánto antes de acabar avisa. */
export const WORLD_POWER_MS = 12000;
export const WORLD_POWER_WARN_MS = 3000;

/**
 * Baldosas antes de la zona de un reto en las que se pliega. Medido para el peor caso: con la fresa y un segundo
 * salto justo antes de plegarse, Rufo cae a menos de una baldosa de la entrada de la zona, lejos de la pared o
 * del hueco (`world-power.test.ts`).
 */
export const FOLD_BEFORE = 6;
/** Y después: en cuanto sale. */
export const FOLD_AFTER = 0.5;

/** Tramos del recorrido, en px, en los que se pliega un poder que cambia el salto. */
export function foldZones(world: WorldLevel): { from: number; to: number }[] {
  return world.challenges.map((c) => {
    const zone = challengeZone({ kind: c.kind, x: c.x / TILE });
    return { from: (zone.from - FOLD_BEFORE) * TILE, to: (zone.to + FOLD_AFTER) * TILE };
  });
}

/** Recorrido que debe quedar por delante del bloque para estrenar el poder, en px. */
export const POWER_TRACK = 9 * TILE;

/** Recorrido libre, hacia la bandera, desde `x` hasta donde se pliega el poder; 0 si ya está plegado. */
export function freeTrack(world: WorldLevel, x: number): number {
  const zones = foldZones(world);
  if (zones.some((z) => x >= z.from && x < z.to)) return 0;
  return Math.min(world.flagX, ...zones.filter((z) => z.from > x).map((z) => z.from)) - x;
}

/** Bloques que pueden esconder el objeto: los que dejan sitio delante para usarlo; si no hay, los que más dejen. */
export function powerBlocks(world: WorldLevel, effect: PowerEffect, fruitAt: number): number[] {
  const others = world.blocks.map((b, i) => ({ i, x: b.x })).filter((b) => b.i !== fruitAt);
  const track = (x: number): number => (powerRule(effect).folds ? freeTrack(world, x) : world.flagX - x);
  const roomy = others.filter((b) => track(b.x) >= POWER_TRACK);
  if (roomy.length > 0) return roomy.map((b) => b.i);
  const most = Math.max(...others.map((b) => track(b.x)));
  return others.filter((b) => track(b.x) === most).map((b) => b.i);
}

/** Bloque que esconde el objeto, o -1 si no queda ninguno. */
export function pickPowerBlock(world: WorldLevel, effect: PowerEffect, fruitAt: number, rng: () => number = Math.random): number {
  const from = powerBlocks(world, effect, fruitAt);
  return from[Math.min(from.length - 1, Math.floor(rng() * from.length))] ?? -1;
}

/** Altura de unos pies en `y` sobre el suelo. */
export const feetAbove = (y: number): number => GROUND_TOP - y;

/** Reloj del poder: lo que queda, si está plegado y si ya solo espera a que Rufo pise. */
export class PowerClock {
  left = 0;
  folded = false;
  private spare = false;

  constructor(
    private readonly rule: PowerRule,
    private readonly zones: readonly { from: number; to: number }[],
  ) {}

  get active(): boolean {
    return this.left > 0 || this.landing;
  }
  /** Se acabó en el aire. */
  landing = false;

  take(): void {
    this.left = WORLD_POWER_MS;
    this.landing = false;
    this.spare = true;
  }

  stop(): void {
    this.left = 0;
    this.landing = false;
  }

  /** Un fotograma. `free`: Rufo no va rebotando sin control. `mounted`: va a caballo, y el poder espera plegado. Devuelve `true` si el poder se acaba en este. */
  tick(x: number, delta: number, grounded: boolean, free: boolean, mounted = false): boolean {
    if (!this.active) return false;
    this.folded = mounted || (this.rule.folds && this.zones.some((z) => x >= z.from && x < z.to));
    if (grounded) this.spare = true;
    if (this.landing) {
      if (!grounded && !this.folded) return false;
      this.landing = false;
      return true;
    }
    if (this.folded || !free) return false;
    this.left = Math.max(0, this.left - delta);
    if (this.left > 0) return false;
    // En el aire se espera a que pise: el poder no lo suelta de golpe sobre un foso.
    this.landing = !grounded && this.rule.air !== undefined;
    return !this.landing;
  }

  /** Velocidad vertical que toca en el aire, si el poder la cambia ahora. */
  air(m: Omit<PowerMoment, 'spare' | 'spent'>): number | undefined {
    if (!this.active || this.folded) return undefined;
    const vy = this.rule.air?.({ ...m, spare: this.spare, spent: this.landing });
    if (vy !== undefined && vy === -m.jump) this.spare = false;
    return vy;
  }
}
