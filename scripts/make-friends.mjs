/**
 * Dibuja a los amigos escondidos: un SVG de 120×120 por amigo en `public/assets/svg/friends/<mundo>/`. Cada
 * animal se compone con piezas comunes (cuadrúpedo, ave, reptil) y sus rasgos. Mira a la derecha, con los
 * pies en y = 114. En los mundos 1 a 3 llevan sonrisa y coloretes; desde el 4, no (`docs/PLAN-MUNDOS.md`).
 *
 * Uso: node scripts/make-friends.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets', 'svg', 'friends');
const INK = '#2B2340';
const BLUSH = '#FF8F8F';
const FEET = 114;

const n = (v) => +v.toFixed(1);
const el = (cx, cy, rx, ry, f, rot = 0) => `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}"${rot ? ` transform="rotate(${rot} ${n(cx)} ${n(cy)})"` : ''}/>`;
const ci = (x, y, r, f) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"/>`;
const re = (x, y, w, h, r, f) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}"/>`;
const pa = (d, f) => `<path d="${d}" fill="${f}"/>`;
const li = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const eye = (x, y, r = 4.2) => ci(x, y, r, INK) + ci(x + r * 0.35, y - r * 0.4, r * 0.36, '#FFFFFF');
const smile = (x, y, w = 5) => li(`M${n(x - w)} ${n(y)}q${w} ${n(w * 0.9)} ${2 * w} 0`, INK, 2);
/** Sonrisa y colorete, solo en los mundos 1 a 3. */
const cheer = (cute, x, y, bx, by, w) => (cute ? el(bx, by, 4.6, 3.2, BLUSH) + smile(x, y, w) : '');

/** Orejas: `x`, `y` es lo alto de la cabeza y `r`, su radio. */
const EARS = {
  none: () => '',
  round: (x, y, r, c, i) => ci(x - r * 0.72, y + r * 0.22, r * 0.38, c) + ci(x + r * 0.5, y + r * 0.1, r * 0.38, c) + ci(x + r * 0.5, y + r * 0.14, r * 0.2, i),
  point: (x, y, r, c, i) =>
    pa(`M${n(x - r * 0.95)} ${n(y + r * 0.6)}L${n(x - r * 0.75)} ${n(y - r * 0.5)}L${n(x - r * 0.05)} ${n(y + r * 0.15)}Z`, c) +
    pa(`M${n(x + r * 0.05)} ${n(y + r * 0.15)}L${n(x + r * 0.6)} ${n(y - r * 0.5)}L${n(x + r * 0.88)} ${n(y + r * 0.55)}Z`, c) +
    pa(`M${n(x + r * 0.3)} ${n(y + r * 0.1)}L${n(x + r * 0.56)} ${n(y - r * 0.2)}L${n(x + r * 0.7)} ${n(y + r * 0.3)}Z`, i),
  long: (x, y, r, c, i) => el(x - r * 0.45, y - r * 0.75, r * 0.27, r * 1.05, c, -14) + el(x + r * 0.2, y - r * 0.8, r * 0.27, r * 1.05, c, 6) + el(x + r * 0.2, y - r * 0.75, r * 0.13, r * 0.75, i, 6),
  tall: (x, y, r, c, i) => el(x - r * 0.45, y - r * 0.2, r * 0.22, r * 0.62, c, -18) + el(x + r * 0.15, y - r * 0.25, r * 0.22, r * 0.62, c, 4) + el(x + r * 0.15, y - r * 0.2, r * 0.1, r * 0.4, i, 4),
  side: (x, y, r, c) => el(x - r * 0.95, y + r * 0.6, r * 0.5, r * 0.24, c, 20),
};
const TAILS = {
  none: () => '',
  puff: (x, y, c) => ci(x - 3, y - 2, 8, c),
  thin: (x, y, c) => li(`M${x + 4} ${y}q-16 2 -16 18`, c, 4.5) + ci(x - 12, y + 20, 4.5, c),
  up: (x, y, c) => li(`M${x + 5} ${y + 2}q-20 0 -15 -28q2 -8 9 -6`, c, 7),
  bushy: (x, y, c) => el(x - 9, y + 4, 17, 8.5, c, -24),
  short: (x, y, c) => el(x - 2, y - 2, 8, 4.5, c, 30),
  horse: (x, y, c) => pa(`M${x + 6} ${y - 4}q-22 -2 -20 36q8 -4 11 -14q6 -8 9 -16z`, c),
  curl: (x, y, c) => li(`M${x + 4} ${y}q-18 4 -18 -12q0 -10 8 -9`, c, 3.5),
};

/** Cuadrúpedo de perfil. */
function quad(o) {
  const { c, b = c, d, cute = true, w = 56, h = 36, leg = 20, legW = 10, r = 20, hx = 8, hy = -6, snout = 0.5, ears = 'round', tail = 'short', tailC = c, hoof, inner = BLUSH, nose = INK } = o;
  const cx = o.cx ?? 50;
  const cy = FEET - leg - h / 2 + 4;
  const x = cx + w / 2 + hx;
  const y = cy - h / 2 + hy;
  const g = { cx, cy, w, h, x, y, r };
  const legs = (xs, f) => xs.map((lx) => re(lx - legW / 2, cy, legW, FEET - cy, legW / 2, f) + (hoof ? re(lx - legW / 2, FEET - 7, legW, 7, 3, hoof) : '')).join('');
  const neckW = o.neckW ?? r * 1.3;
  return [
    o.behind?.(g) ?? '',
    TAILS[tail](cx - w / 2, cy - h * 0.2, tailC),
    legs([cx - w * 0.22, cx + w * 0.36], d),
    o.neck === false ? '' : li(`M${n(cx + w * 0.3)} ${n(cy)}L${n(x - r * 0.15)} ${n(y + r * 0.2)}`, c, n(neckW)),
    el(cx, cy, w / 2, h / 2, c),
    b === c ? '' : el(cx + 2, cy + h * 0.24, w * 0.34, h * 0.22, b),
    legs([cx - w * 0.34, cx + w * 0.24], c),
    o.body?.(g) ?? '',
    EARS[ears](x, y - r, r, o.earC ?? c, inner),
    o.back?.(g) ?? '',
    el(x, y, r, r * 0.94, c),
    el(x + r * 0.7, y + r * 0.3, r * snout, r * snout * 0.78, o.snoutC ?? b),
    el(x + r * (0.62 + snout), y + r * 0.16, r * 0.15, r * 0.12, nose),
    o.face?.(g) ?? '',
    eye(x + r * 0.3, y - r * 0.14, o.eye ?? Math.max(3, r * 0.2)),
    cheer(cute, x + r * 0.78, y + r * 0.5, x - r * 0.05, y + r * 0.34, r * 0.2),
    o.front?.(g) ?? '',
  ].join('');
}

/** Ave de perfil. */
function bird(o) {
  const { c, b = '#FFFFFF', wing = c, d = '#F0A03C', cute = true, w = 50, h = 42, leg = 14, r = 17, hx = -2, hy = -10, beak = [14, 9], beakC = d, tail = [22, 12] } = o;
  const cx = o.cx ?? 52;
  const cy = FEET - leg - h / 2 + 2;
  const x = cx + w / 2 + hx;
  const y = cy - h / 2 + hy;
  const g = { cx, cy, w, h, x, y, r };
  const foot = (fx) => (leg < 4 ? '' : li(`M${fx} ${n(cy + h * 0.35)}V${FEET - 3}M${fx - 3} ${FEET - 2}h11`, o.legC ?? d, 4));
  return [
    o.behind?.(g) ?? '',
    pa(`M${n(cx - w * 0.3)} ${n(cy - h * 0.18)}L${n(cx - w / 2 - tail[0])} ${n(cy - tail[1])}L${n(cx - w / 2 - tail[0] * 0.75)} ${n(cy + 6)}L${n(cx - w * 0.2)} ${n(cy + h * 0.3)}Z`, o.tailC ?? wing),
    foot(cx - 7) + foot(cx + 7),
    o.curve ? li(o.curve(g), c, o.neckW ?? 11) : li(`M${n(cx + w * 0.22)} ${n(cy)}L${n(x)} ${n(y)}`, c, r * 1.3),
    el(cx, cy, w / 2, h / 2, c, o.tilt ?? -8),
    el(cx + w * 0.12, cy + h * 0.2, w * 0.32, h * 0.27, b),
    el(cx - w * 0.1, cy - h * 0.02, w * 0.34, h * 0.28, wing, 14),
    o.back?.(g) ?? '',
    pa(`M${n(x + r * 0.7)} ${n(y - beak[1] / 2)}L${n(x + r * 0.7 + beak[0])} ${n(y + 2 + (o.drop ?? 0))}L${n(x + r * 0.6)} ${n(y + beak[1] / 2 + 2)}Z`, beakC),
    ci(x, y, r, o.headC ?? c),
    o.face?.(g) ?? '',
    eye(x + r * 0.3, y - r * 0.16, o.eye ?? Math.max(2.6, r * 0.22)),
    cute ? el(x - r * 0.02, y + r * 0.42, 4.2, 3, BLUSH) : '',
    o.front?.(g) ?? '',
  ].join('');
}

/** Dinosaurio o reptil: lomo redondo, cola larga y cuello. */
function dino(o) {
  const { c, b, d, w = 54, h = 34, leg = 18, r = 15, neck = [20, -22], neckW = 15, tail = 'M34 82Q14 84 6 66', tailW = 13, snout = 0.62, legW = 12 } = o;
  const cx = o.cx ?? 54;
  const cy = FEET - leg - h / 2 + 4;
  const x = cx + w * 0.38 + neck[0];
  const y = cy + neck[1];
  const g = { cx, cy, w, h, x, y, r };
  const legs = (xs, f) => xs.map((lx) => re(lx - legW / 2, cy, legW, FEET - cy, 5, f)).join('');
  return [
    o.behind?.(g) ?? '',
    li(tail, c, tailW),
    o.biped ? '' : legs([cx - w * 0.16, cx + w * 0.36], d),
    li(`M${n(cx + w * 0.26)} ${n(cy)}Q${n(cx + w * 0.38 + neck[0] * 0.5)} ${n(cy)} ${n(x - 2)} ${n(y)}`, c, neckW),
    el(cx, cy, w / 2, h / 2, c),
    el(cx + 3, cy + h * 0.25, w * 0.34, h * 0.2, b),
    o.biped ? legs([cx - 8, cx + 8], d) + re(cx - 10, FEET - 7, 20, 7, 3.5, c) + re(cx + 6, FEET - 7, 20, 7, 3.5, d) : legs([cx - w * 0.3, cx + w * 0.22], c),
    o.body?.(g) ?? '',
    o.back?.(g) ?? '',
    el(x, y, r, r * 0.92, c),
    el(x + r * 0.72, y + r * 0.26, r * snout, r * snout * 0.72, o.snoutC ?? c),
    o.face?.(g) ?? '',
    ci(x + r * (0.62 + snout), y + r * 0.1, 1.5, INK),
    eye(x + r * 0.2, y - r * 0.16, 3.8),
    cheer(true, x + r * 0.8, y + r * 0.52, x - r * 0.1, y + r * 0.42, 3.4),
    o.front?.(g) ?? '',
  ].join('');
}

const plates = (pts, f) => pts.map(([x, y, s, a = 0]) => `<path d="M${n(x - s * 0.6)} ${n(y)}L${n(x)} ${n(y - s * 1.5)}L${n(x + s * 0.6)} ${n(y)}Z" fill="${f}"${a ? ` transform="rotate(${a} ${n(x)} ${n(y)})"` : ''}/>`).join('');
const spots = (pts, f) => pts.map(([x, y, rx, ry = rx]) => el(x, y, rx, ry, f)).join('');
const whiskers = ({ x, y, r }, c = '#FFFFFF') => li(`M${n(x + r * 0.7)} ${n(y + r * 0.45)}l${n(r * 0.7)} 3M${n(x + r * 0.7)} ${n(y + r * 0.3)}l${n(r * 0.75)} -1`, c, 1.3);

const WORLDS = {
  arcoiris: {
    conejo: quad({ c: '#F4EBDD', b: '#FFFFFF', d: '#DCCDB8', w: 48, h: 40, leg: 14, r: 21, hx: 2, hy: -10, ears: 'long', tail: 'puff', tailC: '#FFFFFF', snout: 0.38, nose: BLUSH }),
    mariposa:
      el(40, 46, 27, 24, '#B48CF2', -24) + el(44, 84, 20, 18, '#FF9EC4', 20) + el(82, 46, 27, 24, '#B48CF2', 24) + el(78, 84, 20, 18, '#FF9EC4', -20) +
      spots([[36, 44, 11], [86, 44, 11], [42, 86, 7], [80, 86, 7]], '#FFE48A') + li('M56 34Q50 18 42 18M66 34Q72 18 80 18', INK, 3) + ci(42, 18, 4, INK) + ci(80, 18, 4, INK) +
      el(61, 72, 9, 32, '#6B4E9E') + ci(61, 42, 14, '#8A68C4') + eye(56, 40, 3.4) + eye(67, 40, 3.4) + el(51, 47, 3, 2.2, BLUSH) + el(71, 47, 3, 2.2, BLUSH) + smile(61, 47, 3.4),
    ardilla: quad({
      c: '#C9733C', b: '#FBE3C8', d: '#A65A2B', w: 42, h: 40, leg: 12, r: 19, cx: 56, hx: 0, hy: -10, ears: 'point', tail: 'none', snout: 0.4,
      behind: () => pa('M44 104C8 108 2 70 18 50C26 38 46 40 42 56C34 54 28 62 32 72C36 82 48 84 50 94Z', '#E0894C') + li('M42 98C18 96 12 74 24 58', '#F6B27C', 5),
      front: () => el(82, 92, 7, 8, '#8A5A34') + el(82, 86, 8, 4.5, '#5F3C20'),
    }),
    raton: quad({ c: '#B9BCC8', b: '#F1F1F6', d: '#989CAB', w: 48, h: 36, leg: 10, legW: 8, r: 18, hx: 2, hy: -2, ears: 'none', tail: 'curl', tailC: '#F2A9B5', snout: 0.46, nose: BLUSH, back: ({ x, y }) => ci(x - 15, y - 15, 13, '#B9BCC8') + ci(x - 15, y - 15, 8, '#F7BFC8') + ci(x + 8, y - 18, 12, '#B9BCC8') + ci(x + 8, y - 17, 7, '#F7BFC8') }),
    mariquita:
      li('M84 58Q92 40 102 40M78 54Q80 36 88 30', INK, 3) + ci(102, 40, 3.6, INK) + ci(88, 30, 3.6, INK) + li('M34 100v10M54 104v8M74 100v10', INK, 5) +
      ci(86, 76, 20, '#3B3152') + pa('M12 102A38 46 0 0 1 88 102Z', '#F0503F') + li('M50 58V100', '#3B3152', 3.5) + spots([[32, 78, 7], [66, 74, 7], [38, 96, 5], [66, 95, 5]], '#3B3152') +
      ci(92, 74, 7.5, '#FFFFFF') + ci(94, 74, 4.4, INK) + ci(95.4, 72, 1.5, '#FFFFFF') + el(90, 87, 4, 2.8, BLUSH) + li('M95 87q4 3 7 0', '#FFFFFF', 2),
    luciernaga:
      ci(36, 82, 32, '#FFF3A6') + ci(36, 82, 23, '#FFE25E') + el(52, 50, 11, 26, '#DDF1FB', -38) + el(70, 46, 11, 27, '#EAF7FE', -8) + li('M88 46Q92 28 102 26M80 44Q80 26 88 20', INK, 3) + ci(102, 26, 3.4, INK) + ci(88, 20, 3.4, INK) +
      el(40, 84, 22, 15, '#FFD23F', -18) + el(62, 74, 18, 14, '#6B4A3A', -18) + ci(84, 62, 18, '#8A6048') + eye(90, 59, 4) + el(82, 70, 4, 2.8, BLUSH) + smile(91, 68, 4),
    'cangrejo-ermitano':
      li('M74 98l10 14M62 102l4 11M88 94l14 14', '#D9583F', 6) + pa('M14 104C6 64 34 36 58 46C84 56 86 92 70 106Z', '#F3C58F') + li('M26 100C22 74 36 56 54 62C68 68 66 86 54 88C46 88 44 78 52 76', '#C98A4E', 6) +
      li('M84 76L84 58M94 76L98 60', '#F0705A', 5) + el(88, 88, 20, 16, '#F0705A') + ci(84, 54, 7.5, '#FFFFFF') + ci(98, 56, 7.5, '#FFFFFF') + ci(86, 54, 4, INK) + ci(100, 56, 4, INK) + smile(94, 90, 5) + el(82, 92, 4, 2.8, BLUSH) +
      ci(108, 92, 10, '#F0705A') + pa('M106 92L120 82L118 96Z', '#FFFFFF') + li('M110 84q6 -6 6 -10', '#F0705A', 5),
    loro: bird({ c: '#EF5B4C', b: '#FFD23F', wing: '#3E9BE0', d: '#6B5A55', r: 20, w: 46, h: 50, leg: 10, tail: [22, -24], tailC: '#3FA652', beak: [15, 16], beakC: '#4B4058', drop: 8, face: ({ x, y }) => el(x + 7, y - 1, 11, 10, '#FFFFFF') }),
    cabra: quad({
      c: '#F5F1EA', b: '#FFFFFF', d: '#D8CFC2', hoof: '#6B5A55', w: 52, h: 34, leg: 28, legW: 9, r: 17, hx: 8, hy: -12, ears: 'side', tail: 'short', snout: 0.55, snoutC: '#E8DCCB',
      back: ({ x, y }) => li(`M${n(x - 2)} ${n(y - 13)}q-2 -18 -18 -18`, '#A58B6C', 6) + li(`M${n(x + 6)} ${n(y - 13)}q2 -18 -10 -22`, '#C2A584', 6),
      front: ({ x, y }) => pa(`M${n(x + 8)} ${n(y + 13)}l10 0l-6 14z`, '#D8CFC2'),
    }),
    pinguino:
      el(46, 110, 13, 6, '#F0A03C') + el(74, 110, 13, 6, '#F0A03C') + el(60, 72, 34, 42, '#3D4A6B') + el(60, 80, 24, 32, '#FFFFFF') + ci(60, 40, 27, '#3D4A6B') + el(50, 43, 13, 14, '#FFFFFF') + el(70, 43, 13, 14, '#FFFFFF') +
      el(26, 76, 8, 22, '#2F3A58', 18) + el(94, 76, 8, 22, '#2F3A58', -18) + eye(51, 41, 4.4) + eye(69, 41, 4.4) + pa('M53 48h14l-7 10z', '#F0A03C') + el(42, 52, 4.4, 3, BLUSH) + el(78, 52, 4.4, 3, BLUSH),
    lagartija:
      li('M26 92Q4 94 8 74Q12 60 26 66', '#7CC66A', 9) + li('M44 92l-10 18M72 92l-8 18', '#5BA64E', 8) + el(56, 88, 32, 14, '#7CC66A') + el(60, 94, 24, 7, '#DFF2B8') + li('M54 92l6 18M80 90l8 20', '#7CC66A', 8) +
      spots([[36, 82, 4], [50, 79, 4.6], [66, 80, 4]], '#4F9F55') + el(92, 74, 22, 15, '#7CC66A', -10) + ci(88, 62, 9, '#7CC66A') + eye(90, 61, 5) + el(84, 78, 4.4, 3, BLUSH) + li('M94 80q9 3 16 -5', INK, 2.2),
    oveja: quad({
      c: '#5A4B52', b: '#5A4B52', d: '#463A41', w: 50, h: 34, leg: 24, legW: 9, r: 16, hx: 8, hy: 0, ears: 'side', tail: 'none', snout: 0.5, snoutC: '#6E5D65', neck: false, nose: '#2B2340',
      body: ({ cx, cy }) => [[-24, 2, 14], [-14, -14, 15], [4, -18, 16], [20, -10, 15], [22, 6, 13], [4, 10, 17], [-12, 10, 15], [0, -2, 20]].map(([dx, dy, r]) => ci(cx + dx, cy + dy, r, '#FFFFFF')).join(''),
      face: ({ x, y, r }) => ci(x + r * 0.3, y - r * 0.14, 5.6, '#FFFFFF'),
      front: ({ x, y }) => ci(x - 6, y - 14, 9, '#FFFFFF') + ci(x + 5, y - 16, 8, '#FFFFFF'),
    }),
  },
  rio: {
    nutria: quad({ c: '#9A6B4A', b: '#E9CDAE', d: '#7C5338', w: 62, h: 32, leg: 10, legW: 11, r: 19, hx: 0, hy: -10, ears: 'round', tail: 'none', snout: 0.5, behind: () => pa('M34 84Q8 84 2 108Q24 112 44 98Z', '#8A5E40'), front: whiskers }),
    pato: bird({ c: '#FFD23F', b: '#FFE88F', wing: '#F5B82E', d: '#F28A2E', w: 54, h: 40, leg: 12, r: 20, hy: -12, beak: [17, 11], tail: [12, 16] }),
    mapache: quad({
      c: '#9AA0AE', b: '#D5D8E0', d: '#7A8090', w: 50, h: 36, leg: 14, legW: 10, r: 20, hx: 2, hy: -8, ears: 'round', tail: 'none', snout: 0.44, inner: '#E6E8EE',
      behind: () => li('M30 88Q4 90 10 58', '#9AA0AE', 17) + li('M20 86l-4 7M10 76l-9 2M8 64l-7 -3', '#4B4F5E', 7),
      face: ({ x, y }) => el(x + 3, y - 1, 15, 7.5, '#4B4F5E', 8) + ci(x + 6, y - 3, 6, '#FFFFFF'),
    }),
    castor: quad({
      c: '#8A5A3C', b: '#C79468', d: '#6E452C', w: 50, h: 42, leg: 10, legW: 12, r: 21, hx: 0, hy: -6, ears: 'round', tail: 'none', snout: 0.48,
      behind: () => el(16, 98, 20, 9, '#5A3B2A', -14) + li('M6 100l20 -6M10 106l18 -6', '#7C5740', 2),
      front: ({ x, y, r }) => re(x + r * 0.6, y + r * 0.62, 9, 9, 2, '#FFFFFF') + li(`M${n(x + r * 0.6 + 4.5)} ${n(y + r * 0.66)}v7`, '#C9CEDA', 1.3),
    }),
    libelula:
      el(38, 44, 32, 9, '#CDEBFA', 24) + el(76, 36, 32, 9, '#E2F4FC', -52) + el(34, 66, 26, 8, '#CDEBFA', -6) + el(64, 34, 28, 8, '#E2F4FC', -84) +
      li('M70 70L12 100', '#3FA8A0', 10) + li('M36 84l5 8M22 92l4 7', '#2E8780', 3) + el(72, 68, 17, 12, '#4FC0B6', -26) + ci(92, 54, 17, '#5CD0C5') + eye(96, 50, 5.4) + el(88, 62, 4, 2.8, BLUSH) + smile(99, 60, 4),
    cisne:
      pa('M14 74Q4 62 6 50Q24 58 34 72Z', '#FFFFFF') + el(50, 88, 42, 24, '#FFFFFF') + li('M80 88Q104 70 88 50Q78 38 88 28', '#FFFFFF', 14) + el(44, 82, 28, 15, '#E6EDF6', 12) + el(38, 78, 20, 9, '#FFFFFF', 12) +
      ci(90, 28, 14, '#FFFFFF') + pa('M100 22L120 32L100 36Z', '#F28A2E') + pa('M98 21l8 4l-7 8z', INK) + eye(92, 25, 3.6) + el(88, 34, 3.8, 2.6, BLUSH),
    garza: bird({ c: '#A9BBD0', b: '#E8EFF7', wing: '#7F96B2', d: '#E0A04A', w: 44, h: 30, leg: 38, r: 11, hx: 8, hy: -28, beak: [24, 7], tail: [14, -4], tilt: -14, neckW: 9, curve: ({ cx, cy, x, y }) => `M${cx + 14} ${n(cy)}Q${cx + 40} ${n(cy - 10)} ${n(x - 4)} ${n(y + 16)}Q${n(x - 12)} ${n(y + 6)} ${n(x)} ${n(y)}`, back: ({ x, y }) => li(`M${n(x - 2)} ${n(y - 7)}q-14 -2 -20 6`, '#4B5A73', 3.5) }),
    triton:
      li('M34 92Q10 100 6 78', '#F28A4A', 11) + li('M42 94l-8 16M74 94l-6 16', '#D9703A', 8) + el(56, 88, 30, 13, '#F28A4A') + el(58, 95, 24, 6, '#FFD9A0') + li('M52 94l6 16M82 92l8 18', '#F28A4A', 8) + plates([[36, 80, 6], [46, 77, 7], [56, 76, 7], [66, 77, 6]], '#FFC24F') +
      spots([[40, 88, 3], [52, 84, 3.4], [66, 87, 3]], '#C95A2C') + el(92, 80, 20, 15, '#F28A4A') + eye(96, 74, 4.8) + el(88, 84, 4.2, 3, BLUSH) + li('M94 87q8 3 14 -3', INK, 2.2),
    vaca: quad({
      c: '#FFFFFF', d: '#DAD6DE', hoof: '#5A4B52', w: 60, h: 40, leg: 24, legW: 11, r: 19, hx: 6, hy: -2, ears: 'side', tail: 'thin', tailC: '#4B4058', snout: 0.56, snoutC: '#F7BFC8', nose: '#C77F8E',
      body: ({ cx, cy }) => el(cx - 14, cy - 7, 13, 9, '#4B4058') + el(cx + 12, cy + 5, 10, 8, '#4B4058') + el(cx - 4, cy + 19, 9, 6, '#F7BFC8'),
      back: ({ x, y }) => li(`M${n(x - 8)} ${n(y - 15)}q-6 -4 -5 -12M${n(x + 8)} ${n(y - 16)}q5 -4 4 -12`, '#E3D3B4', 5),
      face: ({ x, y }) => el(x - 8, y - 6, 9, 10, '#4B4058'),
    }),
    caracol:
      li('M96 78L100 52M104 78L114 56', '#F0C48E', 5) + pa('M10 112Q10 96 34 96H84Q86 74 102 74Q116 76 114 96Q112 112 92 112Z', '#F0C48E') + ci(50, 74, 34, '#E07C8C') + li('M50 100A26 26 0 1 1 74 76A19 19 0 1 1 54 58A13 13 0 1 1 52 82', '#B9566A', 6) +
      ci(100, 50, 6, '#FFFFFF') + ci(114, 54, 6, '#FFFFFF') + ci(101, 50, 3.4, INK) + ci(115, 54, 3.4, INK) + smile(105, 90, 4.4) + el(95, 93, 4, 2.8, BLUSH),
    gaviota: bird({ c: '#FFFFFF', b: '#FFFFFF', wing: '#A9B7C9', d: '#F0A03C', w: 54, h: 34, leg: 20, r: 17, hy: -8, beak: [18, 8], tail: [20, 4], tailC: '#4B5A73' }),
    pelicano: bird({
      c: '#FFFFFF', b: '#FFFFFF', wing: '#C9D6E6', d: '#F0A03C', w: 54, h: 40, leg: 14, r: 14, hx: -4, hy: -24, beak: [34, 7], drop: 4, tail: [14, 2], tailC: '#4B5A73', neckW: 13,
      curve: ({ cx, cy, x, y }) => `M${cx + 18} ${n(cy)}Q${cx + 32} ${n(cy - 14)} ${n(x)} ${n(y)}`,
      back: ({ x, y }) => pa(`M${n(x + 8)} ${n(y + 2)}Q${n(x + 18)} ${n(y + 30)} ${n(x + 42)} ${n(y + 7)}Z`, '#FFC46B'),
    }),
  },
  isla: {
    tortuga:
      li('M38 98L24 112M70 98L82 112', '#6FB58C', 11) + el(94, 78, 17, 14, '#86CBA0') + li('M82 90L92 84', '#86CBA0', 14) + pa('M14 96Q18 52 52 52Q86 52 90 96Z', '#C98A4E') + pa('M10 94H92Q94 104 84 104H18Q8 104 10 94Z', '#F3D9A4') + spots([[52, 70, 11, 10], [30, 82, 8, 9], [74, 82, 8, 9]], '#A86B38') + eye(99, 74, 4) + el(91, 82, 4, 2.8, BLUSH) + smile(102, 82, 3.6),
    dimetrodon: dino({ c: '#E8895A', b: '#FFE0B0', d: '#C76C40', h: 28, leg: 14, neck: [14, -10], tail: 'M34 92Q14 96 4 84', behind: () => pa('M24 86Q26 24 54 22Q80 26 82 86Z', '#F7C15C') + li('M36 84L42 40M52 84V28M68 84L64 38', '#DB8F3C', 3.5) }),
    estegosaurio: dino({ c: '#7CC68A', b: '#DFF2B8', d: '#5BA66C', h: 40, r: 13, neck: [16, -2], neckW: 15, tail: 'M32 88Q14 90 6 76', behind: () => plates([[26, 78, 14, -40], [38, 66, 18, -18], [54, 62, 20, 0], [70, 66, 17, 18], [80, 76, 12, 38]], '#F28A6A') + plates([[10, 78, 8, -70], [16, 86, 8, -50]], '#F7E6C4') }),
    triceratops: dino({
      c: '#6FB7D9', b: '#D9F0FA', d: '#4F93B5', h: 38, r: 17, neck: [14, -8], tail: 'M32 88Q16 92 8 84',
      back: ({ x, y }) => el(x - 7, y - 6, 20, 24, '#F29FB5', -14) + [[-26, -8], [-22, -22], [-10, -29], [4, -27]].map(([a, b]) => ci(x + a, y + b, 4, '#FFD9E2')).join(''),
      front: ({ x, y }) => plates([[x + 6, y - 12, 7, 24], [x + 22, y - 2, 6, 24]], '#FFF3D6'),
    }),
    plesiosaurio:
      li('M28 88Q12 92 6 78', '#5C8FD6', 12) + pa('M36 94Q22 112 32 114Q48 112 52 96Z', '#4474B8') + li('M70 82Q94 76 88 48Q86 36 92 32', '#5C8FD6', 14) + el(50, 86, 32, 19, '#5C8FD6') + el(54, 94, 24, 9, '#DCEBFC') + pa('M62 94Q56 112 68 114Q82 108 80 90Z', '#5C8FD6') + spots([[36, 78, 4], [48, 74, 5], [62, 77, 4]], '#4474B8') +
      el(94, 30, 15, 12, '#5C8FD6') + el(104, 34, 11, 8, '#5C8FD6') + eye(95, 27, 3.8) + el(90, 36, 4, 2.6, BLUSH) + li('M100 38q7 2 12 -2', INK, 2),
    anquilosaurio: dino({
      c: '#C9A36A', b: '#F6E6C2', d: '#A68250', w: 62, h: 34, leg: 14, r: 15, neck: [10, -2], tail: 'M28 92Q16 94 14 86', tailW: 9,
      behind: () => ci(10, 82, 11, '#8F6C40'),
      body: ({ cx, cy }) => pa(`M${cx - 32} ${cy + 2}Q${cx - 26} ${cy - 24} ${cx} ${cy - 24}Q${cx + 26} ${cy - 24} ${cx + 32} ${cy + 2}Z`, '#A67C48') + plates([[cx - 22, cy - 12, 7, -36], [cx - 9, cy - 20, 7, -14], [cx + 7, cy - 20, 7, 12], [cx + 21, cy - 12, 7, 36]], '#FFF3D6') + spots([[cx - 12, cy - 7, 4], [cx + 2, cy - 10, 4.4], [cx + 15, cy - 6, 4]], '#C9A36A'),
    }),
    diplodocus: dino({ c: '#9C8AD9', b: '#E6DFFA', d: '#7C6ABB', w: 50, h: 32, leg: 22, r: 12, cx: 50, neck: [26, -56], neckW: 13, tail: 'M32 84Q12 82 4 102', tailW: 10, body: ({ cx, cy }) => spots([[cx - 12, cy - 8, 4], [cx, cy - 11, 4.6], [cx + 12, cy - 7, 4]], '#7C6ABB') }),
    arqueopterix: bird({ c: '#3FA8A0', b: '#FFE3A8', wing: '#2E7F9E', d: '#8A6A4A', w: 46, h: 36, leg: 18, r: 16, beak: [16, 9], beakC: '#F0B45A', tail: [28, 8], tailC: '#F28A4A', behind: () => '', front: ({ cx, cy }) => li(`M${cx - 18} ${cy + 2}l-10 10M${cx - 12} ${cy + 7}l-8 11M${cx - 4} ${cy + 9}l-5 11`, '#F7C15C', 4.5), back: ({ x, y }) => plates([[x - 9, y - 12, 7, -30], [x - 1, y - 15, 8, -8]], '#F28A4A') }),
    paquicefalo: dino({ biped: true, c: '#E58FA8', b: '#FFE2EA', d: '#C46E88', w: 44, h: 34, leg: 26, cx: 48, r: 17, neck: [14, -26], tail: 'M32 80Q14 84 4 72', back: ({ x, y }) => el(x - 3, y - 11, 14, 13, '#C46E88') + spots([[x - 16, y - 2, 3], [x - 14, y - 9, 3], [x + 10, y - 12, 2.6]], '#FFF3D6'), body: ({ cx, cy }) => li(`M${cx + 16} ${cy + 2}q8 6 4 12`, '#C46E88', 6) }),
    parasaurolofo: dino({ biped: true, c: '#8CCB5E', b: '#EEF7C6', d: '#6BA843', w: 46, h: 34, leg: 24, cx: 50, r: 14, neck: [18, -32], tail: 'M34 84Q14 88 4 76', snout: 0.8, behind: ({ x, y }) => li(`M${n(x)} ${n(y - 6)}Q${n(x - 16)} ${n(y - 18)} ${n(x - 30)} ${n(y - 12)}`, '#F2764F', 10), body: ({ cx, cy }) => li(`M${cx - 14} ${cy - 10}v8M${cx - 4} ${cy - 13}v9M${cx + 6} ${cy - 12}v9`, '#5E9A3A', 4) + li(`M${cx + 18} ${cy + 2}q8 6 4 12`, '#6BA843', 6) }),
    espinosaurio: dino({ biped: true, c: '#5FA9B8', b: '#DDF1EE', d: '#43869A', w: 50, h: 32, leg: 22, cx: 50, r: 13, neck: [18, -22], snout: 0.95, tail: 'M32 86Q14 90 4 78', behind: () => pa('M26 84Q30 36 52 34Q72 38 76 84Z', '#F26D5B') + li('M38 82L42 50M51 82V40M64 82L62 50', '#C94C3E', 3.5), body: ({ cx, cy }) => li(`M${cx + 20} ${cy + 2}q8 6 4 12`, '#43869A', 6) }),
    velociraptor: dino({ biped: true, c: '#D9A24E', b: '#FFEBC2', d: '#B38036', w: 42, h: 28, leg: 30, legW: 9, cx: 48, r: 13, neck: [20, -28], snout: 0.85, tail: 'M32 78Q16 78 2 62', tailW: 9, body: ({ cx, cy }) => li(`M${cx - 10} ${cy - 11}v8M${cx} ${cy - 13}v8M${cx + 10} ${cy - 11}v8`, '#8F5F22', 4) + li(`M${cx + 16} ${cy + 1}q10 4 6 12`, '#B38036', 5), back: ({ x, y }) => plates([[x - 9, y - 7, 6, -50], [x - 4, y - 11, 7, -24]], '#E0553F') }),
  },
  prehistoria: {
    lobezno: quad({ cute: false, c: '#8E96A3', b: '#E3E5E8', d: '#6E7683', w: 54, h: 30, leg: 26, r: 16, hx: 6, hy: -8, ears: 'point', tail: 'bushy', snout: 0.58, inner: '#C9B8B4' }),
    perdiz: bird({ cute: false, c: '#F2F2EE', b: '#FFFFFF', wing: '#D9D5CB', d: '#8C8375', w: 54, h: 42, leg: 10, r: 15, hy: -6, beak: [9, 7], beakC: '#4B4440', tail: [14, 4], tailC: '#4B4440', legC: '#CFC9BC', front: ({ cx, cy, x, y }) => spots([[cx - 16, cy - 8, 3], [cx - 4, cy - 13, 3], [cx + 6, cy - 8, 2.6], [cx - 10, cy + 3, 2.8]], '#A89A86') + li(`M${n(x + 1)} ${n(y - 7)}q5 -3 9 1`, '#C9503F', 3) }),
    oso: quad({ cute: false, c: '#7A5539', b: '#8F6848', d: '#5E4029', w: 64, h: 46, leg: 20, legW: 15, r: 20, cx: 48, hx: 6, hy: 2, ears: 'round', tail: 'puff', snout: 0.52, snoutC: '#B08A64', inner: '#5E4029' }),
    ciervo: quad({
      cute: false, c: '#B57A48', b: '#EAD3B4', d: '#8F5C32', hoof: '#4B3A2E', w: 48, h: 28, leg: 36, legW: 7, r: 12, cx: 46, hx: 12, hy: -20, neckW: 13, ears: 'side', tail: 'short', tailC: '#F3E6D2', snout: 0.66,
      back: ({ x, y }) => li(`M${n(x - 3)} ${n(y - 9)}q-10 -10 -8 -24M${n(x - 9)} ${n(y - 18)}l-10 -6M${n(x + 4)} ${n(y - 10)}q6 -10 0 -24M${n(x + 6)} ${n(y - 20)}l9 -7`, '#8A6B4A', 4),
      body: ({ cx, cy }) => spots([[cx - 12, cy - 6, 2.4], [cx - 2, cy - 8, 2.4], [cx + 8, cy - 5, 2.4], [cx - 6, cy, 2.2]], '#EAD3B4'),
    }),
    caballo: quad({
      cute: false, c: '#CFA36B', b: '#EBD3AC', d: '#9F7644', hoof: '#4B3A2E', w: 54, h: 32, leg: 32, legW: 9, r: 14, cx: 46, hx: 12, hy: -16, neckW: 20, ears: 'tall', tail: 'horse', tailC: '#4B382A', snout: 0.8, snoutC: '#DDB988',
      back: ({ cx, cy, x, y }) => li(`M${n(cx + 22)} ${n(cy - 16)}L${n(x - 8)} ${n(y - 12)}`, '#4B382A', 10),
    }),
    lemming: quad({ cute: false, c: '#B98A56', b: '#EBD6B2', d: '#8F673B', w: 58, h: 42, leg: 7, legW: 10, r: 19, cx: 50, hx: -2, hy: 8, ears: 'round', tail: 'none', snout: 0.42, inner: '#8F673B', body: ({ cx, cy }) => li(`M${cx - 24} ${cy - 6}Q${cx} ${cy - 24} ${cx + 22} ${cy - 12}`, '#5C422A', 8), front: whiskers }),
    bisonte: quad({
      cute: false, c: '#6B4730', b: '#7D563C', d: '#4F3322', hoof: '#33241A', w: 62, h: 38, leg: 22, legW: 10, r: 18, cx: 46, hx: 6, hy: 10, ears: 'none', tail: 'thin', snout: 0.5, snoutC: '#4F3322', nose: '#33241A',
      body: ({ cx, cy }) => el(cx + 16, cy - 10, 26, 25, '#553624') + el(cx + 20, cy + 6, 18, 18, '#553624'),
      front: ({ x, y }) => li(`M${n(x - 6)} ${n(y - 14)}q-8 -6 -4 -16M${n(x + 10)} ${n(y - 14)}q8 -6 4 -15`, '#E3D3B4', 5) + pa(`M${n(x - 2)} ${n(y + 14)}h14l-7 14z`, '#33241A') + el(x + 1, y - 14, 12, 7, '#33241A'),
    }),
    gloton: quad({ cute: false, c: '#4E3A2E', b: '#4E3A2E', d: '#3A2A20', w: 62, h: 34, leg: 14, legW: 12, r: 16, hx: 4, hy: 0, ears: 'round', tail: 'bushy', tailC: '#5E473A', snout: 0.5, snoutC: '#3A2A20', inner: '#8F7A62', body: ({ cx, cy }) => li(`M${cx - 26} ${cy - 4}Q${cx} ${cy - 20} ${cx + 26} ${cy - 6}`, '#C2A070', 7), face: ({ x, y }) => el(x + 2, y - 7, 11, 4.5, '#C2A070') }),
    foca:
      pa('M24 100Q2 90 4 78Q14 82 18 88Q16 76 26 76Q34 88 34 98Z', '#6E7C8C') + pa('M20 106Q28 78 66 74Q78 58 92 60Q110 64 108 82Q106 96 94 110H30Q20 112 20 106Z', '#93A2B2') + pa('M40 110Q70 102 96 82Q104 96 94 110Z', '#D6DEE6') + pa('M62 98Q52 112 66 114Q80 110 78 96Z', '#6E7C8C') +
      spots([[44, 90, 4], [56, 84, 3.6], [68, 84, 3], [36, 98, 3]], '#6E7C8C') + el(104, 80, 8, 6, '#D6DEE6') + el(109, 76, 3, 2.4, INK) + eye(95, 73, 4.4) + li('M104 83l10 3M104 81l11 0', '#FFFFFF', 1.3),
    'buho-nival':
      el(48, 111, 8, 4.5, '#B9A98C') + el(70, 111, 8, 4.5, '#B9A98C') + el(59, 76, 32, 38, '#F4F4F0') + el(32, 80, 11, 27, '#DDDCD4', 10) + el(86, 80, 11, 27, '#DDDCD4', -10) + spots([[50, 78, 3, 2], [62, 82, 3, 2], [70, 74, 3, 2], [54, 92, 3, 2], [66, 96, 3, 2], [32, 76, 3, 2], [32, 88, 3, 2], [86, 76, 3, 2], [86, 88, 3, 2]], '#8C8375') +
      ci(59, 38, 26, '#F4F4F0') + el(48, 40, 13, 14, '#FFFFFF') + el(70, 40, 13, 14, '#FFFFFF') + ci(49, 38, 7, '#F2C14A') + ci(69, 38, 7, '#F2C14A') + ci(49, 38, 4, INK) + ci(69, 38, 4, INK) + ci(50.4, 36.4, 1.4, '#FFFFFF') + ci(70.4, 36.4, 1.4, '#FFFFFF') + pa('M55 44h8l-4 10z', '#3E3A40') + spots([[50, 20, 2.6, 2], [60, 17, 2.6, 2], [69, 20, 2.6, 2]], '#8C8375'),
    marmota: quad({
      cute: false, c: '#A88258', b: '#D9BE94', d: '#84623E', w: 56, h: 42, leg: 10, legW: 12, r: 18, cx: 50, hx: -2, hy: -8, ears: 'round', tail: 'bushy', tailC: '#6B4E32', snout: 0.5, snoutC: '#E3CDA8', inner: '#84623E',
      front: (g) => re(g.x + g.r * 0.72, g.y + g.r * 0.62, 6, 7, 1.5, '#FFFFFF') + whiskers(g, '#6B4E32'),
    }),
    mamut: quad({
      cute: false, c: '#8A5A3A', b: '#8A5A3A', d: '#6B432A', hoof: '#C9B08C', w: 58, h: 46, leg: 20, legW: 15, r: 22, cx: 44, hx: 4, hy: 4, ears: 'none', tail: 'thin', snout: 0.1, snoutC: '#8A5A3A', nose: '#8A5A3A',
      body: ({ cx, cy }) => li(`M${cx - 20} ${cy + 18}v8M${cx - 8} ${cy + 20}v9M${cx + 4} ${cy + 20}v9`, '#6B432A', 7),
      back: ({ x, y }) => el(x - 2, y - 18, 14, 10, '#6B432A'),
      front: ({ x, y }) => li(`M${n(x + 16)} ${n(y + 4)}Q${n(x + 24)} ${n(y + 22)} ${n(x + 18)} ${n(y + 32)}Q${n(x + 20)} ${n(y + 42)} ${n(x + 30)} ${n(y + 36)}`, '#8A5A3A', 10) + li(`M${n(x + 8)} ${n(y + 14)}q3 12 14 11`, '#F3E8D2', 5) + el(x - 11, y + 2, 9, 13, '#6B432A', 10),
    }),
  },
  egipto: {
    oca: bird({ cute: false, c: '#A98B6A', b: '#E8DCC6', wing: '#7D6248', d: '#D98A4A', w: 56, h: 36, leg: 18, r: 11, hx: 2, hy: -30, beak: [14, 8], tail: [14, 6], tailC: '#4B3F38', neckW: 11, curve: ({ cx, cy, x, y }) => `M${cx + 20} ${n(cy - 2)}Q${n(x + 4)} ${n(cy - 14)} ${n(x)} ${n(y)}`, headC: '#D9C6A8', face: ({ x, y }) => el(x + 3, y - 1, 6, 5, '#8A5A3A') }),
    hipopotamo: quad({ cute: false, c: '#9A8494', b: '#C9AEB4', d: '#7C6878', w: 66, h: 46, leg: 14, legW: 15, r: 18, cx: 46, hx: 4, hy: 8, ears: 'round', tail: 'curl', snout: 0.86, snoutC: '#B097A4', inner: '#C9AEB4', nose: '#6B5868', front: ({ x, y }) => ci(x + 22, y - 3, 2, '#6B5868') + li(`M${n(x + 8)} ${n(y + 15)}q10 5 20 -2`, '#6B5868', 2) }),
    gato: quad({
      cute: false, c: '#D2A468', b: '#F0DDBB', d: '#AD8148', w: 48, h: 26, leg: 30, legW: 8, r: 15, hx: 8, hy: -12, neckW: 13, ears: 'point', tail: 'up', snout: 0.4, nose: '#8A5A4A', inner: '#E8B9A0',
      body: ({ cx, cy, x, y }) => li(`M${cx - 14} ${cy - 11}v9M${cx - 4} ${cy - 12}v9M${cx + 6} ${cy - 12}v9`, '#8F6434', 3.5) + li(`M${n(x - 14)} ${n(y + 12)}l12 6`, '#2F9DA3', 5),
      front: (g) => whiskers(g) + li(`M${n(g.x - 5)} ${n(g.y - 15)}l2 6M${n(g.x + 2)} ${n(g.y - 15)}l1 6`, '#8F6434', 2.6),
    }),
    abubilla: bird({
      cute: false, c: '#E0A070', b: '#F2D2B4', wing: '#3B3440', d: '#7A6A60', w: 48, h: 32, leg: 16, r: 13, hy: -8, beak: [26, 5], drop: 5, beakC: '#4B4248', tail: [22, 2], tailC: '#3B3440',
      back: ({ x, y }) => [-62, -40, -18, 4].map((a) => `<g transform="rotate(${a} ${n(x - 2)} ${n(y)})">${el(x - 2, y - 22, 4.2, 15, '#E8894C')}${el(x - 2, y - 34, 3.6, 4, '#3B3440')}</g>`).join(''),
      front: ({ cx, cy }) => li(`M${cx - 18} ${cy - 2}l12 10M${cx - 8} ${cy - 7}l12 10`, '#FFFFFF', 4),
    }),
    camello: quad({
      cute: false, c: '#D3A567', b: '#E6C692', d: '#AC8145', hoof: '#7A5A34', w: 54, h: 30, leg: 36, legW: 8, r: 11, cx: 44, hx: 20, hy: -18, neck: false, ears: 'round', tail: 'thin', snout: 0.85, inner: '#AC8145',
      behind: ({ cx, cy, x, y }) => el(cx - 2, cy - 16, 17, 18, '#C2934F') + li(`M${cx + 18} ${cy + 2}Q${n(x + 2)} ${cy + 8} ${n(x - 3)} ${n(y)}`, '#D3A567', 13),
      body: ({ cx, cy }) => pa(`M${cx - 18} ${cy - 12}Q${cx - 2} ${cy - 22} ${cx + 14} ${cy - 12}L${cx + 12} ${cy + 4}H${cx - 16}Z`, '#C8503F') + li(`M${cx - 15} ${cy}H${cx + 12}`, '#F2C14A', 3.5),
    }),
    perro: quad({
      cute: false, c: '#E3C59A', b: '#F7EBD3', d: '#BF9C6C', w: 50, h: 26, leg: 34, legW: 8, r: 13, cx: 46, hx: 10, hy: -14, neckW: 12, ears: 'none', tail: 'curl', tailC: '#E3C59A', snout: 0.72,
      body: ({ cx, cy, x, y }) => li(`M${n(x - 15)} ${n(y + 10)}l11 7`, '#C8503F', 5) + el(cx - 12, cy - 4, 11, 7, '#C49458'),
      front: ({ x, y }) => el(x - 8, y + 4, 6, 13, '#C49458', 12),
    }),
    gacela: quad({
      cute: false, c: '#D99A5C', b: '#FFFFFF', d: '#B5783E', hoof: '#4B3A2E', w: 46, h: 26, leg: 38, legW: 6.5, r: 12, cx: 46, hx: 12, hy: -18, neckW: 11, ears: 'side', tail: 'short', tailC: '#4B3A2E', snout: 0.64,
      body: ({ cx, cy }) => li(`M${cx - 18} ${cy + 4}Q${cx} ${cy + 9} ${cx + 18} ${cy + 1}`, '#6B4428', 4),
      back: ({ x, y }) => li(`M${n(x - 3)} ${n(y - 9)}q-12 -14 -4 -30M${n(x + 4)} ${n(y - 10)}q-6 -14 4 -28`, '#4B3A2E', 4.5),
      face: ({ x, y }) => li(`M${n(x + 3)} ${n(y + 1)}l9 5`, '#FFFFFF', 2.4),
    }),
    mangosta: quad({ cute: false, c: '#A58A68', b: '#D9C5A2', d: '#806848', w: 66, h: 24, leg: 14, legW: 9, r: 13, cx: 54, hx: 2, hy: -6, ears: 'round', tail: 'none', snout: 0.66, inner: '#806848', behind: () => pa('M32 84Q8 78 0 92Q14 100 36 98Z', '#806848'), body: ({ cx, cy }) => [-22, -12, -2, 8, 18].map((a) => li(`M${cx + a} ${cy - 8}l-3 7`, '#806848', 3)).join('') }),
    rana:
      el(38, 96, 24, 15, '#5E9A4E', -14) + el(62, 88, 34, 23, '#78B85E') + el(70, 96, 25, 14, '#E6EDBE') + li('M30 104Q20 114 8 112M44 106l2 6h-14', '#5E9A4E', 7) + li('M82 100l4 12h12M66 104v9h12', '#78B85E', 7) + el(82, 68, 24, 17, '#78B85E') + ci(74, 54, 10, '#78B85E') + ci(92, 54, 10, '#78B85E') +
      ci(75, 53, 6.4, '#F2D98A') + ci(93, 53, 6.4, '#F2D98A') + el(76, 53, 4.4, 3, INK) + el(94, 53, 4.4, 3, INK) + li('M70 74Q86 80 104 70', '#3F7034', 2.4) + spots([[44, 80, 4.4], [56, 76, 4], [40, 92, 4]], '#4B8440'),
    flamenco:
      li('M54 76V112M54 112h10M64 74L70 92L58 98', '#E0707F', 4) + pa('M30 56L8 66L22 76L46 72Z', '#E8899A') + li('M70 62Q96 60 84 40Q72 26 86 18', '#F6A5B3', 9) + el(50, 62, 27, 17, '#F6A5B3', -8) + el(44, 62, 19, 10, '#E8788C', 10) + ci(88, 19, 10, '#F6A5B3') + pa('M95 14Q110 16 108 32Q100 32 94 25Z', '#FBE3D6') + pa('M107 24Q110 32 106 36Q101 33 102 29Z', INK) + eye(89, 17, 2.8),
    burro: quad({
      cute: false, c: '#98928F', b: '#EAE4DC', d: '#77706E', hoof: '#3E3838', w: 54, h: 32, leg: 30, legW: 9, r: 15, cx: 44, hx: 10, hy: -12, neckW: 18, ears: 'long', earC: '#827B79', tail: 'thin', snout: 0.72, snoutC: '#EAE4DC', inner: '#D9C9C0', nose: '#5E5656',
      body: ({ cx, cy, x, y }) => li(`M${cx + 14} ${cy - 15}v16M${n(cx + 22)} ${n(cy - 14)}L${n(x - 12)} ${n(y - 6)}`, '#4E4747', 4.5) + el(cx - 12, cy, 13, 14, '#C8934F') + li(`M${cx - 23} ${cy - 3}h22M${cx - 22} ${cy + 5}h20`, '#9A6C34', 2.4),
    }),
    leon: quad({ cute: false, c: '#DDAF66', b: '#F2DDB0', d: '#B88A44', w: 56, h: 32, leg: 22, legW: 12, r: 18, hx: 4, hy: -4, ears: 'round', tail: 'up', tailC: '#C99A52', snout: 0.48, inner: '#B88A44', nose: '#7A4B3A', back: ({ x, y }) => ci(x - 4, y + 2, 21, '#B9783C'), body: ({ cx, cy }) => spots([[cx - 16, cy - 8, 2.6], [cx - 5, cy - 11, 2.6], [cx - 9, cy - 2, 2.4]], '#C4924C'), front: ({ x, y }) => ci(x - 10, y - 15, 6, '#DDAF66') + ci(x + 9, y - 16, 6, '#DDAF66') + ci(x + 9, y - 15, 3, '#B88A44') }),
  },
  roma: {
    cormoran: bird({ cute: false, c: '#2F3742', b: '#4B5563', wing: '#1F2630', d: '#4B4248', w: 52, h: 32, leg: 14, r: 11, hx: 2, hy: -26, beak: [22, 7], drop: 4, beakC: '#D9A441', tail: [22, 4], tailC: '#1F2630', neckW: 11, curve: ({ cx, cy, x, y }) => `M${cx + 18} ${n(cy - 2)}Q${n(x + 6)} ${n(cy - 14)} ${n(x)} ${n(y)}`, face: ({ x, y }) => el(x + 5, y + 4, 7, 5, '#F1ECE1') }),
    golondrina: bird({ cute: false, c: '#2B3A5C', b: '#FBF3E4', wing: '#1D2945', d: '#5A4A42', w: 50, h: 28, leg: 12, r: 14, hx: 0, hy: -2, beak: [11, 7], beakC: '#3A302C', tail: [30, 10], tailC: '#1D2945', behind: ({ cx, cy }) => pa(`M${cx - 20} ${cy - 2}L4 ${cy + 16}L${cx - 14} ${cy + 8}Z`, '#2B3A5C'), face: ({ x, y }) => el(x + 7, y + 6, 8, 6, '#B5432E') }),
    gallina: bird({ cute: false, c: '#C4733C', b: '#E3A36A', wing: '#9C5428', d: '#D9A441', w: 56, h: 44, leg: 16, r: 14, hx: -6, hy: -14, beak: [11, 9], tail: [8, 28], tailC: '#5B3725', back: ({ x, y }) => ci(x - 6, y - 14, 5, '#C23B3A') + ci(x + 1, y - 17, 5.6, '#C23B3A') + ci(x + 8, y - 13, 4.6, '#C23B3A'), front: ({ x, y }) => el(x + 11, y + 12, 3.6, 6, '#C23B3A') }),
    mochuelo:
      re(46, 96, 8, 16, 4, '#D9A441') + re(62, 96, 8, 16, 4, '#D9A441') + el(58, 76, 27, 29, '#9A7B5C') + el(60, 84, 18, 20, '#EBDCC0') + spots([[52, 78, 3, 4], [62, 76, 3, 4], [70, 82, 3, 4], [56, 90, 3, 4], [66, 92, 3, 4]], '#9A7B5C') + el(36, 78, 9, 21, '#7D6248', 10) + el(60, 44, 27, 21, '#9A7B5C') + spots([[46, 32, 2], [56, 28, 2], [66, 29, 2], [75, 34, 2]], '#EBDCC0') +
      ci(51, 46, 11, '#EBDCC0') + ci(73, 46, 11, '#EBDCC0') + ci(52, 46, 7.6, '#F0C14A') + ci(73, 46, 7.6, '#F0C14A') + eye(53, 46, 4) + eye(74, 46, 4) + pa('M58 52h9l-4.5 9z', '#D9A441'),
    aguila: bird({ cute: false, c: '#6B4A32', b: '#8C6546', wing: '#4E3423', d: '#E0A83A', w: 54, h: 44, leg: 14, r: 15, hx: -6, hy: -16, beak: [16, 11], drop: 6, tail: [18, -4], tailC: '#4E3423', headC: '#C79A5C', face: ({ x, y }) => li(`M${n(x + 1)} ${n(y - 7)}l9 3`, '#4E3423', 3), front: ({ cx, cy }) => li(`M${cx - 20} ${cy + 2}l16 9M${cx - 14} ${cy - 5}l18 10`, '#8C6546', 3.4) }),
    liron: quad({ cute: false, c: '#A8998A', b: '#EFE7DA', d: '#857668', w: 50, h: 32, leg: 12, legW: 9, r: 18, hx: 0, hy: -2, ears: 'round', tail: 'none', snout: 0.48, inner: '#D9B5A6', nose: '#8A5A52', behind: () => li('M30 90Q6 94 10 66Q12 46 26 42', '#B9AB9C', 15), front: ({ x, y }) => el(x + 5, y - 2, 8, 6.5, '#5A4C44', 8) + eye(x + 6, y - 2.4, 4) }),
    tejon: quad({ cute: false, c: '#7C7672', b: '#3B3533', d: '#3B3533', w: 62, h: 34, leg: 14, legW: 12, r: 16, cx: 46, hx: 8, hy: 4, ears: 'round', tail: 'bushy', tailC: '#B7AFA8', snout: 0.66, snoutC: '#F4EFE6', inner: '#F4EFE6', nose: '#2B2340', front: ({ x, y }) => el(x, y, 15, 14, '#F4EFE6') + li(`M${n(x - 9)} ${n(y - 7)}L${n(x + 13)} ${n(y + 1)}`, '#3B3533', 7) + el(x + 13, y + 6, 9, 6.5, '#F4EFE6') + ci(x + 21, y + 4, 3, '#2B2340') + eye(x + 5, y - 2, 3.4) }),
    comadreja: quad({ cute: false, c: '#B5713C', b: '#FBF3E4', d: '#8E5529', w: 68, h: 20, leg: 14, legW: 8, r: 12, cx: 50, hx: 2, hy: -12, neckW: 15, ears: 'round', tail: 'none', snout: 0.6, inner: '#8E5529', behind: () => li('M20 88Q4 92 4 74', '#8E5529', 7), front: ({ x, y }) => li(`M${n(x + 2)} ${n(y + 10)}L${n(x - 8)} ${n(y + 22)}`, '#FBF3E4', 7) }),
    picapinos: bird({ cute: false, c: '#2D2A33', b: '#F4EFE6', wing: '#2D2A33', d: '#7A6A60', w: 46, h: 34, leg: 14, r: 14, hx: -4, hy: -12, beak: [20, 7], beakC: '#4B4248', tail: [22, -4], back: ({ x, y }) => el(x - 5, y - 11, 11, 6, '#C23B3A', -14), face: ({ x, y }) => el(x + 5, y + 4, 8, 6, '#F4EFE6'), front: ({ cx, cy }) => spots([[cx - 12, cy - 4, 4, 3], [cx - 4, cy - 7, 4, 3], [cx - 9, cy + 4, 4, 3]], '#F4EFE6') + el(cx + 6, cy + 14, 9, 5, '#C23B3A') }),
    salamandra:
      li('M40 94Q14 96 8 78', '#2B2730', 11) + li('M42 96L32 110M70 96L64 110', '#1D1A20', 7) + el(56, 92, 28, 11, '#2B2730') + li('M50 97L54 111M78 95L84 110', '#2B2730', 7) + el(90, 84, 17, 12, '#2B2730') + spots([[40, 88, 6, 3.6], [54, 86, 6, 3.6], [67, 88, 5, 3.4], [22, 92, 4, 3], [84, 77, 5, 3], [60, 96, 5, 3]], '#F0B83A') + ci(97, 80, 5, '#F0B83A') + eye(98, 80, 3.8) + li('M96 91q6 1 10 -3', '#F0B83A', 2),
    faisan: bird({ cute: false, c: '#B5622E', b: '#D98A4A', wing: '#8E4722', d: '#8A7A66', w: 50, h: 32, leg: 18, r: 11, hx: 0, hy: -18, beak: [11, 7], beakC: '#E6D6B0', tail: [34, -6], tailC: '#C9A063', headC: '#1F6B5C', curve: ({ cx, cy, x, y }) => `M${cx + 16} ${n(cy - 2)}L${n(x)} ${n(y)}`, back: ({ x, y }) => li(`M${n(x - 9)} ${n(y + 11)}l15 4`, '#F4EFE6', 5), face: ({ x, y }) => el(x + 4, y - 1, 6.5, 5.5, '#C23B3A'), front: ({ cx, cy }) => spots([[cx - 12, cy, 3], [cx - 3, cy - 5, 3], [cx - 4, cy + 5, 3]], '#F0D3A0') }),
    ciguena: bird({ cute: false, c: '#F7F3EA', b: '#FFFFFF', wing: '#2D2A33', d: '#D9553F', w: 48, h: 30, leg: 36, r: 11, hx: 2, hy: -20, beak: [32, 8], drop: 5, tail: [14, 4], tailC: '#2D2A33', neckW: 10, curve: ({ cx, cy, x, y }) => `M${cx + 18} ${n(cy - 2)}Q${n(x + 4)} ${n(cy - 12)} ${n(x)} ${n(y)}` }),
  },
  arabes: {
    fenec: quad({ cute: false, c: '#EBC98E', b: '#FFF6E4', d: '#C99F62', w: 50, h: 28, leg: 16, legW: 8, r: 17, cx: 50, hx: 4, hy: -4, ears: 'none', tail: 'bushy', tailC: '#D9AE6E', snout: 0.5, behind: ({ x, y }) => pa(`M${n(x - 15)} ${n(y - 4)}L${n(x - 25)} ${n(y - 45)}L${n(x + 1)} ${n(y - 13)}Z`, '#EBC98E') + pa(`M${n(x + 1)} ${n(y - 13)}L${n(x + 18)} ${n(y - 45)}L${n(x + 15)} ${n(y - 3)}Z`, '#EBC98E') + pa(`M${n(x + 5)} ${n(y - 13)}L${n(x + 15)} ${n(y - 35)}L${n(x + 13)} ${n(y - 6)}Z`, '#F3B9A2') }),
    avestruz: bird({ cute: false, c: '#3A3340', b: '#3A3340', wing: '#2B2532', d: '#D9A58C', w: 50, h: 38, leg: 30, r: 10, cx: 46, hx: 8, hy: -24, beak: [13, 7], tail: [14, 10], tailC: '#F7F3EA', headC: '#E3B49C', neckW: 8, curve: ({ cx, cy, x, y }) => `M${cx + 20} ${n(cy - 4)}Q${n(x + 4)} ${n(cy - 10)} ${n(x)} ${n(y)}`, behind: ({ cx, cy, x, y }) => li(`M${cx + 20} ${n(cy - 4)}Q${n(x + 4)} ${n(cy - 10)} ${n(x)} ${n(y)}`, '#E3B49C', 15), front: ({ cx, cy }) => el(cx - 12, cy + 12, 12, 6, '#F7F3EA', 14) }),
    orix: quad({ cute: false, c: '#F4EEE2', b: '#FFFFFF', d: '#5A443C', w: 52, h: 30, leg: 30, legW: 8, r: 13, cx: 46, hx: 12, hy: -12, neckW: 15, ears: 'side', earC: '#E0D5C4', tail: 'thin', tailC: '#5A443C', hoof: '#3B2E2A', snout: 0.66, behind: ({ x, y }) => li(`M${n(x - 2)} ${n(y - 8)}Q${n(x - 8)} ${n(y - 30)} ${n(x - 20)} ${n(y - 38)}M${n(x + 4)} ${n(y - 9)}Q${n(x + 1)} ${n(y - 30)} ${n(x - 9)} ${n(y - 40)}`, '#4B3D38', 3.4), face: ({ x, y }) => el(x + 9, y + 1, 5, 7, '#5A443C', -30) }),
    caracal: quad({ cute: false, c: '#D08A4E', b: '#F7E3C6', d: '#A9683A', w: 54, h: 30, leg: 22, legW: 9, r: 17, cx: 48, hx: 6, hy: -6, ears: 'point', inner: '#4B3530', tail: 'up', snout: 0.5, back: ({ x, y }) => li(`M${n(x - 13)} ${n(y - 24)}l-4 -13M${n(x + 10)} ${n(y - 24)}l3 -13`, '#2B2340', 4.4), face: (g) => whiskers(g) + li(`M${n(g.x + 1)} ${n(g.y - 8)}l7 1`, '#FFF6E4', 2.6) }),
    macaco: quad({ cute: false, c: '#B08B5E', b: '#E3CFA8', d: '#8A6A45', w: 46, h: 36, leg: 18, legW: 10, r: 18, cx: 50, hx: 4, hy: -8, ears: 'round', inner: '#E0AE93', tail: 'none', snout: 0.5, snoutC: '#E0AE93', nose: '#8A5A4A', back: ({ x, y }) => ci(x, y - 3, 20, '#C9A876'), face: ({ x, y }) => el(x + 6, y - 1, 11, 9, '#E0AE93') }),
    murcielago:
      pa('M58 62Q40 26 8 34Q16 46 12 62Q24 56 30 70Q40 64 48 80Z', '#4B4468') + pa('M62 62Q80 26 112 34Q104 46 108 62Q96 56 90 70Q80 64 72 80Z', '#4B4468') + li('M52 62L22 42M68 62L98 42', '#6B6390', 2.6) + el(60, 74, 15, 20, '#6E5F7E') + el(60, 79, 9, 13, '#A594B0') + re(52, 92, 5, 14, 2.5, '#4B4468') + re(63, 92, 5, 14, 2.5, '#4B4468') +
      pa('M46 46L40 20L58 34Z', '#6E5F7E') + pa('M74 46L80 20L62 34Z', '#6E5F7E') + pa('M47 40L44 27L54 35Z', '#E3A7A0') + pa('M73 40L76 27L66 35Z', '#E3A7A0') + ci(60, 48, 16, '#6E5F7E') + el(60, 55, 6.5, 5, '#A594B0') + el(60, 52.5, 3, 2.2, '#2B2340') + eye(53, 46, 3.6) + eye(67, 46, 3.6),
    abejaruco: bird({ cute: false, c: '#3FA7A3', b: '#5FC0B4', wing: '#B5652E', d: '#5A4A42', w: 46, h: 28, leg: 12, r: 13, hx: -2, hy: -8, beak: [24, 6], drop: 5, beakC: '#2B2340', tail: [32, 0], tailC: '#2F7F86', headC: '#B5652E', back: ({ x, y }) => el(x - 2, y + 12, 9, 6, '#F2C53D'), face: ({ x, y }) => li(`M${n(x - 6)} ${n(y - 1)}h18`, '#2B2340', 4.6) + el(x + 7, y - 7, 5, 3, '#F4EFE6') + el(x + 3, y + 8, 8, 4.6, '#F2C53D') }),
    ruisenor: bird({ cute: false, c: '#A8744A', b: '#EEDFC6', wing: '#8A5936', d: '#B98A6A', w: 46, h: 32, leg: 16, r: 14, hx: -4, hy: -10, beak: [11, 6], beakC: '#6B5548', tail: [26, 18], tailC: '#B5562E', front: ({ x, y }) => li(`M${n(x + 28)} ${n(y - 6)}v-17l9 -3v16`, '#2456A8', 2.8) + el(x + 25, y - 5, 4, 3, '#2456A8', -16) + el(x + 34, y - 9, 4, 3, '#2456A8', -16) }),
    puercoespin: quad({ cute: false, c: '#5B4A48', b: '#7A6560', d: '#3F3331', w: 54, h: 32, leg: 11, legW: 10, r: 14, cx: 52, hx: 4, hy: 6, ears: 'round', inner: '#9C837A', tail: 'none', snout: 0.62, snoutC: '#7A6560', behind: () => [[16, 52], [8, 66], [6, 82], [26, 40], [40, 32], [54, 30], [12, 96]].map(([x, y]) => li(`M52 86L${x} ${y}`, '#F0E6D2', 4) + li(`M${n(x + (52 - x) * 0.3)} ${n(y + (86 - y) * 0.3)}L${n(x + (52 - x) * 0.5)} ${n(y + (86 - y) * 0.5)}`, '#3F3331', 4)).join('') }),
    camaleon:
      li('M28 84Q8 84 10 100Q13 112 24 106Q30 99 20 97', '#57A05A', 7) + li('M6 112H114', '#8A6238', 6) + li('M40 88L36 108M72 88L76 108', '#3F7F48', 7) + el(56, 78, 31, 18, '#6DB96A') + li('M48 90L52 108M80 86L88 108', '#57A05A', 7) + spots([[42, 74, 4, 8], [56, 76, 4, 10], [70, 75, 4, 8]], '#E9C24A') + pa('M76 64L82 36L104 58Z', '#57A05A') + el(90, 66, 17, 13, '#6DB96A') + li('M92 73q8 2 13 -3', '#3F7F48', 2.4) + ci(91, 62, 8, '#E9C24A') + eye(92, 62, 4),
    guepardo: quad({ cute: false, c: '#EBB757', b: '#FFF3D6', d: '#C48F38', w: 60, h: 26, leg: 28, legW: 8, r: 14, cx: 46, hx: 8, hy: -8, neckW: 15, ears: 'round', inner: '#8A5A2C', tail: 'up', snout: 0.52, body: ({ cx, cy }) => spots([[cx - 20, cy - 4, 2.8], [cx - 11, cy - 8, 2.8], [cx - 12, cy + 2, 2.8], [cx - 2, cy - 5, 2.8], [cx + 7, cy - 8, 2.8], [cx + 6, cy + 1, 2.8], [cx + 16, cy - 4, 2.8]], '#4B3530'), face: ({ x, y }) => li(`M${n(x + 6)} ${n(y + 2)}q0 6 4 9`, '#2B2340', 2.4) + spots([[x - 6, y - 5, 1.8], [x - 8, y + 3, 1.8], [x - 1, y - 9, 1.8]], '#4B3530') }),
    canario: bird({ cute: false, c: '#F5CF3F', b: '#FBE692', wing: '#E0AE28', d: '#D98A5A', w: 48, h: 38, leg: 14, r: 16, hx: -6, hy: -10, beak: [10, 9], beakC: '#E8915A', tail: [20, 6], tailC: '#D39A22', back: ({ x, y }) => el(x - 5, y - 14, 9, 4.6, '#E0AE28', -22) }),
  },
  caballeros: {
    cerdo: quad({ cute: false, c: '#E5A39B', b: '#F0BDB4', d: '#C98479', w: 68, h: 46, leg: 14, legW: 12, r: 19, cx: 48, hx: 4, hy: 8, ears: 'point', earC: '#CF8A80', inner: '#B8736A', tail: 'curl', tailC: '#CF8A80', hoof: '#6E4A44', snout: 0.5, snoutC: '#D9938A', nose: '#8A4F48', front: ({ x, y, r }) => el(x + r * 1.14, y + r * 0.32, 5, 7, '#C47C72') + ci(x + r * 1.14, y + 3, 1.4, '#7A4540') + ci(x + r * 1.14, y + 9, 1.4, '#7A4540') }),
    topo:
      el(60, 108, 52, 9, '#7A5A3E') + el(44, 104, 20, 8, '#94704F') + el(84, 106, 18, 6, '#94704F') + el(54, 82, 32, 25, '#4A4250') + el(50, 74, 22, 14, '#5E5566') + el(84, 84, 19, 16, '#4A4250') + pa('M92 76L112 86L94 94Z', '#D9938A') + ci(110, 86, 4.4, '#C47C72') + ci(88, 79, 2.6, INK) + li('M98 92l10 5M97 94l6 8', '#D8CFC6', 1.4) +
      el(72, 103, 12, 7, '#E5B3A6', -10) + li('M78 101l9 0M77 105l10 2M75 108l8 4', '#F4E3D6', 3),
    grillo:
      li('M40 84L14 52L6 104', '#3C5226', 6) + li('M92 74Q108 54 116 30M90 74Q98 46 92 24', '#2E3F1E', 2.4) + li('M56 94L50 112M72 94L78 112', '#3C5226', 5) + el(50, 82, 34, 14, '#5E7F38', 6) + pa('M22 70Q52 56 80 72L74 86Q46 88 22 70Z', '#7FA34C') + li('M30 70Q52 66 74 76M36 76Q54 74 72 82', '#5E7F38', 2) + el(84, 82, 15, 15, '#4F6E2E') + eye(89, 79, 5) + li('M46 84L30 56L22 111', '#4F6E2E', 7) + li('M22 111h9', '#4F6E2E', 4) + li('M90 92q5 1 7 -3', '#2E3F1E', 2),
    lince: quad({ cute: false, c: '#C99358', b: '#F4E6CE', d: '#A87440', w: 56, h: 34, leg: 24, legW: 11, r: 18, hx: 4, hy: -6, ears: 'point', inner: '#F4E6CE', tail: 'short', tailC: '#3A2C26', snout: 0.5, nose: '#8A4F48', behind: () => '', body: ({ cx, cy }) => spots([[cx - 16, cy - 7, 3.4, 2.6], [cx - 4, cy - 10, 3.4, 2.6], [cx + 8, cy - 7, 3.4, 2.6], [cx - 10, cy + 1, 3.2, 2.4], [cx + 2, cy - 1, 3.2, 2.4], [cx - 20, cy + 10, 2.8, 2.2], [cx + 16, cy + 2, 2.8, 2.2]], '#5B3F26'), back: ({ x, y, r }) => li(`M${n(x - r * 0.75)} ${n(y - r * 1.4)}l-3 -10M${n(x + r * 0.6)} ${n(y - r * 1.4)}l2 -10`, '#3A2C26', 3.4), face: ({ x, y }) => pa(`M${n(x - 12)} ${n(y + 6)}L${n(x - 14)} ${n(y + 27)}L${n(x + 4)} ${n(y + 15)}Z`, '#F4E6CE') + li(`M${n(x - 11)} ${n(y + 10)}l-1 12`, '#5B3F26', 2), front: (g) => whiskers(g) }),
    culebra:
      li('M14 104Q4 92 20 88H70Q92 88 88 74Q84 62 60 66Q40 68 42 54Q44 42 62 44', '#3E5A33', 15) + li('M14 103Q6 93 20 87H70Q90 87 87 74Q83 63 60 65Q42 66 43 54Q45 43 62 43', '#6F8F4A', 11) + li('M24 88h6M40 88h6M56 88h6M84 82l2 -5M74 66h-6M54 66h-5', '#3E5A33', 3.4) + el(74, 42, 17, 11, '#6F8F4A', -6) + pa('M58 36Q52 44 60 52L66 50Q60 44 64 35Z', '#F0C14A') + eye(80, 38, 4) + li('M90 44l12 2M102 46l6 -4M102 46l6 4', '#B5432E', 2),
    gineta: quad({ cute: false, c: '#B9A78C', b: '#EDE2CC', d: '#4A4038', w: 66, h: 24, leg: 18, legW: 8, r: 14, cx: 56, hx: 0, hy: -10, neckW: 15, ears: 'tall', inner: '#E0B3A6', tail: 'none', snout: 0.6, nose: '#3A302C', behind: () => li('M28 84Q2 84 8 58Q12 40 28 34', '#B9A78C', 12) + li('M17 82l4 -9M4 68l11 1M6 52l11 4M17 40l8 8', '#4A4038', 5), body: ({ cx, cy }) => spots([[cx - 22, cy - 3, 4, 3], [cx - 12, cy - 6, 4, 3], [cx - 2, cy - 6, 4, 3], [cx + 8, cy - 6, 4, 3], [cx - 17, cy + 4, 3.6, 2.6], [cx - 6, cy + 3, 3.6, 2.6], [cx + 5, cy + 3, 3.6, 2.6], [cx + 18, cy - 2, 3.6, 2.6]], '#4A4038'), face: ({ x, y }) => el(x + 9, y + 6, 6, 4, '#4A4038') + el(x + 4, y + 2, 4, 3, '#F7F0E0') }),
    estornino: bird({ cute: false, c: '#2A3340', b: '#3C4A52', wing: '#1D2430', d: '#B5683E', w: 50, h: 34, leg: 14, r: 13, hx: -2, hy: -9, beak: [17, 6], beakC: '#E6B83E', tail: [18, -2], headC: '#34525A', front: ({ cx, cy }) => spots([[cx + 10, cy - 2, 1.8], [cx + 16, cy + 5, 1.8], [cx + 4, cy + 8, 1.8], [cx + 12, cy + 10, 1.8], [cx - 6, cy - 5, 1.8], [cx - 14, cy - 1, 1.8], [cx - 4, cy + 3, 1.8], [cx - 12, cy + 6, 1.8], [cx + 20, cy - 8, 1.8]], '#DCE3D8') }),
    petirrojo: bird({ cute: false, c: '#8A7355', b: '#F1E9DA', wing: '#6F5A40', d: '#5A4438', w: 48, h: 42, leg: 16, r: 17, hx: -8, hy: -8, beak: [10, 6], beakC: '#4B3A30', tail: [18, 4], back: ({ x, y, cx, cy }) => el(cx + 15, cy - 3, 13, 15, '#D9642E') + el(x + 2, y + 9, 13, 12, '#D9642E'), face: ({ x, y }) => el(x + 7, y + 3, 9, 10, '#D9642E') }),
    'gusano-seda':
      pa('M4 108Q30 88 62 100Q94 110 116 96L112 110Q60 118 4 112Z', '#5E8F45') + li('M8 108Q40 96 64 104Q90 110 112 100', '#8DB868', 2.4) + [[22, 86, 13], [38, 78, 14], [54, 76, 14.5], [70, 80, 14], [85, 74, 14]].map(([x, y, r]) => ci(x, y + 3, r, '#CFC4AC') + ci(x, y, r, '#F4ECDA')).join('') + li('M22 98l-2 6M38 92l-1 8M54 90v8M70 94l1 7', '#CFC4AC', 4) + li('M30 74q3 9 0 20M46 66q3 9 0 22M62 68q3 9 0 20', '#DDD2BA', 2) + ci(97, 62, 12, '#E8DCC4') + eye(101, 60, 3.6) + pa('M104 66l7 2l-6 4z', '#8A6A4A'),
    'cangrejo-rio':
      li('M44 98L30 112M54 100L46 113M66 100L66 113M76 98L84 112', '#8E3A26', 4.5) + pa('M18 92Q2 80 4 98Q0 108 16 106Q24 104 26 98Z', '#8E3A26') + [[28, 92, 11], [38, 89, 12], [49, 87, 13]].map(([x, y, r]) => el(x, y, r * 0.8, r, '#A84A30') + el(x - 1, y - 2, r * 0.62, r * 0.76, '#C2603C')).join('') + el(70, 84, 24, 15, '#A84A30') + el(68, 80, 19, 10, '#C2603C') + li('M90 76Q106 66 116 74M88 74Q100 54 112 52', '#8E3A26', 2.4) + ci(86, 72, 6, '#A84A30') + eye(88, 71, 4) + li('M84 92Q96 104 102 94', '#A84A30', 6) + pa('M94 92Q96 74 112 78Q106 82 108 86Q116 84 116 88Q112 100 100 98Z', '#C2603C') + li('M74 94Q82 104 90 102', '#8E3A26', 5),
    armino: quad({ cute: false, c: '#F4F1EA', b: '#FFFFFF', d: '#CFC8BC', w: 64, h: 20, leg: 15, legW: 8, r: 13, cx: 52, hx: 2, hy: -16, neckW: 16, ears: 'round', earC: '#E4DED2', inner: '#E0B3A6', tail: 'none', snout: 0.55, nose: '#4A3A36', behind: () => li('M24 90Q8 88 8 72', '#E4DED2', 7) + li('M8 74Q7 62 14 54', '#2B2730', 7.5), front: (g) => whiskers(g, '#B9B0A4') }),
    dragoncito:
      li('M38 90Q10 98 10 74', '#3F7F6A', 11) + pa('M10 78L0 62L20 64Z', '#E0A83A') + pa('M50 72Q36 34 12 32Q20 42 16 50Q26 50 26 58Q36 56 38 64Z', '#E0A83A') + li('M48 70Q36 46 16 35M44 68Q36 58 26 57', '#B97F24', 2.4) + re(42, 92, 12, 22, 5, '#2F6454') + re(68, 92, 12, 22, 5, '#2F6454') + el(58, 86, 28, 18, '#3F7F6A') + el(62, 92, 19, 11, '#CFE0B4') + re(34, 92, 12, 22, 5, '#3F7F6A') + re(62, 94, 12, 20, 5, '#3F7F6A') + li('M76 80Q86 70 86 52', '#3F7F6A', 17) +
      plates([[40, 71, 8, -20], [53, 67, 8, -6], [66, 68, 8, 10], [72, 50, 7, -50]], '#E0A83A') + pa('M78 36L70 16L86 30ZM88 32L88 14L98 32Z', '#F1E3C2') + ci(88, 44, 16, '#3F7F6A') + el(102, 49, 13, 9, '#4F957D') + ci(110, 46, 1.6, INK) + eye(92, 41, 4.4) + li('M98 55q8 2 15 -2', '#2F6454', 2),
  },
  renacimiento: {
    alondra: bird({ cute: false, c: '#B08F62', b: '#F1E6CF', wing: '#8C6E46', d: '#C98F6A', w: 50, h: 32, leg: 15, r: 14, hx: -4, hy: -8, beak: [13, 7], beakC: '#8A6A44', tail: [20, 2], back: ({ x, y }) => pa(`M${n(x - 8)} ${n(y - 9)}L${n(x - 14)} ${n(y - 25)}L${n(x + 7)} ${n(y - 11)}Z`, '#8C6E46'), face: ({ x, y }) => li(`M${n(x - 2)} ${n(y - 7)}q7 -3 11 1`, '#F1E6CF', 2.4), front: ({ cx, cy }) => spots([[cx + 15, cy, 1.9], [cx + 20, cy + 5, 1.9], [cx + 10, cy + 6, 1.9], [cx + 16, cy + 10, 1.9], [cx + 8, cy + 12, 1.9]], '#8C6E46') }),
    buey: quad({ cute: false, c: '#E9DCC4', b: '#F7F0E0', d: '#CDBB9A', w: 74, h: 46, leg: 24, legW: 13, r: 18, cx: 46, hx: 0, hy: 8, neckW: 30, ears: 'side', tail: 'thin', tailC: '#CDBB9A', hoof: '#5B463A', snout: 0.62, snoutC: '#D9A99A', nose: '#8A4F48', back: ({ x, y, r }) => li(`M${n(x - 4)} ${n(y - r + 2)}q-14 -4 -12 -20M${n(x + 7)} ${n(y - r + 3)}q14 -4 12 -19`, '#8A7350', 6), front: ({ cx, cy }) => li(`M${n(cx + 20)} ${n(cy - 24)}q-4 20 2 38`, '#A5673C', 7) }),
    galgo: quad({ cute: false, c: '#9A8F86', b: '#E6DFD4', d: '#776D65', w: 62, h: 27, leg: 33, legW: 8, r: 13, cx: 48, hx: 6, hy: -14, neckW: 12, ears: 'none', tail: 'none', snout: 0.5, snoutC: '#9A8F86', behind: () => li('M20 68Q4 78 10 98q3 7 9 5', '#776D65', 5), body: ({ cx, cy }) => el(cx + 15, cy + 5, 17, 14, '#9A8F86'), face: ({ x, y }) => pa(`M${n(x + 4)} ${n(y - 7)}L${n(x + 30)} ${n(y + 4)}Q${n(x + 30)} ${n(y + 10)} ${n(x + 4)} ${n(y + 11)}Z`, '#9A8F86') + ci(x + 29, y + 5, 2.6, '#3A302C') + pa(`M${n(x - 8)} ${n(y - 10)}Q${n(x - 24)} ${n(y - 8)} ${n(x - 18)} ${n(y + 6)}Q${n(x - 8)} ${n(y + 4)} ${n(x - 2)} ${n(y - 8)}Z`, '#776D65'), front: ({ x, y }) => li(`M${n(x - 11)} ${n(y + 14)}l12 8`, '#B4583C', 5) }),
    pavo: [[20, 62, -62], [26, 42, -36], [42, 30, -12], [60, 30, 12]].map(([x, y, a]) => el(x + 10, y + 16, 12, 28, '#6B4A36', a) + el(x + 7, y + 9, 9, 15, '#8E6748', a) + el(x + 5, y + 2, 7, 5, '#E9D6AE', a)).join('') +
      li('M54 96V111M50 112h12M68 96V111M64 112h12', '#C98F6A', 4.4) + el(60, 80, 30, 24, '#4F3A30') + el(50, 78, 19, 14, '#7A583E', 12) + li('M42 82q12 6 22 0M46 74q10 5 18 0', '#4F3A30', 2) + li('M80 74Q92 62 88 44', '#7FA0B5', 11) + ci(89, 40, 10, '#7FA0B5') + eye(92, 37, 3.4) + pa('M97 36L110 42L97 45Z', '#D8A13E') + li('M99 44q5 10 0 17', '#C9473A', 6) + li('M84 52q-3 8 3 14', '#C9473A', 5),
    huron: quad({ cute: false, c: '#D9C29A', b: '#F4EAD2', d: '#4F3B30', w: 68, h: 24, leg: 15, legW: 9, r: 14, cx: 50, hx: 0, hy: -10, neckW: 18, ears: 'round', earC: '#F4EAD2', inner: '#E0B3A6', tail: 'none', snout: 0.52, nose: '#B5706A', behind: () => li('M24 88Q8 84 6 66', '#4F3B30', 11), body: ({ cx, cy }) => el(cx - 4, cy - 7, 26, 6, '#A98656'), face: ({ x, y }) => el(x + 3, y - 1, 11, 5.4, '#5E4638', 8), front: (g) => whiskers(g, '#8C7556') }),
    sapo: el(36, 102, 20, 12, '#5F6B38', -12) + li('M30 110h-14M84 110h16', '#5F6B38', 6) + el(56, 90, 38, 24, '#7E8A48') + el(66, 100, 27, 13, '#DAD3A0') + el(78, 74, 24, 18, '#7E8A48') + el(84, 82, 18, 9, '#DAD3A0') + ci(70, 58, 9, '#7E8A48') + ci(90, 58, 9, '#7E8A48') + ci(70, 57, 6.4, '#E2A83C') + ci(90, 57, 6.4, '#E2A83C') + el(71, 57, 4, 2.6, INK) + el(91, 57, 4, 2.6, INK) + li('M70 81q16 0 30 -2', '#4F5A2E', 2.4) + li('M76 96Q84 104 82 112M40 98Q30 104 34 112', '#7E8A48', 8) + li('M76 112h14M26 112h14', '#7E8A48', 5) + spots([[36, 80, 4, 3], [48, 74, 4.4, 3.2], [30, 92, 3.6, 2.8], [52, 86, 3.6, 2.8], [42, 90, 3, 2.4], [60, 70, 3, 2.4]], '#5F6B38'),
    vencejo: pa('M58 62Q40 20 4 10Q26 40 40 76Z', '#3E3530') + pa('M64 62Q86 30 116 32Q96 50 80 80Z', '#55483F') + pa('M30 88L2 96L20 84L0 78L32 74Z', '#3E3530') + el(58, 76, 34, 14, '#4B4039', -12) + el(82, 72, 15, 12, '#4B4039') + el(90, 78, 8, 5.4, '#E6DCCB') + eye(87, 69, 4) + pa('M96 70L106 74L95 77Z', '#2E2723') + li('M50 88l-2 6M58 87l0 6', '#8A6A5A', 3),
    jilguero: bird({ cute: false, c: '#C8A06E', b: '#F7EEDC', wing: '#2E2A2C', d: '#C98F7A', w: 46, h: 36, leg: 15, r: 15, hx: -6, hy: -9, beak: [14, 9], beakC: '#EFD9B4', tail: [20, 4], tailC: '#2E2A2C', back: ({ cx, cy }) => pa(`M${n(cx - 20)} ${n(cy + 2)}L${n(cx + 8)} ${n(cy - 4)}L${n(cx + 7)} ${n(cy + 3)}L${n(cx - 18)} ${n(cy + 8)}Z`, '#EEC23A'), face: ({ x, y }) => el(x - 5, y - 5, 10, 9, '#2E2A2C') + el(x - 3, y + 5, 6, 7, '#F7EEDC') + el(x + 8, y + 1, 7.4, 11, '#C2382E') }),
    jirafa: li('M26 74Q14 82 16 98', '#D9A94E', 3.4) + ci(16, 99, 4, '#6B4226') + [[36, '#B9853A'], [66, '#B9853A'], [28, '#E2B45C'], [58, '#E2B45C']].map(([x, c]) => re(x, 76, 8, 38, 4, c) + re(x, 108, 8, 6, 2, '#5B3F2A')).join('') + el(48, 74, 26, 14, '#E2B45C', -10) + li('M66 70L84 24', '#E2B45C', 13) + li('M58 64L77 20', '#8E5A2C', 4) + li('M78 14L76 4M85 13L87 3', '#8E5A2C', 3) + ci(76, 4, 3, '#5B3F2A') + ci(87, 3, 3, '#5B3F2A') + el(71, 16, 7, 3.4, '#D9A94E', 20) + el(86, 19, 11, 9, '#E2B45C') + el(97, 25, 9, 6.4, '#F1DDB0', 14) + ci(102, 24, 1.5, '#5B3F2A') + eye(87, 16, 3.4) + spots([[34, 70, 5, 4], [46, 66, 5.4, 4], [58, 70, 5, 4], [40, 80, 5, 3.6], [54, 80, 5, 3.4], [70, 56, 4, 4.6], [74, 42, 3.8, 4.4], [79, 31, 3, 3.6]], '#B4743A'),
    gorrion: bird({ cute: false, c: '#A98258', b: '#E6DDCC', wing: '#74502F', d: '#C39274', w: 46, h: 38, leg: 13, r: 16, hx: -8, hy: -8, beak: [11, 9], beakC: '#3A302C', tail: [18, 6], back: ({ cx, cy }) => li(`M${n(cx - 16)} ${n(cy - 1)}l20 3`, '#F2EADA', 3.4), face: ({ x, y }) => el(x - 1, y - 9, 12, 6.4, '#8A8680') + el(x - 4, y + 5, 6.4, 6, '#F2EADA') + el(x + 9, y + 9, 7, 7.4, '#3A302C') }),
    cobaya: el(40, 108, 7, 5, '#C98F7A') + el(76, 109, 7, 5, '#C98F7A') + el(54, 88, 40, 24, '#F4EAD8') + pa('M34 66Q50 60 68 66L70 108Q52 116 32 109Q26 86 34 66Z', '#B4683A') + el(88, 84, 21, 18, '#4F3B30') + pa('M90 66Q100 70 104 82L106 94Q98 102 90 100Q96 84 90 66Z', '#F4EAD8') + el(78, 70, 9, 6.4, '#3E2E26', -34) + el(79, 71, 5, 3.4, '#C98F7A', -34) + eye(94, 80, 4.4) + el(107, 87, 3, 2.4, '#C98F7A') + li('M102 92l12 2M102 90l13 -2', '#C9BBA6', 1.3),
    elefante: li('M18 70Q8 80 12 94', '#8A8D98', 4) + [[38, '#7B7E8A'], [66, '#7B7E8A'], [24, '#9DA0AB'], [54, '#9DA0AB']].map(([x, c]) => re(x, 78, 17, 36, 6, c) + li(`M${x + 4} 111h9`, '#E6DFD4', 3)).join('') + el(48, 70, 34, 25, '#9DA0AB') + li('M98 62Q112 78 104 98Q100 108 108 108', '#9DA0AB', 11) + ci(84, 54, 21, '#9DA0AB') + pa('M90 72Q100 82 114 76Q106 88 90 80Z', '#F6EFE0') + el(68, 56, 17, 22, '#7B7E8A', 8) + el(69, 57, 11, 15, '#B4A3A8', 8) + eye(92, 50, 4) + li('M102 78l6 -3M103 86l6 -2', '#7B7E8A', 2),
  },
  inventos: {
    hamster: quad({ cute: false, c: '#D9A566', b: '#FBF1E0', d: '#B98447', w: 52, h: 42, leg: 9, legW: 9, r: 21, cx: 48, hx: -2, hy: 4, ears: 'round', inner: '#E0B3A6', tail: 'short', tailC: '#E8C6A0', snout: 0.5, nose: '#A35A52', body: ({ cx, cy }) => el(cx - 8, cy - 12, 22, 8, '#B98447'), face: ({ x, y, r }) => el(x + r * 0.35, y + r * 0.45, r * 0.62, r * 0.46, '#FBF1E0'), front: (g) => whiskers(g, '#B9A48C') }),
    poni: quad({ cute: false, c: '#A8673E', b: '#C08A5E', d: '#84502F', w: 58, h: 34, leg: 26, legW: 11, r: 16, cx: 48, hx: 6, hy: -14, neckW: 20, ears: 'point', inner: '#6E4327', tail: 'horse', tailC: '#F0DDB4', hoof: '#3A2C26', snout: 0.62, snoutC: '#C08A5E', nose: '#4A2F22', back: ({ x, y }) => pa(`M${n(x - 4)} ${n(y - 17)}Q${n(x - 28)} ${n(y - 6)} ${n(x - 27)} ${n(y + 24)}Q${n(x - 14)} ${n(y + 18)} ${n(x - 8)} ${n(y + 2)}Z`, '#F0DDB4'), front: ({ x, y }) => pa(`M${n(x - 6)} ${n(y - 18)}q14 0 12 12q-8 -2 -12 -12z`, '#F0DDB4') }),
    correcaminos:
      pa('M44 74L2 54L6 64L0 70L42 86Z', '#4E3F33') + li('M6 60L40 76', '#F1E7D4', 2.4) + li('M54 88L40 112M64 88L82 102', '#8C9AA6', 4.4) + li('M40 112h10M82 102l8 -6', '#8C9AA6', 4) + el(58, 76, 25, 14, '#6E5A46', -14) + el(64, 82, 15, 8, '#F1E7D4', -14) +
      li('M44 72l12 -2M48 79l13 -3M40 78l6 0', '#F1E7D4', 2.4) + li('M76 70L90 48', '#6E5A46', 13) + li('M80 72L92 54', '#F1E7D4', 4) + pa('M86 42L66 26L78 28L76 18L94 34Z', '#3E332B') + ci(92, 44, 11, '#6E5A46') + pa('M100 40L120 46L118 50L100 49Z', '#4B4038') + el(93, 41, 8, 4.4, '#5C9AC4') + el(88, 42, 4, 3, '#E07B3E') + eye(95, 41, 3.6),
    paloma: bird({ cute: false, c: '#8D9AA8', b: '#B6C0CA', wing: '#A9B4BF', d: '#C4564A', w: 56, h: 40, leg: 12, r: 14, hx: -4, hy: -10, beak: [10, 6], beakC: '#4B4A52', tail: [22, -2], tailC: '#5E6975', headC: '#6F7D8C', back: ({ x, y }) => el(x - 5, y + 13, 11, 8, '#5F8F7C') + el(x - 8, y + 19, 11, 6, '#8E6A92'), front: ({ x, y, cx, cy }) => ci(x + 11, y - 3, 3, '#F4F1EA') + li(`M${n(cx - 22)} ${n(cy + 3)}l14 7M${n(cx - 16)} ${n(cy - 3)}l14 7`, '#3E4852', 4), eye: 3.2 }),
    alpaca: quad({
      cute: false, c: '#EADCC2', b: '#F6ECD9', d: '#CDBB9A', w: 54, h: 38, leg: 24, legW: 11, r: 13, cx: 44, hx: 4, hy: -28, neckW: 22, ears: 'tall', inner: '#E0B3A6', tail: 'puff', hoof: '#5A4A3E', snout: 0.62, snoutC: '#F6ECD9', nose: '#5A4A3E',
      behind: () => [[22, 72], [30, 64], [42, 61], [54, 62], [64, 66], [20, 82], [68, 78]].map(([x, y]) => ci(x, y, 11, '#EADCC2')).join(''),
      front: ({ x, y }) => ci(x - 6, y - 12, 8, '#F6ECD9') + ci(x + 2, y - 14, 8, '#F6ECD9') + ci(x + 7, y - 10, 6, '#F6ECD9') + li('M30 78q6 -6 12 0M46 74q6 -6 12 0M36 90q6 -6 12 0', '#CDBB9A', 2.4),
    }),
    chinchilla: quad({ cute: false, c: '#9AA0AC', b: '#F1EFEA', d: '#7C828F', w: 52, h: 42, leg: 9, legW: 9, r: 19, cx: 50, hx: 0, hy: -4, ears: 'none', tail: 'bushy', tailC: '#7C828F', snout: 0.42, snoutC: '#C3C7CF', nose: '#B0706A', back: ({ x, y }) => el(x - 13, y - 17, 10, 14, '#7C828F', -18) + el(x - 13, y - 16, 6, 10, '#D9ABA4', -18) + el(x + 7, y - 19, 10, 14, '#9AA0AC', 10) + el(x + 7, y - 18, 6, 10, '#D9ABA4', 10), front: (g) => whiskers(g, '#E6E4DE') }),
    ornitorrinco:
      pa('M34 84Q4 72 2 90Q4 106 34 100Z', '#5E4130') + li('M10 84l16 12M8 94l18 -6M18 80l10 16', '#7A5841', 2) + li('M42 102L34 112M78 102L88 112', '#C98A3C', 7) + pa('M24 113q10 -9 18 0zM80 113q10 -9 18 0z', '#C98A3C') + el(58, 90, 34, 18, '#7A5841') + el(62, 98, 24, 8, '#C9A47E') + el(84, 78, 17, 15, '#7A5841') +
      pa('M92 74Q112 72 118 82Q118 92 104 91Q92 92 88 86Z', '#4E5A62') + li('M96 86q12 1 20 -3', '#37424A', 2) + ci(108, 78, 1.6, '#2B2340') + eye(89, 73, 3.8) + el(82, 69, 4, 2.6, '#C9A47E'),
    canguro:
      li('M44 92Q20 100 4 108', '#B47B4C', 11) + el(44, 84, 21, 24, '#C48B5A', 24) + li('M46 92L62 110', '#A56C3F', 12) + re(44, 105, 38, 9, 4.5, '#B47B4C') + li('M56 78L70 48', '#C48B5A', 24) + el(62, 74, 11, 17, '#EBD2B0', 24) + pa('M52 82Q62 92 72 80L70 92Q60 98 52 92Z', '#DDB98E') + el(62, 78, 7, 7, '#C48B5A') + el(57, 70, 2.6, 6, '#C48B5A', -14) + el(66, 70, 2.6, 6, '#C48B5A', 10) + ci(64.5, 77, 1.7, '#2B2340') +
      li('M68 60Q80 66 86 60', '#A56C3F', 6) + el(64, 18, 5, 15, '#C48B5A', -16) + el(64, 19, 2.6, 10, '#E0B3A6', -16) + el(78, 17, 5, 15, '#C48B5A', 8) + el(78, 18, 2.6, 10, '#E0B3A6', 8) + el(76, 38, 15, 13, '#C48B5A') + el(89, 42, 10, 7.5, '#EBD2B0') + el(97, 39, 3.4, 2.6, '#2B2340') + eye(80, 35, 3.8),
    tucan: bird({ cute: false, c: '#2C2F38', b: '#2C2F38', wing: '#3B3F4B', d: '#5C86A8', w: 44, h: 50, leg: 12, r: 18, cx: 42, hx: -6, hy: -6, beak: [4, 4], tail: [18, -22], tailC: '#2C2F38', back: ({ x, y }) => el(x + 4, y + 13, 15, 15, '#F6E9C4') + pa(`M${n(x + 8)} ${n(y - 13)}Q${n(x + 46)} ${n(y - 20)} ${n(x + 52)} ${n(y + 12)}Q${n(x + 36)} ${n(y + 2)} ${n(x + 10)} ${n(y + 9)}Z`, '#EFA23A') + pa(`M${n(x + 40)} ${n(y - 7)}Q${n(x + 52)} ${n(y - 2)} ${n(x + 52)} ${n(y + 12)}Q${n(x + 45)} ${n(y + 5)} ${n(x + 38)} ${n(y + 3)}Z`, '#3A2C26') + li(`M${n(x + 14)} ${n(y)}Q${n(x + 32)} ${n(y - 5)} ${n(x + 44)} ${n(y)}`, '#C9742A', 2), face: ({ x, y }) => el(x + 6, y - 2, 9, 8, '#5C9AC4') }),
    colibri:
      pa('M46 74L10 104L22 104L18 113L56 84Z', '#2F6E62') + pa('M54 62Q28 44 20 8Q52 18 68 54Z', '#7FB8A8') + li('M56 56Q38 40 28 18M62 54Q50 36 40 20', '#4F8F80', 2.4) + el(60, 68, 21, 13, '#3E9277', -34) + el(66, 74, 14, 7, '#F1EBDD', -34) + pa('M60 64Q36 66 24 48Q50 42 70 56Z', '#9ACBBD') + ci(80, 48, 13, '#3E9277') + el(84, 57, 10, 7, '#C2456A', -18) + li('M92 46L118 38', '#3A3A42', 3.2) + eye(84, 45, 3.8) + li('M62 84l-2 6M68 82l0 6', '#3A3A42', 2.4),
    lemur: quad({ cute: false, c: '#A9A6A4', b: '#F1EEE8', d: '#86837F', w: 48, h: 28, leg: 24, legW: 9, r: 15, cx: 58, hx: 2, hy: -8, neckW: 16, ears: 'round', earC: '#F1EEE8', inner: '#86837F', tail: 'none', snout: 0.5, snoutC: '#4A4642', nose: '#2B2340', eye: 2.6, behind: () => li('M38 82Q8 86 10 54Q12 30 30 22', '#F1EEE8', 12) + li('M31 84l-3 -11M15 78l9 -7M5 62l12 -1M7 46l12 4M16 32l8 8M26 20l4 7', '#2F2C2A', 6.4), face: ({ x, y }) => el(x + 2, y + 2, 11, 10, '#F1EEE8') + ci(x + 4, y - 2, 5.6, '#2F2C2A') + ci(x + 4, y - 2, 4.4, '#E39A2E') }),
    chimpance:
      li('M44 66Q22 82 28 108', '#3A2F2C', 11) + ci(28, 108, 6.4, '#B98D70') + el(56, 84, 24, 27, '#453834') + el(61, 90, 14, 17, '#5E4D47') + li('M46 102L40 109M68 102L74 109', '#3A2F2C', 13) + re(30, 106, 22, 8, 4, '#B98D70') + re(64, 106, 22, 8, 4, '#B98D70') + li('M72 70Q94 78 90 96', '#453834', 11) + ci(90, 98, 6.4, '#B98D70') +
      ci(40, 42, 9, '#B98D70') + ci(40, 42, 5, '#96694F') + ci(63, 42, 23, '#453834') + el(69, 38, 15, 11, '#C99C7E') + el(73, 51, 16, 12, '#D9B294') + li('M62 55q12 6 24 -1', '#7A5341', 2) + ci(74, 46, 1.3, '#4A302A') + ci(80, 46, 1.3, '#4A302A') + eye(66, 38, 3.6) + eye(78, 38, 3.4) + li('M58 31q7 -4 13 0M74 31q5 -3 9 1', '#453834', 2.6),
  },
  universo: {
    kiwi: bird({ cute: false, c: '#8A6A4C', b: '#A3835F', wing: '#765839', d: '#C99A6A', w: 62, h: 48, leg: 20, r: 15, hx: -2, hy: -10, beak: [4, 4], tail: [0, 0], back: ({ cx, cy }) => li(`M${n(cx - 24)} ${n(cy - 6)}l7 4M${n(cx - 14)} ${n(cy - 15)}l7 4M${n(cx - 16)} ${n(cy + 6)}l7 3M${n(cx)} ${n(cy - 17)}l6 4M${n(cx - 3)} ${n(cy + 1)}l7 3`, '#5F452B', 2.6), front: ({ x, y }) => li(`M${n(x + 12)} ${n(y + 3)}q16 5 20 20`, '#E3BE8C', 5) + li(`M${n(x + 30)} ${n(y + 21)}l1.5 2`, '#A97F4E', 3), eye: 3.2 }),
    gecko:
      li('M34 90Q8 92 8 72Q8 60 20 62', '#5FAE5C', 11) + li('M40 92L30 108M78 92L70 108', '#3F8747', 9) + el(58, 86, 32, 15, '#5FAE5C') + el(60, 92, 24, 7, '#DDEBB0') + li('M48 90L54 108M84 88L94 106', '#5FAE5C', 9) +
      [[30, 109], [70, 109], [54, 109], [95, 108]].map(([x, y]) => ci(x - 5, y, 3.6, '#F2C14E') + ci(x + 5, y, 3.6, '#F2C14E') + ci(x, y + 1.5, 4, '#F2C14E')).join('') +
      el(94, 72, 19, 14, '#5FAE5C', -8) + ci(91, 60, 9.4, '#5FAE5C') + ci(93, 60, 7, '#F2C14E') + el(94, 60, 2.2, 5.6, INK) + ci(95, 57.6, 1.2, '#FFFFFF') + li('M92 79q10 3 19 -3', '#3F8747', 2) + ci(110, 69, 1.4, INK) + spots([[44, 79, 4.5], [58, 76, 5], [71, 79, 4], [20, 84, 3.4]], '#E2743C'),
    ajolote:
      pa('M38 78Q12 62 2 84Q8 104 38 98Z', '#F3A9B5') + pa('M40 82Q18 72 9 85Q16 96 40 93Z', '#F8C7CE') + li('M46 98L38 110M78 100L84 111', '#E48C9C', 8) + el(56, 88, 28, 15, '#F8C7CE') + el(60, 95, 20, 7, '#FDE6E6') + li('M56 99L60 111M72 98L70 111', '#F8C7CE', 8) +
      li('M76 66L60 50M73 74L53 66M76 82L57 82', '#D8586F', 7) + li('M62 56l-8 1M66 52l-1 -8M56 70l-5 5M58 64l-3 -7', '#D8586F', 3.4) + el(89, 74, 21, 17, '#F8C7CE') + li('M96 60L104 46M102 64L115 56', '#D8586F', 6) + li('M88 83q9 4 19 -1', '#C7677A', 2.2) + eye(95, 71, 3.4) + eye(82, 72, 3),
    tardigrado:
      [26, 44, 62, 80].map((x) => re(x - 7, 84, 14, 28, 7, '#9C8568') + li(`M${x - 4} 112l-1 2M${x} 112v2M${x + 4} 112l1 2`, '#5F4C38', 2)).join('') + el(50, 78, 42, 26, '#C7AE8C') + el(54, 90, 30, 11, '#DCC8A8') + li('M28 58Q22 78 30 98M46 52Q40 76 48 103M64 53Q60 76 66 102', '#A98F6E', 3) +
      [34, 54, 73].map((x) => re(x - 7, 90, 14, 23, 7, '#C7AE8C') + li(`M${x - 4} 112l-1 2M${x} 112v2M${x + 4} 112l1 2`, '#5F4C38', 2)).join('') + ci(86, 70, 20, '#C7AE8C') + el(103, 74, 9, 8, '#DCC8A8') + ci(109, 74, 4.4, '#8A6F54') + ci(109, 74, 2, '#4A382A') + eye(91, 63, 3.6),
    mofeta: quad({ cute: false, c: '#2F2C38', b: '#45414F', d: '#23202A', w: 50, h: 30, leg: 14, legW: 10, r: 15, cx: 58, hx: 2, hy: -2, ears: 'round', inner: '#6E6878', tail: 'none', snout: 0.55, snoutC: '#3B3745', nose: '#8C6A74', behind: () => pa('M40 92Q4 96 6 54Q10 18 38 20Q52 24 46 38Q34 34 32 52Q32 72 48 78Z', '#2F2C38') + li('M38 84Q16 80 19 54Q22 34 36 29', '#F4F1EA', 9), back: ({ cx, cy }) => pa(`M${n(cx - 24)} ${n(cy - 4)}Q${n(cx)} ${n(cy - 22)} ${n(cx + 28)} ${n(cy - 20)}L${n(cx + 26)} ${n(cy - 12)}Q${n(cx)} ${n(cy - 12)} ${n(cx - 20)} ${n(cy + 2)}Z`, '#F4F1EA'), face: ({ x, y }) => pa(`M${n(x - 8)} ${n(y - 13)}Q${n(x + 6)} ${n(y - 16)} ${n(x + 15)} ${n(y + 2)}Q${n(x + 4)} ${n(y - 7)} ${n(x - 10)} ${n(y - 4)}Z`, '#F4F1EA') }),
    pulpo:
      li('M36 82Q16 84 14 100Q14 110 4 108M44 88Q32 98 30 108Q28 114 20 112M84 82Q104 84 106 100Q106 110 116 108M76 88Q88 98 90 108Q92 114 100 112', '#B45B8E', 11) + li('M54 88Q48 102 50 112M66 88Q72 102 70 112', '#D277A8', 11) + pa('M28 78Q24 12 62 12Q100 14 92 78Q84 96 60 96Q36 96 28 78Z', '#D277A8') + el(48, 30, 9, 6, '#E7A3C6', -30) + spots([[40, 50, 4], [34, 64, 3], [84, 34, 4]], '#B45B8E') +
      ci(58, 62, 9, '#FFFFFF') + ci(80, 62, 8, '#FFFFFF') + ci(60, 63, 5, INK) + ci(82, 63, 4.6, INK) + ci(62, 61, 1.7, '#FFFFFF') + ci(83.6, 61, 1.6, '#FFFFFF') + spots([[50, 102, 2], [69, 102, 2], [32, 102, 2], [88, 102, 2]], '#F3C6DC'),
    rinoceronte: quad({ cute: false, c: '#98979F', b: '#AFAEB5', d: '#77767F', w: 64, h: 42, leg: 20, legW: 15, r: 18, cx: 44, hx: 4, hy: 4, neckW: 30, ears: 'tall', inner: '#C7A8A8', tail: 'thin', hoof: '#5F5E68', snout: 0.72, snoutC: '#AFAEB5', nose: '#5F5E68', eye: 3.2, back: ({ cx, cy }) => li(`M${n(cx + 12)} ${n(cy - 18)}q-8 16 0 34M${n(cx - 16)} ${n(cy - 17)}q-6 14 -1 28`, '#77767F', 2.6), front: ({ x, y }) => pa(`M${n(x + 16)} ${n(y - 2)}Q${n(x + 24)} ${n(y - 10)} ${n(x + 27)} ${n(y - 30)}Q${n(x + 35)} ${n(y - 8)} ${n(x + 28)} ${n(y + 4)}Z`, '#F1E7D4') + pa(`M${n(x + 6)} ${n(y - 10)}L${n(x + 14)} ${n(y - 23)}L${n(x + 16)} ${n(y - 6)}Z`, '#F1E7D4') }),
    frailecillo: bird({ cute: false, c: '#2E303A', b: '#F7F5EF', wing: '#3F424E', d: '#E8743B', w: 42, h: 56, leg: 12, r: 18, cx: 54, hx: -12, hy: -4, tilt: 14, beak: [4, 4], tail: [8, -10], back: ({ cx, cy }) => el(cx + 8, cy + 8, 15, 22, '#F7F5EF', 10), face: ({ x, y }) => el(x + 5, y + 1, 13, 13, '#F7F5EF') + pa(`M${n(x + 13)} ${n(y - 11)}Q${n(x + 33)} ${n(y - 8)} ${n(x + 35)} ${n(y + 7)}Q${n(x + 24)} ${n(y + 12)} ${n(x + 13)} ${n(y + 12)}Z`, '#E8743B') + pa(`M${n(x + 13)} ${n(y - 11)}l6 2v20l-6 1z`, '#5C7FA8') + li(`M${n(x + 21)} ${n(y - 8)}v18`, '#F2C14E', 3) + li(`M${n(x + 27)} ${n(y - 4)}q2 6 1 13`, '#F2C14E', 2.4) + pa(`M${n(x - 1)} ${n(y - 3)}l7 -6l6 7z`, '#E8743B') }),
    cebra: quad({ cute: false, c: '#F4F1EA', b: '#F4F1EA', d: '#D9D5CC', w: 56, h: 34, leg: 28, legW: 10, r: 15, cx: 46, hx: 6, hy: -18, neckW: 19, ears: 'tall', inner: '#D9B9B0', tail: 'thin', tailC: '#34313C', hoof: '#34313C', snout: 0.62, snoutC: '#4A4654', nose: '#1F1C26', back: ({ x, y, cx, cy }) => li(`M${n(cx + 12)} ${n(cy - 20)}L${n(x - 11)} ${n(y - 12)}`, '#34313C', 7) + li(`M${n(cx - 20)} ${n(cy - 11)}q5 9 0 19M${n(cx - 10)} ${n(cy - 15)}q6 13 0 27M${n(cx + 1)} ${n(cy - 15)}q6 13 0 28M${n(cx + 12)} ${n(cy - 12)}q6 11 2 23M${n(cx - 23)} ${n(cy + 23)}h8M${n(cx + 10)} ${n(cy + 23)}h8M${n(cx - 23)} ${n(cy + 31)}h8M${n(cx + 10)} ${n(cy + 31)}h8M${n(cx + 19)} ${n(cy - 18)}l13 6M${n(cx + 23)} ${n(cy - 26)}l12 6`, '#34313C', 4), face: ({ x, y }) => li(`M${n(x - 9)} ${n(y - 5)}q3 6 0 13M${n(x + 1)} ${n(y - 13)}l5 5`, '#34313C', 3) }),
    medusa:
      li('M34 62Q24 78 34 90Q42 100 34 112M50 64Q42 80 50 94Q56 104 50 113M70 64Q78 80 70 94Q64 104 70 113M86 62Q96 78 86 90Q78 100 86 112', '#A68BE0', 5) + li('M60 62Q52 74 60 84Q68 94 60 106', '#F0B6D6', 9) + pa('M14 58Q14 12 60 12Q106 12 106 58Q100 70 90 62Q80 72 70 63Q60 72 50 63Q40 72 30 62Q20 70 14 58Z', '#C6B2F2') + pa('M26 50Q28 22 60 21Q48 28 42 52Q32 58 26 50Z', '#E4DAFB') + spots([[84, 30, 4], [92, 42, 3], [72, 24, 3]], '#F7F2FF') + eye(62, 46, 4.6) + eye(84, 47, 4.2),
    'oso-hormiguero': quad({ cute: false, c: '#7A6A5E', b: '#8F7E70', d: '#5D5047', w: 54, h: 32, leg: 20, legW: 11, r: 11, cx: 50, hx: 6, hy: 6, neckW: 20, ears: 'round', earC: '#5D5047', inner: '#A8968A', tail: 'none', snout: 0.1, nose: '#7A6A5E', eye: 2.8, behind: () => pa('M34 72Q0 56 2 92Q4 112 20 110Q18 98 40 90Z', '#5D5047') + li('M28 78Q10 74 10 96M34 84Q18 84 17 102', '#7A6A5E', 3), back: ({ cx, cy }) => pa(`M${n(cx - 2)} ${n(cy - 16)}Q${n(cx + 20)} ${n(cy - 14)} ${n(cx + 31)} ${n(cy + 2)}L${n(cx + 22)} ${n(cy + 14)}Q${n(cx + 12)} ${n(cy - 4)} ${n(cx - 2)} ${n(cy - 16)}Z`, '#2F2A2C') + li(`M${n(cx - 2)} ${n(cy - 15)}Q${n(cx + 12)} ${n(cy - 5)} ${n(cx + 20)} ${n(cy + 13)}`, '#F1E7D4', 3), face: ({ x, y }) => pa(`M${n(x - 2)} ${n(y - 10)}Q${n(x + 20)} ${n(y - 4)} ${n(x + 29)} ${n(y + 18)}Q${n(x + 27)} ${n(y + 23)} ${n(x + 22)} ${n(y + 20)}Q${n(x + 10)} ${n(y + 10)} ${n(x - 4)} ${n(y + 10)}Z`, '#8F7E70') + ci(x + 26, y + 20, 2.6, INK) }),
    tapir: quad({ cute: false, c: '#37343E', b: '#37343E', d: '#26232C', w: 62, h: 40, leg: 20, legW: 12, r: 17, cx: 46, hx: 2, hy: -2, neckW: 26, ears: 'round', inner: '#F1EEE8', tail: 'short', hoof: '#6E6878', snout: 0.5, snoutC: '#4A4654', nose: '#37343E', back: ({ cx, cy }) => pa(`M${n(cx - 30)} ${n(cy - 4)}Q${n(cx - 18)} ${n(cy - 21)} ${n(cx + 8)} ${n(cy - 19)}Q${n(cx + 14)} ${n(cy)} ${n(cx + 8)} ${n(cy + 18)}Q${n(cx - 18)} ${n(cy + 20)} ${n(cx - 30)} ${n(cy + 8)}Z`, '#F1EEE8'), front: ({ x, y }) => pa(`M${n(x + 10)} ${n(y - 4)}Q${n(x + 32)} ${n(y - 2)} ${n(x + 30)} ${n(y + 21)}Q${n(x + 25)} ${n(y + 25)} ${n(x + 21)} ${n(y + 20)}Q${n(x + 19)} ${n(y + 12)} ${n(x + 8)} ${n(y + 13)}Z`, '#4A4654') + ci(x + 26, y + 19, 1.5, '#1F1C26') }),
  },
  ia: {
    'panda-rojo': quad({ cute: false, c: '#B8532E', b: '#4A2A22', d: '#3A221D', w: 54, h: 34, leg: 18, legW: 12, r: 19, cx: 54, hx: 0, hy: -4, ears: 'none', tail: 'none', snout: 0.44, snoutC: '#F7EBDD', nose: '#2B2340', behind: () => li('M32 84Q6 92 8 68Q9 54 20 50', '#B8532E', 15) + li('M25 91l-5 -12M15 86l8 -8M3 74l13 -2M5 60l11 5', '#E3A06E', 4.5), back: ({ x, y }) => pa(`M${n(x - 19)} ${n(y - 6)}L${n(x - 18)} ${n(y - 25)}L${n(x - 3)} ${n(y - 15)}Z`, '#F7EBDD') + pa(`M${n(x + 2)} ${n(y - 15)}L${n(x + 15)} ${n(y - 26)}L${n(x + 18)} ${n(y - 7)}Z`, '#F7EBDD') + pa(`M${n(x + 6)} ${n(y - 15)}L${n(x + 13)} ${n(y - 21)}L${n(x + 15)} ${n(y - 10)}Z`, '#7A3520'), face: ({ x, y }) => el(x + 7, y - 10, 5, 3, '#F7EBDD', -12) + el(x - 7, y + 7, 7, 6, '#F7EBDD') + li(`M${n(x + 4)} ${n(y + 2)}L${n(x - 1)} ${n(y + 13)}`, '#7A3520', 3.6) }),
    capibara: quad({ cute: false, c: '#A9764A', b: '#BE9064', d: '#855A36', w: 68, h: 44, leg: 15, legW: 11, r: 16, cx: 46, hx: -2, hy: 0, neckW: 26, ears: 'none', tail: 'none', snout: 0.1, nose: '#A9764A', back: ({ x, y }) => ci(x - 8, y - 14, 5, '#855A36') + ci(x + 1, y - 15, 4.6, '#A9764A') + ci(x + 1, y - 14, 2.2, '#6E4A2C'), face: ({ x, y }) => re(x - 2, y - 7, 27, 22, 9, '#B98658') + el(x + 22, y - 1, 3.4, 4, '#4A3222') + li(`M${n(x + 9)} ${n(y + 9)}h12`, '#855A36', 2), body: ({ cx, cy }) => li(`M${n(cx - 22)} ${n(cy - 6)}l5 3M${n(cx - 10)} ${n(cy - 11)}l5 3M${n(cx - 16)} ${n(cy + 5)}l5 3M${n(cx + 3)} ${n(cy - 4)}l5 3`, '#855A36', 2.2), eye: 3.2 }),
    iguana:
      li('M34 92Q12 92 6 104Q4 111 14 112', '#5F9A4C', 7) + li('M40 96L30 110M72 96L62 110', '#467A38', 8) + el(52, 90, 29, 14, '#6FAE57') + el(56, 97, 21, 6, '#CFE0A0') + pa('M26 84l3 -12l6 8l4 -13l7 10l5 -13l7 11l6 -12l6 12l7 -9l2 14Z', '#D98A3A') + li('M44 96L50 111h6M76 94L84 110h6', '#6FAE57', 8) +
      pa('M74 78Q84 62 100 66Q116 70 116 80Q114 88 98 89Q86 96 76 92Z', '#6FAE57') + pa('M84 88Q92 106 100 88Z', '#D98A3A') + ci(87, 83, 4.6, '#A9CF82') + li('M100 83h14', '#467A38', 2) + ci(112, 75, 1.4, '#2B2340') + li('M38 84v10M50 80v12M62 82v10', '#4F8A3F', 3) + eye(96, 73, 4),
    reno: quad({ cute: false, c: '#8A6548', b: '#E8DCCB', d: '#6A4B34', w: 54, h: 32, leg: 30, legW: 8.5, r: 13, cx: 44, hx: 4, hy: -16, neckW: 20, ears: 'side', tail: 'short', tailC: '#E8DCCB', hoof: '#33282A', snout: 0.66, snoutC: '#C9AE93', nose: '#33282A', eye: 3, behind: ({ x, y }) => li(`M${n(x - 3)} ${n(y - 9)}Q${n(x - 20)} ${n(y - 18)} ${n(x - 16)} ${n(y - 38)}M${n(x - 13)} ${n(y - 19)}l-10 -6M${n(x - 17)} ${n(y - 28)}l-9 -8`, '#B79468', 4), back: ({ x, y }) => pa(`M${n(x - 12)} ${n(y)}Q${n(x - 18)} ${n(y + 22)} ${n(x - 9)} ${n(y + 27)}L${n(x + 2)} ${n(y + 10)}Z`, '#E8DCCB') + li(`M${n(x + 2)} ${n(y - 10)}Q${n(x - 4)} ${n(y - 24)} ${n(x + 8)} ${n(y - 38)}M${n(x - 1)} ${n(y - 20)}l13 -3M${n(x + 2)} ${n(y - 29)}l-9 -7`, '#CDAA7B', 4) }),
    ibis:
      pa('M28 62L6 74L26 80Z', '#23242C') + li('M50 84V112M60 84V112M50 112h9M60 112h9', '#3A3A42', 4) + el(50, 68, 27, 17, '#F3F0E8', -10) + pa('M22 62Q18 78 34 84Q40 74 36 64Z', '#2F3038') + el(46, 66, 18, 10, '#DEDACD', 8) + li('M70 62Q86 54 80 38Q78 30 84 26', '#23242C', 8) + ci(87, 25, 9, '#23242C') + li('M93 25Q112 28 111 50', '#3A3A42', 4.4) + ci(90, 23, 3.2, '#F3F0E8') + ci(90.6, 23, 1.9, '#2B2340'),
    armadillo:
      li('M26 96Q8 98 4 110', '#B79A86', 6) + li('M40 98V111M72 98V111', '#9A7D6A', 10) + pa('M18 102Q16 58 54 58Q88 58 88 102Z', '#B79A86') + pa('M34 62Q24 78 26 102h7Q31 78 42 59.6ZM50 58Q44 78 45 102h7Q51 78 58 58.2ZM68 61Q66 80 65 102h7Q73 82 76 66Z', '#96796A') + li('M32 101V111M64 101V111', '#B79A86', 10) + pa('M78 92Q80 72 94 74Q104 78 117 97Q108 104 92 102Q80 102 78 92Z', '#CDB3A1') + el(86, 66, 4.6, 11, '#96796A', -14) + el(94, 67, 4.6, 11, '#CDB3A1', 8) + el(94, 68, 2.2, 7, '#E3B7AA', 8) + ci(115, 97, 2.6, '#4A3A38') + eye(97, 85, 3.4),
    suricata:
      li('M44 104Q22 110 10 98', '#B08A5C', 6) + li('M16 103L10 98', '#4A372B', 6) + el(54, 82, 18, 28, '#C9A273') + el(60, 84, 11, 22, '#F0E0C4') + li('M38 72l10 4M36 84l10 3M39 96l9 2', '#A37C50', 3) + re(38, 105, 22, 9, 4.5, '#B08A5C') + re(56, 105, 22, 9, 4.5, '#C9A273') + li('M50 66Q56 82 68 82M62 64Q72 76 78 76', '#B08A5C', 7) +
      ci(48, 40, 5, '#4A372B') + el(64, 40, 17, 15, '#C9A273') + pa('M72 36L94 47Q92 53 74 53Z', '#F0E0C4') + ci(92, 47, 3, '#2B2340') + el(71, 38, 7, 5.6, '#4A372B', 14) + eye(72, 37, 3.4),
    perezoso:
      re(0, 14, 120, 9, 4.5, '#8A5F3C') + pa('M100 14Q108 0 118 6Q114 16 104 18Z', '#6E9A52') + li('M32 60Q24 40 30 18M84 62Q94 40 86 18', '#8C7558', 13) + li('M26 14v9M31 13v10M36 14v9M82 14v9M87 13v10M92 14v9', '#EFE4CF', 3) + el(56, 74, 34, 26, '#A48B6A') + el(50, 82, 22, 13, '#BBA484') + li('M30 92Q28 106 42 107M76 94Q82 108 66 109', '#8C7558', 12) + li('M42 104v8M47 105v7M62 106v7M67 106v8', '#EFE4CF', 3) +
      ci(80, 66, 20, '#A48B6A') + el(84, 68, 16, 14, '#EADBBF') + li('M78 66l-8 5M90 66l8 5', '#6A5138', 7) + el(85, 73, 4.6, 3.2, '#3A2C26') + li('M79 79q6 2 12 0', '#8C7558', 2) + eye(78, 65, 3) + eye(91, 65, 3),
    koala: quad({ cute: false, c: '#9AA3AD', b: '#E9ECEE', d: '#7B848F', w: 44, h: 42, leg: 10, legW: 13, r: 21, cx: 48, hx: 0, hy: -2, ears: 'none', tail: 'none', snout: 0.1, nose: '#9AA3AD', back: ({ x, y }) => ci(x - 19, y - 12, 12, '#7B848F') + ci(x - 19, y - 11, 7, '#E9ECEE') + ci(x + 17, y - 14, 12, '#9AA3AD') + ci(x + 17, y - 13, 7, '#E9ECEE'), face: ({ x, y }) => el(x + 10, y + 11, 11, 6, '#E9ECEE') + el(x + 11, y + 2, 6, 9, '#3C3F48') + eye(x + 19, y - 3, 3.4) }),
    cuco: bird({ cute: false, c: '#7F8C99', b: '#F1EEE6', wing: '#64717E', d: '#D9A23A', w: 52, h: 34, leg: 13, r: 13, hx: -2, hy: -8, beak: [12, 6], beakC: '#4B4A52', tail: [26, 8], tailC: '#4E5965', back: ({ cx, cy }) => li(`M${n(cx + 2)} ${n(cy + 5)}q8 4 17 0M${n(cx - 2)} ${n(cy + 11)}q9 4 18 0`, '#8C99A5', 2.2) + li(`M${n(cx - 46)} ${n(cy - 4)}l5 9M${n(cx - 37)} ${n(cy - 4)}l5 8`, '#F1EEE6', 2.6), front: ({ x, y }) => `<circle cx="${n(x + 3.9)}" cy="${n(y - 2.1)}" r="4.6" fill="none" stroke="#E8B63E" stroke-width="2"/>` }),
    zarigueya: quad({ cute: false, c: '#A7A3A6', b: '#D8D4D2', d: '#7E797E', w: 56, h: 36, leg: 13, legW: 9, r: 15, cx: 50, hx: 2, hy: 2, neckW: 24, ears: 'none', tail: 'none', snout: 0.1, nose: '#F4F0EA', behind: () => li('M28 92Q6 96 8 76Q10 64 20 68', '#E0B4A8', 5), body: ({ cx, cy }) => li(`M${n(cx - 20)} ${n(cy - 12)}l-4 -7M${n(cx - 8)} ${n(cy - 16)}l-3 -7M${n(cx + 5)} ${n(cy - 16)}l-2 -7`, '#7E797E', 3), back: ({ x, y }) => ci(x - 9, y - 12, 6.6, '#3C383E') + ci(x + 4, y - 14, 6.6, '#3C383E') + ci(x + 5, y - 15, 3, '#E0B4A8'), face: ({ x, y }) => el(x, y, 14, 13, '#F4F0EA') + pa(`M${n(x + 4)} ${n(y - 10)}L${n(x + 31)} ${n(y + 8)}Q${n(x + 20)} ${n(y + 14)} ${n(x)} ${n(y + 12)}Z`, '#F4F0EA') + ci(x + 30, y + 7, 3.2, '#E08E86') + el(x + 5, y - 2, 6, 4.4, '#8A858A', 24) }),
    panda:
      li('M40 74Q22 86 30 100', '#2C2B33', 15) + el(54, 84, 30, 28, '#F5F3EE') + pa('M26 74Q54 56 82 74Q80 84 54 80Q30 84 26 74Z', '#2C2B33') + el(34, 104, 15, 10, '#2C2B33') + el(76, 104, 15, 10, '#2C2B33') + ci(74, 103, 4.6, '#8A8790') + li('M74 74Q90 82 88 94', '#2C2B33', 14) + li('M84 104L100 62', '#6E9A52', 5) + pa('M100 62Q98 46 110 44Q112 56 100 62ZM97 70Q108 62 116 68Q110 78 97 70Z', '#8DBB68') +
      ci(40, 24, 9.5, '#2C2B33') + ci(76, 23, 9.5, '#2C2B33') + el(60, 42, 27, 23, '#F5F3EE') + el(53, 42, 7, 8.6, '#2C2B33', 24) + el(76, 41, 6.4, 8.2, '#2C2B33', -24) + el(67, 50, 4.4, 3, '#2C2B33') + li('M62 56q5 2 10 0', '#8A8790', 2) + ci(54.5, 41, 2.8, '#FFFFFF') + ci(54.9, 41, 1.7, '#2B2340') + ci(75, 40, 2.6, '#FFFFFF') + ci(75.4, 40, 1.6, '#2B2340'),
  },
};

/** Los que se salen de la caja se encogen un poco sobre sus pies; el número es lo que se mueven a la derecha. */
const TIGHT = {
  'cangrejo-ermitano': 0, conejo: 0, gacela: 0, hipopotamo: 1, mangosta: 1, caracol: 0, castor: 3, cisne: 0, bisonte: 1, ciervo: 0, gloton: 7, lobezno: 4, mamut: 0, marmota: 2, mapache: 2,
  tejon: 3, picapinos: 0, abejaruco: 4, orix: 0,
  cerdo: 2, lince: 0, dragoncito: 2, pulpo: 0,
  elefante: 0, galgo: 2, vencejo: 0,
  anquilosaurio: 1, dimetrodon: 1, diplodocus: 0, espinosaurio: 1, estegosaurio: 1, paquicefalo: 2, parasaurolofo: 1, plesiosaurio: 0, velociraptor: 1,
};
const fitted = (id, art) => (TIGHT[id] === undefined ? art : `<g transform="translate(${n(60 * 0.08 + TIGHT[id])} ${n(FEET * 0.08)}) scale(0.92)">${art}</g>`);

let count = 0;
for (const [world, friends] of Object.entries(WORLDS)) {
  mkdirSync(join(OUT, world), { recursive: true });
  for (const [id, art] of Object.entries(friends)) {
    writeFileSync(join(OUT, world, `${id}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${fitted(id, art)}</svg>\n`);
    count++;
  }
}
console.log(`${count} amigos`);
