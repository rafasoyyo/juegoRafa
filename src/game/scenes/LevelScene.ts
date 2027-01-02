import Phaser from 'phaser';
import { ageBand } from '../../learning/quiz/age';
import { createRng } from '../../learning/quiz/rng';
import { audio } from '../audio/audio-engine';
import type { ChallengeView } from '../challenges/challenge-view';
import { CHALLENGE_MECHANICS } from '../challenges/registry';
import { LaloFlyer } from '../challenges/lalo-flyer';
import { COLORS, GAME_H } from '../config';
import { castleCourse, castleTexture } from '../castle/castle';
import { courseFor, emptyEnemyCounts, layoutEnemies, type EnemyKind } from '../enemies/enemy-layout';
import { overlaps } from '../enemies/enemy-motion';
import { createEnemyView, type EnemyView } from '../enemies/enemy-views';
import type { FeatureHost, FeatureView } from '../features/feature-view';
import { addFriend, friendFile, friendKey, FRIEND_TEXTURE, hasFriend, type FriendId } from '../friends/friends';
import { HideoutView } from '../friends/hideout-view';
import { hideouts } from '../friends/hideouts';
import { jumpAt } from '../features/registry';
import { FEATURE_VIEWS } from '../features/views';
import { BLOCK_SIZE, COYOTE_MS, GRAVITY, GROUND_TOP, JUMP_SPEED, KNOCK_VY, MAX_VELOCITY, PLATFORM_BODY, SCALE, VARIABLE_JUMP_CUT, VARIABLE_JUMP_MIN } from '../level-course';
import { AMBIENTS, type Ambient } from '../levels/ambients';
import { challengeZone } from '../levels/challenge-shapes';
import { NORMAL_JUMP, type JumpProfile } from '../levels/jump';
import { toWorld } from '../levels/parse';
import {
  CONES_PER_TILE,
  exitSide,
  groundSpans,
  lipNudge,
  nudgeOffSpikes,
  PIT_DEPTH,
  PIT_TIP,
  pitUnder,
  reboundLocked,
  reboundVelocity,
  SPIKE_CONE_H,
  SPIKE_PLATE_H,
  LAVA,
  STEEL,
} from '../levels/spikes';
import { RUN_SPEED, TILE, type ChallengeKind, type WorldLevel, type WorldSpike } from '../levels/types';
import { blocksBoost, boostedJump, FRUIT_SIZE, FRUIT_VX, FRUIT_VY, loseCookie, pickFruitBlock, powerPhase, type PowerPhase } from '../power/power';
import { POWER_ART, powerKey, PowerView } from '../power/power-views';
import { Paving } from '../power/paving';
import { Echo } from '../power/echo';
import { Orbits } from '../power/orbits';
import { Portraits } from '../power/portraits';
import { TileSteps } from '../power/tile-steps';
import { fasterJump, feetAbove, foldZones, landsOn, MAGNET_MS, pickPowerBlock, PowerClock, powerRule, WORLD_POWER_WARN_MS, type PowerRule } from '../power/world-power';
import { foxBodyFit } from '../fox-body';
import { stepCount } from '../physics-steps';
import { activeAge, saveActive } from '../profile/active';
import { session } from '../state';
import { Prologue } from '../story/prologue';
import { markSeen, shouldPlayPrologue } from '../story/story';
import { challengeGrade } from '../worlds/difficulty';
import { loadWorld } from '../worlds/load-world';
import { clampLevel, levelData, showWorld, worldDef } from '../worlds/registry';
import type { WorldDef, WorldId } from '../worlds/types';
import type { QuizData } from './QuizScene';
import { furColors, type FurColors } from '../outfit';
import { newCapeSway, stepCape } from '../ui/cape-sway';
import { furTexture } from '../ui/fox-colors';
import { drawLalo, FOX_UNITS, foxTexture, FoxWear, type FoxPose } from '../ui/characters';
import { FallingBits } from '../ui/falling-bits';
import { RoundButton } from '../ui/round-button';
import { loadSceneSvgs } from '../ui/scene-assets';
import { Touchables } from '../ui/touchables';
import { TouchControls } from '../ui/touch-controls';
import {
  FOOT_RX,
  FOOT_RY,
  footPath,
  GHOSTS,
  HIPS,
  initialRun,
  LEG_WIDTH,
  legFeet,
  RUN_COLORS,
  stepRun,
  wheelMix,
  type FootPoint,
  type RunState,
} from '../ui/run-cycle';
import { enter, goTo, onResize } from '../ui/transition';
import { bakeGraphics } from '../ui/bake';
import { addScenery, bump, cookieCounter, drawIceShards, drawPlatform, drawStep, fixToCamera, type CookieCounter } from '../ui/widgets';

const BUFFER_MS = 120; // salto aunque se toque un poco antes de aterrizar

const FOX_SIZE = 120;
const CELEBRATE_MS = 1200;
const HUD_DEPTH = 100;

/** Altura del suelo en unidades del zorro respecto a la base de su textura (la caja acaba en 117). */
const FOX_GROUND_Y = -3;
/** Inclinación hacia delante con las piernas en rueda, en grados. */
const RUN_LEAN_DEG = 10;
/** Polvo al correr en rueda. */
const DUST_POOL = 6;
const DUST_EVERY_MS = 90;
const DUST_LIFE_MS = 350;

/** Pinchazo (enemigo o pinchos): sin control, protegido (parpadeando) y ritmo del parpadeo. */
const KNOCK_MS = 300;
const PROTECT_MS = 1000;
const BLINK_MS = 80;
const BLINK_ALPHA = 0.35;
/** Brinco del pinchazo de un enemigo: alto y corto hacia atrás (la subida es `KNOCK_VY`). */
const KNOCK_VX = 0.6 * RUN_SPEED;
/** Remaches de la placa del fondo del foso: separación y radio. */
const RIVET_EVERY = 28;
const RIVET_R = 2;
/** Velocidad con que el borde recoloca a Rufo hacia el suelo firme si se para casi sobre el hueco. */
const LIP_NUDGE_SPEED = 0.3 * RUN_SPEED;
/** Galleta que sale despedida de Rufo al pincharse. */
const LOST_COOKIE_MS = 600;

/** Fresa: botecitos cuando se posa (el impulso y el tamaño están en `power.ts`). */
const FRUIT_HOP = 12;
const FRUIT_HOP_MS = 260;

/** Cosquillas: lo que dura el meneo de Rufo, su ángulo y lo que se puede fallar al tocarlo, en px. */
const TICKLE_MS = 620;
const TICKLE_DEG = 9;
const TICKLE_PAD = 14;
/** Pisotón: temblor de la cámara. */
const STOMP_SHAKE = { ms: 160, strength: 0.006 } as const;

/** Algo que sale de un bloque «?» y espera en el recorrido a que Rufo lo coja. */
interface Prize {
  image: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  landed: boolean;
  take(): void;
}

/** Brillo del modo invencible: colores del tinte, ritmo y destellos (todo al doble en `ending`). */
const GLOW_COLORS = [0xffd23f, 0xff6b5e, 0xff9ec4, 0x8fd3ff, 0x9be37a] as const;
const GLOW_STEP_MS = 110;
/** El tinte se aplica en modo pantalla (aclara) con esta fuerza, para que Rufo siga siendo naranja. */
const GLOW_STRENGTH = 0.42;
const SPARKLE_POOL = 14;
const SPARKLE_EVERY_MS = 70;
const SPARKLE_LIFE_MS = 420;
/** Las piernas (Graphics) no admiten tinte: se aclaran hacia el blanco. */
const GLOW_LEG_LIGHTEN = 0.45;

interface LevelData {
  /** Mundo del nivel; sin dato, el primero. */
  world?: WorldId;
  level?: number;
  /** Se juega el castillo del mundo (tras su último nivel) en lugar de un nivel. */
  castle?: boolean;
  /** Empieza con el prólogo aunque ya se haya visto (al tocar la madriguera del mapa). */
  prologue?: boolean;
}

/**
 * Nivel de plataformas: mover, saltar, golpear bloques «?» desde abajo y llegar a la bandera.
 * Cada nivel se construye con el recorrido de su mundo (`content/levels/<mundo>/`) y su ambiente. Todavía sin retos
 * educativos (fase 2).
 */
export class LevelScene extends Phaser.Scene {
  /** Mundo al que pertenece el nivel: sus enemigos, su escenario y su número de niveles. */
  private def!: WorldDef;
  private level = 1;
  /** Recorrido del castillo: sin enemigos, con el castillo tras la bandera y su prueba de varias preguntas. */
  private castle = false;
  private world!: WorldLevel;
  private ambient!: Ambient;
  private fox!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private wear!: FoxWear;
  /** Vaivén de la capa. */
  private readonly cape = newCapeSway();
  /** Textura de cada postura y colores de las piernas, según el pelaje. */
  private poses!: Readonly<Record<FoxPose, string>>;
  private fur!: FurColors;
  private controls!: TouchControls;
  private cookies = 0;
  private blocksHit = 0;
  private finished = false;
  private pose: FoxPose = 'idle';
  private faceLeft = false;

  private lastGrounded = 0;
  private jumpBufferedAt = -Infinity;
  private prevJump = false;
  private wasGrounded = true;
  private fallSpeed = 0;
  private squash = { amount: 0 };
  private nextHopAt = 0;
  private run: RunState = initialRun();
  private legs!: Phaser.GameObjects.Graphics;
  private dust: Phaser.GameObjects.Image[] = [];
  private nextDustAt = 0;
  private enemies: EnemyView[] = [];
  /** Erizos y abejas del nivel, para «¿Te acuerdas?». */
  private enemyCounts: Record<EnemyKind, number> = emptyEnemyCounts();
  private knockUntil = -Infinity;
  private protectedUntil = -Infinity;
  private hitAt = -Infinity;
  /** Último punto de suelo fuera de los fosos que pisó Rufo: el rebote va hacia ese lado. */
  private lastSafeX: number | undefined;
  /**
   * Rebote de un foso en el aire: pulse lo que pulse el niño, Rufo sigue el arco hasta aterrizar
   * fuera del foso. Mientras sube, la pared del foso no le frena.
   */
  private spikeRebound = false;

  /** Superficies del recorrido (suelo, escalones y plataformas), donde se posa lo que sale de los bloques. */
  private surfaces: Phaser.GameObjects.GameObject[] = [];
  private prizes: Prize[] = [];
  /** Tiempo del último fotograma, para fechar lo que pasa en las retrollamadas de la física. */
  private now = 0;
  private powerStartedAt = -Infinity;
  private powerWas: PowerPhase = 'off';
  /** Enemigos que Rufo invencible está tocando, para que hagan el gesto solo al entrar en contacto. */
  private contacts = new Set<EnemyView>();
  /** Poder del mundo (`power/world-power.ts`): su regla, su reloj y su dibujo. En el castillo no hay. */
  private power?: { rule: PowerRule; clock: PowerClock; view: PowerView };
  private powerWorking = false;
  /** Hasta cuándo espera el electroimán para abrir otro bloque. */
  private magnetAt = -Infinity;
  /** Losas sobre los fosos y el salto del poder que corre (`drive`). */
  private paving?: Paving;
  private tileSteps?: TileSteps;
  /** Retratos del poder `paint`. */
  private portraits?: Portraits;
  private echo?: Echo;
  private orbits?: Orbits;
  private faster: { from?: Readonly<JumpProfile>; jump: Readonly<JumpProfile> } = { jump: NORMAL_JUMP };
  /** Lo que llevan de retraso los rivales cuando van despacio, en ms. */
  private rivalLag = 0;
  /** Amigo escondido en este nivel y sus matas. */
  private friend?: FriendId;
  private hideouts?: HideoutView;
  private touchables!: Touchables;
  private tickledAt = -Infinity;
  private sparkles: Phaser.GameObjects.Image[] = [];
  private nextSparkleAt = 0;
  private glowing = false;

  /** Retos del recorrido (mundo 2) y Lalo volando para ayudar en ellos. */
  private challenges: ChallengeView[] = [];
  /** Tramo de cada reto, en baldosas. */
  private challengeZones: { from: number; to: number }[] = [];
  /** Retos generados para esta partida (con la edad del perfil), antes de dibujarlos. */
  /** Plan de cada reto del nivel; solo lo entiende la entrada de su tipo en `CHALLENGE_MECHANICS`. */
  private plannedChallenges: unknown[] = [];
  /**
   * Agua que cortan los retos en el suelo (hueco del puente y lago de la barca), para el escenario. La
   * que hace rebotar en cada momento la da `water()`.
   */
  private waterHoles: WorldSpike[] = [];
  /** Rufo va en la barca: sin control hasta llegar. */
  private held = false;
  private hudLalo?: Phaser.GameObjects.Image;

  /** Novedades del nivel (`features/`), el salto que toca ahora mismo y lo que ellas leen de cada fotograma. */
  private features: FeatureView[] = [];
  private jump: Readonly<JumpProfile> = NORMAL_JUMP;
  /** Último salto con la fresa y el del tramo del que sale: solo se calcula al cambiar de tramo. */
  private boosted: { from: Readonly<JumpProfile>; jump: Readonly<JumpProfile> } = { from: NORMAL_JUMP, jump: boostedJump(NORMAL_JUMP) };
  private pressed = { left: false, right: false, jump: false };
  private grounded = false;
  private legsHidden = false;
  /** Lo que sube el dibujo de Rufo al ir montado, en px. */
  private lifted = 0;
  /** Rebotes seguidos con el escudo, y si el salto en curso es un rebote: soltar el botón no lo corta. */
  private bounces = 0;
  private bouncing = false;
  private blockImages: Phaser.Physics.Arcade.Image[] = [];

  private home!: RoundButton;
  private progress!: { container: Phaser.GameObjects.Container; fill: Phaser.GameObjects.Graphics; fillW: number; face: Phaser.GameObjects.Image; barW: number };
  private counter!: CookieCounter;
  /** Se pidió el prólogo desde el mapa. */
  private forcePrologue = false;

  constructor() {
    // La física la avanza `stepPhysics`, en pasos cortos.
    super({ key: 'Level', physics: { arcade: { customUpdate: true } } });
  }

  init(data: LevelData): void {
    this.def = worldDef(data?.world);
    showWorld(this.def.id);
    const castle = data?.castle ? this.def.castle : undefined;
    this.castle = castle !== undefined;
    // El castillo va tras el último nivel: su paisaje (y el arcoíris del horizonte) son los del final.
    this.level = castle ? this.def.levelCount : clampLevel(this.def, data?.level);
    this.world = toWorld(castle ? castleCourse(castle) : levelData(this.def, this.level));
    this.ambient = AMBIENTS[this.world.ambient];
    this.cookies = 0;
    this.blocksHit = 0;
    this.finished = false;
    this.pose = 'idle';
    this.faceLeft = false;
    this.lastGrounded = 0;
    this.jumpBufferedAt = -Infinity;
    this.prevJump = false;
    this.wasGrounded = true;
    this.fallSpeed = 0;
    this.squash = { amount: 0 };
    this.run = initialRun();
    this.dust = [];
    this.nextDustAt = 0;
    this.enemies = [];
    this.knockUntil = -Infinity;
    this.protectedUntil = -Infinity;
    this.hitAt = -Infinity;
    this.lastSafeX = undefined;
    this.spikeRebound = false;
    this.surfaces = [];
    this.prizes = [];
    this.power = undefined;
    this.powerWorking = false;
    this.magnetAt = -Infinity;
    this.lifted = 0;
    this.bounces = 0;
    this.bouncing = false;
    this.paving = undefined;
    this.tileSteps = undefined;
    this.portraits = undefined;
    this.echo = undefined;
    this.orbits = undefined;
    this.rivalLag = 0;
    this.friend = this.castle ? undefined : this.def.friends?.[this.level - 1];
    this.hideouts = undefined;
    this.tickledAt = -Infinity;
    this.now = 0;
    this.powerStartedAt = -Infinity;
    this.powerWas = 'off';
    this.contacts = new Set();
    this.sparkles = [];
    this.nextSparkleAt = 0;
    this.glowing = false;
    this.challenges = [];
    this.plannedChallenges = [];
    this.waterHoles = [];
    this.held = false;
    this.hudLalo = undefined;
    this.features = [];
    this.jump = NORMAL_JUMP;
    this.pressed = { left: false, right: false, jump: false };
    this.grounded = false;
    this.legsHidden = false;
    this.blockImages = [];
    this.forcePrologue = data?.prologue === true && !this.castle;
  }

  preload(): void {
    loadWorld(this, this.def);
    const { friend, def } = this;
    const power = this.castle ? undefined : def.power;
    loadSceneSvgs(this, [
      ...(friend ? [{ key: friendKey(def.id, friend), file: friendFile(def.id, friend), width: FRIEND_TEXTURE }] : []),
      ...(power ? [{ key: powerKey(power), file: `power/${power.item}`, ...POWER_ART }] : []),
    ]);
  }

  create(): void {
    enter(this);
    audio.playMusic(this.def.music ?? 'level');
    const worldW = this.world.width;
    this.physics.world.setBounds(0, 0, worldW, GAME_H);
    this.events.on(Phaser.Scenes.Events.UPDATE, this.stepPhysics, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.UPDATE, this.stepPhysics, this));
    this.cameras.main.setBounds(0, 0, worldW, GAME_H);

    this.planChallenges();
    const gaps = [...this.world.spikes, ...this.waterHoles].sort((a, b) => a.x - b.x);
    const spans = groundSpans(worldW, gaps);
    const pits = gaps.map((z) => ({ from: z.x, to: z.x + z.width }));
    const horizon = this.def.horizonRainbow ? { level: this.level, lastLevel: this.def.levelCount } : null;
    const scenery = addScenery(this, this.ambient, worldW, GROUND_TOP, horizon, this.scale.width, { spans, pits });
    // En el nivel 1 de un mundo con prólogo, Rufo sale de su madriguera.
    const burrow = this.def.prologue && this.level === 1 && !this.castle ? this.add.image(this.world.startX - 60, GROUND_TOP + 10, 'decor-burrow').setOrigin(0.5, 1).setScale(1.2).setDepth(3) : undefined;
    // Suelo por tramos entre los fosos y, en cada foso, un fondo a la altura de las puntas.
    const ground = spans.map((span) => this.staticZone(span.from, GROUND_TOP, span.to - span.from, 100));
    const pitFloors = pits.map((pit) => this.staticZone(pit.from, GROUND_TOP + PIT_TIP, pit.to - pit.from, 100 - PIT_TIP));
    const steps = this.buildSteps();
    const platforms = this.buildPlatforms();
    const blocks = this.buildBlocks();
    this.buildSpikes();
    // La fresa solo se posa en el recorrido, nunca en el fondo de un foso.
    this.surfaces = [...ground, ...steps, ...platforms];
    this.buildFox();
    this.buildPower();
    this.buildGoal();
    this.buildEnemies();
    this.buildChallenges();
    this.buildFeatures();

    this.physics.add.collider(this.fox, ground, undefined, () => this.groundIsSolid(), this);
    this.physics.add.collider(this.fox, pitFloors);
    this.physics.add.collider(this.fox, steps);
    this.physics.add.collider(this.fox, platforms);
    this.physics.add.collider(this.fox, blocks, (_f, block) => this.onBlockCollision(block as Phaser.Physics.Arcade.Image));

    this.cameras.main.startFollow(this.fox, false, 1, 0.15);
    this.cameras.main.setDeadzone(40 * SCALE, 20 * SCALE);

    this.controls = new TouchControls(this);
    this.buildHud();
    this.buildTouch(scenery.touchables);
    this.layout(this.scale.width, this.scale.height);
    onResize(this, (w, h) => this.layout(w, h));
    if (burrow && !this.castle && shouldPlayPrologue(session, this.def, this.level, this.forcePrologue)) this.playPrologue(burrow, scenery.rainbow);
  }

  /** Prólogo del mundo: el niño no mueve a Rufo hasta que acaba o lo salta con un toque. */
  private playPrologue(burrow: Phaser.GameObjects.Image, rainbow?: Phaser.GameObjects.Image): void {
    markSeen(session, 'prologo', this.def.id);
    saveActive();
    this.held = true;
    const prologue = new Prologue(this, {
      fox: this.fox,
      wear: this.wear,
      outfit: session.outfit,
      foxSize: FOX_SIZE,
      burrowMouth: { x: burrow.x + 10, y: burrow.y - 40 },
      lalo: new LaloFlyer(this, () => this.hudLalo, this.def.suit?.goggles),
      rainbow,
      hop: () => {
        this.fox.setVelocityY(-JUMP_SPEED * 0.75);
        audio.sfx('jump');
      },
      done: () => {
        this.held = false;
      },
    });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => prologue.tap());
    prologue.play();
  }

  /** Avanza la física lo que dura el fotograma, en pasos cortos: un parón no hunde a Rufo en el suelo. */
  private stepPhysics(time: number, delta: number): void {
    const { world } = this.physics;
    if (world.isPaused) return;
    const steps = stepCount(delta);
    world.update(time, delta / steps);
    for (let i = 1; i < steps; i++) world.step(delta / steps / 1000);
  }

  override update(time: number, delta: number): void {
    const body = this.fox.body;
    const grounded = body.blocked.down || body.touching.down;
    const rivals = this.power?.clock.active ? (this.power.rule.rivals ?? 1) : 1;
    if (rivals !== 1) this.rivalLag += delta * (1 - rivals);
    this.echo?.tick(time, body);
    for (const enemy of this.enemies) if (!this.caught(enemy)) enemy.update(time - this.rivalLag - (this.echo?.lag(enemy) ?? 0));
    this.orbits?.update(this.enemies, body, time - this.rivalLag, delta, this.powerActs && !this.finished);
    this.now = time;
    this.grounded = grounded;
    this.settlePrizes();

    if (this.finished) {
      this.fox.setVelocityX(0);
      if (grounded && time >= this.nextHopAt) {
        this.fox.setVelocityY(-JUMP_SPEED * 0.5);
        this.nextHopAt = time + 450;
      }
      this.updateFeatures(time, delta, false, false, false);
      this.animateFox(time, delta, grounded, 0);
      return;
    }

    const input = this.controls.read();
    if (grounded) {
      this.lastGrounded = time;
      this.applyJump(time);
    }
    // Agua y pinchos, una vez por fotograma (sin agua, el array de los pinchos tal cual).
    const water = this.water();
    const hazards = water.length > 0 ? this.world.spikes.concat(water) : this.world.spikes;

    // Durante el rebote se ignoran las flechas y el salto: si no, volvería a chocar.
    // En el de un foso, hasta aterrizar fuera.
    const knocked = reboundLocked(time, this.knockUntil, this.spikeRebound, grounded);
    const dir = knocked || this.held ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (!knocked) this.spikeRebound = false;
    if (!knocked) this.fox.setVelocityX(dir * this.jump.run);
    // Parado en el borde de un foso casi sobre el hueco: se desliza hacia el suelo firme.
    if (!knocked && !this.held && dir === 0 && grounded && Math.abs(body.bottom - GROUND_TOP) <= 2 && !this.paving?.under(body.x, body.width) && !this.tileSteps?.under(body.x, body.width)) {
      const nudge = lipNudge(body.x, body.width, hazards);
      if (nudge !== 0) this.fox.setVelocityX(nudge * LIP_NUDGE_SPEED);
    }
    if (dir !== 0) this.faceLeft = dir < 0;

    const pressed = input.jump && !this.prevJump && !knocked && !this.held;
    if (pressed) this.jumpBufferedAt = time;
    this.prevJump = input.jump;

    const wantsJump = time - this.jumpBufferedAt <= BUFFER_MS;
    const canJump = time - this.lastGrounded <= COYOTE_MS;
    if (wantsJump && canJump) {
      this.fox.setVelocityY(-this.jump.speed);
      audio.sfx('jump');
      this.jumpBufferedAt = -Infinity;
      this.lastGrounded = -Infinity;
    }
    // Salto variable: soltar pronto = salto más corto (no recorta el saltito del rebote).
    if (this.bouncing && body.velocity.y >= 0) this.bouncing = false;
    if (!knocked && !this.bouncing && !input.jump && body.velocity.y < -VARIABLE_JUMP_MIN) this.fox.setVelocityY(body.velocity.y * VARIABLE_JUMP_CUT);

    const free = !knocked && !this.held;
    this.updatePower(delta, grounded, free, input.jump, pressed && !canJump);
    this.paving?.update(body, this.powerActs);
    this.tileSteps?.update(delta, this.powerActs);
    this.hideouts?.update(time, this.fox.x, body.bottom);
    this.updateFeatures(time, delta, free && input.left, free && input.right, free && input.jump);

    this.tickPower(time);
    this.checkEnemies(time);
    this.checkSpikes(time, grounded, water, hazards);
    for (const c of this.challenges) c.update(this.fox.x);
    this.animateFox(time, delta, grounded, dir);
    this.updateProgress();
  }

  /**
   * Salto del tramo en el que está el zorro, con la fuerza de la fresa si dura: cambia solo al pisar, para
   * que el arco no se corte en el aire.
   */
  private applyJump(time: number): void {
    let jump = this.world.features.length > 0 ? jumpAt(this.world.features, this.fox.x / TILE) : NORMAL_JUMP;
    if (powerPhase(time, this.powerStartedAt) !== 'off' && !this.nearClosedChallenge()) {
      if (this.boosted.from !== jump) this.boosted = { from: jump, jump: boostedJump(jump) };
      jump = this.boosted.jump;
    } else if (this.power?.rule.run && this.powerActs) {
      if (this.faster.from !== jump) this.faster = { from: jump, jump: fasterJump(jump, this.power.rule.run) };
      jump = this.faster.jump;
    }
    if (jump === this.jump) return;
    this.jump = jump;
    this.fox.setGravityY(jump.gravity - GRAVITY);
    this.fox.setMaxVelocity(Math.max(MAX_VELOCITY.x, jump.run), jump.maxFall);
  }

  /** Un poder tiene quieto o se ha llevado a este rival: ni sigue su camino ni pincha. */
  private caught(enemy: EnemyView): boolean {
    return (this.portraits?.has(enemy) ?? false) || (this.orbits?.has(enemy) ?? false) || (this.echo?.has(enemy) ?? false);
  }

  /** El poder del mundo dura y no está plegado. */
  private get powerActs(): boolean {
    return this.power !== undefined && this.power.clock.active && !this.power.clock.folded;
  }

  /** ¿Está el zorro en un reto cerrado o llegando a él? Con el salto de la fresa se lo saltaría. */
  private nearClosedChallenge(): boolean {
    const x = this.fox.x / TILE;
    return this.challenges.some((c, i) => blocksBoost(this.challengeZones[i]!, x) && (!c.run.solved || c.holes().length > 0));
  }

  private updateFeatures(time: number, delta: number, left: boolean, right: boolean, jump: boolean): void {
    if (this.features.length === 0) return;
    this.pressed.left = left;
    this.pressed.right = right;
    this.pressed.jump = jump;
    for (const f of this.features) f.update(time, delta);
  }

  private buildFeatures(): void {
    if (this.world.features.length === 0) return;
    const scene = this;
    const host: FeatureHost = {
      scene,
      fox: this.fox,
      world: this.world,
      band: ageBand(activeAge()),
      lalo: new LaloFlyer(this, () => this.hudLalo, this.def.suit?.goggles),
      pressed: this.pressed,
      get grounded() {
        return scene.grounded;
      },
      get light() {
        const { power } = scene;
        return power?.clock.active ? (power.rule.light ?? 1) : 1;
      },
      solid: (body) => {
        this.physics.add.collider(this.fox, body);
        this.surfaces.push(body);
        for (const p of this.prizes) this.physics.add.collider(p.image, body);
      },
      support: () => {
        this.lastGrounded = this.now;
        this.fallSpeed = 0;
      },
      carry: (dx, dy) => {
        this.fox.x += dx;
        this.fox.y += dy;
      },
      hideLegs: (hidden) => {
        this.legsHidden = hidden;
      },
      lift: (px) => {
        this.lifted = px;
      },
      spendBlock: (index) => {
        this.blockImages[index]?.setData('used', true).setTexture('block-used');
      },
    };
    this.features = this.world.features.map((f) => FEATURE_VIEWS[f.kind]!(host, f.data));
  }

  /**
   * Poses, carrera con piernas que pasan de zancadas a rueda, estiramiento al saltar,
   * aplastamiento al aterrizar y respiración.
   */
  private animateFox(time: number, delta: number, grounded: boolean, dir: number): void {
    const vy = this.fox.body.velocity.y;
    if (grounded && !this.wasGrounded && this.fallSpeed > 300) this.squashFox(1);
    this.wasGrounded = grounded;
    if (!grounded) this.fallSpeed = Math.max(0, vy);

    const running = dir !== 0;
    this.run = stepRun(this.run, delta, { running, grounded, finished: this.finished });
    const mix = wheelMix(this.run.intensity);

    const pose: FoxPose = this.finished ? 'celebrate' : !grounded ? 'jump' : running ? 'run' : 'idle';
    if (pose !== this.pose) {
      // Al frenar, el cuerpo baja a la pose quieta: un aplastamiento lo convierte en un frenazo.
      if (this.pose === 'run' && pose === 'idle') this.squashFox(0.5);
      this.pose = pose;
      this.fox.setTexture(this.poses[pose]);
    }

    const dirSign = this.faceLeft ? -1 : 1;
    let sx = 1;
    let sy = 1;
    let angle = 0;
    if (!grounded) {
      const rising = vy < 0;
      sx = rising ? 0.92 : 0.97;
      sy = rising ? 1.09 : 1.03;
    } else if (pose === 'run') {
      // Sin balanceo ni rebote por zancada: vibraban. Solo la inclinación fija de la rueda.
      angle = dirSign * RUN_LEAN_DEG * mix;
    } else {
      const breath = Math.sin(time * 0.004);
      sy = 1 + breath * 0.025;
      sx = 1 - breath * 0.01;
    }
    const q = this.squash.amount;
    this.scaleFox(sx * (1 + 0.18 * q), sy * (1 - 0.18 * q));
    const tickle = time - this.tickledAt;
    if (tickle < TICKLE_MS) angle += TICKLE_DEG * Math.sin(tickle / 28) * (1 - tickle / TICKLE_MS);
    this.fox.setAngle(angle);
    // El dibujo mira de frente con la cola a la derecha: para ir a la derecha, la cola va detrás.
    this.fox.setFlipX(!this.faceLeft);
    stepCape(this.cape, time, delta, this.fox.body.velocity.x / MAX_VELOCITY.x, grounded ? 0 : vy / MAX_VELOCITY.y);
    this.drawLegs(pose === 'run' && !this.legsHidden && !this.power?.view.hidesLegs, mix, dirSign, this.glowing);
    if (pose === 'run' && mix > 0.5 && time >= this.nextDustAt) {
      this.puffDust(dirSign);
      this.nextDustAt = time + DUST_EVERY_MS;
    }
    this.blinkFox(time);
  }

  /** Estira o aplasta el dibujo de Rufo sin cambiar su caja física (ver `fox-body.ts`). */
  private scaleFox(sx: number, sy: number): void {
    this.fox.setScale(sx, sy);
    this.fox.setDisplayOrigin(this.fox.width / 2, this.fox.height + this.lifted / sy);
    const fit = foxBodyFit(sx, sy, this.fox.displayOriginX, this.fox.displayOriginY);
    this.fox.body.setSize(fit.width, fit.height, false).setOffset(fit.offsetX, fit.offsetY);
  }

  /** Parpadeo del zorro (con lo que lleva y piernas) mientras está protegido tras chocar. */
  private blinkFox(time: number): void {
    const blinking = !this.finished && time < this.protectedUntil;
    const alpha = blinking && Math.floor((time - this.hitAt) / BLINK_MS) % 2 === 0 ? BLINK_ALPHA : 1;
    this.fox.setAlpha(alpha);
    this.wear.setAlpha(alpha);
    this.legs.setAlpha(alpha);
  }

  /** Enemigos al azar en zonas seguras (suelo llano); cambian cada vez que se entra en el nivel. */
  private buildEnemies(): void {
    const band = this.def.risingDifficulty ? ageBand(activeAge()) : undefined;
    const spawns = this.castle ? [] : layoutEnemies(this.def.enemies, this.level, courseFor(this.world), Math.random, band);
    this.enemyCounts = emptyEnemyCounts();
    for (const spawn of spawns) this.enemyCounts[spawn.kind] += 1;
    this.enemies = spawns.map((spawn) => createEnemyView(this, spawn, GROUND_TOP));
    for (const enemy of this.enemies) enemy.update(this.time.now);
  }

  /**
   * Retos del recorrido: sus valores salen de la franja de edad del perfil y cambian en cada partida.
   * Fallar no quita galletas; abrir la compuerta da `GATE_COOKIES`.
   */
  private planChallenges(): void {
    const data = this.world.challenges;
    if (data.length === 0) return;
    const rng = createRng((Date.now() ^ (this.level * 104729)) >>> 0);
    const band = ageBand(activeAge());
    // Un planificador por tipo, creado al encontrar el primer reto de ese tipo.
    const planners = new Map<ChallengeKind, (c: (typeof data)[number]) => unknown>();
    this.plannedChallenges = data.map((c) => {
      let plan = planners.get(c.kind);
      if (!plan) {
        plan = CHALLENGE_MECHANICS[c.kind].planner(band, rng, challengeGrade(this.def, c.kind, this.castle ? 'castle' : this.level));
        planners.set(c.kind, plan);
      }
      return plan(c);
    });
    this.waterHoles = data.flatMap((c, i) => CHALLENGE_MECHANICS[c.kind].holes(c.x, this.plannedChallenges[i]));
  }

  private buildChallenges(): void {
    const data = this.world.challenges;
    if (data.length === 0) return;
    const lalo = new LaloFlyer(this, () => this.hudLalo, this.def.suit?.goggles);
    const hooks = {
      lalo,
      reward: (count: number, x: number, y: number) => this.rainCookies(count, x, y),
      closeHole: (hole: WorldSpike) => this.closeHole(hole),
      hold: (on: boolean) => {
        this.held = on;
        if (on) this.fox.setVelocityX(0);
      },
      carry: (dx: number) => {
        this.fox.x += dx;
      },
    };
    this.challengeZones = data.map((c) => challengeZone({ kind: c.kind, x: c.x / TILE }));
    this.challenges = data.map((c, i) => CHALLENGE_MECHANICS[c.kind].view(this, this.fox, c, this.plannedChallenges[i], hooks));
  }

  /** Agua de los retos que hace rebotar ahora mismo (cambia al cerrar el puente o al cruzar la barca). */
  private water(): WorldSpike[] {
    return this.challenges.flatMap((c) => c.holes());
  }

  /** Tabla del puente colocada: el hueco pasa a ser suelo firme. */
  private closeHole(hole: WorldSpike): void {
    const plank = this.staticZone(hole.x, GROUND_TOP, hole.width, 100);
    this.physics.add.collider(this.fox, plank);
    this.surfaces.push(plank);
  }

  /** Lluvia de galletas que suben del punto (x, y) y se suman al contador. */
  private rainCookies(count: number, x: number, y: number): void {
    for (let i = 0; i < count; i++) {
      const cookie = this.add.image(x, y, 'cookie').setDepth(6);
      this.tweens.add({
        targets: cookie,
        x: x + (i - (count - 1) / 2) * 70,
        y: y - 90,
        alpha: 0,
        delay: i * 120,
        duration: 600,
        ease: 'Quad.easeOut',
        onStart: () => audio.sfx('cookie'),
        onComplete: () => cookie.destroy(),
      });
    }
    this.cookies += count;
    this.counter.setValue(this.cookies);
    this.layout(this.scale.width, this.scale.height);
    bump(this, this.counter.container);
  }

  /** El primer enemigo que toca ahora la caja del zorro, sin crear listas (se mira en cada fotograma). */
  private firstTouchingEnemy(): EnemyView | undefined {
    const body = this.fox.body;
    const fox = { x: body.x, y: body.y, w: body.width, h: body.height };
    for (const e of this.enemies) if (!this.caught(e)) for (const b of e.boxes()) if (overlaps(fox, b)) return e;
    return undefined;
  }

  /** Enemigos que tocan ahora la caja del zorro. */
  private touchingEnemies(): EnemyView[] {
    const body = this.fox.body;
    const fox = { x: body.x, y: body.y, w: body.width, h: body.height };
    return this.enemies.filter((e) => !this.caught(e) && e.boxes().some((b) => overlaps(fox, b)));
  }

  /**
   * Los enemigos no se tocan: cualquier contacto, también desde arriba, es un pinchazo. En modo
   * invencible se atraviesan y solo hacen su gesto al entrar en contacto.
   */
  private checkEnemies(time: number): void {
    if (this.powerActs) this.portraits?.paint(this.enemies, this.fox.body);
    const shielded = this.shielded;
    if (shielded || powerPhase(time, this.powerStartedAt) !== 'off') {
      const touching = new Set(this.touchingEnemies());
      for (const enemy of touching) {
        if (this.contacts.has(enemy)) continue;
        enemy.gesture();
        const { body } = this.fox;
        if (shielded && enemy.boxes().some((b) => landsOn(body.velocity.y, body.bottom, b.y, b.h))) this.bounceUp(JUMP_SPEED);
      }
      this.contacts = touching;
      return;
    }
    this.contacts.clear();
    if (time < this.protectedUntil) return;
    const enemy = this.firstTouchingEnemy();
    if (enemy) this.onEnemyHit(enemy, time);
  }

  /** El escudo del poder está bajo los pies: ni rivales ni pinchos quitan galletas. */
  private get shielded(): boolean {
    return this.power?.rule.bounces === true && this.powerActs;
  }

  /** Rebote del escudo, con una nota más aguda que el anterior. */
  private bounceUp(speed: number): void {
    this.fox.setVelocityY(-speed);
    this.bouncing = true;
    this.lastGrounded = -Infinity;
    this.jumpBufferedAt = -Infinity;
    audio.sfx('rebound', { index: this.bounces });
    this.bounces += 1;
  }

  /** Da un respiro si lo que protegía a Rufo se acaba tocando a un rival. */
  private protectFromContact(time: number): void {
    if (this.touchingEnemies().length === 0) return;
    this.protectedUntil = time + PROTECT_MS;
    this.hitAt = time;
  }

  /** Pinchazo de un enemigo: brinco corto hacia el lado contrario al enemigo. */
  private onEnemyHit(enemy: EnemyView, time: number): void {
    const fox = { x: this.fox.body.x, y: this.fox.body.y, w: this.fox.body.width, h: this.fox.body.height };
    const box = enemy.boxes().find((b) => overlaps(fox, b)) ?? enemy.boxes()[0]!;
    let side = Math.sign(this.fox.x - (box.x + box.w / 2));
    if (side === 0) side = this.faceLeft ? 1 : -1;
    enemy.gesture();
    this.knock(time, side, side * KNOCK_VX, 'bump');
  }

  /** Zona estática de física con la cara de arriba en `top`, de `x` a `x + width`. */
  private staticZone(x: number, top: number, width: number, height: number): Phaser.GameObjects.Zone {
    const zone = this.add.zone(x + width / 2, top + height / 2, width, height);
    this.physics.add.existing(zone, true);
    return zone;
  }

  /**
   * ¿Choca Rufo con un tramo de suelo? Siempre, salvo con la pared de un foso mientras sube rebotando
   * desde el fondo (pies por debajo del suelo): así nada le corta el rebote. Al bajar sí choca, para
   * aterrizar en el suelo.
   */
  private groundIsSolid(): boolean {
    const body = this.fox.body;
    return !(this.spikeRebound && body.velocity.y < 0 && body.bottom > GROUND_TOP);
  }

  /**
   * Fondo de cada foso: la placa redondeada con remaches, la hilera de conos de acero con la base sobre
   * ella y las puntas `PIT_TIP` px bajo el suelo, y un destello en la primera punta.
   */
  private buildSpikes(): void {
    const plateTop = GROUND_TOP + PIT_DEPTH - SPIKE_PLATE_H;
    for (const z of this.world.spikes) {
      if (this.ambient.pit === 'lava') {
        this.buildLavaPool(z);
        continue;
      }
      if (this.ambient.pit === 'ice') {
        for (const img of drawIceShards(this, z.x, z.width, GROUND_TOP)) img.setDepth(4);
        continue;
      }
      const g = this.add.graphics().setDepth(4);
      g.fillStyle(STEEL.dark).fillRoundedRect(z.x, plateTop, z.width, SPIKE_PLATE_H, SPIKE_PLATE_H / 2);
      g.fillStyle(STEEL.mid).fillRoundedRect(z.x + 3, plateTop, z.width - 6, 3, 1.5);
      g.fillStyle(STEEL.light);
      for (let x = z.x + RIVET_EVERY / 2; x < z.x + z.width; x += RIVET_EVERY) g.fillCircle(x, plateTop + SPIKE_PLATE_H / 2 + 1, RIVET_R);
      bakeGraphics(this, g, { x: z.x, y: plateTop, width: z.width, height: SPIKE_PLATE_H + 2 });
      this.add.tileSprite(z.x, plateTop, z.width, SPIKE_CONE_H, 'spikes').setOrigin(0, 1).setDepth(4);
      this.add.image(z.x + TILE / CONES_PER_TILE / 2, GROUND_TOP + PIT_TIP + 1, 'spike-glint').setDepth(4);
    }
  }

  /**
   * Foso de la isla (`docs/MUNDO-3.md`): en lugar de pinchos, un charco de lava redondeado a la altura de
   * las puntas, con un resplandor que late y una burbuja que crece y revienta de vez en cuando. Se juega
   * igual que los pinchos.
   */
  private buildLavaPool(z: WorldSpike): void {
    const top = GROUND_TOP + PIT_TIP;
    const g = this.add.graphics().setDepth(4);
    g.fillStyle(LAVA.dark).fillRoundedRect(z.x - 6, top, z.width + 12, PIT_DEPTH - PIT_TIP + 12, 14);
    g.fillStyle(LAVA.mid).fillRoundedRect(z.x - 6, top, z.width + 12, 20, 10);
    g.fillStyle(LAVA.light);
    for (let x = z.x + 10; x < z.x + z.width - 24; x += 40) g.fillRoundedRect(x, top + 6 + ((x - z.x) % 80 === 10 ? 0 : 8), 22, 5, 2.5);
    bakeGraphics(this, g, { x: z.x - 6, y: top, width: z.width + 12, height: PIT_DEPTH - PIT_TIP + 12 });
    const glow = this.add.rectangle(z.x + z.width / 2, top - 8, z.width + 12, 22, LAVA.light, 0.28).setDepth(4);
    this.tweens.add({ targets: glow, alpha: 0.06, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const bubble = this.add.circle(z.x + z.width * 0.35, top + 4, 7, LAVA.light).setDepth(4).setScale(0);
    this.tweens.add({ targets: bubble, scale: 1, alpha: { from: 1, to: 0 }, duration: 900, repeat: -1, repeatDelay: 1600 + (z.x % 7) * 200, ease: 'Quad.easeOut' });
  }

  /**
   * Pinchos: Rufo apoyado en el fondo de un foso está sobre las puntas y rebota fuera por donde entró.
   * Cuesta una galleta salvo si está protegido o es invencible. Mientras pisa algo fuera de los fosos
   * (suelo, escalón o plataforma) se recuerda dónde, para rebotar hacia ese lado.
   */
  private checkSpikes(time: number, grounded: boolean, water: readonly WorldSpike[], hazards: readonly WorldSpike[]): void {
    const zone = grounded ? pitUnder(this.fox.body.bottom, this.fox.x, hazards) : undefined;
    if (grounded && !zone) this.lastSafeX = this.fox.x;
    if (!zone) return;
    if (water.includes(zone)) {
      // Agua del puente o del lago: rebote fuera por donde entró, sin galleta ni parpadeo.
      const side = exitSide(zone, this.lastSafeX, this.fox.x);
      this.knock(time, side, reboundVelocity(zone, side, this.fox.x, this.jump.gravity), 'bump', false);
      this.spikeRebound = true;
      return;
    }
    if (this.shielded) {
      // El escudo bota en las puntas sin quitarle a Rufo ni el impulso ni el mando: sigue hacia donde iba.
      this.bounceUp(this.jump.speed);
      this.spikeRebound = true;
      return;
    }
    const costsCookie = powerPhase(time, this.powerStartedAt) === 'off' && time >= this.protectedUntil;
    const side = exitSide(zone, this.lastSafeX, this.fox.x);
    this.knock(time, side, reboundVelocity(zone, side, this.fox.x, this.jump.gravity), 'spikes', costsCookie);
    if (this.ambient.pit === 'lava') audio.sfx('hiss');
    this.spikeRebound = true;
  }

  /**
   * Pinchazo común: brinco hacia arriba con `vx` y sin control un momento. Si `costsCookie`, además
   * protegido (parpadeando) y una galleta menos (nunca bajo 0) que sale despedida hacia `side`; si no
   * (pinchos con protección o fresa), solo el brinco y el sonido. No toca bloques ni estrellas.
   */
  private knock(time: number, side: number, vx: number, sound: 'bump' | 'spikes', costsCookie = true): void {
    this.fox.setVelocity(vx, -KNOCK_VY);
    this.knockUntil = time + KNOCK_MS;
    this.jumpBufferedAt = -Infinity;
    this.lastGrounded = -Infinity;
    this.spikeRebound = false;
    audio.sfx(sound);
    if (!costsCookie) return;
    this.protectedUntil = time + PROTECT_MS;
    this.hitAt = time;

    const { cookies, lost } = loseCookie(this.cookies);
    if (!lost) return;
    this.cookies = cookies;
    this.counter.setValue(this.cookies);
    this.layout(this.scale.width, this.scale.height);
    bump(this, this.counter.container);
    this.dropCookie(side);
  }

  /** Galleta que sale de Rufo en arco hacia atrás (`side`) y se desvanece. */
  private dropCookie(side: number): void {
    const x0 = this.fox.x;
    const y0 = this.fox.y - this.fox.displayHeight * 0.6;
    const cookie = this.add.image(x0, y0, 'cookie').setDepth(12);
    const arc = { t: 0 };
    this.tweens.add({
      targets: arc,
      t: 1,
      duration: LOST_COOKIE_MS,
      ease: 'Linear',
      onUpdate: () => {
        const t = arc.t;
        cookie.setPosition(x0 + side * 120 * t, y0 - 150 * t + 190 * t * t);
        cookie.setAngle(side * 300 * t);
        cookie.setAlpha(t < 0.5 ? 1 : 2 * (1 - t));
      },
      onComplete: () => cookie.destroy(),
    });
  }

  /** La fresa o el objeto del poder: sale del bloque hacia arriba y hacia donde mira Rufo, y cae sobre el recorrido. */
  private spawnPrize(block: Phaser.Physics.Arcade.Image, texture: string, take: (x: number, y: number) => void): void {
    const image = this.physics.add.image(block.x, block.y - BLOCK_SIZE / 2, texture).setOrigin(0.5, 1).setDepth(6);
    image.setScale(FRUIT_SIZE / Math.max(image.width, image.height));
    image.setCollideWorldBounds(true);
    image.setVelocity((this.faceLeft ? -1 : 1) * FRUIT_VX, -FRUIT_VY);
    const prize: Prize = {
      image,
      landed: false,
      take: () => {
        if (!image.active || this.finished) return;
        this.prizes = this.prizes.filter((p) => p !== prize);
        const { x } = image;
        const y = image.y - image.displayHeight / 2;
        this.tweens.killTweensOf(image);
        image.destroy();
        this.burst(x, y);
        take(x, y);
      },
    };
    this.physics.add.collider(image, this.surfaces);
    this.physics.add.overlap(this.fox, image, () => prize.take());
    this.prizes.push(prize);
    audio.sfx('fruit');
  }

  /** Cuando lo que ha salido de un bloque se posa, se queda quieto dando botecitos. */
  private settlePrizes(): void {
    for (const p of this.prizes) if (!p.landed) this.settle(p);
  }

  private settle(prize: Prize): void {
    const { image } = prize;
    const { body } = image;
    if (!(body.blocked.down || body.touching.down)) return;
    prize.landed = true;
    body.setVelocity(0, 0);
    body.setAllowGravity(false);
    body.moves = false;
    // Por seguridad: nunca se queda sobre un foso (las reglas de colocación ya lo evitan).
    const x = nudgeOffSpikes(image.x, this.world.spikes, FRUIT_SIZE / 2);
    if (x !== image.x) body.reset(x, image.y);
    this.tweens.add({ targets: image, y: image.y - FRUIT_HOP, duration: FRUIT_HOP_MS, ease: 'Quad.easeOut', yoyo: true, repeat: -1, repeatDelay: 120 });
  }

  /** Corro de destellos alrededor de (x, y). */
  private burst(x: number, y: number): void {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      this.sparkleAt(x, y, GLOW_COLORS[k % GLOW_COLORS.length]!, Math.cos(a) * 60, Math.sin(a) * 60, SPARKLE_LIFE_MS);
    }
  }

  /** Rufo come la fresa: modo invencible. No toca el contador. */
  private eatFruit(): void {
    this.powerStartedAt = this.now;
    this.contacts = new Set(this.touchingEnemies());
    audio.sfx('power');
  }

  private buildPower(): void {
    const power = this.castle ? undefined : this.def.power;
    if (!power) return;
    const rule = powerRule(power.effect);
    const view = new PowerView(this, power);
    const clock = new PowerClock(rule, foldZones(this.world));
    this.power = { rule, view, clock };
    if (rule.paves) this.paving = new Paving(this, this.fox, this.world.spikes);
    if (rule.tiles) this.tileSteps = new TileSteps(this, this.fox);
    if (rule.paints) this.portraits = new Portraits(this);
    if (rule.echo) this.echo = new Echo(this, rule.echo);
    if (rule.orbits) this.orbits = new Orbits();
    // Tras la física, como lo que Rufo lleva puesto.
    const place = (): void => {
      view.place(this.fox, this.faceLeft, this.now, clock, !this.grounded, this.powerWorking);
      this.echo?.place(this.fox, this.now, this.powerActs, Math.min(1, clock.left / WORLD_POWER_WARN_MS));
    };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, place);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, place));
  }

  /** Poder del mundo en este fotograma, sobre la velocidad ya decidida. `airJump`: acaba de pulsar saltar sin poder hacerlo. */
  private updatePower(delta: number, grounded: boolean, free: boolean, held: boolean, airJump: boolean): void {
    const { power } = this;
    if (!power?.clock.active) return;
    const { clock, rule, view } = power;
    const shielded = this.shielded;
    const over = clock.tick(this.fox.x, delta, grounded, free, this.lifted > 0);
    // Se acaba o se pliega con un rival encima: no lo pincha en el fotograma siguiente.
    if (shielded && !this.shielded) this.protectFromContact(this.now);
    if (over) {
      view.stop();
      this.powerWorking = false;
      audio.sfx('power-off');
      return;
    }
    const { body } = this.fox;
    if (this.shielded && grounded && free) {
      // Con el salto pulsado, al pisar vuelve a salir hacia arriba; si no, se acaba la cadena.
      if (!held) this.bounces = 0;
      else if (!this.wasGrounded) this.bounceUp(this.jump.speed);
    }
    if (rule.stomp && grounded && !this.wasGrounded && this.fallSpeed > 300) this.stomp(rule.stomp);
    if (rule.magnet && this.powerActs && this.now >= this.magnetAt) this.attract(rule.magnet);
    if (this.powerActs) this.echo?.act(this.now, delta, body, this.faceLeft ? -1 : 1, this.enemies, this.blockImages, BLOCK_SIZE, this.echoHit);
    if (airJump && free && this.powerActs && this.tileSteps) {
      this.tileSteps.place();
      this.jumpBufferedAt = -Infinity;
      this.fallSpeed = 0;
    }
    const vy = !grounded && free ? clock.air({ vy: body.velocity.y, feet: feetAbove(body.bottom), held, pressed: airJump, jump: this.jump.speed }) : undefined;
    const working = vy !== undefined || this.now < this.magnetAt || (this.orbits?.count ?? 0) > 0 || (this.tileSteps?.under(body.x, body.width) ?? false) || ((rule.stomp ?? rule.run) !== undefined && grounded && body.velocity.x !== 0);
    if (vy !== undefined) {
      if (airJump || !this.powerWorking) audio.sfx('float');
      if (airJump) this.jumpBufferedAt = -Infinity;
      this.fox.setVelocityY(vy);
      // Bajando así no se aplasta al pisar.
      this.fallSpeed = 0;
    }
    this.powerWorking = working;
  }

  /** Pisotón: el suelo tiembla y los bloques «?» a `reach` px o menos dan su galleta. */
  private stomp(reach: number): void {
    audio.sfx('stomp');
    this.cameras.main.shake(STOMP_SHAKE.ms, STOMP_SHAKE.strength);
    const { x } = this.fox;
    for (const dir of [-1, 1]) this.puffDust(dir);
    for (const block of this.blockImages) if (Math.abs(block.x - x) <= reach) this.openBlock(block);
  }

  private readonly echoHit = (block: Phaser.Physics.Arcade.Image): void => this.openBlock(block, true);

  /** Electroimán: abre el bloque «?» más cercano, a `reach` px o menos, y su galleta vuela hasta Rufo. */
  private attract(reach: number): void {
    let near: Phaser.Physics.Arcade.Image | undefined;
    let best = reach;
    for (const block of this.blockImages) {
      const far = Math.abs(block.x - this.fox.x);
      if (far > best || block.getData('used')) continue;
      near = block;
      best = far;
    }
    if (!near || this.finished) return;
    this.magnetAt = this.now + MAGNET_MS;
    this.openBlock(near, true);
  }

  /** Matas del amigo y todo lo que responde al dedo: Rufo, las plantas, las nubes. */
  private buildTouch(scenery: readonly Phaser.GameObjects.Image[]): void {
    const colors = this.def.bush ?? { leaf: this.ambient.grass, dark: this.ambient.grassDark };
    const bits = new FallingBits(this, 6);
    const { friend, def } = this;
    const spots = friend ? hideouts(this.world) : [];
    if (friend && spots.length > 0) {
      this.hideouts = new HideoutView(this, spots, colors, bits, {
        texture: friendKey(def.id, friend),
        owned: hasFriend(session, def.id, friend),
        found: () => {
          if (addFriend(session, def.id, friend)) saveActive();
        },
        sparkle: (x, y) => this.burst(x, y),
      });
    }
    const plain = { shape: 'leaf', colors: [this.ambient.hill, this.ambient.grass], size: 22, count: 5 } as const;
    this.touchables = new Touchables(this, [...scenery, ...(this.hideouts?.images ?? [])], bits, plain);
    this.input.on(Phaser.Input.Events.POINTER_DOWN, (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      // En los mandos y en los botones se juega: lo de detrás no responde.
      if (over.length > 0) return;
      if (this.tickled(p.x, p.y)) return;
      if (!this.controls.covers(p.x, p.y)) this.touchables.touch(p.x, p.y);
    });
  }

  /** Cosquillas: si el toque cae en Rufo, se ríe y se menea sin dejar de moverse. */
  private tickled(x: number, y: number): boolean {
    if (this.controls.covers(x, y)) return false;
    const cam = this.cameras.main;
    const { fox } = this;
    const dx = Math.abs(x + cam.scrollX - fox.x);
    const dy = fox.y - (y + cam.scrollY);
    if (dx > fox.displayWidth / 2 + TICKLE_PAD || dy < -TICKLE_PAD || dy > fox.displayHeight + TICKLE_PAD) return false;
    if (this.now - this.tickledAt < TICKLE_MS) return true;
    this.tickledAt = this.now;
    audio.sfx('giggle');
    this.burst(fox.x, fox.y - fox.displayHeight * 0.6);
    return true;
  }

  /**
   * Modo invencible: brillo mientras dura y, al acabar, su tintineo. Si acaba tocando un enemigo, da la
   * misma protección (con parpadeo) que un pinchazo, para no pincharse en el fotograma siguiente. En
   * los pinchos no hace falta: no se puede estar en un foso sin rebotar.
   */
  private tickPower(time: number): void {
    const phase = powerPhase(time, this.powerStartedAt);
    if (phase === 'off' && this.powerWas !== 'off') {
      audio.sfx('power-off');
      this.clearGlow();
      this.protectFromContact(time);
    }
    this.powerWas = phase;
    if (phase !== 'off') this.glow(time, phase);
  }

  /** Tinte de colores que cambia (más deprisa al final) y destellos alrededor de Rufo. */
  private glow(time: number, phase: PowerPhase): void {
    const speed = phase === 'ending' ? 2 : 1;
    const step = Math.floor(((time - this.powerStartedAt) * speed) / GLOW_STEP_MS);
    const color = scaleColor(GLOW_COLORS[step % GLOW_COLORS.length]!, GLOW_STRENGTH);
    if (!this.glowing) {
      this.fox.setTintMode(Phaser.TintModes.SCREEN);
      this.wear.setTintMode(Phaser.TintModes.SCREEN);
      this.glowing = true;
    }
    this.fox.setTint(color);
    this.wear.setTint(color);

    if (time < this.nextSparkleAt) return;
    this.nextSparkleAt = time + SPARKLE_EVERY_MS / speed;
    const h = this.fox.displayHeight;
    const x = this.fox.x + Phaser.Math.Between(-48, 48);
    const y = this.fox.y - Phaser.Math.FloatBetween(0.1, 1) * h;
    const tint = GLOW_COLORS[Phaser.Math.Between(0, GLOW_COLORS.length - 1)]!;
    this.sparkleAt(x, y, tint, Phaser.Math.Between(-14, 14), -Phaser.Math.Between(10, 30), SPARKLE_LIFE_MS / speed);
  }

  /** Suelta un destello del pool en (x, y) que crece, gira, se desplaza (dx, dy) y se desvanece. */
  private sparkleAt(x: number, y: number, tint: number, dx: number, dy: number, life: number): void {
    const s = this.sparkles.find((d) => !d.active);
    if (!s) return;
    this.tweens.killTweensOf(s);
    s.setActive(true).setVisible(true).setPosition(x, y).setTint(tint).setScale(0.5).setAlpha(1).setAngle(0);
    this.tweens.add({
      targets: s,
      x: x + dx,
      y: y + dy,
      scale: { from: 0.5, to: 1.6 },
      angle: 90,
      alpha: 0,
      duration: life,
      ease: 'Quad.easeOut',
      onComplete: () => s.setActive(false).setVisible(false),
    });
  }

  private clearGlow(): void {
    if (!this.glowing) return;
    this.glowing = false;
    this.fox.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    this.wear.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
  }

  private squashFox(amount: number): void {
    this.tweens.killTweensOf(this.squash);
    this.squash.amount = amount;
    this.tweens.add({ targets: this.squash, amount: 0, duration: 180, ease: 'Quad.easeOut' });
  }

  /**
   * Piernas en el espacio local del zorro: «delante» es +x y el suelo está en `FOX_GROUND_Y`.
   * Con `mix` 0 se ven dos piernas nítidas; con 1, una rueda borrosa de pies con estela y líneas
   * de velocidad.
   */
  private drawLegs(visible: boolean, mix: number, dirSign: number, glowing: boolean): void {
    const g = this.legs.clear();
    g.setVisible(visible);
    if (!visible) return;
    const u = this.fox.displayHeight / FOX_UNITS / Math.abs(this.fox.scaleY);
    g.setPosition(this.fox.x, this.fox.y)
      .setRotation(this.fox.rotation)
      .setScale(dirSign * u * this.fox.scaleX, u * this.fox.scaleY);

    const { phase, intensity } = this.run;
    const y0 = FOX_GROUND_Y;
    const legColor = glowing ? lighten(this.fur.body, GLOW_LEG_LIGHTEN) : this.fur.body;
    const footColor = glowing ? lighten(this.fur.foot, GLOW_LEG_LIGHTEN) : this.fur.foot;
    const foot = (f: FootPoint, alpha: number): void => {
      g.fillStyle(footColor, alpha).fillEllipse(f.x + 2, y0 + f.y - FOOT_RY, FOOT_RX * 2, FOOT_RY * 2);
    };
    const leg = (hip: { x: number; y: number }, f: FootPoint, alpha: number): void => {
      g.lineStyle(LEG_WIDTH, legColor, alpha).lineBetween(hip.x, y0 + hip.y, f.x, y0 + f.y - FOOT_RY);
      g.fillStyle(legColor, alpha).fillCircle(f.x, y0 + f.y - FOOT_RY, LEG_WIDTH / 2);
    };

    if (mix > 0) {
      // Líneas de velocidad detrás del cuerpo.
      for (const [i, ly] of [-36, -52, -68].entries()) {
        // Largo que late con la zancada (antes era al azar en cada fotograma y parpadeaba).
        const len = 28 + 8 * Math.sin(phase * Math.PI * 4 + i * 2.1) + i * 4;
        const lx = -40 - i * 4;
        g.lineStyle(5, RUN_COLORS.speedLine, 0.2 * mix).lineBetween(lx, y0 + ly, lx - len, y0 + ly);
      }
      // Rueda: borrón de piernas (arcos que giran) y estela de pies fantasma.
      const path = footPath(intensity);
      const cx = path.dx;
      const cy = y0 + path.cy - FOOT_RY;
      const rx = path.rx + 6;
      const ry = path.ry;
      g.fillStyle(legColor, 0.28 * mix).fillEllipse(cx, cy, rx * 2, ry * 2);
      const spin = phase * Math.PI * 2;
      for (let k = 0; k < 3; k++) {
        const a0 = spin + (k * Math.PI * 2) / 3;
        g.lineStyle(5, legColor, 0.75 * mix).beginPath();
        for (let t = 0; t <= 8; t++) {
          const a = a0 - (t / 8) * 1.3;
          const px = cx + rx * 0.85 * Math.cos(a);
          const py = cy + ry * 0.85 * Math.sin(a);
          if (t === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.strokePath();
      }
      for (const ghost of GHOSTS) {
        for (const f of legFeet(phase - ghost.lag, intensity)) foot(f, ghost.alpha * mix);
      }
    }
    const feet = legFeet(phase, intensity);
    const legAlpha = 1 - 0.65 * mix;
    feet.forEach((f, i) => leg(HIPS[i]!, f, legAlpha));
    for (const f of feet) foot(f, 1 - 0.3 * mix);
  }

  /** Suelta una mota de polvo del pool en el pie trasero, que crece y se desvanece. */
  private puffDust(dirSign: number): void {
    const mote = this.dust.find((d) => !d.active);
    if (!mote) return;
    this.tweens.killTweensOf(mote);
    const x = this.fox.x - dirSign * (14 + Math.random() * 10);
    const y = this.fox.y + FOX_GROUND_Y - 4;
    mote.setActive(true).setVisible(true).setPosition(x, y).setScale(0.35).setAlpha(0.85);
    this.tweens.add({
      targets: mote,
      x: x - dirSign * 18,
      y: y - 10,
      scale: 0.9,
      alpha: 0,
      duration: DUST_LIFE_MS,
      ease: 'Quad.easeOut',
      onComplete: () => mote.setActive(false).setVisible(false),
    });
  }

  /** Escalones: tramos de suelo elevado, sólidos por arriba y por los lados. */
  private buildSteps(): Phaser.GameObjects.Zone[] {
    return this.world.steps.map((s) => {
      drawStep(this, s.x, s.width, s.top, GROUND_TOP, this.ambient);
      const zone = this.add.zone(s.x + s.width / 2, (s.top + GROUND_TOP) / 2, s.width, s.height);
      this.physics.add.existing(zone, true);
      return zone;
    });
  }

  /** Plataformas de un solo sentido: se atraviesan saltando desde abajo y se aterriza encima. */
  private buildPlatforms(): Phaser.GameObjects.Zone[] {
    return this.world.platforms.map((p) => {
      drawPlatform(this, p.x, p.width, p.top, this.ambient);
      const zone = this.add.zone(p.x + p.width / 2, p.top + PLATFORM_BODY / 2, p.width, PLATFORM_BODY);
      this.physics.add.existing(zone, true);
      const body = zone.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
      return zone;
    });
  }

  /** Bloques «?» apoyados en la superficie que tienen debajo (suelo, escalón o plataforma). */
  /** Uno de ellos, al azar en cada partida, esconde la fresa, y otro, el poder del mundo; por fuera son iguales que los demás. */
  private buildBlocks(): Phaser.Physics.Arcade.StaticGroup {
    const group = this.physics.add.staticGroup();
    const fruitAt = pickFruitBlock(this.world.blocks.length);
    const powerAt = this.def.power && !this.castle ? pickPowerBlock(this.world, this.def.power.effect, fruitAt) : -1;
    this.world.blocks.forEach((b, i) => {
      const block = group.create(b.x, b.bottom - BLOCK_SIZE / 2, 'block') as Phaser.Physics.Arcade.Image;
      if (i === fruitAt) block.setData('fruit', true);
      if (i === powerAt) block.setData('power', true);
      this.blockImages.push(block);
    });
    return group;
  }

  private buildFox(): void {
    // Las cuatro posturas se piden ya: si hay que crearlas con otro pelaje, que no sea jugando.
    const { color } = session.outfit;
    const texture = (pose: FoxPose): string => foxTexture(this, pose, FOX_SIZE, color);
    this.poses = { idle: texture('idle'), run: texture('run'), jump: texture('jump'), celebrate: texture('celebrate') };
    this.fur = furColors(color);
    this.fox = this.physics.add.sprite(this.world.startX, GROUND_TOP - 2, this.poses.idle).setOrigin(0.5, 1);
    this.scaleFox(1, 1);
    this.fox.setCollideWorldBounds(true);
    this.fox.setMaxVelocity(MAX_VELOCITY.x, MAX_VELOCITY.y);
    this.fox.setDepth(10);
    this.legs = this.add.graphics().setDepth(9).setVisible(false);
    for (let i = 0; i < DUST_POOL; i++) {
      this.dust.push(this.add.image(0, 0, 'dust').setDepth(8).setActive(false).setVisible(false));
    }
    for (let i = 0; i < SPARKLE_POOL; i++) {
      this.sparkles.push(this.add.image(0, 0, 'sparkle').setDepth(12).setActive(false).setVisible(false));
    }
    this.wear = new FoxWear(this, session.outfit, FOX_SIZE, this.def.suit?.helmet).setDepth(11, 8);
    this.wear.place(this.fox, 'idle');
    // La física mueve a Rufo después de `update`: lo que lleva y las piernas se colocan entonces, o irían un
    // fotograma por detrás al correr.
    const follow = (): void => {
      this.wear.place(this.fox, this.pose, this.faceLeft, this.cape);
      this.legs.setPosition(this.fox.x, this.fox.y);
    };
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.POST_UPDATE, follow));
  }

  private buildGoal(): void {
    const flagX = this.world.flagX;
    // En el castillo, la bandera está a sus puertas.
    if (this.castle) this.add.image(flagX + 150, GROUND_TOP + 6, castleTexture(this.def.castle)).setOrigin(0.5, 1).setDepth(4);
    this.add.image(flagX, GROUND_TOP + 4, 'flag').setOrigin(0.1, 1).setDepth(5);
    const zone = this.add.zone(flagX, GROUND_TOP - 20 * SCALE, 24 * SCALE, 40 * SCALE);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.fox, zone, () => this.onGoal());
  }

  private onBlockCollision(block: Phaser.Physics.Arcade.Image): void {
    if (this.fox.body.touching.up) this.openBlock(block);
  }

  /** El bloque «?» da su galleta y lo que esconda, una sola vez. */
  private openBlock(block: Phaser.Physics.Arcade.Image, pulled = false): void {
    if (this.finished || block.getData('used')) return;
    block.setData('used', true);
    audio.sfx('block');
    audio.sfx('cookie');
    block.setTexture('block-used');
    this.tweens.add({ targets: block, y: block.y - 14, duration: 80, yoyo: true });

    const cookie = this.add.image(block.x, block.y - BLOCK_SIZE / 2 - 20, 'cookie').setDepth(6);
    if (pulled) this.pullCookie(cookie);
    else this.tweens.add({ targets: cookie, y: cookie.y - 110, alpha: 0, duration: 520, ease: 'Quad.easeOut', onComplete: () => cookie.destroy() });

    this.blocksHit += 1;
    this.cookies += 1;
    this.counter.setValue(this.cookies);
    this.layout(this.scale.width, this.scale.height);
    bump(this, this.counter.container);
    if (block.getData('fruit')) this.spawnPrize(block, 'strawberry', () => this.eatFruit());
    const { power } = this;
    if (block.getData('power') && power) {
      this.spawnPrize(block, powerKey(this.def.power!), () => {
        power.clock.take();
        power.view.start();
        audio.sfx('power');
      });
    }
    if (this.features.length > 0) for (const f of this.features) f.onBlock?.(this.blockImages.indexOf(block));
  }

  /** La galleta que atrae el electroimán va hasta Rufo, aunque se mueva. */
  private pullCookie(cookie: Phaser.GameObjects.Image): void {
    const { x, y } = cookie;
    const trip = { t: 0 };
    this.tweens.add({
      targets: trip,
      t: 1,
      duration: 420,
      ease: 'Quad.easeIn',
      onUpdate: () => cookie.setPosition(x + (this.fox.x - x) * trip.t, y + (this.fox.y - 70 - y) * trip.t).setScale(1 - 0.5 * trip.t),
      onComplete: () => cookie.destroy(),
    });
  }

  private onGoal(): void {
    if (this.finished) return;
    this.finished = true;
    this.powerStartedAt = -Infinity;
    this.powerWas = 'off';
    this.contacts.clear();
    this.clearGlow();
    this.power?.clock.stop();
    this.power?.view.stop();
    audio.stopMusic(300);
    audio.sfx('goal');
    this.fox.setVelocity(0, Math.min(this.fox.body.velocity.y, 0));
    this.nextHopAt = this.time.now + 120;
    this.controls.read();
    this.updateProgress(1);
    this.time.delayedCall(CELEBRATE_MS, () =>
      goTo(this, 'Quiz', {
        world: this.def.id,
        level: this.level,
        castle: this.castle,
        ambient: this.world.ambient,
        hedgehogs: this.enemyCounts.hedgehog,
        bees: this.enemyCounts.bee,
        cookies: this.cookies,
        blocksHit: this.blocksHit,
        blocksTotal: this.world.blocksTotal,
        cookiesTotal: this.world.blocksTotal + this.challenges.reduce((sum, c) => sum + c.cookieReward(), 0),
      } satisfies QuizData),
    );
  }

  private buildHud(): void {
    this.home = new RoundButton(this, 0, 0, {
      width: 96,
      color: COLORS.white,
      shadowColor: COLORS.shadow,
      icon: 'icon-home',
      iconSize: 48,
      onTap: () => {
        if (!this.finished) goTo(this, 'Map', { world: this.def.id });
      },
    });

    const barW = 300;
    const pillW = barW + 32 + 60;
    const container = this.add.container(0, 0);
    const pill = this.add.graphics();
    pill.fillStyle(COLORS.shadow).fillRoundedRect(-pillW / 2, -36 + 6, pillW, 72, 36);
    pill.fillStyle(COLORS.white).fillRoundedRect(-pillW / 2, -36, pillW, 72, 36);
    const barX = -pillW / 2 + 24;
    pill.fillStyle(0xe3eaf2).fillRoundedRect(barX, -8, barW, 16, 8);
    const fill = this.add.graphics();
    const flag = this.add.image(barX + barW + 34, 0, 'icon-flag').setDisplaySize(44, 44);
    const face = this.add.image(barX, 0, furTexture(this, 'icon-fox-face', session.outfit.color)).setDisplaySize(46, 46);
    container.add([pill, fill, flag, face]);
    bakeGraphics(this, pill, { x: -pillW / 2, y: -36, width: pillW, height: 78 });
    container.setData('barX', barX);
    this.progress = { container, fill, fillW: -1, face, barW };

    this.counter = cookieCounter(this, 0, 0, 0);
    const lalo = drawLalo(this, 32, 140, { goggles: this.def.suit?.goggles });
    this.hudLalo = lalo.list[0] as Phaser.GameObjects.Image;

    for (const obj of [this.home, container, this.counter.container, lalo]) fixToCamera(obj.setDepth(HUD_DEPTH));
    this.updateProgress();
  }

  private updateProgress(force?: number): void {
    const { startX, flagX } = this.world;
    const t = force ?? Phaser.Math.Clamp((this.fox.x - startX) / (flagX - startX), 0, 1);
    const barX = this.progress.container.getData('barX') as number;
    const w = Math.max(16, Math.round(this.progress.barW * t));
    // Solo se redibuja cuando la barra crece o mengua un píxel entero.
    if (w !== this.progress.fillW) {
      this.progress.fillW = w;
      this.progress.fill.clear().fillStyle(COLORS.grass).fillRoundedRect(barX, -8, w, 16, 8);
    }
    this.progress.face.x = barX + this.progress.barW * t;
  }

  /** Ancla el HUD y los controles a los bordes cuando cambia el ancho lógico. */
  private layout(width: number, height: number): void {
    this.home.setPosition(32 + 48, 28 + 48);
    this.progress.container.setPosition(width / 2, 28 + 48);
    this.counter.container.setPosition(width - 32 - this.counter.width / 2, 28 + 48);
    this.controls.layout(width, height);
  }
}

/** Multiplica cada canal de un color por `k` (0 a 1): con `k` bajo, el tinte en modo pantalla aclara poco. */
function scaleColor(color: number, k: number): number {
  const ch = (shift: number): number => Math.round(((color >> shift) & 0xff) * k) << shift;
  return ch(16) | ch(8) | ch(0);
}

/** Mezcla un color hacia el blanco (`t` de 0 a 1). */
function lighten(color: number, t: number): number {
  const ch = (shift: number): number => {
    const c = (color >> shift) & 0xff;
    return Math.round(c + (255 - c) * t) << shift;
  };
  return ch(16) | ch(8) | ch(0);
}
