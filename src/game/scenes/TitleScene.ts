import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { COLORS, FONT, GAME_H, INK_CSS, MAX_W, VERSION } from '../config';
import { savedProfiles } from '../profile/active';
import { session } from '../state';
import { askAdult } from '../ui/adult-question';
import { drawFox } from '../ui/characters';
import { RoundButton } from '../ui/round-button';
import { TapRun } from '../ui/tap-run';
import { enter, goTo, onResize } from '../ui/transition';
import { addClouds, addSky, drawGround, drawHills } from '../ui/widgets';

const GROUND_TOP = 600;
/** Gesto oculto: toques seguidos en el número de versión y espera máxima entre ellos, en ms. */
const SECRET_TAPS = 7;
const SECRET_GAP = 1500;

/**
 * Pantalla de inicio: el zorro y un botón grande de jugar. Cualquier toque abre la elección de perfil, menos
 * en el número de versión: ahí se cuentan los del gesto oculto que abre todos los mundos y fases.
 */
export class TitleScene extends Phaser.Scene {
  private readonly taps = new TapRun(SECRET_TAPS, SECRET_GAP);
  /** Lo que ocupa el número de versión para el dedo. */
  private readonly versionZone = new Phaser.Geom.Rectangle();
  private asking = false;

  constructor() {
    super('Title');
  }

  create(): void {
    enter(this);
    this.taps.reset();
    this.asking = false;
    this.build(this.scale.width);
    onResize(this, () => this.rebuild());
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (this.asking) return;
      if (!this.versionZone.contains(p.x, p.y)) this.start();
      else if (this.taps.tap(this.time.now)) this.ask();
    });
  }

  private rebuild(): void {
    this.tweens.killAll();
    // `children.removeAll` no los destruye: el aviso, ya sin verse, seguiría parando los toques.
    for (const obj of [...this.children.list]) obj.destroy();
    this.build(this.scale.width);
  }

  private build(width: number): void {
    addSky(this);
    addClouds(this, 140, MAX_W, 430, 1);
    drawHills(this, GROUND_TOP, -100, MAX_W + 400, 760, COLORS.hillLight);
    drawHills(this, GROUND_TOP + 30, 200, MAX_W + 400, 820, COLORS.hill);
    this.add.image(width * 0.9, GROUND_TOP + 4, 'tree').setOrigin(0.5, 1).setScale(1.4);
    drawGround(this, 0, MAX_W, GROUND_TOP);

    // Número de versión, para el adulto: pequeño, sobre la tierra y sin ser un botón.
    const version = this.add
      .text(28, GAME_H - 16, VERSION, { fontFamily: FONT, fontStyle: '800', fontSize: '24px', color: INK_CSS, padding: { top: 2, bottom: 2 } })
      .setOrigin(0, 1)
      .setAlpha(0.6);
    this.versionZone.setTo(0, GAME_H - 130, Math.max(300, version.width + 90), 130);
    if (session.openAll) this.add.image(28 + version.width + 26, GAME_H - 34, 'icon-lock-open').setDisplaySize(32, 32);

    const fox = drawFox(this, width * 0.32, GROUND_TOP + 10, 'idle', session.outfit, 340);
    this.tweens.add({ targets: fox, scaleY: 1.03, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    const play = new RoundButton(this, width * 0.66, 330, {
      width: 260,
      height: 170,
      radius: 85,
      color: COLORS.coral,
      shadowColor: COLORS.coralDark,
      shadowDepth: 12,
      icon: 'icon-play-white',
      iconSize: 110,
      onTap: () => this.start(),
    });
    this.tweens.add({ targets: play, scale: 1.06, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    if (this.asking) this.ask();
  }

  /** Pregunta al adulto si abre todo o, si ya lo está, si lo cierra. Solo dura hasta recargar. */
  private ask(): void {
    this.asking = true;
    const question = session.openAll ? '¿Volver a cerrar los mundos\ny las fases?' : '¿Abrir todos los mundos y fases?';
    askAdult(this, this.scale.width, GAME_H, question, (yes) => {
      this.asking = false;
      if (!yes) return;
      session.openAll = !session.openAll;
      this.rebuild();
    });
  }

  private start(): void {
    unlockAudio(this);
    audio.start();
    audio.playMusic('map');
    goTo(this, savedProfiles().length > 0 ? 'Profiles' : 'NewProfile');
  }
}

/** Desbloquea el audio (iOS) dentro del gesto del primer toque. */
function unlockAudio(scene: Phaser.Scene): void {
  const sound = scene.sound as Partial<Phaser.Sound.WebAudioSoundManager>;
  const ctx = sound.context;
  if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
}
