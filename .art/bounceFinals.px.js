// Bounce Back: the three last bosses. The jealous moon and sheep 999,999 on the wall, 84 x 84 each (middle at 42, 42):
// calm, calm with a blink, at their trick, hit. Kip draws himself, so he only has a shape, a mark and a stand-in here.
pal(NIGHT);
const LAST = 84;
/** A smooth way through points, as [x, y, how far along]. */
const trail = (pts, steps = 24) => { const out = []; let far = 0; for (let k = 0; k < pts.length - 1; k += 1) { const [a, b, d, e] = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]]; for (let i = k ? 1 : 0; i <= steps; i += 1) { const t = i / steps; const at = (n) => 0.5 * (2 * b[n] + (d[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * t * t + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * t ** 3); const [x, y] = [at(0), at(1)]; if (out.length) far += Math.hypot(x - out[out.length - 1][0], y - out[out.length - 1][1]); out.push([x, y, far]); } } return out; };
/** A soft tube along a way: size(u) is its radius, tone(far, light, u) its colour, floor the first row it may not reach. Lit from the upper left. */
const tube = (c, pts, size, tone, floor = 9999) => {
  const way = trail(pts); const all = way[way.length - 1][2]; const m = Math.max(size(0), size(1)) + 2; const [xs, ys] = [way.map((p) => p[0]), way.map((p) => p[1])];
  for (let y = Math.floor(Math.min(...ys) - m); y <= Math.max(...ys) + m && y < floor; y += 1) for (let x = Math.floor(Math.min(...xs) - m); x <= Math.max(...xs) + m; x += 1) {
    let best = null; for (const [px, py, far] of way) { const r = size(far / all); const q = Math.hypot(x - px, y - py) / (r + 0.35); if (q <= 1 && (!best || q < best[0])) best = [q, far, (-(x - px) * 0.55 - (y - py) * 0.85) / (r + 0.35)]; }
    if (best) { const col = tone(best[1], best[2], best[1] / all); if (col) c.px(x, y, col); }
  }
};
/** Like rim, but leaves alone what has its dark edge already. */
const hem = (c, x, y, w, h) => { const edge = []; for (let j = y; j < y + h; j += 1) for (let i = x; i < x + w; i += 1) if (c.is(i, j, '.') && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => i + a >= x && j + b >= y && i + a < x + w && j + b < y + h && c.is(i + a, j + b, '*') && !c.is(i + a, j + b, 'k'))) edge.push([i, j]); for (const [i, j] of edge) c.px(i, j, 'k'); };
/** A sparkle with four points. */
const glint = (c, x, y, r, tip = 'y', mid = 'W') => { c.hline(x - r, y, r * 2 + 1, tip); c.vline(x, y - r, r * 2 + 1, tip); if (r > 1) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.px(x + i, y + j, 'Y'); c.px(x, y, mid); };

// ---------------------------------------------------------------- the jealous moon: a diva who has the city to herself at last
sprite('_lid_calm', `
  ....66666.......
  ..666666666.....
  .66666666666..k.
  .66666666655.k..
  5555555555555k.k
  kkkkkkkkkkkkkkk.
  .kW45kk4WWWkkk..
  .kWW4kk4WWWk....
  ..kWW44WWWk.....
  ...kkkkkkk......`);
sprite('_lid_shut', `
  ....66666.......
  ..666666666.....
  .66666666666....
  .666666666666...
  .666666666666...
  .566666666665..k
  k.5566666655..k.
  .kk.555555..kk..
  ..kkkkkkkkkkk...
  ....k..k..k.k...`);
sprite('_lid_wide', `
  ..k...k...k.....
  ...k..k..k...k..
  ...66666666.k...
  ..6kkkkkkkk6..k.
  .6kkkkkkkkkkkk..
  .kkWWWWWWWWkk...
  kkWWW4444WWWkk..
  kWWW44WWk4WWWk..
  kWWW44WWkk4WWk..
  kWWW4kkkkk4WWk..
  kWWW44kkk44WWk..
  .kWWW44444WWk...
  .kkWWWWWWWWkk...
  ...kkkkkkkk.....`);
sprite('_lid_ouch', `
  .......6666kk
  ....666kkkkk.
  .666kkkkk....
  6kkkkk.......
  kkkk.........
  .kkkkk.......
  ...kkkkk.....
  ......kkkkk..`);
const MOON_R = 28;
const PALE = ['d', 'e', 'f', 'g', 'w', 'Y', 'W'];
const moonBoss = (c, x, y, f) => {
  const [draw, hurt] = [f === 2, f === 3];
  // herself: cream where the light falls, cool where it does not
  const base = (i, j) => { const q = Math.hypot(i + 6, j + 7); return q > 34 ? 2 : q > 29.5 ? 3 : q > 25.5 ? 4 : 5; };
  plot(c, x, y, MOON_R, (i, j, d) => (d > MOON_R + 0.35 ? null : d > 26.6 && i + j < -14 ? 'W' : PALE[base(i, j)]));
  for (const [cx, cy, rx, ry] of [[-17, 15, 4, 3], [-24, 0, 1, 2], [15, 20, 5, 4], [2, 24, 3, 2], ...(hurt ? [] : [[23, 8, 3, 4], [25, -5, 1, 2]])]) for (let j = -ry - 1; j <= ry + 1; j += 1) for (let i = -rx - 1; i <= rx + 1; i += 1) {
    if (Math.hypot(cx + i, cy + j) > 27.4) continue; const at = (a, b) => (a / (rx + 0.3)) ** 2 + (b / (ry + 0.3)) ** 2 <= 1; const n = base(cx, cy);
    if (at(i, j)) c.px(x + cx + i, y + cy + j, n > 4 ? (at(i - 1, j - 1) ? 'w' : 'z') : PALE[Math.max(0, n - (at(i - 1, j - 1) ? 1 : 2))]); else if (at(i - 1, j - 1) && (n > 4 || base(cx + i, cy + j) < 3)) c.px(x + cx + i, y + cy + j, n > 4 ? 'W' : 'g');
  }
  // the sleeping mask, pushed up: red satin with a hem of lace, held by a band that goes round
  const lean = hurt ? 0.2 : 0; const lift = hurt ? -1 : 0;
  plot(c, x, y, MOON_R, (i, j, d) => {
    if (d > MOON_R + 0.35 || j > 4) return null;
    const u = i * Math.cos(lean) + j * Math.sin(lean); const w = Math.abs(u); const v = -i * Math.sin(lean) + j * Math.cos(lean) + 19 - lift - u * u * 0.008;
    const pad = (g) => ((w - 8) / (8.4 + g)) ** 2 + (v / (5.6 + g)) ** 2 <= 1 || (w < 8 && v > -4.9 - g && v < 0.2 + g);
    if (pad(0)) return !pad(-1.1) ? 'R' : v < -2.8 && u > -13 && u < -5 ? 'X' : v + Math.max(0, u - 8) * 0.5 > 3.2 ? 'R' : 'r';
    if (pad(1.2)) return Math.round(u + 60) % 3 ? 'W' : 'z';
    return w > 15 && Math.abs(v - 0.5) <= 0.8 ? 'R' : null;
  });
  for (const s of [-1, 1]) { // two shut eyes stitched on it
    const [mx, my] = [Math.round(x + s * 8 * Math.cos(lean) + 18.6 * Math.sin(lean)), Math.round(y + s * 8 * Math.sin(lean) - (19 - lift) * Math.cos(lean))]; c.px(mx - 4, my, 'w'); c.px(mx + 4, my, 'w'); c.px(mx - 3, my + 1, 'w'); c.px(mx + 3, my + 1, 'w'); c.hline(mx - 2, my + 2, 5, 'w'); for (const [i, j] of [[-4, 2], [0, 4], [4, 2], [-2, 4], [2, 4]]) if (Math.abs(i) !== 2) c.px(mx + i, my + j - (i ? 0 : 1), 'w');
  }
  // eyes, brows
  const eye = (name, side, dx, dy) => c.stamp(name, x + dx - (side < 0 ? 15 : 0), y + dy, side < 0 ? { flip: 'x' } : {});
  const brow = (dx, dy, side, up) => { for (let i = 0; i < 9; i += 1) c.px(x + dx + side * i, y + dy - Math.round(Math.sin((i / 8) * 2.6) * up), 'l'); };
  if (draw) { eye('_lid_wide', -1, -3, -9); eye('_lid_wide', 1, 3, -9); }
  else if (hurt) { eye('_lid_wide', -1, -3, -9); eye('_lid_ouch', 1, 4, -5); }
  else { const lid = f === 1 ? '_lid_shut' : '_lid_calm'; eye(lid, -1, -3, -6); eye(lid, 1, 3, -6); brow(-5, -8, -1, 2); brow(5, -9, 1, 2); }
  // a nose, two cheeks, the lips and the mark beside them
  c.px(x, y + 6, 'z'); c.px(x + 1, y + 7, 'z'); c.px(x, y + 7, 'z');
  for (const s of [-1, 1]) if (!hurt || s < 0) { c.hline(x + s * 14 - 2, y + 7, 5, 'X'); c.hline(x + s * 14 - 3, y + 8, 6, 'X'); }
  if (draw) { c.ellipse(x, y + 15, 4, 4, 'r'); c.ellipse(x, y + 15, 2, 3, 'k'); c.px(x - 3, y + 13, 'X'); c.px(x - 2, y + 12, 'X'); }
  else if (hurt) { rr(c, x - 5, y + 10, 11, 10, 4, 'r'); rr(c, x - 4, y + 11, 9, 8, 3, 'k'); c.hline(x - 2, y + 11, 5, 'W'); c.hline(x - 2, y + 17, 5, 'R'); c.hline(x - 3, y + 10, 3, 'X'); }
  else { c.hline(x - 3, y + 12, 3, 'r'); c.hline(x + 1, y + 12, 3, 'r'); c.hline(x - 4, y + 13, 9, 'r'); c.px(x - 2, y + 13, 'X'); c.hline(x - 4, y + 14, 9, 'R'); c.hline(x - 2, y + 14, 5, 'k'); c.hline(x - 3, y + 15, 7, 'r'); c.px(x - 1, y + 15, 'X'); c.hline(x - 2, y + 16, 5, 'R'); }
  c.rect(x + 9, y + 11, 2, 2, 'j');
  // an earring: a star on a pearl
  const [ex, ey] = hurt ? [-34, 12] : [-31, 13]; c.circ(x - 29, y + 9, 3, 'k'); c.circ(x - 29, y + 9, 2, 'g'); c.circ(x - 30, y + 8, 1, 'W'); c.px(x - 29, y + 9, '7'); c.px(x - 28, y + 9, '7'); c.px(x - 29, y + 10, '7'); c.line(x - 30, y + 12, x + ex, y + ey, 'n');
  for (let j = -5; j <= 5; j += 1) for (let i = -5; i <= 5; i += 1) { const a = Math.atan2(i, -j - 0.2); const r = 2.5 + 2.9 * Math.max(0, Math.cos(a * 5)) ** 1.5; if (Math.hypot(i, j) <= r) c.px(x + ex + i, y + ey + 5 + j, i + j < -1 ? 'Y' : i + j < 2 ? 'O' : 'o'); }
  if (draw) for (const [a0, a1] of [[-2.5, -1.75], [-0.95, -0.16], [0.6, 1.3], [1.78, 2.32]]) for (let k = 0; k <= 40; k += 1) { // stars that bend towards her
    const u = k / 40; const a = a0 + (a1 - a0) * u; const r = Math.min(46 - u * 13.5, 38 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)))); const [px, py] = [Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r)];
    if (k === 40) glint(c, px, py, 2); else if (u > 0.4 || k % 6 < 2) c.px(px, py, u > 0.75 ? 'Y' : u > 0.5 ? 'y' : u > 0.25 ? 'O' : 'o');
  }
  if (hurt) { // a wink to the rocket in her eye, long ago: a spark sits in a fresh dent
    const [px, py] = [x + 20, y + 6]; plot(c, px, py, 7, (i, j, d) => (Math.hypot(20 + i, 6 + j) > 28.3 ? null : d <= 5.4 ? (Math.hypot(i - 1.6, j - 1.6) > 5 ? 'c' : Math.hypot(i + 1.5, j + 1.5) > 5 ? 'f' : 'd') : d <= 6.5 && i + j > 2 ? 'W' : null));
    for (const [i, j, p, q] of [[-6, 1, -9, 2], [-4, 5, -6, 8], [2, 7, 2, 10]]) c.line(px + i, py + j, px + p, py + q, 'e');
    c.line(px + 3, py - 3, px + 13, py - 11, 'o', 2); c.line(px + 3, py - 3, px + 10, py - 9, 'O'); c.px(px + 14, py - 7, 'O'); c.px(px + 10, py - 13, 'o');
    c.circ(px, py, 3, 'O'); c.circ(px, py, 2, 'Y'); c.rect(px - 1, py - 1, 2, 2, 'W'); for (const [i, j] of [[-4, 0], [0, 4], [-3, 3], [3, 3]]) c.px(px + i, py + j, 'y');
  }
};

// ---------------------------------------------------------------- sheep 999,999: one more and somebody could sleep at last
// Her wool, puff by puff from the back to the front: [x, y, r, shade, face, light]. Together 57 x 40.
const PUFFS = [
  [-6, -13, 7, '7', 'W', 'W'], [6, -13, 7, 'g', 'W', 'W'], [-16, -9, 7, '7', 'W', 'W'], [15, -9, 7, 'g', '7', 'W'], [-1, -7, 8, 'g', 'W', 'W'],
  [-21, 0, 7, 'g', 'W', 'W'], [21, 0, 7, 'f', '7', 'W'], [-11, -2, 8, 'g', 'W', 'W'], [11, -2, 8, 'g', '7', 'W'], [0, 3, 8, 'g', '7', 'W'],
  [-16, 9, 7, 'f', '7', 'W'], [17, 9, 7, 'e', 'g', '7'], [-6, 12, 7, 'f', '7', 'W'], [7, 12, 7, 'e', 'g', '7'],
];
const puff = (c, x, y, r, [low, mid, top]) => { c.circ(x, y, r, low); plot(c, x, y, r, (i, j, d) => (d > r + 0.35 ? null : Math.hypot(i + 2.2, j + 2.6) <= r - 0.2 ? (Math.hypot(i + 3.4, j + 4) <= r - 1.8 ? top : mid) : null)); };
const fleece = (c, x, y) => {
  for (const [px, py, r, ...tones] of PUFFS) puff(c, x + px, y + py, r, tones);
  for (let j = -20; j < 20; j += 1) for (let i = -28; i < 29; i += 1) { const k = c.key(x + i, y + j); const round = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => c.key(x + i + a, y + j + b)); if (k !== '.' && !round.includes(k)) c.px(x + i, y + j, round[1]); } // no lone hairs
};
/** The same wool with a start: every tuft stands on end. */
const bristle = (c, x, y) => {
  c.ellipse(x, y, 24, 17, '7');
  for (const [k, n, turn] of [[1, 26, 0], [0.74, 21, 0.13], [0.48, 14, 0.05], [0.2, 7, 0.2]]) for (let q = 0; q < n; q += 1) {
    const a = turn + (q / n) * TAU; const at = (t, r) => [x + Math.cos(t) * 30 * r, y + Math.sin(t) * 22 * r]; const wide = 0.62 * (TAU / n); const cool = Math.cos(a) * 0.5 + Math.sin(a) > 0.35;
    const [tip, one, two, mid] = [at(a, k + (q % 2 ? 0 : 0.05)), at(a - wide, k - 0.3), at(a + wide, k - 0.3), at(a, k - 0.34)];
    c.poly([...tip, ...one, ...mid], cool ? '7' : 'W'); c.poly([...tip, ...two, ...mid], cool ? (Math.sin(a) > 0.7 ? 'f' : 'g') : '7');
  }
};
sprite('_ewe_calm', `
  ...fffff...
  .fffffffff.
  fffffffffff
  eeeeeeeeeee
  kkkkkkkkkkk
  kWWWkkkWWwk
  kWWWkkkWWwk
  .kWWWkWwwk.
  .kkwwwwwkk.
  ..VkkkkkV..
  ...VVVVV...`);
sprite('_ewe_shut', `
  ...........
  ...fffff...
  .fffffffff.
  .fffffffff.
  ffffffffff.
  kefffffffek
  kkeeeeeeekk
  .kkkeeekkk.
  ...kkkkk...
  ...........
  ...VVVVV...`);
sprite('_ewe_tight', `
  ...fffff...
  .fffffffff.
  .ffkkkkkff.
  fkkkfffkkkf
  kk.......kk
  ...........
  ..VVVVVVV..`);
sprite('_ewe_wide', `
  ...kkkkk...
  .kkWWWWWkk.
  .kWWWWWWWk.
  kWWWWWWWWWk
  kWWWkkkWWWk
  kWWWkWkWWWk
  kWWWkkkWWwk
  kWWWWWWWWwk
  .kWWWWWwwk.
  .kkwwwwwkk.
  ...kkkkk...`);
/** Her nightcap: a brim of fluff, a striped tail along a way, a bobble at its end. */
const nightcap = (c, x, y, way) => {
  const pts = way.map(([i, j]) => [x + i, y + j]); const end = pts[pts.length - 1];
  tube(c, pts, (u) => 8.4 - u * 6.6, () => 'k', y); tube(c, pts, (u) => 7.4 - u * 6, (far, light) => (Math.floor((far + 2.5) / 4) % 2 ? (light > 0.2 ? 'X' : 'x') : light > -0.1 ? 'V' : 'v'), y);
  c.circ(end[0], end[1] + 2, 4, 'k'); puff(c, end[0], end[1] + 2, 3, ['g', '7', 'W']);
  rr(c, x - 10, y - 3, 21, 7, 3, 'k'); rr(c, x - 9, y - 2, 19, 5, 2, 'g'); rr(c, x - 9, y - 2, 18, 4, 2, '7'); c.hline(x - 7, y - 2, 13, 'W'); c.hline(x - 8, y - 1, 9, 'W'); for (const i of [-5, 0, 5]) c.vline(x + i, y, 2, 'g');
};
const letterZ = (c, x, y, n, col) => { c.hline(x, y, n, col); c.hline(x, y + n - 1, n, col); for (let i = 1; i < n - 1; i += 1) { c.px(x + n - 1 - i, y + i, col); if (n > 5) c.px(x + n - i, y + i, col); } };
const EWE_FACE = [5, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 7, 6, 6, 6, 7, 7, 8, 8, 8, 8, 7, 6, 4];
const sheepBoss = (c, x, y, f) => {
  const [nod, yawn, awake] = [f === 1, f === 2, f === 3]; const [hx, hy] = [x - 10, y - 11 + (nod ? 2 : yawn ? -1 : 0)];
  // four legs that hang in the air
  for (const [i, dy] of [[-15, 0], [-6, 1], [8, 1], [17, 0]]) { const e = x + i + (awake ? Math.sign(i) * 3 : 0); c.line(x + i, y + 13, e, y + 21 + dy, 'b', 4); c.line(x + i - 1, y + 13, e - 1, y + 21 + dy, 'd'); c.rect(e - 2, y + 22 + dy, 4, 4, 'k'); c.hline(e - 2, y + 22 + dy, 3, 'e'); c.hline(e - 2, y + 23 + dy, 1, 'd'); }
  (awake ? bristle : fleece)(c, x, y);
  // ears, the right one with the tag that makes her who she is
  const lobe = (s, tip) => { const way = [[hx + s * 7, hy + 5], [hx + s * 12, hy + 5 + tip * 0.35], [hx + s * 17, hy + 5 + tip]]; const r = (u) => 1.4 + Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * 2.4; tube(c, way, (u) => r(u) + 1, () => 'k'); tube(c, way, r, (far, light) => (light > 0.3 ? 'e' : light > -0.4 ? 'd' : 'c')); };
  const [tx, ty] = [x + (awake ? 3 : 1), hy + (awake ? 5 : 10)];
  rr(c, tx - 1, ty - 1, 17, 19, 3, 'k'); rr(c, tx, ty, 15, 17, 2, 'o'); rr(c, tx, ty, 14, 16, 2, 'y'); c.hline(tx + 2, ty, 10, 'Y'); c.vline(tx, ty + 2, 11, 'Y'); c.text(tx + 2, ty + 4, '999', 'k'); c.text(tx + 2, ty + 10, '999', 'k');
  lobe(-1, awake ? -7 : 5); lobe(1, awake ? -4 : 4); c.rect(hx + 15, hy + (awake ? 1 : 8), 2, 2, 'y'); c.px(hx + 16, hy + (awake ? 2 : 9), 'o'); // its stud
  // the long dark face
  const rows = yawn ? [...EWE_FACE.slice(0, 16), 7, 8, 8, 8, 8, 8, 8, 8, 8, 7, 7, 6, 4] : EWE_FACE;
  rows.forEach((w, j) => c.hline(hx - w - 1, hy + j, w * 2 + 3, 'k')); c.hline(hx - 4, hy + rows.length, 9, 'k');
  rows.forEach((w, j) => { c.hline(hx - w, hy + j, w * 2 + 1, 'd'); c.hline(hx - w, hy + j, Math.max(2, 4 - (j >> 2)), 'e'); c.hline(hx + w - 1, hy + j, 2, 'c'); });
  const eye = (name, s, dy) => c.stamp(name, hx + s * 5 - 5, hy + dy, s < 0 ? { flip: 'x' } : {});
  for (const s of [-1, 1]) eye(awake ? '_ewe_wide' : yawn ? '_ewe_tight' : nod ? '_ewe_shut' : '_ewe_calm', s, awake ? 2 : 4);
  if (yawn) { c.ellipse(hx, hy + 21, 6, 6, 'k'); c.ellipse(hx, hy + 22, 5, 4, 'R'); c.ellipse(hx, hy + 24, 3, 2, 'X'); c.hline(hx - 3, hy + 16, 7, 'W'); c.px(hx - 2, hy + 13, 'k'); c.px(hx + 2, hy + 13, 'k'); for (const s of [-1, 1]) { c.rect(hx + s * 7, hy + 8, 1, 4, '7'); c.px(hx + s * 7 - 1, hy + 11, '7'); c.px(hx + s * 7, hy + 11, 'W'); } }
  else { c.ellipse(hx - 1, hy + 20, 5, 3, 'e'); c.px(hx - 3, hy + 18, 'k'); c.px(hx + 3, hy + 18, 'k'); c.px(hx - 2, hy + 19, 'k'); c.px(hx + 2, hy + 19, 'k'); if (awake) { c.ellipse(hx, hy + 22, 2, 2, 'k'); c.px(hx, hy + 23, 'r'); } else { c.hline(hx - 3, hy + 22, 7, 'k'); c.px(hx + 4, hy + 23, 'k'); c.px(hx - 4, hy + 23, 'k'); } }
  if (awake) { for (const [i, t, k] of [[-5, -5, 'W'], [5, -4, '7'], [-1, -7, 'W'], [3, -6, '7']]) c.poly([hx + i * 0.4 - 3, hy + 3, hx + i, hy + t, hx + i * 0.4 + 3, hy + 3], k); nightcap(c, hx, hy - 14, [[0, -2], [2, -8], [9, -10], [15, -5]]); }
  else nightcap(c, hx, hy - 1, [[0, -2], [2, -13], [13, -18], [23, -11]]);
  if (yawn) { letterZ(c, x - 25, y - 23, 4, 'X'); letterZ(c, x - 32, y - 31, 5, 'X'); letterZ(c, x - 40, y - 40, 7, 'X'); }
};
/** The moon fills her cell, the sheep floats in hers. */
scene('bounce_finals', { w: LAST * 4, h: LAST * 2 }, ...[moonBoss, sheepBoss].flatMap((boss, j) => [0, 1, 2, 3].map((f) => clip([f * LAST, j * LAST, LAST, LAST], (c) => { boss(c, f * LAST + 42, j * LAST + 42, f); hem(c, f * LAST, j * LAST, LAST, LAST); }))));

// ---------------------------------------------------------------- how they come: 176 x 112 each, standing on the lower edge
/** An arc of a ring round x, y between two turns, w thick. */
const ringArc = (c, x, y, rx, ry, from, to, col, w = 1) => { for (let t = from; t <= to; t += 0.4 / Math.max(rx, ry)) c.rect(Math.round(x + Math.cos(t) * rx), Math.round(y + Math.sin(t) * ry), w, w, col); };
/** What a heavy lid leaves of a glowing eye: everything under a straight line. */
const halfEye = (c, x, y, rx, ry, tones, cut) => tones.forEach((k, n) => { for (let j = 0; j <= ry - n * 1.7; j += 1) { const w = Math.floor((rx - n * 2.2) * Math.sqrt(Math.max(0, 1 - ((j + cut) / (ry - n * 1.7 + cut)) ** 2))); if (w > 0) c.hline(x - w, y + j, w * 2 + 1, k); } });
scene('bounce_finalshades', { w: SHADE.w * 3, h: SHADE.h }, (c) => {
  { // the moon, two thirds of her
    const [x, y, r] = [88, 88, 74]; c.circ(x, y, r, 'K'); moonlit(c, 0, SHADE.w, SHADE.h);
    for (const [cx, cy, a, b] of [[-48, 14, 11, 9], [54, 2, 8, 11], [2, 20, 8, 4]]) { c.ellipse(x + cx, y + cy, a, b, '1'); c.ellipse(x + cx + 1, y + cy + 1, a - 1, b - 1, '0'); }
    for (let j = -r; j < SHADE.h - y; j += 1) for (let i = -r; i <= r; i += 1) { if (c.is(x + i, y + j, '.')) continue; const past = (a, b) => Math.hypot(i - a, j - b) > r; if (past(1.7, 2.1)) c.px(x + i, y + j, 'W'); else if (past(3.4, 4)) c.px(x + i, y + j, 'Y'); else if (past(4.6, 5.6)) c.px(x + i, y + j, 'y'); else if (past(5.6, 6.8)) c.px(x + i, y + j, 'l'); }
    // the mask on her forehead: only its hem and its stitches catch the light
    const mask = (i, j, g) => { const w = Math.abs(i); const v = j + 47 - i * i * 0.004; return ((w - 19) / (18.5 + g)) ** 2 + (v / (11 + g)) ** 2 <= 1 || (w < 13 && v > -7 - g && v < 2 + g); };
    for (let j = -r; j < 0; j += 1) for (let i = -r; i <= r; i += 1) { const v = j + 46 - i * i * 0.004; if (mask(i, j, 0)) c.px(x + i, y + j, 'h'); else if (mask(i, j, 1.4)) c.px(x + i, y + j, 'R'); else if (Math.abs(i) > 36 && Math.abs(v) <= 1.6 && Math.hypot(i - 5.6, j - 6.8) < r - 1 && Math.hypot(i, j) < r - 1) c.px(x + i, y + j, 'R'); }
    for (const s of [-1, 1]) { ringArc(c, x + s * 19, y - 48, 9, 6, 0.3, Math.PI - 0.3, 'R', 2); for (const t of [0.5, 1.57, 2.64]) c.line(Math.round(x + s * 19 + Math.cos(t) * 10), Math.round(y - 47 + Math.sin(t) * 6), Math.round(x + s * 19 + Math.cos(t) * 13), Math.round(y - 47 + Math.sin(t) * 9), 'R'); }
    // her eyes
    for (const s of [-1, 1]) {
      const [ex, ey] = [x + s * 25, y - 6]; halfEye(c, ex, ey, 17, 13, ['q', 'O', 'y', 'Y'], 1); for (let j = 0; j < 9; j += 1) { const w = [5, 5, 5, 5, 5, 4, 4, 3, 1][j]; c.hline(ex - w, ey + j, w * 2 + 1, 'k'); } c.rect(ex - 3, ey + 2, 3, 2, 'W');
      for (let t = s > 0 ? Math.PI + 0.25 : TAU - 0.25, k = 0; k < 90; k += 1, t += s * 0.02) c.px(Math.round(ex + Math.cos(t) * 18), Math.round(ey - 2 + Math.sin(t) * 12), '3');
      c.hline(ex - 18, ey - 1, 37, 'O'); c.hline(ex - 17, ey, 35, 'q');
      for (const [i, j, p, q] of [[18, -1, 28, -5], [15, -2, 24, -10], [11, -2, 17, -14]]) { c.line(ex + s * i, ey + j, ex + s * p, ey + q, 'O'); c.line(ex + s * (i - 1), ey + j, ex + s * (Math.round((i + p) / 2) - 1), ey + Math.round((j + q) / 2), 'O'); }
    }
  }
  { // the sheep: wool as far as one can see
    const [x, y] = [SHADE.w + 90, 76]; const [hx, hy] = [x - 27, y - 30];
    for (const [px, py, r] of PUFFS) c.circ(x + Math.round(px * 2.6), y + Math.round(py * 2.6), Math.round(r * 2.6), 'K');
    const tail = [[hx, hy - 6], [hx + 5, hy - 26], [hx + 32, hy - 33], [hx + 57, hy - 19]]; tube(c, tail, (u) => 19 - u * 13, () => 'K'); c.circ(hx + 31, hy - 14, 12, 'K'); c.circ(hx + 60, hy - 11, 9, 'K');
    moonlit(c, SHADE.w, SHADE.w, SHADE.h); const over = (keys) => { const px = (i, j, k) => { if (c.is(i, j, keys)) c.px(i, j, k); }; return { px, rect: (i, j, w, h, k) => px(i, j, k) }; };
    // where the wool folds: the upper edge of every puff, seen on what is behind it
    for (const [px, py, r, a, b] of [[6, -13, 7, 5.0, 6.0], [15, -9, 7, 3.6, 4.6], [21, 0, 7, 3.3, 4.9], [11, -2, 8, 3.7, 5.6], [17, 9, 7, 5.2, 6.0], [-21, 0, 7, 4.6, 5.9], [-16, 9, 7, 3.5, 5.6]]) ringArc(over('K'), x + Math.round(px * 2.6), y + Math.round(py * 2.6), r * 2.6, r * 2.6, a, b, '2');
    tube(over('K2'), tail, (u) => 19 - u * 13, () => '2'); tube(over('K2'), tail, (u) => 18 - u * 13, () => '0');
    // ears that hang, a long face
    for (const [g, k] of [[1, '2'], [0, '0']]) { for (const s of [-1, 1]) tube(c, [[hx + s * 20, hy + 13], [hx + s * 31, hy + 15], [hx + s * 41, hy + 24]], (u) => 3 + g + Math.sin(Math.PI * (u * 0.8 + 0.15)) * 6, () => k); for (let j = 0; j < 66; j += 1) { const w = Math.round(EWE_FACE[Math.min(25, Math.floor(j / 2.6))] * 2.7) + g; c.hline(hx - w, hy + 2 + j, w * 2 + 1, k); } }
    rr(c, hx - 24, hy - 8, 49, 15, 6, '2'); rr(c, hx - 23, hy - 7, 47, 13, 5, '0'); c.hline(hx - 18, hy - 8, 37, '4'); c.circ(hx + 60, hy - 11, 9, '2'); c.circ(hx + 60, hy - 11, 8, '0'); ringArc(c, hx + 60, hy - 11, 9, 9, Math.PI, 5.2, '4');
    for (const s of [-1, 1]) { const [ex, ey] = [hx + s * 14, hy + 24]; halfEye(c, ex, ey, 11, 11, ['4', '6', '7', 'W'], 1); for (let j = 0; j < 7; j += 1) { const w = [3, 3, 3, 3, 3, 2, 1][j]; c.hline(ex - w, ey + j, w * 2 + 1, 'k'); } c.rect(ex - 2, ey + 1, 2, 2, 'W'); c.hline(ex - 12, ey - 1, 25, '6'); c.hline(ex - 12, ey, 25, '4'); ringArc(c, ex, ey - 1, 11, 9, Math.PI + 0.3, TAU - 0.3, '3'); ringArc(c, ex, ey + 9, 9, 6, 0.4, Math.PI - 0.4, 'V'); }
    c.hline(hx - 8, hy + 58, 17, '4'); c.px(hx - 9, hy + 59, '4'); c.px(hx + 9, hy + 59, '4'); for (const s of [-1, 1]) c.rect(hx + s * 6 - 1, hy + 50, 2, 2, '4');
    // her number
    const [tx, ty] = [x + 14, y - 10]; rr(c, tx, ty, 45, 43, 5, 'q'); rr(c, tx + 1, ty + 1, 43, 41, 4, 'h'); c.hline(tx + 5, ty, 34, 'O'); for (const j of [0, 1]) for (const i of [0, 1, 2]) { const [nx, ny] = [tx + 6 + i * 12, ty + 5 + j * 18]; rr(c, nx, ny, 9, 9, 2, 'y'); c.rect(nx + 2, ny + 2, 5, 5, 'h'); c.rect(nx + 7, ny + 4, 2, 9, 'y'); c.rect(nx + 1, ny + 13, 7, 2, 'y'); c.hline(nx + 2, ny, 5, 'Y'); }
  }
  { // Kip, at one percent
    const x = SHADE.w * 2 + 88; const [left, top, w, h] = [x - 62, 27, 125, 81];
    for (const s of [-1, 1]) { c.line(x + s * 20, top + 2, x + s * 26, top - 10, 'K', 4); c.line(x + s * 26, top - 10, x + s * 38, top - 18, 'K', 4); c.circ(x + s * 39, top - 19, 5, 'K'); }
    for (const dx of [-46, 22]) rr(c, x + dx, 102, 25, 14, 3, 'K'); rr(c, left, top, w, h, 20, 'K');
    moonlit(c, SHADE.w * 2, SHADE.w, SHADE.h);
    // his glass, almost out
    const [gx, gy, gw, gh] = [left + 11, top + 11, 80, 60]; rr(c, gx - 1, gy - 1, gw + 2, gh + 2, 12, '2'); rr(c, gx, gy, gw, gh, 11, '0'); rr(c, gx + 5, gy + 4, gw - 10, gh - 8, 14, '1'); c.line(gx + 7, gy + 14, gx + 14, gy + 5, '3', 2); c.line(gx + 7, gy + 20, gx + 9, gy + 17, '3', 2);
    for (const s of [-1, 1]) { const [ex, ey] = [gx + 40 + s * 17, gy + 20]; halfEye(c, ex, ey, 10, 11, ['q', 'O', 'y'], 1.5); c.hline(ex - 11, ey - 1, 23, 'q'); }
    c.hline(gx + 37, gy + 31, 7, 'O'); c.px(gx + 36, gy + 30, 'O'); c.px(gx + 44, gy + 30, 'O');
    { const [bx, by] = [gx + 24, gy + 39]; rr(c, bx, by, 30, 14, 2, '6'); c.rect(bx + 2, by + 2, 26, 10, 'K'); c.rect(bx + 30, by + 4, 3, 6, '6'); c.rect(bx + 4, by + 4, 4, 6, 'r'); c.hline(bx + 4, by + 4, 4, 'X'); }
    // the dial, the button and the tips of his antennas
    c.circ(left + 109, top + 22, 8, '3'); c.circ(left + 109, top + 22, 7, '0'); c.line(left + 109, top + 22, left + 105, top + 17, '4', 2); c.circ(left + 109, top + 40, 3, '3'); c.circ(left + 109, top + 40, 2, '0'); for (const j of [52, 57, 62]) c.hline(left + 102, top + j, 14, '2');
    for (const s of [-1, 1]) { c.circ(x + s * 39, top - 19, 3, 'q'); c.circ(x + s * 39 - 1, top - 20, 1, 'O'); }
  }
});

// ---------------------------------------------------------------- their marks for the meter: 13 x 13. The moon, the sheep, Kip
sprite('_mark_moon', `
  ...WYYYw...
  .rrXrrrrrR.
  WrrrRYRrrRg
  WYYYYYYYYwg
  Y666YYY666g
  kkkkYYYkkkk
  YWkYYYYWkgg
  YYYYYYYYwgf
  YYYYrrrYwgf
  .YYYRRRwgf.
  ..YYYwwgf..`);
sprite('_mark_ewe', `
  ...xxVVx...
  ..XxVVxxVW7
  ..VVxxVV.7g
  .77777777g.
  WWeeeeee7W7
  WkkkekkkWW7
  WWkWeWkW777
  W7eeeeee77g
  .WeeeeeeWg.
  .7ekkkke7g.
  ...eeee....`);
sprite('_mark_kip', `
  .O.......O.
  ..e.....e..
  ...e...e...
  .nnnoooooo.
  nkOkkkOkoqo
  okOOkOOkoyq
  okkkkkkkooq
  okkkkkOkoqq
  okOOYOkkooq
  okkkkkkkoqq
  .qqqqqqqqq.`);
scene('bounce_finalbadges', { w: 13 * 3, h: 13 }, (c) => ['_mark_moon', '_mark_ewe', '_mark_kip'].forEach((name, i) => { c.stamp(name, i * 13 + 1, 1); rim(c, i * 13, 0, 13, 13, 'k'); }));

// ---------------------------------------------------------------- what they lay over a thing: 32 x 32 each, middle at 16, 16. Ice, three dreams, a plug pulled out
sprite('_dream_zz', `
  ppppppp.....
  .....pp.....
  ....pp......
  ...pp.......
  ..pp...ppppp
  .pp.......p.
  ppppppp..p..
  ........p...
  .......ppppp`);
sprite('_dream_moon', `
  ...qqqq....
  ..qOyyyq...
  .qOYyq.....
  .qyYq......
  qOYyq......
  qOYyq......
  qOYyyq.....
  .qOYyyqq.qq
  .qOyYyyyyOq
  ..qqOyyOqq.
  ....qqqq...`);
sprite('_dream_ewe', `
  .....ddddd......
  ...ddWWWWWdcc...
  ..dWWWWWWWWdccc.
  ..dWWWWWWWWdcccc
  ..dWWWWWW77dcc..
  ...dd77777dd....
  ..cc.ddddd.cc...
  .cc.........cc..
  .c...........c..
  ...j.......j....
  .llnlllllllnlll.
  ...n.......n....
  .mmnmmmmmmmnmmm.
  ...n.......n....`);
scene('bounce_covers', { w: 160, h: 32 }, (c) => {
  { // a block of ice: thick at its corners, clear in the middle
    const cut = (i, j) => { const [a, b] = [Math.min(i, 27 - i), Math.min(j, 25 - j)]; return [a, b, a + b < 2]; };
    for (let j = 0; j < 26; j += 1) for (let i = 0; i < 28; i += 1) if (!cut(i, j)[2]) c.px(2 + i, 2 + j, '5');
    for (const [i, w] of [[4, 3], [12, 4], [20, 2], [24, 2]]) { c.hline(2 + i, 28, w, '6'); c.px(2 + i + (w >> 1), 29, '7'); }
    hem(c, 0, 0, 32, 32);
    for (let j = 0; j < 26; j += 1) for (let i = 0; i < 28; i += 1) {
      const [a, b, off] = cut(i, j); if (off) continue; const low = i + j > 26; const near = Math.min(a, b); const frost = near < 2 || a + b < (low ? 8 : 7);
      c.px(2 + i, 2 + j, !frost ? '_' : near === 0 || a + b === 2 ? (low ? '5' : 'W') : a + b === (low ? 7 : 6) && near > 1 ? (low ? '6' : 'W') : low ? '6' : '7');
    }
    // crystals that grow in from the edge
    for (const [i, j, dx, dy, l, k] of [[11, 4, 0, 1, 3, '7'], [19, 4, 0, 1, 2, '7'], [4, 13, 1, 0, 3, '7'], [27, 12, -1, 0, 2, '6'], [27, 17, -1, 0, 3, '6'], [14, 25, 0, -1, 3, '6'], [20, 25, 0, -1, 2, '6']]) for (let t = 0; t < l; t += 1) { c.px(i + dx * t, j + dy * t, t ? k : 'W'); if (!t) { c.px(i + dy, j + dx, k); c.px(i - dy, j - dx, k); } }
    c.line(9, 15, 15, 9, 'W'); c.line(9, 18, 11, 16, 'W'); c.line(19, 22, 22, 19, 'W'); glint(c, 22, 9, 1, '7');
  }
  // dreams: a small cloud, two bubbles under it
  ['_dream_zz', '_dream_moon', '_dream_ewe'].forEach((name, n) => {
    const x = 32 * (n + 1); const lobes = [[9, 9, 5], [15, 7, 5], [22, 8, 5], [25, 13, 4], [22, 17, 5], [15, 18, 5], [9, 17, 5], [7, 13, 4], [16, 13, 7]];
    for (const [i, j, r] of lobes) c.circ(x + i, j, r, '6'); for (const [i, j, r] of lobes) plot(c, x + i, j, r, (a, b, d) => (d <= r + 0.35 && c.is(x + i + a + 1, j + b + 1, '67W') ? '7' : null)); for (const [i, j, r] of lobes) c.circ(x + i - 1, j - 1, r - 1, 'W');
    c.rect(x + 9, 25, 3, 3, '7'); c.rect(x + 9, 25, 2, 2, 'W'); c.rect(x + 5, 28, 2, 2, 'W');
    hem(c, x, 0, 32, 32);
  });
  c.stamp('_dream_zz', 42, 8, { swap: { p: 'V' } }); c.stamp('_dream_moon', 75, 7); c.stamp('_dream_ewe', 104, 6);
  { // the plug of the thing, pulled out, with a short end of cord that curls
    const x = 128; const cord = [[x + 26, 24], [x + 26, 27], [x + 22, 28.5], [x + 17, 28], [x + 15, 25], [x + 17, 22], [x + 20, 23]];
    tube(c, cord, () => 0.75, (far, light) => (light > -0.2 ? 'o' : 'q')); hem(c, x, 0, 32, 32);
    rr(c, x + 22, 17, 9, 9, 2, 'k'); c.rect(x + 23, 18, 7, 7, 'z'); c.rect(x + 23, 18, 6, 6, 'w'); c.hline(x + 23, 18, 6, 'W'); c.vline(x + 23, 18, 5, 'W'); c.rect(x + 25, 21, 3, 1, 'z'); for (const i of [24, 27]) { c.rect(x + i, 13, 2, 5, 'f'); c.vline(x + i, 13, 5, 'W'); }
    hem(c, x, 0, 32, 32);
  }
});

// ---------------------------------------------------------------- what stands on the roof while Kip is away: 64 x 48, on the lower edge. The game's cable ends in the clamp, at 18, 9
sprite('_bolt', `
  ...kk.
  ..kk..
  .kkkkk
  ...kk.
  ..kk..
  ..k...`);
sprite('_clamp', `
  rr...........
  rXr..........
  .Rrr..ggggg..
  ..Rrrgfffffg.
  ...Rrgf...fg.
  ..ooooW...ke.
  ...Rrfe...ef.
  ..Rrrffffffe.
  .Rrr..eeeee..
  rRr..........`);
const INK = { b: 'kkk. k..k kkk. k..k kkk.', a: '.kk. k..k kkkk k..k k..k', c: '.kkk k... k... k... .kkk', k: 'k..k k.k. kk.. k.k. k..k', s: '.kkk k... .kk. ...k kkk.', o: '.kk. k..k k..k k..k .kk.', n: 'k..k kk.k k.kk k..k k..k' };
for (const [name, rows] of Object.entries(INK)) sprite(`_ink_${name}`, rows.split(' ').join('\n'));
scene('bounce_stand', { w: 64, h: 48 }, (c) => {
  // a crate of old boards
  c.rect(9, 28, 46, 20, 'k'); c.rect(10, 29, 44, 19, 'i');
  for (const [y, h] of [[29, 5], [35, 5], [41, 6]]) { c.rect(10, y, 44, h, 'l'); c.hline(10, y, 44, 'm'); c.hline(10, y + h - 1, 44, 'j'); }
  for (const [x, y, w] of [[17, 31, 5], [47, 37, 3], [16, 43, 4], [46, 44, 4]]) c.hline(x, y, w, 'j');
  for (const x of [10, 49]) { c.rect(x, 29, 5, 18, 'm'); c.vline(x, 29, 18, 'n'); c.hline(x, 29, 5, 'n'); c.vline(x + 4, 30, 17, 'l'); c.vline(x === 10 ? 15 : 48, 29, 18, 'h'); for (const y of [31, 44]) { c.px(x + 2, y, 'g'); c.px(x + 2, y + 1, 'j'); } }
  c.hline(10, 47, 44, 'k');
  // the battery out of some old car
  c.rect(17, 14, 31, 14, 'k'); c.rect(18, 17, 29, 11, 'c'); c.rect(18, 17, 26, 10, 'd'); c.vline(18, 18, 9, 'e'); for (const x of [24, 30, 36, 42]) c.vline(x, 24, 3, 'c');
  c.rect(18, 15, 29, 2, 'e'); c.hline(18, 15, 27, 'g'); c.hline(18, 17, 29, 'b');
  c.rect(26, 18, 13, 8, 'k'); c.rect(27, 19, 11, 6, 'O'); c.hline(27, 19, 11, 'y'); c.hline(27, 24, 11, 'o'); c.stamp('_bolt', 30, 19); // its label
  c.px(21, 20, 'r'); c.hline(20, 21, 3, 'r'); c.px(21, 22, 'r'); c.hline(42, 21, 3, 'g');
  // two poles: a crust on the right one, a clamp round the left one
  for (const x of [23, 38]) { c.rect(x - 1, 7, 6, 7, 'k'); c.rect(x, 8, 4, 6, 'e'); c.rect(x, 8, 2, 6, 'g'); c.hline(x, 8, 3, 'W'); } c.hline(37, 13, 2, 'U'); c.px(38, 12, 'u'); c.hline(40, 13, 3, 'U'); c.px(42, 12, 'u');
  c.stamp('_clamp', 16, 4); hem(c, 0, 0, 64, 48);
  // a word to whoever comes by, held with tape
  const slip = (x) => (x > 34 ? 1 : 0);
  for (let x = 19; x <= 43; x += 1) { const y = 30 + slip(x); c.vline(x, y + 1, 15, 'h'); c.vline(x, y, 15, x === 43 ? 'z' : 'w'); c.px(x, y, 'W'); c.px(x, y + 14, 'z'); }
  [['_ink_b', 22, 32], ['_ink_a', 27, 32], ['_ink_c', 32, 32], ['_ink_k', 37, 33], ['_ink_s', 22, 38], ['_ink_o', 27, 39], ['_ink_o', 32, 38], ['_ink_n', 37, 39]].forEach(([name, x, y]) => c.stamp(name, x, y));
  for (const [x, y] of [[18, 29], [41, 30]]) { c.rect(x, y, 4, 2, 'n'); c.hline(x, y, 3, 'w'); }
});
