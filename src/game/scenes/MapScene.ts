import Phaser from 'phaser';
import { audio } from '../audio/audio-engine';
import { COLORS, GAME_H, MAX_W } from '../config';
import { TOUCH_DROPS } from '../levels/touch-drops';
import { skyColorAt, type SkyStop } from '../map/map-sky';
import type { GoalStage, MapGoal } from '../map/goal';
import { GOALS } from '../map/goals';
import { paintedBands, rainbowMemory } from '../map/rainbow-arc';
import { activeAge, activeProfileId, saveActive } from '../profile/active';
import { Finale } from '../story/finale';
import { FINALES } from '../story/finales';
import { markSeen, shouldPlayFinale } from '../story/story';
import { canBuySomething, castleStatus, currentLevel, levelStatus, session, type CastleStatus } from '../state';
import { dropOtherFurs, furTexture } from '../ui/fox-colors';
import { drawFox, drawLalo, ticklish } from '../ui/characters';
import { FallingBits } from '../ui/falling-bits';
import { digits, fitImage, RoundButton } from '../ui/round-button';
import { Touchables } from '../ui/touchables';
import { enter, goTo, onResize } from '../ui/transition';
import { cookieCounter, fixToCamera } from '../ui/widgets';
import { WorldSelector, type SelectorEntry } from '../ui/world-selector';
import { castleTexture, medalTexture } from '../castle/castle';
import { DRAFTS_OPEN } from '../worlds/drafts';
import { loadWorld, mapSkyKey } from '../worlds/load-world';
import { hasNextWorld, opensAfter, worldAccess, type WorldAccess } from '../worlds/access';
import { showWorld, shownWorld, UPCOMING, WORLDS, worldDef } from '../worlds/registry';
import type { WorldDef, WorldId } from '../worlds/types';

/** Artboard de diseño de una pantalla del mapa; los nodos y adornos de cada mundo van en él. */
const DESIGN_W = 1180;
const DESIGN_H = 820;
/** Lo que hay que mover el dedo para que un toque pase a ser un arrastre del mapa, en px. */
const DRAG_THRESHOLD = 12;
/** Las flechas desplazan el mapa esta fracción del ancho visible. */
const ARROW_STEP = 0.7;
const ARROW_MS = 450;
const HUD_DEPTH = 100;

/** Tamaño de la textura del paisaje a lo ancho: se estira al camino entero. */
const SKY_TEX_W = 256;
const SKY_TEX_H = 72;
/** Animación de la pieza nueva: viaje de la cámara, pausas y salto del zorro (ms). */
const PAN_MS = 650;
const PIECE_GAP_MS = 220;
const HOLD_MS = 350;
const HOP_MS = 520;

/** Marca del perfil: ya ha visto que el selector se desliza. */
const SELECTOR_SEEN = 'selector';

interface MapData {
  /** Mundo que se muestra; sin dato, el último abierto en esta sesión. */
  world?: WorldId;
}

/**
 * Mapa de un mundo (lo describe su `WorldDef.map`): sus niveles en un camino más ancho que la
 * pantalla, el zorro sobre el actual. Se desplaza arrastrando o con las flechas; el contador, Lalo, mi personaje y el selector de
 * mundos quedan fijos.
 */
export class MapScene extends Phaser.Scene {
  /** Botones que se mueven con el mapa: un arrastre cancela su toque. */
  private nodeButtons: RoundButton[] = [];
  private arrows?: { left: RoundButton; right: RoundButton };
  private maxScroll = 0;
  private drag?: { startX: number; startScroll: number; dragging: boolean };
  private def!: WorldDef;
  /** Piezas de la meta que se están animando; mientras haya, un toque acaba la animación. */
  private animating: number[] = [];
  /** El final del mundo está en marcha (tras las piezas nuevas, si las hay). */
  private inFinale = false;
  /** Mundos que se abren al acabar el final: su botón lleva candado hasta entonces. */
  private unlocking: WorldId[] = [];
  private selector?: WorldSelector;
  /** Adornos y nubes que responden al tocarlos. */
  private touchables?: Touchables;
  /** Cambia cada vez que se construye el mapa: los pasos pendientes de una animación anterior se descartan. */
  private buildId = 0;

  constructor() {
    super('Map');
  }

  init(data: MapData): void {
    const asked = data?.world ? worldDef(data.world) : shownWorld();
    // Un mundo que el perfil no puede abrir (p. ej. tras cambiar de perfil) deja paso al primero.
    this.def = this.access(asked) === 'open' ? asked : WORLDS[0]!;
    showWorld(this.def.id);
  }

  preload(): void {
    loadWorld(this, this.def);
  }

  create(): void {
    enter(this);
    // Los pelajes probados en la tienda ya no hacen falta.
    dropOtherFurs(this, session.outfit.color);
    audio.playMusic('map');
    this.drag = undefined;
    // Piezas ganadas desde la última vez que se vio este mapa con este perfil: aparecen delante del niño.
    const painted = this.def.map.goal ? paintedBands(session, this.def) : [];
    this.animating = rainbowMemory.take(`${activeProfileId() ?? '-'}/${this.def.id}`, painted);
    // Final del mundo: una vez por perfil, marcado ya al empezar para que salir o recargar no lo repita.
    this.inFinale = shouldPlayFinale(session, this.def);
    this.unlocking = [];
    if (this.inFinale) {
      markSeen(session, 'final', this.def.id);
      saveActive();
      // Con todo abierto no hay candados que saltar.
      if (!session.openAll) this.unlocking = WORLDS.filter((w) => opensAfter(w, this.def.id, activeAge(), DRAFTS_OPEN)).map((w) => w.id);
    }
    this.build(this.scale.width);
    onResize(this, () => this.rebuild());

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer) => {
      if (this.busy) {
        // Un toque durante la animación la acaba: todo en su sitio, sin abrir nada.
        this.rebuild();
        return;
      }
      // Lo que empieza en el selector no mueve el mapa.
      if (this.selector?.press(p)) return;
      this.drag = {
        startX: p.x,
        startScroll: this.cameras.main.scrollX,
        dragging: false,
      };
    });
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (p: Phaser.Input.Pointer) => {
      this.selector?.move(p);
      const drag = this.drag;
      if (!drag || !p.isDown) return;
      const dx = p.x - drag.startX;
      if (!drag.dragging && Math.abs(dx) > DRAG_THRESHOLD) {
        drag.dragging = true;
        // Al empezar a arrastrar, ningún nivel se abre al soltar.
        for (const b of this.nodeButtons) b.setPressed(false);
        this.tweens.killTweensOf(this.cameras.main);
      }
      if (drag.dragging) this.scrollTo(drag.startScroll - dx);
    });
    const end = (p: Phaser.Input.Pointer, over?: Phaser.GameObjects.GameObject[]): void => {
      this.selector?.release(p);
      // Un toque suelto en el paisaje (no un arrastre ni un botón).
      if (this.drag && !this.drag.dragging && Array.isArray(over) && over.length === 0) this.touchables?.touch(p.x, p.y);
      this.drag = undefined;
    };
    this.input.on(Phaser.Input.Events.POINTER_UP, end);
    this.input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, end);
  }

  override update(): void {
    if (!this.arrows) return;
    const x = this.cameras.main.scrollX;
    this.arrows.left.setVisible(x > 2);
    this.arrows.right.setVisible(x < this.maxScroll - 2);
  }

  /** Vuelve a montar el mapa en su estado final, sin animación. */
  private rebuild(): void {
    this.animating = [];
    this.inFinale = false;
    this.unlocking = [];
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.children.removeAll(true);
    this.build(this.scale.width);
  }

  private access(def: WorldDef): WorldAccess {
    return worldAccess(def, session, activeAge(), DRAFTS_OPEN);
  }

  private scrollTo(x: number): void {
    this.cameras.main.scrollX = Phaser.Math.Clamp(x, 0, this.maxScroll);
  }

  private build(width: number): void {
    const sx = width / DESIGN_W;
    const sy = GAME_H / DESIGN_H;
    const at = ([x, y]: readonly [number, number]): Phaser.Math.Vector2 => new Phaser.Math.Vector2(x * sx, y * sy);
    const map = this.def.map;
    const worldW = width * map.screens;
    this.maxScroll = worldW - width;
    this.nodeButtons = [];
    this.buildId++;
    this.cameras.main.setBounds(0, 0, worldW, GAME_H);

    if (map.skyline) this.add.image(0, 0, this.skylineTexture(map.skyline, map.screens)).setOrigin(0, 0).setDisplaySize(worldW, GAME_H);
    else this.add.image(0, 0, map.sky).setOrigin(0, 0).setDisplaySize(MAX_W, GAME_H).setScrollFactor(0);
    const scenery: Phaser.GameObjects.Image[] = [];
    for (const d of map.decor) {
      const p = at(d.at);
      const img = this.add.image(p.x, p.y, d.key).setOrigin(0.5, 1);
      scenery.push(img);
      if (d.size > 0) img.setScale(d.size / Math.max(img.width, img.height));
      if (d.prologue) {
        // La madriguera: tocarla abre el nivel 1 con el prólogo (arrastrar desde ella no abre nada).
        const zone = this.add.zone(img.x, img.y - img.displayHeight / 2, Math.max(120, img.displayWidth), Math.max(120, img.displayHeight));
        zone.setInteractive({ useHandCursor: true });
        zone.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
          if (this.drag?.dragging || this.busy) return;
          audio.sfx('tap');
          goTo(this, 'Level', { world: this.def.id, level: 1, prologue: true });
        });
      }
    }
    for (const c of map.clouds) scenery.push(this.add.image(width * c.x, c.y, 'cloud').setScale(c.scale));
    const fresh = this.animating;
    const goal =
      map.goal &&
      GOALS[map.goal.kind](this, {
        x: map.goal.center[0] * sx,
        y: map.goal.center[1] * sy,
        size: map.goal.size * sy,
        count: this.def.levelCount,
        painted: paintedBands(session, this.def).filter((l) => !fresh.includes(l)),
      });
    if (map.river) {
      const { from, to, offset } = map.river;
      const stops = map.nodes.slice(0, this.def.levelCount + (this.def.castle ? 1 : 0)).map(([x, y]) => [x, y + offset] as const);
      this.drawRiver([from, ...stops, to].map(at));
    }

    const nodes = map.nodes.slice(0, this.def.levelCount);
    // El castillo, si el mundo tiene, es la parada siguiente al último nivel.
    const castleNode = this.def.castle ? map.nodes[this.def.levelCount] : undefined;
    this.drawPath([...nodes, ...(castleNode ? [castleNode] : [])].map(at));

    const level = currentLevel(session, this.def);
    const current = level ?? this.def.levelCount;
    nodes.forEach((node, i) => this.buildNode(i + 1, at(node)));
    const castle = castleNode ? castleStatus(session, this.def) : 'locked';
    if (castleNode) this.buildCastle(at(castleNode), castle);

    // Con todos los niveles hechos, el zorro espera en el castillo.
    const onCastle = castleNode !== undefined && level === null && castle !== 'locked';
    const foxAt = at(onCastle ? castleNode : nodes[current - 1]!);
    const nodeR = onCastle ? 60 : levelStatus(session, this.def, current) === 'current' ? 56 : 48;
    const foxEnd = new Phaser.Math.Vector2(foxAt.x, foxAt.y - nodeR + 6);
    // Con piezas nuevas, el zorro empieza en el último nivel terminado y salta al actual al acabar.
    const lastFresh = fresh[fresh.length - 1];
    const fromNode = lastFresh !== undefined && goal ? nodes[lastFresh - 1] : undefined;
    const foxStart = fromNode ? at(fromNode).add(new Phaser.Math.Vector2(0, -48 + 6)) : foxEnd;
    const fox = drawFox(this, foxStart.x, foxStart.y, 'idle', session.outfit, 104, this.def.suit?.helmet);
    ticklish(this, fox, 104, () => !this.busy && !this.drag?.dragging);
    this.touchables = new Touchables(this, scenery, new FallingBits(this, 5), TOUCH_DROPS['green-leaves']);
    const bob = (): void => {
      this.tweens.add({ targets: fox, y: foxEnd.y - 8, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    };
    // Se abre con el nivel actual centrado (o lo más centrado posible).
    this.scrollTo(foxStart.x - width / 2);
    const afterFox = (): void => (this.inFinale ? this.playFinale(fox, foxEnd, width, bob) : this.ready(bob));
    if (this.busy) for (const b of this.nodeButtons) b.disableInteractive();
    if (goal && fresh.length > 0) {
      this.revealFresh(goal, fresh, () => this.hopFox(fox, foxEnd, width, afterFox));
    } else if (this.inFinale) {
      // Sin la animación de la pieza, se espera a que entre la escena.
      const id = this.buildId;
      this.time.delayedCall(500, () => id === this.buildId && this.playFinale(fox, foxEnd, width, bob));
    } else {
      bob();
    }

    // Barra superior: galletas, Lalo y acceso a mi personaje (fijos a la cámara).
    const hud: Phaser.GameObjects.GameObject[] = [];
    const counter = cookieCounter(this, 0, 76, session.cookies);
    counter.container.x = 32 + counter.width / 2;
    hud.push(counter.container, drawLalo(this, 32, 140, { goggles: this.def.suit?.goggles }));
    const wardrobe = new RoundButton(this, width - 32 - 48, 76, {
      width: 96,
      color: COLORS.white,
      shadowColor: COLORS.shadow,
      icon: furTexture(this, 'icon-fox-face', session.outfit.color),
      iconSize: 64,
      onTap: () => goTo(this, 'Wardrobe'),
    });
    if (canBuySomething(session)) {
      // Hay galletas para un gorro nuevo: una galleta en la esquina y un saltito de vez en cuando.
      wardrobe.add(fitImage(this.add.image(-38, 38, 'cookie'), 44));
      this.tweens.add({ targets: wardrobe, y: 76 - 16, duration: 170, yoyo: true, repeat: -1, delay: 900, repeatDelay: 2400, ease: 'Quad.easeOut' });
    }
    hud.push(wardrobe);
    // A su izquierda, la madriguera y el álbum.
    const place = (i: number, icon: string, scene: string): RoundButton =>
      new RoundButton(this, width - 32 - 48 - 112 * i, 76, { width: 96, color: COLORS.white, shadowColor: COLORS.shadow, icon, iconSize: 64, onTap: () => goTo(this, scene) });
    hud.push(place(1, 'icon-den', 'Den'), place(2, 'icon-album', 'Album'));
    this.selector = this.buildSelector(width);
    hud.push(this.selector.panel, this.selector.strip);
    hud.push(...this.buildArrows(width));
    for (const obj of hud) fixToCamera((obj as Phaser.GameObjects.Container).setDepth(HUD_DEPTH));
  }

  /**
   * Paisaje a lo ancho (`WorldMap.skyline`): una textura pequeña por mundo, pintada punto a punto, que se
   * estira a todo el camino.
   */
  private skylineTexture(skyline: readonly SkyStop[], screens: number): string {
    const key = mapSkyKey(this.def);
    if (this.textures.exists(key)) return key;
    const tex = this.textures.createCanvas(key, SKY_TEX_W, SKY_TEX_H);
    if (!tex) return this.def.map.sky;
    const ctx = tex.context;
    const img = ctx.createImageData(SKY_TEX_W, SKY_TEX_H);
    const artW = DESIGN_W * screens;
    for (let j = 0; j < SKY_TEX_H; j++) {
      for (let i = 0; i < SKY_TEX_W; i++) {
        const [r, g, b] = skyColorAt(skyline, ((i + 0.5) / SKY_TEX_W) * artW, (j + 0.5) / SKY_TEX_H);
        const k = (j * SKY_TEX_W + i) * 4;
        img.data[k] = r;
        img.data[k + 1] = g;
        img.data[k + 2] = b;
        img.data[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
    return key;
  }

  /**
   * Enseña al niño las piezas nuevas de la meta: la cámara va a cada una, que aparece con su animación, y al
   * final llama a `done`.
   */
  private revealFresh(goal: MapGoal, fresh: readonly number[], done: () => void): void {
    const id = this.buildId;
    const stage: GoalStage = {
      later: (ms, fn) => void this.time.delayedCall(ms, () => id === this.buildId && fn()),
      sparkle: (x, y, tint) => this.sparkle(x, y, tint),
    };
    let shown: number | undefined;
    const next = (i: number): void => {
      const level = fresh[i];
      if (level === undefined) return stage.later(HOLD_MS, done);
      const to = Phaser.Math.Clamp(goal.point(level).x - this.scale.width / 2, 0, this.maxScroll);
      const pan = to === shown ? 0 : PAN_MS + 150;
      if (pan > 0) this.tweens.add({ targets: this.cameras.main, scrollX: to, duration: PAN_MS, ease: 'Sine.easeInOut' });
      shown = to;
      stage.later(pan, () => stage.later(goal.reveal(level, stage) + PIECE_GAP_MS, () => next(i + 1)));
    };
    next(0);
  }

  /** Destello que crece, gira y se desvanece. */
  private sparkle(x: number, y: number, tint: number): void {
    for (let i = 0; i < 2; i++) {
      const s = this.add.image(x, y, 'sparkle').setTint(i === 0 ? tint : COLORS.white).setScale(0.6);
      const a = Math.random() * Math.PI * 2;
      this.tweens.add({
        targets: s,
        x: x + Math.cos(a) * 34,
        y: y + Math.sin(a) * 34,
        scale: 1.6,
        angle: 90,
        alpha: 0,
        duration: 520,
        ease: 'Quad.easeOut',
        onComplete: () => s.destroy(),
      });
    }
  }

  /** Hay una animación en marcha (piezas o final): un toque la acaba y los niveles no se abren. */
  private get busy(): boolean {
    return this.animating.length > 0 || this.inFinale;
  }

  /** Acabadas las animaciones: los niveles vuelven a abrirse y el zorro respira. */
  private ready(bob: () => void): void {
    this.animating = [];
    this.inFinale = false;
    for (const b of this.nodeButtons) b.setInteractive({ useHandCursor: true });
    bob();
  }

  /**
   * Final del mundo (`story/finale.ts`): Rufo salta de alegría sobre el último nivel, la viñeta del final
   * y, al acabar, el candado de los mundos que se abren salta.
   */
  private playFinale(fox: Phaser.GameObjects.Container, at: Phaser.Math.Vector2, width: number, bob: () => void): void {
    const id = this.buildId;
    this.tweens.killTweensOf(fox);
    fox.setPosition(at.x, at.y);
    this.scrollTo(at.x - width / 2);
    audio.sfx('goal');
    this.tweens.add({ targets: fox, y: at.y - 46, duration: 260, yoyo: true, repeat: 2, repeatDelay: 80, ease: 'Quad.easeOut' });
    this.time.delayedCall(1300, () => {
      if (id !== this.buildId) return;
      const { finale } = this.def;
      if (!finale) return this.ready(bob);
      new Finale(this, width, FINALES[finale], hasNextWorld(this.def.id, DRAFTS_OPEN)).play(() => {
        if (id !== this.buildId) return;
        const opening = this.unlocking;
        this.unlocking = [];
        // Al acabar se vuelve a montar el mapa, con esos mundos ya abiertos al tocarlos.
        if (this.selector?.unlock(opening, () => id === this.buildId && this.rebuild())) audio.sfx('prize');
        else this.ready(bob);
      });
    });
  }

  /** Tras enseñar las piezas: la cámara vuelve al zorro, que salta al nivel actual; luego, todo listo para jugar. */
  private hopFox(fox: Phaser.GameObjects.Container, to: Phaser.Math.Vector2, width: number, done: () => void): void {
    const id = this.buildId;
    const cam = this.cameras.main;
    const from = new Phaser.Math.Vector2(fox.x, fox.y);
    const finish = (): void => {
      if (id !== this.buildId) return;
      this.animating = [];
      done();
    };
    this.tweens.add({
      targets: cam,
      scrollX: Phaser.Math.Clamp((from.x + to.x) / 2 - width / 2, 0, this.maxScroll),
      duration: PAN_MS,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        if (id !== this.buildId) return;
        if (from.distance(to) < 1) return finish();
        audio.sfx('jump');
        const hop = { t: 0 };
        const height = 90 + Math.abs(to.x - from.x) * 0.15;
        this.tweens.add({
          targets: hop,
          t: 1,
          duration: HOP_MS,
          ease: 'Sine.easeInOut',
          onUpdate: () => {
            fox.x = from.x + (to.x - from.x) * hop.t;
            fox.y = from.y + (to.y - from.y) * hop.t - Math.sin(hop.t * Math.PI) * height;
          },
          onComplete: finish,
        });
      },
    });
  }

  /** Flechas grandes a los lados: solo se ven si queda camino por ese lado. */
  private buildArrows(width: number): RoundButton[] {
    const y = GAME_H * 0.5;
    const arrow = (x: number, icon: string, dir: -1 | 1): RoundButton =>
      new RoundButton(this, x, y, {
        width: 88,
        color: COLORS.white,
        shadowColor: COLORS.shadow,
        icon,
        iconSize: 52,
        onTap: () => {
          const cam = this.cameras.main;
          const to = Phaser.Math.Clamp(cam.scrollX + dir * width * ARROW_STEP, 0, this.maxScroll);
          this.tweens.killTweensOf(cam);
          this.tweens.add({
            targets: cam,
            scrollX: to,
            duration: ARROW_MS,
            ease: 'Sine.easeInOut',
          });
        },
      });
    const left = arrow(24 + 44, 'icon-arrow-left', -1);
    const right = arrow(width - 24 - 44, 'icon-arrow-right', 1);
    this.arrows = { left, right };
    this.update();
    return [left, right];
  }

  /** Río ancho y azul bajo el camino, con un reflejo claro en el centro. */
  private drawRiver(points: Phaser.Math.Vector2[]): void {
    const spline = new Phaser.Curves.Spline(points).getPoints(200);
    const g = this.add.graphics();
    g.lineStyle(64, 0x8fd3ff).strokePoints(spline);
    g.lineStyle(18, 0xc9ecff).strokePoints(spline);
  }

  private drawPath(points: Phaser.Math.Vector2[]): void {
    if (points.length < 2) return;
    const spline = new Phaser.Curves.Spline(points);
    const g = this.add.graphics();
    g.lineStyle(30, COLORS.path);
    g.strokePoints(spline.getPoints(160));
    g.fillStyle(COLORS.path);
    for (const p of [points[0]!, points[points.length - 1]!]) g.fillCircle(p.x, p.y, 15);
    g.fillStyle(COLORS.pathDots);
    const dots = Math.floor(spline.getLength() / 22);
    for (const p of spline.getSpacedPoints(dots)) g.fillCircle(p.x, p.y, 3);
  }

  private buildNode(level: number, p: Phaser.Math.Vector2): void {
    const status = levelStatus(session, this.def, level);
    const last = level === this.def.levelCount;
    if (last) this.add.image(p.x + 46, p.y - 52, 'icon-flag').setOrigin(0.2, 0.9).setDisplaySize(64, 64);

    if (status === 'locked') {
      const btn: RoundButton = new RoundButton(this, p.x, p.y, {
        width: 96,
        color: COLORS.locked,
        shadowColor: COLORS.lockedDark,
        icon: 'icon-lock',
        iconSize: 44,
        onTap: () => btn.shake(),
      });
      this.nodeButtons.push(btn);
      return;
    }

    const play = (): void => goTo(this, 'Level', { world: this.def.id, level });
    if (status === 'current') {
      const halo = this.add.circle(p.x, p.y + 4, 66, COLORS.white, 0.55);
      this.tweens.add({
        targets: halo,
        scale: 1.08,
        duration: 800,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
      this.nodeButtons.push(
        new RoundButton(this, p.x, p.y, {
          width: 112,
          color: COLORS.coral,
          shadowColor: COLORS.coralDark,
          shadowDepth: 9,
          label: String(level),
          labelSize: 64,
          labelColor: '#FFFFFF',
          onTap: play,
        }),
      );
      return;
    }

    if (status === 'pending') {
      // Jugado sin superar la prueba: amarillo, con un globo de Lalo con «?» y sin estrellas.
      this.nodeButtons.push(
        new RoundButton(this, p.x, p.y, {
          width: 96,
          color: COLORS.yellow,
          shadowColor: COLORS.yellowDark,
          label: String(level),
          labelSize: 54,
          onTap: play,
        }),
      );
      const bx = p.x + 50;
      const by = p.y - 50;
      const bubble = this.add.graphics();
      bubble.fillStyle(COLORS.shadow).fillCircle(bx, by + 4, 30);
      bubble.fillStyle(COLORS.white).fillCircle(bx, by, 30).fillTriangle(bx - 22, by + 12, bx - 8, by + 26, bx - 34, by + 32);
      this.add.image(bx - 6, by, 'lalo').setDisplaySize(30, 34);
      digits(this, bx + 14, by + 2, '?', 30, '#FF6B5E');
      return;
    }

    if (status === 'open') {
      // Abierto sin que le toque: blanco, sin halo ni estrellas.
      this.nodeButtons.push(
        new RoundButton(this, p.x, p.y, { width: 96, color: COLORS.white, shadowColor: COLORS.shadow, label: String(level), labelSize: 54, onTap: play }),
      );
      return;
    }

    this.nodeButtons.push(
      new RoundButton(this, p.x, p.y, {
        width: 96,
        color: COLORS.grass,
        shadowColor: COLORS.grassDark,
        label: String(level),
        labelSize: 54,
        labelColor: '#FFFFFF',
        onTap: play,
      }),
    );
    const stars = session.worlds.get(this.def.id)?.stars.get(level) ?? 0;
    for (let i = 0; i < 3; i++) {
      this.add.image(p.x + (i - 1) * 34, p.y + 48 + 26, i < stars ? 'star' : 'star-empty').setDisplaySize(34, 34);
    }
  }

  /**
   * Castillo tras el último nivel: cerrado (con candado) hasta jugar ese nivel; abierto, con un halo; y,
   * ganada la medalla, verde y con ella al lado. Se vuelve a jugar desde aquí como un nivel, sin estrellas.
   */
  private buildCastle(p: Phaser.Math.Vector2, status: CastleStatus): void {
    const locked = status === 'locked';
    if (status === 'open') {
      const halo = this.add.circle(p.x, p.y + 4, 74, COLORS.white, 0.55);
      this.tweens.add({ targets: halo, scale: 1.08, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    const btn: RoundButton = new RoundButton(this, p.x, p.y, {
      width: 124,
      color: locked ? COLORS.locked : status === 'done' ? COLORS.grass : COLORS.white,
      shadowColor: locked ? COLORS.lockedDark : status === 'done' ? COLORS.grassDark : COLORS.shadow,
      shadowDepth: 8,
      icon: castleTexture(this.def.castle),
      iconSize: 100,
      onTap: () => (locked ? btn.shake() : goTo(this, 'Level', { world: this.def.id, castle: true })),
    });
    this.nodeButtons.push(btn);
    if (locked) {
      btn.face.setAlpha(0.75);
      btn.add([this.add.circle(40, -40, 24, COLORS.white), this.add.image(40, -41, 'icon-lock').setDisplaySize(30, 30)]);
    }
    if (status === 'done') {
      const medal = this.add.image(p.x + 64, p.y + 40, medalTexture(this.def.castle)).setDisplaySize(64, 64);
      this.tweens.add({ targets: medal, angle: { from: -8, to: 8 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  /** Los mundos del registro, en su orden, y el primero de los que aún no existen. */
  private buildSelector(width: number): WorldSelector {
    const worlds: SelectorEntry[] = [
      ...WORLDS.map((w) => ({
        ...w.selector,
        id: w.id,
        active: w.id === this.def.id,
        // Los mundos que abre el final en marcha se ven con candado hasta que acaba.
        access: this.unlocking.includes(w.id) ? ('locked' as const) : this.access(w),
        medal: session.worlds.get(w.id)?.medal ? medalTexture(w.castle) : undefined,
      })),
      ...UPCOMING.map((b) => ({ ...b, access: 'soon' as const })),
    ];
    const firstSoon = worlds.findIndex((w) => w.access === 'soon');
    const shown = worlds.filter((w, i) => w.access !== 'soon' || i === firstSoon);
    const selector = new WorldSelector(this, width, shown, (world) => goTo(this, 'Map', { world }));
    if (selector.scrollable && !this.busy && !session.seen.has(SELECTOR_SEEN)) {
      session.seen.add(SELECTOR_SEEN);
      saveActive();
      selector.hint();
    }
    return selector;
  }
}
