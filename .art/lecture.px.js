// Late to Lecture: dusk over the campus. The clock on the hill says one minute to nine.
pal({
  k: '#0a0716', K: '#140e27', j: '#1e1539', b: '#2a1b50', c: '#3d2569', d: '#67348a', D: '#9a479b',
  0: '#130e2c', 1: '#1e1747', 2: '#33206a', 3: '#552988', 4: '#872f93', 5: '#bf3d8b', 6: '#ec5f72', 7: '#ff8d5e', 8: '#ffc06a', 9: '#ffe7a6', W: '#fff6e0',
  y: '#ffd36b', o: '#ff9a4a',
});
ramps('kKjbcdD', '0123456789W');

scene('title_lecture_sky', { ...SCENE }, layer('all', VIEW, (c) => {
  c.grad(-80, -90, 640, 296, '00011223345678', 'v', 0.95);
  const rng = c.rng(5);
  for (let i = 0; i < 190; i += 1) { const y = Math.round(-88 + rng() ** 1.5 * 150); c.px(Math.round(-80 + rng() * 640), y, rng() < 0.16 ? 'W' : y > 20 ? '4' : '3'); }
  for (const [x, y] of [[60, 24], [196, 12], [438, 20], [310, 30], [-30, 8], [520, 34]]) { c.hline(x - 1, y, 3, '5'); c.vline(x, y - 1, 3, '5'); c.px(x, y, 'W'); }
  // the sun, half gone, cut by thin bands of cloud
  c.circ(196, 134, 41, '7'); c.circ(196, 134, 38, '8'); c.circ(196, 134, 34, '9'); c.circ(196, 133, 26, 'W');
  for (const [y, h, x, w] of [[118, 1, 176, 58], [127, 2, 158, 52], [138, 2, 170, 70]]) { c.rect(x, y, w, h, '7'); c.hline(x + 6, y - 1, w - 14, '6'); }
  // three banks of cloud, the near one darkest
  const r2 = c.rng(11);
  bank(c, puffs(r2, -90, 580, 150, [9, 19], 12), 206, '6', '5');
  bank(c, [[330, 128, 15], [346, 118, 20], [366, 124, 17], [386, 112, 24], [412, 120, 21], [436, 110, 26], [464, 118, 22], [490, 108, 27], [520, 116, 24], [548, 110, 22]], 206, '6', '4');
  bank(c, puffs(r2, -90, 580, 174, [11, 22], 9), 206, '5', '4');
  bank(c, [[-84, 128, 24], [-58, 138, 21], [-34, 132, 19], [-14, 146, 20], [10, 152, 17], [30, 160, 15], [50, 168, 13]], 206, '5', '3');
  bank(c, puffs(r2, -90, 580, 192, [9, 17], 5), 206, '4', '3');
  // the lake in front of it all
  c.grad(-80, 200, 640, 72, '65443221', 'v', 0.8);
  c.hline(-80, 200, 640, '8');
  shimmer(c, -80, 201, 640, 56, '5566', 3, 0.8);
  shimmer(c, 126, 201, 140, 44, '789W', 8, 1.2);
  shimmer(c, 166, 201, 66, 62, '89W', 9, 1);
}));

// ---- the hill, the college and the clock tower: glued to the right edge
const COLLEGE = { w: 330, h: 360 };
scene('title_lecture_hill', { ...COLLEGE }, layer('all', { x: 0, y: 90 }, (c) => {
  const wall = (x, y, w, h) => { c.rect(x, y, w, h, 'b'); c.rect(x + Math.ceil(w * 0.6), y, Math.floor(w * 0.4), h, 'j'); c.vline(x, y, h, 'd'); };
  const pane = (x, y, h, lit = 'y') => { c.rect(x, y, 3, h, lit); c.px(x + 1, y - 1, lit); c.px(x, y + h - 1, 'o'); c.px(x + 1, y + h - 1, 'o'); c.px(x + 2, y + h - 1, 'o'); };
  const spire = (x, y, w, h) => { c.poly([x, y, x + w / 2, y - h, x + w, y], 'j'); c.poly([x, y, x + w / 2, y - h, x + w * 0.45, y], 'c'); c.line(x, y - 1, x + w / 2 - 1, y - h, 'D'); c.vline(Math.round(x + w / 2), y - h - 5, 6, 'c'); };
  // the ground it stands on
  c.poly([54, 270, 84, 236, 112, 214, 138, 190, 158, 178, 330, 166, 330, 270], 'K');
  c.poly([84, 236, 112, 214, 138, 190, 158, 178, 170, 178, 150, 196, 128, 220, 104, 240, 80, 262], 'j');
  c.line(84, 236, 112, 214, 'c'); c.line(112, 214, 138, 190, 'c'); c.line(138, 190, 158, 178, 'd');
  // far wings
  wall(262, 128, 68, 44); for (let x = 268; x < 326; x += 11) { pane(x, 138, 7); pane(x, 153, 7, x % 3 ? 'o' : 'y'); }
  for (let x = 262; x < 330; x += 6) c.rect(x, 125, 3, 3, 'c');
  spire(290, 126, 20, 26);
  // the great hall
  wall(160, 140, 60, 38); c.poly([156, 141, 176, 118, 208, 118, 224, 141], 'K'); c.poly([156, 141, 176, 118, 184, 118, 170, 141], 'c'); c.line(156, 140, 176, 118, 'D'); c.hline(176, 118, 32, 'd');
  for (const x of [166, 176, 186, 196, 206]) pane(x, 150, 12);
  c.rect(190, 106, 7, 13, 'j'); c.vline(190, 106, 13, 'd'); c.hline(189, 105, 9, 'd');
  for (const x of [158, 218]) { c.rect(x, 134, 5, 44, 'j'); c.vline(x, 134, 44, 'd'); spire(x - 1, 135, 7, 13); }
  // the tower
  const T = 222; const TW = 48;
  wall(T, 58, TW, 116);
  c.rect(T + 8, 58, 1, 116, 'c'); c.rect(T + TW - 9, 58, 1, 116, 'K');
  for (const [x, dark] of [[T - 5, 0], [T + TW - 3, 1]]) { c.rect(x, 68, 8, 108, dark ? 'K' : 'c'); c.vline(x, 68, 108, dark ? 'j' : 'D'); for (const y of [92, 120, 148]) { c.hline(x - 1, y, 10, dark ? 'j' : 'd'); c.hline(x - 1, y + 1, 10, 'K'); } spire(x - 1, 69, 10, 24); }
  c.rect(T - 6, 56, TW + 12, 5, 'c'); c.hline(T - 6, 56, TW + 12, 'D'); c.hline(T - 6, 61, TW + 12, 'K');
  for (let x = T - 5; x < T + TW + 6; x += 7) { c.rect(x, 52, 4, 4, 'c'); c.vline(x, 52, 4, 'd'); }
  // belfry and roof
  wall(T + 9, 34, TW - 18, 22); for (const x of [T + 14, T + 23, T + 32]) { c.rect(x, 41, 5, 14, 'k'); c.px(x + 1, 40, 'k'); c.px(x + 2, 39, 'k'); c.px(x + 3, 40, 'k'); c.rect(x + 1, 47, 3, 8, 'o'); c.rect(x + 1, 50, 3, 5, 'y'); }
  c.hline(T + 7, 33, TW - 14, 'D'); c.rect(T + 7, 34, TW - 14, 2, 'c');
  spire(T + 7, 33, TW - 14, 28); spire(T + 6, 37, 6, 13); spire(T + TW - 12, 37, 6, 13);
  // the clock: painted without hands, the game moves them
  c.circ(T + 24, 84, 21, 'k'); c.circ(T + 24, 84, 20, 'D'); c.circ(T + 24, 84, 18, 'o'); c.circ(T + 24, 84, 17, 'y'); c.circ(T + 24, 83, 15, '9'); c.circ(T + 23, 82, 10, 'W');
  for (let i = 0; i < 12; i += 1) { const a = (i / 12) * TAU; const long = i % 3 ? 1 : 3; for (let q = 0; q < long; q += 1) c.px(Math.round(T + 24 + Math.sin(a) * (15 - q)), Math.round(84 - Math.cos(a) * (15 - q)), 'c'); }
  // stonework and windows below it
  for (let y = 116, i = 0; y < 172; y += 7, i += 1) for (let x = T + 10 + (i % 2) * 5; x < T + TW - 10; x += 11) c.hline(x, y, 4, x > T + 28 ? 'K' : 'c');
  c.rect(T - 4, 109, TW + 8, 3, 'c'); c.hline(T - 4, 109, TW + 8, 'D'); c.hline(T - 4, 112, TW + 8, 'K');
  for (const y of [120]) for (const x of [T + 14, T + 23, T + 32]) pane(x, y, 9);
  c.rect(T + 15, 148, 18, 26, 'k'); c.rect(T + 16, 146, 16, 3, 'k'); c.rect(T + 18, 144, 12, 3, 'k'); c.rect(T + 18, 150, 12, 24, 'o'); c.rect(T + 20, 148, 8, 26, 'y'); c.rect(T + 22, 152, 4, 22, '9');
  // rocks, trees round the walls
  for (const [x, y, r] of [[152, 180, 6], [158, 176, 5], [212, 176, 5], [278, 172, 8], [292, 170, 7], [306, 171, 9], [322, 168, 8]]) { c.circ(x, y, r, 'j'); c.circ(x + 1, y + 2, r, 'K'); }
  // the path, zigzagging down to the reader
  const lane = (pts) => { for (let i = 0; i < pts.length - 1; i += 1) { const [x0, y0, w0] = pts[i]; const [x1, y1, w1] = pts[i + 1]; c.poly([x0, y0, x0, y0 + w0 + 1, x1, y1 + w1 + 1, x1, y1], '4'); c.poly([x0, y0, x0, y0 + w0 * 0.45, x1, y1 + w1 * 0.45, x1, y1], '5'); c.line(x0, y0, x1, y1, '7'); } };
  lane([[245, 173, 2], [262, 180, 3], [252, 184, 4], [188, 189, 4]]);
  lane([[188, 189, 4], [172, 193, 5], [186, 198, 5], [268, 206, 6]]);
  lane([[268, 206, 6], [290, 213, 7], [264, 220, 8], [156, 226, 8]]);
  lane([[156, 226, 8], [132, 233, 9], [160, 242, 10], [252, 256, 12], [330, 268, 14]]);
  for (const [x, y] of [[176, 183], [262, 198], [160, 216], [288, 230], [200, 236]]) { c.vline(x, y, 9, 'k'); c.rect(x - 1, y - 3, 3, 3, 'y'); c.px(x, y - 3, 'W'); c.hline(x - 1, y - 4, 3, 'k'); }
}, ));

// ---- the near ground, a palm and the campus gate: glued to the left edge
scene('title_lecture_near', { w: 360, h: 360 }, layer('all', { x: 80, y: 90 }, (c) => {
  const rng = c.rng(3);
  c.poly([-80, 188, -20, 192, 60, 197, 120, 201, 160, 208, 190, 220, 214, 238, 236, 256, 252, 270, -80, 270], 'k');
  c.poly([-80, 188, -20, 192, 60, 197, 120, 201, 160, 208, 190, 220, 214, 238, 236, 256, 230, 256, 208, 240, 186, 223, 158, 211, 120, 204, 60, 200, -20, 195, -80, 191], 'j');
  c.line(60, 196, 120, 200, 'd'); c.line(120, 200, 160, 207, 'D'); c.line(160, 207, 190, 219, 'D'); c.line(190, 219, 214, 237, 'd');
  for (let i = 0; i < 90; i += 1) { const x = Math.round(-78 + rng() * 270); const y = x < 120 ? 193 + (x + 80) * 0.045 : 201 + (x - 120) * 0.24; const h = 2 + Math.floor(rng() * 5); c.line(x, Math.round(y) + 1, x + Math.round((rng() - 0.4) * 4), Math.round(y) - h, rng() < 0.3 ? 'j' : 'k'); }
  // palm: a leaning trunk that leaves the picture, and fronds over the corner
  for (let y = 270; y > 26; y -= 1) { const u = (270 - y) / 244; const x = Math.round(-22 + Math.sin(u * 1.9) * 40 + u * 6); const w = Math.round(15 - u * 6); c.hline(x - (w >> 1), y, w, 'k'); if (y % 9 < 2) c.hline(x - (w >> 1) - 1, y, w + 2, 'K'); c.px(x + (w >> 1) - 1, y, y % 9 < 2 ? 'd' : 'j'); }
  const frond = (a, len, bend) => { let [x, y] = [22, 24]; let dir = a; for (let i = 0; i < len; i += 1) { x += Math.cos(dir); y += Math.sin(dir); dir += bend; const leaf = Math.sin((i / len) ** 0.8 * Math.PI) * 15; const n = dir + Math.PI / 2; if (i % 2 === 0) { c.line(x, y, x + Math.cos(n - 0.5) * leaf, y + Math.sin(n - 0.5) * leaf + leaf * 0.35, 'k', 2); c.line(x, y, x - Math.cos(n + 0.5) * leaf * 0.7, y - Math.sin(n + 0.5) * leaf * 0.5, 'k', 2); } c.circ(x, y, 1, 'k'); if (i > 8 && i % 2) c.px(x, y - 1, 'c'); } };
  for (const [a, len, bend] of [[-0.5, 88, 0.0165], [0.05, 78, 0.017], [0.55, 58, 0.016], [3.5, 88, -0.0145], [3, 78, -0.015], [2.5, 58, -0.014], [-1.15, 60, 0.022], [-2, 60, -0.022]]) frond(a, len, bend);
}));
scene('_pv_lecture', { w: 480, h: 270 }, stamp('title_lecture_sky', -80, -90), stamp('title_lecture_hill', 150, -90), stamp('title_lecture_near', -80, -90));
scene('pv_lecture', { w: 480, h: 270 }, stamp('_pv_lecture', 0, 0));

// LATE TO / LECTURE: leaning into the run, with speed lines off its back
scene('logo_lecture', { w: 252, h: 74 }, (c) => {
  const px = wordPixels(c, 'LECTURE', { W: 26, H: 40, T: 9, gap: 3, slant: 0.28 });
  const x = 30; const y = 22;
  for (const [j, len, col] of [[4, 20, '6'], [9, 12, '5'], [15, 27, '7'], [21, 16, '6'], [27, 30, '7'], [33, 14, '5'], [38, 24, '6']]) { const sx = x + Math.round((40 - j) * 0.28) - len - 1; c.rect(sx - 1, y + j - 1, len + 3, 4, 'k'); c.rect(sx, y + j, len + 2, 2, col); }
  paintWord(c, px, x, y, { bands: 'WW998877', lit: 'W', low: '6', block: ['2', '4'], deep: 6, dir: -1 });
  kicker(c, 'LATE TO', 142, 4, { face: '9', lit: 'W', bar: '6', reach: 90 });
});
