// Bounce Back: the three bosses, 60 x 60 on the wall (middle at 30, 30) and 112 x 104 on their card, what they do to a
// bulb, and the small marks. On the wall each has four pictures: calm, calm with a blink, at its trick, and hit.
pal(NIGHT);
const FOE = 60;
const FUR = { hi: 'g', mid: 'f', low: 'e', deep: 'd' };
/** Short strokes of fur along an edge, all the way round. */
const tufts = (c, cx, cy, rx, ry, col, from = 0, to = Math.PI * 2, n = 22) => { for (let k = 0; k < n; k += 1) { const t = from + ((to - from) * k) / n; const [px, py] = [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; c.line(Math.round(px), Math.round(py), Math.round(px + Math.cos(t) * 2 + 0.6), Math.round(py + Math.sin(t) * 2 + 1), col); } };
const FOES = [
  /** the raccoon: a burglar with a sack of light */
  (c, x, y, f) => {
    const [act, hurt] = [f === 2, f === 3];
    // the sack on his back, with what is in it shining through
    c.circ(x + 12, y + 8, 12, 'j'); c.circ(x + 11, y + 7, 11, 'l'); c.circ(x + 9, y + 4, 7, 'm'); c.poly([x + 13, y - 6, x + 21, y - 10, x + 19, y - 1], 'm'); c.line(x + 14, y - 4, x + 19, y - 3, 'q', 2);
    for (const [i, j] of [[15, 10], [18, 5], [12, 14]]) { c.circ(x + i, y + j, 2, 'o'); c.px(x + i, y + j, 'Y'); }
    // the tail, ringed
    for (let k = 0; k < 20; k += 1) { const t = k / 19; const [px, py] = [x - 9 - Math.sin(t * 2.6) * 13, y + 13 - t * 21]; c.circ(Math.round(px), Math.round(py), t > 0.85 ? 2 : 4, Math.floor(k / 3) % 2 ? 'b' : 'f'); if (Math.floor(k / 3) % 2 === 0) c.px(Math.round(px) - 2, Math.round(py) - 1, 'g'); }
    // body and paws
    c.ellipse(x, y + 12, 11, 11, 'e'); c.ellipse(x - 1, y + 11, 9, 9, 'f'); c.ellipse(x, y + 15, 6, 6, 'g');
    for (const s of [-1, 1]) { c.circ(x + s * 7, y + 22, 4, 'b'); c.hline(x + s * 7 - 2, y + 20, 4, 'd'); }
    const paw = (px, py) => { c.line(x + Math.sign(px - x) * 8, y + 7, px, py, 'e', 4); c.circ(px, py, 3, 'b'); for (const i of [-2, 0, 2]) c.px(px + i, py - 3, 'g'); };
    if (act) { paw(x - 19, y - 8); paw(x + 18, y - 14); } else if (hurt) { paw(x - 17, y + 1); paw(x + 17, y + 1); } else { paw(x - 13, y + 11); paw(x + 13, y + 9); }
    // the head
    const hy = y - 7 + (hurt ? 1 : 0);
    for (const s of [-1, 1]) { c.poly([x + s * 5, hy - 8, x + s * 14, hy - 15, x + s * 13, hy - 2], 'd'); c.poly([x + s * 7, hy - 7, x + s * 12, hy - 12, x + s * 12, hy - 4], 'X'); }
    c.ellipse(x, hy, 15, 11, 'e'); c.ellipse(x - 1, hy - 1, 14, 10, 'f'); c.ellipse(x - 1, hy - 4, 10, 6, 'g'); c.rect(x - 1, hy - 11, 3, 9, 'd');
    tufts(c, x, hy, 14, 9, 'g', 0.2, Math.PI - 0.2, 12);
    c.ellipse(x - 7, hy + 1, 7, 5, 'k'); c.ellipse(x + 7, hy + 1, 7, 5, 'k'); // the mask
    c.ellipse(x, hy + 6, 6, 4, 'W'); c.ellipse(x, hy + 7, 5, 3, 'g'); c.rect(x - 2, hy + 3, 4, 3, 'k'); c.px(x - 1, hy + 3, 'f');
    for (const s of [-1, 1]) {
      const ex = x + s * 7;
      if (hurt) { c.line(ex - 2, hy - 1, ex + 2, hy + 3, 'Y'); c.line(ex + 2, hy - 1, ex - 2, hy + 3, 'Y'); } else if (f === 1) c.hline(ex - 3, hy + 1, 6, 'y'); else { c.circ(ex, hy + 1, 3, 'O'); c.circ(ex, hy + 1, 2, 'Y'); c.rect(ex - s, hy, 2, 3, 'k'); c.line(ex - 3 * s, hy - 1, ex + 3 * s, hy - 4, 'k', 2); }
    }
    if (hurt) c.ellipse(x, hy + 9, 2, 2, 'R'); else if (act) { c.rect(x - 4, hy + 7, 9, 4, 'R'); c.hline(x - 4, hy + 7, 9, 'W'); c.px(x - 2, hy + 8, 'W'); c.px(x + 2, hy + 8, 'W'); } else { c.line(x - 3, hy + 8, x + 4, hy + 7, 'k'); c.px(x + 3, hy + 8, 'W'); }
  },
  /** the old fridge: its door is its mouth */
  (c, x, y, f) => {
    const [act, hurt] = [f === 2, f === 3]; const open = act ? 7 : 0; const dx = hurt ? 2 : 0; const cx = x + dx;
    for (const s of [-1, 1]) { c.rect(cx + s * 11 - 3, y + 23, 6, 5, 'c'); c.hline(cx + s * 11 - 3, y + 23, 6, 'e'); }
    rr(c, cx - 18, y - 25, 37, 50, 7, 't'); rr(c, cx - 18, y - 25, 34, 49, 7, 'T'); rr(c, cx - 17, y - 24, 30, 46, 6, hurt ? 'U' : 'u'); c.vline(cx - 16, y - 18, 36, 'U'); c.hline(cx - 11, y - 24, 20, 'W'); c.rect(cx + 11, y - 18, 2, 38, 'T');
    // rust that has eaten in from the corner, and frost that comes out
    for (const [i, j, w] of [[-17, 17, 6], [-16, 19, 9], [-15, 21, 13], [-17, 15, 3], [8, 21, 6], [10, 19, 4]]) c.hline(cx + i, y + j, w, 'q'); for (const [i, j] of [[-12, 18], [-9, 20], [11, 20]]) c.px(cx + i, y + j, 'l');
    // the mouth
    const my = y + 1; c.rect(cx - 17, my, 34, 3 + open, 'k'); if (open) { c.rect(cx - 15, my + 1, 30, open + 1, '2'); c.rect(cx - 13, my + 2, 26, open - 2, '5'); c.rect(cx - 8, my + 3, 16, 3, '7'); }
    for (let i = -15; i < 16; i += 4) { const l = 3 + ((i * 7 + 60) % 4) + (act ? 1 : 0); c.poly([cx + i, my + 1, cx + i + 3, my + 1, cx + i + 1, my + 1 + l], '7'); c.vline(cx + i + 1, my + 1, l - 1, 'W'); }
    c.hline(cx - 17, my, 34, 'T');
    // the handle hangs out like a tongue of steel
    c.rect(cx + 13, y - 14, 4, 12, 'd'); c.vline(cx + 13, y - 14, 12, 'W'); c.vline(cx + 14, y - 14, 12, 'g'); c.rect(cx + 13, my + 6 + open, 4, 9, 'd'); c.vline(cx + 13, my + 6 + open, 9, 'W');
    for (const s of [-1, 1]) {
      const ex = cx - 2 + s * 7; const ey = y - 11;
      if (hurt) { c.line(ex - 3, ey - 3, ex + 3, ey + 3, 'k', 2); c.line(ex + 3, ey - 3, ex - 3, ey + 3, 'k', 2); } else { c.circ(ex, ey, 5, 'k'); if (f === 1) c.hline(ex - 4, ey, 9, '5'); else { c.circ(ex, ey, 4, 'W'); c.circ(ex - s, ey + 1, 2, act ? 'r' : '4'); c.px(ex - s, ey + 1, 'k'); } c.line(ex - 5 * s, ey - 2, ex + 5 * s, ey - 6, 'k', 3); c.line(ex - 5 * s, ey - 3, ex + 5 * s, ey - 7, 'T'); }
    }
    // two magnets and a note nobody has read
    c.rect(cx - 13, y + 11, 8, 7, 'w'); c.hline(cx - 12, y + 13, 5, 'z'); c.hline(cx - 12, y + 15, 4, 'z'); c.circ(cx - 9, y + 11, 1, 'r'); c.circ(cx + 3, y + 14, 1, 'x');
    for (const [i, l] of [[-12, 5], [-4, 3], [5, 6], [11, 4]]) { c.poly([cx + i - 1, y + 25, cx + i + 2, y + 25, cx + i, y + 25 + l], '7'); }
    if (act) for (const [i, j] of [[-25, 0], [-22, 8], [25, 3], [22, -8], [-24, -9]]) { c.px(cx + i, y + j, 'W'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.px(cx + i + a, y + j + b, '7'); }
  },
  /** the great moth: spread over the bulb she wants */
  (c, x, y, f) => {
    const [act, hurt] = [f === 2, f === 3]; const lift = f === 1 ? 3 : act ? -4 : 0;
    for (const s of [-1, 1]) {
      const wing = (pts, col) => c.poly(pts.map((v, i) => (i % 2 ? y + v : x + s * v)), col);
      wing([4, 4, 12, 22 + lift, 21, 20 + lift, 20, 9, 6, -1], 'v'); wing([5, 4, 12, 20 + lift, 19, 18 + lift, 18, 9], 'V'); wing([7, 6, 13, 17 + lift, 16, 15 + lift, 15, 9], 'x');
      wing([3, -5, 17, -20 + lift, 28, -17 + lift, 27, -3 + lift, 19, 10, 4, 6], 'v'); wing([4, -4, 17, -18 + lift, 26, -15 + lift, 25, -3 + lift, 18, 8, 5, 5], 'V'); wing([5, -3, 16, -14 + lift, 17, -12 + lift, 7, 1], 'x');
      const [ex, ey] = [x + s * 19, y - 5 + lift]; c.circ(ex, ey, 6, 'k'); c.circ(ex, ey, 5, hurt ? 'R' : 'q'); c.circ(ex, ey, 4, hurt ? 'r' : 'O'); c.circ(ex, ey, 2, 'Y'); c.circ(ex + s, ey, 1, 'k');
      for (const [i, j] of [[25, -13], [26, -9], [25, 0], [22, 5], [17, 17], [13, 19]]) c.px(x + s * i, y + j + lift, 'X');
      // feathered antennae
      for (let k = 0; k < 9; k += 1) { const [ax, ay] = [x + s * (3 + k * 1.3), y - 13 - k * 1.2 + (k > 5 ? (k - 5) * 0.6 : 0)]; c.px(Math.round(ax), Math.round(ay), 'w'); c.px(Math.round(ax + s), Math.round(ay - 1), 'z'); if (k % 2) { c.px(Math.round(ax - s), Math.round(ay - 2), 'w'); c.px(Math.round(ax + s), Math.round(ay + 1), 'z'); } }
    }
    c.ellipse(x, y + 8, 5, 10, 'l'); for (let k = 0; k < 4; k += 1) c.hline(x - 4 + (k > 2 ? 1 : 0), y + 4 + k * 4, 9 - (k > 2 ? 2 : 0), k % 2 ? 'j' : 'n');
    c.ellipse(x, y - 2, 9, 6, 'z'); c.ellipse(x - 1, y - 3, 7, 4, 'w'); tufts(c, x, y - 1, 7, 5, 'w', 0, Math.PI, 12); // her collar
    c.circ(x, y - 9, 7, 'm'); c.circ(x - 1, y - 10, 5, 'n');
    for (const s of [-1, 1]) { const ex = x + s * 4; if (hurt) { c.line(ex - 2, y - 11, ex + 2, y - 7, 'k'); c.line(ex + 2, y - 11, ex - 2, y - 7, 'k'); } else { c.circ(ex, y - 9, 3, 'k'); if (f !== 1) { c.circ(ex, y - 9, 2, 'r'); c.px(ex - 1, y - 10, 'X'); } } }
    if (act) { c.rect(x - 2, y - 5, 5, 4, 'k'); c.hline(x - 1, y - 5, 3, 'W'); c.px(x - 1, y - 2, 'W'); c.px(x + 1, y - 2, 'W'); } else c.hline(x - 1, y - 4, 3, 'j');
  },
];
scene('bounce_bosses', { w: FOE * 4, h: FOE * 3 }, (c) => FOES.forEach((foe, j) => { for (let f = 0; f < 4; f += 1) { foe(c, f * FOE + 30, j * FOE + 30, f); rim(c, f * FOE, j * FOE, FOE, FOE, 'k'); } }));

// ---------------------------------------------------------------- what they do to a bulb: 20 x 20 each. Bulb and star in ice, bulb and star without light
scene('bounce_states', { w: PEG * 4, h: PEG }, (c) => {
  for (const [i, peg] of [[0, PEGS[1]], [1, PEGS[2]]]) {
    const [x, y] = [i * PEG + 10, 10]; peg(c, x, y, 0);
    for (let j = -9; j <= 9; j += 1) for (let k = -9; k <= 9; k += 1) { if (Math.max(Math.abs(j), Math.abs(k)) > 8) continue; const edge = Math.max(Math.abs(j), Math.abs(k)) === 8; if (edge) c.px(x + k, y + j, j < 0 || k < 0 ? 'W' : '5'); else if (c.is(x + k, y + j, '.')) c.px(x + k, y + j, (j + k) % 7 === 0 ? '7' : '5'); else if ((j + k) % 3 === 0) c.px(x + k, y + j, '6'); }
    for (const [a, b, l] of [[-6, -6, 5], [-6, -4, 3], [2, 5, 4]]) c.line(x + a, y + b + l, x + a + l, y + b, 'W'); for (const [a, b] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) c.px(x + a, y + b, '_');
    c.rect(x - 6, y + 9, 2, 1, '7'); c.px(x + 3, y + 9, '7');
  }
  const [bx, y] = [2 * PEG + 10, 10]; c.circ(bx, y - 1, 6, 'd'); c.circ(bx, y - 1, 5, 'b'); c.circ(bx - 1, y - 2, 4, 'c'); c.rect(bx - 2, y + 5, 5, 3, 'd'); c.hline(bx - 2, y + 5, 5, 'e'); c.rect(bx - 3, y + 4, 7, 1, 'c'); c.hline(bx - 4, y - 4, 2, 'f'); c.vline(bx - 5, y - 3, 2, 'f'); c.line(bx - 1, y + 2, bx + 2, y - 1, 'e'); c.line(bx - 2, y - 1, bx, y + 1, 'a');
  const gx = 3 * PEG + 10; PEGS[2](c, gx, y, 0); for (const [from, to] of [['W', 'g'], ['Y', 'f'], ['y', 'e'], ['O', 'd'], ['o', 'c'], ['q', 'b'], ['p', 'a']]) c.recolor({ [from]: to }, [gx - 10, 0, PEG, PEG]);
  for (let i = 0; i < 4; i += 1) rim(c, i * PEG, 0, PEG, PEG, 'k');
});

// ---------------------------------------------------------------- small marks: 13 x 13. A better appliance, three faces for the meter, a claw over what is marked, an arrow for the tour
scene('bounce_badges', { w: 13 * 6, h: 13 }, (c) => {
  const at = (i) => i * 13 + 6;
  c.circ(at(0), 6, 5, 'k'); c.circ(at(0), 6, 4, 'o'); c.circ(at(0) - 1, 5, 3, 'O'); c.rect(at(0) - 1, 3, 2, 7, 'W'); c.rect(at(0) - 3, 5, 7, 2, 'W'); c.vline(at(0) + 1, 7, 3, 'k');
  { const x = at(1); for (const s of [-1, 1]) c.poly([x + s * 2, 3, x + s * 5, 0, x + s * 5, 5], 'f'); c.ellipse(x, 6, 6, 5, 'f'); c.ellipse(x, 5, 4, 2, 'g'); c.rect(x - 5, 5, 11, 3, 'k'); c.px(x - 3, 6, 'Y'); c.px(x - 2, 6, 'Y'); c.px(x + 2, 6, 'Y'); c.px(x + 3, 6, 'Y'); c.rect(x - 1, 8, 3, 2, 'W'); c.px(x, 8, 'k'); }
  { const x = at(2); rr(c, x - 4, 0, 10, 12, 2, 'T'); rr(c, x - 4, 0, 8, 12, 2, 'u'); c.rect(x - 3, 2, 3, 3, 'W'); c.rect(x + 1, 2, 3, 3, 'W'); c.px(x - 2, 4, 'k'); c.px(x + 2, 4, 'k'); c.rect(x - 4, 6, 9, 2, 'k'); for (const i of [-3, -1, 1, 3]) c.px(x + i, 7, 'W'); }
  { const x = at(3); for (const s of [-1, 1]) { c.poly([x + s, 5, x + s * 6, 1, x + s * 6, 7, x + s * 2, 9], 'V'); c.px(x + s * 4, 4, 'O'); c.px(x + s * 3, 10, 'x'); c.px(x + s * 2, 1, 'w'); } c.rect(x - 1, 3, 3, 8, 'n'); c.px(x - 1, 4, 'r'); c.px(x + 1, 4, 'r'); }
  { const x = at(4); for (const i of [-4, 0, 4]) { c.line(x + i, 1, x + i - 1, 5, 'r', 2); c.px(x + i - 1, 6, 'X'); } c.hline(x - 5, 0, 12, 'R'); }
  { const x = at(5); c.rect(x - 1, 1, 4, 5, 'O'); c.vline(x - 1, 1, 5, 'Y'); c.poly([x - 4, 6, x + 6, 6, x + 1, 11], 'O'); c.line(x - 4, 6, x + 1, 11, 'Y'); }
  for (let i = 0; i < 6; i += 1) rim(c, i * 13, 0, 13, 13, 'k');
});

// ---------------------------------------------------------------- how they come: a shape behind the roofs, only its eyes lit. 176 x 112 each, standing on the lower edge
const SHADE = { w: 176, h: 112 };
/** Turns whatever is drawn in a cell into a shape against the night: dark, with the moon along its upper left edge. */
const moonlit = (c, x0, w, h) => { const lit = []; for (let j = 0; j < h; j += 1) for (let i = x0; i < x0 + w; i += 1) if (!c.is(i, j, '.') && i > x0 && j > 0) { if (c.is(i, j - 1, '.')) lit.push([i, j, '4']); else if (c.is(i - 1, j, '.')) lit.push([i, j, '3']); } for (const [i, j, k] of lit) c.px(i, j, k); };
scene('bounce_shades', { w: SHADE.w * 3, h: SHADE.h }, (c) => {
  { // the raccoon
    const x = 88; c.ellipse(x, 112, 66, 34, 'K'); c.ellipse(x, 66, 48, 36, 'K'); for (const s of [-1, 1]) c.poly([x + s * 16, 40, x + s * 47, 8, x + s * 46, 58], 'K');
    c.ellipse(x + 62, 74, 24, 34, 'K'); for (let k = 0; k < 14; k += 1) { const t = Math.PI * (0.12 + k * 0.058); for (const s of [-1, 1]) c.line(x + Math.round(Math.cos(t) * 46) * s * (Math.cos(t) < 0 ? 0 : 1), 66 + Math.round(Math.sin(t) * 34), x + Math.round(Math.cos(t) * 51) * s * (Math.cos(t) < 0 ? 0 : 1), 70 + Math.round(Math.sin(t) * 37), 'K', 2); }
    moonlit(c, 0, SHADE.w, SHADE.h);
    for (const s of [-1, 1]) { c.poly([x + s * 9, 72, x + s * 13, 62, x + s * 36, 54, x + s * 34, 70, x + s * 20, 78], 'q'); c.poly([x + s * 11, 71, x + s * 14, 64, x + s * 34, 57, x + s * 32, 69, x + s * 20, 76], 'O'); c.poly([x + s * 14, 70, x + s * 17, 66, x + s * 31, 61, x + s * 29, 68, x + s * 20, 73], 'Y'); c.rect(x + s * 22 - 1, 61, 4, 12, 'k'); }
    c.ellipse(x, 84, 6, 4, 'k'); c.hline(x - 3, 81, 5, '4'); c.line(x - 16, 95, x + 18, 91, 'q', 2); for (const i of [-10, 10]) c.poly([x + i, 93, x + i + 5, 92, x + i + 2, 99], 'w');
    for (const [i, j] of [[70, 62], [80, 76], [62, 84], [74, 94]]) { c.circ(x + i, j, 3, 'q'); c.circ(x + i, j, 1, 'O'); }
  }
  { // the fridge
    const x = SHADE.w + 88; rr(c, x - 50, 4, 100, 120, 18, 'K'); c.rect(x + 50, 30, 8, 30, 'K'); c.rect(x + 50, 80, 8, 24, 'K'); moonlit(c, SHADE.w, SHADE.w, SHADE.h);
    for (const s of [-1, 1]) { c.poly([x + s * 8, 42, x + s * 36, 28, x + s * 36, 46, x + s * 22, 54, x + s * 10, 52], '4'); c.poly([x + s * 10, 43, x + s * 34, 31, x + s * 34, 45, x + s * 22, 52, x + s * 12, 50], '7'); c.poly([x + s * 14, 44, x + s * 31, 36, x + s * 31, 44, x + s * 22, 49, x + s * 14, 48], 'W'); c.circ(x + s * 22, 44, 3, 'r'); c.px(x + s * 22, 44, 'k'); }
    c.rect(x - 44, 68, 88, 26, '3'); c.rect(x - 42, 70, 84, 24, '5'); c.rect(x - 34, 72, 68, 20, '6'); c.rect(x - 20, 74, 40, 16, '7');
    for (let i = -42; i < 42; i += 12) { const l = 11 + ((i * 5 + 300) % 9); c.poly([x + i, 68, x + i + 10, 68, x + i + 5, 68 + l], 'K'); c.poly([x + i + 1, 95, x + i + 11, 95, x + i + 6, 95 - l * 0.7], 'K'); }
    for (const [i, j, r] of [[-60, 78, 3], [-68, 92, 4], [64, 74, 3], [72, 90, 4], [-52, 100, 3], [58, 102, 3]]) { c.circ(x + i, j, r, '4'); c.circ(x + i - 1, j - 1, r - 2, '5'); }
  }
  { // the moth
    const x = SHADE.w * 2 + 88;
    for (const s of [-1, 1]) { c.poly([x + s * 4, 58, x + s * 36, 16, x + s * 66, 6, x + s * 84, 14, x + s * 82, 48, x + s * 62, 76, x + s * 12, 86], 'K'); c.poly([x + s * 6, 74, x + s * 58, 74, x + s * 70, 100, x + s * 52, 112, x + s * 18, 112], 'K'); for (let k = 0; k < 14; k += 1) { const [ax, ay] = [x + s * (7 + k * 2.4), 34 - k * 2.1 + (k > 9 ? (k - 9) * 1.4 : 0)]; c.rect(Math.round(ax), Math.round(ay), 2, 2, 'K'); c.line(Math.round(ax), Math.round(ay), Math.round(ax + s * 3), Math.round(ay + 5), 'K'); c.line(Math.round(ax), Math.round(ay), Math.round(ax - s * 1), Math.round(ay - 5), 'K'); } }
    c.ellipse(x, 46, 15, 14, 'K'); c.ellipse(x, 86, 13, 30, 'K'); c.ellipse(x, 62, 20, 12, 'K'); moonlit(c, SHADE.w * 2, SHADE.w, SHADE.h);
    for (const s of [-1, 1]) { const [ex, ey] = [x + s * 56, 42]; for (const [r, k] of [[15, 'p'], [14, 'q'], [11, 'O'], [7, 'Y'], [4, 'k']]) c.circ(ex, ey, r, k); c.circ(ex - 1, ey - 1, 1, 'Y'); c.circ(x + s * 45, 94, 5, 'V'); c.circ(x + s * 45, 94, 3, 'x'); c.ellipse(x + s * 8, 46, 5, 6, 'R'); c.ellipse(x + s * 8, 45, 4, 5, 'r'); c.circ(x + s * 7, 43, 1, 'X'); }
  }
});
