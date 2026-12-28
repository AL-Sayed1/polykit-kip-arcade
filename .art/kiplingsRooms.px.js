// Kiplings: the other five rooms of the burrow. They share the nest's shell (.art/kiplingsRoom.px.js): the same rim of bent
// timber, the same floor, the same hill around them. Shelves, ladders and windows stand where arcade/kiplings/rooms.js says.
//
// How they are painted, so that they stay one house:
// - A wall is calm: one tone, a darker one in the corners, a quiet pattern. Nothing is sprinkled on it to fill it.
// - Whatever hangs has something to hang from, whatever is built stands on something or is let into the wall.
// - No thing is cut by a post, a ladder, the rim or the grass: what has no room is not painted.
// - Every room has one thing that catches the eye, and clear air of about 34 pixels over every shelf.
pal(NEST);
(() => { // its tools are its own: other files have tools of the same names

// ---------------------------------------------------------------- tools
const BRASS = ['#7a3d20', 'o', 'O', 'Y'];
const COPPER = ['#54231d', '#8a3f28', '#bf5f33', 'o', 'O'];
/** A shape with a closed outline: `inside` says which pixels are its own, `paint` which colour each of them has. */
function form(c, [x0, y0, x1, y1], inside, paint, line = 'k') {
  for (let y = y0 - 1; y <= y1 + 1; y += 1) for (let x = x0 - 1; x <= x1 + 1; x += 1) {
    if (inside(x, y)) { const k = typeof paint === 'function' ? paint(x, y) : paint; if (k) c.px(x, y, k); } else if (line && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) c.px(x, y, line);
  }
}
const inOval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / (rx + 0.35)) ** 2 + ((y - cy) / (ry + 0.35)) ** 2 <= 1;
const inBox = (x, y, w, h, r = 0) => (i, j) => {
  if (i < x || j < y || i >= x + w || j >= y + h) return false;
  const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0); const dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0);
  return dx * dx + dy * dy <= r * r + 0.3;
};
/** Inside a polygon whose corners lie on pixel corners. */
const inShape = (pts) => (x, y) => {
  let hit = false; const [px, py] = [x + 0.5, y + 0.5];
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) { const [ax, ay, bx, by] = [pts[i], pts[i + 1], pts[j], pts[j + 1]]; if ((ay > py) !== (by > py) && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) hit = !hit; }
  return hit;
};
/** Tones of something round, by where on it a pixel lies: lit from the upper left. cols goes from dark to bright. */
const ball = (cx, cy, rx, ry, cols) => (x, y) => { const v = -((x - cx) / rx) * 0.62 - ((y - cy) / ry) * 0.78; return cols[v > 0.74 && cols.length > 3 ? 3 : v > 0.22 ? 2 : v > -0.5 ? 1 : 0]; };
/** A thick bar from one point to another: outline, body, a lit upper edge and a dark lower one. */
function bar(c, x0, y0, x1, y1, t, [low, mid, lit]) {
  const n = Math.hypot(x1 - x0, y1 - y0); const [ux, uy] = [(x1 - x0) / n, (y1 - y0) / n];
  const at = (x, y) => [(x - x0) * ux + (y - y0) * uy, (x - x0) * -uy + (y - y0) * ux];
  const up = ux > 0 || (ux === 0 && uy < 0) ? -1 : 1; // which side of it faces the light
  form(c, [Math.floor(Math.min(x0, x1) - t), Math.floor(Math.min(y0, y1) - t), Math.ceil(Math.max(x0, x1) + t), Math.ceil(Math.max(y0, y1) + t)], (x, y) => { const [a, b] = at(x, y); return a >= 0 && a <= n && Math.abs(b) <= t / 2; }, (x, y) => { const b = at(x, y)[1] * up; return b > t / 2 - 1.2 ? lit : b < -t / 2 + 1.2 ? low : mid; });
}
/** The wall in shadow: every tone of it one step darker inside a region. */
const shadeWall = (c, tones, where) => c.recolor(Object.fromEntries(tones.slice(1).map((t, i) => [t, tones[i]])), where);

/** The hill around a room, its walls (wall: paints one pixel of them), and the rim of timber that holds both apart. */
function shellOf(c, seed, wall) {
  earth(c, -80, -62, 640, 140, (x, y) => y > hill(x) && !inRoom(x, y), ['t', 's', 's', 'r', 'r', 'q'], 3 + seed);
  earth(c, -80, 78, 640, 192, (x, y) => !inRoom(x, y), ['q', 'q', 'q', 'p', 'p'], 4 + seed);
  const rng = c.rng(seed * 7);
  for (const [x, y] of [[-54, -18], [60 + seed * 9, -24], [210, -30], [330 - seed * 6, -20], [420, -26], [528, -20], [-44, 80 + seed * 5], [-56, 160], [520, 70 + seed * 4], [530, 156]]) stone(c, x, y, 7 + Math.floor(rng() * 4), 5 + Math.floor(rng() * 3), y > 40);
  for (const [x, dx, dy, t, b] of [[126 + seed * 9, 14, 40, 6, 5], [262 - seed * 4, -12, 34, 4, 5], [380, 12, 38, 5, 6], [500, -14, 60, 6, 6], [-28, 10, 60, 6, 5]]) root(c, x, hill(x) + 6, dx, dy, t, b, seed + x, 4);
  moss(c, -80, 560, hill, 11 + seed, 6);
  for (const [i, x] of [-52, 22, 100, 236, 322, 446, 530].entries()) { const [col, d] = [['X', 'x'], ['O', 'o'], ['E', 'e'], ['w', 'z']][(i + seed) % 4]; const y = hill(x); c.vline(x, y - 9, 9, 'V'); c.px(x + 1, y - 4, 'G'); c.px(x + 2, y - 5, 'g'); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]) c.px(x + a, y - 11 + b, a + b > 0 ? d : col); c.px(x, y - 11, 'Y'); }
  for (let y = 0; y <= FLOOR_Y + 5; y += 1) for (let x = 4; x < 476; x += 1) if (inRoom(x, y)) c.px(x, y, wall(x, y));
}
/** The rim of bent timber, bound with rope where its pieces meet: pixel for pixel the nest's. */
function rimOf(c) {
  for (let y = 4; y <= FLOOR_Y + 5; y += 1) for (let x = -4; x < 484; x += 1) {
    if (inRoom(x, y)) continue;
    let d = 9; for (let a = 0; a < 16; a += 1) for (const q of [1, 2, 3, 4, 5, 6, 7, 8]) if (q < d && inRoom(Math.round(x + Math.cos((a / 16) * TAU) * q), Math.round(y + Math.sin((a / 16) * TAU) * q))) d = q;
    if (d <= 8) c.px(x, y, 'kkijjlmnk'[d] || 'k');
  }
  for (const [x, y, across] of [[98, 13, true], [210, 9, true], [270, 9, true], [382, 13, true], [1, 104, false], [478, 104, false]]) for (let i = 0; i < 9; i += 1) for (let j = -4; j <= 4; j += 1) { const [px, py] = across ? [x + i, y + j] : [x + j, y + i]; c.px(px, py, i === 0 || i === 8 || Math.abs(j) === 4 ? 'k' : i % 2 ? 'z' : 'Z'); }
}
/** The first row of the room under its ceiling at x. */
const ceiling = (x) => { let y = 10; while (!inRoom(x, y) && y < 120) y += 1; return y; };
/** How deep in the room a place of the wall is: 0 in the corners to about 4 in its middle. */
const depthOf = (x, y, cx = 240, cy = 104) => 3.9 - Math.hypot((x - cx) / 1.7, (y - cy) * 1.05) / 58;

/** Light on a wall in clean steps, no dither: it falls off towards the corners. */
const pooled = (cols, v) => cols[Math.max(0, Math.min(cols.length - 1, Math.floor(v)))];

/** A round window of eight bent pieces of timber. bars: 'cross' or 'star'. */
function windowOf(c, { x: wx, y: wy, r }, bars = 'cross') {
  for (let y = -r - 9; y <= r + 9; y += 1) for (let x = -r - 9; x <= r + 9; x += 1) {
    const d = Math.hypot(x + 0.5, y + 0.5); if (d >= r + 8.2) continue;
    const l = -(x * 0.6 + y) / (d || 1);
    const joint = d > r + 1 && Math.abs(((Math.atan2(y + 0.5, x + 0.5) / TAU) * 8 + 8.5) % 1 - 0.5) < 0.012;
    c.px(wx + x, wy + y, d > r + 7.1 ? 'k' : d > r + 5.9 ? (l > 0.1 ? 'n' : 'l') : joint ? 'i' : d > r + 3.1 ? (l > 0 ? 'm' : 'l') : d > r + 2 ? 'j' : d > r + 0.9 ? (l < -0.2 ? 'm' : 'i') : d > r - 0.2 ? 'k' : '_');
  }
  c.rect(wx - 2, wy - r, 5, r * 2, 'k'); c.rect(wx - 1, wy - r, 3, r * 2, 'l'); c.vline(wx - 1, wy - r, r * 2, 'n'); c.vline(wx + 1, wy - r, r * 2, 'j');
  if (bars === 'star') for (const [cols, wide] of [['k', 5], ['nlj', 3]]) for (const way of [-1, 1]) for (let i = -r; i < r; i += 1) { const y = Math.round(i * 0.577 * way); if (Math.hypot(i, y) > r - 0.5) continue; for (let j = 0; j < wide; j += 1) c.px(wx + i, wy + y + j - (wide >> 1), cols[j % cols.length]); }
  if (bars === 'cross') { c.rect(wx - r, wy - 2, r * 2, 5, 'k'); c.rect(wx - r, wy - 1, r * 2, 3, 'l'); c.hline(wx - r, wy - 1, r * 2, 'n'); c.hline(wx - r, wy + 1, r * 2, 'j'); }
  c.circ(wx, wy, 4, 'k'); c.circ(wx, wy, 3, 'l'); c.circ(wx - 1, wy - 1, 1, 'n');
}
/** The nest's ladder: it leans on the edge of a shelf and is hooked over it. x, y: where it meets it, foot: where it stands. */
function ladderOf(c, { x, y, foot }) {
  const at = (yy, off) => Math.round(x + off + ((foot - x) * (yy - y)) / (202 - y));
  for (let yy = y - 8; yy < 203; yy += 11) { const X = at(yy, -7); c.rect(X, yy - 1, 12, 6, 'k'); c.rect(X, yy, 12, 4, 'm'); c.hline(X, yy, 12, 'n'); c.hline(X, yy + 3, 12, 'j'); c.hline(X + 3, yy + 1, 5, 'n'); }
  for (const off of [-10, 5]) { for (let yy = y - 14; yy < 205; yy += 1) { const X = at(yy, off); c.rect(X - 1, yy, 6, 1, 'k'); [...'nmlj'].forEach((k, i) => c.px(X + i, yy, k)); } const X = at(y - 14, off); c.rect(X - 1, y - 15, 6, 1, 'k'); c.hline(X, y - 14, 4, 'n'); }
  for (let yy = y - 8; yy < 203; yy += 11) for (const off of [-10, 5]) { c.px(at(yy, off) + 1, yy + 1, 'i'); c.px(at(yy, off) + 2, yy + 2, 'j'); }
  for (const off of [-10, 5]) { const X = at(y, off); c.rect(X - 1, y - 3, 6, 5, 'k'); c.rect(X, y - 2, 4, 3, 'D'); c.hline(X, y - 2, 4, 'f'); c.px(X + 3, y, 'd'); }
}
/** Rope or chain from y0 down to y1. */
const ropeOf = (c, x, y0, y1) => { for (let j = y0; j < y1; j += 1) { c.px(x - 1, j, 'k'); c.px(x + 3, j, 'k'); for (let i = 0; i < 3; i += 1) c.px(x + i, j, (i + j) % 4 === 0 ? 'Z' : (i + j) % 4 === 1 ? 'k' : 'z'); } };
const chainOf = (c, x, y0, y1) => { for (let j = y0; j < y1; j += 1) { const q = (j - y0) % 6; c.rect(x - 1, j, 5, 1, 'k'); if (q < 4) { c.px(x, j, q === 0 || q === 3 ? 'k' : 'f'); c.px(x + 2, j, q === 0 || q === 3 ? 'k' : 'd'); c.px(x + 1, j, q === 0 || q === 3 ? 'D' : 'k'); } else c.px(x + 1, j, 'D'); } };
/** A lashing: rope wound round a timber, w wide and h high. */
const lashOf = (c, x, y, w = 9, h = 9) => { c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, 'z'); for (let j = 2; j < h - 1; j += 2) c.hline(x + 1, y + j, w - 2, 'Z'); };
/** What a rope ends in under a board: a turn round it, a knot, two loose ends. */
const knotOf = (c, x, y, h) => { c.rect(x - 2, y - 1, 7, h + 3, 'k'); c.rect(x - 1, y - 1, 5, h + 2, 'z'); for (let j = 0; j <= h; j += 2) c.hline(x - 1, y + j, 5, 'Z'); c.circ(x + 1, y + h + 4, 3, 'k'); c.circ(x + 1, y + h + 4, 2, 'z'); c.px(x, y + h + 3, 'w'); c.vline(x, y + h + 7, 4, 'Z'); c.vline(x + 2, y + h + 7, 3, 'Z'); };
/** A timber that carries a shelf: from a post's side up to the board's underside. side: 1 goes right, -1 left. */
const strut = (c, x, y, side, size = 12) => bar(c, x, y + size, x + side * size, y, 4, ['i', 'j', 'l']);
/** One of the nest's bent timbers, from the floor into the ceiling. way: to which side it bends. */
function bentTimber(c, x, way) {
  for (let y = 9; y <= FLOOR_Y + 4; y += 1) { const out = Math.round(y < 52 ? ((52 - y) / 43) ** 2 * 22 : 0) * way; if (!inRoom(x + 4 + out, y)) continue; c.rect(x - 1 + out, y, 10, 1, 'k'); [...'nmmlljji'].forEach((k, i) => c.px(x + i + out, y, k)); }
  for (const [y, l] of [[66, 9], [98, 13], [126, 7], [172, 12]]) { c.vline(x + 3, y, l, 'j'); c.vline(x + 5, y + 3, l - 4, 'i'); }
  c.rect(x - 3, 192, 14, 13, 'k'); c.rect(x - 2, 193, 12, 11, 'l'); c.hline(x - 2, 193, 12, 'n'); c.vline(x + 9, 194, 10, 'i'); c.hline(x - 2, 196, 11, 'j');
}

// ---------------------------------------------------------------- the kitchen
const PLASTER = ['#2b181a', '#331c1e', '#3a2022', '#3f2325']; const CHERRY = ['#4a2b2a', '#5a3431', '#6b3b36'];
const TILE = ['#0f2024', '#162b30', '#1b353a', '#23454a']; // the joints, a tile in the shade, a tile, its glaze
/** Bricks in courses: joints, one tone a brick, a lit upper edge. dark: how sooty a place is, 0 to 2. */
function bricks(c, inside, box, dark = () => 0) {
  const SETS = [['#2c1517', '#7a3a32', '#6c302c', '#8c473b', '#9c5545'], ['#241114', '#5a2a28', '#4f2325', '#633230', '#6c3833'], ['#1b0d10', '#3a1c1e', '#34181b', '#3f2022', '#452424']];
  const [x0, y0, x1, y1] = box;
  for (let y = y0; y <= y1; y += 1) for (let x = x0; x <= x1; x += 1) {
    if (!inside(x, y)) continue;
    const row = Math.floor((y + 600) / 7); const bx = (x + 600 + (row % 2) * 7) % 14; const nth = Math.floor((x + 600 + (row % 2) * 7) / 14); const by = (y + 600) % 7;
    const [joint, a, b, hi, top] = SETS[dark(x, y)]; const pick = (nth * 7 + row * 5) % 9;
    c.px(x, y, by === 6 || bx === 13 ? joint : by === 0 ? (pick === 4 ? top : hi) : pick === 4 ? hi : pick % 3 === 0 ? b : a);
  }
}
/** The front of a cupboard: a frame, a panel let into it, a heart sawn out of it. */
function cupboard(c, x, y, w, h, knob) {
  c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, 'j'); c.hline(x + 1, y + 1, w - 2, 'l'); c.vline(x + 1, y + 1, h - 2, 'l');
  c.rect(x + 5, y + 5, w - 10, h - 10, 'h'); c.rect(x + 6, y + 6, w - 11, h - 11, 'l'); c.rect(x + 6, y + 6, w - 12, h - 12, 'i');
  const [hx, hy] = [x + (w >> 1), y + (h >> 1) - 4]; for (const [j, r] of [[0, 3], [1, 4], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]]) c.hline(hx - r, hy + j, r * 2 + 1, 'k'); c.px(hx, hy, 'i');
  const kx = knob > 0 ? x + w - 4 : x + 3; c.circ(kx, y + (h >> 1), 2, 'k'); c.circ(kx, y + (h >> 1), 1, 'O'); c.px(kx - 1, y + (h >> 1) - 1, 'Y');
}
/** A copper pan that hangs from a rail by its handle. */
function pan(c, x, y, r, stem) {
  c.rect(x - 2, y, 5, stem + 3, 'k'); c.rect(x - 1, y + 1, 3, stem + 2, 'j'); c.vline(x - 1, y + 1, stem + 2, 'm'); c.rect(x - 1, y - 4, 3, 5, 'k'); c.vline(x, y - 4, 5, 'D');
  const cy = y + stem + r; form(c, [x - r - 1, cy - r - 1, x + r + 1, cy + r + 1], inOval(x, cy, r, r), (i, j) => { const d = Math.hypot(i - x, j - cy); const v = -((i - x) * 0.62 + (j - cy) * 0.78) / (d || 1); return d > r - 0.8 ? (v > 0.1 ? 'O' : COPPER[1]) : d > r - 1.9 ? (v > 0.1 ? COPPER[2] : COPPER[1]) : Math.abs(d - r * 0.55) < 0.6 && v > 0.55 ? 'Y' : d < r * 0.75 && v < -0.5 && d > r * 0.5 ? COPPER[2] : 'o'; });
}
const paintKitchen = (c) => {
  // plaster with a paper of cherries; below, a rail and glazed tiles, one tone each
  shellOf(c, 1, (x, y) => pooled(PLASTER, depthOf(x, y) + 0.3));
  for (let j = 0; j < 7; j += 1) for (let i = 0; i < 21; i += 1) { // the paper
    const x = 14 + i * 24 + (j % 2) * 12; const y = 30 + j * 16; if (y > 124 || !inRoom(x - 5, y - 6) || !inRoom(x + 5, y - 6)) continue;
    const [stem, red, hi] = depthOf(x, y) < 1.7 ? [PLASTER[3], CHERRY[0], CHERRY[0]] : CHERRY; for (const [a, b] of [[0, -3], [1, -4], [2, -4], [-1, -2], [1, -2], [-2, -1], [2, -1]]) c.px(x + a, y + b, stem); c.rect(x - 3, y, 2, 2, red); c.rect(x + 2, y, 2, 2, red); c.px(x - 3, y, hi); c.px(x + 2, y, hi);
  }
  const RAIL = 132;
  for (let y = RAIL; y <= FLOOR_Y + 5; y += 1) for (let x = 5; x < 475; x += 1) if (inRoom(x, y)) {
    const i = Math.floor((x + 2) / 14); const [tx, ty] = [(x + 2) % 14, (y - 146 + 140) % 14]; const far = Math.abs(i * 14 + 5 - 240) + Math.abs(y - 150) * 0.2 > 178;
    c.px(x, y, tx === 13 || ty === 13 ? TILE[0] : far ? (ty === 0 ? TILE[2] : TILE[1]) : ty === 0 || tx === 0 ? TILE[3] : TILE[2]);
  }
  for (let x = 5; x < 475; x += 1) { const q = ((x + 2) % 14) - 6; for (let j = 0; j < 7; j += 1) c.px(x, 138 + j, Math.abs(q) + Math.abs(j - 3) < 2 ? CHERRY[2] : Math.abs(q) + Math.abs(j - 3) === 4 ? '#2c565a' : TILE[2]); } c.hline(5, 145, 470, TILE[0]);
  c.rect(5, RAIL, 470, 6, 'k'); c.rect(5, RAIL + 1, 470, 4, 'j'); c.hline(5, RAIL + 1, 470, 'm'); c.hline(5, RAIL + 2, 470, 'l'); c.hline(5, RAIL + 4, 470, 'i');

  // ---------------- the hearth: a corner of brick, over it a bell of copper, and the chimney up through the ceiling
  shadeWall(c, PLASTER, [72, 14, 5, 62]);
  bricks(c, (x, y) => inRoom(x, y) && y >= 112 && x < 95, [5, 112, 94, 205], () => 2); c.recolor({ '#3a1c1e': '#281316', '#34181b': '#241114', '#3f2022': '#281316', '#452424': '#2c1517', '#1b0d10': '#170b0e' }, [5, 119, 90, 5]); c.vline(95, 112, 93, 'k');
  bricks(c, (x, y) => x >= 37 && x <= 71 && inRoom(x, y), [37, 14, 71, 78], (x) => (x > 66 ? 1 : 0)); c.vline(36, 16, 62, 'k'); c.vline(72, 14, 64, 'k');
  const HOOD = { x: 54, top: 80, foot: 112 }; const half = (y) => 19 + 23 * Math.max(0, (y - HOOD.top) / (HOOD.foot - HOOD.top)) ** 1.9;
  form(c, [8, HOOD.top, 100, HOOD.foot], (x, y) => y >= HOOD.top && y <= HOOD.foot && Math.abs(x + 0.5 - HOOD.x) < half(y), (x, y) => {
    const u = (x + 0.5 - HOOD.x) / half(y); const seam = Math.abs(Math.abs(u) - 0.36) < 0.7 / half(y); const rivet = seam && (y - HOOD.top) % 6 === 3;
    if (rivet) return 'O'; if (seam) return COPPER[0]; if (y === HOOD.top) return 'O';
    return u < -0.9 ? COPPER[2] : u < -0.72 ? 'o' : u < -0.58 ? 'O' : u < -0.36 ? 'o' : u < 0.05 ? (u < -0.2 ? 'o' : COPPER[2]) : u < 0.36 ? COPPER[2] : u < 0.75 ? COPPER[1] : COPPER[0];
  });
  form(c, [33, 75, 75, 79], inBox(33, 75, 43, 5, 1), (x, y) => (y === 75 ? 'Y' : y === 79 ? BRASS[0] : y === 78 ? 'o' : 'O'));
  form(c, [10, 112, 98, 118], inBox(10, 112, 89, 7, 2), (x, y) => (y === 112 ? 'Y' : y > 117 ? BRASS[0] : y > 115 ? 'o' : (x - 14) % 10 === 0 && y === 114 ? BRASS[0] : 'O'));
  // wood for the stove, piled up beside it
  for (const [x, y, r] of [[107, 195, 7], [122, 196, 6], [135, 197, 5], [115, 183, 6], [128, 185, 5]]) form(c, [x - r - 1, y - r - 1, x + r + 1, y + r + 1], inOval(x, y, r, r), (i, j) => { const d = Math.hypot(i - x, j - y); return d > r - 0.9 ? (i + j < x + y ? 'l' : 'i') : r > 5 && Math.abs(d - r * 0.52) < 0.5 ? 'l' : i === x && j === y ? 'l' : j > y && i === x + 1 && d < r - 1 ? 'l' : 'm'; });

  // ---------------- the plate rack: two boards on ropes from the ceiling, the upper one free to walk on
  shadeWall(c, PLASTER, [130, 99, 68, 3]);
  for (const x of [133, 189]) { const top = ceiling(x) - 6; ropeOf(c, x, top, 121); lashOf(c, x - 3, top - 1); }
  for (const [x, a, b] of [[146, 'B', 'c'], [163, 'x', 'X'], [180, 'a', 'A']]) { form(c, [x - 8, 100, x + 8, 116], inOval(x, 108, 7, 7), (i, j) => { const d = Math.hypot(i - x, j - 108); return d > 5.6 && d < 6.6 ? a : d < 3.4 ? 'z' : i + j < x + 104 ? 'W' : i + j > x + 113 ? 'z' : 'w'; }); }
  board(c, 128, 116, 68, 4, 35);
  board(c, 128, 92, 68, 6, 32);
  for (const x of [133, 189]) { c.rect(x - 2, 91, 7, 9, 'k'); c.rect(x - 1, 91, 5, 8, 'z'); for (const j of [92, 94, 96]) c.hline(x - 1, j, 5, 'Z'); knotOf(c, x, 116, 4); }
  for (const x of [147, 160, 173]) { c.vline(x, 120, 3, 'O'); c.rect(x - 4, 122, 8, 8, 'k'); c.rect(x - 3, 123, 6, 6, 'z'); c.vline(x - 3, 123, 6, 'W'); c.vline(x + 2, 123, 6, 'Z'); c.hline(x - 3, 125, 6, 'B'); c.rect(x + 4, 123, 3, 5, 'k'); c.px(x + 4, 125, 'z'); c.rect(x + 4, 124, 1, 3, PLASTER[3]); c.vline(x + 5, 124, 3, 'z'); }

  windowOf(c, { x: 246, y: 84, r: 32 });
  bentTimber(c, 300, 1);

  // ---------------- the counter: a slab of wood on two cupboards, with a curtain between them
  c.rect(153, 166, 134, 39, 'k'); cupboard(c, 154, 167, 40, 38, 1); cupboard(c, 246, 167, 40, 38, -1);
  c.rect(194, 167, 52, 38, 'k'); for (let x = 195; x < 245; x += 1) { const f = (x - 195) % 10; const hem = 199 + (f > 2 && f < 8 ? 1 : 0); for (let y = 171; y < hem; y += 1) c.px(x, y, f === 0 || f === 9 ? '#4e1a26' : f < 3 ? '#a83a3a' : f < 6 ? '#8c3038' : 'R'); c.px(x, hem - 2, f === 0 || f === 9 ? 'Z' : 'z'); }
  c.hline(195, 168, 50, 'O'); c.hline(195, 169, 50, 'o'); for (let x = 199; x < 245; x += 10) { c.rect(x, 168, 3, 4, 'k'); c.vline(x + 1, 168, 3, 'Y'); }
  board(c, 150, 160, 140, 7, 31);

  // ---------------- the pantry: a loft on posts, let into the wall, and what is kept under it
  const PANTRY = ['#150b0e', '#1d1013', '#251518'];
  c.rect(362, 119, 102, 86, 'k'); for (let x = 363; x < 463; x += 1) for (let y = 120; y < 205; y += 1) c.px(x, y, (x - 363) % 14 === 13 ? PANTRY[0] : y < 125 || x < 367 ? PANTRY[0] : y < 128 ? PANTRY[1] : PANTRY[2]);
  c.rect(363, 156, 100, 5, 'k'); c.rect(363, 156, 100, 4, 'j'); c.hline(363, 156, 100, 'm'); c.hline(363, 157, 100, 'l'); c.rect(363, 161, 100, 4, PANTRY[0]);
  // a cheese with a wedge out of it, a plait of garlic, eggs in a bowl, a bunch of thyme
  form(c, [367, 138, 396, 155], inShape([367, 148, 389, 139, 396, 143, 396, 156, 367, 156]), (x, y) => (inShape([367, 148, 389, 139, 396, 143])(x, y) ? 'Y' : x > 393 ? 'x' : y === 155 ? 'o' : 'O')); c.line(368, 148, 393, 144, 'w');
  for (const [x, y, r] of [[374, 151, 1], [381, 149, 2], [388, 152, 2]]) { c.circ(x, y, r, 'o'); c.hline(x - r + 1, y - r, r * 2 - 1, '#a8482c'); }
  c.vline(405, 120, 5, 'Z'); for (const [x, y] of [[402, 127], [408, 130], [402, 134], [408, 137], [403, 141], [408, 144], [405, 149]]) { form(c, [x - 3, y - 3, x + 3, y + 3], inOval(x, y, 2, 2), ball(x, y, 2, 2, ['Z', 'z', 'w', 'W'])); c.px(x, y - 3, 'Z'); }
  for (const [x, y] of [[422, 143], [434, 143], [428, 141]]) form(c, [x - 4, y - 5, x + 4, y + 5], inOval(x, y, 3, 4), ball(x, y, 3, 4, ['Z', 'z', 'w', 'W']));
  form(c, [416, 145, 440, 155], (x, y) => y >= 145 && y <= 155 && Math.abs(x - 428) <= 11 - ((y - 145) / 10) ** 2 * 5, (x, y) => (y === 145 ? 'C' : y > 147 && y < 150 ? 'w' : x < 421 ? 'A' : x < 433 ? '#3f9a92' : 'a'));
  c.vline(447, 120, 8, 'Z'); for (const [dx, h, k] of [[-5, 15, 'V'], [5, 14, 'v'], [-3, 18, 'g'], [4, 17, 'V'], [0, 19, 'g'], [2, 20, 'V'], [-2, 20, 'V']]) { c.line(447, 128, 447 + dx, 128 + h, k); c.line(448, 128, 448 + dx, 128 + h, 'V'); for (let q = 5; q < h; q += 3) { const X = Math.round(447 + (dx * q) / h); c.px(X - 1, 128 + q, 'G'); c.px(X + 2, 129 + q, 'g'); } } c.rect(445, 128, 6, 3, 'k'); c.rect(446, 128, 4, 2, 'x'); c.hline(446, 128, 4, 'X');
  // below: a barrel on its cradle with a tap, and a basket of roots
  form(c, [368, 163, 404, 199], inOval(386, 182, 17, 17), (x, y) => { const d = Math.hypot(x - 386, y - 182); const l = (x - 386) + (y - 182); return d > 15.6 ? (l < -8 ? 'D' : 'd') : d > 13.6 ? 'k' : (x - 372) % 6 === 5 ? 'i' : d > 11.5 && l > 0 ? 'j' : l < -10 ? 'm' : 'l'; });
  c.rect(385, 183, 4, 5, 'k'); c.rect(383, 187, 8, 5, 'k'); c.rect(384, 188, 6, 3, 'O'); c.hline(384, 188, 6, 'Y'); c.rect(386, 184, 2, 3, 'O'); c.rect(386, 191, 2, 3, 'o');
  for (const [x, w] of [[366, 11], [396, 11]]) { c.rect(x, 193, w, 12, 'k'); c.rect(x + 1, 194, w - 2, 11, 'j'); c.hline(x + 1, 194, w - 2, 'm'); }
  form(c, [418, 163, 454, 176], (x, y) => [[424, 170, 5, 5], [432, 168, 5, 6], [441, 169, 5, 5], [448, 171, 4, 5]].some(([a, b, p, q]) => inOval(a, b, p, q)(x, y)), (x, y) => ((x + Math.round(Math.sin(y) * 2)) % 5 === 0 ? 'v' : (x * 2 - y) % 7 < 2 ? 'G' : y < 169 ? 'g' : 'V'));
  for (const [x, y] of [[424, 177], [448, 178], [432, 175], [441, 176]]) form(c, [x - 5, y - 4, x + 5, y + 6], inOval(x, y, 5, 5), (i, j) => (j < y - 3 && Math.abs(i - x) < 2 ? 'v' : ball(x, y, 5, 5, ['#a8482c', 'o', 'o', 'O'])(i, j)));
  form(c, [416, 179, 456, 204], (x, y) => y >= 180 && y <= 204 && Math.abs(x - 436) <= 19 - (y - 180) * 0.12, (x, y) => { const [i, j] = [Math.floor((x - 410) / 4), Math.floor((y - 183) / 3)]; return y === 180 ? 'n' : y < 183 ? 'l' : (y - 183) % 3 === 2 ? 'i' : (i + j) % 2 ? 'm' : 'j'; });
  for (const [x, w] of [[353, 10], [463, 11]]) { post(c, x, 119, w, 86); }
  strut(c, 364, 120, 1, 11); strut(c, 461, 120, -1, 11);
  board(c, 336, 112, 138, 8, 33);
  for (const x of [357, 466]) { c.rect(x - 2, 114, 5, 4, 'k'); c.rect(x - 1, 115, 3, 2, 'm'); }

  // ---------------- over the pantry: copper pans from big to small and a ladle, on an iron rail
  shadeWall(c, PLASTER, [348, 47, 96, 2]);
  c.rect(343, 42, 104, 5, 'k'); c.rect(344, 43, 102, 3, 'd'); c.hline(344, 43, 102, 'D'); for (const x of [349, 437]) { c.rect(x, 39, 7, 11, 'k'); c.rect(x + 1, 40, 5, 9, 'd'); c.hline(x + 1, 40, 5, 'D'); c.px(x + 3, 41, 'f'); c.px(x + 3, 47, 'k'); }
  pan(c, 369, 49, 10, 8); pan(c, 393, 49, 8, 8); pan(c, 413, 49, 6, 8);
  c.rect(428, 45, 3, 5, 'k'); c.vline(429, 45, 5, 'D'); c.rect(428, 49, 4, 18, 'k'); c.vline(429, 50, 17, 'f'); c.vline(430, 50, 17, 'd'); form(c, [425, 66, 434, 72], (x, y) => y >= 66 && inOval(429.5, 67, 4, 4)(x, y), (x, y) => (y === 66 ? 'f' : x < 429 ? 'D' : 'd'));
  ladderOf(c, { x: 342, y: 112, foot: 334 });
  rimOf(c);
  for (const x of [133, 189]) lashOf(c, x - 3, ceiling(x) - 7);
};
scene('kiplings_wallkitchen', { ...SCENE }, layer('all', VIEW, paintKitchen));

// ---------------------------------------------------------------- the pond: a cave of blue-green stone that water has rounded
const CAVE = ['#0a1a22', '#0e252e', '#13323b', '#173b44', '#204c53'];
const GRIT = ['#22323a', '#374b52', '#50696d', '#76908d', '#a9beb0'];
const WET = ['#0c2934', '#123c49', '#1b5866', '#2f7f8c'];
/** The cave's wall: long stones worn smooth by water, lying on each other in courses that sag. */
const COURSES = [24, 28, 22, 31, 25, 29, 23, 30, 26];
const caveStone = (x, y) => {
  let v = y + 14 + Math.sin(x / 58 + 0.8) * 7 + Math.sin(x / 23 + 2) * 2.5; let n = 0; while (n < COURSES.length - 1 && v >= COURSES[n]) { v -= COURSES[n]; n += 1; }
  const h = COURSES[n]; const long = 74 + ((n * 37) % 41); const at = x + 200 + n * 47 + ((n * n * 13) % 29); const k = Math.floor(at / long); const q = at - k * long;
  const r = 10; const dx = Math.max(r - q, q - (long - 2 - r), 0); const dy = Math.max(r - v, v - (h - 2 - r), 0); const edge = r - Math.hypot(dx, dy); // how far in from the stone's edge
  if (edge < 0) return 0;
  const mx = x - q + long / 2; const dim = depthOf(mx, y - v + h / 2, 270, 100) < 1.75 ? 1 : 0; // a stone is as dark as its middle lies far from the light
  const lit = v < 3 || (edge < 2.4 && q < r + 2 && v < h * 0.55);
  return Math.max(1, (edge < 1 && v > h / 2 ? 1 : lit && q < long * 0.72 && edge < 3 ? 4 : v > h - 7 ? 2 : 3) - dim);
};
/** A boulder: blunt, a little uneven, lit on its shoulder. */
function boulder(c, x, y, w, h, seed, cols = GRIT) {
  const [cx, cy, rx, ry] = [x + w / 2, y + h / 2, w / 2, h / 2];
  const at = (i, j) => [(i + 0.5 - cx) / rx, (j + 0.5 - cy) / ry];
  form(c, [x - 1, y - 1, x + w + 1, y + h + 1], (i, j) => { const [a, b] = at(i, j); const t = Math.atan2(b, a); return i > 0 && i < 480 && Math.abs(a) ** 2.7 + Math.abs(b) ** 2.7 < 1 + Math.sin(t * 3 + seed) * 0.07 + Math.sin(t * 5 + seed * 2) * 0.05; }, (i, j) => {
    const [a, b] = at(i, j); const v = -a * 0.45 - b * 0.85 + Math.sin(i / 4 + seed) * 0.05 + Math.sin(j / 3 + seed * 2) * 0.04; return cols[v > 0.78 ? 4 : v > 0.42 ? 3 : v > -0.32 ? 2 : v > -0.72 ? 1 : 0];
  });
  if (cols === GRIT && w >= 30 && h > 30) { const rng = c.rng(seed * 31); const way = rng() < 0.5 ? 1 : -1; let X = Math.round(cx - way * 3 + (rng() - 0.5) * rx * 0.6); let Y = Math.round(cy - ry * 0.45 + rng() * ry * 0.4); const long = 8 + Math.floor(rng() * 4); for (let i = 0; i < long; i += 1) { c.px(X, Y, cols[1]); if (rng() < 0.6) X += way; if (rng() < 0.75) Y += 1; } }
}
/** Something that grows: thick along a path, tapering, lit on the side that faces up. at: 0..1 -> [x, y], thick: 0..1 -> half its width. */
function limb(c, at, thick, cols, n = 160) {
  const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; const [x, y] = at(t); const [a, b] = at(Math.min(1, t + 0.01)); const [p, q] = at(Math.max(0, t - 0.01)); const l = Math.hypot(a - p, b - q) || 1; let [nx, ny] = [-(b - q) / l, (a - p) / l]; if (nx * 0.5 + ny > 0) { nx = -nx; ny = -ny; } return [x, y, nx, ny, thick(t)]; });
  for (const [x, y, , , r] of pts) c.circ(Math.round(x), Math.round(y), Math.round(r) + 1, 'k');
  for (const [x, y, nx, ny, r] of pts) for (let b = -r; b <= r; b += 0.5) { const v = b / (r || 1); c.px(Math.round(x + nx * b), Math.round(y + ny * b), cols[r < 1 ? 1 : v > 0.66 ? 3 : v > 0.1 ? 2 : v > -0.55 ? 1 : 0]); }
}
/** A cushion of moss on a stone or a root: thin at both ends, a few blades standing on it. */
function cushion(c, x0, x1, line, seed, deep = 4) {
  const rng = c.rng(seed); const thick = (x) => Math.max(1, Math.round((deep + Math.sin(x / 3.7 + seed) * 1.3 + Math.sin(x / 8 + seed * 2)) * Math.min(1, Math.sqrt(Math.min(x - x0 + 1, x1 - x) / 7))));
  for (let x = x0; x < x1; x += 1) { const y = line(x); const h = thick(x); c.vline(x, y, h, 'g'); if (h > 2) c.px(x, y + h - 1, 'V'); if (h > 3) c.px(x, y + h - 2, thick(x - 1) > h ? 'V' : 'g'); c.px(x, y + h, 'v'); c.px(x, y, 'G'); if (h > 4 && thick(x - 1) < h) c.px(x, y + 1, 'G'); }
  for (let x = x0 + 3; x < x1 - 3; x += 5 + Math.floor(rng() * 7)) { const y = line(x); const h = 1 + Math.floor(rng() * 2); const w = rng() < 0.5 ? -1 : 1; c.vline(x, y - h, h, 'g'); c.px(x + w, y - h - 1, 'G'); }
}
/** Ivy that hangs from x0, y0: a stem and leaves to both sides. */
const ivy = (c, x0, y0, n, seed) => { for (let i = 0; i < n; i += 1) { const y = y0 + i; const x = x0 + Math.round(Math.sin(i / 5 + seed) * 1.6); c.px(x, y, 'V'); if (i % 4 === 2) { const lx = x + (i % 8 === 2 ? -3 : 3); c.rect(lx - 2, y - 1, 5, 4, 'v'); c.vline(x, y - 1, 4, 'V'); c.rect(lx - 1, y - 1, 3, 3, 'g'); c.px(lx, y + 2, 'g'); c.px(lx - 1, y - 1, 'G'); c.px(lx, y - 1, 'G'); } } };
/** A crystal: a six-sided needle that leans by a, with three of its faces to be seen. */
function crystal(c, x, y, long, w, a, [low, mid, lit, hi]) {
  const [sx, sy] = [Math.sin(a), -Math.cos(a)]; const to = (i, j) => [(i + 0.5 - x) * sx + (j + 0.5 - y) * sy, (i + 0.5 - x) * -sy + (j + 0.5 - y) * sx];
  const half = (q) => (q > long - w ? ((long - q) / w) * (w / 2) : w / 2);
  form(c, [Math.floor(x - long), Math.floor(y - long - 2), Math.ceil(x + long), y + 2], (i, j) => { const [q, b] = to(i, j); return q >= 0 && q <= long && Math.abs(b) <= half(q); }, (i, j) => { const [q, b] = to(i, j); const u = b / (w / 2); return q > long - w * 0.9 ? (u < 0 ? hi : lit) : u < -0.62 ? hi : u < -0.1 ? lit : u < 0.45 ? mid : low; });
}
/** The nest's toadstool in other colours. */
function toadstool(c, x, y, w, h, st, [low, mid, lit]) {
  c.rect(x - 2, y - st - 1, 5, st + 2, 'k'); c.rect(x - 1, y - st - 1, 3, st + 1, 'w'); c.vline(x + 1, y - st - 1, st + 1, 'z');
  form(c, [x - w, y - st - h, x + w, y - st], (i, j) => j <= y - st && ((i - x) / (w + 0.3)) ** 2 + ((j - (y - st)) / (h + 0.3)) ** 2 <= 1, (i, j) => (j === y - st ? low : i < x + w * 0.1 && j < y - st - h * 0.3 ? lit : mid));
  for (const [i, j] of [[-0.45, -0.45], [0.3, -0.7], [0.55, -0.25]]) { const [sx, sy] = [Math.round(x + i * w), Math.round(y - st + j * h)]; c.px(sx, sy, 'W'); if (w > 5) c.px(sx + 1, sy, 'W'); }
}
const paintPond = (c) => {
  shellOf(c, 2, (x, y) => CAVE[caveStone(x, y)]);

  // ---------------- the ledge: a slab on boulders, and the grotto between them
  form(c, [8, 118, 108, 205], (x, y) => x >= 8 && x < 109 && y >= 118 && y <= 205, (x, y) => ['#070e16', '#0a1722', '#0f2230', '#15303f'][Math.max(0, Math.min(3, Math.floor(4 - Math.hypot((x - 48) / 40, (y - 206) / 62) * 3.4)))]);
  for (const [x, l, w] of [[34, 12, 7], [48, 7, 5], [72, 15, 8], [86, 8, 5]]) form(c, [x - w, 118, x + w, 122 + l], (i, j) => j >= 118 && j <= 121 + l && Math.abs(i - x) <= (w / 2) * (1 - (j - 119) / (l + 2)), (i) => (i < x ? GRIT[2] : GRIT[1]));
  crystal(c, 30, 205, 34, 8, -0.3, ['#134449', 'a', '#3aa598', 'A']); crystal(c, 48, 205, 32, 8, 0.34, ['#134449', 'a', '#3aa598', 'A']); crystal(c, 38, 205, 52, 11, 0.02, ['a', '#2f8f88', 'A', 'C']);
  crystal(c, 84, 205, 20, 6, -0.4, ['#5e3058', 'e', '#c274a8', 'E']); crystal(c, 90, 205, 32, 8, 0.12, ['#5e3058', 'e', 'E', 'w']);
  toadstool(c, 66, 204, 8, 7, 11, ['a', '#3aa598', 'C']); toadstool(c, 75, 204, 5, 4, 6, ['a', '#3aa598', 'C']);
  for (const [x, y, w, h, s] of [[-8, 118, 24, 32, 1], [-10, 147, 30, 30, 2], [-8, 174, 24, 33, 3], [98, 118, 26, 30, 4], [96, 145, 25, 32, 5], [98, 174, 28, 34, 6]]) boulder(c, x, y, w, h, s);
  for (const [x, w, k] of [[-8, 58, 1], [51, 40, 2], [92, 33, 3]]) { // three stones laid across
    const low = (i) => 120 + Math.round(Math.sin(i / 9 + k * 2) * 1.4); form(c, [x, 106, x + w - 1, 123], (i, j) => i > 0 && i >= x && i < x + w && j >= 106 && j <= low(i) && inBox(x, 102, w, 30, 4)(i, j) && inBox(x, 90, w, low(i) - 89, 4)(i, j) && !((i === x || i === x + w - 1) && j < 108), (i, j) => (j === 106 ? GRIT[4] : j < 109 + Math.sin(i / 9) ? GRIT[3] : j < 115 + Math.sin(i / 13) * 1.5 ? (i > x + w - 6 ? GRIT[1] : GRIT[2]) : j > low(i) - 2 ? GRIT[0] : GRIT[1])); }
  cushion(c, 6, 74, () => 106, 5, 5); cushion(c, 88, 104, () => 106, 9, 4);

  // ---------------- a lantern in the middle of the wall
  { const [x, y] = [180, 52]; chainOf(c, x - 1, ceiling(x) - 5, y - 4); c.ring(x, y - 3, 3, 'k'); c.ring(x, y - 3, 2, 'D');
    form(c, [x - 7, y, x + 7, y + 21], (i, j) => (j >= y && j < y + 4 && Math.abs(i - x) <= 3 + (j - y)) || (j >= y + 4 && j < y + 18 && Math.abs(i - x) <= 5) || (j >= y + 18 && j <= y + 21 && Math.abs(i - x) <= 7), (i, j) => (j < y + 4 || j >= y + 18 ? (j === y || j === y + 18 ? 'f' : i < x ? 'D' : 'd') : Math.abs(i - x) === 5 ? 'd' : Math.abs(i - x) < 2 && j > y + 7 ? 'W' : Math.abs(i - x) < 3 ? 'Y' : 'O')); lashOf(c, x - 4, ceiling(x) - 7); }

  // ---------------- a boulder to hop on
  boulder(c, 158, 190, 20, 16, 7);
  { const side = (y) => { const t = y - 168; return t < 12 ? 12 - Math.sqrt(144 - (12 - t) ** 2) : t < 26 ? -(t - 12) * 0.12 : (t - 26) * 0.2 - 1.7; };
    form(c, [160, 168, 254, 205], (x, y) => y >= 168 && y <= 205 && x >= 166 + side(y) && x <= 250 - side(y), (x, y) => { const t = y - 168; const r = 250 - side(y) - x; const l = x - 166 - side(y); return t === 0 ? GRIT[4] : t < 4 + Math.sin(x / 7) * 1.2 ? GRIT[3] : l < 5 + Math.sin(y / 4) && t < 26 ? GRIT[3] : r < 16 + Math.sin(y / 5) * 3 - t * 0.12 || t > 32 + Math.sin(x / 8) ? (r < 5 ? GRIT[0] : GRIT[1]) : GRIT[2]; });
    for (const [a, b] of [[0, 0], [1, 1], [1, 2], [2, 3], [3, 4], [3, 5], [3, 6], [4, 7], [5, 8], [5, 9], [6, 10]]) c.px(214 + a, 173 + b, GRIT[0]); for (const [a, b] of [[4, 4], [5, 3], [6, 3], [7, 2]]) c.px(214 + a, 173 + b, GRIT[0]);
    cushion(c, 175, 206, () => 168, 3, 4); }

  // ---------------- the window: a hole in the rock with a ring of stones in it
  { const [wx, wy, r] = [300, 54, 34];
    for (let y = -r - 10; y <= r + 10; y += 1) for (let x = -r - 10; x <= r + 10; x += 1) {
      const d = Math.hypot(x + 0.5, y + 0.5); const a = ((Math.atan2(y + 0.5, x + 0.5) / TAU) * 15 + 15) % 15; const nth = Math.floor(a); const n = a - nth; const out = r + 7.6 + Math.sin(nth * 2.4) * 0.9; if (d > out + 1.2) continue;
      const l = -(x * 0.5 + y) / (d || 1); c.px(wx + x, wy + y, d < r ? '_' : d < r + 1 || d > out || n < 0.07 ? 'k' : d > out - 1.6 && l > -0.2 ? GRIT[4] : n > 0.86 || d < r + 2.4 ? GRIT[1] : nth % 3 ? GRIT[3] : GRIT[2]);
    } }

  // ---------------- where the water comes from: a mouth in the rock, and the smooth wet steps it runs down
  form(c, [400, 19, 426, 205], (x, y) => y >= 19 && x >= 400 && x <= 426 && inRoom(x, y), (x, y) => (y < 38 ? '#060c13' : WET[0]));
  for (const [x, y, w, h, s] of [[400, 36, 26, 22, 1], [398, 54, 27, 36, 2], [401, 85, 27, 30, 3], [398, 110, 28, 38, 4], [400, 143, 28, 34, 5], [398, 172, 30, 36, 6]]) boulder(c, x, y, w, h, s, ['#0a222d', ...WET]);
  for (const [x, y, h] of [[404, 38, 160], [409, 37, 60], [409, 118, 40], [416, 37, 34], [416, 84, 52], [421, 38, 104], [421, 156, 44], [412, 150, 46]]) for (let j = y; j < y + h; j += 1) c.px(x, j, c.is(x, j, 'k') ? '#0a222d' : WET[3]);

  // ---------------- the root: out of the bank, over the water, and held between two boulders
  const curve = (t) => { if (t > 0.5) return [304 + (t - 0.5) * 2 * 96, 117]; const u = t * 2; const v = 1 - u; return [v ** 3 * 259 + 3 * v * v * u * 259 + 3 * v * u * u * 266 + u ** 3 * 304, v ** 3 * 206 + 3 * v * v * u * 150 + 3 * v * u * u * 117 + u ** 3 * 117]; };
  for (const [x, y, w, h, s] of [[381, 18, 24, 28, 9], [385, 43, 21, 26, 11], [370, 122, 36, 44, 14]]) boulder(c, x, y, w, h, s);
  for (const [x, l, b] of [[318, 26, 6], [350, 17, -5]]) limb(c, (t) => [x + Math.sin(t * 3) * b, 118 + t * l], (t) => 2.4 * (1 - t), ['i', 'j', 's', 't'], 60);
  limb(c, curve, (t) => (t < 0.12 ? 4 + (0.12 - t) * 28 : 4 + Math.max(0, t - 0.25) * 1.34), ['i', 'j', 's', 'l'], 420); c.hline(298, 112, 100, 'm');
  for (const [t0, t1, b] of [[0.06, 0.2, 1], [0.24, 0.36, -1], [0.33, 0.45, 2], [0.52, 0.62, 1], [0.6, 0.72, -1], [0.74, 0.84, 1], [0.86, 0.95, -1]]) for (let t = t0; t < t1; t += 0.002) { const [x, y] = curve(t); const [p, q] = curve(t + 0.01); const l = Math.hypot(p - x, q - y); c.px(Math.round(x + ((q - y) / l) * b), Math.round(y - ((p - x) / l) * b), 'j'); }
  boulder(c, 382, 67, 24, 29, 13); boulder(c, 389, 94, 18, 31, 12);
  for (const [x, y, w, h, s] of [[366, 176, 26, 31, 15], [382, 164, 25, 42, 16]]) boulder(c, x, y, w, h, s);
  for (const [x, y, w, h, s] of [[420, 20, 20, 24, 4], [422, 42, 28, 44, 5], [424, 84, 20, 25, 6], [421, 106, 33, 46, 7], [423, 149, 24, 28, 8], [420, 174, 36, 34, 10]]) boulder(c, x, y, w, h, s);
  cushion(c, 302, 328, () => 112, 7, 3); cushion(c, 352, 372, () => 112, 12, 3); cushion(c, 427, 446, (x) => 42 + Math.round(((x - 436) / 8) ** 2), 6, 3); cushion(c, 427, 449, (x) => 106 + Math.round(((x - 437) / 9) ** 2), 8, 3);

  // ---------------- reeds on the bank
  for (const [x, dx, h] of [[440, -8, 44], [446, 6, 58], [452, -5, 66], [459, 9, 50], [464, 2, 62]]) form(c, [x - 14, 204 - h, x + 14, 205], (i, j) => { const t = (205 - j) / h; return t >= 0 && t <= 1 && Math.abs(i - x - dx * t * t) <= 1.5 * (1 - t) + 0.6; }, (i, j) => { const t = (205 - j) / h; return i <= x + dx * t * t ? 'g' : 'V'; });
  for (const [x, y] of [[444, 146], [457, 130], [467, 152]]) { c.rect(x - 1, y, 3, 205 - y, 'k'); c.vline(x, y, 205 - y, 'V'); c.vline(x, y - 14, 5, 'Z'); form(c, [x - 2, y - 10, x + 2, y + 4], inBox(x - 2, y - 10, 5, 14, 2), (i) => (i < x - 1 ? 'm' : i < x + 1 ? 'l' : 'j')); }
  ivy(c, 256, 16, 26, 2); ivy(c, 264, 14, 14, 4); ivy(c, 344, 15, 20, 5); ivy(c, 372, 16, 22, 1);
  ladderOf(c, { x: 116, y: 106, foot: 124 });
  rimOf(c);
  lashOf(c, 176, ceiling(180) - 7);
};
scene('kiplings_wallpond', { ...SCENE }, layer('all', VIEW, paintPond));

// ---------------------------------------------------------------- the workshop
const SLATE = ['#11151f', '#1a202e', '#212838', '#293246', '#333e55'];
const OLDBRASS = ['#5c3524', '#94602c', '#c98f3a', '#f0c96a'];
/** Planks laid across, one tone each, nailed at their ends. */
const plankWall = (x, y) => {
  const n = Math.floor((y + 4) / 17); const v = (y + 4) % 17; const long = 118; const at = x + 300 + ((n * 47) % 118); const k = Math.floor(at / long); const q = at - k * long; const mid = x - q + long / 2;
  const base = depthOf(mid, n * 17 + 4, 226, 104) < 1.45 ? 1 : 2;
  if (v === 16 || q === long - 1) return 0;
  if ((q === 3 || q === long - 5) && (v === 4 || v === 11)) return 0; // nails
  if (v === 0) return base + 1;
  const g = (k * 31 + n * 17) % 60; if ((v === 6 && q > 14 + g && q < 38 + g) || (v === 9 && q > 24 + g && q < 40 + g)) return base - 1; // the grain
  return base;
};
/** A cog wheel. r: where its teeth meet the next one's; turn: a part of a tooth. The wall shows between its spokes. */
function cog(c, cx, cy, r, teeth, turn, spokes, cols, hub = 4) {
  const rim = Math.max(3, r * 0.22); const inside = (x, y) => {
    const [dx, dy] = [x - cx, y - cy]; const d = Math.hypot(dx, dy); if (d > r + 2.4) return false;
    const a = Math.atan2(dy, dx) / TAU; if (d > r - 1.8) { const f = Math.abs((((a * teeth + turn) % 1) + 1) % 1 - 0.5); return f > 0.27 + ((d - r) / 4.2) * 0.07; }
    if (!spokes || d > r - 1.8 - rim || d < hub + 1) return true;
    for (let s = 0; s < spokes; s += 1) { const t = (s / spokes) * TAU + 0.3; const along = dx * Math.cos(t) + dy * Math.sin(t); if (along > 0 && Math.abs(-dx * Math.sin(t) + dy * Math.cos(t)) < 1.7) return true; }
    return false;
  };
  form(c, [Math.floor(cx - r - 3), Math.floor(cy - r - 3), Math.ceil(cx + r + 3), Math.ceil(cy + r + 3)], inside, (x, y) => {
    const [dx, dy] = [x - cx, y - cy]; const d = Math.hypot(dx, dy) || 1; const l = -(dx * 0.6 + dy * 0.8) / d;
    if (!spokes && d >= hub + 1 && d < hub + 2) return cols[0]; if (d < hub + 1) return d < 1.3 ? 'k' : l > 0.3 ? cols[3] : l > -0.4 ? cols[2] : cols[1];
    if (d > r - 1.8) return l > 0.2 ? cols[3] : l > -0.5 ? cols[2] : cols[1];
    if (d > r - 1.8 - rim) return d < r - 0.8 - rim ? (l > 0 ? cols[0] : cols[2]) : l > 0.55 ? cols[3] : l > -0.45 ? cols[2] : cols[1];
    return cols[1];
  });
}
const STEEL = ['d', 'D', 'f', 'W'];
/** A board of tools: a frame, and in it what hangs there. */
function toolBoard(c, x, y, w, h) { c.rect(x, y, w, h, 'k'); c.rect(x + 1, y + 1, w - 2, h - 2, 'l'); c.hline(x + 1, y + 1, w - 2, 'n'); c.vline(x + 1, y + 1, h - 2, 'm'); c.hline(x + 1, y + h - 2, w - 2, 'j'); c.rect(x + 4, y + 4, w - 8, h - 8, 'k'); c.rect(x + 5, y + 5, w - 10, h - 10, '#33202a'); c.hline(x + 5, y + 5, w - 10, '#241620'); c.vline(x + 5, y + 5, h - 10, '#241620'); }
const peg = (c, x, y) => { c.rect(x - 1, y - 1, 3, 3, 'k'); c.px(x, y, 'O'); };
function chisel(c, x, y, [low, mid, lit]) { form(c, [x - 2, y, x + 2, y + 11], inBox(x - 2, y, 5, 12, 2), (i) => (i < x - 1 ? lit : i > x + 1 ? low : mid)); c.rect(x - 1, y + 12, 3, 2, 'O'); c.vline(x + 1, y + 12, 2, 'o'); form(c, [x - 2, y + 14, x + 2, y + 34], (i, j) => j >= y + 14 && j < y + 34 && Math.abs(i - x) <= (j < y + 20 ? 1 : 2) && (j < y + 31 || i - x + 2 > (j - y - 31) * 1.4), (i, j) => (j > y + 29 && i < x + 1 ? 'W' : i < x ? 'f' : 'D')); }
function tin(c, x, y, w, h, [low, mid, lit], [run, long]) {
  const top = y - h; const m = x + (w - 1) / 2;
  for (let a = 0; a <= 60; a += 1) { const t = (a / 60) * Math.PI; c.px(Math.round(m + Math.cos(t) * (w / 2 - 1)), Math.round(top - 2 - Math.sin(t) * 7), t > Math.PI / 2 ? 'f' : 'D'); } // its handle, up
  c.rect(x - 1, top - 1, w + 2, h + 1, 'k'); c.rect(x, top, w, h - 1, 'D'); c.vline(x, top, h - 1, 'f'); c.rect(x + w - 4, top, 4, h - 1, 'd');
  c.rect(x, top + 4, w, h - 7, mid); c.rect(x, top + 4, 2, h - 7, lit); c.rect(x + w - 4, top + 4, 4, h - 7, low); c.rect(x + 5, top + 6, w - 10, 4, 'w'); c.hline(x + 7, top + 8, w - 14, 'Z');
  c.rect(x - 1, top - 2, w + 2, 4, 'k'); c.hline(x, top - 1, w, 'f'); c.hline(x, top, w, 'D'); c.hline(x + 2, top - 1, w - 4, mid); c.hline(x + 3, top - 1, 4, lit); // open, and full to the brim
  c.rect(x + run, top, 3, long, mid); c.vline(x + run, top, long, lit); c.px(x + run + 1, top + long, mid);
}
const paintWorkshop = (c) => {
  shellOf(c, 3, (x, y) => SLATE[plankWall(x, y)]);

  // ---------------- the great clockwork: three wheels on axles in the wall, a dial on the largest, a pendulum below it
  c.rect(311, 52, 5, 84, 'k'); c.vline(312, 52, 83, OLDBRASS[2]); c.vline(313, 52, 83, OLDBRASS[1]); c.vline(314, 52, 83, OLDBRASS[0]); form(c, [305, 134, 321, 149], inOval(313, 141.5, 7.4, 7.4), ball(313, 141.5, 7.4, 7.4, OLDBRASS));
  const [ax, ay] = [313, 49]; const [ra, rb, rc] = [23.5, 13.1, 10.4]; const [t1, t2] = [-0.34, 0.42];
  const [bx, by] = [ax + Math.cos(t1) * (ra + rb + 1.6), ay + Math.sin(t1) * (ra + rb + 1.6)]; const [ex, ey] = [bx + Math.cos(t2) * (rb + rc + 0.8), by + Math.sin(t2) * (rb + rc + 0.8)];
  const meet = (t, n) => -(t / TAU) * n; // a tooth of a wheel with n of them points along t
  cog(c, bx, by, rb, 10, meet(t1 + Math.PI, 10) + 0.5, 0, ['#5c3024', '#83492e', '#b36f3c', '#dfa262'], 3);
  cog(c, ax, ay, ra, 18, meet(t1, 18), 6, OLDBRASS, 5);
  cog(c, ex, ey, rc, 8, meet(t2 + Math.PI, 8) + 0.5 + (((meet(t1 + Math.PI, 10) + 0.5 - meet(t2, 10)) % 1) + 1) % 1, 0, ['#38343f', 'd', 'D', 'f'], 2);
  form(c, [ax - 12, ay - 12, ax + 12, ay + 12], inOval(ax, ay, 11, 11), (x, y) => { const d = Math.hypot(x - ax, y - ay); return d > 10.2 ? (x + y < ax + ay ? 'Y' : 'o') : d > 9.2 ? 'k' : x + y > ax + ay + 8 ? 'z' : 'w'; });
  for (const [x, y] of [[0, -8], [8, 0], [0, 8], [-8, 0]]) c.px(ax + x, ay + y, 'k'); c.line(ax, ay, ax, ay - 6, 'k'); c.line(ax, ay, ax + 4, ay + 2, 'k'); c.line(ax, ay - 6, ax, ay - 4, 'k'); c.px(ax, ay, 'x');

  // ---------------- a drawing of an airship, pinned to the wall
  shadeWall(c, SLATE, [394, 73, 56, 3]); shadeWall(c, SLATE, [448, 36, 3, 37]);
  c.rect(391, 33, 58, 41, 'k'); c.rect(392, 34, 56, 39, 'b'); c.hline(392, 34, 56, '#36477a'); c.box(394, 36, 52, 35, '#3a5490');
  form(c, [402, 42, 436, 57], inOval(418, 49, 16, 6), (x, y) => (Math.abs(x - 418) % 8 === 4 ? 'B' : y < 47 ? '#3a5490' : '#2f447c'), 'C'); c.hline(403, 49, 31, 'c');
  c.poly([431, 44, 439, 41, 439, 48, 434, 48], 'C'); c.poly([431, 55, 439, 57, 439, 51, 434, 51], 'c'); // its fins
  c.line(410, 56, 412, 61, 'c'); c.line(426, 56, 424, 61, 'c'); c.rect(411, 61, 15, 5, 'C'); for (const x of [413, 417, 421]) c.rect(x, 62, 2, 2, 'b'); c.vline(427, 60, 7, 'c'); c.px(426, 63, 'C');
  c.hline(397, 68, 10, 'B'); c.hline(397, 66, 7, 'B'); for (const [x, y] of [[393, 35], [446, 35], [393, 71], [446, 71]]) { c.rect(x - 1, y - 1, 3, 3, 'k'); c.px(x, y, 'O'); }

  // ---------------- tools on both sides of the window, over the bench
  shadeWall(c, SLATE, [18, 116, 46, 3]); shadeWall(c, SLATE, [156, 116, 52, 3]);
  toolBoard(c, 14, 58, 48, 58); toolBoard(c, 152, 58, 54, 58);
  // a hand saw and two chisels
  form(c, [22, 78, 37, 108], inShape([22, 78, 37, 78, 34, 108, 29, 108]), (x, y) => (x - 22 < (y - 78) * 0.21 + 2 ? 'W' : x > 36 - (y - 78) * 0.09 - 2 ? (y % 3 === 0 ? 'k' : 'D') : x < 31 ? 'f' : 'D'));
  form(c, [21, 65, 38, 79], (x, y) => inBox(21, 66, 18, 13, 4)(x, y) && !inBox(26, 70, 8, 5, 2)(x, y), (x, y) => (y < 68 ? 'n' : x < 24 ? 'm' : x > 35 || y > 76 ? 'j' : 'l')); peg(c, 30, 71); c.px(24, 76, 'O'); c.px(35, 76, 'O');
  chisel(c, 45, 71, ['j', 'l', 'n']); chisel(c, 53, 71, ['R', 'x', 'X']); peg(c, 45, 68); peg(c, 53, 68);
  // a claw hammer, a spanner, two screwdrivers
  c.rect(163, 74, 6, 36, 'k'); for (const [i, k] of [...'nmlj'].entries()) c.vline(164 + i, 74, 35, k); c.hline(164, 97, 4, 'x'); c.hline(164, 99, 4, 'x');
  form(c, [157, 66, 176, 76], inShape([157, 75, 158, 70, 162, 67, 169, 67, 170, 68, 172, 68, 172, 66, 176, 66, 176, 75, 172, 75, 172, 73, 164, 73, 161, 73, 159, 76]), (x, y) => (y < 68 ? 'W' : y < 70 ? 'f' : y > 73 ? 'd' : 'D')); peg(c, 161, 77); peg(c, 171, 77);
  form(c, [178, 66, 188, 108], (x, y) => (inOval(183, 71, 5, 5)(x, y) && !(Math.abs(x - 183) < 2 && y < 72)) || (Math.abs(x - 183) <= 1.6 && y > 74 && y < 101) || (inOval(183, 103, 4, 4)(x, y) && !inOval(183, 103, 1, 1)(x, y)), (x, y) => (x < 182 ? 'W' : x < 184 ? 'f' : 'D')); peg(c, 183, 103);
  for (const [x, cols] of [[192, ['R', 'x', 'X']], [199, ['o', 'O', 'Y']]]) { form(c, [x - 2, 72, x + 2, 86], inBox(x - 2, 72, 5, 14, 2), (i) => cols[i < x - 1 ? 2 : i > x ? 0 : 1]); c.rect(x - 1, 86, 3, 21, 'k'); c.vline(x, 86, 20, 'f'); c.px(x, 105, 'D'); c.hline(x - 1, 104, 3, 'D'); peg(c, x, 69); }
  windowOf(c, { x: 106, y: 88, r: 30 });

  // ---------------- the bench: a thick slab, drawers, and a tool chest on the board under it
  c.rect(52, 167, 110, 38, 'k'); c.rect(53, 168, 108, 36, '#151019'); c.rect(53, 168, 108, 4, '#0f0b12');
  c.rect(100, 189, 62, 5, 'k'); c.rect(100, 190, 62, 3, 'j'); c.hline(100, 190, 62, 'l'); c.rect(100, 194, 62, 11, '#0f0b12');
  form(c, [110, 177, 148, 188], inBox(110, 177, 39, 12, 1), (x, y) => (y === 177 ? 'X' : y === 181 ? 'k' : y > 186 ? 'R' : x < 112 ? 'X' : x > 145 ? 'R' : 'x')); c.rect(119, 171, 21, 6, 'k'); c.rect(120, 172, 19, 2, 'D'); c.hline(120, 172, 19, 'f'); c.rect(120, 173, 2, 4, 'f'); c.rect(137, 173, 2, 4, 'd'); c.rect(123, 175, 13, 2, '#151019'); for (const x of [115, 141]) { c.rect(x, 179, 4, 5, 'k'); c.rect(x + 1, 180, 2, 3, 'O'); }
  c.rect(61, 167, 40, 38, 'k'); c.rect(62, 168, 38, 37, 'j'); c.vline(62, 168, 37, 'l'); for (const y of [168, 178, 188]) { c.rect(64, y, 34, 10, 'k'); c.rect(65, y + 1, 32, 8, 'l'); c.hline(65, y + 1, 32, 'm'); c.vline(65, y + 1, 8, 'm'); c.hline(65, y + 8, 32, 'j'); c.rect(76, y + 4, 10, 3, 'k'); c.hline(77, y + 4, 8, 'O'); c.hline(77, y + 5, 8, 'o'); }
  post(c, 45, 167, 9, 38); post(c, 158, 167, 9, 38);
  board(c, 40, 160, 132, 7, 41);

  // ---------------- the swing: a plank on two chains from the ceiling
  for (const x of [221, 276]) chainOf(c, x, ceiling(x) + 3, 100);
  board(c, 214, 100, 72, 6, 42);
  for (const x of [221, 276]) { c.rect(x - 2, 99, 7, 9, 'k'); c.rect(x - 1, 99, 5, 7, 'd'); c.vline(x - 1, 99, 7, 'D'); c.hline(x - 1, 99, 5, 'f'); c.circ(x + 1, 109, 2, 'k'); c.circ(x + 1, 109, 1, 'D'); c.px(x, 108, 'f'); }

  // ---------------- the gallery on its posts, and the store under it
  const STORE = ['#0f0e15', '#17161f'];
  c.rect(358, 115, 106, 90, 'k'); for (let x = 359; x < 463; x += 1) for (let y = 116; y < 205; y += 1) c.px(x, y, (x - 359) % 15 === 14 || y < 121 ? STORE[0] : STORE[1]);
  c.rect(359, 150, 104, 5, 'k'); c.rect(359, 150, 104, 4, 'j'); c.hline(359, 150, 104, 'm'); c.hline(359, 151, 104, 'l'); c.rect(359, 155, 104, 4, STORE[0]);
  tin(c, 366, 150, 18, 17, ['b', 'B', 'c'], [12, 4]); tin(c, 388, 150, 18, 17, ['R', 'x', 'X'], [2, 5]); tin(c, 410, 150, 18, 17, ['o', 'O', 'Y'], [13, 5]);
  c.rect(441, 116, 3, 6, 'k'); c.vline(442, 116, 6, 'D'); form(c, [433, 121, 451, 146], (x, y) => inOval(442, 134, 9, 12)(x, y) && !inOval(442, 134, 4, 7)(x, y), (x, y) => (Math.abs(Math.hypot((x - 442) / 9, (y - 134) / 12) - 0.78) < 0.055 ? 'Z' : (x * 2 + y) % 6 === 0 ? 'Z' : x + y < 574 ? 'w' : 'z')); c.rect(439, 121, 7, 7, 'k'); c.rect(440, 121, 5, 6, 'z'); c.hline(440, 122, 5, 'Z'); c.hline(440, 124, 5, 'Z');
  for (const [x, y, w] of [[364, 194, 50], [367, 186, 46], [364, 178, 44]]) { c.rect(x - 1, y - 1, w + 2, 9, 'k'); c.rect(x, y, w, 7, 'l'); c.hline(x, y, w, 'n'); c.hline(x, y + 6, w, 'j'); c.rect(x, y, 6, 7, 'm'); c.ring(x + 3, y + 3, 2, 'l'); c.vline(x + 6, y, 7, 'j'); c.hline(x + 14, y + 3, 12, 'j'); c.hline(x + 31, y + 4, 9, 'j'); }
  for (const [x, y, k] of [[430, 164, 0], [445, 161, 1], [437, 158, 2]]) { const [low, mid, lit] = [['Z', 'z', 'w'], ['B', 'c', 'C'], ['Z', 'w', 'W']][k]; c.rect(x - 4, y, 8, 24, 'k'); c.rect(x - 3, y + 1, 6, 23, mid); c.vline(x - 3, y + 1, 23, lit); c.vline(x + 2, y + 1, 23, low); c.rect(x - 3, y + 1, 6, 3, low); c.rect(x - 2, y + 2, 4, 1, 'k'); c.hline(x - 3, y + 12, 6, 'x'); }
  form(c, [423, 180, 451, 205], (x, y) => y >= 180 && y <= 205 && Math.abs(x - 437) <= (y < 185 ? 12 : y < 201 ? 13 : 12), (x, y) => { const u = (x - 423) / 28; return y === 184 || y === 198 ? (u < 0.3 ? 'D' : 'd') : y === 185 || y === 199 ? 'k' : y === 180 ? 'm' : (x - 423) % 6 === 5 ? 'i' : u < 0.2 ? 'm' : u < 0.6 ? 'l' : 'j'; });
  post(c, 349, 115, 10, 90); post(c, 463, 115, 11, 90); strut(c, 360, 116, 1, 11); strut(c, 461, 116, -1, 11);
  board(c, 330, 108, 144, 8, 43); for (const x of [353, 466]) { c.rect(x - 2, 110, 5, 4, 'k'); c.rect(x - 1, 111, 3, 2, 'm'); }
  ladderOf(c, { x: 336, y: 108, foot: 328 });
  rimOf(c);
  for (const x of [222, 277]) { const y = ceiling(x) - 1; c.rect(x - 5, y, 11, 5, 'k'); c.rect(x - 4, y + 1, 9, 3, 'd'); c.hline(x - 4, y + 1, 9, 'D'); c.px(x - 3, y + 2, 'f'); c.px(x + 3, y + 2, 'f'); }
};
scene('kiplings_wallworkshop', { ...SCENE }, layer('all', VIEW, paintWorkshop));

// ---------------------------------------------------------------- the attic
const DUSK = ['#120e1d', '#1b152b', '#241d39', '#2e2648', '#3a3159', '#463c69'];
/** The middle of the rafters at x: two of them, from the walls up to the ceiling on both sides of the window. */
const rafter = (x) => -6 + 0.39 * Math.abs(x + 0.5 - 250);
/** The gable: upright boards below the rafters, the boards of the roof above them, slanting with them. */
const gable = (x, y) => {
  const over = rafter(x) - y;
  if (over > 0) { const q = ((Math.round(over) + 4) % 11 + 11) % 11; return q === 10 ? 0 : q === 0 ? 1 : 1; }
  const n = Math.floor((x + 9) / 19); const q = (x + 9) % 19; const base = Math.abs(n * 19 - 250) > 150 ? 2 : 3;
  if (q === 18) return 0; if (q === 0) return base + 1;
  const g = (n * 53) % 90; if ((q === 6 && y > 60 + g && y < 82 + g) || (q === 9 && y > 72 + g && y < 86 + g)) return base - 1; // the grain
  return base;
};
/** Rope wound round a rafter where something hangs from it. */
const bindOf = (c, x) => { for (let i = -5; i <= 5; i += 1) { const m = Math.round(rafter(x + i)); c.vline(x + i, m - 7, 15, 'k'); if (Math.abs(i) < 5) c.vline(x + i, m - 6, 13, i % 2 ? 'Z' : 'z'); } };
/** A packing case: a frame of boards, two or three planks in it, a mark burnt into them. */
function packing(c, x, y, w, h, mark, brace = false) {
  c.rect(x - 1, y - 1, w + 2, h + 2, 'k'); c.rect(x, y, w, h, 'j'); const n = Math.round((h - 8) / 7); const each = (h - 8) / n;
  for (let i = 0; i < n; i += 1) { const Y = Math.round(y + 4 + i * each); const H = Math.round(y + 4 + (i + 1) * each) - Y; c.rect(x + 4, Y, w - 8, H - 1, '#7f4a36'); c.hline(x + 4, Y, w - 8, '#94593f'); c.hline(x + 4, Y + H - 1, w - 8, 'i'); }
  if (brace) for (const [a, b] of [[x + 5, x + w - 6], [x + w - 6, x + 5]]) bar(c, a, y + 4, b, y + h - 5, 4, ['j', 'l', 'm']);
  for (const [X, Y, W, H] of [[x, y, w, 4], [x, y + h - 4, w, 4]]) { c.rect(X, Y, W, H, 'l'); c.hline(X, Y, W, Y === y ? 'n' : 'm'); c.hline(X, Y + H - 1, W, 'j'); }
  for (const X of [x, x + w - 4]) { c.rect(X, y + 1, 4, h - 1, 'l'); c.vline(X, y + 1, h - 1, 'm'); c.vline(X + 3, y + 1, h - 1, 'j'); for (const Y of [y + 2, y + h - 3]) c.px(X + 1, Y, 'i'); }
  c.vline(x + 4, y + 4, h - 8, 'k'); c.vline(x + w - 5, y + 4, h - 8, 'k'); c.hline(x + 4, y + 4, w - 8, 'k'); if (mark) mark(x + (w >> 1), y + (h >> 1));
}
const paintAttic = (c) => {
  shellOf(c, 4, (x, y) => DUSK[gable(x, y)]);
  // the light of the window falls slantwise down the boards
  c.recolor(Object.fromEntries(DUSK.slice(0, -1).map((t, i) => [t, DUSK[i + 1]])), (x, y) => { const [dx, dy] = [x - 250, y - 72]; return dy > -20 && dx > 0 && y > rafter(x) && Math.abs(dx * 0.74 - dy * 0.673) < 27; });
  shadeWall(c, DUSK, [6, 118, 134, 9]);
  for (const way of [-1, 1]) { const out = way < 0 ? 2 : 478; for (let x = Math.min(out, 250); x <= Math.max(out, 250); x += 1) { const m = Math.round(rafter(x)); for (let j = 7; j < 11; j += 1) if (inRoom(x, m + j)) shadeWall(c, DUSK, [x, m + j, 1, 1]); [...'klljjjjjjiiik'].forEach((k, i) => { if (inRoom(x, m - 6 + i)) c.px(x, m - 6 + i, k); }); } }
  for (const [x0, x1, j] of [[30, 58, 0], [84, 104, 2], [120, 150, -1], [350, 372, 1], [392, 416, -1], [438, 460, 2]]) for (let x = x0; x < x1; x += 1) c.px(x, Math.round(rafter(x)) + j, 'i');

  // ---------------- an empty birdcage
  { const [x, y] = [187, 48]; for (let j = 26; j < y; j += 1) c.px(x, j, j % 3 ? 'Z' : 'k'); c.circ(x, y - 1, 2, 'k'); c.circ(x, y - 1, 1, 'O');
    const w = (j) => (j < y + 13 ? Math.sqrt(1 - ((y + 13 - j) / 13) ** 2) * 12 : 12); const inside = (i, j) => j >= y + 1 && j <= y + 33 && Math.abs(i - x) <= w(j);
    for (let j = y; j <= y + 33; j += 1) for (let i = x - 13; i <= x + 13; i += 1) if (inside(i, j) && [0, 0.36, 0.7].some((q) => Math.abs(Math.abs(i - x) - q * w(j)) < 0.5)) c.px(i, j, i <= x ? 'O' : 'o');
    form(c, [x - 12, y + 1, x + 12, y + 33], (i, j) => inside(i, j) && !(inside(i - 1, j) && inside(i + 1, j) && inside(i, j - 1)), (i) => (i < x - 3 ? 'Y' : i < x + 5 ? 'O' : 'o'), null);
    for (const j of [y + 13, y + 24]) { c.hline(x - 12, j, 25, 'O'); c.hline(x + 2, j, 11, 'o'); } form(c, [x - 14, y + 34, x + 14, y + 37], inBox(x - 14, y + 34, 29, 4, 1), (i, j) => (j === y + 34 ? 'Y' : j === y + 37 ? BRASS[0] : i < x + 6 ? 'O' : 'o')); }

  windowOf(c, { x: 250, y: 72, r: 30 }, 'star');

  // ---------------- under the beam: a tall clock, and a mirror over the place of the sofa
  { const wood = (x0, x1) => (x) => { const u = (x - x0) / (x1 - x0); return u < 0.1 ? 'l' : u < 0.85 ? '#5c3230' : 'i'; };
    form(c, [16, 184, 43, 205], inBox(15, 184, 30, 24, 1), (x, y) => (y === 184 ? 'm' : y < 187 ? 'l' : wood(15, 44)(x))); c.rect(20, 190, 20, 12, 'k'); c.rect(21, 191, 18, 10, 'j'); c.hline(21, 191, 18, 'i'); c.hline(21, 200, 18, 'l');
    form(c, [19, 150, 40, 183], inBox(18, 150, 24, 34), wood(18, 41)); form(c, [22, 153, 37, 181], inBox(22, 153, 16, 28, 2), (x, y) => (x + y < 184 && x + y > 178 ? '#33305a' : '#19152c'));
    c.vline(29, 154, 17, 'O'); c.vline(30, 154, 17, 'o'); form(c, [26, 170, 33, 177], inOval(29.5, 173.5, 3.3, 3.3), ball(29.5, 173.5, 4, 4, BRASS));
    form(c, [15, 126, 44, 150], inBox(14, 126, 32, 25, 1), (x, y) => (y > 147 ? (y === 148 ? 'm' : 'j') : wood(14, 45)(x))); form(c, [18, 120, 41, 127], (x, y) => y <= 127 && Math.abs(x - 29.5) <= 14 - (127 - y) ** 1.35 && y >= 120, (x, y) => (x < 29 ? 'l' : 'j'));
    form(c, [20, 128, 39, 147], inOval(29.5, 137.5, 9, 9), (x, y) => { const d = Math.hypot(x - 29.5, y - 137.5); return d > 8.4 ? (x + y < 166 ? 'Y' : 'o') : d > 7.5 ? 'k' : x + y > 172 ? 'z' : 'w'; });
    for (const [x, y] of [[29, 131], [30, 131], [36, 137], [36, 138], [29, 144], [30, 144], [23, 137], [23, 138]]) c.px(x, y, 'k'); c.line(29, 137, 29, 133, 'k'); c.line(29, 137, 26, 139, 'k'); c.px(29, 137, 'x'); }
  { const [x, y] = [98, 146]; form(c, [x - 17, y - 22, x + 17, y + 22], inOval(x, y, 15, 20), (i, j) => { const d = Math.hypot((i - x) / 15, (j - y) / 20); const v = -(i - x) * 0.6 / 15 - (j - y) * 0.8 / 20; return d > 0.78 ? (d < 0.84 ? 'k' : v > 0.45 ? 'Y' : v > -0.35 ? 'O' : 'o') : Math.abs(i + j - (x + y - 7)) < 4 || Math.abs(i + j - (x + y + 3)) < 1.5 ? '#6f86b4' : j > y + 9 ? '#33426c' : '#445887'; });
    form(c, [x - 5, y - 26, x + 5, y - 20], (i, j) => j <= y - 20 && Math.abs(i - x) <= 5 - Math.abs(j - (y - 21)) * 0.9, (i, j) => (i < x ? 'Y' : j > y - 22 ? 'o' : 'O')); }

  // ---------------- the beam, let into the wall and held by a post
  post(c, 129, 118, 10, 87); strut(c, 128, 119, -1, 11);
  board(c, 6, 110, 154, 9, 51); c.rect(132, 112, 5, 4, 'k'); c.rect(133, 113, 3, 2, 'm');

  // ---------------- packing cases to hop on
  packing(c, 218, 181, 68, 24, null); c.rect(238, 189, 28, 9, 'k'); c.rect(239, 190, 26, 7, 'z'); c.hline(239, 190, 26, 'w'); c.hline(242, 192, 20, 'Z'); c.hline(242, 194, 13, 'Z');
  packing(c, 216, 158, 36, 23, (x, y) => { for (const [i, w] of [[-5, 0], [-4, 1], [-3, 1], [-2, 5], [-1, 4], [0, 3], [1, 3], [2, 4], [3, 4]]) c.hline(x - w, y + i, w * 2 + 1, 'h'); c.px(x, y + 3, '#7f4a36'); c.px(x - 1, y + 3, '#7f4a36'); c.px(x + 1, y + 3, '#7f4a36'); c.hline(x - 1, y + 2, 3, '#7f4a36'); });
  packing(c, 253, 158, 36, 23, (x, y) => { for (const X of [x - 6, x + 5]) { for (const [i, w] of [[-5, 0], [-4, 1], [-3, 2], [-2, 3]]) c.hline(X - w, y + i, w * 2 + 1, 'h'); c.rect(X - 1, y - 1, 3, 4, 'h'); c.hline(X - 3, y + 4, 7, 'h'); } });

  // ---------------- hat boxes, the smallest with a bow on it
  for (const [x, y, w, h, [low, mid, lit], band] of [[303, 189, 42, 16, ['#3f2442', '#6a3d63', '#8d5a83'], 'z'], [307, 173, 33, 15, ['#134449', 'a', '#3f9a92'], 'O'], [312, 159, 24, 13, ['#5a1c28', '#a83a3a', '#d2584e'], 'w']]) {
    c.rect(x, y, w, h, 'k'); for (let i = 1; i < w - 1; i += 1) c.vline(x + i, y + 4, h - 4, i < 3 ? lit : i > w - 6 ? low : i % 6 < 3 ? mid : low); c.rect(x - 2, y - 1, w + 4, 6, 'k'); c.rect(x - 1, y, w + 2, 4, mid); c.hline(x - 1, y, w + 2, lit); c.hline(x - 1, y + 3, w + 2, low);
    const m = x + (w >> 1); c.rect(m - 2, y, 4, h, band); c.vline(m + 1, y, h, 'Z'); }
  form(c, [314, 151, 334, 158], (x, y) => (inOval(319, 155, 4, 2)(x, y) || inOval(328, 155, 4, 2)(x, y)), (x, y) => (y < 155 ? 'W' : 'z')); c.rect(322, 153, 4, 5, 'k'); c.rect(323, 154, 2, 4, 'w');

  // ---------------- a dressmaker's figure, a tape measure still round its waist
  { const x0 = 451; const wide = (y) => (y < 137 ? 3 : y < 142 ? 3 + (y - 137) * 1.4 : y < 149 ? 10 : y < 160 ? 10 - (y - 149) * 0.42 : y < 168 ? 5.4 + (y - 160) * 0.62 : y <= 174 ? 10.4 : 0);
    c.rect(x0 - 1, 175, 4, 24, 'k'); c.vline(x0, 175, 24, 'm'); c.vline(x0 + 1, 175, 24, 'j'); for (const way of [-1, 1]) bar(c, x0 + 0.5, 193, x0 + 0.5 + way * 11, 203, 3, ['i', 'j', 'l']);
    form(c, [x0 - 12, 133, x0 + 13, 174], (x, y) => y >= 133 && y <= 174 && Math.abs(x - x0 - 0.5) <= wide(y), (x, y) => { const u = (x - x0 - 0.5) / wide(y); return y > 171 ? (u < 0 ? 'j' : 'i') : Math.abs(x - x0 - 0.5) < 1 && y > 142 ? '#8a7466' : u < -0.55 ? 'w' : u < 0.35 ? 'z' : '#b9a383'; });
    form(c, [x0 - 2, 128, x0 + 3, 132], inBox(x0 - 2, 128, 6, 5, 2), (x) => (x < x0 ? 'm' : 'l'));
    for (let x = x0 - 6; x <= x0 + 7; x += 1) { if (!inRoom(x, 160) || Math.abs(x - x0 - 0.5) > wide(160) + 0.4) continue; c.vline(x, 158, 4, 'k'); c.vline(x, 159, 2, 'O'); if ((x - x0) % 3 === 0) c.px(x, 160, 'j'); } c.rect(x0 + 2, 161, 4, 12, 'k'); c.rect(x0 + 3, 159, 2, 13, 'O'); for (let j = 162; j < 172; j += 3) c.px(x0 + 4, j, 'j'); }

  // ---------------- a board on ropes from the rafter, and a cobweb behind it
  { const [x, y] = [473, 88]; const T = '#5a4f7a'; const rays = [[-34, -13], [-28, 3], [-20, 15], [-11, 24], [0, 32]]; for (const [a, b] of rays) c.line(x, y, x + a, y + b, T); for (const q of [0.38, 0.7, 1]) for (let i = 0; i < rays.length - 1; i += 1) { const [a, b, p, r] = [rays[i][0] * q, rays[i][1] * q, rays[i + 1][0] * q, rays[i + 1][1] * q]; const [mx, my] = [(a + p) / 2 * 0.86, (b + r) / 2 * 0.86]; c.line(Math.round(x + a), Math.round(y + b), Math.round(x + mx), Math.round(y + my), T); c.line(Math.round(x + mx), Math.round(y + my), Math.round(x + p), Math.round(y + r), T); } }
  for (const x of [340, 424]) ropeOf(c, x, Math.round(rafter(x + 1)) + 6, 92);
  board(c, 326, 92, 114, 7, 52);
  for (const x of [340, 424]) { bindOf(c, x + 1); c.rect(x - 2, 91, 7, 9, 'k'); c.rect(x - 1, 91, 5, 8, 'z'); for (const j of [92, 94, 96, 98]) c.hline(x - 1, j, 5, 'Z'); knotOf(c, x, 92, 5); }
  bindOf(c, 187);
  ladderOf(c, { x: 154, y: 110, foot: 162 });
  rimOf(c);
};
scene('kiplings_wallattic', { ...SCENE }, layer('all', VIEW, paintAttic));

// ---------------------------------------------------------------- the stage: a small theatre
const PLUM = ['#190b19', '#241124', '#2d162d', '#341a34', '#432343'];
const PANEL = ['#170a17', '#211022', '#2a152a', '#321932'];
const VELVET = ['#4a1523', 'R', '#a4343c', 'x', '#e0665a'];
const fold = (p) => VELVET[p < 0.14 ? 0 : p < 0.32 ? 1 : p < 0.52 ? 2 : p < 0.68 ? 4 : p < 0.86 ? 3 : 1];
const frac = (v) => v - Math.floor(v);
/** A valance of velvet: scallops with a gold hem, folds that run together where it is caught up. */
function valance(c, x0, x1, y, h, n) {
  const w = (x1 - x0) / n; const low = (x) => y + h - Math.round(((2 * frac((x + 0.5 - x0) / w) - 1) ** 2) * h * 0.42);
  for (let x = x0; x < x1; x += 1) { const u = frac((x + 0.5 - x0) / w); const b = low(x); for (let j = y; j <= b; j += 1) { const t = (j - y) / h; c.px(x, j, fold(frac((0.5 + (u - 0.5) * (1 - t * 0.12)) * 3))); } c.px(x, b - 1, 'O'); c.px(x, b, x % 2 ? 'o' : 'O'); c.px(x, b + 1, 'k'); }
  for (let i = 1; i < n; i += 1) { const x = Math.round(x0 + i * w); c.rect(x - 2, y, 4, Math.round(h * 0.62), 'k'); c.rect(x - 1, y, 2, Math.round(h * 0.62) - 1, 'O'); c.vline(x, y, Math.round(h * 0.62) - 1, 'o'); }
}
/** One half of the curtain, drawn aside. side: 1 hangs on the left, -1 on the right. */
function drape(c, x, y0, y1, side, tie) {
  const wide = (y) => (y < tie ? 13 + 21 * ((tie - y) / (tie - y0)) ** 1.7 : 13 + 9 * ((y - tie) / (y1 - tie)) ** 0.7);
  for (let y = y0; y <= y1; y += 1) { const w = Math.round(wide(y)); for (let i = 0; i < w; i += 1) c.px(x + side * i, y, y > y1 - 3 ? (y === y1 ? 'o' : 'O') : fold(frac((i / w) * 3.6 + 0.2))); c.px(x + side * w, y, 'k'); }
  const w = Math.round(wide(tie)); for (let i = 0; i <= w + 1; i += 1) { c.vline(x + side * i, tie - 3 - Math.round(i / 5), 7, 'k'); c.vline(x + side * i, tie - 2 - Math.round(i / 5), 5, 'O'); c.px(x + side * i, tie - 2 - Math.round(i / 5), 'Y'); c.px(x + side * i, tie + 2 - Math.round(i / 5), 'o'); if (i % 3 === 0) c.vline(x + side * i, tie - 1 - Math.round(i / 5), 3, 'o'); }
  const X = x + side * w; c.rect(X - 2, tie, 5, 11, 'k'); c.rect(X - 1, tie, 3, 3, 'Y'); c.rect(X - 1, tie + 4, 3, 6, 'O'); c.vline(X, tie + 4, 6, 'o');
}
/** A small round thing that shines, five pixels across: a stud, or a bulb. */
const shine = (c, x, y, [low, mid, lit, spark]) => { c.rect(x - 1, y - 2, 3, 5, mid); c.rect(x - 2, y - 1, 5, 3, mid); c.hline(x - 1, y + 2, 3, low); c.vline(x + 2, y - 1, 3, low); c.rect(x - 1, y - 1, 2, 2, lit); c.px(x - 1, y - 1, spark); };
/** A gilded column. */
function column(c, x, y0, y1, w) {
  c.rect(x - 1, y0, w + 2, y1 - y0, 'k'); for (let i = 0; i < w; i += 1) c.vline(x + i, y0, y1 - y0, i === w - 1 ? BRASS[0] : i > w - 4 ? 'o' : i === 1 ? 'Y' : i % 3 === 2 ? '#c9852f' : 'O');
  for (const [y, up] of [[y0, true], [y1 - 15, false]]) for (const [dy, out, h] of up ? [[0, 4, 4], [4, 2, 5]] : [[0, 2, 4], [4, 4, 12]]) { c.rect(x - out - 1, y + dy - 1, w + out * 2 + 2, h + 2, 'k'); c.rect(x - out, y + dy, w + out * 2, h, 'O'); c.hline(x - out, y + dy, w + out * 2, 'Y'); c.vline(x + w + out - 1, y + dy + 1, h - 1, 'o'); c.hline(x - out + 1, y + dy + h - 1, w + out * 2 - 1, 'o'); }
}
const paintStage = (c) => {
  shellOf(c, 5, (x, y) => { const far = depthOf(x, y) < 1.35 ? 1 : 0; const q = ((x - 3) % 24 + 24) % 24; return PLUM[(q === 0 || q === 12 ? 1 : q < 12 ? 3 : 2) - far]; });
  // a rail, and panels below it
  for (let y = 164; y <= FLOOR_Y + 5; y += 1) for (let x = 5; x < 475; x += 1) if (inRoom(x, y)) c.px(x, y, PANEL[1]);
  for (let x = 15; x < 470; x += 24) { c.rect(x, 172, 19, 24, PANEL[0]); c.rect(x + 1, 173, 18, 23, PANEL[3]); c.rect(x + 1, 173, 17, 22, PANEL[2]); }
  c.rect(5, 162, 470, 6, 'k'); c.rect(5, 163, 470, 4, 'j'); c.hline(5, 163, 470, 'm'); c.hline(5, 164, 470, 'l'); c.hline(5, 166, 470, 'i');

  // ---------------- behind the curtain: a painted cloth, night over the hills
  const NIGHT = ['#131a3e', '#1a2450', '#233163', '#2f4378'];
  for (let y = 36; y < 176; y += 1) for (let x = 161; x < 389; x += 1) c.px(x, y, NIGHT[Math.max(0, Math.min(3, Math.floor((y - 44 + Math.sin(x / 19) * 3 + Math.sin(x / 47) * 3) / 25)))]);
  for (const [x, y, big] of [[214, 66, 1], [207, 98, 0], [234, 108, 0], [337, 58, 0], [352, 104, 1], [320, 112, 0]]) { c.px(x, y, 'W'); if (big) { for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) c.px(x + a, y + b, '#c4d4f4'); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) c.px(x + a, y + b, '#6f86c4'); } }
  form(c, [334, 70, 358, 94], (x, y) => inOval(344, 82, 11, 11)(x, y) && !inOval(349, 78, 9, 9)(x, y), (x, y) => (Math.hypot(x - 344, y - 82) > 9.6 && x + y > 424 ? 'O' : 'Y'));
  const ridge = (y0, a, b, s, body, lit) => { for (let x = 161; x < 389; x += 1) { const y = Math.round(y0 - Math.sin(x / a + s) * b - Math.sin(x / (a * 0.43) + s * 2) * b * 0.25); c.vline(x, y, 176 - y, body); c.px(x, y, lit); } };
  ridge(131, 31, 8, 0.6, '#26466c', '#3a6488');
  // a castle on the second hill, two of its windows lit
  for (const [x, y, w, h, roof] of [[257, 136, 34, 36, 0], [252, 128, 9, 44, 9], [287, 130, 9, 42, 9], [269, 124, 11, 48, 12]]) { c.rect(x - 1, y - 1, w + 2, h + 2, 'k'); c.rect(x, y, w, h, '#43527f'); c.vline(x, y, h, '#6276a6'); c.vline(x + w - 1, y, h, '#303c66'); if (roof) form(c, [x - 2, y - roof, x + w + 1, y - 1], (i, j) => j < y && Math.abs(i + 0.5 - x - w / 2) <= ((j - (y - roof) + 1) / roof) * (w / 2 + 2), (i) => (i < x + w / 2 ? '#a4445c' : '#6e2c48')); else for (let i = 0; i < w; i += 6) { c.rect(x + i - 1, y - 4, 5, 4, 'k'); c.rect(x + i, y - 3, 3, 4, '#43527f'); } }
  for (const [x, y] of [[273, 129], [255, 133], [290, 135]]) { c.rect(x, y, 3, 5, 'O'); c.px(x, y, 'Y'); }
  ridge(146, 44, 6, 3.4, '#1f5a5e', '#3c8478'); ridge(158, 38, 4, 5.2, '#1a4a48', '#2f7266');
  for (const [x, y, s] of [[200, 163, 1], [212, 166, 0.75], [342, 164, 1]]) { c.rect(x - 1, y - 6, 3, 8, 'k'); c.vline(x, y - 6, 7, 'l'); for (const [dy, w] of [[-6, 9], [-13, 7], [-20, 5]]) form(c, [x - 10, Math.round(y + dy * s - 10 * s), x + 10, Math.round(y + dy * s)], (i, j) => { const b = Math.round(y + dy * s); const t = (j - (b - 10 * s)) / (10 * s); return j <= b && t >= 0 && Math.abs(i - x) <= w * s * t; }, (i) => (i < x ? '#3f8f5c' : '#256048')); }
  // the floor of the stage, its boards running away from us
  for (let y = 168; y < 176; y += 1) c.hline(161, y, 228, y === 168 ? 'k' : 'i'); for (let i = -7; i <= 7; i += 1) c.line(275 + i * 15, 169, Math.round(275 + i * 16.6), 175, 'h');

  // ---------------- the lamps: a pipe on two rods, hung behind the valance
  for (const x of [238, 313]) { c.rect(x - 1, 40, 4, 46, 'k'); c.vline(x, 40, 45, 'D'); c.vline(x + 1, 40, 45, 'd'); }
  for (const [x, a, b] of [[248, 'x', 'X'], [266, 'O', 'Y'], [286, 'a', 'A'], [304, 'B', 'c']]) { c.rect(x - 1, 88, 3, 5, 'k'); c.vline(x, 88, 4, 'D'); form(c, [x - 6, 92, x + 6, 102], (i, j) => j >= 92 && j <= 101 && Math.abs(i - x) <= 3 + (j - 92) * 0.34, (i, j) => (j > 99 ? (i < x ? b : a) : j === 99 ? 'k' : i < x - 2 ? 'D' : i < x + 2 ? 'd' : '#35303e')); }
  c.rect(225, 83, 102, 7, 'k'); c.rect(226, 84, 100, 5, 'd'); c.hline(226, 84, 100, 'f'); c.hline(226, 85, 100, 'D'); c.hline(226, 88, 100, '#35303e'); for (const x of [237, 312]) { c.rect(x - 1, 82, 6, 9, 'k'); c.rect(x, 83, 4, 7, 'D'); c.hline(x, 84, 4, 'W'); c.vline(x + 3, 85, 5, 'd'); }

  drape(c, 161, 44, 172, 1, 126); drape(c, 388, 44, 172, -1, 126);
  valance(c, 161, 389, 39, 17, 6);
  // ---------------- the frame of the stage: a gilded beam on two columns, a star in its middle
  column(c, 149, 38, 204, 11); column(c, 390, 38, 204, 11);
  c.rect(143, 20, 264, 5, 'k'); c.rect(146, 24, 258, 11, 'k'); c.rect(144, 34, 262, 6, 'k'); c.rect(144, 21, 262, 3, 'O'); c.hline(144, 21, 262, 'Y'); c.hline(144, 23, 262, 'o'); c.rect(147, 25, 256, 9, 'R'); c.hline(147, 25, 256, '#4a1523'); for (let x = 156; x < 398; x += 14) if (Math.abs(x - 275) > 16) shine(c, x, 29, ['o', 'O', 'O', 'Y']); c.rect(145, 35, 260, 4, 'O'); c.hline(145, 35, 260, 'Y'); c.hline(145, 38, 260, 'o');
  form(c, [262, 17, 288, 43], inOval(275, 30, 13, 12), (x, y) => { const d = Math.hypot(x - 275, (y - 30) * 1.06); return d > 11.6 ? (x + y < 303 ? 'Y' : 'o') : d > 10.4 ? 'O' : d > 9.4 ? 'k' : x + y < 303 ? '#a4343c' : 'R'; });
  for (const [i, w] of [[-7, 0], [-6, 0], [-5, 1], [-4, 1], [-3, 2], [-2, 7], [-1, 6], [0, 5], [1, 4], [2, 4], [3, 5], [4, 5]]) { c.hline(275 - w, 30 + i, w * 2 + 1, 'O'); c.hline(275 - w, 30 + i, w + 1, 'Y'); } for (const [i, w] of [[3, 0], [4, 2]]) c.hline(275 - w, 30 + i, w * 2 + 1, '#a4343c');
  // ---------------- the front of the stage: a sill with a row of bulbs, panels below it
  c.rect(161, 175, 228, 30, 'k'); c.rect(161, 176, 228, 9, 'l'); c.hline(161, 176, 228, 'n'); c.hline(161, 177, 228, 'm'); c.rect(161, 179, 228, 5, '#4a1523'); c.hline(161, 178, 228, BRASS[0]); c.hline(161, 184, 228, 'O');
  for (let x = 167; x < 388; x += 12) shine(c, x + 1, 181, ['O', 'Y', 'Y', 'W']);
  c.rect(161, 186, 228, 19, '#5a1a2a'); c.hline(161, 186, 228, '#35101c'); for (let i = 0; i < 6; i += 1) { const x = 165 + i * 37; c.rect(x, 189, 34, 14, '#35101c'); c.rect(x + 1, 190, 33, 13, 'O'); c.rect(x + 1, 190, 32, 12, '#6e2233'); c.rect(x + 1, 190, 32, 1, 'o'); c.vline(x + 1, 190, 12, 'o'); c.rect(x + 3, 192, 28, 9, '#4a1523'); }

  // ---------------- the box: a balcony on two columns, and the ticket office under it
  c.rect(5, 119, 89, 86, PANEL[0]); shadeWall(c, PLUM, [94, 119, 19, 4]);
  c.rect(27, 142, 52, 63, 'k'); c.rect(28, 143, 50, 62, 'j'); c.vline(28, 143, 62, 'l'); c.vline(77, 143, 62, 'i');
  c.rect(27, 142, 52, 11, 'k'); c.rect(28, 143, 50, 9, '#4a1523'); c.box(28, 143, 50, 9, 'O'); c.text(53, 145, 'TICKETS', 'Y', { align: 'c' });
  form(c, [34, 155, 71, 175], (x, y) => y <= 175 && inBox(34, 155, 38, 40, 8)(x, y), (x, y) => (y > 171 ? 'o' : y > 163 ? 'O' : 'Y')); for (const x of [40, 46, 52, 58, 64]) { c.vline(x, 156, 15, BRASS[0]); } c.hline(35, 163, 36, BRASS[0]); form(c, [46, 168, 59, 175], (x, y) => y <= 175 && inOval(52.5, 175, 6, 6)(x, y), '#3a1a22', null);
  c.rect(24, 176, 58, 6, 'k'); c.rect(25, 177, 56, 4, 'l'); c.hline(25, 177, 56, 'n'); c.hline(25, 180, 56, 'j'); for (const x of [32, 55]) { c.rect(x, 185, 19, 17, 'i'); c.rect(x + 1, 186, 18, 16, 'l'); c.rect(x + 1, 186, 17, 15, '#5a3230'); }
    valance(c, 20, 84, 119, 16, 3); column(c, 11, 119, 204, 7); column(c, 86, 119, 204, 7);
  board(c, 6, 112, 106, 6, 61); c.hline(6, 116, 106, 'O'); c.hline(6, 117, 106, 'o');

  // ---------------- a chandelier over the box
  { const [x, y] = [58, 40]; chainOf(c, x - 1, ceiling(x) + 2, y - 5); c.rect(x - 4, ceiling(x) - 2, 9, 5, 'k'); c.rect(x - 3, ceiling(x) - 1, 7, 3, 'O'); c.hline(x - 3, ceiling(x) - 1, 7, 'Y');
    for (const [dx, dy] of [[19, 0], [10, 3]]) for (const way of [-1, 1]) { limb(c, (t) => [x + way * dx * t, y + 14 + dy - Math.sin(t * Math.PI) * -5 - t * 8], () => 1, ['o', 'o', 'O', 'Y'], 40); }
    form(c, [x - 4, y - 5, x + 4, y + 22], (i, j) => Math.abs(i - x) <= [2, 2, 1, 1, 2, 3, 3, 2, 1, 1, 1, 2, 3, 4, 4, 4, 3, 3, 2, 1, 2, 2, 1, 0][j - y + 5] && j >= y - 5 && j < y + 19, (i) => (i < x ? 'Y' : i === x ? 'O' : 'o'));
    c.rect(x - 2, y + 18, 5, 6, 'k'); c.rect(x - 3, y + 19, 7, 3, 'k'); c.rect(x - 2, y + 19, 5, 3, 'O'); c.rect(x - 1, y + 19, 3, 4, 'O'); c.vline(x - 1, y + 19, 4, 'Y'); c.vline(x + 1, y + 19, 4, 'o');
    for (const [dx, dy] of [[19, 0], [10, 3]]) for (const way of [-1, 1]) { const X = x + way * dx; const Y = y + 5 + dy; c.rect(X - 3, Y, 7, 4, 'k'); c.rect(X - 2, Y + 1, 5, 2, 'O'); c.hline(X - 2, Y + 1, 5, 'Y'); c.rect(X - 1, Y - 6, 4, 7, 'k'); c.rect(X, Y - 5, 2, 6, 'w'); c.vline(X + 1, Y - 5, 6, 'z'); c.rect(X - 1, Y - 11, 4, 6, 'k'); c.rect(X, Y - 10, 2, 4, 'O'); c.vline(X, Y - 9, 3, 'Y'); c.px(X, Y - 11, 'O'); } }

  // ---------------- the porthole, and what is on tonight
  { const [wx, wy, r] = [436, 72, 22]; for (let y = -r - 8; y <= r + 8; y += 1) for (let x = -r - 8; x <= r + 8; x += 1) { const d = Math.hypot(x + 0.5, y + 0.5); if (d >= r + 6.3) continue; const l = -(x * 0.6 + y) / (d || 1); c.px(wx + x, wy + y, d > r + 5.3 ? 'k' : d > r + 4.4 ? (l > 0.1 ? 'Y' : 'O') : d > r + 1.9 ? (l > 0 ? 'O' : 'o') : d > r + 0.9 ? BRASS[0] : d > r - 0.2 ? 'k' : '_'); }
    for (let a = 0; a < 8; a += 1) { const [x, y] = [Math.round(wx + Math.cos((a / 8 + 1 / 16) * TAU) * (r + 3.4)), Math.round(wy + Math.sin((a / 8 + 1 / 16) * TAU) * (r + 3.4))]; c.rect(x - 1, y - 1, 2, 2, BRASS[0]); c.px(x - 1, y - 1, 'Y'); } }
  shadeWall(c, PLUM, [412, 156, 36, 2]); shadeWall(c, PLUM, [452, 149, 21, 2]);
  c.rect(409, 110, 37, 46, 'k'); c.rect(410, 111, 35, 44, 'z'); c.hline(410, 111, 35, 'w'); c.vline(410, 111, 44, 'w'); c.rect(411, 112, 33, 9, 'x'); c.text(427, 114, 'TONIGHT', 'w', { align: 'c' });
  c.circ(427, 135, 11, 'O'); c.circ(426, 134, 9, 'Y'); for (const x of [422, 429]) { c.rect(x, 123, 4, 12, 'k'); c.rect(x + 1, 124, 2, 10, 'E'); c.vline(x + 1, 124, 10, 'w'); } c.rect(418, 133, 19, 3, 'k'); c.rect(421, 135, 13, 10, 'k'); c.rect(422, 136, 11, 8, '#2f2a4a'); c.vline(422, 136, 8, '#4d4675'); c.rect(422, 140, 11, 2, 'x'); c.hline(418, 148, 19, 'Z'); c.hline(421, 151, 13, 'Z');
  c.rect(449, 116, 22, 33, 'k'); c.rect(450, 117, 20, 31, 'b'); c.hline(450, 117, 20, 'B'); c.vline(450, 117, 31, 'B'); form(c, [453, 121, 466, 136], (x, y) => inOval(459, 129, 6, 6)(x, y) && !inOval(462, 126, 5, 5)(x, y), 'Y', null); c.px(464, 124, 'W'); c.hline(463, 125, 3, 'W'); c.px(464, 126, 'W'); c.hline(453, 140, 14, 'c'); c.hline(455, 143, 10, 'c');
  for (const [x, y] of [[427, 111], [460, 117]]) { c.rect(x - 1, y - 2, 3, 3, 'k'); c.px(x, y - 1, 'O'); }
  ladderOf(c, { x: 106, y: 112, foot: 114 });
  rimOf(c);
};
scene('kiplings_wallstage', { ...SCENE }, layer('all', VIEW, paintStage));

// ---------------------------------------------------------------- what paint can change: every wall alone, as a mask
for (const [id, paint, tones, things = []] of [
  ['nest', paintNest, ['#0f1c21', '0', '1', '#1e383b', '2', '3', '#284648', '#162a2e'],
    [[23, 128, 90, 76], [118, 57, 12, 14]]], ['kitchen', paintKitchen, [...PLASTER, ...CHERRY, ...TILE, '#2c565a']],
  ['pond', paintPond, CAVE], ['workshop', paintWorkshop, SLATE],
  ['attic', paintAttic, DUSK], ['stage', paintStage, PLUM],
]) scene(`kiplings_paper${id}`, { ...SCENE }, layer('all', VIEW, (c) => {
  // things: where something in the room is painted in a tone of the wall: the jars of the larder, a jar on the shelf
  const isThing = (x, y) => things.some(([X, Y, w, h]) => x >= X && x < X + w && y >= Y && y < Y + h);
  // each tone is painted once in a corner to learn how the canvas keeps it
  const mine = new Set(tones.map((t) => { c.px(-80, -90, t); return c.get(-80, -90); }));
  paint(c);
  for (let y = -90; y < 270; y += 1) for (let x = -80; x < 560; x += 1) c.px(x, y, inRoom(x, y) && !isThing(x, y) && mine.has(c.get(x, y)) ? '#ffffff' : '_');
}));

/** The earth under a floor. Its roots keep clear of where the pond is dug (x 256 to 430). */
const soil = (c, seed, roots = [70, 225 - seed * 8, 470]) => { earth(c, -80, FLOOR_Y + 2, 640, 68, () => true, ['t', 's', 's', 'r', 'q'], 7); for (const [x, dx, dy, t, b, k] of [[roots[0], -10, 30, 4, 4, 12], [roots[1], 9, 26, 4, 4, 13], [roots[2], -8, 28, 4, 4, 14]]) root(c, x + seed * 11, 206, dx, dy, t, b, k, 3); for (const [x, y, rx, ry] of [[30, 248, 10, 6], [140, 232, 7, 5], [222, 254, 11, 7], [330, 240, 9, 6], [420, 252, 8, 5], [-44, 240, 9, 6], [520, 250, 9, 6]]) stone(c, x + seed * 5, y, rx, ry); };
const floorOf = (id, seed, top, roots) => scene(`kiplings_ground${id}`, { w: 640, h: 70 }, layer('all', { x: 80, y: -FLOOR_Y }, (c) => { soil(c, seed, roots); top(c); }));
// boards on round logs, a log under every joint and one between
floorOf('boards', 1, (c) => {
  for (let x = -80; x <= 560; x += 32) { form(c, [x - 5, 205, x + 4, 214], inOval(x, 210, 5, 5), (i, j) => { const d = Math.hypot(i + 0.5 - x, j + 0.5 - 210); return d > 4 ? 'i' : d > 2.6 ? 'm' : d > 1.4 ? 'l' : 'm'; }); }
  c.rect(-80, 200, 640, 8, 'k');
  for (let x = -80, n = 0; x < 560; x += 64, n += 1) { c.rect(x + 1, 201, 63, 6, 'l'); c.hline(x + 1, 201, 63, 'n'); c.hline(x + 1, 202, 63, 'm'); c.hline(x + 1, 206, 63, 'j'); c.vline(x + 1, 202, 4, 'm'); c.hline(x + 14 + (n * 7) % 13, 204, 13, 'j'); c.hline(x + 40 - (n * 5) % 9, 205, 9, 'j'); for (const X of [x + 3, x + 61]) c.px(X, 203, 'i'); }
}, [89, 209, 473]);
// tiles in a bed of mortar, every other one with a blue flower
floorOf('tiles', 2, (c) => {
  c.rect(-80, 200, 640, 11, 'k'); c.rect(-80, 208, 640, 2, '#6b5f66'); c.hline(-80, 209, 640, '#4a4048');
  for (let x = -80, n = 0; x < 560; x += 16, n += 1) { const [a, b, d] = n % 2 ? ['z', 'w', 'Z'] : ['#a8443e', 'X', 'R']; c.rect(x, 201, 15, 7, a); c.hline(x, 201, 15, b); c.vline(x, 201, 7, b); c.hline(x + 1, 207, 14, d); c.vline(x + 14, 202, 6, d); if (n % 2) { for (const [i, w] of [[-2, 0], [-1, 1], [0, 3], [1, 1], [2, 0]]) c.hline(x + 7 - w, 204 + i, w * 2 + 1, 'B'); c.px(x + 7, 204, 'Y'); } }
});
// sand on the earth, with shells buried in it
floorOf('sand', 3, (c) => {
  for (let x = -80; x < 560; x += 1) { const h = 11 + Math.round(Math.sin(x / 19) * 1.8 + Math.sin(x / 7.3) * 0.7); const lit = 2 + (Math.sin(x / 15 + 2) > 0.1 ? 1 : 0); c.vline(x, 200, h, '#d8ad72'); c.vline(x, 200, lit, '#f3d79c'); c.px(x, 200 + lit, '#e6c084'); c.vline(x, 200 + h - 3, 3, '#b9864f'); c.px(x, 200 + h, 'k'); }
  for (const x of [-52, 14, 70, 148, 196, 268, 322, 404, 448, 530]) { c.hline(x, 206, 13, '#c4965c'); c.hline(x + 4, 207, 7, '#c4965c'); }
  const SHELLS = [['#c0574f', 'X', '#ffc0ac'], ['#b09a86', 'w', 'W'], ['e', 'E', '#ffd3e4']];
  const FAN = ['...LLDLL...', '.LDLLDLLDM.', 'LLDLLDLLDLM', '.LDLLDLLDM.', '..LDLDLDM..', '...LDDDM...', '..LLMDMMM..'];
  for (const [x, k] of [[-28, 0], [48, 1], [122, 0], [232, 2], [298, 1], [372, 0], [486, 2]]) { const at = (i, j) => (FAN[j - 202] || '')[i - x + 5]; form(c, [x - 5, 202, x + 5, 208], (i, j) => 'LMD'.includes(at(i, j) || '?'), (i, j) => SHELLS[k]['DML'.indexOf(at(i, j))], '#6e4630'); }
});
// a long carpet: diamonds between two gold cords, tassels along its hem
floorOf('carpet', 4, (c) => {
  c.rect(-80, 200, 640, 10, 'k'); c.rect(-80, 201, 640, 8, '#8c3040'); c.hline(-80, 201, 640, 'x'); c.hline(-80, 202, 640, 'O'); c.hline(-80, 208, 640, 'o');
  for (let x = -80; x < 560; x += 1) { const i = ((x % 32) + 32) % 32; for (let y = 203; y < 208; y += 1) { const v = Math.abs(y - 205); const big = Math.abs(i - 8) + v * 3; const small = Math.abs(i - 24) + v * 2; c.px(x, y, big <= 2 ? 'x' : big <= 5 ? 'Y' : big <= 7 ? 'O' : small <= 2 ? 'A' : small <= 4 ? 'a' : '#8c3040'); } }
  for (let x = -78; x < 560; x += 8) { c.rect(x - 1, 209, 5, 6, 'k'); c.rect(x, 209, 3, 5, 'z'); c.vline(x, 211, 3, 'w'); c.vline(x + 2, 211, 3, 'Z'); c.hline(x, 210, 3, 'o'); }
});
// fallen leaves, one laid over the next
floorOf('leaves', 5, (c) => {
  for (let x = -80; x < 560; x += 1) { const h = 10 + Math.round(Math.sin(x / 13) * 1.4); c.vline(x, 200, h, '#4a2228'); c.px(x, 200 + h, 'k'); }
  const TINT = [['#a8482c', 'o', 'O'], ['R', 'x', 'X'], ['#c9852f', 'O', 'Y'], ['j', 'm', 'n']];
  // half the height of a leaf along its length: a beech's, an oak's with its lobes, a willow's
  const KINDS = [[1, 2, 3, 3, 4, 3, 3, 2, 2, 1, 0], [1, 3, 2, 3, 4, 3, 4, 3, 2, 3, 1], [0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 0]];
  const leaf = (x, y, kind, tint, way, tilt) => { const half = KINDS[kind]; const [low, mid, lit] = TINT[tint]; const mid0 = (i) => y + Math.round((i - 5) * way * tilt);
    form(c, [x - 6, y - 6, x + 6, y + 6], (i, j) => { const u = (i - x) * way + 5; return u >= 0 && u <= 10 && Math.abs(j - mid0(u * 1)) <= half[u]; }, (i, j) => { const u = (i - x) * way + 5; const v = j - mid0(u); return v === 0 && u < 9 ? low : v < 0 ? lit : mid; }, '#3a1a22');
    c.line(x - way * 6, mid0(-1), x - way * 7, mid0(-2), low); };
  for (let n = 0; n < 47; n += 1) leaf(-78 + n * 14, 203, (n * 2) % 3, (n * 3 + (n >> 2)) % 4, n % 2 ? 1 : -1, n % 3 === 0 ? 0.3 : -0.2);
  for (let n = 0; n < 46; n += 1) leaf(-71 + n * 14 + (n % 3), 207, (n * 2 + 1) % 3, (n * 3 + 1 + (n >> 3)) % 4, n % 3 ? -1 : 1, n % 2 ? 0.25 : -0.3);
});

// ---------------------------------------------------------------- the pond's basin, laid over any floor: clay, stones round its rim, gravel and weed at the bottom
scene('kiplings_pool', { w: 174, h: 46 }, layer('all', { x: -256, y: -194 }, (c) => {
  const deep = (x) => { const u = (x - 344) / 78; return Math.abs(u) >= 1 ? 0 : Math.round(31 * (1 - Math.abs(u) ** 3.4) ** 0.62 + Math.sin(x / 9) * 1.2); };
  const WATER = ['#1f5a6a', '#17485a', '#123a4c', '#0e2c3c'];
  for (let x = 266; x < 422; x += 1) { const d = deep(x); if (d > 0) { c.vline(x, 198, d + 6, 'p'); c.vline(x, 198, d + 4, '#4a3440'); c.vline(x, 198, d + 2, '#0a1c28'); for (let y = 198; y < 199 + d; y += 1) c.px(x, y, WATER[Math.min(3, Math.floor((y - 198 + Math.sin(x / 13) * 1.5) / 9))] || WATER[0]); } }
  // stones on the bottom, waterweed that grows between them
  for (const [x, rx, ry, k] of [[284, 5, 3, 0], [294, 4, 2, 1], [306, 6, 3, 0], [319, 4, 2, 2], [331, 6, 4, 1], [345, 5, 3, 0], [357, 4, 2, 1], [369, 6, 3, 2], [381, 4, 3, 0], [391, 5, 3, 1], [402, 4, 2, 0]]) { const y = 198 + deep(x); form(c, [x - rx, y - ry, x + rx, y + ry], inOval(x, y, rx, ry), ball(x, y, rx, ry, [['#24404c', '#35565f', '#4f747a'], ['#2c3a48', '#404f5c', '#5f6f78'], ['#3a3844', '#524c58', '#756a72']][k]), '#0a1c28'); }
  for (const [x, h, way] of [[290, 15, 1], [300, 21, -1], [312, 12, 1], [350, 13, 1], [363, 19, 1], [375, 14, -1], [396, 13, -1]]) { const y0 = 197 + deep(x); for (let i = 0; i < h; i += 1) { const X = x + Math.round(Math.sin(i / 4 + x) * 1.6 + way * i * 0.12); c.px(X, y0 - i, i > h - 4 ? '#6fae8c' : '#2f7a62'); c.px(X + 1, y0 - i, i > h - 3 ? '#2f7a62' : '#1d4f48'); if (i % 5 === 3 && i < h - 2) { c.px(X - 2, y0 - i - 1, '#2f7a62'); c.px(X - 1, y0 - i, '#2f7a62'); c.px(X + 2, y0 - i - 2, '#6fae8c'); } } }
  // where the fall strikes the water; then the stones of the rim
  for (const [x, y, w] of [[402, 198, 22], [404, 200, 7], [414, 200, 6], [409, 202, 5]]) c.hline(x, y, w, y > 199 ? '#79b4e0' : '#c4e8f4');
  for (const [x, y, w, h, s] of [[257, 197, 13, 10, 2], [267, 198, 9, 8, 4], [420, 198, 10, 10, 6]]) boulder(c, x, y, w, h, s);
}));
})();
