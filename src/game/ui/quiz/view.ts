/**
 * Contrato de las vistas de las pruebas nuevas. `QuizScene` elige la vista según el tipo de prueba y le
 * delega el dibujo de la pregunta, las respuestas dentro del dibujo, las animaciones y las pistas.
 * La lógica pedagógica (qué es correcto) sigue en `src/learning/quiz/`: la vista solo dibuja y anima.
 */

import Phaser from 'phaser';
import type { HintKind, QuizKind, Question } from '../../../learning/quiz/types';
import type { RoundButton } from '../round-button';
import { HelpTrack } from './help-track';

export interface Point {
  x: number;
  y: number;
}

/** Hueco de una opción `scene`: centro y tamaño en px lógicos (al menos 90 px de lado). */
export interface SceneSlot {
  x: number;
  y: number;
  w: number;
  h: number;
  radius?: number;
  /** Color de la cara del botón y de su sombra (por defecto, blanco). */
  color?: number;
  shadow?: number;
  /** Botón sin cara ni sombra: solo la zona táctil; la vista dibuja el resto. */
  ghost?: boolean;
}

/** Zona de las opciones que van en fila (las `place: 'row'`). */
export interface RowArea {
  cx: number;
  w: number;
  top: number;
  bottom: number;
  cell: [number, number];
}

export interface DrawResult {
  slots: Map<number, SceneSlot>;
  rowArea?: RowArea;
  /** Dónde señala la flecha de la demostración. */
  anchor: Point;
}

/** Estado de la pregunta actual que la vista necesita para dibujar (también al recolocar la pantalla). */
export interface ViewState {
  used: ReadonlySet<number>;
  fills: ReadonlyMap<number, number>;
  dimmed: ReadonlySet<number>;
}

export interface ViewHost {
  scene: Phaser.Scene;
  /** Fondo de la pregunta: va debajo de los botones. */
  layer: Phaser.GameObjects.Container;
  /** Encima de los botones: cosas que vuelan o se animan sobre las respuestas. */
  top: Phaser.GameObjects.Container;
  width: number;
  usefulW: number;
  state: () => ViewState;
}

export interface HintContext {
  question: Question;
  tapped: number;
  dimmed?: number;
}

export interface QuizView {
  /** Dibuja la pregunta. `willDemo` indica que la demostración empieza enseguida (el teleférico espera a ella). */
  draw(q: Question, willDemo: boolean): DrawResult;
  /** Recibe los botones ya creados de las respuestas, por id de opción. */
  attach(buttons: ReadonlyMap<number, RoundButton>): void;
  /** Escena previa a la demostración (teleférico). */
  intro?(): Promise<void>;
  /** Pieza bien tocada: galleta al plato, elemento a la fila, casilla pintada. */
  onProgress?(id: number): void;
  /** Toque equivocado: devuelve `true` si la vista ya hace su propio rebote. */
  onWrong?(id: number): boolean;
  /** Pregunta acertada, antes de pasar a la siguiente. */
  onCorrect?(id: number): Promise<void>;
  /** La pista propia (2.º fallo). Lo que anima o dibuja pasa por `tween`, `sleep`, `glow` y `temp` para poder cortarse. */
  hint(kind: HintKind, ctx: HintContext): Promise<void>;
  /** La escena avisa de que empieza y de que acaba una pista. */
  startHelp(): void;
  endHelp(): void;
  /** Corta la pista en curso y deja el dibujo como estaba; la promesa de `hint` ya no se resuelve. */
  stopHelp(): void;
  /** `true` mientras se ve algo que no deja responder todavía (las cartas boca arriba): un toque no corta la ayuda. */
  helpLocked(): boolean;
  /** Tras el 3.er fallo: muestra la respuesta. Devuelve `true` si ya lo hace la vista. */
  showAnswer?(ids: number[]): boolean;
  destroy(): void;
}

/** Base con lo común: esperar, mover cosas y no seguir si la vista ya se ha destruido. */
export abstract class ViewBase {
  protected alive = true;
  protected buttons: ReadonlyMap<number, RoundButton> = new Map();
  protected question!: Question;
  /** Lo que ha puesto en marcha la pista en curso. */
  private help: HelpTrack | null = null;

  constructor(protected readonly host: ViewHost) {}

  get scene(): Phaser.Scene {
    return this.host.scene;
  }

  attach(buttons: ReadonlyMap<number, RoundButton>): void {
    this.buttons = buttons;
    this.afterAttach();
  }

  /** Para las vistas que ponen cosas dentro de los botones (galletas en el plato, casilla pintada…). */
  protected afterAttach(): void {}

  destroy(): void {
    this.alive = false;
  }

  startHelp(): void {
    this.help = new HelpTrack(this.scene);
  }

  endHelp(): void {
    this.help = null;
  }

  stopHelp(): void {
    if (!this.help) return;
    this.help.stop();
    this.help = null;
    this.restoreHelp();
  }

  helpLocked(): boolean {
    return false;
  }

  /** Al cortar la pista: devuelve a su sitio lo que la pista había movido o apagado. */
  protected restoreHelp(): void {}

  /** Un dibujo que se borra si se corta la pista. */
  protected temp<T extends Phaser.GameObjects.GameObject>(object: T): T {
    return this.help ? this.help.temp(object) : object;
  }

  /** Espera `ms` milisegundos; no resuelve si la escena se ha reconstruido. */
  protected sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      if (this.help) this.help.later(ms, resolve);
      else this.scene.time.delayedCall(ms, () => resolve());
    });
  }

  /** Un tween que se resuelve al acabar. */
  protected tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolve) => {
      const full = { ...config, onComplete: () => resolve() };
      if (this.help) this.help.tween(full);
      else this.scene.tweens.add(full);
    });
  }

  /** Posición en pantalla de un botón de respuesta. */
  protected buttonPos(id: number): Point | null {
    const b = this.buttons.get(id);
    return b ? { x: b.x, y: b.y } : null;
  }

  /** Temblor de un objeto (rebote de un fallo). */
  protected wobbleObject(target: { x: number }): Promise<void> {
    const x = target.x;
    return this.tween({ targets: target, x: x + 12, duration: 60, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' }).then(() => {
      target.x = x;
    });
  }

  /** Halo amarillo que aparece y se desvanece; para iluminar objetos o casillas. */
  protected glow(x: number, y: number, radius: number, holdMs = 900): void {
    const halo = this.temp(this.scene.add.circle(x, y, radius, 0xffd23f, 0.7).setScale(0));
    this.host.top.add(halo);
    void this.tween({ targets: halo, scale: 1, duration: 220, ease: 'Back.easeOut' });
    void this.tween({ targets: halo, alpha: 0, delay: holdMs, duration: 400 }).then(() => halo.destroy());
  }
}

export const VIEW_KINDS: readonly QuizKind[] = [
  'share',
  'order',
  'cable-car',
  'tracks',
  'balance',
  'mirror',
  'fingers',
  'ten-frame',
  'memory',
  'number-line',
  'ten-friends',
  'train',
  'socks',
  'frog-jumps',
  'boats',
];
export type ViewKind = (typeof VIEW_KINDS)[number];
