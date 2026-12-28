// Kiplings: the places outside the rooms. The hill cut open, the quiet corner, Kip's work table, the meadow, the shelf over the
// study sheet, and the ten stages of the Odd Olympics.
// All of it is drawn in the coordinates of the 480 x 270 every window shows, inside pictures of 640 x 360, as the rooms are.
pal(NEST);
(() => {
const { tone: shade, ball, tube, inOval, inBox, inShape, form, oval, turned, field, limb, rows, cells, puffs, M } = KT;
const place = (name, paint) => scene(`kiplings_${name}`, { ...SCENE }, layer('all', VIEW, paint));
const [L, T, Rt, B] = [-80, -90, 560, 270]; // the edges of the whole picture

// ---------------------------------------------------------------- brushes for the open air
const SKY = { day: ['#5fa8dc', '#79bbe4', '#97cdea', '#b9dff0', '#dcf0f0'], late: ['#6a7fc0', '#94a0d0', '#c8b4cc', '#f0c4a8', '#ffe0a8'], night: ['#0c1433', '#111c44', '#182858', '#22386c', '#2f4c80'] };
/** A sky in even bands that grow narrower towards the ground. */
const sky = (c, foot, cols) => { const n = cols.length; for (let y = T; y < foot; y += 1) { const v = ((y - T) / (foot - T)) ** 1.25; c.hline(L, y, 640, cols[Math.min(n - 1, Math.floor(v * n))]); } };
/** Everything below a line, with a lit edge on it. */
const ridge = (c, line, body, lit, edge = 1, foot = B) => { for (let x = L; x < Rt; x += 1) { const y = Math.round(line(x)); c.vline(x, y, foot - y, body); if (lit) c.vline(x, y, edge, lit); } };
const LEAF = [['#1d4537', '#2f6b44', '#4c9150', '#82bf5a', '#b4d873'], ['#24503a', '#3a7a48', '#5fa052', '#94c861', '#c6e27c'], ['#6a3a2a', '#a85a30', '#e08a3c', '#ffbe55', '#ffe6a0'], ['#1f4a4a', '#2f6e66', '#4a9484', '#84c4a4', '#bfe6c4']];
/** Leaves as one mass: lumps that share their light, a dark line round all of it, a few notches where one lump stands before another. */
function crown(c, lumps, cols, line = 'k') {
  const at = (x, y) => lumps.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.08) <= r + 0.35);
  const [x0, y0, x1, y1] = [Math.min(...lumps.map(([a, , r]) => a - r)), Math.min(...lumps.map(([, b, r]) => b - r)), Math.max(...lumps.map(([a, , r]) => a + r)), Math.max(...lumps.map(([, b, r]) => b + r))];
  form(c, [x0, y0, x1, y1], at, (x, y) => { let v = 0; for (const [a, b, r] of lumps) { const [i, j] = [(x - a) / r, ((y - b) * 1.08) / r]; const d = i * i + j * j; if (d <= 1.06) v = Math.max(v, (-0.52 * i - 0.72 * j + 0.5 * Math.sqrt(Math.max(0, 1 - d)) + 0.5) / 1.5 - ((y - y0) / (y1 - y0)) * 0.16); } return shade(cols, v); }, line);
}
/** A round tree on a trunk that spreads into the ground. */
function tree(c, x, y, s, cols = LEAF[0]) {
  const h = Math.round(16 * s); form(c, [x - 5 * s, y - h, x + 6 * s, y], (i, j) => { const k = (y - j) / h; return j <= y && j > y - h - 3 && Math.abs(i - x) <= 1.8 * s + (1 - Math.min(1, k * 2.6)) ** 2 * 3 * s; }, tube(x - 2 * s, x + 2 * s, ['i', 'j', 'l', 'm']), 'k');
  crown(c, [[x, y - h - 13 * s, 10 * s], [x - 10 * s, y - h - 6 * s, 8 * s], [x + 10 * s, y - h - 5 * s, 7.6 * s], [x, y - h - 4 * s, 8 * s]], cols);
}
const fir = (c, x, y, h, [low, mid, lit]) => { c.rect(x - 1, y - 4, 4, 5, 'k'); c.rect(x, y - 4, 2, 4, 'j'); const w = h * 0.34; form(c, [x - w, y - h, x + w + 1, y - 3], (i, j) => { const k = (j - (y - h)) / (h - 4); if (k < 0 || k > 1) return false; const s = (k * 3) % 1; return Math.abs(i - x - 0.5) <= (0.12 + k * 0.62 + s * 0.3) * w * (0.55 + k * 0.45); }, (i, j) => { const k = (((j - (y - h)) / (h - 4)) * 3) % 1; return k > 0.8 ? low : i < x - 0.5 && k < 0.6 ? lit : i > x + w * 0.3 ? low : mid; }, 'k'); };
/** A tuft of grass: three to five blades from one spot. */
const tuft = (c, x, y, s, [low, mid, lit]) => { for (const [dx, h, k] of [[-3, 3, low], [-1, 5, mid], [1, 6, lit], [3, 4, mid]].slice(0, s > 1 ? 4 : 3)) c.line(x + Math.round(dx / 3), y, x + dx, y - Math.round(h * s * 0.8), k); };
const FLOWER = { red: ['X', 'x'], gold: ['O', 'o'], white: ['W', 'z'], pink: ['E', 'e'], blue: ['C', 'c'] };
/** A flower with five petals on a stem with a leaf. */
const flower = (c, x, y, h, name, leaf = ['V', 'g']) => { const [a, b] = FLOWER[name]; c.vline(x, y - h, h, leaf[0]); c.px(x + 1, y - 2, leaf[1]); c.px(x + 2, y - 3, leaf[1]); rows(c, x - 2, y - h - 4, ['.aa..', 'aaaab', 'aaYab', '.aabb', '..bb.'], { a, b }); };
const smallflower = (c, x, y, name) => { const [a, b] = FLOWER[name]; c.px(x, y + 1, 'V'); rows(c, x - 1, y - 2, ['.a.', 'aYb', '.b.'], { a, b }); };
/** A wooden sign, a box, a counter: lit above and on the left. */
const slab = (c, x, y, w, h, [low, mid, lit] = ['j', 'l', 'n']) => { c.rect(x - 1, y - 1, w + 2, h + 2, 'k'); c.rect(x, y, w, h, mid); c.hline(x, y, w, lit); c.vline(x, y, h, lit); if (h > 2) c.hline(x + 1, y + h - 1, w - 1, low); if (w > 2) c.vline(x + w - 1, y + 1, h - 1, low); };
const pole = (c, x, y, w, h, cols = ['j', 'l', 'm', 'n']) => { c.rect(x - 1, y - 1, w + 2, h + 1, 'k'); for (let i = 0; i < w; i += 1) c.vline(x + i, y, h, tube(0, w - 1, cols)(i)); };
/** A shadow on the ground: a darker tone of it, never black. */
const cast = (c, x, y, rx, ry, k) => oval(c, x, y, rx, ry, k);
const HILLS = { far: '#8fc3c9', mid: '#6fae8c', lit: '#9ccf86' };

// ---------------------------------------------------------------- the hill, cut open
const ROOMS6 = [[70, 44], [239, 44], [70, 118], [239, 118], [70, 192], [239, 192]];
const ease = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/**
 * The ground on top. The left shoulder is level: there the roof of the house comes out of the hill, and the attic lies under it.
 * Over the stage the hill is at its highest, and on the right it has a second shoulder for the old tree.
 */
const top = (x) => 218 - 132 * ease(-82, -14, x) - 54 * ease(213, 237, x) + 66 * ease(398, 440, x) + 120 * ease(500, 560, x) + Math.sin(x / 23) * 1.2;
/** The underside of the roof over the attic: where its rafters begin. They are the ones that are painted in the room itself. */
const eaves = (x) => 70 - Math.min(x - 70, 226 - x) * 0.36;
const HILLSKY = 236;
const inHill = (x, y) => y > top(x) + 2;
place('hill', (c) => {
  sky(c, HILLSKY, SKY.day);
  for (const [x, y, k] of [[-58, -40, 1.5], [70, -66, 1.8], [400, -58, 1.7], [506, -10, 1.1], [-40, 40, 0.9], [505, 60, 0.8], [2, 46, 0.6], [462, 22, 0.5], [330, 10, 0.6]]) cloud(c, x, y, k, '#ffffff', '#e2f2f6');
  ridge(c, (x) => 166 + Math.sin(x / 37 + 1) * 12, HILLS.far, '#a8d4d4'); ridge(c, (x) => 192 + Math.sin(x / 29 - 1) * 9, HILLS.mid, HILLS.lit, 2);
  for (const [x, y, s] of [[-66, 200, 0.6], [-46, 204, 0.5], [534, 203, 0.6], [552, 208, 0.5]]) tree(c, x, y, s, LEAF[3]);
  ridge(c, () => 222, 'g', 'G', 2);
  // the earth, in layers, with what the years have left in it
  earth(c, L, 20, 640, 130, inHill, ['t', 't', 's', 's', 'r'], 5); earth(c, L, 150, 640, 120, inHill, ['r', 'r', 'q', 'q', 'p'], 8);
  for (const [x, dx, dy, t, b, s] of [[449, 4, 62, 8, 5, 2], [441, -16, 36, 6, 4, 3], [458, 18, 44, 6, 4, 1]]) root(c, x, top(x) + 5, dx, dy, t, b, s, 3);
  for (const [x, y, rx, ry, d] of [[26, 116, 9, 6, 0], [48, 178, 8, 6, 1], [-14, 190, 10, 7, 1], [452, 184, 9, 6, 1], [462, 214, 10, 7, 1], [52, 104, 6, 4, 0], [412, 112, 6, 4, 0]]) stone(c, x, y, rx, ry, Boolean(d));
  // a shell from the time when all this was sea, a bone, and what a mole has dug
  oval(c, 420, 162, 11.45, 10.45, 'k'); for (let a = 0; a < 15; a += 0.04) { const r = 9.6 - a * 0.62; if (r < 1) break; const [x, y] = [420 + Math.cos(a) * r, 162 + Math.sin(a) * r * 0.92]; const lit = Math.cos(a + 2.4) > 0; c.rect(Math.round(x), Math.round(y), 2, 2, lit ? 'z' : 'Z'); if (Math.floor(a * 4) % 2 === 0) c.px(Math.round(x), Math.round(y), '#6e5a50'); }
  rows(c, 14, 218, ['.ww........ww.', 'wWww......wWww', 'wwwwwwwwwwwwwz', '.zzwwwwwwwzzz.', '.wwz......wwz.', '.zz........zz.']);
  form(c, [-4, 136, 62, 158], (x, y) => { const m = 148 + Math.sin(x / 9) * 3; return x > -2 && x < 58 && Math.abs(y - m) < 6.4 * Math.sqrt(Math.max(0, 1 - ((x - 28) / 31) ** 6)); }, (x, y) => (y > 148 + Math.sin(x / 9) * 3 + 3.4 ? 'q' : '#150c11'), 'p');
  rows(c, 18, 140, ['....DDDDD.....', '..DDDDDDDDD...', '.DDDDDDDDDDD..', '.DDDkDDDDDDDd.', 'EEDDDDDDDDDDd.', 'EEDDDDDDDDDDdd', '.DDDDDDDDDDdd.', '..zzDDDDDzzd..', '..z.z...z.z...'], { D: '#5a5464', d: '#403a4a' }); rows(c, 40, 141, ['..OO..', '.jjjj.', '.OYYO.', '.OYYO.', '.jjjj.']);
  // the shaft between the rooms, and the dark behind every room
  c.rect(229, 66, 8, 192, '#150c11'); for (const [x, y] of ROOMS6.slice(1)) c.rect(x - 2, y - 2, 161, 66, '#150c11');
  // on the right shoulder the old tree
  tree(c, 447, Math.round(top(447)) + 3, 1.7);
  moss(c, L, Rt, (x) => Math.round(top(x)), 7, 6);
  puffs(c, [[198, 12, 3.4], [203, 3, 4.6], [211, -9, 6], [222, -25, 7.6], [238, -43, 9.4]], ['#cfe0ea', '#eef6f8', '#ffffff']); // smoke of the kitchen fire
  // on the left one, before the house, the letter box and a fence
  const lawn = (x) => Math.round(top(x)) + 1;
  { const y = lawn(0); for (const d of [11, 5]) { c.rect(-31, y - d - 1, 48, 4, 'k'); c.hline(-30, y - d, 46, 'w'); c.hline(-30, y - d + 1, 46, 'z'); } for (let x = -28; x < 14; x += 7) { c.rect(x - 1, y - 14, 5, 15, 'k'); c.px(x + 1, y - 15, 'k'); c.rect(x, y - 13, 3, 13, 'w'); c.vline(x + 2, y - 13, 13, 'z'); c.px(x, y - 14, 'k'); c.px(x + 1, y - 14, 'W'); c.px(x + 2, y - 14, 'k'); } }
  { const y = lawn(30); c.rect(28, y - 14, 5, 15, 'k'); c.vline(29, y - 14, 15, 'n'); c.vline(30, y - 14, 15, 'l'); c.vline(31, y - 14, 15, 'j'); form(c, [21, y - 27, 40, y - 14], (i, j) => i >= 21 && i <= 40 && j <= y - 14 && j >= y - 27 && (j > y - 20 || Math.hypot(i - 30.5, (j - y + 19) * 1.25) < 10.2), (i, j) => (i > 37 || j > y - 16 ? '#8f2f36' : j < y - 24 && i < 34 ? 'X' : 'x'), 'k'); c.rect(25, y - 20, 9, 2, 'k'); rows(c, 26, y - 23, ['wwwwwww', 'wZwwwZw', 'wwZwZww']); c.vline(43, y - 25, 9, 'k'); c.vline(42, y - 25, 10, 'j'); c.rect(42, y - 28, 7, 6, 'k'); c.rect(43, y - 27, 5, 4, 'O'); c.hline(43, y - 27, 5, 'Y'); }
});
place('hillfront', (c) => {
  for (const [x, y] of ROOMS6.slice(1)) { // timber round every room
    const hole = (i, j) => inBox(x, y, 157, 62, 8)(i, j) || (j > y + 30 && inBox(x, y, 157, 62, 1)(i, j)); const out = (i, j) => inBox(x - 4, y - 4, 165, 70, 6)(i, j);
    form(c, [x - 4, y - 4, x + 161, y + 66], (i, j) => out(i, j) && !hole(i, j), (i, j) => { if (!out(i - 1, j) || !out(i + 1, j) || !out(i, j - 1) || !out(i, j + 1)) return 'k'; if (hole(i - 1, j) || hole(i + 1, j) || hole(i, j - 1) || hole(i, j + 1)) return 'k'; return hole(i + 2, j) || hole(i, j + 2) || (j < y && j > y - 3) ? (j < y - 1 || (i < x - 1 && j < y + 58) ? 'n' : 'l') : 'l'; });
    c.hline(x + 6, y - 3, 145, 'n'); c.hline(x + 6, y - 2, 145, 'l'); c.hline(x + 6, y + 63, 145, 'l'); c.hline(x + 6, y + 64, 145, 'j');
    for (let i = x + 12; i < x + 146; i += 31) { c.hline(i, y - 2, 9, 'j'); c.hline(i + 14, y + 64, 8, 'i'); }
    for (const i of [x + 30, x + 121]) { c.rect(i - 1, y - 5, 9, 6, 'k'); for (let k = 0; k < 7; k += 1) c.vline(i + k, y - 4, 4, k % 2 ? 'Z' : 'w'); c.hline(i, y - 1, 7, 'Z'); } // bound with rope
  }
  // the attic has no timber round it but the house itself: posts, a floor, and over it the roof, which stands out of the hill
  for (const [x, w] of [[66, 4], [227, 4]]) for (let y = Math.round(eaves(Math.min(226, Math.max(70, x)))); y < 111; y += 1) { c.rect(x, y, w, 1, 'k'); c.px(x === 66 ? 67 : 227, y, 'n'); c.px(x === 66 ? 68 : 228, y, 'l'); if (x === 66) c.px(69, y, 'k'); }
  c.rect(66, 106, 165, 5, 'k'); c.hline(67, 107, 163, 'n'); c.hline(67, 108, 163, 'l'); c.hline(67, 109, 163, 'j'); for (let x = 82; x < 220; x += 31) c.hline(x, 108, 9, 'j');
  const TILE = [['#7e3a36', '#a3493f', '#c4624c', '#e08a68'], ['#5a2a30', '#7e3a36', '#99443c', '#b85a48']]; const n = SKY.day.length;
  for (let x = 56; x < 241; x += 1) {
    const u = Math.round(eaves(x)); const ground = x > 214 ? Math.round(top(x)) : 999; if (x > 228) continue;
    if (x >= 70 && x < 227) for (let y = 44; y < u - 12; y += 1) c.px(x, y, SKY.day[Math.min(n - 1, Math.floor(((y - T) / (HILLSKY - T)) ** 1.25 * n))]);
    const [low, mid, lit, hi] = TILE[x < 148 ? 0 : 1];
    for (let y = u - 13; y <= u + 4; y += 1) { if (y > ground + 1) continue; const up = u - 1 - y; let k = 'k';
      if (up >= 0 && up < 11 && x > 57) { const line = Math.floor(up / 3.7); const at = (x + line * 3 + 60) % 7; k = up === 10 ? hi : Math.floor(up) % 4 === 0 && up < 9 ? low : at === 0 ? low : at === 1 && x < 148 ? hi : line % 2 ? mid : lit; if (up === 0) k = 'k'; } else if (up < 0 && up > -5 && x > 57) k = ['n', 'l', 'j', 'k'][-up - 1];
      c.px(x, y, k); }
  }
  c.rect(142, 28, 13, 7, 'k'); c.rect(143, 29, 11, 5, '#a3493f'); c.hline(143, 29, 11, '#e08a68'); c.hline(143, 33, 11, '#7e3a36'); c.vline(148, 30, 3, '#7e3a36'); // the ridge
  // the chimney on the roof
  c.rect(190, 21, 15, 32, 'k'); for (let y = 22; y < 53; y += 1) for (let x = 191; x < 204; x += 1) { if (y > eaves(x) - 11) continue; c.px(x, y, (y - 22) % 4 === 3 || (x + ((y - 22) >> 2) * 4) % 8 === 7 ? '#54262a' : x < 194 ? '#b85a48' : x > 200 ? '#6b2f30' : '#8a3f3a'); } for (let x = 189; x < 206; x += 1) for (let y = Math.round(eaves(x)) - 11; y < 54; y += 1) { const u = Math.round(eaves(x)); const up = u - 1 - y; const line = Math.floor(up / 3.7); const at = (x + line * 3 + 60) % 7; if (up >= 1) c.px(x, y, up === 10 ? 'k' : up % 4 === 0 || at === 0 ? TILE[1][0] : line % 2 ? TILE[1][1] : TILE[1][2]); } slab(c, 188, 19, 19, 4, ['#6b2f30', '#a3493f', '#d98a68']);
  // moss and grass where the hill meets the roof
  for (let x = 225; x < 235; x += 1) { const y = Math.round(top(x)); const next = Math.round(top(x - 1)); c.vline(x, y, Math.max(6, next - y + 4), 'g'); c.vline(x, y + Math.max(4, next - y + 2), 3, 'V'); c.vline(x, y, 2, 'G'); if (x % 2) { c.vline(x - 1, y - 2, 3, 'g'); c.px(x - 2, y - 3, 'G'); } }
  for (let x = 50; x < 66; x += 2) { const y = Math.round(top(x)) + 2; c.vline(x, y - 3 - (x % 5), 4 + (x % 5), x % 4 ? 'g' : 'G'); }
  // the ladder in the shaft: its rungs run from post to post
  for (let y = 72; y < 256; y += 6) { c.rect(230, y - 1, 6, 4, 'k'); c.hline(230, y, 6, 'n'); c.hline(230, y + 1, 6, 'l'); c.px(229, y, 'w'); c.px(236, y, 'w'); c.px(229, y + 1, 'Z'); c.px(236, y + 1, 'Z'); }
  for (const [x] of [[384, 0]]) for (let k = 0; k < 3; k += 1) for (let j = 0; j < 12 + k * 5; j += 1) { const i = x + k * 5 + Math.round(Math.sin(j / 3 + k)); c.px(i, 38 + j, 'V'); if (j % 4 === 1) { c.px(i - 1, 38 + j, 'g'); c.px(i - 2, 38 + j, 'G'); } if (j % 4 === 3) { c.px(i + 1, 38 + j, 'g'); c.px(i + 2, 38 + j, 'G'); } }
  // the grass in front of it all
  moss(c, L, Rt, (x) => Math.round(263 + Math.sin(x / 31) * 2), 21, 9);
  for (const [x, h, k] of [[-52, 12, 'red'], [-20, 9, 'white'], [18, 13, 'gold'], [34, 9, 'red'], [58, 8, 'white'], [412, 12, 'pink'], [428, 8, 'white'], [452, 13, 'red'], [468, 9, 'gold'], [500, 11, 'white'], [530, 13, 'pink'], [233, 5, 'gold']]) flower(c, x, Math.round(264 + Math.sin(x / 31) * 2), h, k);
});

// ---------------------------------------------------------------- the quiet corner
place('closeup', (c) => {
  // the wall, in a few tones round the light that hangs behind the one who stands here
  const [cx, cy] = [150, 96];
  const near = (x, y) => Math.hypot((x - cx) / 1.06, (y - cy) / 1.1);
  const WALL = [[62, '#7a5644'], [84, '#66463c'], [112, '#543935'], [148, '#442e2f'], [200, '#36252a'], [270, '#2b1d24'], [999, '#22171e']];
  field({ px: (x, y, k) => c.px(x + L, y + T, k) }, 640, 296, (i, j) => { const [x, y] = [i + L, j + T]; const d = near(x, y); const at = WALL.findIndex(([r]) => d < r); const seam = (x + 400) % 26 === 0; return WALL[Math.min(WALL.length - 1, at + (seam ? 1 : 0))][1]; });
  // things that stand further back: no dark lines, two or three tones each
  const SOFT = { shelf: ['#2a1c22', '#4c3531', '#6a4a3a'], a: ['#5a3038', '#74404a'], b: ['#30454e', '#40606a'], d: ['#6e5230', '#8a6a3e'], e: ['#3c5240', '#527256'], f: ['#50385a', '#684a74'] };
  const books = (x, y, list) => { let at = x; for (const [w, h, k, lean] of list) { const [low, mid] = SOFT[k]; for (let j = 0; j < h; j += 1) { const s = lean ? Math.round(j * 0.3) : 0; c.hline(at + s, y - 1 - j, w, mid); c.px(at + s + w - 1, y - 1 - j, low); } c.hline(at + (lean ? Math.round((h - 3) * 0.3) : 0), y - h + 2, w - 1, low); at += w + (lean ? 4 : 0); } };
  const rack = (x, y, w, h, boards) => { c.rect(x, y, w, h, SOFT.shelf[0]); c.rect(x - 3, y - 4, w + 6, 4, SOFT.shelf[2]); c.hline(x - 3, y - 1, w + 6, SOFT.shelf[1]); c.rect(x - 3, y, 3, h, SOFT.shelf[1]); c.rect(x + w, y, 3, h, SOFT.shelf[1]); for (const b of boards) { c.rect(x, b, w, 3, SOFT.shelf[2]); c.hline(x, b + 2, w, SOFT.shelf[1]); } };
  rack(-34, 60, 56, 140, [98, 134, 170]); books(-32, 98, [[6, 24, 'a'], [5, 28, 'b'], [7, 22, 'd'], [5, 26, 'f'], [6, 24, 'e', 1]]); oval(c, 12, 91, 7, 7, '#40606a'); oval(c, 10, 89, 4, 4, '#56808a'); c.rect(9, 97, 7, 1, '#30454e'); books(-30, 134, [[7, 20, 'e'], [6, 26, 'f'], [6, 24, 'a'], [5, 20, 'b']]); rows(c, 2, 116, ['......ee....', '..ee.eEe....', '.eEeeEe.ee..', '..eEeE.eEe..', '...eEeeEe...', '....eEEe....', '...dddddd...', '...dDDDDd...', '...dDDDDd...', '...dDDDDd...', '....dDDd....', '....dDDd....', '....dDDd....', '....dDDd....', '....dDDd....', '....dDDd....', '....dDDd....', '....dDDd....'].map((r) => r).slice(0, 18), { e: '#3c5240', E: '#527256', d: '#6e4030', D: '#8a5440' }); books(-32, 170, [[8, 22, 'b'], [8, 18, 'd'], [6, 24, 'a'], [6, 21, 'e'], [7, 24, 'f'], [6, 20, 'd', 1]]); rows(c, -28, 178, ['..aaaaaaaaaaaaaaaa..', '.aAAAAAAAAAAAAAAAAa.', 'aAAbAAAbAAAbAAAbAAAa', 'aAbAbAbAbAbAbAbAbAAa', 'aAAbAAAbAAAbAAAbAAAa', 'aAbAbAbAbAbAbAbAbAAa', 'aAAbAAAbAAAbAAAbAAAa', 'aAAAAAAAAAAAAAAAAAAa'].flatMap((r) => [r, r]).slice(0, 16), { a: '#5a4030', A: '#7a5a3e', b: '#5a4030' });
  rack(446, 74, 52, 126, [112, 150]); books(449, 112, [[7, 26, 'f'], [6, 22, 'd'], [6, 28, 'a'], [7, 24, 'b'], [5, 20, 'e', 1]]); books(449, 150, [[8, 22, 'd'], [7, 26, 'e'], [6, 21, 'b'], [6, 25, 'a'], [8, 23, 'f']]);
  // a picture of the hill, and a string of drying herbs at the left
  c.rect(42, 58, 34, 28, '#6a4a3a'); c.rect(44, 60, 30, 24, '#3a4f5e'); form(c, [44, 60, 73, 83], (x, y) => y > 76 - Math.sin((x - 44) / 9.5) * 9, '#4c6a50'); oval(c, 66, 66, 3, 3, '#c79a5e'); c.vline(59, 48, 3, '#543935'); c.line(59, 50, 46, 58, '#543935'); c.line(59, 50, 72, 58, '#543935');
  // the lamp on its cord
  c.vline(150, T, T * -1 + 34, '#2b1d24'); c.vline(151, T, T * -1 + 34, '#2b1d24');
  oval(c, 150.5, 52, 25, 20, '#8a6248'); form(c, [128, 34, 173, 70], (x, y) => inOval(150.5, 52, 20.45, 16.45)(x, y), (x, y) => { const s = Math.abs(((Math.asin(Math.max(-1, Math.min(1, (x - 150.5) / (20.6 * Math.sqrt(Math.max(0.02, 1 - ((y - 52) / 16.6) ** 2)))))) / Math.PI) * 6 + 12) % 1 - 0.5); const d = Math.hypot((x - 150.5) / 20, (y - 54) / 16); return s > 0.42 ? '#d9862f' : d < 0.4 ? '#fff3da' : d < 0.72 ? 'Y' : '#ffca72'; }); c.rect(144, 33, 14, 3, '#6a3d33'); c.rect(145, 67, 12, 3, '#6a3d33'); c.vline(150, 70, 5, '#c97a30'); c.vline(151, 70, 5, '#8a4326');
  // a skirting board, the floor in long boards, lighter where the light falls on it
  c.rect(L, 196, 640, 8, '#2b1d24'); for (let x = L; x < Rt; x += 1) { const d = Math.abs(x - cx); c.vline(x, 197, 6, d < 74 ? '#5a3f38' : d < 124 ? '#4c3432' : d < 190 ? '#3f2b2d' : '#31212a'); c.px(x, 196, d < 74 ? '#7a5644' : d < 124 ? '#66463c' : d < 190 ? '#543935' : '#3f2b2d'); }
  const FLOOR = ['#7d5540', '#6b4838', '#593b32', '#47302b', '#372427']; const seams = [204, 211, 221, 234, 250, 270];
  for (let y = 204; y < B; y += 1) { const row = seams.findIndex((s, i) => y >= s && y < (seams[i + 1] || 999)); for (let x = L; x < Rt; x += 1) { const d = Math.hypot((x - cx) / 1.7, (y - 226) * 1.5); const i = d < 58 ? 0 : d < 84 ? 1 : d < 116 ? 2 : d < 160 ? 3 : 4; const joint = (x + 200 + row * 67) % 118 === 0; c.px(x, y, seams.includes(y) || joint ? FLOOR[Math.min(4, i + 1)] : FLOOR[i]); } }
  // the rug: rings, and a fringe at both ends
  const rug = (r) => inOval(150, 229, 88 * r + 0.4, 21 * r + 0.4);
  for (let i = -21; i <= 21; i += 3) { const w = Math.round(88 * Math.sqrt(Math.max(0, 1 - (i / 21.4) ** 2))); if (w > 24 && Math.abs(i) < 17) for (const s of [-1, 1]) c.hline(s > 0 ? 150 + w : 150 - w - 4, 229 + i, 5, '#d9b98a'); }
  oval(c, 150, 232, 89, 21.4, '#3d2828'); form(c, [62, 208, 238, 250], rug(1), (x, y) => (rug(0.9)(x, y) ? rug(0.8)(x, y) ? rug(0.56)(x, y) ? rug(0.48)(x, y) ? '#b85a4a' : '#e6c48e' : '#2f6f70' : '#e6c48e' : '#9c4438'));
  for (let a = 0; a < 20; a += 1) { const [x, y] = [150 + Math.cos((a / 20) * TAU) * 60, 229 + Math.sin((a / 20) * TAU) * 14.3]; oval(c, x, y, 2.4, 1.3, '#59a39a'); }
});

// ---------------------------------------------------------------- Kip's work table
place('table', (c) => {
  const lamps = [73, 369];
  for (let y = T; y < 112; y += 1) for (let x = L; x < Rt; x += 1) { let v = 0; for (const lx of lamps) { const w = 12 + (y - 38) * 0.42; if (y > 38 && Math.abs(x - lx) < w) v = Math.max(v, Math.abs(x - lx) < w - 5 ? 2 : 1); } const far = Math.min(...lamps.map((lx) => Math.hypot(x - lx, y - 70))) > 170; const board = (x + 400) % 30; c.px(x, y, v === 2 ? (board === 0 ? '#36615e' : '#417069') : v === 1 ? (board === 0 ? '#2c4f4e' : '#34605c') : far ? (board === 0 ? '#142629' : '#1a3034') : board === 0 ? '#1a3034' : board === 1 ? '#294a4a' : '#223e40'); }
  c.rect(L, -20, 640, 9, 'k'); c.rect(L, -19, 640, 7, 'j'); c.hline(L, -19, 640, 'm'); c.hline(L, -18, 640, 'l');
  for (const lx of lamps) { c.vline(lx, T, 118, 'k'); c.vline(lx + 1, T, 118, '#4f4a58'); form(c, [lx - 14, 27, lx + 15, 40], (x, y) => y >= 28 && y <= 38 && Math.abs(x - lx - 0.5) <= 3 + ((y - 28) / 10) ** 1.7 * 11, (x, y) => (y === 38 ? 'Y' : shade(['#17595e', '#25817f', '#45b0a4', '#9be4d4'], 0.76 - (x - lx) * 0.035)), 'k'); c.rect(lx - 3, 39, 8, 2, 'Y'); c.rect(lx - 2, 41, 6, 1, 'O'); }
  /** A sheet that is pinned to the wall. */
  const sheet = (x, y, w, h, tint = ['#f0ddb4', '#fbeecd', '#cdb082']) => { c.rect(x + 1, y + 2, w, h, '#142629'); c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, tint[0]); c.hline(x + 1, y + 1, w - 2, tint[1]); c.hline(x + 1, y + h - 2, w - 2, tint[2]); const m = x + Math.floor(w / 2); rows(c, m - 1, y - 1, ['.kk.', 'kXxk', 'kxRk', '.kk.']); };
  const head = (x, y, k, d) => { rows(c, x, y, ['a...a', 'aa.aa', 'aaaaa', 'akaka', 'aaaab', '.abb.'], { a: k, b: d }); };
  const kin = (x, y) => { // two at the top, three below them, lines between
    head(x + 5, y, 'A', 'a'); head(x + 21, y, 'O', 'o'); c.hline(x + 11, y + 3, 9, '#8a6248'); c.vline(x + 15, y + 3, 7, '#8a6248'); c.hline(x + 2, y + 10, 27, '#8a6248'); for (const i of [2, 15, 28]) c.vline(x + i, y + 10, 4, '#8a6248'); head(x, y + 14, 'A', 'a'); head(x + 13, y + 14, 'E', 'e'); head(x + 26, y + 14, 'O', 'o'); };
  sheet(-6, 40, 37, 34); kin(-3, 47); sheet(406, 38, 37, 34); kin(409, 45); sheet(-70, 30, 37, 34); kin(-67, 37); sheet(502, 34, 37, 34); kin(505, 41);
  const eggs = (x, y, k, n) => { form(c, [x, y, x + 14, y + 18], (i, j) => { const v = (j - y - 10) / 8.6; return Math.abs(i - x - 7) <= 6.6 * Math.sqrt(Math.max(0, 1 - v * v)) * (1 + v * 0.17) && Math.abs(v) <= 1; }, 'W', '#6e4a3a'); for (const [i, j] of [[4, 6], [9, 9], [5, 13]].slice(0, n)) c.rect(x + i, y + j, 3, 2, k); };
  sheet(100, 42, 25, 30, ['#dfe8ea', '#f4f8f8', '#a9bcc4']); eggs(105, 47, 'B', 3); c.hline(103, 68, 13, '#7c93b0'); c.vline(121, 49, 16, '#7c93b0'); c.hline(120, 49, 3, '#7c93b0'); c.hline(120, 65, 3, '#7c93b0');
  sheet(317, 42, 25, 30, ['#dfe8ea', '#f4f8f8', '#a9bcc4']); eggs(322, 47, 'x', 2); c.hline(320, 68, 13, '#7c93b0'); c.line(334, 50, 338, 47, '#7c93b0'); c.line(334, 60, 338, 64, '#7c93b0');
  sheet(452, 46, 26, 26); for (const [i, k] of ['x', 'O', 'g', 'B', 'e', 'E'].entries()) { const [x, y] = [455 + (i % 3) * 7, 53 + Math.floor(i / 3) * 8]; c.rect(x, y, 6, 6, 'k'); c.rect(x + 1, y + 1, 4, 4, k); }
  // the table: its far edge, its boards, a drawer at the front
  c.rect(L, 107, 640, B - 107, 'k'); for (let y = 108; y < B; y += 1) for (let x = L; x < Rt; x += 1) { const near = Math.min(...lamps.map((lx) => Math.hypot((x - lx) / 1.5, (y - 116) * 1.9))); c.px(x, y, y === 108 ? 'n' : y === 109 ? '#c98b56' : near < 32 ? '#a56a43' : near < 46 ? '#96603f' : '#84503a'); }
  for (const y of [119, 134, 154, 178]) { c.hline(L, y, 640, '#6a3d33'); c.hline(L, y + 1, 640, '#935a3c'); }
  for (const [x, y, l] of [[-60, 126, 60], [140, 127, 90], [290, 126, 40], [450, 128, 70], [-30, 144, 90], [180, 147, 60], [260, 142, 34], [500, 145, 50], [-70, 166, 50], [150, 165, 70], [196, 169, 40], [470, 164, 60], [160, 187, 46], [234, 185, 60], [-40, 188, 40], [486, 188, 44]]) { c.hline(x, y, l, '#784734'); c.hline(x + 8, y + 1, Math.floor(l / 2), '#784734'); }
  // its front: a thick edge, and drawers with brass on them
  c.rect(L, 199, 640, 71, '#45272a'); c.rect(L, 198, 640, 1, '#5d3430'); c.rect(L, 199, 640, 1, 'n'); c.rect(L, 200, 640, 3, '#a5663f'); c.rect(L, 203, 640, 2, '#6a3d33'); c.rect(L, 205, 640, 2, 'k'); c.rect(L, 207, 640, 2, '#331c20');
  for (let i = 0; i < 4; i += 1) { const x = -76 + i * 160; slab(c, x, 212, 152, 52, ['#4f2d2b', '#6a3d33', '#935a3c']); c.rect(x + 6, 218, 140, 40, '#4f2d2b'); c.rect(x + 7, 219, 139, 39, '#744537'); c.hline(x + 7, 219, 139, '#5d3430'); for (const [gx, gy, l] of [[14, 226, 40], [78, 230, 50], [30, 246, 60], [104, 250, 30]]) c.hline(x + gx, gy, l, '#683c32'); rows(c, x + 68, 234, ['..kkkkkkkkkk..', '.kYYOOOOOoook.', 'kYkkkkkkkkkkok', 'kO..........ok', '.kO........ok.', '..kOOOooooook.', '...kkkkkkkkk..']); }
  // what lies on it: a glass to look through, spools of thread, a tray of beads, a pencil
  form(c, [26, 174, 52, 196], (x, y) => Math.hypot(x - 38, (y - 184) * 1.25) < 11.6 && Math.hypot(x - 38, (y - 184) * 1.25) >= 8.4, (x, y) => (x + y < 218 ? 'Y' : x + y > 228 ? '#b8682c' : 'O'), 'k'); oval(c, 38, 184, 8.2, 6.6, '#a8c8c4'); c.line(33, 185, 38, 180, 'W'); c.line(35, 186, 40, 181, 'W'); limb(c, (t) => [48 + t * 15, 189 + t * 7], () => 4, ['k', 'k', 'k'], 30); limb(c, (t) => [48.5 + t * 14, 189 + t * 6.6], () => 2.4, ['i', 'l', 'n'], 30);
  for (const [x, a, b, d] of [[84, 'X', 'x', 'R'], [102, 'C', 'c', 'B'], [335, 'y', 'G', 'g']]) { slab(c, x, 178, 13, 2, ['l', 'm', 'n']); slab(c, x, 192, 13, 2, ['j', 'l', 'n']); c.rect(x + 1, 180, 11, 12, 'k'); for (let j = 0; j < 11; j += 1) { c.hline(x + 2, 181 + j, 9, j % 3 === 2 ? d : b); c.hline(x + 2, 181 + j, 3, j % 3 === 2 ? b : a); c.hline(x + 9, 181 + j, 2, d); } } limb(c, (t) => [98 + t * 6, 190 + Math.sin(t * 5) * 4], () => 1, ['x', 'x', 'x'], 20);
  slab(c, 358, 176, 40, 18, ['j', 'l', 'n']); c.rect(360, 178, 36, 14, 'i'); c.vline(372, 178, 14, 'l'); c.vline(384, 178, 14, 'l'); for (const [x, y, k] of [[361, 179, 'red'], [366, 181, 'red'], [362, 185, 'red'], [374, 180, 'teal'], [379, 184, 'teal'], [374, 186, 'teal'], [387, 179, 'yellow'], [391, 184, 'yellow'], [386, 185, 'yellow']]) { oval(c, x + 2, y + 2, 2.45, 2.45, M[k]); c.px(x + 1, y + 1, 'W'); }
  limb(c, (t) => [409 + t * 26, 192 - t * 12], () => 5, ['k', 'k', 'k'], 40); limb(c, (t) => [412 + t * 20, 190.6 - t * 9.2], () => 3, ['#b8682c', 'O', 'Y'], 40); limb(c, (t) => [432 + t * 2.4, 181.4 - t * 1.1], () => 3, ['x', 'E', 'E'], 8); limb(c, (t) => [408.6 + t * 3.4, 192.2 - t * 1.5], (t) => 1 + t * 2, ['z', 'w', 'w'], 8); c.px(408, 192, 'k');
});

// ---------------------------------------------------------------- meadows
const GRASS = ['#b6d670', '#9acb62', '#82bf5a', '#6fae52', '#5d9c4e', '#4c8a4a', '#3b7244'];
/** Ground that comes nearer in folds: each a little darker than the one behind it, with a lit back. */
const folds = (c, list) => { for (const [y, h, w, k, lit] of list) ridge(c, (x) => y + Math.sin(x / w + y) * h + Math.sin(x / (w * 0.37) + y * 2) * h * 0.25, k, lit, 2); };
/** Short grass in a field: small groups of blades, further apart the nearer they are, none where something has to stay calm. */
const lawn = (c, y0, y1, seed, calm = () => false, cols = [GRASS[5], GRASS[4], GRASS[2]]) => { const rng = c.rng(seed); for (let y = y0; y < y1; y += 5 + (y - y0) * 0.08) for (let x = L + rng() * 50; x < Rt; x += 34 + rng() * 58) { const Y = Math.round(y + rng() * 5); if (!calm(x, Y)) tuft(c, Math.round(x), Y, 0.45 + ((y - y0) / Math.max(1, y1 - y0)) * 0.5, cols); } };
/** The house from far away: a small one with a red roof, or only its chimney's smoke to find it by. */
const cottage = (c, x, y, s = 1) => { const w = Math.round(26 * s); const h = Math.round(12 * s); slab(c, x, y - h, w, h, ['#cdb082', '#f0ddb4', '#fbeecd']); form(c, [x - 5, y - h - 13 * s, x + w + 5, y - h], (i, j) => { const k = (y - h - j) / (12 * s); return k >= 0 && k <= 1 && i >= x - 4 + k * 6 * s && i < x + w + 4 - k * 6 * s; }, (i, j) => ((y - h - j) % 3 === 0 ? '#8f2f36' : i < x + w * 0.5 ? '#d8574a' : 'x'), 'k'); c.rect(x + Math.round(w * 0.42), y - Math.round(8 * s), Math.round(6 * s), Math.round(8 * s), '#5a3a2c'); for (const i of [0.12, 0.72]) { c.rect(x + Math.round(w * i), y - Math.round(8 * s), Math.round(5 * s), Math.round(4 * s), 'k'); c.rect(x + Math.round(w * i) + 1, y - Math.round(8 * s) + 1, Math.round(5 * s) - 2, Math.round(4 * s) - 2, '#79b4e0'); } c.rect(x + Math.round(w * 0.7), y - h - Math.round(17 * s), Math.round(5 * s), Math.round(8 * s), 'k'); c.rect(x + Math.round(w * 0.7) + 1, y - h - Math.round(16 * s), Math.round(5 * s) - 2, Math.round(7 * s), '#a3493f'); };
const blossoms = (c, list) => { for (const [x, y, k] of list) smallflower(c, x, y, k); };
place('meadow', (c) => {
  sky(c, 140, SKY.day);
  for (const [x, y, k] of [[-62, -44, 1.5], [54, -70, 1.7], [262, -52, 1.6], [430, -66, 1.8], [500, 14, 1.3], [-58, 40, 1.1], [18, 56, 1.3], [330, 62, 1.5], [430, 90, 0.8], [140, 88, 0.9]]) cloud(c, x, y, k, '#ffffff', '#e2f2f6');
  ridge(c, (x) => 122 + Math.sin(x / 47 + 2) * 9 + Math.sin(x / 19) * 2, HILLS.far, '#a8d4d4', 1); ridge(c, (x) => 134 + Math.sin(x / 39 - 1) * 6, HILLS.mid, HILLS.lit, 1);
  for (const [x, h] of [[-60, 16], [-50, 20], [-41, 15], [206, 14], [214, 18], [222, 13], [452, 17], [462, 21], [473, 16], [540, 18]]) fir(c, x, 138, h, ['#2f6e66', '#3f8574', '#6aa98c']);
  folds(c, [[143, 3, 60, GRASS[1], GRASS[0]], [160, 4, 80, GRASS[2], GRASS[1]]]);
  cottage(c, 86, 148, 1.1); puffs(c, [[109, 112, 2], [112, 106, 2.8], [117, 98, 3.6]], ['#cfe0ea', '#eef6f8', '#ffffff']); tree(c, 70, 150, 0.75); tree(c, 128, 152, 0.6); tree(c, 440, 162, 0.9); tree(c, 470, 158, 0.7, LEAF[1]); tree(c, -44, 164, 1); tree(c, 534, 166, 1.1);
  // the path from the house to here
  for (let y = 150; y < 206; y += 1) { const t = (y - 150) / 56; const x = 101 + Math.sin(t * 4.4) * 26 - t * 8; const w = 3 + t * 13; c.hline(Math.round(x - w / 2), y, Math.round(w), '#d9bf86'); c.hline(Math.round(x + w / 2 - 2 - t * 2), y, Math.round(2 + t * 2), '#bf9f68'); c.px(Math.round(x - w / 2), y, '#efdca6'); }
  // the pond
  const pond = (g) => (x, y) => inOval(330, 178, 72.45 + g, 13.45 + Math.round(g * 0.4))(x, y) || inOval(372, 184, 52.45 + g, 11.45 + Math.round(g * 0.4))(x, y);
  form(c, [250, 160, 430, 200], pond(5), (x, y) => (y < 178 ? '#8a7350' : '#6d5a42')); form(c, [250, 160, 430, 200], pond(1.4), (x, y) => (y < 170 ? '#3f86b4' : '#4f9fd0')); form(c, [250, 160, 430, 200], (x, y) => pond(-4)(x, y) && y > 172, '#6cb8e0');
  for (const [x, y, w] of [[290, 176, 26], [324, 171, 18], [340, 183, 30], [306, 186, 14], [388, 181, 20], [376, 190, 24], [350, 175, 12]]) { c.hline(x, y, w, '#c4ecf8'); c.hline(x + 5, y + 1, Math.max(3, w - 12), '#a0dcf0'); } for (const [x, y] of [[270, 184], [402, 188], [360, 168]]) { oval(c, x, y, 5.4, 1.7, '#2f6b44'); c.hline(x - 4, y - 1, 7, '#82bf5a'); } rows(c, 268, 178, ['.E.', 'EWE', 'eYe']);
  rows(c, 312, 164, ['...ww....', '..wwkO...', '..wwww...', 'w..ww....', 'wwwwwww..', '.wwwwwwz.', '..zzzzz..']); // a duck on it
  for (const [x, y, h] of [[258, 182, 20], [263, 185, 15], [422, 186, 21], [416, 190, 16], [427, 190, 13]]) { c.vline(x, y - h, h, '#3b7244'); c.line(x, y, x - 4, y - h * 0.6, '#5d9c4e'); c.line(x, y, x + 4, y - h * 0.7, '#4c8a4a'); c.rect(x - 1, y - h - 1, 3, 6, '#6a3d33'); c.vline(x - 1, y - h - 1, 6, '#935a3c'); }
  // where they stand: one calm field
  folds(c, [[203, 2.4, 70, GRASS[3], GRASS[2]]]); lawn(c, 206, 252, 4, (x, y) => y > 208 && y < 252 && x > 40 && x < 440 && (y % 3 > 0));
  blossoms(c, [[22, 214, 'white'], [30, 221, 'white'], [16, 226, 'gold'], [452, 212, 'pink'], [461, 220, 'white'], [446, 226, 'pink'], [-30, 222, 'gold'], [-22, 230, 'white'], [506, 218, 'gold'], [518, 228, 'pink'], [140, 208, 'white'], [148, 212, 'gold'], [330, 209, 'white']]);
  // a fence at the left, tall flowers along the lower edge
  folds(c, [[259, 1.6, 40, GRASS[4], GRASS[3]]]);
  for (const [x, h, k] of [[-66, 15, 'pink'], [-48, 11, 'white'], [-18, 14, 'red'], [8, 12, 'gold'], [20, 8, 'white'], [70, 7, 'white'], [136, 8, 'red'], [146, 6, 'gold'], [232, 7, 'white'], [286, 8, 'pink'], [294, 6, 'white'], [372, 7, 'gold'], [446, 11, 'red'], [458, 14, 'white'], [472, 9, 'pink'], [502, 13, 'gold'], [528, 10, 'red'], [548, 14, 'white']]) flower(c, x, 271, h + 3, k, ['#2f6b44', '#82bf5a']);
  for (let x = L; x < Rt; x += 3) { const h = 3 + Math.round(Math.abs(Math.sin(x * 1.3)) * 4 + Math.abs(Math.sin(x * 0.17)) * 3); c.line(x, 270, x + (x % 2 ? 1 : -1), 270 - h, ['#3b7244', '#4c8a4a', '#6fae52'][Math.abs(x) % 3]); }
});

// ---------------------------------------------------------------- the shelf over the study sheet
// Drawn from the top of the window: its upper edge is at y 57 of the picture.
scene('kiplings_drill', { ...SCENE }, (c) => {
  // the wall: dim, darker towards the sides and below, where the sheet hangs
  const lamp = (x, y) => Math.hypot((x - 320) / 2.3, y - 20);
  const WALL = ['#2c4f4e', '#274446', '#223b3e', '#1c3236', '#17292e', '#132226', '#101b1f'];
  for (let y = 0; y < 360; y += 1) for (let x = 0; x < 640; x += 1) { const d = lamp(x, y); const i = [44, 70, 100, 132, 170, 215].findIndex((r) => d < r); const at = i < 0 ? 6 : i; const s = (x + 8) % 32; c.px(x, y, WALL[Math.min(6, s === 0 ? at + 1 : at)]); }
  // a rail along the wall with panels under it, quiet behind the sheet
  c.rect(0, 246, 640, 7, '#0d1518'); c.rect(0, 247, 640, 5, '#3a2a28'); c.hline(0, 247, 640, '#553a32'); c.rect(0, 253, 640, 107, '#101a1e'); for (let x = 6; x < 640; x += 48) { c.rect(x, 262, 38, 98, '#0b1316'); c.rect(x + 1, 263, 37, 97, '#152328'); c.hline(x + 1, 263, 37, '#0b1316'); c.vline(x + 37, 263, 97, '#1c3036'); }
  // at the sides hang what a study corner needs: a round window with the evening in it, and pictures
  const [wx, wy] = [96, 156]; oval(c, wx, wy, 36.4, 36.4, '#0b1114'); form(c, [58, 118, 134, 194], inOval(wx, wy, 34.4, 34.4), (x, y) => (x + y < wx + wy - 18 ? '#8a5a40' : x + y > wx + wy + 18 ? '#4a2f2a' : '#6a4334')); oval(c, wx, wy, 28.4, 28.4, '#0b1114'); form(c, [66, 126, 126, 186], inOval(wx, wy, 27.4, 27.4), (x, y) => { const h = wy + 13 + Math.sin(x / 8) * 3; return y > h + 6 ? '#1c2f4a' : y > h ? '#24406a' : y < wy - 12 ? '#182858' : y < wy + 2 ? '#22386c' : '#2f4c80'; }); oval(c, 106, 146, 6.4, 6.4, '#e8d59a'); oval(c, 103, 144, 5.4, 5.4, '#182858'); for (const [x, y] of [[82, 142], [90, 134], [76, 154], [114, 160]]) c.px(x, y, '#b8c8ec'); c.rect(95, 129, 3, 55, '#4a2f2a'); c.rect(69, 155, 55, 3, '#4a2f2a'); c.vline(95, 129, 55, '#6a4334'); c.hline(69, 155, 55, '#6a4334'); c.rect(92, 152, 9, 9, '#4a2f2a'); c.rect(93, 153, 6, 6, '#6a4334');
  const framed = (x, y, w, h, paint) => { c.rect(x - 1, y - 1, w + 2, h + 2, '#0b1114'); c.rect(x, y, w, h, '#6a4334'); c.hline(x, y, w, '#8a5a40'); c.vline(x, y, h, '#8a5a40'); c.rect(x + 3, y + 3, w - 6, h - 6, '#0b1114'); paint(x + 4, y + 4, w - 8, h - 8); c.line(x + w / 2, y - 9, x + 6, y - 2, '#4a3a30'); c.line(x + w / 2, y - 9, x + w - 7, y - 2, '#4a3a30'); c.rect(x + w / 2 - 1, y - 10, 2, 2, '#b8883e'); };
  framed(504, 114, 52, 40, (x, y, w, h) => { c.rect(x, y, w, h, '#3f6276'); form(c, [x, y, x + w - 1, y + h - 1], (i, j) => j > y + h - 7 - Math.sin(((i - x) / w) * Math.PI) * 13, (i, j) => (j < y + h - 5 - Math.sin(((i - x) / w) * Math.PI) * 13 ? '#6a8a5a' : '#46694e')); oval(c, x + w / 2, y + h - 6, 5.4, 5.4, '#2a2026'); oval(c, x + w / 2, y + h - 6, 4.4, 4.4, '#9a4a40'); c.px(x + w / 2 + 2, y + h - 6, '#d9a24a'); oval(c, x + 9, y + 7, 3.4, 3.4, '#d9b46a'); }); // the hill they live in
  framed(512, 178, 38, 46, (x, y, w, h) => { c.rect(x, y, w, h, '#b59e74'); rows(c, x + 6, y + 7, ['...ooo.....ooo...', '..oooo.....oooo..', '..oooooooooooo...', '..oooooooooooo...', '..ookkoooookko...'.slice(0, 17), '..ookkoooookko...'.slice(0, 17), '..oooooookoooo...', '...oookkkkooo....', '....ooooooo......', '..ooooooooooo....', '.ooooooooooooo...', '.ooooyyyyyoooo...', '.oooyyyyyyyooo...', '.oooyyyyyyyooo...', '..ooyyyyyyyoo....', '..oooyyyyyooo....', '...oo.....oo.....'], { o: '#a85a34', y: '#d9b07a', k: '#2a1a1c' }); c.hline(x + 5, y + h - 7, w - 10, '#7a6248'); c.hline(x + 8, y + h - 4, w - 16, '#7a6248'); }); // one that has moved out
  // the brackets under the shelf
  for (const x of [30, 150, 486, 606]) { const way = x < 320 ? 1 : -1; c.rect(x - 1, 60, 12, 44, 'k'); c.rect(x, 60, 10, 43, '#6a4334'); c.vline(x, 60, 43, '#8a5a40'); c.vline(x + 9, 60, 43, '#4a2f2a'); for (const y of [76, 97]) { c.rect(x + 3, y, 4, 4, '#2a1a1c'); c.rect(x + 3, y, 3, 3, '#a87838'); } void way; }
  // what stands on the shelf besides them, left and right of their places
  const books = (x, list) => { let at = x; for (const [w, h, a, b, d] of list) { c.rect(at - 1, 57 - h - 1, w + 2, h + 1, 'k'); c.rect(at, 57 - h, w, h, b); c.vline(at, 57 - h, h, a); c.vline(at + w - 1, 57 - h, h, d); c.hline(at, 57 - h + 4, w, 'O'); c.hline(at, 57 - 6, w, d); at += w + 1; } };
  books(12, [[8, 30, 'c', 'B', 'b'], [7, 26, 'X', 'x', 'R'], [9, 32, 'G', 'g', 'V'], [7, 28, 'E', 'e', '#6e3566']]); books(84, [[7, 27, 'X', 'x', 'R'], [8, 31, 'A', 'a', '#103a40'], [6, 25, 'Y', '#d9942f', 'j']]);
  form(c, [52, 38, 74, 56], (x, y) => y > 39 && Math.abs(x - 63) < 9 - (y - 40) * 0.24, tube(54, 72, M.clay), 'k'); c.rect(53, 37, 21, 4, 'k'); c.rect(54, 38, 19, 2, '#e8855a'); for (const [dx, h, k] of [[-9, 14, 'g'], [-5, 20, 'V'], [0, 24, 'g'], [5, 19, 'V'], [9, 13, 'g']]) { limb(c, (t) => [63 + dx * t * (0.6 + t * 0.6), 37 - h * Math.sin(t * 1.7)], (t) => 3 - t * 2, ['v', k, 'G'], 24); }
  const jarAt = (x, k) => { form(c, [x, 36, x + 16, 56], (i, j) => j > 36 && inBox(x, 34, 16, 23, 3)(i, j), tube(x, x + 15, ['#1c3a40', '#2c5a60', '#3f7a80', '#7fb8b8']), 'k'); c.rect(x + 2, 44, 12, 12, 'k'); for (let j = 0; j < 3; j += 1) for (let i = 0; i < 3; i += 1) { const m = k[(i + j * 2) % k.length]; const at = [x + 2 + i * 4, 44 + j * 4]; c.rect(at[0], at[1], 4, 4, m); for (const [a, b] of [[0, 0], [3, 0], [0, 3], [3, 3]]) c.px(at[0] + a, at[1] + b, 'k'); c.px(at[0] + 1, at[1] + 1, 'W'); } c.rect(x + 1, 32, 14, 4, 'k'); c.rect(x + 2, 33, 12, 2, 'm'); c.vline(x + 2, 38, 16, 'C'); };
  jarAt(536, ['x', 'O', 'B', 'g']); books(566, [[8, 29, 'Y', '#d9942f', 'j'], [7, 33, 'c', 'B', 'b'], [8, 26, 'G', 'g', 'V'], [7, 30, 'X', 'x', 'R']]); jarAt(606, ['E', 'e']);
  // three tags on their hooks: the game writes on them
  c.vline(488, 0, 11, '#8a6a48'); c.vline(526, 0, 11, '#8a6a48'); for (let i = 0; i < 3; i += 1) { const y = 13 + i * 14; c.rect(480, y - 1, 53, 15, 'k'); c.rect(481, y, 51, 13, '#3a2428'); c.hline(481, y, 51, '#5d3a34'); c.hline(481, y + 12, 51, '#2a191d'); if (i) for (const x of [488, 526]) { c.vline(x, y - 3, 4, 'O'); } else for (const x of [488, 526]) c.vline(x, y - 3, 4, 'O'); }
});
const EDGE = (c, y) => { c.hline(0, y, 640, 'n'); c.hline(0, y + 1, 640, 'm'); c.rect(0, y + 2, 640, 7, 'l'); c.hline(0, y + 9, 640, 'j'); c.hline(0, y + 10, 640, 'i'); c.hline(0, y + 11, 640, 'k'); };
sprite('kiplings_drillfront', { w: 640, h: 14 }, (c) => {
  EDGE(c, 0); const rng = c.rng(31); for (let x = 14; x < 620; x += 46 + Math.floor(rng() * 30)) { const y = 3 + Math.floor(rng() * 4); const l = 12 + Math.floor(rng() * 20); c.hline(x, y, l, 'j'); c.hline(x + 4, y + 1, Math.floor(l / 2), 'j'); } for (const x of [118, 302, 470]) { c.rect(x, 4, 4, 3, 'j'); c.rect(x + 1, 5, 2, 1, 'i'); c.hline(x - 5, 3, 13, 'j'); c.hline(x - 5, 7, 13, 'j'); }
  c.hline(0, 12, 640, '#0d1518'); c.hline(0, 13, 640, '#101b1f');
  for (const x of [30, 150, 486, 606]) { c.rect(x - 1, 9, 12, 5, 'k'); c.rect(x, 9, 10, 5, 'm'); c.vline(x, 9, 5, 'n'); c.vline(x + 9, 9, 5, 'j'); } // the brackets begin
});
// ---------------------------------------------------------------- the sheet of a question
sprite('kiplings_sheet', { w: 48, h: 48 }, (c) => {
  field(c, 48, 48, (x, y) => { const d = Math.min(x, y, 47 - x, 47 - y); const corner = Math.min(x + y, 47 - x + y, x + 47 - y, 94 - x - y) - 2; if (corner < 0) return null; const e = Math.min(d, corner); const under = Math.min(47 - x, 47 - y) < Math.min(x, y); if (e < 8) return (under ? ['k', 'i', 'j', 'l', 'l', 'l', 'm', 'k'] : ['k', 'n', 'm', 'l', 'l', 'j', 'i', 'k'])[e]; if (y === 8 || x === 8) return '#150e14'; return '#241a22'; });
  for (const y of [4, 43]) { c.hline(19, y, 8, 'j'); } for (const x of [4, 43]) c.vline(x, 20, 7, 'j');
  for (const [x, y, fx, fy] of [[0, 0, 0, 0], [35, 0, 1, 0], [0, 35, 0, 1], [35, 35, 1, 1]]) { const list = ['.kkkkkkkkkkkk', 'kYYYYYYYYYYOk', 'kYOOOOOOOOOok', 'kYOkkOOOOOook', 'kYOkYOOooookk', 'kYOOOOookkkk.', 'kYOOOok......', 'kYOOook......', 'kYOOok.......', 'kYOook.......', 'kYOok........', 'kOook........', 'kkkkk........']; for (let j = 0; j < 13; j += 1) for (let i = 0; i < 13; i += 1) { const k = list[fy ? 12 - j : j][fx ? 12 - i : i]; if (k !== '.') c.px(x + i, y + j, (fx || fy) && k === 'Y' ? (fx && fy ? 'o' : 'O') : k); } }
});
sprite('kiplings_rope', { w: 7, h: 10 }, (c) => { for (let y = 0; y < 10; y += 1) { c.px(0, y, 'k'); c.px(6, y, 'k'); for (let x = 1; x < 6; x += 1) { const s = (y + x) % 5; c.px(x, y, s === 0 ? 'j' : s < 3 ? (x < 3 ? 'n' : 'm') : 'l'); } } });
sprite('kiplings_ring', { w: 13, h: 9 }, (c) => { form(c, [1, 0, 11, 8], (x, y) => { const d = Math.hypot((x - 6) / 1.3, y - 4); return d <= 4.4 && d > 1.5; }, (x, y) => { const d = Math.hypot((x - 6) / 1.3, y - 4); return d > 3.6 || d < 2.2 ? 'k' : x + y < 9 ? 'Y' : x + y > 12 ? 'o' : 'O'; }); });
sprite('kiplings_plate', { w: 16, h: 16 }, (c) => { field(c, 16, 16, (x, y) => { const d = Math.min(x, y, 15 - x, 15 - y); const corner = Math.min(x + y, 15 - x + y, x + 15 - y, 30 - x - y); if (corner < 1) return null; const under = Math.min(15 - x, 15 - y) < Math.min(x, y); return d === 0 || corner === 1 ? 'k' : d === 1 ? (under ? '#b8682c' : 'Y') : d === 2 ? (under ? '#7a3d20' : '#b8682c') : '#4a2a24'; }); });
// Bounce Back's keys and lines to write on, in the wood of this sheet: the same drawings, night blue made brown
const WOOD = {
  '#040811': '#120b12', '#070f1d': '#160d14', '#0a1628': '#2c1a1c', '#0c1826': '#2c1a1c', '#0e2039': '#4a2c26', '#142e4f': '#5e3a2e', '#1d4269': '#7a4a33', '#2b5d88': '#8f5a3c',
  '#304e67': '#5e3a2e', '#4a6d86': '#8f5a3c', '#4585ad': '#a8704a', '#7496ab': '#a58a68', '#7ab4d0': '#cf9a68', '#bfe4ef': '#efcfa0',
};
for (const name of ['cap', 'field', 'fieldmore', 'fieldlit', 'keysteel', 'keysteelhot', 'keydark', 'keydarkhot']) sprite(`kiplings_${name}`, { base: `bounce_${name}`, swap: WOOD });

// ---------------------------------------------------------------- the fair: what all ten stages of the Odd Olympics are built from
const FUR = [['A', 'a'], ['O', 'o'], ['E', 'e'], ['c', 'B'], ['G', 'g'], ['f', 'D'], ['X', 'x'], ['#d8c0f0', '#9a7ac0'], ['z', 'Z'], ['#e8a068', '#a85a34']];
const ODD = [
  ['.k.....k.', 'kak...kak', 'kaakkkaak', 'kaaaaaaak', 'kakaaakak', 'kaaakaaak', 'kaaaaaabk', 'kaabbbbbk'], // with ears
  ['..kk.kk..', '.kak.kak.', '.kak.kak.', '.kaakaak.', 'kaaaaaaak', 'kakaaakak', 'kaaaxaabk', 'kaabbbbbk'], // with long ears
  ['.kkk.kkk.', 'kwwkkkwwk', 'kwkaaakwk', 'kaaaaaaak', 'kaaaaaaak', 'kakkkkkak', 'kaaaaaabk', 'kaabbbbbk'], // a frog
  ['...xxx...', '..kkkkk..', '.kaaaaak.', '.kakakak.', '.kaaOaak.', 'kaaaOaabk', 'kaaaaaabk', 'kaabbbbbk'], // a hen
  ['..kkkkk..', '.kxxwxxk.', 'kxwxxxwxk', 'kkkkkkkkk', '.kaaaaak.', '.kakakak.', '.kaaaabk.', 'kaabbbbbk'], // under a mushroom
  ['..kkkkk..', '.kaaaaak.', 'kaakkkaak', 'kakwwwkak', 'kakwkwkak', 'kaakkkaak', 'kaaaaaabk', 'kaabbbbbk'], // with one eye
  ['k.......k', 'wk.....kw', '.wkkkkkw.', '.kaaaaak.', 'kakaaakak', 'kaaaaaaak', 'kaawawabk', 'kaabbbbbk'], // with horns
  ['..k.k.k..', '.kbkbkbk.', 'kbbbbbbbk', 'kbaaaaabk', 'kbakakabk', 'kbaakaabk', 'kbaaaaabk', 'kbbbbbbbk'], // with quills
];
const onlooker = (c, x, y, kind, fur) => rows(c, x, y - 8, ODD[kind % ODD.length], { a: FUR[fur % FUR.length][0], b: FUR[fur % FUR.length][1] });
/** Pennants on a string that sags between two points. */
const bunting = (c, x0, y0, x1, y1, sag, cols = ['X', 'O', 'A', 'E', 'c']) => {
  const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag]; const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
  const DEEP = { X: 'x', O: 'o', A: 'a', E: 'e', c: 'B', w: 'z', G: 'g' };
  for (let i = 0; i <= n; i += 1) { const [x, y] = at(i / n); c.px(Math.round(x), Math.round(y), '#3a2a30'); }
  const flags = Math.floor(n / 13); for (let i = 0; i < flags; i += 1) { const [x, y] = at((i + 0.5) / flags); const [X, Y] = [Math.round(x) - 3, Math.round(y) + 1]; const k = cols[i % cols.length]; rows(c, X - 1, Y, ['kaaaaabk', '.kaaabk.', '.kaaabk.', '..kabk..', '..kabk..', '...kk...'], { a: k, b: DEEP[k] || 'k' }); }
};
/** A mast for them, with a gilded knob. */
const mast = (c, x, y, foot) => { c.rect(x - 1, y, 4, foot - y + 1, 'k'); c.vline(x, y, foot - y, 'n'); c.vline(x + 1, y, foot - y, 'l'); c.rect(x - 1, y - 3, 4, 4, 'k'); c.rect(x, y - 2, 2, 2, 'O'); c.px(x, y - 2, 'Y'); };
/** Pennants from mast to mast, high over the stands. */
const strung = (c, y, foot, xs, sag = 8) => { for (const x of xs) mast(c, x, y, foot); for (let i = 1; i < xs.length; i += 1) bunting(c, xs[i - 1] + 3, y + 2, xs[i] - 2, y + 2, sag); };
/** Benches with the public on them. y: the ground before them. */
function stand(c, x, y, seats, tiers, seed, [a, b] = ['x', 'w']) {
  const w = seats * 12 + 4; const up = y - 8 - (tiers - 1) * 11; const roof = up - 25;
  c.rect(x - 1, roof + 6, w + 2, y - roof - 6, '#3a2a34'); // the shade under the awning
  for (const i of [x - 1, x + w - 3]) { c.rect(i, roof + 4, 4, y - roof - 4, 'k'); c.vline(i + 1, roof + 4, y - roof - 4, 'n'); c.vline(i + 2, roof + 4, y - roof - 4, 'l'); }
  for (let t = tiers - 1; t >= 0; t -= 1) {
    const by = y - 8 - t * 11;
    for (let i = 0; i < seats; i += 1) { const r = (seed * 7 + i * 5 + t * 11) % 23; if (r % 9 === 4) continue; onlooker(c, x + 4 + i * 12, by + 1 - (r % 3 === 0 ? 1 : 0), r + i, r * 3 + t + i); if (r % 5 === 1 && i < seats - 1) { c.vline(x + 14 + i * 12, by - 14, 11, 'k'); rows(c, x + 15 + i * 12, by - 14, ['xxx', 'XX.', 'x..'].map((q) => q), r % 2 ? {} : { x: 'O', X: 'Y' }); } }
    slab(c, x + 2, by, w - 4, t ? 9 : 7, ['j', 'l', 'n']);
  }
  form(c, [x - 5, roof, x + w + 4, roof + 11], (i, j) => { const k = (j - roof) / 8; return j >= roof && i >= x - 1 - k * 4 && i <= x + w + k * 4 && (j < roof + 8 || (j < roof + 11 && ((i - x + 40) % 8) > (j === roof + 10 ? 2 : j === roof + 9 ? 1 : 0) && ((i - x + 40) % 8) < 8 - (j === roof + 10 ? 1 : 0))); }, (i, j) => { const s = Math.floor((i - x + 40) / 8) % 2; return s ? (j > roof + 6 ? (b === 'w' ? 'z' : b) : b) : j > roof + 6 ? (a === 'x' ? 'R' : a) : a; }, 'k');
}
/** A striped tent with a flag on it. y: the ground. */
function tent(c, x, y, w, h, [a, b, low], flag = 'O') {
  const wall = Math.round(h * 0.42); const cx = x + w / 2;
  form(c, [x, y - h, x + w, y], (i, j) => { const d = Math.abs(i + 0.5 - cx); if (j >= y - wall) return j < y && d <= w * 0.43; const k = (j - (y - h)) / (h - wall); return k >= 0 && d <= 1 + k ** 1.35 * w * 0.5; }, (i, j) => { const top_ = j < y - wall; const k = top_ ? ((j - (y - h)) / (h - wall)) ** 1.35 * w * 0.5 + 1 : w * 0.43; const s = Math.floor(((i + 0.5 - cx) / k + 1) * 3.5); const right = i > cx + k * 0.45; return s % 2 ? (right ? 'z' : b) : right ? low : a; }, 'k');
  for (let i = Math.round(x); i <= x + w; i += 1) { const s = (i - Math.round(x)) % 6; c.vline(i, y - wall - 1, s > 0 && s < 5 ? 4 : 2, 'O'); if (s === 2) c.px(i, y - wall + 3, 'O'); c.px(i, y - wall + (s > 0 && s < 5 ? 3 : 1), 'o'); }
  form(c, [cx - 5, y - wall + 4, cx + 5, y], (i, j) => j < y && Math.abs(i + 0.5 - cx) <= 1 + ((j - (y - wall + 4)) / (wall - 4)) * w * 0.11, 'k');
  c.vline(Math.round(cx), y - h - 11, 11, 'k'); rows(c, Math.round(cx) + 1, y - h - 11, ['aaaaa', 'aaaa.', 'aaa..', 'aaaa.'], { a: flag });
}
/** The sign of the day on a flag: the same one as on its ribbon. */
function banner(c, x, y, ev) {
  const [low, mid, lit, down, sign] = KT.ribbon[ev]; c.rect(x - 1, y - 62, 4, 63, 'k'); c.vline(x, y - 61, 62, 'n'); c.vline(x + 1, y - 61, 62, 'l'); oval(c, x + 0.5, y - 63, 2.45, 2.45, 'k'); oval(c, x + 0.5, y - 63, 1.45, 1.45, 'O');
  form(c, [x + 3, y - 58, x + 17, y - 34], (i, j) => i >= x + 3 && i < x + 18 && j >= y - 58 && j < y - 34 - Math.max(0, 6 - Math.abs(i - x - 10)), (i) => (i === x + 3 ? lit : i === x + 17 ? low : mid), 'k');
  oval(c, x + 10, y - 49, 5.45, 5.45, low); oval(c, x + 10, y - 49, 4.45, 4.45, 'w'); rows(c, x + 7, y - 52 + down, sign);
}
/** The three who judge, at their table, with a cloth in the colour of the day. */
function jury(c, x, y, ev, marks = ['9', '4', '10']) {
  const [low, mid, lit] = KT.ribbon[ev];
  marks.forEach((m, i) => { const at = x + 14 + i * 16; c.rect(at - 1, y - 22, 3, 9, 'k'); c.vline(at, y - 22, 9, 'n'); c.rect(at - 4, y - 33, 9, 12, 'k'); c.rect(at - 3, y - 32, 7, 10, 'w'); c.hline(at - 3, y - 23, 7, 'z'); c.text(at + (m.length > 1 ? -3 : -1), y - 30, m, '#8f2f36'); onlooker(c, x + 3 + i * 16, y - 12, [7, 3, 2][i], [9, 2, 4][i]); });
  slab(c, x, y - 13, 52, 3, ['j', 'l', 'n']); c.rect(x + 1, y - 10, 50, 10, 'k'); for (let i = 0; i < 48; i += 1) c.vline(x + 2 + i, y - 10, 9, i % 8 === 0 ? low : i % 8 < 4 ? mid : lit); for (let i = 0; i < 48; i += 1) c.px(x + 2 + i, y - 2, i % 4 < 2 ? 'O' : low);
}
/** A balloon over the hills, far away: it is there on every day of the games. */
const balloon = (c, x, y, s = 1) => { form(c, [x - 14 * s, y - 16 * s, x + 14 * s, y + 18 * s], (i, j) => { const [a, b] = [(i - x) / (13 * s), (j - y) / (14 * s)]; return b < 0.2 ? a * a + b * b <= 1.02 && Math.abs(i - x) < 13 * s && y - j < 14 * s : Math.abs(a) <= Math.sqrt(0.96) - (b - 0.2) * 0.75 && b <= 1.2; }, (i, j) => { const k = Math.sqrt(Math.max(0.05, 1 - ((j - y) / (14 * s) - 0.1) ** 2 * 0.6)); const u = Math.asin(Math.max(-1, Math.min(1, (i - x) / (13.4 * s) / k))) / Math.PI + 0.5; const n = Math.floor(u * 6); return ['X', 'w', 'x', 'w', 'x', 'z'][Math.max(0, Math.min(5, n))]; }, 'k'); c.line(x - 3, y + 18 * s, x - 2, y + 22 * s, 'k'); c.line(x + 3, y + 18 * s, x + 2, y + 22 * s, 'k'); slab(c, Math.round(x - 3), Math.round(y + 22 * s), 7, 5, ['j', 'l', 'n']); };
/** The land behind every stage. */
function country(c, { cols = SKY.day, foot = 120, far = HILLS.far, farLit = '#a8d4d4', mid = HILLS.mid, midLit = HILLS.lit, clouds = [], tones = ['#ffffff', '#e2f2f6'], fly = null } = {}) {
  sky(c, foot, cols); for (const [x, y, k] of clouds) cloud(c, x, y, k, ...tones); if (fly) balloon(c, ...fly);
  ridge(c, (x) => foot - 16 + Math.sin(x / 47 + foot) * 9 + Math.sin(x / 19) * 2, far, farLit, 1); ridge(c, (x) => foot - 4 + Math.sin(x / 39 - foot) * 5, mid, midLit, 1);
}
const CLOUDS = [[-62, -44, 1.5], [54, -70, 1.7], [262, -52, 1.6], [430, -66, 1.8], [500, 14, 1.3], [-58, 40, 1.1], [30, 62, 1.1], [352, 58, 1.2], [180, 76, 0.8]];

// ---------------------------------------------------------------- four lanes: feet at 154, 180, 206 and 232, from x 44 to x 424
const LINES = [141, 167, 193, 219, 245];
/** Squares of black and white across the lanes, where they arrive. */
const chequers = (c, x, y0, y1, n = 2, s = 5) => { c.rect(x - 1, y0, n * s + 2, y1 - y0, 'k'); for (let j = 0; y0 + j * s < y1; j += 1) for (let i = 0; i < n; i += 1) c.rect(x + i * s, y0 + j * s, s, Math.min(s, y1 - y0 - j * s), (i + j) % 2 ? '#2a2430' : 'w'); };
/** A cloth with a word on it between two poles. */
const word = (c, x, y, text, cols, foot) => { const w = text.length * 4 + 11; for (const i of [x, x + w - 3]) { c.rect(i - 1, y - 2, 5, foot - y + 2, 'k'); c.vline(i, y - 1, foot - y + 1, 'n'); c.vline(i + 1, y - 1, foot - y + 1, 'l'); c.vline(i + 2, y - 1, foot - y + 1, 'j'); } c.rect(x + 2, y, w - 4, 13, 'k'); c.rect(x + 3, y + 1, w - 6, 11, cols[1]); c.hline(x + 3, y + 1, w - 6, cols[2]); c.hline(x + 3, y + 11, w - 6, cols[0]); c.text(x + 6, y + 4, text, 'w'); };
place('evsprint', (c) => {
  country(c, { clouds: CLOUDS, fly: [408, 44, 1] });
  folds(c, [[122, 3, 60, GRASS[1], GRASS[0]], [134, 1, 90, GRASS[2], GRASS[1]]]);
  strung(c, 66, 138, [80, 200, 262, 372]);
  tent(c, -64, 136, 46, 44, ['X', 'w', 'x']); tent(c, 28, 137, 40, 42, ['c', 'w', 'B'], 'X'); stand(c, 90, 139, 8, 3, 3); stand(c, 272, 139, 7, 3, 5, ['B', 'w']); jury(c, 206, 139, 0); tent(c, 470, 137, 44, 46, ['O', 'w', 'o'], 'A'); tent(c, 524, 136, 34, 38, ['E', 'w', 'e']); tree(c, 396, 136, 0.9);
  // the track: red earth, white lines, a number in every lane
  c.rect(L, 140, 640, 107, '#c06a48'); c.rect(L, 140, 640, 2, '#8a4634'); c.rect(L, 247, 640, 3, '#8a4634'); for (const y of LINES) { c.hline(L, y, 640, 'w'); c.hline(L, y + 1, 640, '#9e5540'); }
  for (let i = 0; i < 4; i += 1) for (const [x, l] of [[-50, 40], [96 + i * 37, 34], [212 - i * 21, 46], [330 + i * 13, 30], [470, 50]]) { c.hline(x, LINES[i] + 8 + (x % 9), l, '#b2603f'); c.hline(x + 6, LINES[i] + 9 + (x % 9), l - 14, '#b2603f'); }
  ['1', '2', '3', '4'].forEach((n, i) => { const y = LINES[i] + 6; const D = { 1: ['.ww.', 'www.', '.ww.', '.ww.', '.ww.', '.ww.', 'wwww'], 2: ['wwww', 'w..w', '...w', '.www', 'ww..', 'w...', 'wwww'], 3: ['wwww', '...w', '...w', '.www', '...w', '...w', 'wwww'], 4: ['w..w', 'w..w', 'w..w', 'wwww', '...w', '...w', '...w'] }[n]; D.forEach((r, j) => [...r].forEach((k, x) => { if (k === 'w') c.rect(6 + x * 2, y + j * 2, 2, 2, '#f0d8b8'); })); });
  c.rect(26, 142, 3, 104, 'w'); c.rect(29, 142, 1, 104, '#9e5540'); chequers(c, 436, 142, 246, 3, 5);
  banner(c, 6, 140, 0); word(c, 426, 88, 'FINISH', ['R', 'x', 'X'], 141);
  folds(c, [[251, 0.6, 50, GRASS[3], GRASS[2]]]); lawn(c, 254, 268, 3);
});
place('evjump', (c) => {
  country(c, { clouds: CLOUDS.map(([x, y, k]) => [x + 40, y + 6, k]), fly: [54, 52, 1] });
  folds(c, [[122, 3, 70, GRASS[1], GRASS[0]], [134, 1, 90, GRASS[2], GRASS[1]]]);
  strung(c, 66, 138, [136, 280, 360, 424]);
  stand(c, 148, 139, 10, 3, 9, ['O', 'w']); jury(c, 298, 139, 1, ['3', '7', '8']); tent(c, 366, 137, 44, 46, ['A', 'w', 'a'], 'X'); tent(c, 74, 137, 38, 40, ['X', 'w', 'x'], 'O'); tree(c, 446, 137, 1); tree(c, -30, 137, 1); tent(c, 500, 136, 42, 42, ['B', 'w', 'b']); 
  // the run-up, the board, the sand
  c.rect(L, 140, 640, 107, GRASS[3]); c.rect(L, 141, 197, 106, '#c06a48'); c.rect(L, 141, 197, 1, '#8a4634'); c.rect(L, 246, 197, 3, '#8a4634'); for (const y of LINES.slice(1, 4)) { c.hline(L, y, 197, 'w'); c.hline(L, y + 1, 197, '#9e5540'); } for (let i = 0; i < 4; i += 1) { rows(c, 14, LINES[i] + 8, ['ww....ww....', '.ww....ww...', '..ww....ww..', '...ww....ww.', '..ww....ww..', '.ww....ww...', 'ww....ww....'], { w: '#f0d8b8' }); }
  c.rect(26 - 26 + 40, 142, 2, 104, 'w');
  c.rect(116, 139, 340, 110, 'k'); c.rect(117, 140, 338, 108, 'l'); c.hline(117, 140, 338, 'n'); c.rect(117, 247, 338, 1, 'j'); c.rect(120, 143, 332, 102, 'k'); c.rect(121, 144, 330, 100, '#ecd49a'); c.rect(121, 144, 330, 3, '#c9aa70'); c.rect(121, 147, 2, 97, '#c9aa70');
  for (let y = 150; y < 243; y += 5) for (let x = 126 + (y % 3) * 5; x < 446; x += 47) { c.hline(x, y, 30, '#dfc386'); } // raked
  c.rect(109, 142, 8, 105, 'k'); c.rect(110, 142, 6, 105, 'w'); c.vline(115, 142, 105, 'z'); for (const y of LINES.slice(1, 4)) c.rect(110, y - 1, 6, 2, 'k'); // the board they leap from
  for (let i = 1; i <= 6; i += 1) { const x = 121 + i * 50; for (let y = 146; y < 243; y += 8) c.vline(x, y, 4, i % 2 ? '#c06a48' : '#a85540'); c.rect(x - 5, 135, 11, 11, 'k'); c.rect(x - 4, 136, 9, 9, 'O'); c.hline(x - 4, 136, 9, 'Y'); c.text(x - 1, 138, String(i), '#4a2a24'); }
  banner(c, 20, 140, 1); limb(c, (t) => [462 + t * 12, 246 - t * 40], () => 4, ['k', 'k', 'k'], 40); limb(c, (t) => [462 + t * 12, 246 - t * 40], () => 2, ['j', 'l', 'n'], 40); for (let i = 0; i < 7; i += 1) c.rect(454 + i * 3, 246, 2, 5, 'D'); c.rect(453, 244, 21, 3, 'k'); c.hline(454, 245, 19, 'f'); // the rake
  folds(c, [[251, 0.6, 50, GRASS[3], GRASS[2]]]); lawn(c, 254, 268, 5); lawn(c, 150, 244, 6, (x) => x < 460, [GRASS[5], GRASS[4], GRASS[2]]);
});
place('evspoon', (c) => {
  country(c, { clouds: CLOUDS.map(([x, y, k]) => [x - 20, y, k]), fly: [230, 48, 0.9] });
  folds(c, [[120, 3, 60, '#d9cf78', '#ece6a0'], [131, 1.4, 80, GRASS[2], GRASS[1]]]); // corn on the hills
  // the barn, its doors open, straw in the loft
  const bx = 60; c.rect(bx - 1, 86, 74, 54, 'k'); for (let x = 0; x < 72; x += 1) c.vline(bx + x, 87, 53, x % 6 === 5 ? '#8a3230' : x < 5 ? '#d05a4c' : '#b0443c'); form(c, [bx - 8, 48, bx + 80, 88], (x, y) => { const d = Math.abs(x - bx - 35.5); return y < 88 && y >= (d < 22 ? 50 + d * 0.55 : 62 + (d - 22) * 1.45); }, (x, y) => { const d = Math.abs(x - bx - 35.5); const e = d < 22 ? 50 + d * 0.55 : 62 + (d - 22) * 1.45; return y < e + 5 ? (x < bx + 36 ? '#8a8494' : '#5f5a69') : x % 6 === 5 ? '#8a3230' : '#b0443c'; }, 'k'); c.rect(bx + 27, 66, 18, 15, 'k'); c.rect(bx + 28, 67, 16, 13, '#3a1f24'); form(c, [bx + 28, 70, bx + 43, 79], (x, y) => y > 73 + Math.sin(x) * 1.4, (x, y) => ((x * 3 + y) % 5 < 2 ? 'O' : '#d9a94e')); c.rect(bx + 26, 65, 20, 2, 'w'); c.rect(bx + 26, 79, 20, 2, 'w'); c.rect(bx + 18, 98, 36, 42, 'k'); c.rect(bx + 20, 100, 32, 40, '#2c181c'); for (const [x, way] of [[bx + 4, 1], [bx + 54, -1]]) { c.rect(x - 1, 98, 15, 42, 'k'); c.rect(x, 99, 13, 40, '#c4524a'); c.rect(x, 99, 13, 2, 'w'); c.rect(x, 137, 13, 2, 'w'); c.line(way > 0 ? x : x + 12, 101, way > 0 ? x + 12 : x, 136, 'w'); c.line(way > 0 ? x + 1 : x + 11, 101, way > 0 ? x + 12 : x, 135, 'w'); }
  const bale = (x, y) => { slab(c, x, y - 13, 20, 13, ['#b8883e', '#d9a94e', '#f3d488']); for (const [i, j, l] of [[3, 4, 6], [11, 6, 6], [4, 9, 8]]) c.hline(x + i, y - 13 + j, l, '#b8883e'); for (const i of [5, 14]) c.vline(x + i, y - 13, 13, '#8a5a30'); }; bale(bx + 24, 140); bale(148, 139); bale(170, 139); bale(159, 126); bale(-20, 139); bale(-42, 139); bale(-31, 126);
  stand(c, 262, 139, 8, 3, 14, ['G', 'w']); jury(c, 200, 139, 5, ['6', '6', '2']); tree(c, 392, 138, 1); tree(c, 30, 138, 0.9, LEAF[1]); tent(c, 452, 137, 36, 40, ['Y', 'w', 'O'], 'X'); tree(c, 498, 137, 1.1); tent(c, 516, 136, 40, 40, ['X', 'w', 'x']);
  onlooker(c, 154, 126 - 12, 3, 8); onlooker(c, 166, 126 - 12, 3, 5); // two hens on the straw
  bunting(c, 141, 88, 257, 84, 9); mast(c, 446, 76, 138); bunting(c, 366, 84, 444, 78, 6);
  // the yard: trodden earth with wheel ruts, and straw ropes between the lanes
  c.rect(L, 140, 640, 107, '#cda46c'); c.rect(L, 140, 640, 2, '#8a6240'); c.rect(L, 246, 640, 3, '#8a6240'); for (let i = 0; i < 4; i += 1) for (const [x, l] of [[-60, 60], [70 + i * 30, 50], [190 - i * 18, 64], [320 + i * 11, 44], [470 - i * 9, 60]]) { c.hline(x, LINES[i] + 8 + (x % 7), l, '#b98e58'); c.hline(x + 7, LINES[i] + 9 + (x % 7), l - 16, '#b98e58'); }
  for (const y of LINES.slice(1, 4)) for (let x = L; x < Rt; x += 1) { c.px(x, y - 1, x % 9 < 6 ? '#f3d488' : '#b8883e'); c.px(x, y, x % 9 < 7 ? '#d9a94e' : '#8a5a30'); c.px(x, y + 1, '#a87c48'); if (x % 37 === 0) { c.px(x, y - 2, '#f3d488'); c.px(x + 1, y - 3, '#f3d488'); } }
  c.rect(26, 142, 3, 104, 'w'); chequers(c, 436, 142, 246, 2, 5);
  for (let i = 0; i < 4; i += 1) rows(c, 5, LINES[i] + 9, ['....kk.kk.kk...', '...kWwkWwkWwk..', '..kWwzkwzkWwzk.', '.kkkkkkkkkkkkk.', '.kOdOdOdOdOdOk.', '.kbObObObObObk.', '..kbdbdbdbdbk..', '..kkkkkkkkkkk..'], { d: '#d9942f', b: '#a8682c' }); // a basket of eggs for each of them
  banner(c, 416, 141, 5);
  folds(c, [[250, 0.6, 50, GRASS[3], GRASS[2]]]); lawn(c, 254, 268, 8);
});
place('evlantern', (c) => {
  sky(c, 122, ['#141c44', '#1b2856', '#243668', '#30497c', '#3f6090']); const rng = c.rng(3); for (let i = 0; i < 70; i += 1) c.px(Math.round(L + rng() * 640), Math.round(T + rng() * 170), rng() < 0.4 ? '#ffffff' : '#9ab0e0');
  form(c, [354, 28, 390, 64], inOval(372, 46, 17.45, 17.45), (x, y) => (inOval(369, 43, 16, 16)(x, y) ? '#fff8dc' : '#f0dfa8')); for (const [x, y, r] of [[377, 40, 3], [366, 53, 2], [380, 52, 1], [364, 38, 1]]) oval(c, x, y, r + 0.45, r + 0.45, '#ecd9a0');
  const N = [['#14304a', '#1c4058', '#28566a', '#3a7480', '#5c9c98']]; ridge(c, (x) => 96 + Math.sin(x / 41) * 9, '#28486c', '#3a628a', 1); for (let x = L; x < Rt; x += 15) fir(c, x + ((x * 7) % 9), 134, 30 + ((x * 13) % 17), ['#1a3a54', '#22496290'.slice(0, 7), '#33657c']);
  // trunks close by, with light in some of their hollows
  ridge(c, (x) => 125 + Math.sin(x / 33) * 2, '#2a5a58', '#3f7f70', 2);
  for (const [x, w, eye] of [[-58, 13, 1], [-14, 10, 0], [30, 14, 2], [92, 10, 0], [150, 15, 1], [216, 11, 0], [262, 14, 2], [330, 10, 0], [398, 15, 1], [462, 12, 0], [506, 14, 2], [548, 10, 0]]) {
    form(c, [x - 5, T, x + w + 5, 141], (i, j) => { const f = Math.max(0, (j - 122) / 18) ** 2 * 6; return j < 141 && i >= x - f && i < x + w + f; }, tube(x, x + w - 1, ['#1e2030', '#2e2c40', '#453e54', '#625670']), 'k'); for (let y = -70; y < 120; y += 23) { c.vline(x + 3 + ((y + 70) % 4), y, 9, '#1e2030'); c.vline(x + w - 4, y + 11, 7, '#1e2030'); }
    if (eye) { const y = 84 + (x % 5) * 3; oval(c, x + w / 2 - 0.5, y, 4.4, 5.4, 'k'); if (eye === 1) { oval(c, x + w / 2 - 0.5, y, 3.4, 4.4, '#ffbe55'); c.rect(x + w / 2 - 1, y - 4, 1, 9, '#7a3d20'); c.hline(x + w / 2 - 4, y, 7, '#7a3d20'); } else { c.rect(x + w / 2 - 3, y - 1, 2, 2, '#ffe6a0'); c.rect(x + w / 2 + 1, y - 1, 2, 2, '#ffe6a0'); } }
  }
  c.rect(L, T, 640, 30, N[0][0]); for (const [y0, r0, step, tone_] of [[-84, 22, 25, 0], [-62, 22, 26, 0], [-40, 17, 22, 0], [-20, 13, 19, 0]]) { const lumps = []; for (let x = L - 6; x < Rt + 10; x += step) { const h = Math.abs(Math.sin(x * 0.61 + y0)); lumps.push([x + h * 6, y0 + Math.sin(x / 31 + y0) * 9 + h * 6, r0 * (0.8 + h * 0.4)]); } crown(c, lumps.filter(([x, y, r]) => !(x > 336 && x < 408 && y + r > 4)), N[tone_]); } 
  for (const [x, n] of [[56, 3], [182, 4], [290, 3], [352, 3], [424, 3]]) for (let i = 0; i < n; i += 1) { onlooker(c, x + i * 12, 139, x + i * 3, x + i); if (i % 2 === 0) { const at = x + i * 12 + 9; c.rect(at, 132, 2, 7, 'w'); c.vline(at + 1, 132, 7, 'z'); c.px(at, 131, 'O'); c.px(at, 130, 'O'); c.px(at + 1, 131, 'Y'); c.px(at, 129, 'Y'); } } // some have come, with candles
  // four paths through the moss, stones along them, mushrooms that shine
  c.rect(L, 139, 640, 131, '#2f6458'); c.hline(L, 139, 640, '#4c8a72'); for (let i = 0; i < 4; i += 1) for (let x = L; x < Rt; x += 1) { const y = LINES[i]; const a = Math.round(Math.sin(x / 21 + i * 2) * 1.6); c.vline(x, y + 5 + a, 17 - Math.round(Math.sin(x / 15 + i) * 1), '#7a6f78'); c.px(x, y + 5 + a, '#5a525e'); c.px(x, y + 21 + a, '#948898'); }
  for (let i = 0; i < 4; i += 1) for (const [x, l] of [[60 + i * 40, 26], [180 - i * 13, 34], [300 + i * 17, 24], [-50, 40], [470, 40]]) c.hline(x, LINES[i] + 11 + (x % 6), l, '#6a606a');
  const glow = (x, y, k) => { oval(c, x + 3, y - 2, 8.4, 5.4, '#3f8272'); rows(c, x, y - 7, k ? ['.kkkkk.', 'kAAAAak', 'kAWAWak', 'kkkkkkk', '..kwk..', '..kwk..', '..kkk..'] : ['..kkk..', '.kOOok.', 'kOYOOok', 'kkkkkkk', '..kwk..', '..kkk..'].map((q) => q)); }; for (const [x, y, k] of [[120, 169, 1], [238, 169, 0], [350, 170, 1], [88, 196, 0], [204, 195, 1], [318, 196, 1], [402, 195, 0], [140, 222, 1], [262, 222, 0], [372, 222, 1], [-30, 196, 1], [500, 170, 1], [520, 222, 0]]) glow(x, y, k);
  const post = (x) => { for (const y of LINES.slice(0, 5)) { c.rect(x - 1, y - 14, 4, 15, 'k'); c.vline(x, y - 14, 15, '#8a6a58'); c.vline(x + 1, y - 14, 15, '#5a4450'); oval(c, x + 0.5, y - 17, 4.4, 5.4, 'k'); oval(c, x + 0.5, y - 17, 3.4, 4.4, '#ffbe55'); oval(c, x, y - 17, 1.6, 2.4, '#fff6d8'); } }; post(27); chequers(c, 436, 142, 246, 2, 5); post(450); banner(c, 6, 141, 9);
  ridge(c, (x) => 251 + Math.sin(x / 40), '#264f4a', '#3f7f70', 2);
});

// ---------------------------------------------------------------- four places: feet at (92, 236), (190, 214), (292, 236), (392, 214)
const PLACES = [[92, 236], [190, 214], [292, 236], [392, 214]];
/** Clipped hedge: a flat body with a lit top edge and leaves in rows, none of them alone. */
const HEDGE = ['#1f4a38', '#2f6b44', '#438650', '#6aac56', '#9acb62'];
const hedge = (c, x, y, w, h) => { form(c, [x, y, x + w - 1, y + h - 1], inBox(x, y, w, h, 3), (i, j) => { const d = j - y; if (d < 2) return HEDGE[4]; if (d < 4) return HEDGE[3]; if (d > h - 4) return HEDGE[0]; const [a, b] = [(i + 800 + (Math.floor(d / 5) % 2) * 4) % 8, d % 5]; if (d < h - 6 && b === 1 && a > 1 && a < 5) return HEDGE[3]; if (b === 2 && (a === 1 || a === 5)) return HEDGE[3]; if (b === 4 && a > 1 && a < 6) return HEDGE[1]; return HEDGE[2]; }, 'k'); };
/** A bush cut into a shape. */
const topiary = (c, box, inside, cx, cy, rx, ry) => { form(c, box, inside, (x, y) => { const v = (-0.5 * ((x - cx) / rx) - 0.68 * ((y - cy) / ry) + 0.7) / 1.5; const [a, b] = [(x + (Math.floor(y / 4) % 2) * 3) % 6, y % 4]; const i = Math.max(0, Math.min(4, Math.round(v * 3.4 + (b === 0 && a < 3 ? 0.55 : b === 2 && a < 3 ? -0.45 : 0)))); return HEDGE[i]; }, 'k'); };
place('evhide', (c) => {
  country(c, { clouds: CLOUDS.map(([x, y, k]) => [x + 14, y + 2, k]), fly: [150, 40, 0.9] });
  folds(c, [[118, 3, 60, GRASS[1], GRASS[0]]]);
  tent(c, -56, 134, 44, 48, ['A', 'w', 'a']); tent(c, 56, 134, 38, 46, ['X', 'w', 'x']); tent(c, 424, 134, 40, 48, ['O', 'w', 'o'], 'X'); tent(c, 500, 134, 44, 46, ['c', 'w', 'B'], 'X'); tree(c, 118, 132, 1.3); tree(c, 372, 132, 1.4); tree(c, 486, 132, 1.2, LEAF[1]);
  // the public looks over the hedge
  for (const [x, n] of [[-40, 4], [52, 4], [136, 4], [292, 5], [410, 4], [492, 4]]) for (let i = 0; i < n; i += 1) onlooker(c, x + i * 13, 122 + (i % 2), x + i * 3 + 900, x + i * 2 + 900);
  hedge(c, L - 4, 120, 280, 38); hedge(c, 264, 120, 300, 38);
  // the arch in the middle, with roses on it, and the lawn behind
  form(c, [194, 74, 266, 158], (x, y) => { const d = Math.hypot(x - 230, Math.min(0, y - 110)); return y < 158 && d < 36 && d >= 23; }, (x, y) => { const a = Math.atan2(y - 110, x - 230); const v = y < 110 ? (-0.5 * Math.cos(a) - 0.8 * Math.sin(a) + 0.5) / 1.4 : x < 230 ? 0.5 : 0.25; const [i, j] = [(x + (Math.floor(y / 4) % 2) * 3) % 6, y % 4]; return HEDGE[Math.max(0, Math.min(4, Math.round(v * 3.6 + (j === 0 && i < 3 ? 0.6 : 0))))]; }, 'k');
  for (const [x, y] of [[199, 118], [203, 98], [214, 84], [231, 78], [248, 86], [257, 102], [260, 122], [201, 138], [259, 142]]) rows(c, x - 2, y - 2, ['.EE..', 'EEWEe', 'EWEEe', '.EEe.', '..ee.']);
  // the ground: gravel along the hedge, where Kip walks, and a mown lawn before it
  c.rect(L, 158, 640, 22, '#d9c08c'); c.hline(L, 158, 640, '#a88c5c'); c.hline(L, 159, 640, '#bfa470'); c.rect(208, 150, 45, 9, '#d9c08c'); c.hline(L, 179, 640, '#efdcae'); for (const [x, y, l] of [[-60, 168, 26], [18, 172, 30], [70, 164, 20], [150, 170, 34], [268, 166, 24], [330, 173, 36], [420, 165, 22], [488, 171, 30]]) { c.hline(x, y, l, '#c4a874'); c.hline(x + 6, y + 1, l - 14, '#c4a874'); }
  for (let y = 180; y < B; y += 1) for (let x = L; x < Rt; x += 1) { const s = Math.floor((x - 240) / (30 + (y - 180) * 0.16) + 100.5) % 2; c.px(x, y, s ? GRASS[3] : GRASS[2]); } c.hline(L, 180, 640, GRASS[4]); // mown in stripes
  // two bushes cut to shape: a Kipling with its ears up, and an egg
  c.rect(26, 160, 5, 12, 'k'); c.rect(27, 160, 3, 11, 'l'); topiary(c, [10, 104, 46, 164], (x, y) => inOval(28, 146, 16.45, 15.45)(x, y) || inOval(20, 120, 4.45, 15.45)(x, y) || inOval(36, 120, 4.45, 15.45)(x, y), 28, 140, 17, 26); c.rect(18, 170, 20, 9, 'k'); c.rect(19, 171, 18, 7, '#b8573c'); c.hline(19, 171, 18, '#e0835a'); c.hline(19, 177, 18, '#8a3a30'); for (const x of [22, 32]) { c.rect(x, 142, 3, 3, 'k'); } c.hline(26, 149, 5, 'k');
  c.rect(446, 160, 5, 12, 'k'); c.rect(447, 160, 3, 11, 'l'); topiary(c, [430, 116, 466, 164], (x, y) => inOval(448, 144, 14.45 + Math.min(0, (y - 146) * 0.12), 18.45)(x, y), 448, 142, 16, 20); c.rect(438, 170, 20, 9, 'k'); c.rect(439, 171, 18, 7, '#b8573c'); c.hline(439, 171, 18, '#e0835a'); c.hline(439, 177, 18, '#8a3a30');
  banner(c, 482, 178, 2); jury(c, 506, 196, 2, ['?', '8', '5']);
  // beds along the lawn
  for (const [x, w] of [[-70, 60], [12, 40], [428, 40]]) { const y = 200; c.rect(x - 1, y - 1, w + 2, 8, 'k'); c.rect(x, y, w, 6, '#6a4334'); c.hline(x, y, w, '#8a5a3e'); for (let i = 3; i < w - 2; i += 6) flower(c, x + i, y + 4, 5 + ((i * 7) % 4), ['red', 'white', 'pink', 'gold'][(i + x) & 3], ['V', '#82bf5a']); }
  lawn(c, 252, 268, 8, () => false, [GRASS[6], GRASS[5], GRASS[1]]);
});
place('evtower', (c) => {
  country(c, { clouds: CLOUDS.map(([x, y, k]) => [x - 30, y + 4, k]), fly: [84, 44, 0.9] });
  folds(c, [[120, 3, 60, GRASS[1], GRASS[0]], [130, 1, 80, GRASS[2], GRASS[1]]]);
  tree(c, -40, 132, 1); tree(c, 460, 132, 1.1); tent(c, 510, 133, 42, 44, ['E', 'w', 'e']);
  // the house they are building behind: a frame of beams with a ladder, half a wall, a crane with a block on its hook
  c.rect(150, 90, 92, 50, '#cfe3e6'); for (const x of [148, 178, 209, 239]) pole(c, x, 82, 5, 58); for (const y of [84, 112]) slab(c, 140, y, 112, 5); for (const [x0, y0, x1, y1] of [[154, 111, 176, 90], [215, 111, 237, 90]]) for (let i = -1; i < 3; i += 1) c.line(x0, y0 + i, x1, y1 + i, i < 0 || i > 1 ? 'k' : 'm'); for (let y = 0; y < 5; y += 1) for (let x = 0; x < (y < 2 ? 5 : 6); x += 1) slab(c, 153 + x * 9 - (y % 2) * 0 + 0, 134 - y * 5 + 0, 8, 4, ['#8a3a30', '#b8573c', '#e0835a']);
  for (const x of [220, 230]) { c.rect(x - 1, 70, 4, 70, 'k'); c.vline(x, 70, 69, 'n'); c.vline(x + 1, 70, 69, 'l'); c.hline(x - 1, 69, 4, 'k'); } for (let y = 76; y < 138; y += 8) { c.rect(222, y - 1, 8, 4, 'k'); c.rect(222, y, 8, 2, 'm'); }
  const cx = 372; for (let y = 34; y < 138; y += 12) { c.line(cx - 4, y + 2, cx + 4, y + 11, 'k'); c.line(cx + 4, y + 2, cx - 4, y + 11, 'k'); for (const [x, k] of [[cx - 6, 'Y'], [cx + 3, 'o']]) { c.rect(x, y, 4, 13, 'k'); c.vline(x + 1, y, 13, k); c.vline(x + 2, y, 13, 'O'); } c.rect(cx - 3, y - 1, 7, 4, 'k'); c.rect(cx - 4, y, 9, 2, 'O'); }
  c.rect(278, 25, 130, 9, 'k'); c.rect(279, 26, 128, 7, 'O'); c.hline(279, 26, 128, 'Y'); c.hline(279, 32, 128, 'o'); for (let x = 284; x < 362; x += 9) { c.line(x, 31, x + 4, 27, 'o'); c.line(x + 4, 27, x + 8, 31, 'o'); } c.rect(cx - 9, 14, 19, 12, 'k'); c.rect(cx - 8, 15, 17, 10, 'x'); c.hline(cx - 8, 15, 17, 'X'); c.rect(cx - 5, 17, 8, 6, 'k'); c.rect(cx - 4, 18, 6, 4, 'C'); c.rect(394, 34, 13, 11, 'k'); c.rect(395, 34, 11, 10, 'D'); c.hline(395, 34, 11, 'f'); c.vline(290, 34, 26, 'k'); rows(c, 287, 60, ['..k....', '..kk...', '...kk..', 'k...k..', 'kk.kk..', '.kkk...']); for (const x of [283, 297]) c.line(290, 66, x, 73, 'k'); slab(c, 280, 73, 20, 14, ['B', 'c', 'C']); c.text(288, 77, 'K', 'w');
  // the fence round the yard, with what hangs on it
  for (let x = L; x < Rt; x += 1) { const b = Math.floor((x - L) / 14); const u = (x - L) % 14; const k = b % 5 === 2 ? ['#a8683e', '#c98b56', '#e0a870'] : ['#8a5236', '#b0733f', '#cf9560']; c.vline(x, 128 + (b % 3 === 1 ? 1 : 0), 27, u === 13 ? '#4a2a24' : u === 0 ? k[2] : u === 12 ? k[0] : k[1]); c.px(x, 127 + (b % 3 === 1 ? 1 : 0), 'k'); } c.hline(L, 155, 640, 'k'); for (let x = L + 6; x < Rt; x += 14) { c.px(x, 132, '#4a2a24'); c.px(x, 149, '#4a2a24'); }
  const bill = (x, y, w, h, k, paint) => { c.rect(x - 1, y - 1, w + 2, h + 2, 'k'); c.rect(x, y, w, h, k); paint(x, y); }; bill(48, 131, 20, 21, 'w', (x, y) => { for (let i = 0; i < 4; i += 1) c.rect(x + 8 - (i > 2 ? 3 : 0), y + 14 - i * 4, 4 + (i > 2 ? 2 : 0), 3, ['X', 'O', 'A', 'c'][i]); c.hline(x + 5, y + 18, 10, '#8a6a58'); }); bill(252, 132, 38, 19, 'O', (x, y) => { c.text(x + 5, y + 3, 'HATS', '#4a2a24'); c.text(x + 5, y + 11, 'PLEASE', '#4a2a24'); }); bill(410, 131, 20, 21, '#b9dff0', (x, y) => { rows(c, x + 3, y + 2, ['....kkkkk.....', '..kkOYYOokk...', '..kOYOOOook...', '.kOYOOOOOook..', '.kOYOOOOOook..', 'kkkkkkkkkkkkk.', 'kYOOOOOOOoook.', 'kkkkkkkkkkkkk.']); c.hline(x + 4, y + 13, 12, '#3f6f8c'); c.hline(x + 6, y + 16, 8, '#3f6f8c'); });
  // the yard: trodden sand, planks, sacks, a barrow
  c.rect(L, 156, 640, 114, '#dcbf88'); c.hline(L, 156, 640, '#a8875a'); c.hline(L, 157, 640, '#c4a26c'); for (const [x, y, l] of [[-60, 178, 40], [8, 196, 30], [126, 172, 44], [230, 186, 34], [318, 200, 28], [436, 188, 40], [120, 246, 40], [236, 256, 50], [340, 244, 34], [20, 256, 36], [430, 252, 48]]) { c.hline(x, y, l, '#c7a771'); c.hline(x + 7, y + 1, l - 15, '#c7a771'); }
  stand(c, -74, 176, 7, 3, 21, ['O', 'w']); banner(c, 26, 172, 3); jury(c, 466, 178, 3, ['4', '9', '7']);
  for (let i = 0; i < 4; i += 1) slab(c, 144 + (i % 2) * 5, 180 - i * 5, 44, 4, ['j', 'l', 'n']); for (const [x, y] of [[238, 178], [254, 178], [246, 169]]) { form(c, [x, y - 9, x + 15, y], inBox(x, y - 9, 16, 9, 3), (i, j) => (j < y - 7 ? '#efe0c0' : j > y - 3 || i > x + 12 ? '#b09a78' : '#d6c29c'), 'k'); c.hline(x + 5, y - 5, 5, '#8a7458'); }
  form(c, [344, 160, 374, 176], inShape([344, 162, 374, 162, 368, 176, 352, 176]), (x, y) => (y < 164 ? 'c' : x > 364 ? 'b' : 'B'), 'k'); form(c, [346, 154, 372, 162], (x, y) => y < 162 && inOval(359, 163, 12, 8.4)(x, y), (x) => (x < 360 ? '#efdcae' : '#c7a771'), 'k'); c.rect(372, 163, 17, 4, 'k'); c.rect(373, 164, 15, 2, 'l'); c.hline(373, 164, 15, 'n'); oval(c, 350, 179, 4.45, 4.45, 'k'); oval(c, 350, 179, 2.45, 2.45, 'f'); c.rect(365, 176, 3, 8, 'k'); // the barrow
  // at every place a slab of stone on which the pile has to stand
  for (const [x, y] of PLACES) { form(c, [x + 14, y - 5, x + 51, y + 5], (i, j) => inOval(x + 32.5, y - 0.5, 18.45, 4.45)(i, j) || (j >= y && j < y + 3 && inOval(x + 32.5, y + 2.5, 18.45, 4.45)(i, j)) || inOval(x + 32.5, y + 2, 18.45, 4.45)(i, j), (i, j) => (inOval(x + 32.5, y - 0.5, 18.45, 4.45)(i, j) ? (inOval(x + 31.5, y - 1.5, 16, 3)(i, j) ? '#d8d2cc' : '#c0b8b4') : '#8f8688'), '#5a4a48'); }
});
place('evtalent', (c) => {
  sky(c, 128, SKY.late); for (const [x, y, k] of [[-60, -40, 1.5], [430, -50, 1.6], [500, 30, 1.2], [-70, 50, 1]]) cloud(c, x, y, k, '#ffe6d0', '#e6bcc4');
  ridge(c, (x) => 116 + Math.sin(x / 47) * 8, '#8a7aa8', '#b094b8', 1); ridge(c, (x) => 130 + Math.sin(x / 39) * 4, '#5d7a78', '#84a088', 1); c.rect(L, 136, 640, 134, '#4c7a56'); lawn(c, 144, 262, 9, (x) => x > -10 && x < 490, ['#3b6248', '#417050', '#6a9a62']);
  tree(c, -56, 150, 1.6, LEAF[1]); tree(c, 536, 152, 1.7, LEAF[1]); stand(c, -76, 196, 6, 3, 33, ['e', 'w']); banner(c, 496, 178, 4); jury(c, 500, 206, 4, ['10', '1', '8']);
  // the stage: a round shell of boards behind, a curtain on either side, boards to stand on
  const A = [240, 190]; form(c, [22, 26, 458, 192], (x, y) => y < 192 && ((x - A[0]) / 214.45) ** 2 + ((y - A[1]) / 160.45) ** 2 <= 1, (x, y) => { const d = Math.sqrt(((x - A[0]) / 214.45) ** 2 + ((y - A[1]) / 160.45) ** 2); if (d > 0.965) return x < 190 ? 'n' : x < 300 ? 'm' : 'l'; if (d > 0.95) return 'j'; if (d > 0.87) return ((Math.atan2(y - A[1], x - A[0]) * 40 + 400) % 8) < 4 ? 'x' : 'w'; if (d > 0.855) return 'k'; const n = Math.floor((Math.atan2(y - A[1] - 14, x - A[0]) / Math.PI) * -13); return ['#2a2450', '#342c60'][Math.abs(n) % 2]; }, 'k');
  for (let i = 1; i < 16; i += 1) { const a = Math.PI + (i / 16) * Math.PI; const [x, y] = [A[0] + Math.cos(a) * 194.5, A[1] + Math.sin(a) * 145.5]; if (y < 180) { oval(c, Math.round(x), Math.round(y), 3.45, 3.45, 'k'); oval(c, Math.round(x), Math.round(y), 2.45, 2.45, 'Y'); c.px(Math.round(x) - 1, Math.round(y) - 1, 'W'); } }
  // a big gilded star with a face over the middle
  { const star = (R) => { const pts = []; for (let i = 0; i < 10; i += 1) { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? R * 0.52 : R; pts.push(240.5 + Math.cos(a) * r, 92.5 + Math.sin(a) * r); } return inShape(pts); }; form(c, [204, 56, 278, 128], star(33), (x, y) => (star(27)(x, y) ? (x + y < 326 ? 'Y' : 'O') : x + y < 330 ? 'O' : 'o'), 'k'); for (const x of [232, 246]) { c.rect(x, 88, 3, 5, 'k'); c.px(x, 88, 'W'); } c.hline(236, 98, 9, 'k'); c.px(235, 97, 'k'); c.px(245, 97, 'k'); c.hline(238, 99, 5, 'k'); c.rect(228, 95, 4, 2, 'X'); c.rect(249, 95, 4, 2, 'X'); }
  for (const [x, y] of [[140, 110], [172, 78], [304, 74], [338, 104], [110, 142], [370, 140], [200, 136], [282, 140]]) rows(c, x - 2, y - 2, ['..Y..', '..Y..', 'YYWYY', '..Y..', '..Y..'], { Y: '#c8a860', W: '#ffe6a0' });
  for (const [x0, way] of [[58, 1], [422, -1]]) for (let y = 78; y < 192; y += 1) { const t = (y - 78) / 114; const w = Math.round(46 - Math.sin(Math.min(1, t / 0.62) * Math.PI * 0.5) * 24 + Math.max(0, t - 0.62) * 34); const e = Math.sqrt(Math.max(0, 1 - ((y - A[1]) / 136.4) ** 2)) * 182; const edge = way > 0 ? 240 - e + 0 : 240 + e; for (let i = 0; i < w + 40; i += 1) { const x = way > 0 ? x0 + w - i : x0 - w + i; if (way > 0 ? x < edge : x > edge) break; const s = Math.floor((i * 5) / (w * 0.32 + 9)) % 4; c.px(x, y, i === 0 ? 'k' : ['X', 'x', 'x', 'R'][s]); } } for (const x of [66, 397]) { c.rect(x, 146, 18, 6, 'k'); c.rect(x + 1, 147, 16, 4, 'O'); c.hline(x + 1, 147, 16, 'Y'); }
  c.rect(14, 190, 452, 58, 'k'); for (let y = 191; y < 247; y += 1) { const b = [191, 197, 204, 212, 221, 231, 242, 260].findIndex((v) => y < v) - 1; const top_ = [191, 197, 204, 212, 221, 231, 242].includes(y); c.hline(15, y, 450, top_ ? '#7a4632' : ['#c08a58', '#b9824f'][b % 2]); } for (let b = 0; b < 6; b += 1) { const y = [191, 197, 204, 212, 221, 231, 242][b]; for (let x = 40 + ((b * 53) % 70); x < 460; x += 96) c.vline(x, y, [6, 7, 8, 9, 10, 11][b], '#7a4632'); }
  for (const [x, y] of PLACES) { oval(c, x, y, 25.45, 6.45, '#e0b070'); oval(c, x, y, 20.45, 4.45, '#f0cc8c'); } // a light for each of them
  c.rect(10, 247, 460, 13, 'k'); c.rect(11, 248, 458, 11, 'l'); c.hline(11, 248, 458, 'n'); c.hline(11, 258, 458, 'j'); for (let x = 32; x < 462; x += 32) { rows(c, x - 4, 243, ['..kkkkk..', '.kYYYOOk.', 'kYWYYOOok', 'kkkkkkkkk']); }
  ridge(c, (x) => 260 + Math.sin(x / 30), '#3b6248', '#5a8a5a', 1);
});
place('evnap', (c) => {
  sky(c, 128, ['#7f8fd0', '#a5a8da', '#cfb8d4', '#f2c8b4', '#ffe2ac']); for (const [x, y, k] of [[-58, -46, 1.6], [70, -66, 1.7], [270, -50, 1.5], [440, -60, 1.7], [500, 20, 1.2], [-60, 36, 1.1], [214, 60, 0.9]]) cloud(c, x, y, k, '#ffeede', '#eccacb');
  oval(c, 318, 122, 24.45, 24.45, '#ffd98c'); oval(c, 318, 122, 20.45, 20.45, '#fff0bf'); // the sun goes down over the orchard
  ridge(c, (x) => 112 + Math.sin(x / 47) * 8, '#a894b8', '#c4a8bc', 1); ridge(c, (x) => 124 + Math.sin(x / 39 + 1) * 4, '#8aa080', '#b8b880', 1);
  const G = ['#b8c468', '#9cb45c', '#86a454', '#70924c', '#5c8046']; folds(c, [[130, 2, 60, G[1], G[0]], [146, 2, 80, G[2], G[1]]]);
  const apple = (x, y) => { oval(c, x, y, 2.45, 2.45, 'k'); c.rect(x - 1, y - 1, 3, 3, 'x'); c.px(x - 1, y - 1, 'X'); }; const appletree = (x, y, s_) => { tree(c, x, y, s_, LEAF[0]); for (const [i, j] of [[-9, -22], [-3, -30], [6, -26], [10, -20], [-13, -17], [1, -19]]) apple(Math.round(x + i * s_), Math.round(y + j * s_)); };
  for (const [x, y, k] of [[-66, 144, 1.1], [-24, 142, 1], [88, 141, 1], [140, 142, 0.95], [360, 142, 1], [418, 141, 1], [496, 143, 1.05], [540, 145, 1.1]]) appletree(x, y, k);
  // the lines, and what hangs on them
  const line = (x0, y0, x1, y1, sag, list) => { for (const [x, y] of [[x0, y0], [x1, y1]]) { c.rect(x - 1, y - 4, 5, 176 - y, 'k'); c.vline(x, y - 3, 174 - y, 'n'); c.vline(x + 1, y - 3, 174 - y, 'm'); c.vline(x + 2, y - 3, 174 - y, 'j'); c.rect(x - 5, y - 1, 13, 4, 'k'); c.rect(x - 4, y, 11, 2, 'm'); } const at = (x) => Math.round(y0 + 1 + ((y1 - y0) * (x - x0)) / (x1 - x0) + Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * sag); for (let x = x0 + 3; x < x1; x += 1) c.px(x, at(x), '#4a3a40'); for (const [x, w, paint] of list) { paint(x, at(x + w / 2)); for (const i of [2, w - 3]) { c.rect(x + i, at(x + i) - 2, 2, 5, 'O'); c.px(x + i + 1, at(x + i) + 2, 'o'); } } };
  const cloth = (w, h, a, b, low, dots) => (x, y) => { form(c, [x, y, x + w - 1, y + h], (i, j) => i >= x && i < x + w && j >= y && j < y + h + Math.round(Math.sin((i - x) / 3.4) * 1.4), (i, j) => (dots && (i - x) % 8 === 4 && (j - y) % 8 === 5 ? dots : (i - x) % 11 === 9 ? low : (j - y) % 14 > 10 && b ? b : a), 'k'); };
  const socks = (k, low) => (x, y) => { for (const i of [0, 9]) { rows(c, x + i, y, ['kkkkkk.', 'kwwwwk.', 'kaaabk.', 'kaaabk.', 'kaaabkk', 'kaaaaak', 'kbaaabk', '.kkkkk.'], { a: k, b: low }); } };
  const shirt = (a, low) => (x, y) => rows(c, x, y, ['.kkkkk.kkkkk.', 'kaaaakkkaaabk', 'kaaaaaaaaaabk', 'kkaaaaaaaabkk', '.kaaaaaaaabk.', '.kaaaaaaaabk.', '.kaaaaaaaabk.', '.kaaaaaaaabk.', '.kbbbbbbbbbk.', '.kkkkkkkkkkk.'], { a, b: low });
  line(62, 112, 214, 112, 5, [[71, 30, cloth(30, 34, 'w', 'C', 'z')], [106, 16, socks('X', 'x')], [126, 34, cloth(34, 32, '#c4b0dc', null, '#9a7ac0', 'w')], [164, 13, shirt('c', 'B')], [181, 30, cloth(30, 34, '#f0c890', 'x', '#d09858')]]);
  line(214, 112, 446, 112, 6, [[228, 16, socks('A', 'a')], [252, 32, cloth(32, 34, 'C', 'w', 'c')], [292, 13, shirt('E', 'e')], [314, 40, cloth(40, 30, 'w', null, 'z', 'E')], [362, 13, shirt('O', 'o')], [384, 34, cloth(34, 34, '#b8dca0', 'G', '#88b878')], [424, 16, socks('Y', 'O')]]);
  // the grass they sleep on, apples and ladder and basket
  ridge(c, (x) => 170 + Math.sin(x / 60) * 1.6, G[3], G[2], 2); lawn(c, 176, 262, 12, (x, y) => PLACES.some(([a, b]) => Math.abs(x - a) < 40 && y > b - 26 && y < b + 14), [G[4], G[4], G[1]]);
  for (const [x, y] of [[22, 204], [-6, 200], [140, 198], [152, 203], [246, 204], [340, 192], [350, 197], [440, 236], [26, 244], [240, 252]]) apple(x, y);
  appletree(10, 190, 1.8); { const [a, b] = [(t) => [38 - t * 12, 202 - t * 62], (t) => [50 - t * 14, 202 - t * 62]]; for (const at of [a, b]) limb(c, at, () => 5, ['k', 'k', 'k'], 80); for (let i = 1; i < 8; i += 1) { const [[x0, y], [x1]] = [a(i / 8), b(i / 8)]; c.rect(Math.round(x0), Math.round(y) - 1, Math.round(x1 - x0), 4, 'k'); c.rect(Math.round(x0), Math.round(y), Math.round(x1 - x0), 2, 'm'); } limb(c, a, () => 2.4, ['l', 'm', 'n'], 80); limb(c, b, () => 2.4, ['j', 'l', 'm'], 80); } // a ladder at the nearest tree
  form(c, [440, 180, 468, 196], inShape([440, 182, 468, 182, 464, 196, 444, 196]), (x, y) => (y < 184 ? 'n' : ((x + (Math.floor(y / 2) % 2) * 3) % 6 < 3 ? '#d9942f' : '#b8742c')), 'k'); for (const [x, y] of [[446, 179], [452, 177], [458, 178], [463, 180], [455, 180], [449, 181]]) apple(x, y); c.rect(440, 182, 28, 2, 'n'); c.hline(440, 184, 28, 'k');
  banner(c, 482, 190, 6); jury(c, 504, 200, 6, ['Z', 'Z', 'Z']); tent(c, -74, 186, 46, 48, ['c', 'w', 'B']);
});
place('evtreasure', (c) => {
  sky(c, 116, SKY.day); for (const [x, y, k] of CLOUDS) cloud(c, x + 20, y - 4, k, '#ffffff', '#e2f2f6'); oval(c, 142, 30, 17.45, 17.45, '#fff0a8'); oval(c, 142, 30, 14.45, 14.45, '#fffbe0');
  // the sea in bands, an island, a ship under sail
  for (let y = 112; y < 158; y += 1) c.hline(L, y, 640, y < 120 ? '#2f7fb4' : y < 131 ? '#3a94c4' : y < 144 ? '#4cb0d0' : '#78ccd8'); c.hline(L, 112, 640, '#8cc8e4'); for (const [x, y, w] of [[-60, 118, 24], [10, 124, 30], [92, 117, 20], [150, 128, 34], [236, 120, 26], [300, 133, 40], [388, 122, 30], [470, 130, 36], [40, 138, 40], [200, 140, 44], [420, 141, 34], [520, 119, 22]]) { c.hline(x, y, w, '#a8e0ec'); c.hline(x + 6, y + 1, w - 13, '#a8e0ec'); }
  form(c, [370, 96, 450, 113], (x, y) => y < 114 && inOval(410, 116, 38.45, 12.45)(x, y), (x, y) => (y > 110 ? '#e8d09a' : x < 408 ? '#7aac68' : '#5a8c5c')); for (const [x, y, h, way] of [[400, 106, 20, 1], [414, 105, 26, -1]]) { limb(c, (t) => [x + Math.sin(t * 1.4) * 5 * way, y - h * t], () => 2, ['j', 'l', 'm'], 30); for (const a of [-2.7, -2.1, -1.2, -0.5, 0.1]) limb(c, (t) => [x + 5 * way + Math.cos(a) * 9 * t, y - h + Math.sin(a) * 6 * t + t * t * 5], (t) => 2.6 - t * 1.4, ['#2f6b44', '#4c9150', '#82bf5a'], 16); }
  form(c, [243, 104, 303, 118], inShape([244, 104, 302, 102, 292, 118, 254, 118]), (x, y) => (y < 107 ? 'O' : y === 111 ? 'j' : 'l'), 'k'); for (const x of [262, 282]) { c.rect(x, 56, 3, 48, 'k'); c.vline(x + 1, 56, 48, 'm'); } for (const [x, y, w, h] of [[250, 64, 26, 15], [248, 82, 30, 17], [274, 60, 24, 15], [272, 78, 28, 19]]) form(c, [x, y, x + w + 4, y + h], (i, j) => i >= x && i < x + w - Math.abs(j - y - h / 2) * 0.4 + 2 && j >= y && j < y + h, (i, j) => (j < y + 2 ? 'z' : i > x + w - 5 ? 'z' : 'w'), 'k'); rows(c, 265, 51, ['kkkkkkkkk', 'kxxxxxxxk', 'kxwxwxxk.', 'kxxwxxk..', 'kxwxwxxk.', 'kxxxxxxxk', 'kkkkkkkkk']); for (const x of [260, 270, 280]) c.rect(x, 112, 3, 3, 'k');
  // sand, with the last wave on it
  const shore = (x) => 157 + Math.sin(x / 38) * 3 + Math.sin(x / 13) * 0.8; ridge(c, (x) => shore(x) - 4, 'W', null); ridge(c, (x) => shore(x) - 1, '#c8a870', null); ridge(c, (x) => shore(x) + 4, '#ecd49a', '#dcc084', 1); for (const [x, y, l] of [[-56, 184, 40], [16, 178, 34], [130, 184, 40], [232, 176, 30], [330, 182, 38], [430, 190, 34], [132, 244, 44], [226, 206, 36], [330, 232, 0], [330, 252, 40], [20, 252, 38], [440, 248, 50], [236, 250, 40]]) if (l) { c.hline(x, y, l, '#d9bd80'); c.hline(x + 8, y + 1, l - 18, '#d9bd80'); }
  // palms at the sides, a parasol, a crab, a shell, a bottle with a letter
  const palm = (x, y, h, way) => { const at = (t) => [x + Math.sin(t * 1.3) * 26 * way, y - h * t]; limb(c, at, (t) => 11 - t * 4, ['k', 'k', 'k'], 90); limb(c, at, (t) => 9 - t * 4, ['j', 'l', 'n'], 90); for (let i = 1; i < 13; i += 1) { const [a, b] = at(i / 13); c.hline(Math.round(a - 3 + (i / 13)), Math.round(b), 6 - Math.round(i / 6), 'j'); } const [tx, ty] = at(1); const leaf = (a, l, wide, cols) => limb(c, (t) => [tx + Math.cos(a) * l * t, ty + Math.sin(a) * l * 0.62 * t + t * t * 20], (t) => Math.max(1, Math.sin(Math.min(1, t * 1.05 + 0.12) * Math.PI) * wide), cols, 50); for (const [a, l] of [[-3.3, 40], [-2.6, 38], [-1.9, 26], [-1.2, 28], [-0.5, 38], [0.15, 38]]) { leaf(a, l + 1.5, 10, ['k', 'k', 'k']); leaf(a, l, 7.6, ['#24604a', '#3f9150', '#8fd060']); } for (const [i, j] of [[-3, 3], [3, 4], [0, 6]]) { oval(c, Math.round(tx + i), Math.round(ty + j), 3.45, 3.45, 'k'); oval(c, Math.round(tx + i), Math.round(ty + j), 2.45, 2.45, 'l'); c.px(Math.round(tx + i) - 1, Math.round(ty + j) - 1, 'n'); } };
  palm(4, 200, 104, 1); palm(500, 196, 110, -1); palm(-82, 216, 132, 1);
  { const [x, y] = [446, 192]; c.rect(x, y - 44, 3, 45, 'k'); c.vline(x + 1, y - 44, 44, 'w'); form(c, [x - 24, y - 64, x + 27, y - 42], (i, j) => { const k = (i - x - 1.5) / 25; return j < y - 42 && Math.abs(k) <= 1 && j >= y - 62 + k * k * 19 && j < y - 43 - Math.abs(Math.sin((k + 1) * 2.5 * Math.PI)) * -2 - 2; }, (i) => ['X', 'w', 'x', 'w', 'R'][Math.max(0, Math.min(4, Math.floor(((i - x + 24) / 51) * 5)))], 'k'); c.rect(x, y - 65, 3, 3, 'k'); c.px(x + 1, y - 64, 'O'); }
  rows(c, 224, 188, ['kk.......kk', 'kXk.k.k.kXk', '.kXkwkwkXk.', '..kXXXXXk..', '.kXXXXXXxk.', 'k.kxxxxxk.k', '.k.k...k.k.']); rows(c, 336, 206, ['..kkkkk..', '.kEwEwEk.', 'kEwEwEwek', 'kEwEwEwek', '.kEwEwek.', '..kkekk..', '...kkk...']); rows(c, 30, 226, ['..........kkk', 'kkkkkkkkkkkmk', 'kACwwwwCAAkmk', 'kaAwwwwAAakkk', 'kkkkkkkkkkk..']);
  stand(c, 88, 170, 6, 2, 41, ['A', 'w']); jury(c, 346, 176, 7, ['8', '8', '1']); banner(c, 326, 176, 7);
  for (const [x, y] of PLACES) { for (const [i, j] of [[0, 0]]) { for (let k = -5; k <= 5; k += 1) for (const e of [0, 1]) { c.px(x + 30 + k + e, Math.round(y - 3 + k * 0.55), '#a8443c'); c.px(x + 30 + k + e, Math.round(y - 3 - k * 0.55), '#a8443c'); } void i; void j; } } // a cross where to dig
});
place('evtug', (c) => {
  country(c, { clouds: CLOUDS.map(([x, y, k]) => [x + 24, y + 2, k]), fly: [396, 38, 0.9] });
  folds(c, [[118, 3, 60, '#d9cf78', '#ece6a0'], [129, 1.6, 80, GRASS[2], GRASS[1]]]); cottage(c, 58, 134, 1.2); tree(c, 34, 134, 0.9); tree(c, 112, 134, 0.8); puffs(c, [[84, 96, 2], [87, 90, 2.8], [92, 82, 3.6]], ['#cfe0ea', '#eef6f8', '#ffffff']); tree(c, 420, 134, 1); tree(c, 450, 134, 0.85, LEAF[1]); tent(c, 500, 134, 44, 46, ['X', 'w', 'x'], 'O'); tent(c, -64, 134, 42, 44, ['O', 'w', 'o']);
  stand(c, 262, 137, 8, 3, 51, ['G', 'w']); jury(c, 202, 137, 8, ['2', '9', '9']); banner(c, 380, 137, 8); bunting(c, 128, 88, 257, 84, 8); mast(c, 126, 84, 136);
  // a scarecrow that enjoys itself
  { const [x, y] = [160, 138]; c.rect(x - 1, y - 40, 4, 41, 'k'); c.vline(x, y - 40, 40, 'n'); c.vline(x + 1, y - 40, 40, 'l'); c.rect(x - 18, y - 31, 38, 4, 'k'); c.rect(x - 17, y - 30, 36, 2, 'm'); rows(c, x - 10, y - 33, ['.kkkkkkkkkkkkkkkkkkkk.', 'kBcBBBcBBBcBBBcBBBcBBk', 'kBcBBBcBBBcBBBcBBBcBBk', 'kBcBBBcBBBcBBBcBBBcbbk', '.kkkkcccccccccccckkkk.', '....kBcBBBcBBBcBbk....', '....kBcBBBcBOBcBbk....', '....kBcBBBcOYOcBbk....', '....kBcBBBcBOBcBbk....', '....kBcBBBcBBBcBbk....', '....kBcBBBcBBBcBbk....', '....kYkYkYkYkYkYkk....', '.....Y.Y.Y.Y.Y.Y......']); oval(c, x + 1, y - 40, 7.45, 6.45, 'k'); oval(c, x + 1, y - 40, 6.45, 5.45, '#ecd49a'); c.rect(x - 2, y - 42, 2, 2, 'k'); c.rect(x + 3, y - 42, 2, 2, 'k'); c.hline(x - 1, y - 38, 5, 'k'); c.px(x - 2, y - 39, 'k'); c.px(x + 4, y - 39, 'k'); rows(c, x - 8, y - 51, ['....kkkkkkkk.....', '...kmmmmmmlk.....', '...kmmmmmmlk.....', '...kxxxxxxRk.....', 'kkkkkkkkkkkkkkkkk', 'kmmmmmmmmmmmmmllk', 'kkkkkkkkkkkkkkkkk']); for (const [i, way] of [[-19, -1], [19, 1]]) { c.line(x + i, y - 30, x + i + way * 4, y - 33, 'Y'); c.line(x + i, y - 29, x + i + way * 5, y - 29, 'O'); c.line(x + i, y - 28, x + i + way * 4, y - 25, 'Y'); } rows(c, x + 10, y - 35, ['.kkkk..', 'kkYkkk.', '.kkkkkk', '..k.k..']); }
  // the field: ridges of dark earth, turnips in rows at the back
  c.rect(L, 138, 640, 132, '#7a4e3a'); c.hline(L, 138, 640, '#5d9c4e'); c.hline(L, 139, 640, '#4a2e28'); const RIDGES = [140, 152, 166, 182, 200, 222, 246, 272]; RIDGES.slice(0, 7).forEach((y, i) => { const h = RIDGES[i + 1] - y; for (let x = L; x < Rt; x += 1) { const w = Math.sin(x / 26 + i * 2) * 1.1; c.vline(x, Math.round(y + w), Math.max(2, Math.round(h * 0.2)), '#a06a4a'); c.vline(x, Math.round(y + w + h * 0.72), Math.max(2, Math.round(h * 0.26)), '#5a3830'); } });
  const greens = (x, y, s) => { for (const [dx, h] of [[-6, 7], [6, 7], [-3, 10], [3, 11], [0, 12]]) limb(c, (t) => [x + dx * s * t, y - h * s * t], (t) => 2 + Math.sin(t * Math.PI) * 2.4 * s, ['#24604a', '#4c9150', '#8fd060'], 14); form(c, [x - 5 * s, y - 2, x + 5 * s, y + 2], (i, j) => j < y + 1 && inOval(x, y + 1, 4.4 * s, 3.4 * s)(i, j), (i) => (i < x ? '#e8a8d0' : '#b06aa0'), 'k'); };
  for (const [y, s, step, off] of [[149, 0.75, 27, 6], [162, 0.85, 34, 22]]) for (let x = L + off; x < Rt; x += step) greens(x, y, s); for (const [x, y] of [[-60, 180], [-20, 180], [22, 180], [462, 181], [506, 180], [-50, 200], [0, 200], [478, 200], [526, 200], [-26, 222], [508, 222], [550, 222]]) greens(x, y, 1);
  for (const [x, y] of PLACES) { oval(c, x + 30, y + 1, 21.45, 4.45, '#4a2e28'); oval(c, x + 30, y, 21.45, 3.45, '#8f5e44'); oval(c, x + 30, y, 15.45, 2.45, '#3a221f'); } // the holes the four big ones come out of
});

// ---------------------------------------------------------------- the lower edge, nearest to us: the heads of the public, blades and flags
place('evfront', (c) => {
  // seen from behind: only their heads and ears, in the shade, with a light edge on the side of the sun
  const HEADS = {
    ears: (x, y, a, b, l) => { form(c, [x - 13, y - 26, x + 13, B], (i, j) => inOval(x, y, 12.45, 11.45)(i, j) || (j > y && Math.abs(i - x) < 13) || inOval(x - 7, y - 14, 3.45, 9.45)(i, j) || inOval(x + 7, y - 14, 3.45, 9.45)(i, j), (i, j) => (inOval(x + 2, y + 2, 12.45, 11.45)(i, j) || j > y + 2 ? (i > x + 8 ? b : a) : j < y - 9 && i > x ? a : l), 'k'); },
    cat: (x, y, a, b, l) => { form(c, [x - 14, y - 20, x + 14, B], (i, j) => inOval(x, y, 13.45, 10.45)(i, j) || (j > y && Math.abs(i - x) < 14) || inShape([x - 13, y - 2, x - 12, y - 17, x - 3, y - 9])(i, j) || inShape([x + 13, y - 2, x + 13, y - 17, x + 4, y - 9])(i, j), (i, j) => (inOval(x + 2, y + 2, 13.45, 10.45)(i, j) || j > y + 2 ? (i > x + 9 ? b : a) : i > x + 3 ? a : l), 'k'); },
    cap: (x, y, a, b, l, h = ['x', 'R', 'X']) => { form(c, [x - 12, y - 12, x + 12, B], (i, j) => inOval(x, y, 11.45, 10.45)(i, j) || (j > y && Math.abs(i - x) < 12), (i, j) => (i > x + 7 ? b : a), 'k'); form(c, [x - 12, y - 14, x + 12, y - 2], (i, j) => j < y - 2 && inOval(x, y - 2, 11.45, 11.45)(i, j), (i, j) => (inOval(x + 2, y, 11, 11)(i, j) ? (i > x + 6 ? h[1] : h[0]) : h[2]), 'k'); c.rect(x - 13, y - 3, 27, 3, 'k'); c.hline(x - 12, y - 2, 25, h[1]); c.rect(x - 1, y - 16, 3, 3, 'k'); c.px(x, y - 15, h[2]); },
    straw: (x, y, a, b) => { form(c, [x - 10, y - 8, x + 10, B], (i, j) => j > y - 4 && Math.abs(i - x) < 11, (i) => (i > x + 6 ? b : a), 'k'); form(c, [x - 19, y - 8, x + 19, y], (i, j) => inOval(x, y - 3, 18.45, 3.45)(i, j), (i, j) => (j < y - 3 ? '#ecca82' : '#c0924c'), 'k'); form(c, [x - 9, y - 17, x + 9, y - 4], (i, j) => j < y - 3 && inOval(x, y - 6, 9.45, 10.45)(i, j), (i, j) => (j > y - 7 ? 'x' : i < x - 2 ? '#f3d899' : i > x + 5 ? '#c0924c' : '#dcb468'), 'k'); },
  };
  const COL = { teal: ['#2c7a78', '#1c5558', '#4fa8a0'], plum: ['#7a4a86', '#573262', '#a874b0'], clay: ['#a85f3c', '#7c422e', '#d08a58'], blue: ['#46609e', '#2f4272', '#7090cc'], moss: ['#4c8048', '#325c3a', '#7cac5c'], sand: ['#c0a070', '#927650', '#e0c898'] };
  // two flags on sticks that somebody holds up
  for (const [x, a, b] of [[-10, 'X', 'x'], [153, 'A', 'a'], [474, 'O', 'o']]) { c.rect(x - 1, 249, 3, 21, 'k'); c.vline(x, 250, 20, 'n'); rows(c, x + 1, 248, ['kkkkkkkkkkkk', 'aaaaaaaaabk.', 'aaaaaaaabk..', 'aaaaaaabk...', 'aaaaaaaabk..', 'aaaaaaaaabk.', 'kkkkkkkkkkkk'], { a, b }); c.rect(x - 1, 246, 3, 4, 'k'); c.px(x, 247, 'Y'); }
  for (const [kind, x, y, k, more] of [['cat', -62, 264, 'plum'], ['cap', -28, 266, 'teal'], ['ears', 8, 266, 'clay'], ['straw', 42, 265, 'sand'], ['cat', 138, 266, 'teal'], ['cap', 172, 266, 'moss', ['O', 'o', 'Y']], ['ears', 206, 267, 'plum'], ['straw', 244, 266, 'clay'], ['cap', 340, 267, 'sand', ['B', 'b', 'c']], ['ears', 496, 266, 'moss'], ['cap', 530, 266, 'blue']]) HEADS[kind](x, y, ...COL[k], more);
  // grass along the very edge
  for (let x = L; x < Rt; x += 1) { const h = Math.round(5 + Math.abs(Math.sin(x * 0.9)) * 3 + Math.abs(Math.sin(x * 0.13)) * 2); c.vline(x, 270 - h, h, ['#2f6b44', '#24543a', '#3b7f4a'][((x % 3) + 3) % 3]); if (x % 5 === 0) c.px(x, 270 - h, '#6aac56'); }
});
// ---------------------------------------------------------------- what they have beside them in the games
KT.cells('hiding', 4, 46, 40, (c, i) => {
  if (i === 0) { // a bush with berries
    const lumps = [[11, 25, 10.5], [32, 25, 10.8], [21, 15, 12.5], [21.5, 28, 11]]; const at = (x, y) => y < 37 && lumps.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r); field(c, 44, 38, (x, y) => { if (!at(x, y)) return null; let v = 0; for (const [a, b, r] of lumps) { const [m, n] = [(x - a) / r, (y - b) / r]; const d = m * m + n * n; if (d <= 1) v = Math.max(v, (-0.52 * m - 0.72 * n + 0.5 * Math.sqrt(1 - d) + 0.5) / 1.5 - y * 0.004); } return shade(LEAF[0], v); });
    for (const [x, y] of [[8, 21], [16, 9], [27, 13], [36, 23], [22, 25], [13, 31], [31, 33]]) rows(c, x, y, ['XX', 'Xx']); return;
  }
  if (i === 1) { // a barrel
    form(c, [7, 3, 36, 37], (x, y) => { const k = (y - 20.5) / 17; return Math.abs(k) <= 1 && Math.abs(x - 21.5) <= 14.6 - k * k * 3; }, (x, y) => { const k = (y - 20.5) / 17; const w = 14.6 - k * k * 3; const u = (x - 21.5) / w; if ([8, 9, 10, 30, 31, 32].includes(y)) return tube(21.5 - w, 21.5 + w, ['#4a4552', 'd', 'D', 'f'])(x); const s = Math.floor((Math.asin(Math.max(-1, Math.min(1, u))) / Math.PI + 0.5) * 7 + 0.001); const e = Math.floor((Math.asin(Math.max(-1, Math.min(1, (x - 20.5) / w))) / Math.PI + 0.5) * 7 + 0.001); return e !== s ? 'i' : tube(21.5 - w, 21.5 + w, ['j', 'l', 'l', 'm', 'n'])(x); }); oval(c, 21.5, 3.5, 11.4, 2.9, 'j'); oval(c, 21.5, 3.5, 9.4, 1.9, 'i'); oval(c, 21, 20, 2.45, 2.45, 'i'); c.rect(20, 19, 2, 2, 'n'); return;
  }
  if (i === 2) { // a basket of washing
    form(c, [5, 4, 38, 18], inShape([4, 18, 6, 11, 12, 6, 18, 8, 23, 3, 30, 5, 34, 10, 40, 12, 40, 18]), (x, y) => (x + y * 0.7 > 36 ? 'z' : 'w')); for (const [x0, y0, x1, y1] of [[12, 8, 15, 14], [19, 9, 17, 14], [24, 5, 23, 12], [30, 7, 27, 13], [34, 12, 31, 15]]) c.line(x0, y0, x1, y1, '#b89f7c');
    form(c, [3, 16, 40, 37], inShape([3, 17, 41, 17, 37, 38, 7, 38]), (x, y) => { if (y < 20) return y === 17 ? 'Y' : (x % 4 < 2 ? 'O' : '#d9942f'); const [a, b] = [Math.floor(x / 5), Math.floor((y - 20) / 4)]; const lit = (a + b) % 2 === 0; const t = tube(3, 40, ['#8a5428', '#b8742c', '#d9942f', '#ecb850'])(x); return (y - 20) % 4 === 3 ? '#8a5428' : lit ? t : x > 30 ? '#8a5428' : '#a8682c'; });
    rows(c, 7, 13, ['.kkkkkk..', 'kXXXXxk..', 'kwwwwzk..', 'kXXXXxk..', 'kXXXXxk..', 'kXXXXxk..', 'kXXXXxkk.', 'kXXXXXXxk', 'kXXXXXXxk', '.kwwXXxk.', '..kkkkk..']); rows(c, 23, 12, ['.kkkkkkkkkkk.', 'kCCCCCCCCCCck', 'kCCCCCCCCCCck', 'kBBBBBBBBBBbk', 'kCCCCCCCCCCck', 'kCCCCCCCCCCck', 'kBBBBBBBBBBbk', 'kCCCCCCCCCCck', 'kCCCCCCCCCCck', 'kBBBBBBBBBBbk', 'kCCCCCCCCCCck', 'kwkwkwkwkwkwk']); return;
  }
  // a flower pot with what grows in it
  for (const [dx, h, w] of [[-14, 14, 5], [-7, 20, 6], [0, 22, 6], [7, 20, 6], [14, 14, 5]]) limb(c, (t) => [21.5 + dx * t * (0.7 + t * 0.5), 19 - h * Math.sin(t * 1.45) * 0.86], (t) => 2 + Math.sin(t * Math.PI) * w, ['#2f6b44', '#4c9150', '#82bf5a'], 26); for (const [x, y, a, b] of [[9, 7, 'X', 'x'], [21, 1, 'O', 'o'], [32, 6, 'E', 'e']]) rows(c, x, y, ['.aa.', 'aaab', 'aYab', '.bb.'], { a, b });
  form(c, [7, 17, 36, 37], (x, y) => y < 38 && (y < 24 ? inBox(6, 17, 32, 7, 1)(x, y) : Math.abs(x - 21.5) <= 13.4 - (y - 24) * 0.26), (x, y) => (y === 24 ? '#7c3c2c' : tube(y < 24 ? 6 : 8, y < 24 ? 37 : 35, ['#8a3f30', '#b8573c', '#d27850', '#f0a070'])(x))); for (let x = 12; x < 30; x += 6) { c.line(x, 32, x + 3, 29, '#f0c890'); c.line(x + 3, 29, x + 6, 32, '#f0c890'); }
});
KT.cells('turnip', 1, 34, 44, (c) => {
  form(c, [1, 14, 30, 41], (x, y) => inOval(15.5, 26, 14.45, 11.45)(x, y) || (y >= 32 && y < 42 && Math.abs(x - 15.5) <= ((42 - y) / 10) ** 1.6 * 9), (x, y) => { const v = (-0.5 * ((x - 15.5) / 15) - 0.68 * ((y - 26) / 12) + 0.55 * Math.sqrt(Math.max(0, 1 - ((x - 15.5) / 15) ** 2 - ((y - 26) / 12) ** 2)) + 0.45) / 1.45; const e = 27 + Math.sin(x / 2.6) * 1.4; return y < e ? shade(['#7a3f78', '#a85a9c', '#d088c0', '#f0b8dc'], v) : shade(['#b8a088', '#dcc8a8', '#f4e6c8', '#fff8e8'], v + 0.14); });
  c.hline(5, 21, 6, '#a85a9c'); c.hline(18, 24, 7, '#7a3f78'); c.hline(9, 32, 5, '#dcc8a8'); c.hline(17, 35, 5, '#c8b090');
  for (const [dx, h, w] of [[-13, 9, 5], [13, 9, 5], [-7, 14, 6], [8, 14, 6], [0, 15, 6]]) limb(c, (t) => [15.5 + dx * t * (0.6 + t * 0.5), 16.5 - h * Math.sin(t * 1.5)], (t) => 2 + Math.sin(t * Math.PI) * w, ['#2f6b44', '#4c9150', '#8fd060'], 24);
});
KT.cells('spoonegg', 2, 18, 16, (c, i) => {
  // the handle comes from the left, where the paw is
  c.rect(0, 10, 8, 2, 'D'); c.hline(0, 10, 8, 'f'); rows(c, 6, 9, ['WWWWWWWWWW', '.fffffffD.', '.ffffffDD.', '..DDDDDD..']); if (i) { rows(c, 9, 2, ['..wwz.', '.WWwwz', 'WWwwwz', 'wwwwzz', '.wzzz.']); c.px(15, 8, 'k'); } else rows(c, 8, 1, ['..ww..', '.wWww.', 'wWWwwz', 'wWwwwz', 'wwwwzz', 'wwwwzz', '.wzzz.', '..zz..']);
});
KT.cells('coins', 5, 26, 20, (c, i) => {
  // the hole on the left with the sand thrown up behind it, the coins on the right
  form(c, [0, 10, 23, 17], (x, y) => y < 18 && inOval(8.5, 17, 9.2, 5.4)(x, y), (x, y) => (y < 14 ? '#e8cc90' : '#cfae72')); form(c, [2, 14, 15, 17], (x, y) => y < 18 && inOval(8.5, 16.4, 6.4, 2.4)(x, y), '#4a3228');
  const COINS = [[17, 15], [20, 15], [14, 15], [18, 12], [21, 12], [15, 12], [19, 9], [16, 9], [17, 6], [18, 3]].slice(0, [0, 2, 5, 8, 10][i]); for (const [x, y] of COINS) { c.rect(x - 1, y, 5, 3, 'k'); c.rect(x - 1, y, 4, 2, 'O'); c.hline(x - 1, y, 3, 'Y'); c.px(x + 2, y + 1, 'o'); c.px(x + 2, y, 'O'); }
});
KT.cells('cot', 1, 60, 26, (c) => {
  // crossed legs, a cloth between two poles, a pillow at the left and a blanket turned back
  for (const x of [8, 40]) { for (const [a, b] of [[x, x + 10], [x + 10, x]]) for (const d of [0, 1, 2]) c.line(a + d, 13, b + d, 23, d === 0 ? 'n' : d === 1 ? 'm' : 'j'); c.rect(x - 1, 22, 4, 2, 'j'); c.rect(x + 10, 22, 4, 2, 'j'); }
  c.rect(0, 11, 58, 4, 'l'); c.hline(0, 11, 58, 'n'); c.hline(0, 14, 58, 'j'); form(c, [2, 6, 55, 13], inBox(2, 7, 54, 6, 2), (x, y) => (y < 9 ? '#8fb0d8' : y > 11 ? '#3f5a90' : 'B')); form(c, [1, 2, 15, 9], inBox(1, 2, 14, 8, 3), (x, y) => (y < 5 ? 'W' : x > 12 || y > 7 ? 'z' : 'w')); form(c, [34, 6, 56, 15], inBox(34, 6, 22, 9, 2), (x, y) => (x < 38 ? (y > 12 ? 'z' : 'w') : (x + Math.floor(y / 3)) % 6 < 3 ? (y > 12 ? 'R' : 'x') : (y > 12 ? 'z' : 'w')));
});
})();
