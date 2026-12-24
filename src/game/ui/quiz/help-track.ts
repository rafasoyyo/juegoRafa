import type Phaser from 'phaser';

/** Todo lo que pone en marcha una ayuda (animaciones, esperas y dibujos sueltos), para poder cortarla de golpe. */
export class HelpTrack {
  private readonly tweens: { stop(): unknown }[] = [];
  private readonly timers: Phaser.Time.TimerEvent[] = [];
  private readonly objects: Phaser.GameObjects.GameObject[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  tween(config: Phaser.Types.Tweens.TweenBuilderConfig): void {
    this.tweens.push(this.scene.tweens.add(config));
  }

  chain(config: Phaser.Types.Tweens.TweenChainBuilderConfig | object): void {
    this.tweens.push(this.scene.tweens.chain(config));
  }

  later(ms: number, fn: () => void): void {
    this.timers.push(this.scene.time.delayedCall(ms, fn));
  }

  /** Un dibujo que solo existe durante la ayuda. */
  temp<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.objects.push(object);
    return object;
  }

  /** Corta la ayuda: ningún aviso pendiente llega a sonar ni a resolverse y sus dibujos desaparecen. */
  stop(): void {
    for (const t of this.tweens) t.stop();
    for (const t of this.timers) t.remove(false);
    for (const o of this.objects) o.destroy();
    this.clear();
  }

  /** Olvida lo anotado sin tocarlo (la escena ya lo ha borrado). */
  clear(): void {
    this.tweens.length = 0;
    this.timers.length = 0;
    this.objects.length = 0;
  }
}
