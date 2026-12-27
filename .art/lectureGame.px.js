// Late to Lecture, the run itself: one campus painted at three times of day, and what lies about on its paths.
// Each strip is 640 px and joins up with itself.
const TIMES = {
  sunset: {
    k: '#0a0716', K: '#140e27', 0: '#1e1747', 1: '#33206a', 2: '#552988', 3: '#872f93', 4: '#bf3d8b', 5: '#ec5f72', 6: '#ff8d5e', 7: '#ffc06a', 8: '#ffe7a6', W: '#fff6e0',
    a: '#6b2c8c', A: '#a63d92', b: '#47246f', B: '#7a3390', c: '#2c1b52', C: '#3a2263', D: '#573079', y: '#ffb45e', Y: '#ffe2a0', e: '#1a1238', E: '#271a4a', F: '#4a2d6e', p: '#3d2a55', P: '#4e3667', q: '#2b1d42', l: '#ff9a6a', L: '#7d4a74', s: '#ffe7a6', S: '#fff6e0',
  },
  night: {
    k: '#05060f', K: '#0a0d1f', 0: '#0a1030', 1: '#111a45', 2: '#1a285c', 3: '#253873', 4: '#334b8a', 5: '#4763a3', 6: '#6380bb', 7: '#8fa9d8', 8: '#c4d6f2', W: '#ffffff',
    a: '#1f2f66', A: '#3a5290', b: '#18244f', B: '#2c4078', c: '#101838', C: '#182347', D: '#2a3a68', y: '#ffb45e', Y: '#ffe2a0', e: '#0b1026', E: '#121a36', F: '#24335a', p: '#26304f', P: '#323e62', q: '#1a2140', l: '#8fa9d8', L: '#4c5c88', s: '#e4eeff', S: '#ffffff',
  },
  dawn: {
    k: '#0c0a1a', K: '#1a1730', 0: '#2a3a6e', 1: '#3f558c', 2: '#5f74a8', 3: '#8a90bd', 4: '#b8a5c4', 5: '#e0b3bd', 6: '#f7c4ac', 7: '#ffd9a8', 8: '#ffeec9', W: '#ffffff',
    a: '#7d83b0', A: '#b9a7c6', b: '#5b6598', B: '#8a88b8', c: '#3a4474', C: '#48538a', D: '#6d74a8', y: '#ffd08a', Y: '#fff0c4', e: '#262c55', E: '#333c6b', F: '#566199', p: '#544f78', P: '#686290', q: '#3d3a60', l: '#ffd9a8', L: '#9088b0', s: '#ffeec9', S: '#ffffff',
  },
};
/** The same shape at x and one strip to either side, so it runs over the join. */
const wrap = (x, f) => { for (const o of [-640, 0, 640]) f(x + o); };
for (const [time, colors] of Object.entries(TIMES)) {
  pal(colors);
  scene(`lecture_sky_${time}`, { w: 640, h: 360 }, layer('all', VIEW, (c) => {
    c.grad(-80, -90, 640, 300, time === 'night' ? '0001112223344' : time === 'dawn' ? '0112234455667' : '00112233445667', 'v', 0.95);
    const rng = c.rng(9);
    if (time !== 'dawn') for (let i = 0; i < (time === 'night' ? 300 : 120); i += 1) { const y = Math.round(-88 + rng() ** 1.4 * (time === 'night' ? 230 : 130)); c.px(Math.round(-80 + rng() * 640), y, rng() < 0.2 ? 'W' : time === 'night' ? '6' : '4'); }
    if (time === 'night') { halo(c, 372, 54, 74, ['3', '4', '5'], 0.5, (i, j) => c.is(i, j, '0123')); c.circ(372, 54, 25, '7'); c.circ(371, 53, 23, '8'); c.circ(369, 51, 18, 'W'); for (const [x, y, r] of [[362, 48, 4], [378, 60, 5], [380, 44, 3], [366, 64, 3]]) { c.circ(x, y, r, '7'); c.circ(x + 1, y + 1, r - 1, '8'); } }
    if (time === 'sunset') { c.circ(340, 142, 47, '6'); c.circ(340, 142, 43, '7'); c.circ(340, 142, 38, '8'); c.circ(340, 141, 28, 'W'); for (const [y, h, x, w] of [[122, 1, 314, 60], [132, 2, 296, 66], [146, 2, 306, 80]]) { c.rect(x, y, w, h, '6'); c.hline(x + 6, y - 1, w - 14, '5'); } }
    if (time === 'dawn') { halo(c, 330, 176, 150, ['5', '6', '7'], 0.8, (i, j) => c.is(i, j, '3456')); c.circ(330, 176, 34, '7'); c.circ(330, 176, 30, '8'); c.circ(330, 175, 22, 'W'); }
    const r2 = c.rng(time === 'night' ? 31 : 12);
    const [hi, mid, lo] = time === 'night' ? ['34', '23', '12'] : time === 'dawn' ? ['76', '65', '54'] : ['54', '43', '32'];
    if (time !== 'night') for (const [y, x, w] of [[34, 40, 90], [52, 210, 120], [20, 400, 110], [70, -40, 80], [66, 470, 60]]) { c.hline(x, y, w, hi[1]); c.hline(x + 10, y + 1, w - 24, hi[0]); c.hline(x + 22, y - 1, w - 50, hi[1]); }
    bank(c, puffs(r2, -90, 580, 160, [8, 17], 14), 216, hi[0], hi[1]);
    bank(c, puffs(r2, -90, 580, 182, [9, 18], 9), 216, mid[0], mid[1]);
    bank(c, puffs(r2, -90, 580, 200, [8, 15], 5), 270, lo[0], lo[1]);
  }));

  // the old town on the hills behind
  scene(`lecture_far_${time}`, { w: 640, h: 150 }, layer('all', { x: 0, y: 20 }, (c) => {
    const hill = (x) => 74 - Math.sin((x / 640) * TAU * 2) * 13 - Math.sin((x / 640) * TAU * 5 + 1) * 5;
    const spire = (x, y, w, h) => { c.poly([x, y, x + w / 2, y - h, x + w, y], 'a'); c.line(x, y - 1, x + w / 2 - 1, y - h, 'A'); };
    const block = (x, w, h, roof) => { const y = Math.round(hill(x + w / 2) - h); c.rect(x, y, w, h + 30, 'a'); c.vline(x, y, h + 20, 'A'); if (roof === 1) spire(x - 1, y, w + 2, w * 0.9); if (roof === 2) { c.circ(x + (w >> 1), y, w >> 1, 'a'); c.vline(x + (w >> 1), y - (w >> 1) - 5, 6, 'a'); } if (roof === 3) for (let i = 0; i < w; i += 5) c.rect(x + i, y - 3, 3, 3, 'a'); for (let j = y + 5; j < y + h - 2; j += 7) for (let i = x + 3; i < x + w - 3; i += 5) if ((i * 7 + j * 3) % 5 < 2) c.rect(i, j, 2, 3, 'y'); return y; };
    for (const [x, w, h, r] of [[24, 18, 26, 3], [44, 26, 18, 0], [72, 10, 40, 1], [86, 24, 22, 3], [150, 20, 20, 1], [172, 30, 14, 0], [206, 22, 26, 2], [300, 14, 22, 1], [318, 34, 16, 3], [354, 12, 34, 1], [440, 24, 18, 0], [468, 16, 30, 3], [540, 28, 20, 2], [572, 12, 28, 1], [588, 24, 14, 3]]) block(x, w, h, r);
    // the clock tower, one minute to nine as ever
    const y = Math.round(hill(400) - 60); c.rect(390, y, 20, 90, 'a'); c.vline(390, y, 80, 'A'); c.rect(387, y - 2, 26, 3, 'A'); spire(389, y - 2, 22, 24); c.circ(400, y + 13, 8, 'A'); c.circ(400, y + 13, 7, 'y'); c.circ(400, y + 12, 5, 'Y'); c.vline(400, y + 7, 6, 'b'); c.line(400, y + 13, 396, y + 14, 'b');
    for (let x = 0; x < 640; x += 1) { const h = Math.round(hill(x)); c.vline(x, h, 130 - h, 'b'); c.px(x, h, 'B'); c.px(x, h + 1, 'B'); const n = Math.round(hill(x + 200) * 0.6 + 58 + Math.sin((x / 640) * TAU * 9) * 2); for (let j = h + 2; j < n; j += 1) if ((BAYER[j & 3][x & 3] + 0.5) / 16 < 0.35 - (j - h) / 60) c.px(x, j, 'B'); }
    const r = c.rng(4); for (let i = 0; i < 46; i += 1) { const x = Math.round(r() * 640); const s = 3 + Math.floor(r() * 4); wrap(x, (q) => { const h = Math.round(hill(x)) + 6 + Math.floor((i % 5) * 7); c.circ(q, h, s, 'c'); c.circ(q - 1, h - 1, s - 1, 'b'); c.px(q - 2, h - s + 1, 'B'); }); }
  }));

  // the campus: a library, the great hall, the halls of residence, trees between
  scene(`lecture_campus_${time}`, { w: 640, h: 150 }, (c) => {
    const G0 = 150;
    const wall = (x, w, h) => { c.rect(x, G0 - h, w, h, 'c'); c.rect(x, G0 - h, Math.round(w * 0.55), h, 'C'); c.vline(x, G0 - h, h, 'D'); };
    const arch = (x, y, w, h, lit) => { c.rect(x, y, w, h, 'e'); c.hline(x + 1, y - 1, w - 2, 'e'); if (lit) { c.rect(x + 1, y + 1, w - 2, h - 2, 'y'); c.rect(x + 1, y + Math.round(h * 0.4), w - 2, Math.round(h * 0.4), 'Y'); c.vline(x + (w >> 1), y, h, 'e'); c.hline(x, y + (h >> 1), w, 'e'); } };
    // the library
    wall(18, 150, 84); c.poly([10, G0 - 84, 93, G0 - 116, 176, G0 - 84], 'c'); c.poly([18, G0 - 86, 93, G0 - 113, 100, G0 - 86], 'C'); c.line(10, G0 - 85, 93, G0 - 117, 'D'); c.line(93, G0 - 117, 176, G0 - 85, 'D'); c.rect(12, G0 - 84, 162, 5, 'D'); c.rect(12, G0 - 80, 162, 2, 'e'); c.circ(93, G0 - 96, 7, 'e'); c.circ(93, G0 - 96, 5, 'y'); c.circ(93, G0 - 96, 3, 'Y');
    for (const x of [30, 78, 126]) arch(x, G0 - 64, 14, 40, x !== 126);
    for (let x = 18; x < 168; x += 24) { c.rect(x, G0 - 78, 9, 70, 'C'); c.vline(x, G0 - 78, 70, 'D'); c.vline(x + 1, G0 - 78, 70, 'D'); c.vline(x + 8, G0 - 78, 70, 'e'); c.rect(x - 1, G0 - 79, 11, 3, 'D'); } c.rect(8, G0 - 9, 170, 9, 'C'); c.hline(8, G0 - 9, 170, 'D');
    c.text(93, G0 - 91 + 6, '', 'Y', { align: 'c' });
    // the great hall, with its rose window
    wall(236, 118, 66); c.poly([228, G0 - 66, 252, G0 - 98, 338, G0 - 98, 362, G0 - 66], 'c'); c.poly([228, G0 - 66, 252, G0 - 98, 274, G0 - 98, 256, G0 - 66], 'C'); c.line(228, G0 - 67, 252, G0 - 99, 'D'); c.hline(252, G0 - 99, 86, 'D'); for (let x = 256; x < 340; x += 9) c.line(x, G0 - 97, x - 5, G0 - 67, 'e');
    for (const x of [244, 262, 318, 336]) arch(x, G0 - 54, 10, 36, x !== 262); c.poly([276, G0, 276, G0 - 78, 295, G0 - 104, 314, G0 - 78, 314, G0], 'e'); c.poly([278, G0, 278, G0 - 77, 295, G0 - 101, 312, G0 - 77, 312, G0], 'C'); c.line(277, G0 - 78, 295, G0 - 103, 'D'); c.circ(295, G0 - 66, 11, 'e'); c.circ(295, G0 - 66, 9, 'y'); for (let i = 0; i < 6; i += 1) { const a = (i / 6) * TAU; c.line(295, G0 - 66, 295 + Math.cos(a) * 9, G0 - 66 + Math.sin(a) * 9, 'e'); } c.circ(295, G0 - 66, 3, 'Y'); c.rect(286, G0 - 34, 18, 34, 'e'); c.rect(288, G0 - 36, 14, 3, 'e'); c.rect(289, G0 - 31, 12, 31, 'y'); c.rect(292, G0 - 28, 6, 28, 'Y');
    // the halls of residence
    for (const [x, w, h, seed] of [[430, 70, 102, 5], [500, 56, 84, 8], [556, 40, 70, 2]]) { wall(x, w, h); c.rect(x - 2, G0 - h - 3, w + 4, 4, 'D'); c.hline(x - 2, G0 - h + 1, w + 4, 'e'); const r = c.rng(seed); for (let j = G0 - h + 8; j < G0 - 22; j += 13) for (let i = x + 6; i < x + w - 8; i += 11) { c.rect(i, j, 6, 8, 'e'); const v = r(); if (v < 0.42) { c.rect(i, j, 6, 8, 'y'); c.rect(i, j + 1, 6, 4, 'Y'); if (v < 0.1) { c.rect(i + 1, j + 3, 2, 5, 'e'); c.circ(i + 2, j + 3, 1, 'e'); } else c.vline(i + 3, j, 8, 'y'); } } }
    c.rect(452, G0 - 116, 10, 14, 'c'); c.vline(452, G0 - 116, 14, 'D'); c.vline(528, G0 - 100, 14, 'c'); c.hline(522, G0 - 98, 13, 'c'); c.hline(524, G0 - 95, 9, 'c');
    // trees
    const r = c.rng(17); for (const [x, s] of [[4, 15], [196, 18], [214, 14], [378, 17], [402, 20], [418, 13], [614, 18], [634, 14]]) wrap(x, (q) => { c.rect(q - 2, G0 - 30, 4, 30, 'e'); for (const [a, b, m] of [[0, -s * 2.2, 1], [-s * 0.7, -s * 1.7, 0.8], [s * 0.7, -s * 1.7, 0.8], [0, -s * 1.4, 0.9]]) c.circ(Math.round(q + a), Math.round(G0 + b - 6), Math.round(s * m), 'e'); for (const [a, b, m] of [[-2, -s * 2.3, 0.8], [-s * 0.8, -s * 1.8, 0.6]]) c.circ(Math.round(q + a), Math.round(G0 + b - 7), Math.round(s * m), 'E'); });
    void r;
  });

  // the hedge, the railings and the lamps along the path
  scene(`lecture_near_${time}`, { w: 640, h: 76 }, (c) => {
    const r = c.rng(23);
    for (let x = 0; x < 640; x += 10) { const s = 9 + Math.floor(r() * 4); wrap(x, (q) => c.circ(q, 68, s, 'e')); }
    for (let x = 0; x < 640; x += 10) wrap(x, (q) => c.circ(q - 2, 66 - (x % 3), 6, 'E')); c.rect(0, 61, 640, 15, 'e');
    for (let i = 0; i < 300; i += 1) { const [x, y] = [Math.floor(r() * 640), 56 + Math.floor(r() * 16)]; if (c.is(x, y, 'eE')) c.px(x, y, r() < 0.12 ? 'l' : 'F'); }
    for (let x = 6; x < 640; x += 12) { c.vline(x, 50, 26, 'k'); c.vline(x + 1, 51, 25, 'F'); c.px(x, 49, 'k'); c.px(x, 48, 'L'); } c.hline(0, 54, 640, 'k'); c.hline(0, 55, 640, 'F'); c.hline(0, 72, 640, 'k');
    for (const x of [90, 303, 516]) { c.rect(x - 1, 14, 4, 62, 'k'); c.vline(x, 16, 60, 'F'); c.poly([x - 6, 14, x - 3, 3, x + 5, 3, x + 8, 14], 'k'); c.rect(x - 2, 5, 6, 8, 'y'); c.rect(x - 1, 6, 4, 5, 'Y'); c.hline(x - 4, 2, 10, 'k'); c.px(x + 1, 0, 'k'); c.px(x + 1, 1, 'k'); c.rect(x - 4, 70, 10, 6, 'k'); }
  });

  // the path itself: the top row is what Kip runs on
  scene(`lecture_path_${time}`, { w: 640, h: 66 }, (c) => {
    c.rect(0, 0, 640, 66, 'p'); c.hline(0, 0, 640, 'l'); c.hline(0, 1, 640, 'L'); c.rect(0, 2, 640, 2, 'P'); c.hline(0, 4, 640, 'q');
    for (let row = 0, y = 5; y < 66; row += 1) { const h = 7 + row * 2; const w = [32, 40, 64, 64, 80][row % 5]; for (let x = (row % 2) * (w >> 1); x < 640 + w; x += w) { c.vline(x % 640, y, h, 'q'); c.hline((x + 2) % 640, y, Math.min(w - 5, 640 - ((x + 2) % 640)), 'P'); } y += h; c.hline(0, y - 1, 640, 'q'); }
    const r = c.rng(8); for (let i = 0; i < 90; i += 1) { const [x, y] = [Math.floor(r() * 630), 6 + Math.floor(r() * 56)]; c.hline(x, y, 1 + Math.floor(r() * 4), r() < 0.5 ? 'q' : 'P'); }
    for (const x of [70, 214, 388, 560]) { c.line(x, 20, x + 6, 26, 'K'); c.line(x + 6, 26, x + 4, 32, 'K'); c.line(x + 6, 26, x + 13, 29, 'K'); }
    for (const [x, y] of [[36, 12], [150, 34], [270, 14], [330, 46], [470, 18], [600, 38]]) { c.poly([x, y, x + 4, y - 2, x + 8, y + 1, x + 4, y + 3], 'q'); c.line(x, y, x + 8, y + 1, 'l'); }
  });
}

// ---------------------------------------------------------------- what is in the way: cells of 44 x 44, standing on row 42
pal({
  k: '#0a0716', r: '#d8434a', R: '#8f2338', q: '#ff8a70', b: '#2f6fb8', B: '#1c3f78', n: '#7cc0f5', g: '#3f9a5b', G: '#235c3c', l: '#9be07c', y: '#ffcf4a', Y: '#fff1b8', o: '#f08a2c', O: '#a8501a', w: '#fff6e0', W: '#ffffff', x: '#d8cbb0', X: '#8f8272', t: '#3aa39a', T: '#1d5f63', p: '#8a4fb0', P: '#54296f', s: '#b8c4d8', S: '#6f7c98', d: '#3a4258', c: '#7a4a2e', C: '#4c2a1c',
});
const CELL = 44;
const slab = (c, x, y, w, h, body, dark, lit, ink = 'Y') => { c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, body); c.hline(x + 1, y + 1, w - 2, lit); c.hline(x + 1, y + h - 2, w - 2, dark); c.rect(x + 3, y + 2, 1, h - 4, ink); c.rect(x + w - 4, y + 2, 1, h - 4, ink); };
scene('lecture_things', { w: CELL * 14, h: CELL }, (c) => {
  const at = (i, f) => f(i * CELL + 22);
  // small: a pile of books, a backpack, a cone
  at(0, (x) => { slab(c, x - 7, 36, 15, 7, 'b', 'B', 'n'); slab(c, x - 6, 30, 14, 7, 'r', 'R', 'q'); slab(c, x - 7, 24, 13, 7, 'g', 'G', 'l'); slab(c, x - 5, 18, 13, 7, 'y', 'O', 'Y', 'R'); c.poly([x - 6, 18, x + 1, 14, x + 8, 18], 'k'); c.poly([x - 4, 17, x + 1, 15, x + 6, 17], 'w'); });
  at(1, (x) => { c.rect(x - 3, 13, 7, 4, 'k'); c.rect(x - 2, 14, 5, 3, 'T'); rr(c, x - 8, 15, 16, 28, 5, 'k'); rr(c, x - 7, 16, 14, 26, 4, 't'); c.rect(x + 3, 18, 3, 22, 'T'); c.rect(x - 6, 18, 2, 16, 'l'); rr(c, x - 5, 27, 11, 13, 2, 'k'); rr(c, x - 4, 28, 9, 11, 2, 'y'); c.hline(x - 4, 31, 9, 'O'); c.px(x, 32, 'O'); c.px(x, 33, 'O'); c.hline(x - 5, 23, 10, 'k'); c.px(x + 4, 24, 'Y'); c.px(x + 4, 25, 'Y'); });
  at(2, (x) => { c.poly([x - 3, 14, x + 3, 14, x + 7, 39, x - 7, 39], 'k'); c.poly([x - 2, 15, x + 2, 15, x + 6, 39, x - 6, 39], 'o'); c.poly([x - 3, 21, x + 3, 21, x + 4, 26, x - 4, 26], 'W'); c.poly([x - 5, 31, x + 5, 31, x + 5, 36, x - 5, 36], 'W'); c.line(x + 2, 16, x + 5, 38, 'O'); c.rect(x - 8, 38, 16, 5, 'k'); c.rect(x - 7, 39, 14, 3, 'o'); c.hline(x - 7, 39, 14, 'y'); });
  // tall: a stack of books, a wet floor sign, a suitcase on wheels
  at(3, (x) => { const rows = [['p', 'P', 'n'], ['o', 'O', 'y'], ['b', 'B', 'n'], ['r', 'R', 'q'], ['g', 'G', 'l'], ['t', 'T', 'l']]; rows.forEach((m, i) => slab(c, x - 10 + [0, 1, -1, 1, 0, 2][i], 36 - i * 6, 20 - (i % 3), 7, ...m)); c.rect(x + 1, 2, 5, 6, 'k'); c.rect(x + 2, 1, 3, 5, 'r'); c.px(x + 3, 0, 'g'); });
  at(4, (x) => { c.poly([x - 7, 3, x + 7, 3, x + 11, 43, x - 11, 43], 'k'); c.poly([x - 6, 4, x + 6, 4, x + 9, 42, x - 9, 42], 'y'); c.line(x + 6, 5, x + 9, 41, 'o'); c.line(x - 6, 5, x - 9, 41, 'Y'); c.poly([x - 5, 42, x - 3, 36, x + 3, 36, x + 5, 42], 'k'); c.rect(x - 2, 6, 5, 2, 'k'); c.circ(x + 1, 13, 2, 'k'); c.line(x, 16, x - 3, 21, 'k', 2); c.line(x - 1, 17, x + 5, 18, 'k'); c.line(x - 3, 21, x + 4, 23, 'k', 2); c.line(x + 4, 23, x + 5, 19, 'k'); c.hline(x - 6, 27, 4, 'b'); c.hline(x - 1, 28, 6, 'b'); c.text(x, 30, 'WET', 'R', { align: 'c' }); });
  at(5, (x) => { c.rect(x - 5, 1, 11, 2, 'k'); c.vline(x - 4, 2, 12, 'k'); c.vline(x + 4, 2, 12, 'k'); c.vline(x - 3, 3, 10, 's'); c.vline(x + 3, 3, 10, 'S'); rr(c, x - 10, 11, 20, 29, 4, 'k'); rr(c, x - 9, 12, 18, 27, 3, 'r'); c.rect(x + 4, 14, 4, 23, 'R'); c.vline(x - 8, 15, 20, 'q'); for (const q of [-4, 1]) c.vline(x + q, 14, 23, 'R'); c.rect(x - 7, 19, 8, 6, 'k'); c.rect(x - 6, 20, 6, 4, 'w'); c.px(x - 5, 21, 'b'); c.hline(x - 5, 22, 4, 'b'); for (const q of [-7, 4]) { c.circ(x + q + 1, 41, 2, 'k'); c.px(x + q + 1, 41, 's'); } });
  // flyers, their middle on row 26: a paper plane and a goose with somewhere to be
  for (const f of [0, 1]) at(6 + f, (x) => { const d = f ? 1 : 0; c.poly([x + 18, 24 + d, x - 17, 13 - d, x - 7, 31 + d], 'k'); c.poly([x + 15, 24 + d, x - 15, 14 - d, x - 1, 26 + d], 'W'); c.poly([x - 15, 15 - d, x - 1, 26 + d, x - 7, 30 + d], 's'); c.poly([x + 6, 25 + d, x - 1, 26 + d, x + 2, 32 + d], 'k'); c.poly([x + 4, 26 + d, x - 1, 26 + d, x + 1, 30 + d], 'S'); for (let i = 0; i < 4; i += 1) c.px(x + 3 - i * 4, 22 - i + d, 'n'); });
  for (const f of [0, 1]) at(8 + f, (x) => {
    c.line(x - 6, 24, x - 14, 21, 'k', 5); c.circ(x - 15, 21, 4, 'k'); c.ellipse(x + 3, 26, 12, 7, 'k'); c.poly([x + 12, 22, x + 20, 19, x + 18, 28, x + 12, 30], 'k'); // outline
    c.ellipse(x + 3, 26, 11, 6, 'x'); c.ellipse(x + 2, 24, 9, 3, 'w'); c.poly([x + 12, 23, x + 18, 21, x + 16, 27, x + 12, 28], 'X'); c.line(x - 5, 24, x - 13, 21, 'd', 3); c.circ(x - 15, 21, 3, 'd'); c.rect(x - 16, 22, 3, 2, 'W'); c.px(x - 16, 20, 'W'); c.poly([x - 18, 20, x - 22, 23, x - 18, 24], 'k'); c.hline(x - 21, 22, 3, 'o'); c.hline(x - 20, 23, 2, 'O');
    if (f) { c.poly([x - 3, 24, x + 9, 24, x + 13, 8, x + 5, 10], 'k'); c.poly([x - 1, 23, x + 8, 23, x + 11, 10, x + 5, 12], 'X'); c.line(x, 22, x + 5, 12, 'x'); } else { c.poly([x - 3, 24, x + 9, 24, x + 14, 41, x + 6, 39], 'k'); c.poly([x - 1, 25, x + 8, 25, x + 12, 39, x + 6, 37], 'X'); c.line(x + 1, 27, x + 6, 36, 'x'); }
  });
  // a sheet of notes turning over, and the thermos
  for (const [i, w] of [[10, 9], [11, 5], [12, 2]]) at(i, (x) => { c.rect(x - (w >> 1) - 1, 16, w + 2, 13, 'k'); c.rect(x - (w >> 1), 17, w, 11, 'W'); c.vline(x - (w >> 1) + w - 1, 17, 11, 'x'); if (w > 4) for (const y of [19, 21, 23, 25]) c.hline(x - (w >> 1) + 1, y, w - 3 - (y % 3), y === 19 ? 'r' : 'b'); });
  at(13, (x) => { rr(c, x - 6, 10, 12, 24, 3, 'k'); rr(c, x - 5, 11, 10, 22, 2, 'T'); c.rect(x - 4, 17, 3, 14, 't'); c.rect(x - 5, 11, 10, 5, 's'); c.hline(x - 4, 11, 8, 'W'); c.rect(x - 5, 21, 10, 5, 'y'); c.hline(x - 5, 25, 10, 'o'); c.rect(x + 6, 18, 3, 9, 'k'); c.rect(x + 6, 20, 2, 5, 't'); c.px(x - 2, 7, 'W'); c.px(x + 1, 5, 'W'); c.px(x - 1, 4, 's'); });
});
for (const time of Object.keys(TIMES)) scene(`_pv_run_${time}`, { w: 480, h: 270 }, stamp(`lecture_sky_${time}`, -80, -90), stamp(`lecture_far_${time}`, -60, 64), stamp(`lecture_campus_${time}`, -40, 62), stamp(`lecture_near_${time}`, -20, 138), stamp(`lecture_path_${time}`, 0, 212));
scene('pv_run', { w: 480, h: 860 }, ...Object.keys(TIMES).map((t, i) => stamp(`_pv_run_${t}`, 0, i * 272)), stamp('lecture_things', -130, 816));
scene('pv_things', { w: CELL * 14, h: CELL + 4 }, layer('bg', (c) => c.rect(0, 0, 640, 60, '#4e3667')), stamp('lecture_things', 0, 2));
