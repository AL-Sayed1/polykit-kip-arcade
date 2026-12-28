// Kiplings: the nest. A burrow under a hill, cut open like a doll's house, with soft earth below its floor to dig in.
// All of it is drawn in the coordinates of the 480 x 270 every window shows; what lies outside is the hill around it.
// The numbers of the floor, the shelves and the window are the ones in arcade/kiplings/world.js.
const NEST = {
  k: '#120b12', K: '#1d1219',
  0: '#132328', 1: '#1a3034', 2: '#223e40', 3: '#2c4f4e', 4: '#3b6660', // the plaster
  h: '#2b1820', i: '#45272a', j: '#6a3d33', l: '#935a3c', m: '#bf8250', n: '#e6b679', // timber
  p: '#22131b', q: '#321c25', r: '#45282d', s: '#5b3634', t: '#784a3d', u: '#9a6a4e', // earth
  v: '#1d4537', V: '#2f6b44', g: '#4c9150', G: '#82bf5a', y: '#c6e27c', // moss
  w: '#fff3da', W: '#ffffff', z: '#d9c39c', Z: '#a08670',
  o: '#e07a36', O: '#ffbe55', Y: '#ffe6a0', R: '#7e2a38', x: '#c94a42', X: '#ff8a70',
  b: '#26345f', B: '#4a69ae', c: '#79b4e0', C: '#c4e8f4', e: '#9a4f86', E: '#f0a0c8', a: '#1c6c70', A: '#55c7b4', d: '#4f4a58', D: '#84808f', f: '#c0bcc6',
};
pal(NEST);
ramps('pqrstu', 'hijlmn', '01234', 'vVgGy', 'RxX', 'oOY');

const FLOOR_Y = 200; // where the grass of the floor begins
const inRoom = (x, y) => {
  if (x < 5 || x > 474 || y > FLOOR_Y + 5) return false;
  const top = 15 + ((x - 240) / 240) ** 2 * 9;
  if (y < top) return false;
  const r = 52;
  const dx = x < 5 + r ? 5 + r - x : x > 474 - r ? x - 474 + r : 0;
  const dy = y < top + r ? top + r - y : 0;
  return dx === 0 || dy === 0 || Math.hypot(dx, dy) < r;
};
const WINDOW = { x: 240, y: 84, r: 36 };
const inWindow = (x, y, r = WINDOW.r) => Math.hypot(x - WINDOW.x + 0.5, y - WINDOW.y + 0.5) < r;
const hill = (x) => -56 + Math.round(Math.sin((x + 60) / 90) * 7 + Math.sin(x / 37) * 2);

/** A stone in the earth: a knobbly outline, a lit shoulder, a crack, and the shadow it throws into the soil. */
function stone(c, x, y, rx, ry, deep = false) {
  const lump = (a) => 1 + Math.sin(a * 3 + x) * 0.09 + Math.sin(a * 5 + y) * 0.06;
  const [dark, mid, lit, top] = deep ? ['i', 's', 't', 'u'] : ['d', '#6a6470', 'D', 'f'];
  for (let j = -ry - 2; j <= ry + 2; j += 1) for (let i = -rx - 2; i <= rx + 2; i += 1) {
    const d = Math.hypot(i / rx, j / ry) / lump(Math.atan2(j / ry, i / rx));
    if (d > 1.18 + (j > 0 ? 0.12 : 0)) continue;
    const l = -i / rx * 0.55 - j / ry;
    c.px(x + i, y + j, d > 1 ? 'p' : l > 0.72 && rx > 4 ? top : l > 0.22 ? lit : l > -0.45 ? mid : dark);
  }
  if (rx > 6) { c.line(x + 1, y - 1, x + 3, y + 1, dark); c.px(x + 3, y + 2, dark); }
}
/** A root: it bends as it goes, tapers to a hair, and has a lit side. bends: how far it swings aside. */
function root(c, x, y, dx, dy, thick, bend, seed, twigs = 3) {
  const rng = c.rng(seed); const n = Math.round(Math.hypot(dx, dy));
  const at = (t) => [x + dx * t + Math.sin(t * 4.2 + seed) * bend * t, y + dy * t + Math.cos(t * 3 + seed) * bend * 0.25 * t];
  const pts = Array.from({ length: n * 2 + 1 }, (_, i) => { const t = i / (n * 2); return [...at(t), Math.max(0.5, thick * (1 - t) ** 0.8)]; });
  const arms = [];
  for (let i = 0; i < twigs; i += 1) { const t = 0.25 + (i / twigs) * 0.6 + rng() * 0.08; const [px, py] = at(t); const side = (i + seed) % 2 ? -1 : 1; const l = 5 + rng() * 6 * (1.2 - t); arms.push(Array.from({ length: 12 }, (_, k) => [px + side * l * (k / 11), py + (k / 11) ** 1.6 * l * 0.9, Math.max(0.5, thick * 0.4 * (1 - k / 11))])); }
  const all = [...arms, pts];
  for (const list of all) for (const [px, py, r] of list) c.circ(Math.round(px), Math.round(py), Math.round(r / 2) + 1, 'p');
  for (const list of all) for (const [px, py, r] of list) c.circ(Math.round(px), Math.round(py), Math.round(r / 2), 't');
  for (const [px, py, r] of pts) if (r > 1.6) { c.px(Math.round(px - r / 2 + 0.3), Math.round(py), 'm'); c.px(Math.round(px + r / 2), Math.round(py), 'j'); }
}
/** Earth in layers that follow each other. Along every seam runs a line of lighter grit, with small stones caught in it. */
function earth(c, x0, y0, w, h, inside, cols, seed) {
  const rng = c.rng(seed);
  const wave = (x) => Math.sin(x / 41 + seed) * 5 + Math.sin(x / 17 + seed * 2) * 2 + Math.sin(x / 6 + seed) * 0.7;
  const thick = h / cols.length;
  for (let x = x0; x < x0 + w; x += 1) for (let y = y0; y < y0 + h; y += 1) {
    if (!inside(x, y)) continue;
    c.px(x, y, cols[Math.min(cols.length - 1, Math.max(0, Math.floor((y - y0 + wave(x)) / thick)))]);
  }
  const up = { p: 'q', q: 'r', r: 's', s: 't', t: 'u' }; const down = { q: 'p', r: 'q', s: 'r', t: 's', u: 't' };
  for (let n = 1; n < cols.length; n += 1) {
    if (cols[n] === cols[n - 1]) continue;
    const seam = (x) => Math.round(y0 + n * thick - wave(x));
    for (let x = x0; x < x0 + w; x += 1) { const y = seam(x); if (!inside(x, y - 1) || !inside(x, y + 1)) continue; if (Math.sin(x / 9 + n * 2 + seed) > -0.35) c.px(x, y - 1, up[cols[n - 1]] || cols[n - 1]); if (Math.sin(x / 5 + n) > 0.55) c.px(x, y + 1, down[cols[n]] || cols[n]); }
    for (let x = x0 + 10; x < x0 + w - 6; x += 26 + Math.floor(rng() * 40)) {
      const y = seam(x) + 3; if (!inside(x - 4, y - 5) || !inside(x + 7, y + 5)) continue;
      for (const [i, j, r] of [[0, 0, 2], [5, 1, 1], [-4, 2, 1]]) { c.circ(x + i, y + j, r, down[cols[n]] || 'p'); c.rect(x + i - r + 1, y + j - r, r * 2 - 1, r, up[up[cols[n]]] || 's'); }
    }
  }
}
/** Moss: it hangs over the edge in tongues of different length, lighter where it bulges; blades and clover stand on it. */
function moss(c, x0, x1, line, seed, deep = 5) {
  const rng = c.rng(seed);
  const hang = (x) => deep * 0.75 + Math.sin(x / 7.3 + seed) * 1.6 + Math.sin(x / 3.1 + seed * 3) * 1.1 + Math.max(0, Math.sin(x / 19 + seed)) * 2.2;
  for (let x = x0; x < x1; x += 1) {
    const y = line(x); const h = Math.max(3, Math.round(hang(x))); const bulge = hang(x) > hang(x - 1);
    c.vline(x, y, h, 'g'); c.vline(x, y + h - 2, 2, 'V'); c.px(x, y + h, 'v'); if (h > 5) c.px(x, y + h + 1, 'p');
    c.px(x, y, 'G'); if (bulge && h > 5) c.vline(x, y + 1, h - 5, 'G'); else if (!bulge) c.px(x, y + h - 3, 'V');
  }
  for (let x = x0 + 2; x < x1; x += 3 + Math.floor(rng() * 9)) {
    const y = line(x); const h = 2 + Math.floor(rng() * 3); const tilt = rng() < 0.5 ? -1 : 1;
    c.vline(x, y - h + 1, h, 'g'); c.px(x + tilt, y - h, 'G'); if (rng() < 0.6) { c.vline(x - tilt * 2, y - 1, 2, 'g'); c.px(x - tilt * 3, y - 2, 'G'); }
    const what = rng();
    if (what < 0.1) { c.vline(x + 5, y - 3, 3, 'V'); for (const [i, j] of [[4, -4], [6, -4], [5, -5]]) c.px(x + i, y + j, 'G'); c.px(x + 5, y - 4, 'y'); }
    else if (what < 0.17) { c.vline(x + 5, y - 2, 2, 'V'); c.px(x + 5, y - 3, 'O'); for (const [i, j] of [[4, -3], [6, -3], [5, -4]]) c.px(x + i, y + j, 'w'); }
  }
}

// ---------------------------------------------------------------- what is behind the hill and in the window
function cloud(c, x, y, k, rim, body) {
  const floor = Math.round(y + 5 * k);
  const puff = [[0, 0, 6], [9, -4, 8], [20, -1, 7], [29, 1, 5]];
  const within = (i, j, dx, dy) => puff.some(([a, b, r]) => Math.hypot(i - x - a * k - dx, j - y - b * k - dy) <= r * k + 0.3);
  for (let j = Math.round(y - 14 * k); j <= floor; j += 1) for (let i = Math.round(x - 8 * k); i <= x + 36 * k; i += 1) if (within(i, j, 0, 0)) c.px(i, j, within(i, j, 1, 2) ? body : rim);
}
const SKIES = {
  day: { cols: ['#5fa8dc', '#79bbe4', '#97cdea', '#b9dff0', '#dcf0f0'], far: '#8fc3c9', mid: '#6fae8c', lit: '#9ccf86' },
  dusk: { cols: ['#4a3f7c', '#7c4f8c', '#b9628a', '#ea8a74', '#ffc27a'], far: '#8a5a88', mid: '#5f4a72', lit: '#d9836f' },
  night: { cols: ['#0c1433', '#111c44', '#182858', '#22386c', '#2f4c80'], far: '#1c2f58', mid: '#14254a', lit: '#2c4a78' },
};
for (const [id, s] of Object.entries(SKIES)) {
  scene(`kiplings_sky${id}`, { ...SCENE }, (c) => {
    const [ox, oy] = [VIEW.x, VIEW.y];
    const band = (y0, h, k) => { for (let y = 0; y < h; y += 1) for (let x = 0; x < 640; x += 1) { const v = (y / h) * (s.cols.length - 1); const i = Math.floor(v); c.px(x, y0 + y, s.cols[Math.min(s.cols.length - 1, i + ((BAYER[y & 3][x & 3] + 0.5) / 16 < v - i ? 1 : 0) + k)]); } };
    band(0, 90, 0); band(90, 270, 0);
    const rng = c.rng(9);
    const wx = ox + WINDOW.x; const wy = oy + WINDOW.y; const r = WINDOW.r;
    // the window's own weather is painted where the window is: 76 x 76 pixels in the middle
    for (let y = -r; y <= r; y += 1) for (let x = -r - 2; x <= r + 2; x += 1) { const v = ((y + r) / (2 * r)) * (s.cols.length - 1); const i = Math.floor(v); c.px(wx + x, wy + y, s.cols[Math.min(s.cols.length - 1, i + ((BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 < v - i ? 1 : 0))]); }
    if (id === 'night') {
      for (let i = 0; i < 90; i += 1) c.px(Math.round(rng() * 640), Math.round(rng() * 60), rng() < 0.25 ? '#ffffff' : '#7f9ad0');
      for (let i = 0; i < 26; i += 1) c.px(Math.round(wx - 34 + rng() * 68), Math.round(wy - 34 + rng() * 46), rng() < 0.3 ? '#ffffff' : '#7f9ad0');
      c.circ(wx + 12, wy - 14, 10, '#fff0bf'); c.circ(wx + 8, wy - 17, 9, s.cols[1]); c.px(wx - 16, wy - 20, '#ffffff'); c.hline(wx - 17, wy - 20, 3, '#ffffff'); c.vline(wx - 16, wy - 21, 3, '#ffffff');
      c.circ(560, 26, 12, '#fff0bf'); c.circ(555, 23, 11, s.cols[1]);
    } else {
      const [rim, body] = id === 'day' ? ['#ffffff', '#e2f2f6'] : ['#ffdca0', '#d9788c'];
      cloud(c, wx - 28, wy - 12, 0.8, rim, body); cloud(c, wx + 8, wy - 24, 0.6, rim, body);
      cloud(c, 70, 24, 1.1, rim, body); cloud(c, 420, 16, 1.3, rim, body);
      if (id === 'dusk') { c.circ(wx + 10, wy + 14, 9, '#ffe9ae'); c.circ(wx + 10, wy + 14, 7, '#fff6d8'); }
    }
    // hills in the window, one behind the other
    for (let x = -r - 2; x <= r + 2; x += 1) {
      const a = Math.round(17 + Math.sin(x / 11 + 1) * 4); const b = Math.round(24 + Math.sin(x / 15 - 1) * 5);
      c.vline(wx + x, wy + a, 60 - a, s.far); c.vline(wx + x, wy + b, 60 - b, s.mid); c.px(wx + x, wy + b, s.lit);
    }
    for (const [x, h] of [[-20, 8], [-15, 6], [18, 9]]) { const y = wy + Math.round(24 + Math.sin(x / 15 - 1) * 5); c.vline(wx + x, y - h, h, '#4a3038'); c.circ(wx + x, y - h, 3, s.mid); c.px(wx + x - 1, y - h - 2, s.lit); c.px(wx + x - 2, y - h - 1, s.lit); }
  });
}

// ---------------------------------------------------------------- the room
/** A thick plank seen from the front: a worn bright edge, a face with grain that runs round its knots, a dark underside, sawn ends. */
function board(c, x, y, w, h, seed) {
  const rng = c.rng(seed);
  c.rect(x - 1, y - 1, w + 2, h + 2, 'k');
  c.rect(x, y, w, h, 'l'); c.hline(x, y, w, 'n'); c.hline(x, y + 1, w, 'm'); c.hline(x, y + h - 1, w, 'j');
  for (let gx = x + 6 + Math.floor(rng() * 8); gx < x + w - 14; gx += 20 + Math.floor(rng() * 16)) {
    const gy = y + 2 + Math.floor(rng() * Math.max(1, h - 4)); const l = 7 + Math.floor(rng() * 7);
    c.hline(gx, gy, l, 'j'); if (h > 5 && rng() < 0.6) { c.rect(gx + l + 1, gy, 2, 2, 'i'); c.hline(gx + l, gy - 1, 4, 'j'); }
  }
  c.vline(x, y + 1, h - 2, 'n'); c.vline(x + w - 1, y + 1, h - 1, 'j');
  for (const nx of [x + 3, x + w - 4]) c.px(nx, y + 2, 'i');
}
/** An upright post, round and lit from the left. */
function post(c, x, y, w, h) { c.rect(x - 1, y, w + 2, h, 'k'); for (let i = 0; i < w; i += 1) c.vline(x + i, y, h, 'nmlljjii'[Math.min(7, Math.round((i / Math.max(1, w - 1)) * 7))]); for (let j = y + 7; j < y + h - 6; j += 17) { c.vline(x + 2 + (j % 3), j, 6, 'j'); c.px(x + 3 + (j % 3), j + 6, 'i'); } }
/** A wrought bracket under a shelf. */
function bracket(c, x, y, side, col = 'j') { c.rect(side < 0 ? x : x - 1, y, 2, 9, 'k'); for (let i = 0; i < 9; i += 1) { const yy = y + 9 - Math.round(Math.sqrt(81 - (9 - i) ** 2)) ; c.vline(x + side * i, y, Math.max(1, 9 - i), 'k'); } c.line(x + side, y, x + side, y + 6, col); c.line(x + side, y + 6, x + side * 7, y, col); c.px(x + side, y, 'l'); }
/** A jar with something in it: a cloth over its lid, a label, and the light on its shoulder. */
function jar(c, x, y, w, h, [deep, main, lit], cloth) {
  c.rect(x, y - h, w, h, 'k'); c.rect(x + 1, y - h + 1, w - 2, h - 2, '0'); c.rect(x + 1, y - h + 4, w - 2, h - 5, main); c.vline(x + w - 2, y - h + 4, h - 5, deep); c.hline(x + 1, y - 2, w - 2, deep); c.vline(x + 2, y - h + 3, Math.max(2, h - 7), lit);
  c.rect(x, y - h - 2, w, 3, 'k'); c.hline(x + 1, y - h - 1, w - 2, cloth); c.hline(x + 1, y - h, w - 2, cloth); c.px(x + 1, y - h - 1, 'w');
  if (w > 7) { c.rect(x + 3, y - Math.round(h * 0.5) - 1, w - 5, 4, 'z'); c.hline(x + 4, y - Math.round(h * 0.5), w - 7, 'Z'); }
}
/** The paper on the wall: a stem with two leaves and a berry, and between them a small star. */
function sprig(c, x, y, lit, dim) { c.vline(x, y, 6, dim); c.px(x - 1, y + 2, lit); c.px(x - 2, y + 1, lit); c.px(x - 2, y + 2, dim); c.px(x + 1, y + 3, lit); c.px(x + 2, y + 2, lit); c.px(x + 2, y + 3, dim); c.px(x, y - 1, lit); c.px(x - 1, y, lit); c.px(x + 1, y, lit); }
/** Tones of a picture by a value that goes from 0 to the last one; two neighbours mix only in a narrow band. */
function tone(cols, v, x, y) { const i = Math.max(0, Math.min(cols.length - 1, Math.floor(v))); const f = v - Math.floor(v); return cols[Math.min(cols.length - 1, i + (f > 0.5 + ((BAYER[y & 3][x & 3] + 0.5) / 16) * 0.5 ? 1 : 0))]; }

const paintNest = (c) => {
  // the hill: everything that is not the room, up to the grass on top
  earth(c, -80, -62, 640, 140, (x, y) => y > hill(x) && !inRoom(x, y), ['t', 's', 's', 'r', 'r', 'q'], 3);
  earth(c, -80, 78, 640, 192, (x, y) => !inRoom(x, y), ['q', 'q', 'q', 'p', 'p'], 4);
  for (const [x, y, rx, ry] of [[-54, -18, 9, 6], [44, -22, 7, 5], [178, -28, 10, 6], [300, -14, 7, 5], [388, -26, 10, 7], [528, -20, 9, 6], [-42, 88, 8, 6], [-56, 152, 10, 7], [518, 70, 9, 6], [532, 148, 11, 7]]) stone(c, x, y, rx, ry, y > 40);
  for (const [x, dx, dy, t, b, seed] of [[126, 16, 48, 6, 5, 1], [226, -12, 34, 4, 5, 2], [340, 14, 42, 5, 6, 3], [496, -14, 60, 6, 6, 4], [-26, 12, 62, 6, 5, 5]]) root(c, x, hill(x) + 6, dx, dy, t, b, seed, 4);
  moss(c, -80, 560, hill, 11, 6);
  for (const [x, col, d] of [[-44, 'X', 'x'], [64, 'O', 'o'], [150, 'E', 'e'], [272, 'w', 'z'], [288, 'X', 'x'], [408, 'O', 'o'], [520, 'E', 'e']]) { // flowers in the grass
    const y = hill(x); c.vline(x, y - 9, 9, 'V'); c.px(x + 1, y - 4, 'G'); c.px(x + 2, y - 5, 'g'); c.px(x - 1, y - 3, 'g');
    for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1], [0, 1]]) c.px(x + i, y - 11 + j, i + j > 0 ? d : col); c.px(x, y - 11, 'Y');
  }

  // the plaster, darker towards the corners and under the ceiling, with its paper of sprigs
  const depth = (x, y) => 3.5 - Math.hypot((x - 240) / 1.7, (y - 104) * 1.05) / 58;
  for (let y = 0; y <= FLOOR_Y + 5; y += 1) for (let x = 4; x < 476; x += 1) if (inRoom(x, y)) c.px(x, y, tone(['#0f1c21', '0', '1', '#1e383b', '2'], depth(x, y) + 0.6, x, y));
  for (let j = 0; j < 8; j += 1) for (let i = 0; i < 24; i += 1) {
    const x = 12 + i * 20 + (j % 2) * 10; const y = 26 + j * 16;
    if (y > 140 || !inRoom(x - 4, y - 4) || !inRoom(x + 4, y - 4)) continue;
    const far = depth(x, y) < 1.7; sprig(c, x, y, far ? '1' : '3', far ? '#1e383b' : '#284648');
  }
  // panels below, each with its own frame, and the rail over them
  for (let y = 152; y <= FLOOR_Y + 5; y += 1) for (let x = 5; x < 475; x += 1) if (inRoom(x, y)) c.px(x, y, '0');
  for (let x = 9; x < 470; x += 24) { c.rect(x, 162, 19, 33, 'k'); c.rect(x + 1, 163, 18, 32, '1'); c.rect(x + 2, 164, 16, 30, '#162a2e'); c.hline(x + 1, 194, 18, '2'); c.vline(x + 18, 163, 32, '2'); c.px(x + 5, 172, '1'); c.vline(x + 6, 174, 9, '1'); }
  c.rect(5, 151, 470, 7, 'k'); c.rect(5, 152, 470, 5, 'j'); c.hline(5, 152, 470, 'm'); c.hline(5, 153, 470, 'l'); c.hline(5, 156, 470, 'i'); for (let x = 22; x < 470; x += 48) { c.px(x, 154, 'i'); c.hline(x + 9, 154, 12, 'i'); }

  // two bent timbers that hold the ceiling up, one on each side of the window
  for (const [x, way] of [[164, -1], [308, 1]]) {
    for (let y = 9; y <= FLOOR_Y + 4; y += 1) { const out = Math.round(y < 52 ? ((52 - y) / 43) ** 2 * 22 : 0) * way; if (!inRoom(x + 4 + out, y)) continue; c.rect(x - 1 + out, y, 10, 1, 'k'); [...'nmmlljji'].forEach((k, i) => c.px(x + i + out, y, k)); }
    for (const [y, l] of [[66, 9], [98, 13], [126, 7], [172, 12]]) { c.vline(x + 3, y, l, 'j'); c.vline(x + 5, y + 3, l - 4, 'i'); }
    c.rect(x + 2, 112, 4, 4, 'i'); c.rect(x + 3, 113, 2, 2, 'k'); c.px(x + 1, 111, 'j'); c.px(x + 6, 116, 'j');
    c.rect(x - 3, 192, 14, 13, 'k'); c.rect(x - 2, 193, 12, 11, 'l'); c.hline(x - 2, 193, 12, 'n'); c.vline(x + 9, 194, 10, 'i'); c.hline(x - 2, 196, 11, 'j');
  }

  // a rim of bent timber round the room, bound with rope where the pieces meet
  for (let y = 4; y <= FLOOR_Y + 5; y += 1) for (let x = -4; x < 484; x += 1) {
    if (inRoom(x, y)) continue;
    let d = 9; for (let a = 0; a < 16; a += 1) for (const q of [1, 2, 3, 4, 5, 6, 7, 8]) if (q < d && inRoom(Math.round(x + Math.cos((a / 16) * TAU) * q), Math.round(y + Math.sin((a / 16) * TAU) * q))) d = q;
    if (d <= 8) c.px(x, y, 'kkijjlmnk'[d] || 'k');
  }
  for (const [x, y, across] of [[98, 13, true], [210, 9, true], [270, 9, true], [382, 13, true], [1, 104, false], [478, 104, false]]) for (let i = 0; i < 9; i += 1) for (let j = -4; j <= 4; j += 1) { const [px, py] = across ? [x + i, y + j] : [x + j, y + i]; c.px(px, py, i === 0 || i === 8 || Math.abs(j) === 4 ? 'k' : i % 2 ? 'z' : 'Z'); }
  // roots that found their way in between the timbers, and ivy that found it along them
  root(c, 142, 14, -9, 26, 4, 4, 7, 3); root(c, 352, 13, 7, 22, 4, 3, 8, 3);
  for (const [x0, y0, n, seed] of [[128, 15, 22, 1], [336, 13, 16, 2], [346, 13, 26, 5]]) {
    let x = x0; for (let i = 0; i < n; i += 1) { const y = y0 + i; x = x0 + Math.round(Math.sin(i / 4 + seed) * 2); c.px(x, y, 'V'); if (i % 4 === 2) { const w = i % 8 === 2 ? -1 : 1; const lx = x + w * 2; c.rect(lx - 2, y - 1, 5, 4, 'v'); c.rect(lx - 1, y - 1, 3, 3, 'g'); c.px(lx, y + 2, 'g'); c.px(lx - 1, y - 1, 'G'); c.px(lx, y - 1, 'G'); } }
  }

  // the window: a round one, its frame put together from eight curved pieces
  const { x: wx, y: wy, r } = WINDOW;
  for (let y = -r - 10; y <= r + 10; y += 1) for (let x = -r - 10; x <= r + 10; x += 1) {
    const d = Math.hypot(x + 0.5, y + 0.5); if (d >= r + 9) continue;
    const l = -(x * 0.6 + y) / (d || 1); // which way this piece faces
    const joint = d > r + 1 && Math.abs(((Math.atan2(y + 0.5, x + 0.5) / TAU) * 8 + 8.5) % 1 - 0.5) < 0.012;
    c.px(wx + x, wy + y, d > r + 7.9 ? 'k' : d > r + 6.6 ? (l > 0.1 ? 'n' : 'l') : joint ? 'i' : d > r + 3.4 ? (l > 0 ? 'm' : 'l') : d > r + 2.2 ? 'j' : d > r + 0.9 ? (l < -0.2 ? 'm' : 'i') : d > r - 0.2 ? 'k' : '_');
  }
  c.rect(wx - 2, wy - r, 5, r * 2, 'k'); c.rect(wx - 1, wy - r, 3, r * 2, 'l'); c.vline(wx - 1, wy - r, r * 2, 'n'); c.vline(wx + 1, wy - r, r * 2, 'j');
  c.rect(wx - r, wy - 2, r * 2, 5, 'k'); c.rect(wx - r, wy - 1, r * 2, 3, 'l'); c.hline(wx - r, wy - 1, r * 2, 'n'); c.hline(wx - r, wy + 1, r * 2, 'j');
  c.circ(wx, wy, 4, 'k'); c.circ(wx, wy, 3, 'l'); c.circ(wx - 1, wy - 1, 1, 'n');
  for (const x of [wx - 42, wx + 42]) bracket(c, x, 139, x < wx ? 1 : -1);
  board(c, wx - 54, 132, 108, 6, 21); // its sill: a shelf like the others

  // ---------------- under the loft: the larder
  c.rect(22, 125, 96, 80, 'k'); for (let y = 126; y < 204; y += 1) for (let x = 23; x < 117; x += 1) c.px(x, y, tone(['#120d13', '#181117', '#20161c'], 2.6 - Math.abs(x - 66) / 34 - (y < 134 ? 1.2 : 0), x, y));
  for (let x = 34; x < 116; x += 13) c.vline(x, 128, 76, '#120d13');
  for (const y of [155, 180]) { c.rect(23, y, 94, 4, 'k'); c.rect(23, y, 94, 3, 'j'); c.hline(23, y, 94, 'l'); }
  const JAM = ['#5a1f2c', '#8c3538', '#c0594f']; const HONEY = ['#8a4c2c', '#c17c38', '#e8b05c']; const PEA = ['#25443a', '#467a4c', '#86a85a']; const PLUM = ['#3c2442', '#6a4068', '#9c6a94']; const MILK = ['#7d6b62', '#b9a58a', '#dccdae'];
  jar(c, 27, 155, 10, 14, JAM, 'x'); jar(c, 38, 155, 8, 10, HONEY, 'O'); jar(c, 47, 155, 10, 16, PEA, 'z'); jar(c, 84, 155, 8, 13, PLUM, 'E'); jar(c, 93, 155, 11, 11, HONEY, 'O'); jar(c, 105, 155, 9, 15, JAM, 'x');
  // onions on a string and a bunch of herbs hang between them
  c.vline(66, 126, 8, 'Z'); for (const [x, y] of [[64, 134], [68, 137], [64, 140], [68, 143], [66, 147]]) { c.circ(x, y, 3, 'k'); c.circ(x, y, 2, 'o'); c.px(x - 1, y - 1, 'O'); c.px(x + 1, y + 1, 'x'); c.px(x, y - 2, 'z'); }
  c.vline(77, 126, 6, 'Z'); c.poly([75, 132, 79, 132, 82, 147, 72, 147], 'v'); for (const [x, y] of [[74, 143], [76, 138], [78, 141], [80, 145], [77, 146], [73, 146], [77, 134]]) { c.vline(x, y - 2, 4, 'V'); c.px(x, y - 3, 'g'); } c.hline(75, 132, 5, 'x');
  jar(c, 28, 180, 11, 12, PLUM, 'E'); jar(c, 40, 180, 9, 16, MILK, 'B');
  // a basket of apples
  c.poly([56, 167, 84, 167, 81, 180, 59, 180], 'k'); c.poly([57, 168, 83, 168, 80, 179, 60, 179], 'l'); for (let y = 169; y < 179; y += 3) for (let x = 58; x < 83; x += 4) { if (c.key(x + 1, y) === 'l') c.rect(x + ((y / 3) % 2 < 1 ? 0 : 2), y, 2, 2, 'm'); } c.hline(56, 167, 28, 'n'); c.hline(57, 168, 26, 'j');
  for (const [x, y, a, b] of [[61, 164, 'x', 'X'], [68, 162, 'g', 'G'], [75, 163, 'x', 'X'], [80, 165, 'x', 'X']]) { c.circ(x, y, 4, 'k'); c.circ(x, y, 3, a); c.px(x - 1, y - 2, b); c.px(x - 2, y - 1, b); c.px(x, y - 4, 'j'); c.px(x + 2, y + 1, 'R'); } c.hline(56, 167, 28, 'n');
  jar(c, 90, 180, 10, 11, HONEY, 'O'); jar(c, 102, 180, 11, 14, PEA, 'z');
  // sacks and a barrel at the bottom
  c.rect(27, 184, 24, 21, 'k'); for (let x = 28; x < 50; x += 1) { const k = (x - 28) / 22; c.vline(x, 185, 19, k < 0.12 ? 'm' : k < 0.5 ? 'l' : k < 0.8 ? 'j' : 'i'); } for (const x of [33, 39, 45]) c.vline(x, 185, 19, 'i'); for (const y of [188, 199]) { c.hline(27, y, 24, 'k'); c.hline(28, y + 1, 22, 'd'); c.hline(28, y + 1, 7, 'D'); }
  for (const [x, w, h] of [[56, 22, 17], [80, 20, 14]]) { c.ellipse(x + w / 2, 205 - h / 2, w / 2 + 1, h / 2 + 1, 'k'); c.ellipse(x + w / 2, 205 - h / 2, w / 2, h / 2, 'Z'); c.ellipse(x + w / 2 - 2, 204 - h / 2, w / 2 - 3, h / 2 - 2, 'z'); c.rect(x + w / 2 - 4, 201 - h, 8, 5, 'k'); c.rect(x + w / 2 - 3, 202 - h, 6, 3, 'z'); c.hline(x + w / 2 - 3, 204 - h, 6, 'x'); c.line(x + w / 2 + 3, 206 - h, x + w - 4, 201 - 3, 'Z'); c.px(x + w / 2 - 5, 199, 'Z'); }

  // ---------------- the loft: thick boards on posts with braces, let into the wall
  for (const [x, side] of [[13, 1], [114, -1]]) { post(c, x, 124, 9, 81); const bx = side > 0 ? x + 9 : x; for (let i = 0; i < 15; i += 1) { c.vline(bx + side * i - (side < 0 ? 1 : 0), 124, 17 - i, 'k'); if (i < 13) c.rect(bx + side * i - (side < 0 ? 1 : 0), Math.max(124, 138 - i - 5), 1, 5, i % 5 ? 'j' : 'i'); if (i < 13) c.px(bx + side * i - (side < 0 ? 1 : 0), Math.max(124, 138 - i - 5), 'l'); } }
  board(c, 6, 117, 138, 8, 22);
  for (const x of [18, 119]) { c.rect(x - 2, 119, 5, 4, 'k'); c.rect(x - 1, 120, 3, 2, 'm'); } // the pegs that hold it

  // ---------------- a bed: carved ends, a plump pillow, a quilt of diamonds that hangs over its side
  c.rect(8, 84, 9, 33, 'k'); c.ellipse(12, 85, 4, 4, 'k'); c.ellipse(12, 85, 3, 3, 'm'); c.rect(9, 86, 7, 31, 'l'); c.vline(9, 85, 32, 'n'); c.vline(10, 86, 31, 'm'); c.vline(15, 87, 30, 'i'); c.vline(14, 87, 30, 'j'); c.circ(12, 82, 3, 'k'); c.circ(12, 82, 2, 'O'); c.px(11, 81, 'Y');
  c.rect(17, 108, 50, 9, 'k'); c.rect(17, 109, 50, 3, 'z'); for (let x = 18; x < 66; x += 4) c.vline(x, 109, 3, 'c'); c.rect(17, 112, 50, 4, 'l'); c.hline(17, 112, 50, 'n'); c.hline(17, 115, 50, 'j');
  for (const [cx, cy, rx, ry, k] of [[26, 102, 10, 7, 'k'], [26, 102, 9, 6, 'z'], [25, 101, 8, 5, 'w'], [23, 99, 4, 2, 'W']]) c.ellipse(cx, cy, rx, ry, k);
  c.line(31, 99, 34, 97, 'z'); c.line(30, 104, 33, 106, 'Z'); c.line(18, 105, 20, 103, 'z'); // where a head has lain
  // a red quilt with cream diamonds, a gold hem, and three soft folds where it hangs over the side
  const topOf = (x) => Math.round(98 + ((x - 47) / 19) ** 4 * 4);
  for (let x = 33; x < 67; x += 1) {
    const top = topOf(x); const fold = [40, 50, 60].some((f) => x === f); const lit = [41, 42, 51, 52, 61, 62].includes(x); const end = 114 + ([39, 40, 49, 50, 59, 60].includes(x) ? -1 : 0);
    c.vline(x, top - 1, end - top + 2, 'k');
    for (let y = top; y < end; y += 1) {
      const over = y > 104; const cy = over ? 109 : 101; const cx = 37 + Math.round((x - 37) / 10) * 10 + (over ? 0 : 5); const cc = over ? cx : 37 + Math.round((x - 42) / 10) * 10 + 5;
      const d = Math.abs(x - cc) + Math.abs(y - cy) * 1.2;
      let k = d < 1 ? 'O' : d < 3.6 ? (over ? 'z' : 'w') : over ? (fold ? 'R' : lit ? 'X' : 'x') : y - top < 1 ? 'X' : 'x';
      if (d >= 3.6 && d < 4.8 && !fold) k = over ? 'R' : '#a83a3a';
      if (y === 104) k = 'R'; // the edge of the bed under it
      c.px(x, y, k);
    }
    c.px(x, end - 2, 'O'); c.px(x, end - 1, fold ? 'o' : lit ? 'Y' : 'O');
  }
  for (let x = 32; x < 38; x += 1) { const top = topOf(Math.max(33, x)) - 1; c.vline(x, top, 15, x === 32 ? 'k' : x === 37 ? 'Z' : x < 35 ? 'w' : 'z'); c.px(x, top - 1, 'k'); c.px(x, 114, 'k'); if (x > 32 && x < 37) c.px(x, 109, 'Z'); } // turned back at the top
  c.rect(66, 95, 8, 22, 'k'); c.rect(67, 96, 6, 21, 'l'); c.vline(67, 96, 21, 'n'); c.vline(68, 96, 21, 'm'); c.vline(72, 97, 20, 'i'); c.circ(69, 94, 3, 'k'); c.circ(69, 94, 2, 'O'); c.px(68, 93, 'Y');

  // ---------------- books, a jar of glow-worms and a cactus on a little shelf over the loft
  for (const x of [84, 126]) bracket(c, x, 77, x < 100 ? 1 : -1);
  board(c, 78, 72, 54, 5, 23);
  for (const [x, w, h, a, b, d] of [[81, 6, 17, 'x', 'X', 'R'], [88, 4, 14, 'O', 'Y', 'o'], [93, 6, 19, 'a', 'A', '#134449'], [100, 5, 15, 'e', 'E', '#5e3058']]) { c.rect(x - 1, 71 - h, w + 2, h + 1, 'k'); c.rect(x, 72 - h, w, h - 1, a); c.vline(x, 72 - h, h - 1, b); c.vline(x + w - 1, 72 - h, h - 1, d); c.hline(x, 75 - h, w, 'O'); c.hline(x, 68, w, 'O'); if (w > 5) { c.rect(x + 2, 60, 2, 3, 'w'); } }
  c.poly([106, 71, 112, 56, 116, 58, 111, 71], 'k'); c.poly([108, 70, 113, 58, 115, 59, 110, 70], 'B'); c.line(108, 70, 113, 58, 'c');
  c.rect(118, 57, 12, 15, 'k'); c.rect(119, 60, 10, 11, '1'); c.rect(119, 60, 2, 9, '4'); c.rect(118, 56, 12, 4, 'k'); c.rect(119, 57, 10, 2, 'm'); c.hline(119, 57, 10, 'n'); for (const [x, y] of [[123, 63], [126, 66], [122, 68]]) { c.rect(x - 1, y - 1, 3, 3, '#5f7a3c'); c.px(x, y, 'Y'); c.px(x + 1, y, 'y'); } c.line(121, 70, 125, 65, 'V'); c.px(126, 64, 'g');

  // ---------------- the ladder: it leans on the edge of the loft and is hooked over it
  const lean = (y) => Math.round((y - 104) * 0.09);
  const rail = (x0) => { for (let y = 103; y < 205; y += 1) { const x = x0 + lean(y); c.rect(x - 1, y, 6, 1, 'k'); [...'nmlj'].forEach((k, i) => c.px(x + i, y, k)); } c.rect(x0 - 1, 102, 6, 1, 'k'); c.hline(x0, 103, 4, 'n'); };
  for (let y = 109; y < 203; y += 11) { const x = 129 + lean(y); c.rect(x + 3, y - 1, 13, 6, 'k'); c.rect(x + 3, y, 13, 4, 'm'); c.hline(x + 3, y, 13, 'n'); c.hline(x + 3, y + 3, 13, 'j'); c.hline(x + 7, y + 1, 5, 'n'); }
  rail(129); rail(144);
  for (let y = 109; y < 203; y += 11) for (const x of [129, 144]) { c.px(x + 1 + lean(y), y + 1, 'i'); c.px(x + 2 + lean(y), y + 2, 'j'); }
  for (const x of [129, 144]) { c.rect(x - 1 + lean(117), 114, 6, 5, 'k'); c.rect(x + lean(117), 115, 4, 3, 'D'); c.hline(x + lean(117), 115, 4, 'f'); c.px(x + 3 + lean(117), 117, 'd'); }

  // ---------------- a portrait of Kip in a carved frame, on its nail
  c.line(332, 47, 324, 56, 'Z'); c.line(332, 47, 340, 56, 'Z'); c.circ(332, 47, 1, 'O');
  c.rect(316, 55, 33, 30, 'k'); c.rect(317, 56, 31, 28, 'm'); c.hline(317, 56, 31, 'n'); c.vline(317, 56, 28, 'n'); c.hline(317, 83, 31, 'j'); c.vline(347, 57, 27, 'j'); for (const [x, y] of [[318, 57], [345, 57], [318, 81], [345, 81]]) { c.rect(x, y, 2, 2, 'O'); c.px(x, y, 'Y'); }
  c.rect(320, 59, 25, 22, 'k'); for (let y = 60; y < 80; y += 1) c.hline(321, y, 23, y < 66 ? 'O' : y < 71 ? 'X' : 'e'); c.circ(338, 67, 3, 'Y'); c.hline(321, 75, 23, 'V'); c.rect(321, 76, 23, 4, 'v'); c.hline(321, 75, 23, 'g');
  c.line(329, 63, 326, 60, 'k'); c.line(333, 63, 336, 60, 'k'); c.rect(324, 63, 14, 12, 'k'); c.rect(325, 64, 12, 10, 'o'); c.hline(325, 64, 12, 'O'); c.vline(325, 64, 10, 'O'); c.hline(325, 73, 12, 'x'); c.rect(327, 66, 8, 6, 'k'); c.rect(328, 67, 6, 4, 'K'); c.vline(329, 68, 2, 'A'); c.vline(332, 68, 2, 'A'); c.rect(326, 75, 2, 2, 'k'); c.rect(334, 75, 2, 2, 'k');

  // ---------------- the hanging shelf: ropes tied round the timber above, knotted under the board
  for (const x of [370, 446]) { let y = 90; while (inRoom(x + 1, y)) y -= 1; y -= 6; for (let j = y; j < 104; j += 1) { c.px(x - 1, j, 'k'); c.px(x + 3, j, 'k'); for (let i = 0; i < 3; i += 1) c.px(x + i, j, (i + j) % 4 === 0 ? 'Z' : (i + j) % 4 === 1 ? 'k' : 'z'); } c.rect(x - 3, y - 1, 9, 9, 'k'); c.rect(x - 2, y, 7, 7, 'z'); for (let j = 1; j < 7; j += 2) c.hline(x - 2, y + j, 7, 'Z'); }
  board(c, 356, 96, 104, 7, 24);
  for (const x of [370, 446]) { c.rect(x - 2, 95, 7, 9, 'k'); c.rect(x - 1, 95, 5, 8, 'z'); for (const j of [96, 98, 100]) c.hline(x - 1, j, 5, 'Z'); c.circ(x + 1, 106, 3, 'k'); c.circ(x + 1, 106, 2, 'z'); c.px(x, 105, 'w'); c.vline(x, 109, 4, 'Z'); c.vline(x + 2, 109, 3, 'Z'); }

  // ---------------- the round door in a ring of stones
  const [dx, dy, dr] = [410, 162, 34];
  for (let y = -dr - 13; y <= FLOOR_Y + 4 - dy; y += 1) for (let x = -dr - 13; x <= dr + 13; x += 1) {
    const d = Math.hypot(x + 0.5, y + 0.5); if (d > dr + 11.5) continue;
    const a = Math.atan2(y + 0.5, x + 0.5); const n = ((a / TAU) * 22 + 22) % 1; const nth = Math.floor(((a / TAU) * 22 + 22) % 22);
    const out = dr + 9.6 + Math.sin(nth * 2.4) * 1.2; const l = -(x * 0.5 + y) / d;
    let k = null;
    if (d > out + 1) continue; else if (d > out) k = 'k';
    else if (d > dr + 2.5) k = n < 0.09 || d < dr + 3.2 ? 'k' : d > out - 1.4 && l > -0.2 ? 'f' : n > 0.86 || d < dr + 4.6 ? 'd' : nth % 3 === 0 ? '#6a6470' : 'D';
    else if (d > dr) k = 'k';
    if (k) c.px(dx + x, dy + y, k); else {
      const p = ((x + 66) % 11 + 11) % 11; const plank = Math.floor((x + 66) / 11);
      const shade = d > dr - 3 && l < 0.4; const grain = (Math.sin(x * 3.1) > 0.93 && Math.sin(y / 5 + plank * 2) > 0.1);
      c.px(dx + x, dy + y, p === 0 ? '#5a1c28' : shade ? 'R' : p === 1 ? 'X' : grain ? '#a83a3a' : p === 10 ? '#a83a3a' : plank % 2 ? 'x' : '#bd433e');
    }
  }
  // its iron: two long straps with curled ends, a ring to knock with, a round pane, a knob
  for (const y of [dy - 19, dy + 21]) { const x0 = dx - Math.round(Math.sqrt(dr * dr - (y - dy) ** 2)) - 1; const l = 40; c.poly([x0, y - 3, x0 + l, y - 1, x0 + l, y + 2, x0, y + 4], 'k'); c.poly([x0, y - 2, x0 + l - 1, y, x0 + l - 1, y + 1, x0, y + 3], 'd'); c.line(x0, y - 2, x0 + l - 2, y, 'D'); for (const i of [4, 13, 22, 31]) { c.px(x0 + i, y, 'f'); c.px(x0 + i, y + 1, 'k'); } c.circ(x0 + l + 2, y, 4, 'k'); c.circ(x0 + l + 2, y, 3, 'd'); c.circ(x0 + l + 2, y, 1, 'x'); c.px(x0 + l, y - 2, 'D'); }
  c.circ(dx, dy - 5, 11, 'k'); for (let y = -10; y <= 10; y += 1) for (let x = -10; x <= 10; x += 1) { const d = Math.hypot(x, y); if (d <= 10) c.px(dx + x, dy - 5 + y, d > 8.6 ? (x + y < 2 ? 'Y' : 'O') : d > 7.2 ? 'o' : d > 6.2 ? 'k' : x + y < -3 ? 'c' : x + y < 3 ? 'B' : 'b'); }
  c.vline(dx, dy - 11, 13, 'k'); c.hline(dx - 6, dy - 5, 13, 'k'); c.line(dx - 4, dy - 7, dx - 2, dy - 9, 'C');
  c.circ(dx + 23, dy + 8, 4, 'k'); c.circ(dx + 23, dy + 8, 3, 'o'); c.circ(dx + 22, dy + 7, 2, 'O'); c.px(dx + 21, dy + 6, 'Y'); c.rect(dx + 22, dy + 15, 3, 5, 'k');
  // a doormat of straw
  c.rect(dx - 21, 199, 43, 5, 'k'); for (let x = dx - 20; x < dx + 21; x += 1) { c.px(x, 200, x % 3 ? 'n' : 'z'); c.px(x, 201, x % 3 ? 'm' : 'n'); c.px(x, 202, 'l'); }

  // ---------------- little flags on a cord from the timber to the shelf
  const cord = (u) => [317 + 52 * u, 40 - 7 * u + Math.sin(u * Math.PI) * 8];
  for (let i = 0; i <= 60; i += 1) { const [x, y] = cord(i / 60); c.px(Math.round(x), Math.round(y), 'Z'); }
  [['X', 'x'], ['O', 'o'], ['A', 'a'], ['E', 'e'], ['O', 'o']].forEach(([lit, dim], n) => { const [x, y] = cord((n + 0.6) / 5.2).map(Math.round); c.poly([x - 4, y, x + 4, y, x, y + 10], 'k'); for (let j = 1; j < 8; j += 1) { const w = Math.round(3.6 - j * 0.45); c.hline(x - w, y + j, w * 2 + 1, lit); c.hline(x + Math.max(0, w - 1), y + j, 2, dim); } c.px(x, y + 8, dim); });
  // ---------------- hooks by the ladder: a scarf over one, a lantern on another
  c.rect(173, 159, 40, 7, 'k'); c.rect(174, 160, 38, 5, 'l'); c.hline(174, 160, 38, 'n'); c.hline(174, 164, 38, 'j'); c.hline(184, 162, 9, 'j');
  for (const x of [180, 193, 206]) { c.rect(x - 1, 163, 3, 6, 'k'); c.vline(x, 163, 5, 'O'); c.px(x, 163, 'Y'); c.rect(x, 168, 3, 2, 'k'); c.px(x + 1, 168, 'o'); }
  c.poly([176, 167, 185, 167, 187, 191, 180, 191, 180, 186, 174, 186], 'k'); for (let y = 168; y < 190; y += 1) { const s1 = 176 - Math.round((y - 168) * 0.04); if (y < 186) { c.hline(s1, y, 4, 'A'); c.px(s1, y, 'C'); c.px(s1 + 3, y, 'a'); } c.hline(181, y, 5, y < 171 ? 'A' : 'a'); c.px(181, y, 'A'); c.px(185, y, '#134449'); if (y % 7 < 2) { if (y < 186) c.hline(s1, y, 4, 'w'); c.hline(181, y, 5, 'z'); } } for (const x of [175, 177]) c.vline(x, 185, 3, 'A'); for (const x of [181, 183, 185]) c.vline(x, 189, 4, 'a');
  c.ring(207, 172, 2, 'D'); c.rect(203, 173, 9, 13, 'k'); c.rect(204, 174, 7, 2, 'd'); c.hline(204, 174, 7, 'D'); c.rect(204, 183, 7, 2, 'd'); c.rect(204, 176, 7, 7, 'b'); c.vline(205, 176, 6, 'c'); c.vline(207, 178, 5, 'z'); c.px(207, 177, 'o');

  // ---------------- toadstools where it is damp
  for (const [x, y, w, h, st] of [[463, 203, 8, 6, 8], [452, 204, 5, 4, 4], [9, 204, 4, 4, 5]]) {
    c.rect(x - 2, y - st - 1, 5, st + 2, 'k'); c.rect(x - 1, y - st - 1, 3, st + 1, 'w'); c.vline(x + 1, y - st - 1, st + 1, 'z');
    for (let j = 0; j <= h; j += 1) { const r = Math.round(Math.sqrt(1 - ((h - j) / (h + 0.6)) ** 2) * w); c.hline(x - r - 1, y - st - h + j - 1, r * 2 + 3, 'k'); }
    for (let j = 1; j <= h; j += 1) { const r = Math.round(Math.sqrt(1 - ((h - j) / (h + 0.6)) ** 2) * w) - 1; if (r < 0) continue; c.hline(x - r, y - st - h + j - 1, r * 2 + 1, j > h - 1 ? '#a8482c' : 'o'); if (j < h * 0.6) c.hline(x - r, y - st - h + j - 1, Math.max(1, r), 'O'); }
    c.hline(x - w, y - st, w * 2 + 1, 'k'); c.hline(x - w + 2, y - st, w * 2 - 3, 'z'); for (const [i, j] of [[-0.5, -0.6], [0.35, -0.75], [0.6, -0.25]]) { const [sx, sy] = [Math.round(x + i * w), Math.round(y - st + j * h)]; c.px(sx, sy, 'w'); if (w > 5) c.px(sx + 1, sy, 'w'); }
  }
};
scene('kiplings_wall', { ...SCENE }, layer('all', VIEW, paintNest));

// ---------------------------------------------------------------- the ground: whole, and what shows where it has been dug away
scene('kiplings_ground', { w: 640, h: 70 }, layer('all', { x: 80, y: -FLOOR_Y }, (c) => {
  earth(c, -80, FLOOR_Y + 2, 640, 68, () => true, ['t', 's', 's', 'r', 'q'], 7);
  for (const [x, dx, dy, t, b, seed] of [[54, -10, 30, 4, 4, 12], [236, 9, 26, 4, 4, 13], [384, -8, 28, 4, 4, 14], [484, 8, 30, 4, 4, 15], [-34, 7, 28, 4, 4, 16]]) root(c, x, 203, dx, dy, t, b, seed, 3);
  for (const [x, y, rx, ry] of [[22, 250, 10, 6], [124, 230, 7, 5], [206, 256, 11, 7], [270, 230, 6, 4], [336, 254, 9, 6], [408, 236, 8, 5], [464, 230, 8, 5], [-44, 240, 9, 6], [520, 250, 9, 6]]) stone(c, x, y, rx, ry);
  // things that were lost here long ago: a bone, a coiled shell, a coin, a cup
  for (let i = 0; i < 15; i += 1) { const [x, y] = [74 + i, 244 - Math.round(i * 0.35)]; c.vline(x, y - 1, 5, 'p'); } for (let i = 1; i < 14; i += 1) { const [x, y] = [74 + i, 244 - Math.round(i * 0.35)]; c.vline(x, y, 3, 'z'); c.px(x, y, 'w'); } for (const [x, y] of [[73, 243], [74, 247], [88, 237], [90, 241]]) { c.circ(x, y, 3, 'p'); c.circ(x, y, 2, 'z'); c.circ(x - 1, y - 1, 1, 'w'); }
  c.circ(168, 240, 8, 'p'); c.circ(168, 240, 7, 'Z'); for (let a = 0; a < 46; a += 1) { const q = 6.4 * (1 - a / 50); c.px(Math.round(168 + Math.cos(a / 3.2) * q), Math.round(240 + Math.sin(a / 3.2) * q), 'i'); } for (let a = 3.2; a < 5.4; a += 0.2) c.px(Math.round(168 + Math.cos(a) * 7), Math.round(240 + Math.sin(a) * 7), 'w');
  c.circ(304, 238, 6, 'p'); c.circ(304, 238, 5, 'o'); c.circ(304, 238, 4, 'O'); c.circ(303, 237, 2, 'Y'); c.vline(304, 236, 5, 'o'); c.hline(302, 238, 5, 'o');
  c.circ(443, 254, 4, 'p'); c.circ(443, 254, 3, 'z'); c.circ(443, 254, 1, 'q'); c.poly([430, 246, 443, 249, 440, 259, 431, 257], 'p'); c.poly([431, 247, 442, 250, 439, 258, 432, 256], 'w'); c.line(438, 251, 437, 257, 'z'); c.line(441, 251, 439, 257, 'Z'); c.px(434, 251, 'B'); c.px(436, 252, 'B'); c.px(435, 253, 'B'); c.line(431, 247, 442, 250, 'C');
  moss(c, -80, 560, () => FLOOR_Y, 17, 7);
}));
scene('kiplings_dug', { w: 640, h: 70 }, layer('all', { x: 80, y: -FLOOR_Y }, (c) => {
  earth(c, -80, FLOOR_Y, 640, 70, () => true, ['q', 'q', 'p', 'p'], 13);
}));
