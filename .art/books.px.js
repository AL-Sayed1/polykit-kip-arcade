// Overdue: a tower of library books that goes from the reading room through the roof and up to the Moon.
GLYPHS.V = (g, W, H, T) => { g.poly([0, 0, T + 1, 0, W / 2, H - T * 1.5, W - T - 1, 0, W, 0, W / 2 + T * 0.62, H, W / 2 - T * 0.62, H]); g.cut(W / 2, H - Math.round(T * 1.4), W / 2, H); };
const LIBRARY = {
  k: '#07060f', K: '#0d0b1c', 0: '#0c1026', 1: '#131a3b', 2: '#1d2856', 3: '#2c3d78', 4: '#46609f', 5: '#6f8cc4', 6: '#a9c2e6', 7: '#e4efff', W: '#ffffff',
  a: '#150f1f', b: '#21162b', c: '#33203a', d: '#4c2f48', e: '#6d4654', f: '#97655c', g: '#c58f6a',
  o: '#d9822f', O: '#ffb347', y: '#ffd97a', Y: '#fff2c4', r: '#c93a3f', R: '#7f1f35', q: '#ff7a5e', w: '#f3e4c3', x: '#cbb08a', X: '#8f7560',
  t: '#1f5f66', T: '#3aa39a', p: '#5a3f8f', P: '#9474cf', G: '#3f7a4b', l: '#7fc06a', n: '#254a7a', N: '#4a86c8',
};
pal(LIBRARY);
const DIM = [['c', 'd'], ['1', '2'], ['b', 'c'], ['R', 'r'], ['t', 'T'], ['p', 'P'], ['n', 'N'], ['X', 'x']];
/** A bookcase: rows of upright books in the dark. bright is how many of 10 catch the light. */
function bookcase(c, rng, x, y, w, h, bright = 2, row = 22) {
  c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, 'a');
  for (let q = y + row; q <= y + h; q += row) {
    for (let i = x + 3; i < x + w - 5;) {
      const bw = 2 + Math.floor(rng() * 4); const bh = Math.round(row * (0.52 + rng() * 0.3)); const lit = rng() * 10 < bright; const [a, b] = lit ? DIM[3 + Math.floor(rng() * 5)] : DIM[Math.floor(rng() * 3)];
      if (rng() < 0.9) { c.rect(i, q - 3 - bh, bw, bh, a); c.vline(i, q - 3 - bh, bh, lit ? b : a === 'c' ? 'd' : a === '1' ? '2' : 'c'); if (bw > 3 && rng() < 0.6) c.hline(i, q - 3 - bh + 3, bw, lit ? 'O' : 'd'); }
      i += bw + (rng() < 0.1 ? 4 : 1);
    }
    c.rect(x, q - 3, w, 3, 'c'); c.hline(x, q - 3, w, 'd'); c.hline(x, q, w, 'k');
  }
  c.rect(x, y, 3, h, 'c'); c.vline(x, y, h, 'd'); c.rect(x + w - 3, y, 3, h, 'b');
}
const glow = (c, x, y, r, only = 'abcd012K') => halo(c, x, y, r, ['d', 'e', 'f'], 0.5, (i, j) => c.is(i, j, only));

// ---------------------------------------------------------------- the books: 12 spines, 120 x 14 each, titles in the middle
const SPINES = [
  ['CALCULUS II', '#c93a3f', '#ff7a5e', '#7f1f35', '#ffd97a'], ['BIOLOGY', '#3f8a55', '#86cf78', '#235237', '#fff2c4'], ['WORLD ATLAS', '#2f6fb8', '#6fb1f0', '#1c3f78', '#fff2c4'], ['POETRY', '#8a4fb0', '#c08ae0', '#54296f', '#ffd97a'],
  ['CHEMISTRY', '#e08a2f', '#ffc06a', '#94501a', '#3d1a10'], ['NAPS 101', '#3aa39a', '#8fe0d0', '#1d5f63', '#fff2c4'], ['HISTORY', '#a2683f', '#d99a68', '#643a24', '#ffd97a'], ['PHYSICS', '#39407f', '#6d78c8', '#20244f', '#a9c2e6'],
  ['STATISTICS', '#d95a86', '#ff9db5', '#8c2c56', '#fff2c4'], ['PHILOSOPHY', '#f0dfb8', '#fff6e0', '#b99a72', '#7f1f35'], ['ECONOMICS', '#5f7f3a', '#a5c866', '#384f22', '#ffd97a'], ['HOW TO FOCUS', '#2a2a3a', '#5a5a78', '#14141f', '#ff7a5e'],
];
scene('books_spines', { w: 120, h: 14 * SPINES.length }, (c) => SPINES.forEach(([title, body, lit, dark, ink], i) => {
  const y = i * 14;
  c.rect(0, y, 120, 14, 'k'); c.rect(1, y, 118, 13, body); c.hline(2, y, 116, lit); c.hline(1, y + 1, 118, i === 9 ? body : lit); c.rect(1, y + 10, 118, 2, dark); c.hline(1, y + 12, 118, 'k');
  c.vline(1, y, 12, lit); c.vline(118, y, 12, dark); c.px(0, y, '_'); c.px(119, y, '_'); c.px(1, y, 'k'); c.px(118, y, 'k');
  // bands, different on each
  const bands = [[8, 2], [13, 1], [105, 1], [109, 2]]; if (i % 3 === 1) bands.push([18, 5], [97, 5]); if (i % 3 === 2) bands.push([20, 1], [22, 1], [96, 1], [98, 1]);
  for (const [x, w] of bands) { c.rect(x, y + 1, w, 11, ink); c.rect(x, y + 10, w, 2, dark); }
  if (i % 4 === 0) for (const x of [24, 94]) { c.px(x, y + 5, ink); c.px(x - 1, y + 6, ink); c.px(x + 1, y + 6, ink); c.px(x, y + 7, ink); c.px(x, y + 6, lit); }
  c.text(60, y + 4, title, ink, { align: 'c' });
}));
/** A book lying flat with its spine to us, for the painted scenes. */
const lying = (c, x, y, w, i, dark = false) => {
  const [, body, lit, deep, ink] = SPINES[i % SPINES.length];
  const [B, L, D, I] = dark ? ['b', 'c', 'a', 'd'] : [body, lit, deep, ink];
  c.rect(x, y, w, 14, 'k'); c.rect(x + 1, y, w - 2, 13, B); c.rect(x + 1, y, w - 2, 2, L); c.rect(x + 1, y + 10, w - 2, 2, D); c.hline(x, y + 12, w, 'k'); c.vline(x + 1, y, 12, L);
  for (const q of [7, 12, w - 14, w - 9]) if (q > 3 && q < w - 3) c.rect(x + q, y + 2, 2, 8, I);
  if (!dark && w > 70) c.text(x + (w >> 1), y + 4, SPINES[i % SPINES.length][0], ink, { align: 'c' });
};

// ---------------------------------------------------------------- the way up: 640 x 1560, the floor of the reading room at y = 0
const SKY_H = 1560;
scene('books_world', { w: 640, h: SKY_H }, layer('all', { x: 80, y: SKY_H - 34 }, (c) => {
  const rng = c.rng(21);
  const top = -(SKY_H - 34);
  // night, from the glow over the town up to the black
  c.grad(-80, top, 640, 1300, 'kkkkK00011122223', 'v', 0.95);
  for (let i = 0; i < 900; i += 1) { const y = Math.round(top + rng() ** 1.5 * 1230); c.px(Math.round(-80 + rng() * 640), y, ['2', '3', '4', '6', '7'][Math.floor(rng() ** 1.6 * 5)]); }
  for (let i = 0; i < 26; i += 1) { const [x, y, r] = [Math.round(-70 + rng() * 620), Math.round(top + 20 + rng() * 820), rng() < 0.3 ? 3 : 2]; c.hline(x - r, y, r * 2 + 1, '5'); c.vline(x, y - r, r * 2 + 1, '5'); c.px(x, y, 'W'); }
  // the Moon, with the returns desk on it
  const M = [240, top + 300]; for (let r = 0; r < 3; r += 1) halo(c, M[0], M[1], 250 - r * 30, ['0', '1'], 0.4, (i, j) => c.is(i, j, 'kK0')); c.circ(M[0], M[1], 168, 'k'); c.circ(M[0], M[1], 167, '6'); c.circ(M[0] - 8, M[1] - 10, 156, '7'); c.circ(M[0] + 16, M[1] + 22, 142, '6');
  for (let j = -166; j <= 166; j += 1) for (let i = -166; i <= 166; i += 1) { const d = Math.hypot(i, j); if (d < 166 && (i * 0.5 + j * 0.85) / 166 > 0.42 + (BAYER[j & 3][i & 3] / 16 - 0.5) * 0.16) c.px(M[0] + i, M[1] + j, (i * 0.5 + j * 0.85) / 166 > 0.72 + (BAYER[j & 3][i & 3] / 16 - 0.5) * 0.16 ? '4' : '5'); }
  for (const [x, y, r] of [[-90, -40, 22], [70, -70, 16], [-30, 60, 28], [96, 40, 20], [20, -110, 12], [-120, 40, 12], [50, 110, 18], [-70, 118, 14], [-60, -110, 10], [130, -20, 9]]) { c.circ(M[0] + x, M[1] + y, r, '5'); c.circ(M[0] + x + 2, M[1] + y + 2, r - 2, '4'); for (let a = 0.1; a < 1.5; a += 0.02) c.px(Math.round(M[0] + x + Math.cos(a) * r), Math.round(M[1] + y + Math.sin(a) * r), '7'); }
  c.rect(196, M[1] - 214, 88, 52, 'k'); c.rect(198, M[1] - 212, 84, 48, 'e'); c.rect(198, M[1] - 212, 84, 4, 'g'); c.rect(204, M[1] - 194, 72, 20, 'k'); c.rect(205, M[1] - 193, 70, 18, 'Y'); c.rect(205, M[1] - 184, 70, 9, 'y'); c.rect(190, M[1] - 172, 100, 8, 'k'); c.rect(191, M[1] - 171, 98, 6, 'f'); c.hline(191, M[1] - 171, 98, 'g'); c.text(240, M[1] - 205, 'RETURNS', 'Y', { align: 'c' }); c.poly([192, M[1] - 214, 240, M[1] - 236, 288, M[1] - 214], 'k'); c.poly([196, M[1] - 215, 240, M[1] - 234, 284, M[1] - 215], 'r'); c.line(196, M[1] - 216, 240, M[1] - 235, 'q');
  // northern lights
  for (const [y0, a, b, cols] of [[-1010, 0.021, 26, ['t', 'T']], [-960, 0.016, 34, ['p', 'P']], [-905, 0.026, 20, ['t', 'T']]]) for (let x = -80; x < 560; x += 1) { const y = y0 + Math.sin(x * a) * b + Math.sin(x * a * 2.7 + 1) * b * 0.35; const l = 46 + Math.sin(x * 0.09) * 12 + Math.sin(x * 0.31) * 7; for (let j = 0; j < l; j += 1) { const q = 1 - j / l; if ((BAYER[Math.round(y - j) & 3][x & 3] + 0.5) / 16 < q * 0.85) c.px(x, Math.round(y - j), q > 0.96 ? 'l' : q > 0.5 ? cols[1] : cols[0]); } }
  // clouds, three deep
  const r2 = c.rng(6);
  for (const [y, wave, size, rim, bodyKey] of [[-770, 24, [14, 30], '4', '2'], [-700, 20, [16, 32], '5', '3'], [-640, 16, [14, 28], '4', '2']]) { const ps = puffs(r2, -100, 580, y, size, wave); bank(c, ps, y + 26, rim, bodyKey, { side: -1 }); for (const [x, , r] of ps) for (let j = 0; j < 40; j += 1) for (let i = -r; i <= r; i += 1) if ((BAYER[(y + 26 + j) & 3][(x + i) & 3] + 0.5) / 16 > j / 26 && j < 26) c.px(x + i, y + 26 + j, bodyKey); }
  // the town at night, far below the clouds
  c.grad(-80, -470, 640, 190, '2233445', 'v', 0.95);
  for (const [seed, base, tall, key, win] of [[3, -330, 60, '2', 0.05], [8, -312, 40, '1', 0.09], [5, -296, 26, '0', 0.12]]) { const q = c.rng(seed); for (let x = -84; x < 560;) { const w = 14 + Math.floor(q() * 26); const h = 14 + Math.round(q() * tall); c.rect(x, base - h, w, h + 90, key); if (q() < 0.3) c.poly([x, base - h, x + w / 2, base - h - 9, x + w, base - h], key); if (q() < 0.2) c.vline(x + (w >> 1), base - h - 16, 16, key); for (let j = base - h + 4; j < base + 40; j += 5) for (let i = x + 3; i < x + w - 3; i += 4) if (q() < win) c.rect(i, j, 2, 2, q() < 0.7 ? 'O' : 'y'); x += w; } }
  // the roof with a hole where the tower goes through
  c.poly([-80, -250, 40, -300, 126, -306, 126, -236, -80, -236], 'k'); c.poly([354, -306, 440, -300, 560, -250, 560, -236, 354, -236], 'k');
  for (let k = 0; k < 9; k += 1) { const y = -246 - k * 6; c.line(-80, y + 4, 40, y - 14 + k * 1.4, 'c'); c.line(40, -298 + k * 6, 122, -303 + k * 6, k ? 'c' : 'e'); c.line(358, -303 + k * 6, 440, -298 + k * 6, k ? 'c' : 'e'); c.line(440, y - 14 + k * 1.4, 560, y + 4, 'c'); }
  for (const [x, y, s] of [[126, -306, 1], [132, -290, 1], [122, -270, 1], [134, -252, 1], [354, -306, -1], [346, -288, -1], [358, -268, -1], [346, -250, -1]]) { c.poly([x, y, x + s * 14, y + 7, x, y + 14], 'k'); c.line(x, y + 1, x + s * 11, y + 7, 'e'); }
  // the reading room
  c.rect(-80, -236, 640, 236, 'a'); c.rect(-80, -238, 640, 6, 'k'); c.rect(-80, -236, 640, 3, 'd');
  for (const [x, w] of [[-80, 62], [-10, 62], [60, 62], [358, 62], [428, 62], [498, 62]]) { bookcase(c, rng, x, -112, w, 112, 2.4); bookcase(c, rng, x, -226, w, 88, 1.4); }
  // moonlight through the hole, onto the middle of the wall
  c.rect(124, -236, 232, 236, '0'); for (let j = 0; j < 236; j += 1) { const w = 62 + j * 0.2; for (let i = -Math.round(w); i <= w; i += 1) if ((BAYER[j & 3][(i + 400) & 3] + 0.5) / 16 < 0.7 - j / 420) c.px(240 + i, -236 + j, Math.abs(i) < w * 0.55 && j < 150 ? '2' : '1'); }
  for (const x of [124, 344]) { c.rect(x, -236, 12, 236, 'k'); c.rect(x + 1, -236, 10, 236, 'c'); c.rect(x + 2, -236, 3, 236, 'e'); c.rect(x + 8, -236, 2, 236, 'b'); for (const y of [-232, -138, -14]) { c.rect(x - 3, y, 18, 10, 'k'); c.rect(x - 2, y + 1, 16, 8, 'd'); c.hline(x - 2, y + 1, 16, 'g'); } }
  // the gallery and its rail
  for (const [x0, w] of [[-80, 206], [354, 206]]) { c.rect(x0, -136, w, 8, 'k'); c.rect(x0, -135, w, 6, 'd'); c.hline(x0, -135, w, 'f'); c.rect(x0, -158, w, 4, 'k'); c.rect(x0, -157, w, 2, 'e'); c.hline(x0, -157, w, 'g'); for (let x = x0 + 4; x < x0 + w - 2; x += 9) { c.rect(x, -154, 3, 18, 'k'); c.vline(x + 1, -154, 18, 'e'); } }
  // lamps
  for (const x of [20, 90, 390, 460]) { c.vline(x, -236, 38, 'k'); c.poly([x - 11, -190, x - 5, -200, x + 6, -200, x + 12, -190], 'k'); c.poly([x - 9, -191, x - 4, -198, x + 5, -198, x + 10, -191], 'G'); c.hline(x - 4, -198, 9, 'l'); c.rect(x - 7, -190, 15, 3, 'Y'); glow(c, x, -182, 40); }
  // a ladder on a rail, and the way to the returns desk
  c.line(74, -2, 92, -126, 'k', 5); c.line(74, -2, 92, -126, 'f', 2); c.line(92, -2, 110, -126, 'k', 5); c.line(92, -2, 110, -126, 'f', 2); for (let i = 1; i < 9; i += 1) c.line(74 + i * 2, -2 - i * 14, 92 + i * 2, -2 - i * 14, 'e', 2);
  c.rect(372, -86, 74, 26, 'k'); c.rect(373, -85, 72, 24, 'G'); c.rect(375, -83, 68, 20, 'K'); c.text(400, -79, 'RETURNS', 'Y', { align: 'c' }); c.text(400, -71, 'UPSTAIRS', 'l', { align: 'c' }); c.vline(432, -80, 14, 'O'); c.vline(433, -80, 14, 'O'); c.line(428, -76, 432, -80, 'O'); c.line(437, -76, 433, -80, 'O'); glow(c, 409, -73, 40, 'abc');
  // the floor
  c.rect(-80, 0, 640, 34, 'c'); c.hline(-80, 0, 640, 'g'); c.hline(-80, 1, 640, 'e'); for (let i = 0; i < 70; i += 1) c.hline(Math.round(-80 + rng() * 620), Math.round(4 + rng() * 28), Math.round(8 + rng() * 30), rng() < 0.4 ? 'd' : 'b'); c.ellipse(240, 9, 120, 7, 'b'); c.ellipse(240, 7, 110, 5, 'R'); c.ellipse(240, 6, 104, 4, 'r');
  c.rect(170, -4, 140, 10, 'k'); c.rect(171, -3, 138, 7, 'e'); c.hline(171, -3, 138, 'g'); c.hline(171, 3, 138, 'c');
}));

// ---------------------------------------------------------------- the title screen
scene('title_books_sky', { ...SCENE }, layer('all', VIEW, (c) => {
  // a night too blue for its own good, seen through a library with no roof left
  c.grad(-80, -90, 640, 330, '0011223344', 'v', 0.95);
  const rng = c.rng(14);
  for (let i = 0; i < 300; i += 1) c.px(Math.round(-80 + rng() * 640), Math.round(-88 + rng() ** 1.3 * 250), ['3', '4', '5', '6', '7'][Math.floor(rng() ** 1.4 * 5)]);
  for (const [x, y, r] of [[30, 20, 2], [150, 122, 2], [214, -30, 3], [286, 60, 2], [-30, 60, 3], [470, 30, 2]]) { c.hline(x - r, y, r * 2 + 1, '6'); c.vline(x, y - r, r * 2 + 1, '6'); c.px(x, y, 'W'); }
  // the Moon and the small lit desk on it
  const M = [330, 40]; halo(c, ...M, 120, ['2', '3', '4', '5'], 0.8, (i, j) => c.is(i, j, '01234')); c.circ(...M, 47, '6'); c.circ(M[0] - 2, M[1] - 3, 43, '7'); c.circ(M[0] + 6, M[1] + 8, 38, '6'); for (const [x, y, r] of [[-20, -8, 7], [14, 18, 9], [-12, 22, 5], [22, -14, 5], [-30, 12, 4]]) { c.circ(M[0] + x, M[1] + y, r, '5'); c.circ(M[0] + x + 1, M[1] + y + 1, r - 1, '4'); }
  // clouds
  const r2 = c.rng(4); bank(c, puffs(r2, -90, 580, 132, [8, 19], 10), 170, '5', '3'); bank(c, puffs(r2, -90, 580, 156, [9, 18], 8), 200, '4', '2');
  // what is left of the walls: tall windows and shelves running away from us
  for (const [x, w, y] of [[-80, 70, 30], [-8, 44, 64], [38, 30, 92], [70, 22, 112], [94, 16, 126]]) { bookcase(c, rng, x, y, w, 210 - y, 2.2, 18); c.poly([x, y, x + w * 0.3, y - 9, x + w * 0.55, y - 2, x + w * 0.8, y - 12, x + w, y], 'k'); c.hline(x, y, w, 'e'); }
  for (const [x, w, y] of [[470, 90, 20], [424, 44, 60], [392, 30, 88], [368, 22, 108], [350, 16, 124]]) { bookcase(c, rng, x, y, w, 210 - y, 2.2, 18); c.poly([x, y, x + w * 0.3, y - 10, x + w * 0.5, y - 3, x + w * 0.85, y - 9, x + w, y], 'k'); c.hline(x, y, w, 'e'); }
  // the floor, a long carpet, moonlight on it
  c.rect(-80, 206, 640, 64, 'b'); for (let j = 0; j < 64; j += 1) for (let x = -80; x < 560; x += 1) { const u = (x - 230) / (30 + j * 3.2); if (Math.abs(u) < 1 && c.is(x, 206 + j, 'b')) c.px(x, 206 + j, Math.abs(u) > 0.86 ? 'O' : (BAYER[j & 3][x & 3] + 0.5) / 16 < 0.4 - j / 260 ? 'r' : 'R'); else if ((Math.floor((x - 230) / (6 + j * 0.8)) + Math.floor(Math.log(j + 4) * 5)) & 1) c.px(x, 206 + j, 'c'); }
  c.hline(-80, 206, 640, 'e'); halo(c, 236, 214, 90, ['c', 'd', 'e'], 0.6, (i, j) => c.is(i, j, 'bc') && j > 206);
}));
scene('title_books_tower', { w: 330, h: 360 }, layer('all', { x: 0, y: 90 }, (c) => {
  const rng = c.rng(40);
  c.ellipse(232, 246, 92, 9, 'k');
  // the tower: each book a little off, further off the higher it goes
  let y = 236; let i = 3;
  while (y > -96) { const up = (236 - y) / 330; const w = Math.round(112 - up * 26 + (rng() - 0.5) * 14); const x = Math.round(232 - w / 2 + Math.sin(y / 34) * (3 + up * 9) + (rng() - 0.5) * 10); lying(c, x, y - 14, w, i); if (rng() < 0.24) { const q = x + 14 + Math.floor(rng() * (w - 34)); const col = ['r', 'O', 'T'][Math.floor(rng() * 3)]; c.rect(q, y - 3, 4, 12, col); c.px(q, y + 8, '_'); c.poly([q, y + 9, q + 4, y + 9, q + 2, y + 6], 'k'); } y -= 14; i += 1 + Math.floor(rng() * 4); }
  // shade down its right side, moonlight down its left
  for (let j = -96; j < 238; j += 1) for (let x = 262; x < 320; x += 1) if (!c.is(x, j, '.k') && (BAYER[j & 3][x & 3] + 0.5) / 16 < (x - 262) / 46) c.px(x, j, 'b');
  // a ladder against it, a lamp on a string, papers coming down
  c.line(120, 244, 178, 40, 'k', 5); c.line(120, 244, 178, 40, 'f', 2); c.line(138, 246, 196, 42, 'k', 5); c.line(138, 246, 196, 42, 'f', 2); for (let k = 0; k < 15; k += 1) c.line(123 + k * 3.95, 234 - k * 13.6, 141 + k * 3.95, 236 - k * 13.6, 'g', 2);
  for (const [px, py, s] of [[86, 40, 1], [60, 110, -1], [106, 150, 1], [300, 70, -1], [312, 150, 1], [40, 10, -1]]) { c.poly([px, py, px + 9, py + s * 3, px + 11, py + 9 + s * 3, px + 2, py + 8], 'k'); c.poly([px + 1, py + 1, px + 8, py + 1 + s * 2.4, px + 10, py + 7 + s * 3, px + 2, py + 7], 'w'); c.hline(px + 3, py + 4, 4, 'X'); }
  // the sign
  c.rect(86, 172, 5, 60, 'k'); c.vline(88, 172, 60, 'e'); c.rect(58, 140, 60, 34, 'k'); c.rect(59, 141, 58, 32, 'G'); c.rect(61, 143, 54, 28, 'K'); c.text(88, 148, 'RETURNS', 'Y', { align: 'c' }); c.text(88, 157, 'UPSTAIRS', 'l', { align: 'c' }); for (let k = 0; k < 4; k += 1) c.hline(87 - k, 164 + k, k * 2 + 2, 'O');
}));
scene('title_books_near', { w: 360, h: 360 }, layer('all', { x: 80, y: 90 }, (c) => {
  // the issue desk, in the dark, with a pile of books Kip stands on
  c.poly([-80, 218, 208, 230, 236, 240, 236, 270, -80, 270], 'k'); c.line(-80, 218, 208, 230, 'f'); c.line(-80, 219, 208, 231, 'd'); c.line(208, 230, 236, 240, 'd'); for (let i = 0; i < 6; i += 1) c.line(-80, 230 + i * 8, 236, 246 + i * 8, 'K');
  for (const [x, y, w, i] of [[70, 213, 118, 0], [80, 199, 100, 7]]) { lying(c, x, y, w, i); for (let j = 0; j < 14; j += 1) for (let q = x + Math.round(w * 0.55); q < x + w; q += 1) if ((BAYER[(y + j) & 3][q & 3] + 0.5) / 16 < (q - x - w * 0.5) / (w * 0.7) && !c.is(q, y + j, 'k')) c.px(q, y + j, 'b'); }
  // a desk lamp and a stamp with its red pad
  c.rect(4, 214, 34, 6, 'k'); c.hline(6, 214, 30, 'e'); c.line(20, 214, 16, 168, 'k', 5); c.line(19, 214, 15, 168, 'd'); c.poly([-14, 168, -6, 146, 40, 146, 48, 168], 'k'); c.poly([-11, 166, -4, 148, 38, 148, 45, 166], 'G'); c.line(-4, 148, 38, 148, 'l'); c.poly([-11, 166, 45, 166, 43, 162, -9, 162], 'l'); c.rect(-6, 168, 48, 3, 'Y');
  halo(c, 18, 190, 46, ['d', 'f', 'g'], 0.4, (i, j) => j > 171 && Math.abs(i - 18) < 16 + (j - 171) * 0.7 && !c.is(i, j, 'k'));
  c.rect(200, 226, 26, 7, 'k'); c.rect(201, 227, 24, 4, 'r'); c.hline(201, 227, 24, 'q'); c.rect(206, 215, 14, 12, 'k'); c.rect(207, 216, 12, 5, 'e'); c.rect(210, 204, 6, 12, 'k'); c.rect(211, 204, 4, 11, 'f'); c.circ(213, 203, 4, 'k'); c.circ(213, 203, 3, 'g');
}));

// OVERDUE, as the stamp says it
pal({ k: '#07060f', 1: '#3d0f22', 2: '#7f1f35', 3: '#c93a3f', 4: '#ff7a5e', 5: '#f0c98f', 6: '#ffe3ae', 7: '#fff4d8', W: '#ffffff', b: '#46609f', B: '#a9c2e6', w: '#f3e4c3', x: '#cbb08a' });
scene('logo_books', { w: 262, h: 92 }, (c) => {
  const px = wordPixels(c, 'OVERDUE', { W: 31, H: 44, T: 10, gap: 4 });
  const [x, y] = [8, 24];
  paintWord(c, px, x, y, { bands: '777665554', lit: 'W', low: '3', block: ['1', '2'], deep: 6 });
  // ink that did not take
  const rng = c.rng(3); for (let i = 0; i < 90; i += 1) { const [a, b] = px.on[Math.floor(rng() * px.on.length)]; if (px.has(a, b - 1) && b > 5) { c.px(x + a, y + b, '5'); if (rng() < 0.4) c.px(x + a + 1, y + b, px.has(a + 1, b) ? '5' : 'k'); } }
  kicker(c, 'THESE ARE', 124, 5, { face: 'B', lit: 'W', bar: 'b', reach: 100 });
  // a page corner turned down on the last E
  c.poly([x + 236, y - 1, x + 243, y - 1, x + 243, y + 7], 'k'); c.poly([x + 233, y, x + 241, y + 9, x + 233, y + 9], 'x'); c.line(x + 233, y, x + 241, y + 9, 'k');
});
scene('pv_title_books', { w: 480, h: 270 }, stamp('title_books_sky', -80, -90), stamp('title_books_tower', 150, -90), stamp('title_books_near', -80, -90), stamp('logo_books', 14, 10));
scene('pv_books_world', { w: 640, h: SKY_H }, stamp('books_world', 0, 0));
