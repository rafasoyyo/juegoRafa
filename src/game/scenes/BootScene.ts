import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { WORN_CAPES, WORN_GLASSES, WORN_HATS } from '../outfit';
import { CONES_PER_TILE, SPIKE_CONE_H, STEEL } from '../levels/spikes';
import { TILE } from '../levels/types';
import { WORLD_SVGS } from '../mechanics/data';
import { RUN_COLORS } from '../ui/run-cycle';
import { paintSky } from '../ui/sky-gradient';

const FONT_TIMEOUT_MS = 3000;

/**
 * Carga los gráficos SVG propios (public/assets/svg/, ver LICENSES.md) al tamaño en que se
 * dibujan y espera a la tipografía antes de abrir el juego. Solo lo común: lo de cada mundo lo carga
 * `worlds/load-world.ts` al abrirlo.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.setPath('assets/svg/');
    const svg = (key: string, file: string, width: number, height = width): void => {
      this.load.svg(key, `${file}.svg`, { width, height });
    };

    for (const pose of ['idle', 'run', 'jump', 'celebrate']) {
      svg(`fox-${pose}`, `fox-${pose}`, 120);
      svg(`fox-${pose}-l`, `fox-${pose}`, 400);
    }
    for (const hat of WORN_HATS) {
      svg(`hat-${hat}`, `hat-${hat}`, 96);
      svg(`hat-${hat}-l`, `hat-${hat}`, 320);
    }
    for (const id of WORN_GLASSES) {
      svg(`glasses-${id}`, `glasses-${id}`, 96, 60);
      svg(`glasses-${id}-l`, `glasses-${id}`, 256, 160);
    }
    for (const id of WORN_CAPES) {
      svg(`cape-${id}`, `cape-${id}`, 128, 80);
      svg(`cape-${id}-l`, `cape-${id}`, 384, 240);
    }
    svg('lalo', 'lalo', 84, 95);
    svg('lalo-blink', 'lalo-blink', 84, 95);

    svg('cloud', 'cloud', 180, 80);
    svg('tree', 'tree', 90, 120);
    svg('block', 'block', 84);
    svg('block-used', 'block-used', 84);
    svg('flag', 'flag', 80, 190);
    svg('cookie', 'cookie', 56);
    svg('strawberry', 'strawberry', 64);
    svg('hedgehog', 'hedgehog', 100, 70);
    svg('bee', 'bee', 90, 80);
    svg('bee-wing', 'bee-wing', 40, 30);
    svg('frog', 'frog', 84, 66);
    svg('medal', 'medal', 48);
    svg('medal-l', 'medal', 200);
    svg('medal-footprint', 'medal-footprint', 48);
    svg('medal-footprint-l', 'medal-footprint', 200);
    svg('snail', 'snail', 100, 76);
    svg('star', 'star', 40);
    svg('star-empty', 'star-empty', 40);
    svg('star-l', 'star', 170);
    svg('star-empty-l', 'star-empty', 170);

    svg('icon-home', 'icon-home', 48);
    svg('icon-arrow-left', 'icon-arrow-left', 56);
    svg('icon-arrow-right', 'icon-arrow-right', 56);
    svg('icon-arrow-up-white', 'icon-arrow-up-white', 84);
    svg('icon-next-white', 'icon-next-white', 88);
    svg('icon-play-white', 'icon-play-white', 96);
    svg('icon-map', 'icon-map', 52);
    svg('icon-replay', 'icon-replay', 52);
    svg('icon-replay-white', 'icon-replay-white', 88);
    svg('icon-check-white', 'icon-check-white', 64);
    svg('icon-lock', 'icon-lock', 48);
    svg('icon-lock-open', 'icon-lock-open', 48);
    svg('icon-speaker', 'icon-speaker', 50);
    svg('icon-speaker-off', 'icon-speaker-off', 50);
    svg('icon-flag', 'icon-flag', 56);
    svg('icon-fox-face', 'icon-fox-face', 96);
    svg('icon-no-hat', 'icon-no-hat', 72);
    svg('icon-glasses', 'icon-glasses', 60);
    svg('icon-colors', 'icon-colors', 60);
    svg('icon-rainbow', 'icon-rainbow', 160);
    svg('icon-river', 'icon-river', 160);
    svg('icon-dino', 'icon-dino', 160);
    svg('icon-campfire', 'icon-campfire', 80);
    svg('icon-album', 'icon-album', 96);
    svg('icon-den', 'icon-den', 96);

    // De los mundos, solo lo que se ve fuera de ellos (la medalla y el icono de su botón).
    for (const a of WORLD_SVGS) if (a.common) svg(a.key ?? a.file, a.file, a.width, a.height);
  }

  create(): void {
    audio.init(this.game);
    paintSky(this, 'sky', [
      [0, '#8FD3FF'],
      [0.7, '#E6F6FF'],
      [1, '#E6F6FF'],
    ]);
    paintSky(this, 'sky-map', [
      [0, '#BDE9FF'],
      [0.55, '#CFF0C2'],
      [1, '#A9E3A0'],
    ]);
    this.makeShowcase();
    this.makeDust();
    this.makeSparkle();
    this.makeSpikes();

    // Espera a Baloo 2 para que los dígitos no se dibujen con la fuente de reserva.
    const fontReady = document.fonts?.load('800 48px "Baloo 2"') ?? Promise.resolve();
    const timeout = new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));
    void Promise.race([fontReady, timeout])
      .catch(() => undefined)
      .then(() => this.scene.start('Title'));
  }

  /** Mota de polvo de la carrera: círculo crema (se tiñe y escala al usarlo). */
  private makeDust(): void {
    const g = this.make.graphics({}, false);
    g.fillStyle(RUN_COLORS.dust).fillCircle(16, 16, 16);
    g.generateTexture('dust', 32, 32);
    g.destroy();
  }

  /** Destello del modo invencible: estrella blanca de cuatro puntas redondeadas (se tiñe al usarlo). */
  private makeSparkle(): void {
    const g = this.make.graphics({}, false);
    const c = 16;
    const pts: Phaser.Math.Vector2[] = [];
    for (let k = 0; k < 8; k++) {
      const r = k % 2 === 0 ? 15 : 4.5;
      const a = -Math.PI / 2 + (k * Math.PI) / 4;
      pts.push(new Phaser.Math.Vector2(c + Math.cos(a) * r, c + Math.sin(a) * r));
    }
    g.fillStyle(0xffffff).fillPoints(pts, true);
    g.fillCircle(c, c, 5);
    g.generateTexture('sparkle', 32, 32);
    g.destroy();
  }

  /**
   * Pinchos: una baldosa (84 px) con 3 conos de acero de punta afilada, cada uno con tres caras (luz,
   * media y sombra) y un reflejo blanco, sin contorno. Se repite a lo ancho de cada foso, con la base
   * sobre la placa del fondo. Y su destello: una estrella blanca de cuatro puntas finas.
   */
  private makeSpikes(): void {
    const g = this.make.graphics({}, false);
    const v = (x: number, y: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(x, y);
    const w = TILE / CONES_PER_TILE;
    const h = SPIKE_CONE_H;
    const half = w / 2 - 1;
    for (let k = 0; k < CONES_PER_TILE; k++) {
      const cx = w * k + w / 2;
      const tip = v(cx, 0);
      // Caras de izquierda a derecha: luz, media y sombra, todas hasta la punta.
      g.fillStyle(STEEL.light).fillPoints([tip, v(cx - half, h), v(cx - half * 0.3, h)], true);
      g.fillStyle(STEEL.mid).fillPoints([tip, v(cx - half * 0.3, h), v(cx + half * 0.35, h)], true);
      g.fillStyle(STEEL.dark).fillPoints([tip, v(cx + half * 0.35, h), v(cx + half, h)], true);
      // Reflejo: una línea fina en la cara de luz, que no llega a la punta ni a la base.
      g.fillStyle(0xffffff, 0.7).fillPoints([v(cx - 1.5, 7), v(cx - 0.5, 8), v(cx - half * 0.55, h - 5), v(cx - half * 0.7, h - 5)], true);
    }
    g.generateTexture('spikes', TILE, h);
    g.clear();

    const c = 14;
    const pts: Phaser.Math.Vector2[] = [];
    for (let k = 0; k < 8; k++) {
      const r = k % 2 === 0 ? 13 : 2.5;
      const a = -Math.PI / 2 + (k * Math.PI) / 4;
      pts.push(v(c + Math.cos(a) * r, c + Math.sin(a) * r));
    }
    g.fillStyle(0xffffff).fillPoints(pts, true);
    g.fillCircle(c, c, 3);
    g.generateTexture('spike-glint', 2 * c, 2 * c);
    g.destroy();
  }

  /** Escaparate redondeado de «mi personaje»: cielo y suelo recortados con esquinas redondas. */
  private makeShowcase(): void {
    const w = 400;
    const h = 664;
    const tex = this.textures.createCanvas('showcase', w, h);
    if (!tex) return;
    const ctx = tex.context;
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 44);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#8FD3FF');
    sky.addColorStop(0.8, '#E6F6FF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const groundTop = 530;
    ctx.fillStyle = '#C98A58';
    ctx.fillRect(0, groundTop, w, h - groundTop);
    ctx.fillStyle = '#3FA652';
    ctx.fillRect(0, groundTop, w, 36);
    ctx.fillStyle = '#5CC46B';
    ctx.fillRect(0, groundTop, w, 30);
    tex.refresh();
  }
}
