/**
 * Decoración del fondo de los ambientes y de los mapas, propia y dibujada por código (ver LICENSES.md):
 * plana y sin contornos. Cada textura se pinta al abrir el primer mundo que la usa (`worlds/load-world.ts`).
 */

import Phaser from 'phaser';
import type { DecorTexture } from '../levels/ambients';

interface Painter {
  width: number;
  height: number;
  paint(g: Phaser.GameObjects.Graphics): void;
}

const v = (x: number, y: number): Phaser.Math.Vector2 => new Phaser.Math.Vector2(x, y);

/** Árbol de copa redonda: tronco, copa, su lado claro y dos motas. */
const tree = (dark: number, light: number, accent: number): Painter => ({
  width: 142,
  height: 200,
  paint(g) {
    g.fillStyle(0x9a6a3f).fillRoundedRect(60, 120, 22, 80, 8);
    g.fillStyle(dark).fillCircle(70, 76, 62);
    g.fillStyle(dark).fillCircle(36, 108, 34).fillCircle(106, 104, 34);
    g.fillStyle(light).fillCircle(50, 88, 36);
    g.fillStyle(accent).fillCircle(96, 60, 14).fillCircle(74, 30, 10);
  },
});

const PAINTERS: Readonly<Record<DecorTexture, Painter>> = {
  'decor-tree': tree(0x3fa652, 0x5cc46b, 0x6fd07c),
  'decor-tree-autumn': tree(0xd9772f, 0xf2a94a, 0xffd07a),
  // Mata de flores: arbusto redondeado con flores rosas, blancas y amarillas.
  'decor-flowers': {
    width: 120,
    height: 80,
    paint(g) {
      g.fillStyle(0x4aac55).fillEllipse(60, 52, 116, 52);
      g.fillStyle(0x5fbf63).fillEllipse(44, 44, 60, 34);
      const flowers: [number, number, number][] = [
        [22, 36, 0xff9ec4],
        [46, 22, 0xffffff],
        [70, 30, 0xff9ec4],
        [92, 40, 0xffffff],
        [58, 48, 0xffd23f],
        [34, 52, 0xffffff],
        [84, 56, 0xff9ec4],
      ];
      for (const [x, y, color] of flowers) {
        g.fillStyle(color);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2;
          g.fillCircle(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5);
        }
        g.fillStyle(0xffd23f).fillCircle(x, y, 4);
      }
    },
  },
  // Sol bajo del atardecer: crema pálido con halo, para que el zorro naranja y los bloques
  // amarillos destaquen siempre delante de él.
  'decor-sun': {
    width: 280,
    height: 280,
    paint(g) {
      g.fillStyle(0xfff4e8, 0.3).fillCircle(140, 140, 140);
      g.fillStyle(0xfff0e0, 0.45).fillCircle(140, 140, 116);
      g.fillStyle(0xffe6d2).fillCircle(140, 140, 92);
    },
  },
  // Luna llena suave con un par de manchas.
  'decor-moon': {
    width: 160,
    height: 160,
    paint(g) {
      g.fillStyle(0xfff4d6, 0.25).fillCircle(80, 80, 80);
      g.fillStyle(0xfff4d6).fillCircle(80, 80, 60);
      g.fillStyle(0xf0e2b8).fillCircle(60, 66, 12).fillCircle(98, 96, 9).fillCircle(92, 58, 6);
    },
  },
  // Estrella redondeada de cinco puntas.
  'decor-star': {
    width: 28,
    height: 28,
    paint(g) {
      const pts: Phaser.Math.Vector2[] = [];
      for (let k = 0; k < 10; k++) {
        const r = k % 2 === 0 ? 13 : 6;
        const a = -Math.PI / 2 + (k * Math.PI) / 5;
        pts.push(new Phaser.Math.Vector2(14 + Math.cos(a) * r, 14 + Math.sin(a) * r));
      }
      g.fillStyle(0xfff4d6).fillPoints(pts, true);
      g.fillCircle(14, 14, 5);
    },
  },
  // Madriguera de Rufo en la colina: loma verde con la boca redonda y oscura, una piedra y unas
  // matas (mapa del arcoíris).
  'decor-burrow': {
    width: 220,
    height: 170,
    paint(g) {
      g.fillStyle(0x5cc46b).fillEllipse(110, 118, 220, 150);
      g.fillStyle(0x6fd07c).fillEllipse(84, 96, 120, 70);
      g.fillStyle(0xc98a58).fillEllipse(118, 128, 96, 78);
      g.fillStyle(0x6b4a3a).fillEllipse(118, 136, 70, 60);
      g.fillStyle(0x5cc46b).fillRect(0, 150, 220, 40);
      g.fillStyle(0xa58a74).fillEllipse(176, 148, 34, 22);
      g.fillStyle(0x3fa652).fillCircle(40, 140, 16).fillCircle(56, 134, 12);
      g.fillStyle(0xff9ec4).fillCircle(46, 128, 5);
      g.fillStyle(0xffd23f).fillCircle(186, 108, 5);
    },
  },
  // Palmera: tronco curvo de anillos, copa de hojas alargadas y dos cocos.
  'decor-palm': {
    width: 180,
    height: 250,
    paint(g) {
      for (let k = 0; k < 9; k++) {
        const t = k / 8;
        const x = 62 + 26 * t * t;
        const y = 236 - t * 150;
        g.fillStyle(k % 2 === 0 ? 0xb8875a : 0xa57549).fillEllipse(x, y, 30 - t * 6, 24);
      }
      const crown = { x: 88, y: 84 };
      const fronds: [number, number, number][] = [
        [-2.7, 82, 0x3f9f5a],
        [-2.1, 78, 0x4fb468],
        [-1.4, 70, 0x5cc46b],
        [-0.7, 80, 0x4fb468],
        [-0.1, 84, 0x3f9f5a],
        [0.6, 62, 0x4fb468],
        [2.5, 62, 0x5cc46b],
      ];
      for (const [a, len, color] of fronds) {
        const tip = v(crown.x + Math.cos(a) * len, crown.y + Math.sin(a) * len + len * 0.25);
        const mid = v(crown.x + Math.cos(a) * len * 0.55, crown.y + Math.sin(a) * len * 0.55 - 10);
        const nx = -Math.sin(a) * 13;
        const ny = Math.cos(a) * 13;
        g.fillStyle(color).fillPoints([v(crown.x, crown.y), v(mid.x + nx, mid.y + ny), tip, v(mid.x - nx, mid.y - ny)], true);
      }
      g.fillStyle(0x8a5a32).fillCircle(80, 92, 9).fillCircle(96, 94, 9);
    },
  },
  // Hoja grande de la selva: óvalo con nervio central y nervios laterales claros.
  'decor-leaf': {
    width: 160,
    height: 220,
    paint(g) {
      g.fillStyle(0x2f8f4e).fillRoundedRect(76, 150, 10, 70, 5);
      g.fillStyle(0x3a9f58).fillEllipse(80, 96, 120, 176);
      g.fillStyle(0x56b86c).fillEllipse(70, 90, 70, 130);
      g.lineStyle(5, 0x8fd49a, 0.9).lineBetween(80, 22, 80, 176);
      for (let k = 0; k < 5; k++) {
        const y = 50 + k * 26;
        g.lineStyle(3, 0x8fd49a, 0.7).lineBetween(80, y + 10, 40 + k * 2, y - 8).lineBetween(80, y + 10, 120 - k * 2, y - 8);
      }
    },
  },
  // Liana: cuerda ondulada que cuelga con hojitas.
  'decor-vine': {
    width: 60,
    height: 312,
    paint(g) {
      g.lineStyle(7, 0x5d8a3a);
      g.beginPath();
      for (let y = 0; y <= 300; y += 10) {
        const x = 30 + Math.sin(y / 38) * 10;
        if (y === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.strokePath();
      for (let k = 0; k < 6; k++) {
        const y = 40 + k * 46;
        const x = 30 + Math.sin(y / 38) * 10;
        const side = k % 2 === 0 ? 1 : -1;
        g.fillStyle(k % 2 === 0 ? 0x4fb468 : 0x3f9f5a).fillEllipse(x + side * 14, y + 4, 26, 14);
      }
      g.fillStyle(0x5cc46b).fillCircle(30 + Math.sin(300 / 38) * 10, 300, 10);
    },
  },
  // Pico nevado: montaña redondeada azul grisácea con la cima blanca festoneada.
  'decor-peak': {
    width: 400,
    height: 300,
    paint(g) {
      g.fillStyle(0x9fb4cf).fillPoints([v(0, 300), v(170, 40), v(200, 30), v(230, 40), v(400, 300)], true);
      g.fillStyle(0x8aa2c0).fillPoints([v(200, 30), v(230, 40), v(400, 300), v(250, 300)], true);
      g.fillStyle(0xf7fbff).fillPoints([v(140, 86), v(170, 40), v(200, 30), v(230, 40), v(262, 88)], true);
      for (const [x, r] of [
        [150, 16],
        [178, 18],
        [208, 17],
        [238, 18],
        [256, 12],
      ] as const) {
        g.fillCircle(x, 86, r);
      }
    },
  },
  // Pino nevado: tres pisos redondeados con nieve encima.
  'decor-pine-snow': {
    width: 122,
    height: 206,
    paint(g) {
      g.fillStyle(0x8a6040).fillRoundedRect(52, 170, 18, 36, 6);
      const tiers: [number, number, number][] = [
        [120, 170, 56],
        [82, 132, 46],
        [44, 92, 34],
      ];
      for (const [top, bottom, half] of tiers) {
        g.fillStyle(0x3c8f66).fillPoints([v(61 - half, bottom), v(61, top - 18), v(61 + half, bottom)], true);
        g.fillStyle(0x3c8f66).fillEllipse(61, bottom - 2, half * 2, 16);
        g.fillStyle(0xf7fbff).fillEllipse(61, top - 4, half * 0.9, 18);
        g.fillStyle(0xf7fbff).fillEllipse(61 - half * 0.5, bottom - 8, half * 0.7, 12);
        g.fillStyle(0xf7fbff).fillEllipse(61 + half * 0.5, bottom - 8, half * 0.7, 12);
      }
      g.fillStyle(0xf7fbff).fillCircle(61, 22, 10);
    },
  },
  // Copo de nieve: un punto blanco suave (se escala al usarlo).
  'decor-flake': {
    width: 20,
    height: 20,
    paint(g) {
      g.fillStyle(0xffffff, 0.5).fillCircle(10, 10, 10);
      g.fillStyle(0xffffff).fillCircle(10, 10, 6);
    },
  },
  // Cactus redondeado sin pinchos: tronco y dos brazos con las puntas redondas, verde apagado.
  'decor-cactus': {
    width: 134,
    height: 212,
    paint(g) {
      const cactus = 0x7fae76;
      const cactusLight = 0x95c08a;
      g.fillStyle(cactus).fillRoundedRect(46, 20, 40, 190, 20);
      g.fillStyle(cactus).fillRoundedRect(10, 76, 28, 74, 14).fillRoundedRect(10, 128, 50, 24, 12);
      g.fillStyle(cactus).fillRoundedRect(96, 50, 28, 70, 14).fillRoundedRect(72, 98, 52, 24, 12);
      g.fillStyle(cactusLight).fillRoundedRect(56, 32, 10, 160, 5);
    },
  },
  // Arcoíris: seis bandas pastel en semicírculo, de fuera adentro. Al doble de resolución para que el
  // arco grande del nivel 12 (`horizon-rainbow.ts`) se vea nítido; las miniaturas lo reducen.
  'decor-rainbow': {
    width: 1200,
    height: 624,
    paint(g) {
      const bands = [0xff9b93, 0xffc27a, 0xffe58a, 0x9fdc8f, 0x8fc7f2, 0xb9a6ee];
      bands.forEach((color, k) => {
        g.lineStyle(44, color).beginPath();
        g.arc(600, 600, 560 - k * 44, Math.PI, 0, false);
        g.strokePath();
      });
    },
  },
  // Helecho: frondas que salen de la base y se curvan hacia fuera, cada una con foliolos a los dos lados.
  'decor-fern': {
    width: 220,
    height: 190,
    paint(g) {
      const fronds: [number, number, number][] = [
        [-2.3, 100, 0x2f6b48],
        [-1.95, 130, 0x3d7d55],
        [-1.57, 150, 0x4f8f62],
        [-1.2, 130, 0x3d7d55],
        [-0.85, 100, 0x2f6b48],
      ];
      for (const [a, len, color] of fronds) {
        g.fillStyle(color);
        const side = Math.sign(a + Math.PI / 2);
        for (let k = 0; k <= 14; k++) {
          const t = k / 14;
          const bend = a + side * t * 0.35;
          const p = v(110 + Math.cos(bend) * len * t, 182 + Math.sin(bend) * len * t);
          const dir = v(Math.cos(bend), Math.sin(bend));
          const nrm = v(-dir.y, dir.x);
          const leaf = 26 * (1 - t * 0.75);
          for (const s of [1, -1]) {
            const tip = v(p.x + nrm.x * leaf * s + dir.x * leaf * 0.5, p.y + nrm.y * leaf * s + dir.y * leaf * 0.5);
            g.fillPoints([v(p.x - dir.x * 5, p.y - dir.y * 5), tip, v(p.x + dir.x * 5, p.y + dir.y * 5)], true);
          }
          g.fillCircle(p.x, p.y, 2.5);
        }
      }
    },
  },
  // Columna en ruinas: basa, fuste con estrías y la parte de arriba rota, con un grabado ámbar apagado.
  'decor-column': {
    width: 140,
    height: 260,
    paint(g) {
      g.fillStyle(0x6f6a60).fillRoundedRect(10, 232, 120, 26, 6);
      g.fillStyle(0x8a8578).fillRoundedRect(14, 228, 112, 14, 6);
      g.fillStyle(0x7c776c).fillPoints([v(30, 232), v(30, 60), v(52, 44), v(70, 58), v(88, 30), v(110, 52), v(110, 232)], true);
      g.fillStyle(0x9d988a).fillPoints([v(30, 232), v(30, 60), v(52, 44), v(60, 50), v(60, 232)], true);
      g.fillStyle(0x6f6a60);
      for (const x of [44, 72, 96]) g.fillRect(x, 70, 4, 156);
      g.fillStyle(0xc99a4a, 0.75).fillCircle(70, 140, 13);
      g.fillStyle(0x7c776c).fillCircle(70, 140, 7);
    },
  },
  // Columnas de basalto: prismas de alturas distintas con la cara de arriba hexagonal y más clara.
  'decor-basalt': {
    width: 220,
    height: 260,
    paint(g) {
      const prisms: [number, number][] = [
        [30, 120],
        [72, 60],
        [114, 96],
        [156, 30],
        [196, 140],
      ];
      for (const [cx, top] of prisms) {
        g.fillStyle(0x2f2d35).fillRect(cx - 20, top + 6, 20, 260 - top);
        g.fillStyle(0x3f3c46).fillRect(cx, top + 6, 20, 260 - top);
        g.fillStyle(0x56525e).fillPoints([v(cx - 20, top + 6), v(cx - 10, top), v(cx + 10, top), v(cx + 20, top + 6), v(cx + 10, top + 12), v(cx - 10, top + 12)], true);
      }
    },
  },
  // Cristales: prismas alargados de punta afilada, violetas y uno ámbar.
  'decor-crystal': {
    width: 160,
    height: 206,
    paint(g) {
      const crystals: [number, number, number, number, number][] = [
        [40, 120, -0.35, 0x7a5ab8, 0xa98ae0],
        [118, 110, 0.3, 0x7a5ab8, 0xa98ae0],
        [80, 180, 0, 0x8a6ad0, 0xc0a6f4],
        [56, 80, -0.7, 0xc98a2a, 0xf3b23a],
      ];
      for (const [x, len, a, dark, light] of crystals) {
        const dx = Math.sin(a);
        const dy = -Math.cos(a);
        const nx = -dy * 16;
        const ny = dx * 16;
        const base = v(x, 196);
        const shoulder = v(x + dx * (len - 30), 196 + dy * (len - 30));
        const tip = v(x + dx * len, 196 + dy * len);
        g.fillStyle(dark).fillPoints([v(base.x - nx, base.y - ny), v(shoulder.x - nx, shoulder.y - ny), tip, v(shoulder.x + nx, shoulder.y + ny), v(base.x + nx, base.y + ny)], true);
        g.fillStyle(light).fillPoints([v(base.x - nx, base.y - ny), v(shoulder.x - nx, shoulder.y - ny), tip, shoulder, base], true);
      }
      g.fillStyle(0x3a3258).fillEllipse(80, 196, 150, 18);
    },
  },
  // Géiser: montículo de barro con su boca y una columna de vapor de bolas blancas.
  'decor-geyser': {
    width: 120,
    height: 204,
    paint(g) {
      g.fillStyle(0xffffff, 0.55);
      for (const [x, y, r] of [
        [60, 40, 26],
        [44, 70, 22],
        [72, 92, 24],
        [56, 124, 20],
        [64, 150, 16],
      ] as const) {
        g.fillCircle(x, y, r);
      }
      g.fillStyle(0x6a5a46).fillEllipse(60, 186, 116, 34);
      g.fillStyle(0x7e6c54).fillEllipse(60, 178, 90, 22);
      g.fillStyle(0x3e332b).fillEllipse(60, 176, 34, 10);
    },
  },
  // El gran volcán: cono de basalto con la cara de sombra, el borde del cráter que brilla y regueros de lava.
  'decor-volcano': {
    width: 900,
    height: 460,
    paint(g) {
      g.fillStyle(0x4a4552).fillPoints([v(0, 460), v(360, 70), v(540, 70), v(900, 460)], true);
      g.fillStyle(0x3a3642).fillPoints([v(450, 70), v(540, 70), v(900, 460), v(560, 460)], true);
      g.fillStyle(0xff9b4a).fillEllipse(450, 72, 190, 22);
      g.fillStyle(0xffc27a).fillEllipse(450, 70, 120, 10);
      g.fillStyle(0xe8642c, 0.85);
      g.fillPoints([v(400, 76), v(416, 76), v(380, 200), v(392, 260), v(370, 262), v(362, 200)], true);
      g.fillPoints([v(500, 76), v(514, 76), v(540, 170), v(530, 230), v(518, 226), v(524, 170)], true);
    },
  },
  // Brasa y luciérnaga: puntos de luz con halo.
  'decor-ember': {
    width: 16,
    height: 16,
    paint(g) {
      g.fillStyle(0xff9b4a, 0.4).fillCircle(8, 8, 8);
      g.fillStyle(0xffc27a).fillCircle(8, 8, 4);
    },
  },
  'decor-firefly': {
    width: 20,
    height: 20,
    paint(g) {
      g.fillStyle(0xe8f59a, 0.35).fillCircle(10, 10, 10);
      g.fillStyle(0xf4ffc0).fillCircle(10, 10, 4);
    },
  },
};

/** Crea la textura `key`. */
export function paintDecor(scene: Phaser.Scene, key: DecorTexture): void {
  const { width, height, paint } = PAINTERS[key];
  const g = scene.make.graphics({}, false);
  paint(g);
  g.generateTexture(key, width, height);
  g.destroy();
}
