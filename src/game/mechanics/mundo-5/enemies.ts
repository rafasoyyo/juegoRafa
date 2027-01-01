/** Enemigos de Egipto (`docs/MUNDO-5.md`) sobre el catálogo de movimientos: sus valores. TypeScript puro. */

import { asoma, filaEnOndas, patrulla, patrullaConParada, picado, type Motion } from '../../enemies/motions/motions';

/** Los que se saltan, en px/s. */
export const CROC_SPEED = 50;
export const SCARAB_SPEED = 35;
export const DUST_SPEED = 45;

/** Cría de cocodrilo: pasea despacio pegada al suelo; se salta. La cola y la punta del hocico no pinchan. */
export const NILE_CROC = patrulla({ box: { w: 78, h: 32 }, half: 84, speed: CROC_SPEED, travel: 150 });

const ROW = filaEnOndas({ box: { w: 50, h: 38 }, half: 60, low: 12, high: 168, periodMs: 3200, spacing: 0, drift: 34 });

/** Martín pescador: vuela solo y sube y baja; se pasa por debajo cuando sube. */
export const PIED_KINGFISHER: Motion = { ...ROW, place: (stretch, rng) => ({ ...ROW.place(stretch, rng), of: 1 }) };

/** Escarabajo: empuja su bola de un lado a otro, más despacio que la cría de cocodrilo; se salta. */
export const SCARAB = patrulla({ box: { w: 78, h: 38 }, half: 66, speed: SCARAB_SPEED, travel: 120 });

/** Cobra: sale de su cesto, siempre en el mismo sitio. Se pasa mientras está dentro; el cesto no pincha. */
export const COBRA = asoma({ box: { w: 40, h: 120 }, half: 56, hideMs: 2200, warnMs: 900, outMs: 1500 });

/** Remolino de arena: avanza girando y cada poco se para y se encoge. La arena suelta de arriba no pincha. */
export const DUST_DEVIL = patrullaConParada({ box: { w: 52, h: 46 }, half: 56, speed: DUST_SPEED, travel: 160, walkMs: 2600, stopMs: 1900 });

/** Milano: espera en lo alto, baja en picado, pasa rozando el suelo y vuelve a subir. Se pasa mientras espera. */
export const NILE_KITE = picado({ box: { w: 66, h: 34 }, half: 76, height: 330, low: 16, travel: 200, restMs: 1900, warnMs: 1000, diveMs: 1700 });
