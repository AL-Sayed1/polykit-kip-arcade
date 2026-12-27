// Untangle Kip's Signal, the puzzle: a wall of sets with a piece of cable on each, 36 px square.
pal({
  k: '#030909', K: '#061412', j: '#0a221e', b: '#10362f', c: '#195246', d: '#2a7a64', D: '#4fbf95', 7: '#8df0b8', 8: '#d2ffdf', W: '#ffffff',
  h: '#ff6a5a', H: '#8f2a33', r: '#c98a3a', q: '#6d4a22', Q: '#4a3018', n: '#2a2430', o: '#40374a', O: '#6b5f7a', s: '#8a97a0', S: '#4d5a64',
  1: '#33424a', 2: '#4c6069', 3: '#6d868c', a: '#3a1c08', A: '#7a3b10', y: '#f08a2c', Y: '#ffc45c', w: '#fff3c4', g: '#0a3b30', G: '#176a58', t: '#2fae84', T: '#6ff0b4', u: '#eafff2',
});
const SET = 36;
// Row 0: four bodies, a bolted one's brackets, two lit screens. Rows 1 to 3: the cable, dead, amber and mint.
scene('signal_sets', { w: SET * 8, h: SET * 4 }, (c) => {
  const body = (i, main, dark, lit) => {
    const x = i * SET;
    rr(c, x, 0, 36, 36, 4, 'k'); rr(c, x + 1, 1, 34, 34, 3, dark); rr(c, x + 1, 1, 34, 32, 3, main); c.hline(x + 4, 1, 28, lit); c.vline(x + 1, 4, 26, lit);
    rr(c, x + 4, 4, 28, 28, 4, 'k'); rr(c, x + 5, 5, 26, 26, 3, 'K'); rr(c, x + 7, 7, 22, 22, 2, 'j'); for (let j = 8; j < 29; j += 2) c.hline(x + 7, j, 22, 'K');
    c.hline(x + 8, 8, 5, 'c'); c.vline(x + 8, 8, 4, 'c');
    c.px(x + 32, 32, 'r'); c.px(x + 30, 33, 'r'); for (const q of [4, 6, 8]) c.px(x + q, 33, 'k');
    for (const [a, b, w, h] of [[14, 0, 8, 4], [14, 32, 8, 4], [0, 14, 4, 8], [32, 14, 4, 8]]) { c.rect(x + a, b, w, h, 'k'); c.rect(x + a + (w > h ? 1 : 0), b + (h > w ? 1 : 0), w - (w > h ? 2 : 0), h - (h > w ? 2 : 0), 'S'); }
  };
  body(0, 'b', 'j', 'd'); body(1, 'c', 'b', 'D'); body(2, 'n', 'k', 'O'); body(3, 'q', 'Q', 'r');
  // brackets over the corners, screwed down
  for (const [x, y, sx, sy] of [[0, 0, 1, 1], [35, 0, -1, 1], [0, 35, 1, -1], [35, 35, -1, -1]]) { const X = 4 * SET + x; for (let q = 0; q < 11; q += 1) for (let p = 0; p < 11 - q; p += 1) c.px(X + sx * p, y + sy * q, q === 0 || p === 0 || p + q === 10 ? 'k' : p + q === 9 ? 'S' : p + q < 3 ? '8' : 's'); c.rect(X + sx * 4 - (sx < 0 ? 1 : 0), y + sy * 4 - (sy < 0 ? 1 : 0), 2, 2, 'k'); }
  for (const [i, deep, mid, high] of [[5, 'a', 'A', 'y'], [6, 'g', 'G', 't']]) { const x = i * SET; rr(c, x + 5, 5, 26, 26, 3, deep); rr(c, x + 7, 7, 22, 22, 2, mid); for (let j = 8; j < 29; j += 2) c.hline(x + 7, j, 22, deep); c.hline(x + 8, 7, 7, high); c.vline(x + 7, 8, 5, high); }
  // the cable. Its middle runs through (18, 18); a bend is a quarter circle round the corner of the set
  const cable = (row, edge, main, core, metal) => {
    const line = (i, ports, bend) => {
      const X = i * SET; const Y = row * SET;
      for (let y = 0; y < 36; y += 1) for (let x = 0; x < 36; x += 1) {
        const [p, q] = [x + 0.5, y + 0.5]; let d = 99;
        if (bend) d = Math.abs(Math.hypot(36 - p, q) - 18);
        else for (const k of ports) { const [a, b] = [[p, q, 0], [q, 36 - p, 1], [p, 36 - q, 2], [q, p, 3]][k]; if (b <= 18.5) d = Math.min(d, Math.abs(a - 18)); }
        if (d < 5) c.px(X + x, Y + y, d < 1 ? core : d < 3 ? main : d < 4 ? edge : 'k');
      }
      if (ports.length > 2) { rr(c, X + 10, Y + 10, 16, 16, 4, 'k'); rr(c, X + 11, Y + 11, 14, 14, 3, metal[0]); rr(c, X + 12, Y + 12, 12, 12, 2, metal[1]); c.circ(X + 18, Y + 18, 4, 'k'); c.rect(X + 15, Y + 15, 6, 6, main); c.rect(X + 16, Y + 16, 4, 4, core); for (const [a, b] of [[12, 12], [22, 12], [12, 22], [22, 22]]) c.rect(X + a, Y + b, 1, 1, 'k'); }
      for (const k of ports) { const [a, b, w, h] = [[13, 3, 10, 4], [29, 13, 4, 10], [13, 29, 10, 4], [3, 13, 4, 10]][k]; c.rect(X + a, Y + b, w, h, 'k'); c.rect(X + a + 1, Y + b + 1, w - 2, h - 2, metal[1]); if (w > h) c.rect(X + a + 2, Y + b + 1, 3, 1, metal[2]); else c.rect(X + a + 1, Y + b + 2, 1, 3, metal[2]); }
    };
    line(0, [1, 3]); line(1, [0, 1], true); line(2, [3, 0, 1]); line(3, [0, 1, 2, 3]);
  };
  cable(1, '1', '2', '3', ['S', 's', '8']);
  cable(2, 'A', 'y', 'w', ['A', 'Y', 'W']);
  cable(3, 'G', 't', 'u', ['G', 'T', 'W']);
});

// the ground in front of the flooded field, and the dead sets lying round it
scene('signal_ground', { w: 640, h: 120 }, (c) => {
  const rng = c.rng(12);
  const top = (x) => 64 - Math.sin((x / 640) * Math.PI) * 14 + Math.sin(x / 41) * 2.4;
  const tv = (x, y, w, h, on, tone) => { const [m, d, l] = [['b', 'j', 'd'], ['c', 'b', 'D'], ['n', 'k', 'O'], ['q', 'Q', 'r']][tone]; rr(c, x - 1, y - 1, w + 2, h + 2, 3, 'k'); rr(c, x, y, w, h, 2, m); c.rect(x + 2, y + h - 3, w - 3, 2, d); c.hline(x + 2, y, w - 4, l); c.vline(x, y + 2, h - 5, l); const sw = Math.round(w * 0.66); rr(c, x + 2, y + 3, sw, h - 7, 2, 'k'); rr(c, x + 3, y + 4, sw - 2, h - 9, 1, on ? 't' : 'K'); if (on) { for (let j = 0; j < h - 10; j += 2) c.hline(x + 3, y + 4 + j, sw - 2, 'G'); for (let i = 0; i < 26; i += 1) c.px(Math.round(x + 4 + rng() * (sw - 5)), Math.round(y + 5 + rng() * (h - 12)), '8'); } else c.hline(x + 5, y + 5, 3, 'c'); c.circ(x + w - 5, y + 6, 1, 'r'); for (let j = y + h - 8; j < y + h - 3; j += 2) c.hline(x + w - 7, j, 4, d); };
  for (const a of [[-8, 34, 38, 30, 0, 2], [24, 44, 34, 28, 0, 0], [566, 30, 36, 28, 0, 3], [602, 36, 42, 34, 1, 1], [584, 6, 34, 26, 0, 2]]) tv(...a);
  for (let x = 0; x < 640; x += 1) { const y = Math.round(top(x)); c.vline(x, y, 120 - y, 'K'); c.px(x, y, 'd'); c.px(x, y + 1, 'b'); }
  for (let i = 0; i < 260; i += 1) { const x = Math.round(rng() * 640); const y = Math.round(top(x)); const h = 2 + Math.floor(rng() * 6); c.line(x, y + 1, x + Math.round((rng() - 0.35) * 4), y - h, rng() < 0.3 ? 'c' : 'j'); }
  for (let i = 0; i < 160; i += 1) { const x = Math.round(rng() * 640); c.hline(x, Math.round(top(x) + 6 + rng() * 60), 2 + Math.floor(rng() * 6), 'j'); }
  tv(52, 74, 40, 32, 0, 1); tv(528, 80, 40, 32, 0, 0); tv(-10, 82, 44, 36, 0, 3);
});
// where the picture comes in: a dish on a mast, its cable leaving from the box at the foot
scene('signal_dish', { w: 76, h: 170 }, (c) => {
  c.line(30, 166, 36, 44, 'k', 5); c.line(48, 166, 38, 44, 'k', 5); for (let y = 160, i = 0; y > 52; y -= 13, i += 1) { const u = (166 - y) / 122; c.line(30 + u * 6, y, 48 - u * 10, y - 13, 'k', 2); c.line(48 - u * 10, y, 30 + u * 6, y - 13, 'k', 2); }
  c.line(30, 166, 36, 44, 'd'); c.line(48, 166, 38, 44, 'c');
  for (const [r, col] of [[27, 'k'], [26, 'd'], [24, 'c'], [20, 'b'], [15, 'j']]) c.ellipse(34 - (27 - r) * 0.3, 30 - (27 - r) * 0.2, r, Math.round(r * 0.74), col);
  for (const a of [0.4, 1.3, 2.2, 3.5, 4.4, 5.3]) c.line(33, 29, 33 + Math.cos(a) * 22, 29 + Math.sin(a) * 16, 'j'); c.line(34, 30, 14, 10, 'k', 4); c.line(34, 30, 14, 10, 'D', 2); c.line(18, 44, 14, 11, 'd'); c.circ(13, 9, 4, 'k'); c.circ(13, 9, 3, 's'); c.circ(12, 8, 1, 'W'); c.line(15, 12, 31, 13, 'D');
  c.rect(24, 136, 32, 30, 'k'); c.rect(25, 137, 30, 28, 'o'); c.hline(25, 137, 30, 'O'); c.rect(28, 141, 16, 10, 'k'); c.rect(29, 142, 14, 8, 'g'); c.line(30, 148, 34, 144, 'T'); c.line(34, 144, 38, 149, 'T'); c.line(38, 149, 42, 145, 'T'); c.circ(50, 144, 1, 'h'); c.circ(50, 149, 1, 'T'); for (const y of [155, 158, 161]) c.hline(28, y, 14, 'k');
});
scene('pv_sets', { w: SET * 8 + 90, h: 180 }, layer('bg', (c) => c.rect(0, 0, 400, 180, 'G')), stamp('signal_sets', 4, 4), stamp('signal_dish', SET * 8 + 8, 6));
scene('pv_signal_ground', { w: 640, h: 270 }, stamp('title_signal_sky', 0, -90), stamp('signal_ground', 0, 150));
