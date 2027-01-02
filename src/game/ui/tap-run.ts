/**
 * Cuenta toques seguidos en un mismo sitio, para un gesto oculto. TypeScript puro (sin Phaser): la hora,
 * en ms, la da quien llama.
 */
export class TapRun {
  private count = 0;
  private last = -Infinity;

  constructor(
    /** Toques seguidos que completan el gesto. */
    private readonly target: number,
    /** Espera máxima entre un toque y el siguiente, en ms. */
    private readonly gap: number,
  ) {}

  /** Apunta un toque. `true` si completa el gesto; la cuenta vuelve entonces a cero. */
  tap(now: number): boolean {
    this.count = now - this.last <= this.gap ? this.count + 1 : 1;
    this.last = now;
    if (this.count < this.target) return false;
    this.reset();
    return true;
  }

  reset(): void {
    this.count = 0;
    this.last = -Infinity;
  }
}
