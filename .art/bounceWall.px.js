// The wall of junk the sparks fall through. Everything in it is kept in deep shade: it is there to be recognised at a
// second look, and never competes with a peg. The board is the 300 x 240 from (10, 30); only its posts are in the light.
pal({
  ...NIGHT,
  A: '#0a131f', B: '#0e1a29', C: '#142435', D: '#1d3246', E: '#2a475f', // steel in shade
  F: '#120d15', G: '#1b131b', H: '#281b22', I: '#3a262b', J: '#533637', // rust and wood in shade
  L: '#0a1c21', M: '#0f2a30', N: '#173d42', P: '#130f20', Q: '#1c152d', S: '#2a2042', // enamel, plastic
  Z: '#181c28', 8: '#212736', 9: '#313950', // old white goods
});
const WALL_W = 320;
/** A thing's box: outline, face, a lit left and top edge, a dark right side. */
const beam = (c, x, y, w, h, [dark, face, edge], r = 2) => { rr(c, x, y, w, h, r + 1, 'k'); rr(c, x + 1, y + 1, w - 2, h - 2, r, dark); rr(c, x + 1, y + 1, w - 4, h - 3, r, face); c.hline(x + 1 + r, y + 1, w - 4 - r, edge); c.vline(x + 1, y + 1 + r, h - 4 - r, edge); };
const STEEL = ['A', 'B', 'D']; const RUST = ['F', 'G', 'I']; const WOOD = ['G', 'H', 'J']; const TEAL = ['L', 'M', 'N']; const PLUM = ['P', 'Q', 'S']; const WHITE = ['Z', '8', '9'];
const JUNK = {
  fridge(c, x, y, w, h, set = WHITE) { beam(c, x, y, w, h, set, 4); const cut = Math.round(h * 0.34); c.hline(x + 1, y + cut, w - 2, 'k'); c.hline(x + 2, y + cut + 1, w - 5, set[2]); for (const [q, l] of [[cut - 14, 10], [cut + 5, 16]]) { c.rect(x + 5, y + q, 3, l, 'k'); c.vline(x + 6, y + q, l - 1, 'E'); } c.rect(x + w - 14, y + cut - 8, 8, 3, set[0]); for (const [i, j, k] of [[w - 16, cut + 12, 'I'], [w - 11, cut + 17, 'N'], [w - 18, cut + 22, 'S']]) c.rect(x + i, y + j, 4, 4, k); c.line(x + 12, y + h - 4, x + 20, y + h - 16, set[0]); },
  washer(c, x, y, w, h) { beam(c, x, y, w, h, WHITE, 3); c.hline(x + 2, y + 11, w - 4, 'Z'); c.rect(x + 5, y + 4, 12, 5, 'Z'); for (const i of [w - 10, w - 18]) { c.circ(x + i, y + 6, 2, 'k'); c.px(x + i, y + 5, '9'); } const [cx, cy, r] = [x + (w >> 1), y + 12 + ((h - 12) >> 1), Math.round(Math.min(w, h - 12) * 0.38)]; c.circ(cx, cy, r, 'k'); c.circ(cx, cy, r - 1, 'D'); c.circ(cx, cy, r - 3, 'k'); c.circ(cx, cy, r - 4, 'B'); for (let a = 2.6; a < 4.4; a += 0.06) c.px(Math.round(cx + Math.cos(a) * (r - 6)), Math.round(cy + Math.sin(a) * (r - 6)), 'E'); c.circ(cx + 3, cy + 5, 3, 'Q'); c.circ(cx - 3, cy + 6, 3, 'M'); },
  oven(c, x, y, w, h) { beam(c, x, y, w, h, STEEL, 1); for (let i = 0; i < 4; i += 1) { c.circ(x + 8 + i * Math.round((w - 14) / 3.2), y + 7, 3, 'k'); c.circ(x + 8 + i * Math.round((w - 14) / 3.2), y + 7, 2, 'D'); c.px(x + 8 + i * Math.round((w - 14) / 3.2), y + 6, 'E'); } c.hline(x + 1, y + 12, w - 2, 'k'); c.rect(x + 5, y + 16, w - 10, 2, 'E'); c.rect(x + 6, y + 22, w - 12, h - 30, 'k'); c.rect(x + 7, y + 23, w - 14, h - 32, 'F'); for (let q = y + 27; q < y + h - 12; q += 5) c.hline(x + 8, q, w - 16, 'B'); c.line(x + 10, y + h - 12, x + 20, y + 24, 'B'); },
  tyres(c, x, y, w, n, th = 13) { for (let i = 0; i < n; i += 1) { const q = y + i * (th + 1); const dx = i % 2 ? 2 : 0; rr(c, x + dx, q, w, th + 1, 5, 'k'); rr(c, x + dx + 1, q + 1, w - 2, th - 1, 4, 'B'); c.hline(x + dx + 5, q + 1, w - 12, 'D'); for (let k = x + dx + 5; k < x + dx + w - 4; k += 4) { c.vline(k, q + 3, 3, 'k'); c.vline(k + 2, q + th - 5, 3, 'k'); } c.hline(x + dx + 4, q + 7, w - 8, 'A'); } },
  crate(c, x, y, w, h, set = WOOD) { c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, set[0]); const n = Math.max(2, Math.round((h - 2) / 9)); for (let i = 0; i < n; i += 1) { const q = y + 1 + Math.round((i * (h - 2)) / n); const l = Math.round((h - 2) / n) - 1; c.rect(x + 1, q, w - 2, l, set[1]); c.hline(x + 1, q, w - 2, set[2]); c.hline(x + 8 + ((i * 11) % (w - 20)), q + 3, 9, set[0]); } for (const q of [x + 1, x + w - 6]) { c.rect(q, y + 1, 5, h - 2, set[1]); c.vline(q, y + 1, h - 2, set[2]); c.vline(q + 5, y + 1, h - 2, 'k'); c.px(q + 2, y + 4, 'E'); c.px(q + 2, y + h - 5, 'E'); } },
  tv(c, x, y, w, h) { beam(c, x, y, w, h, WOOD, 3); rr(c, x + 5, y + 5, w - 21, h - 11, 5, 'k'); rr(c, x + 6, y + 6, w - 23, h - 13, 4, 'A'); c.line(x + 11, y + h - 12, x + 24, y + 9, 'B'); c.line(x + 14, y + h - 12, x + 27, y + 9, 'B'); for (const j of [9, 18]) { c.circ(x + w - 9, y + j, 3, 'k'); c.circ(x + w - 9, y + j, 2, 'J'); } for (let j = 25; j < h - 6; j += 3) c.hline(x + w - 13, y + j, 9, 'F'); c.line(x + 20, y + 1, x + 12, y - 11, 'k', 3); c.line(x + 20, y, x + 12, y - 11, 'D'); c.line(x + 24, y, x + 35, y - 9, 'k', 3); c.line(x + 24, y, x + 35, y - 9, 'D'); },
  radiator(c, x, y, w, h, set = WHITE) { for (let i = 0; i * 7 < w - 4; i += 1) { rr(c, x + i * 7, y, 8, h, 3, 'k'); rr(c, x + i * 7 + 1, y + 1, 6, h - 2, 2, set[1]); c.vline(x + i * 7 + 2, y + 3, h - 6, set[2]); c.vline(x + i * 7 + 5, y + 3, h - 6, set[0]); } },
  piano(c, x, y, w, h) { beam(c, x, y, w, h, WOOD, 1); c.rect(x + 4, y + 5, w - 9, Math.round(h * 0.3), 'G'); c.box(x + 4, y + 5, w - 9, Math.round(h * 0.3), 'F'); const k = y + Math.round(h * 0.46); c.rect(x - 2, k - 1, w + 4, 13, 'k'); c.rect(x - 1, k, w + 2, 3, 'H'); c.hline(x - 1, k, w + 2, 'J'); c.rect(x + 1, k + 3, w - 2, 7, '9'); for (let i = 0; i < (w - 4) / 4; i += 1) { c.vline(x + 4 + i * 4, k + 3, 7, 'Z'); if (![2, 6].includes(i % 7)) c.rect(x + 3 + i * 4, k + 3, 2, 4, 'k'); } c.rect(x + (w >> 1) - 5, y + h - 8, 10, 3, 'k'); c.hline(x + (w >> 1) - 4, y + h - 7, 3, 'J'); c.hline(x + (w >> 1) + 1, y + h - 7, 3, 'J'); },
  cases(c, x, y, w, list) { let q = y; for (const [h, dx, dw, set] of list) { beam(c, x + dx, q, w + dw, h, set, 2); for (const i of [6, w + dw - 10]) { c.rect(x + dx + i, q + 1, 4, h - 2, set[0]); c.px(x + dx + i + 1, q + (h >> 1), 'E'); } const m = x + dx + ((w + dw) >> 1); c.rect(m - 5, q + 3, 10, 4, 'k'); c.hline(m - 4, q + 4, 8, set[2]); q += h; } },
  barrel(c, x, y, w, h) { rr(c, x, y, w, h, 3, 'k'); rr(c, x + 1, y + 1, w - 2, h - 2, 2, 'L'); rr(c, x + 1, y + 1, Math.round(w * 0.66), h - 2, 2, 'M'); c.vline(x + 3, y + 3, h - 6, 'N'); for (const j of [3, Math.round(h * 0.36), Math.round(h * 0.68), h - 5]) { c.hline(x, y + j, w, 'k'); c.hline(x + 1, y + j + 1, w - 4, 'N'); } c.poly([x + w / 2 - 6, y + h / 2 + 5, x + w / 2, y + h / 2 - 6, x + w / 2 + 6, y + h / 2 + 5], 'I'); c.vline(x + (w >> 1), y + (h >> 1) - 1, 3, 'k'); },
  vending(c, x, y, w, h) { beam(c, x, y, w, h, PLUM, 2); c.rect(x + 4, y + 5, w - 18, h - 26, 'k'); c.rect(x + 5, y + 6, w - 20, h - 28, 'A'); const cols = ['I', 'N', 'S', 'D', 'J']; for (let j = 0; j < 4; j += 1) { const q = y + 9 + j * Math.round((h - 32) / 4); for (let i = 0; i * 6 < w - 24; i += 1) if ((i + j * 2) % 5 !== 3) { c.rect(x + 7 + i * 6, q, 4, 7, cols[(i + j) % 5]); } c.hline(x + 5, q + 8, w - 20, 'C'); } c.rect(x + w - 11, y + 8, 6, 9, 'k'); for (let j = 0; j < 3; j += 1) c.hline(x + w - 10, y + 9 + j * 3, 4, 'S'); c.rect(x + w - 10, y + 23, 4, 2, 'k'); c.rect(x + 6, y + h - 16, w - 22, 9, 'k'); c.hline(x + 7, y + h - 15, w - 24, 'Q'); },
  tin(c, x, y, w, h, set = STEEL) { c.rect(x, y, w, h, 'k'); for (let i = 1; i < w - 1; i += 1) c.vline(x + i, y + 1, h - 2, [set[2], set[1], set[1], set[0]][i % 4]); c.hline(x + 1, y + 1, w - 2, set[2]); for (let i = 0; i < w; i += 13) c.px(x + 4 + i, y + 4, 'k'); for (const [i, l] of [[9, 14], [w - 15, 22], [Math.round(w * 0.5), 9]]) for (let j = 0; j < l; j += 1) if ((j + i) % 3) c.px(x + i + (j % 5 === 4 ? 1 : 0), y + h - 2 - j, 'I'); },
  window(c, x, y, w, h) { c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, 'I'); c.hline(x + 1, y + 1, w - 2, 'J'); const pw = (w - 9) >> 1; const ph = (h - 9) >> 1; for (const [i, j] of [[3, 3], [6 + pw, 3], [3, 6 + ph], [6 + pw, 6 + ph]]) { c.rect(x + i, y + j, pw, ph, 'k'); c.rect(x + i + 1, y + j + 1, pw - 1, ph - 1, 'A'); c.line(x + i + 2, y + j + ph - 2, x + i + pw - 3, y + j + 3, 'B'); } const [i, j] = [x + 6 + pw, y + 3]; c.poly([i + 3, j + 2, i + pw - 2, j + 5, i + pw - 5, j + ph - 3, i + 6, j + ph - 5], 'k'); },
  fan(c, x, y, r) { c.circ(x, y, r + 1, 'k'); c.circ(x, y, r, 'C'); c.circ(x, y, r - 2, 'k'); for (let i = 0; i < 4; i += 1) { const a = (i / 4) * TAU + 0.5; c.poly([x, y, x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4), x + Math.cos(a + 0.8) * (r - 4), y + Math.sin(a + 0.8) * (r - 4)], 'B'); c.line(x, y, x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4), 'D'); } c.circ(x, y, 3, 'k'); c.circ(x, y, 2, 'D'); },
  cabinet(c, x, y, w, h, n) { beam(c, x, y, w, h, TEAL, 1); const l = Math.round((h - 4) / n); for (let i = 0; i < n; i += 1) { const q = y + 2 + i * l; c.box(x + 3, q, w - 7, l - 1, 'L'); c.hline(x + 4, q + 1, w - 9, 'N'); c.rect(x + (w >> 1) - 6, q + 4, 11, 4, 'k'); c.hline(x + (w >> 1) - 5, q + 4, 9, 'E'); c.rect(x + (w >> 1) - 5, q + 10, 9, 3, 'L'); } },
  wheel(c, x, y, r) { c.ring(x, y, r + 1, 'k'); c.ring(x, y, r, 'D'); c.ring(x, y, r - 1, 'C'); c.ring(x, y, r - 2, 'k'); for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU; c.line(x, y, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), 'C'); } c.circ(x, y, 2, 'k'); c.px(x, y, 'E'); },
  pipe(c, pts, w = 5, set = ['B', 'D', 'A']) { for (let i = 0; i + 1 < pts.length; i += 1) c.line(...pts[i], ...pts[i + 1], 'k', w + 2); for (let i = 0; i + 1 < pts.length; i += 1) c.line(...pts[i], ...pts[i + 1], set[0], w); for (let i = 0; i + 1 < pts.length; i += 1) { const [a, b] = [pts[i], pts[i + 1]]; const v = a[0] === b[0]; c.line(a[0] - (v ? 1 : 0), a[1] - (v ? 0 : 1), b[0] - (v ? 1 : 0), b[1] - (v ? 0 : 1), set[1]); } for (const [x, y] of pts.slice(1, -1)) { rr(c, x - 4, y - 4, 9, 9, 2, 'k'); rr(c, x - 3, y - 3, 7, 7, 1, 'C'); c.hline(x - 2, y - 3, 5, 'E'); } },
};

scene('bounce_wall', { w: WALL_W, h: 270 }, (c) => {
  const X = 10; // the board's left edge
  // what is behind everything: gaps are black
  c.poly([X, 84, 40, 74, 92, 80, 130, 73, 190, 78, 240, 72, 280, 80, 310, 74, 310, 270, X, 270], 'k');
  // things that stick up over the edge, against the city
  c.vline(28, 58, 22, 'k'); c.vline(38, 60, 20, 'k'); c.rect(26, 66, 14, 3, 'k'); c.hline(27, 66, 12, 'J'); c.rect(25, 74, 16, 4, 'k'); c.hline(26, 74, 14, 'J'); c.vline(28, 59, 16, 'I'); c.vline(38, 61, 14, 'I'); // a chair on its back
  c.line(74, 84, 86, 58, 'k', 3); c.line(74, 84, 86, 58, 'I'); c.poly([84, 60, 88, 51, 93, 53, 90, 62], 'k'); c.poly([85, 59, 88, 53, 91, 54, 89, 60], 'J'); for (const i of [0, 3, 6]) { c.px(84 + (i >> 1), 58 - i, 'E'); c.px(92 + (i >> 1), 60 - i, 'E'); } // a guitar's neck
  c.line(232, 82, 226, 60, 'k', 3); c.line(232, 82, 226, 60, 'D'); c.poly([212, 66, 217, 57, 226, 54, 235, 57, 241, 65, 234, 63, 227, 66, 220, 63], 'k'); c.poly([214, 64, 218, 58, 226, 55, 234, 58, 238, 63, 233, 61, 227, 64, 220, 61], 'S'); c.line(226, 55, 227, 63, 'Q'); // an umbrella
  c.vline(292, 50, 34, 'k'); c.vline(293, 50, 34, 'C'); c.vline(294, 50, 34, 'k'); c.poly([284, 50, 293, 41, 303, 50, 293, 60], 'k'); c.poly([286, 50, 293, 43, 301, 50, 293, 58], 'J'); c.vline(293, 46, 5, 'F'); c.px(293, 53, 'F'); // a road sign
  // the top row
  JUNK.tin(c, X, 78, 44, 52, STEEL);
  JUNK.window(c, 54, 80, 40, 50);
  JUNK.radiator(c, 94, 86, 50, 34);
  JUNK.crate(c, 144, 78, 44, 36);
  JUNK.fridge(c, 188, 82, 34, 74, TEAL);
  JUNK.fan(c, 243, 101, 19);
  JUNK.tin(c, 264, 80, 46, 46, RUST);
  // the middle
  JUNK.fridge(c, X, 128, 38, 86);
  JUNK.tv(c, 49, 142, 58, 44);
  JUNK.crate(c, 49, 186, 58, 28, STEEL);
  JUNK.piano(c, 110, 122, 74, 72);
  JUNK.cases(c, 188, 156, 46, [[20, 0, 0, RUST], [18, -4, 8, PLUM]]);
  JUNK.barrel(c, 236, 124, 28, 70);
  JUNK.vending(c, 264, 126, 46, 84);
  // the bottom
  JUNK.washer(c, X, 214, 48, 56);
  JUNK.tyres(c, 58, 214, 46, 4);
  JUNK.oven(c, 106, 194, 52, 76);
  JUNK.cabinet(c, 158, 194, 40, 76, 4);
  JUNK.crate(c, 198, 194, 66, 34);
  JUNK.radiator(c, 198, 228, 66, 42, STEEL);
  JUNK.washer(c, 264, 210, 46, 60);
  JUNK.wheel(c, 208, 214, 17);
  // pipes and cable through it
  JUNK.pipe(c, [[14, 124], [104, 124], [104, 214], [150, 214]]);
  JUNK.pipe(c, [[310, 206], [236, 206], [236, 270]], 4, ['G', 'J', 'F']);
  for (const [a, b, d, e, sag] of [[10, 96, 122, 84, 26], [100, 90, 212, 86, 20], [200, 116, 310, 104, 22], [10, 170, 88, 186, 14], [120, 188, 240, 176, 18], [226, 236, 310, 226, 16], [30, 214, 130, 232, 14]]) { c.wire(a, b, d, e, sag, 'k'); c.wire(a, b - 1, d, e - 1, sag, 'D'); }
  // the copper rail that carries what is left of a spark into the city
  c.rect(X, 264, 300, 6, 'k'); c.rect(X, 266, 300, 4, 'l'); c.hline(X, 266, 300, 'n'); c.hline(X, 269, 300, 'j');
  for (let i = X + 4; i < 308; i += 12) { c.rect(i, 263, 5, 7, 'k'); c.rect(i + 1, 264, 3, 6, 'd'); c.vline(i + 1, 264, 6, 'f'); }
  // the posts: two scaffold tubes with clamps, and a thin bar between them that carries the launcher
  for (const [x, s] of [[1, 1], [310, -1]]) {
    c.rect(x, 34, 9, 236, 'k'); c.rect(x + 1, 35, 7, 235, 'c'); c.vline(x + 1, 35, 235, s > 0 ? 'e' : 'd'); c.vline(x + 2, 35, 235, 'f'); c.vline(x + 3, 35, 235, 'd'); c.rect(x + 6, 35, 2, 235, 'b');
    for (const y of [58, 112, 166, 220]) { rr(c, x - 1, y, 11, 12, 2, 'k'); rr(c, x, y + 1, 9, 10, 1, 'l'); c.hline(x + 1, y + 1, 7, 'n'); c.hline(x + 1, y + 9, 7, 'j'); c.rect(x + 3, y + 4, 3, 3, 'k'); c.px(x + 3, y + 4, 'n'); }
    for (let y = 74; y < 264; y += 54) for (let q = 0; q < 3; q += 1) c.rect(x + 1, y + 10 + q * 7, 7, 4, q % 2 ? 'h' : 'b');
    rr(c, x, 30, 9, 7, 2, 'k'); rr(c, x + 1, 31, 7, 5, 1, 'e'); c.hline(x + 2, 31, 4, 'g');
  }
  c.rect(8, 37, 304, 6, 'k'); c.rect(8, 38, 304, 4, 'd'); c.hline(8, 38, 304, 'f'); c.hline(8, 41, 304, 'b'); for (let i = 26; i < 300; i += 34) if (Math.abs(i - 160) > 24) { c.rect(i, 36, 5, 8, 'k'); c.rect(i + 1, 37, 3, 6, 'e'); c.vline(i + 1, 37, 6, 'g'); }
});
scene('pv_bounce_wall', { w: 480, h: 270 }, stamp('bounce_sky', -80, 0), stamp('bounce_city', -80, 0), stamp('bounce_wall', 74, 0));
