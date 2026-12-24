/** Vaivén de la capa de Rufo: gira desde el cuello y se estira. TypeScript puro (sin Phaser). */

export interface CapeSway {
  /** Giro en radianes; positivo lleva el borde de abajo hacia la izquierda. */
  angle: number;
  /** Ancho y largo respecto a la capa colgando. */
  width: number;
  length: number;
}

/** Capa colgando, sin moverse. */
export const STILL_CAPE: Readonly<CapeSway> = { angle: 0, width: 1, length: 1 };

export function newCapeSway(): CapeSway {
  return { ...STILL_CAPE };
}

/** Giro corriendo a tope, y el aleteo que se le suma. */
const RUN_ANGLE = 1.1;
const FLUTTER = 0.09;
const FLUTTER_HZ = 3.2;
/** Lo que tarda en recorrer casi dos tercios del camino a su meta. */
const FOLLOW_MS = 110;

/**
 * Avanza el vaivén `delta` ms, en el sitio. `speedX` y `speedY` van de -1 a 1 (a tope); `speedY` positiva es
 * cayendo, y 0 en el suelo.
 */
export function stepCape(sway: CapeSway, time: number, delta: number, speedX: number, speedY: number): void {
  const vx = Math.max(-1, Math.min(1, speedX));
  const fall = Math.max(0, Math.min(1, speedY));
  const speed = Math.abs(vx);
  const flap = Math.sin((time / 1000) * Math.PI * 2 * FLUTTER_HZ);
  const k = 1 - Math.exp(-delta / FOLLOW_MS);
  sway.angle += (vx * RUN_ANGLE + flap * FLUTTER * Math.max(speed, fall) - sway.angle) * k;
  // Al correr se estrecha y se alarga; al caer se abre y se encoge, como si se inflara.
  sway.width += (1 - 0.42 * speed + 0.15 * fall - sway.width) * k;
  sway.length += (1 + 0.35 * speed - 0.4 * fall + 0.05 * flap * speed - sway.length) * k;
}
