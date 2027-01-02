import Phaser from 'phaser';
import { audio } from './game/audio/audio-engine';
import { fitWidth, GAME_H } from './game/config';
import { GRAVITY } from './game/level-course';
import { AlbumScene } from './game/scenes/AlbumScene';
import { BootScene } from './game/scenes/BootScene';
import { DenScene } from './game/scenes/DenScene';
import { LevelCompleteScene } from './game/scenes/LevelCompleteScene';
import { LevelScene } from './game/scenes/LevelScene';
import { MapScene } from './game/scenes/MapScene';
import { NewProfileScene } from './game/scenes/NewProfileScene';
import { ProfilesScene } from './game/scenes/ProfilesScene';
import { QuizScene } from './game/scenes/QuizScene';
import { TitleScene } from './game/scenes/TitleScene';
import { WardrobeScene } from './game/scenes/WardrobeScene';
import { fixTexturePick } from './game/ui/texture-pick';

fixTexturePick(Phaser.Renderer.WebGL.WebGLRenderer.prototype);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: fitWidth(window.innerWidth, window.innerHeight),
  height: GAME_H,
  backgroundColor: '#8FD3FF',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: GRAVITY }, fixedStep: false, debug: false } },
  input: { activePointers: 4 },
  scene: [BootScene, TitleScene, ProfilesScene, NewProfileScene, MapScene, LevelScene, QuizScene, LevelCompleteScene, WardrobeScene, AlbumScene, DenScene],
});

// Solo en desarrollo: acceso desde la consola para probar.
if (import.meta.env.DEV) {
  Object.assign(window, { __game: game, __audio: audio });
  void import('./game/challenges/pieces/example/dev').then((m) => m.installPieces(game));
  void import('./game/enemies/motions/example/dev').then((m) => m.installEnemies(game));
  void import('./game/ui/quiz/example/dev').then((m) => m.installSkills(game));
}

// Alto lógico fijo de 720 y ancho según la proporción de la pantalla: sin bandas al girar.
function refit(): void {
  const w = fitWidth(window.innerWidth, window.innerHeight);
  if (w !== game.scale.gameSize.width) game.scale.setGameSize(w, GAME_H);
}
window.addEventListener('resize', refit);
// En iOS las medidas finales llegan un poco después del giro.
window.addEventListener('orientationchange', () => setTimeout(refit, 300));
