// The city over the junk wall: a sky, and five blocks side by side. The blocks are painted twice, dark and with every
// light on; .art/build.js compares the two and writes down where each light is (arcade/study/cityLights.js), so the
// game can switch them on one at a time. Drawn from the top of the screen down, x as in the 480 wide view.
pal(NIGHT);
const TOP_VIEW = { x: 80, y: 0 };

scene('bounce_sky', { w: 640, h: 360 }, layer('all', TOP_VIEW, (c) => {
  c.grad(-80, 0, 640, 104, 'kK0012233', 'v', 0.95); c.rect(-80, 104, 640, 256, '3');
  const rng = c.rng(11);
  // a night with the power out has all of its stars
  for (let i = 0; i < 420; i += 1) { const y = Math.round(rng() ** 1.3 * 132); const v = rng(); c.px(Math.round(-80 + rng() * 640), y, y > 60 ? (v < 0.6 ? '4' : '5') : v < 0.42 ? '3' : v < 0.7 ? '4' : v < 0.88 ? '5' : '7'); }
  // the Milky Way, a slanted band of dust
  for (let i = 0; i < 1500; i += 1) { const u = rng(); const x = -80 + u * 640; const y = 92 - u * 74 + (rng() + rng() + rng() - 1.5) * 26; if (y > 0) c.px(Math.round(x), Math.round(y), rng() < 0.62 ? '2' : rng() < 0.7 ? '3' : '4'); }
  for (const [x, y, r] of [[106, 11, 2], [186, 8, 2], [277, 5, 2], [386, 9, 2], [-36, 18, 3], [512, 26, 3], [150, 24, 1], [318, 15, 1]]) { c.hline(x - r, y, r * 2 + 1, '5'); c.vline(x, y - r, r * 2 + 1, '5'); c.px(x, y, 'W'); }
  // hills and the far side of town, two depths, no light in either
  for (const [seed, base, tall, key, edge] of [[5, 200, 146, '2', '3'], [9, 214, 142, '1', '2']]) {
    const r2 = c.rng(seed);
    for (let x = -84; x < 562;) {
      const w = 9 + Math.floor(r2() * 17); const h = Math.round(tall * (0.62 + r2() * 0.42)); const top = base - h;
      c.rect(x, top, w, 360 - top, key); c.vline(x, top, 360 - top, edge); c.hline(x, top, w, edge);
      const v = r2(); if (v < 0.22) c.vline(x + (w >> 1), top - 9, 9, key); else if (v < 0.36) c.poly([x, top, x + w / 2, top - 7, x + w, top], key); else if (v < 0.5) c.rect(x + 2, top - 4, Math.max(3, w >> 1), 4, key);
      x += w + (r2() < 0.2 ? 3 : 0);
    }
  }
}));

/** Colours a lit pane can have, by block: bread ovens, reading lamps, the pictures, the fair, the night shift. */
const WINDOW_MOODS = ['OOyoXO', 'yyOYyO', 'OouyOo', 'OxyuOy', 'OyOroy'];

function city(c, on) {
  const rng = c.rng(4);
  /** One window. A few are never lit, a few have somebody in them. */
  const pane = (x, y, w, h, mood, dark = 'K') => {
    const v = rng(); const q = rng(); const who = rng(); const key = WINDOW_MOODS[mood][Math.floor(q * 6)];
    c.rect(x, y, w, h, v < 0.1 ? '0' : dark);
    if (v < 0.1) return;
    if (!on) { if (v > 0.86) c.px(x, y, '3'); return; }
    c.rect(x, y, w, h, key);
    const under = { O: 'o', y: 'O', o: 'q', Y: 'y', x: 'V', u: 'T', X: 'x', r: 'R' }[key];
    c.hline(x, y + h - 1, w, under);
    if (w > 2 && who < 0.12) { c.rect(x + (who < 0.06 ? 0 : w - 2), y + h - 2, 2, 2, 'p'); c.px(x + (who < 0.06 ? 0 : w - 1), y + h - 3, 'p'); } else if (w > 2 && who < 0.26) c.vline(x, y, h, under);
  };
  /** Rows of windows on a face: [cols, first x, pitch], [rows, first y, pitch], pane size. */
  const rows = (x, y, cols, n, mood, { w = 3, h = 4, px = 5, py = 7, skip = 0, dark } = {}) => { for (let j = 0; j < n; j += 1) for (let i = 0; i < cols; i += 1) if (!skip || (i + 1) % skip) pane(x + i * px, y + j * py, w, h, mood, dark); };
  /** A block of flats standing from `top` to the ground: face, shaded side, moonlit edges. */
  const flats = (x, w, top, { face = '1', side = '0', edge = '4', lip = '5', depth = Math.round(w * 0.24), cornice = true } = {}) => {
    c.rect(x - 1, top - 1, w + 2, 362 - top, 'k'); c.rect(x, top, w, 360 - top, face); c.rect(x + w - depth, top, depth, 360 - top, side); c.vline(x, top, 360 - top, edge); c.hline(x, top, w - depth, lip); c.hline(x + w - depth, top, depth, '3');
    if (cornice) { c.rect(x - 2, top - 3, w + 4, 4, 'k'); c.rect(x - 1, top - 2, w + 2, 2, '2'); c.hline(x - 1, top - 2, w - depth + 1, lip); }
  };
  const tank = (x, y) => {
    for (const dx of [0, 5, 10]) { c.vline(x + dx, y - 6, 6, 'k'); } c.line(x, y - 1, x + 10, y - 6, '3'); c.line(x + 10, y - 1, x, y - 6, '3'); c.vline(x + 1, y - 6, 6, '4'); c.vline(x + 9, y - 6, 6, '4');
    c.rect(x - 1, y - 16, 13, 11, 'k'); c.rect(x, y - 15, 11, 9, 'j'); c.rect(x + 7, y - 15, 4, 9, 'i'); c.vline(x, y - 15, 9, 'l'); for (const q of [3, 6, 9]) c.vline(x + q, y - 15, 9, 'i'); c.hline(x, y - 12, 11, 'l'); c.hline(x, y - 8, 11, 'h');
    c.poly([x - 2, y - 15, x + 5.5, y - 21, x + 13, y - 15], 'k'); for (let q = 0; q < 4; q += 1) c.hline(x + 4 - q, y - 19 + q, q * 2 + 3, q === 0 ? '5' : '3'); c.line(x, y - 16, x + 4, y - 19, '5');
  };
  const box = (x, y, w, h) => { c.rect(x, y - h, w, h, 'k'); c.rect(x + 1, y - h + 1, w - 2, h - 1, '1'); c.hline(x + 1, y - h + 1, w - 2, '4'); };
  const aerial = (x, y, h, arms = 2) => { c.vline(x, y - h, h, 'k'); c.vline(x + 1, y - h, h, '3'); for (let i = 0; i < arms; i += 1) c.hline(x - 2 + i, y - h + 2 + i * 3, 6 - i * 2, '3'); };
  const chimney = (x, y, w, h) => { c.rect(x - 1, y - h - 1, w + 2, h + 1, 'k'); c.rect(x, y - h, w, h, 'j'); c.vline(x, y - h, h, 'l'); c.vline(x + w - 1, y - h, h, 'i'); for (let j = 2; j < h; j += 3) c.hline(x, y - h + j, w, 'i'); c.rect(x - 1, y - h - 1, w + 2, 2, 'k'); c.hline(x, y - h, w, 'm'); };
  /** Light spilling round a sign, in dots. */
  const spill = (x, y, r, cols, dense = 0.6) => { if (on) halo(c, x, y, r, cols, dense); };

  // ================================================================ 1: the bakers. A pink ring over the ovens
  flats(-80, 26, 74); rows(-76, 80, 3, 34, 0, { px: 6 });
  flats(-52, 32, 52, { face: 'i', side: 'h', edge: 'l', lip: 'm' }); rows(-47, 60, 4, 38, 0, { px: 6, dark: 'k' }); tank(-46, 50);
  flats(-18, 25, 66); rows(-14, 72, 4, 36, 0); box(-12, 64, 10, 6);
  flats(8, 42, 46, { face: 'i', side: 'h', edge: 'l', lip: 'm', depth: 9 }); rows(12, 55, 6, 38, 0, { dark: 'k' }); chimney(14, 44, 6, 11); chimney(24, 44, 5, 7);
  flats(52, 25, 58); rows(56, 65, 4, 36, 0);
  flats(76, 18, 70, { cornice: false }); rows(79, 75, 3, 34, 0);
  { // the doughnut
    const [x, y] = [62, 42];
    spill(x, y, 23, ['p', 'q', 'V'], 0.62);
    for (const dx of [-7, 6]) { c.rect(x + dx - 1, 50, 3, 7, 'k'); c.vline(x + dx, 50, 6, 'd'); }
    c.circ(x, y, 13, 'k'); c.circ(x, y, 12, on ? 'm' : 'i'); c.circ(x, y, 11, on ? 'n' : 'j');
    for (let j = -11; j <= 11; j += 1) for (let i = -11; i <= 11; i += 1) { const d = Math.hypot(i, j) + Math.sin(Math.atan2(j, i) * 7) * 0.9; if (d < 10) c.px(x + i, y + j, on ? (j < -4 || i < -7 ? 'X' : 'x') : (j < -4 || i < -7 ? 'V' : 'v')); }
    for (const [i, j, k] of [[-6, -5, 'y'], [0, -8, 'u'], [5, -5, 'W'], [7, 1, 'y'], [4, 6, 'u'], [-3, 7, 'W'], [-8, 2, 'u'], [-1, -5, 'r'], [7, -2, 'r'], [-6, 5, 'y']]) { c.px(x + i, y + j, on ? k : '2'); c.px(x + i + 1, y + j + (i & 1), on ? k : '2'); }
    c.circ(x, y, 4, on ? 'm' : 'i'); c.circ(x, y, 3, 'k'); c.circ(x, y + 1, 2, 'K');
  }

  // ================================================================ 2: the library. Its clock stopped with the lights
  flats(97, 20, 61, { cornice: false }); rows(100, 66, 3, 36, 1); box(101, 60, 8, 5);
  flats(154, 30, 52); rows(158, 60, 5, 36, 1); tank(168, 50);
  { // the clock tower
    const [x, t] = [118, 40];
    c.poly([x + 3, t, x + 17, 11, x + 31, t], 'k'); c.poly([x + 6, t, x + 17, 15, x + 28, t], 'T'); c.poly([x + 17, 15, x + 28, t, x + 19, t], 't'); c.line(x + 6, t - 1, x + 16, 16, 'u'); for (const i of [22, 28, 34]) c.hline(x + 17 - Math.round((i - 15) * 0.42), i, Math.round((i - 15) * 0.84), 't'); c.vline(x + 17, 6, 8, 'k'); c.vline(x + 16, 7, 6, '5');
    flats(x, 34, t, { face: '2', side: '1', edge: '5', lip: '6', depth: 8 });
    spill(x + 16, 57, 18, ['q', 'o', 'O'], 0.5);
    c.circ(x + 16, 57, 12, 'k'); c.circ(x + 16, 57, 11, on ? 'O' : 'd'); c.circ(x + 16, 57, 9, on ? 'Y' : 'c'); if (on) c.circ(x + 17, 58, 7, 'y');
    for (let i = 0; i < 12; i += 1) c.px(Math.round(x + 16 + Math.sin((i / 12) * TAU) * 8), Math.round(57 - Math.cos((i / 12) * TAU) * 8), on ? 'q' : 'f');
    rows(x + 5, 76, 5, 34, 1, { w: 3, h: 6, px: 5, py: 9, dark: 'K' });
  }

  // ================================================================ 3: the pictures. A sign with its name in bulbs
  flats(186, 23, 50, { face: 'v', side: 'K', edge: 'V', lip: 'V' }); rows(190, 57, 4, 36, 2, { px: 5 }); aerial(202, 48, 12);
  flats(262, 28, 55); rows(266, 62, 5, 36, 2); box(268, 53, 9, 7); c.vline(282, 40, 13, 'k');
  flats(209, 52, 38, { face: 'i', side: 'h', edge: 'l', lip: 'm', depth: 10 }); rows(213, 47, 9, 40, 2, { px: 5, dark: 'k', skip: 5 });
  {
    const [x, y, w, h] = [207, 13, 56, 17];
    spill(x + 28, y + 8, 36, ['p', 'R', 'q'], 0.4);
    for (const dx of [8, 27, 46]) { c.rect(x + dx, y + h, 3, 8, 'k'); c.vline(x + dx + 1, y + h, 8, 'd'); } c.line(x + 9, y + h + 7, x + 27, y + h, 'c'); c.line(x + 47, y + h + 7, x + 29, y + h, 'c');
    c.rect(x - 1, y - 1, w + 2, h + 2, 'k'); c.rect(x, y, w, h, on ? 'r' : 'i'); c.rect(x + 2, y + 2, w - 4, h - 4, on ? 'R' : 'K');
    for (let i = 0; i < 19; i += 1) for (const yy of [y, y + h - 1]) c.px(x + 1 + i * 3, yy, on ? 'Y' : 'd');
    for (let j = 0; j < 5; j += 1) for (const xx of [x, x + w - 1]) c.px(xx, y + 2 + j * 3, on ? 'Y' : 'd');
    c.text(x + 28, y + 6, 'CINEMA', on ? 'Y' : 'd', { align: 'c', gap: 3 });
    if (on) for (let i = 0; i < w - 6; i += 1) if (c.is(x + 3 + i, y + 10, 'Y')) c.px(x + 3 + i, y + 10, 'y');
  }

  // ================================================================ 4: the fair on the roofs
  flats(291, 24, 62); rows(295, 68, 4, 35, 3); box(296, 60, 9, 6);
  flats(365, 22, 58); rows(369, 65, 3, 36, 3, { px: 6 }); tank(369, 56);
  { // the wheel
    const [x, y, r] = [340, 36, 23];
    spill(x, y, 34, ['v', 'V', 't'], 0.34);
    for (let i = 0; i < 12; i += 1) { const a = (i / 12) * TAU + 0.13; c.line(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, on ? 'V' : '3'); }
    c.ring(x, y, r + 1, 'k'); c.ring(x, y, r, on ? 'x' : '4'); c.ring(x, y, r - 4, on ? 'V' : '3'); c.circ(x, y, 3, 'k'); c.circ(x, y, 2, on ? 'y' : '5');
    for (let i = 0; i < 12; i += 1) { const a = (i / 12) * TAU + 0.13; const [bx, by] = [Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)]; c.rect(bx - 2, by - 1, 5, 5, 'k'); c.rect(bx - 1, by, 3, 3, on ? ['r', 'y', 'u', 'x'][i % 4] : 'c'); c.hline(bx - 1, by, 3, on ? 'Y' : 'e'); }
    c.line(x, y, x - 13, 66, 'k', 3); c.line(x, y, x + 13, 66, 'k', 3); c.line(x, y, x - 13, 66, '4'); c.line(x, y, x + 13, 66, '4');
  }
  flats(318, 45, 63, { depth: 9 }); rows(322, 71, 7, 34, 3); for (let i = 0; i < 9; i += 1) { c.rect(318 + i * 5, 63, 5, 4, i % 2 ? (on ? 'y' : 'd') : on ? 'r' : 'i'); c.px(318 + i * 5 + 2, 67, i % 2 ? (on ? 'y' : 'd') : on ? 'r' : 'i'); }

  // ================================================================ 5: the radio. The last to come back
  flats(388, 26, 60); rows(392, 67, 4, 36, 4); box(394, 58, 11, 7);
  flats(446, 34, 70, { face: 'i', side: 'h', edge: 'l', lip: 'm' }); rows(451, 78, 5, 34, 4, { px: 5, dark: 'k' }); chimney(452, 68, 6, 10);
  flats(482, 30, 58); rows(486, 66, 5, 36, 4); tank(490, 56);
  flats(514, 47, 76); rows(518, 83, 8, 33, 4); aerial(550, 74, 20);
  { // the mast
    const x = 430; const half = (y) => 2 + (y - 12) * 0.13;
    spill(x, 12, 16, ['p', 'R', 'r'], 0.6); spill(x, 60, 26, ['p', 'q'], 0.3);
    for (let y = 14; y < 96; y += 8) { const [a, b] = [half(y), half(y + 8)]; c.line(x - a, y, x + b, y + 8, 'k', 3); c.line(x + a, y, x - b, y + 8, 'k', 3); }
    for (const s of [-1, 1]) c.line(x + s * half(12), 12, x + s * half(98), 98, 'k', 3);
    for (let y = 14; y < 96; y += 8) { const [a, b] = [half(y), half(y + 8)]; const col = Math.floor(y / 16) % 2 ? (on ? 'o' : '4') : on ? 'w' : '5'; c.line(x - a, y, x + b, y + 8, col); c.line(x + a, y, x - b, y + 8, col); c.hline(Math.round(x - a), y, Math.round(a * 2) + 1, col); }
    for (const s of [-1, 1]) c.line(x + s * half(12), 12, x + s * half(98), 98, on ? 'n' : '4');
    c.vline(x, 5, 9, 'k'); c.vline(x + 1, 6, 8, '5'); c.circ(x, 7, 3, 'k'); c.circ(x, 7, 2, on ? 'r' : 'i'); if (on) c.px(x, 6, 'Y');
    for (const y of [40, 62]) for (const s of [-1, 1]) { const dx = Math.round(x + s * (half(y) + 3)); c.circ(dx, y, 4, 'k'); c.circ(dx, y, 3, on ? 'w' : 'd'); c.circ(dx + s, y, 1, on ? 'z' : 'b'); }
    flats(412, 37, 98, { face: '2', side: '1', edge: '5', lip: '6' });
    c.rect(415, 104, 31, 11, 'k'); c.rect(416, 105, 29, 9, on ? 'T' : 't'); c.text(431, 107, 'RADIO', on ? 'U' : 'T', { align: 'c' });
    rows(417, 121, 5, 26, 4, { w: 4, h: 5, px: 6, py: 9 });
  }
}
scene('bounce_city', { w: 640, h: 360 }, layer('all', TOP_VIEW, (c) => city(c, false)));
scene('bounce_citylit', { w: 640, h: 360 }, layer('all', TOP_VIEW, (c) => city(c, true)));
scene('pv_bounce_city', { w: 480, h: 180 }, stamp('bounce_sky', -80, 0), stamp('bounce_city', -80, 0));
scene('pv_bounce_citylit', { w: 480, h: 180 }, stamp('bounce_sky', -80, 0), stamp('bounce_citylit', -80, 0));
