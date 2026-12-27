// Shared by the arcade's pixel art. Title scenes are 640 x 360 so any window shape is filled; every screen shows at least
// the 480 x 270 in the middle of the bottom edge. Layers are drawn in the coordinates of that inner screen (VIEW).
const SCENE = { w: 640, h: 360 };
const VIEW = { x: 80, y: 90 };
const TAU = Math.PI * 2;
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

/** A rounded rectangle, one row at a time so its corners match Kip's. */
function rr(c, x, y, w, h, r, col) {
  for (let j = 0; j < h; j += 1) {
    const e = Math.min(j, h - 1 - j);
    const i = e >= r ? 0 : r - Math.round(Math.sqrt(r * r - (r - e - 0.5) ** 2));
    c.rect(x + i, y + j, w - 2 * i, 1, col);
  }
}

/** A bank of cumulus: puffs [x, y, r], a lit rim on top, the body under it and a flat fill below. */
function bank(c, puffs, floor, rim, body, { lift = 2, side = -1 } = {}) {
  for (const [x, y, r] of puffs) c.circ(x, y, r, rim);
  for (const [x, y, r] of puffs) { c.circ(x - side * lift, y + lift, r, body); c.rect(x - r + (side < 0 ? lift : 0), y + 2, r * 2 - lift + 1, Math.max(0, floor - y - 2), body); }
}

/** Puffs along a line from x0 to x1: `size` is [small, large], `wave` how far they rise and fall. */
function puffs(rng, x0, x1, y, size, wave, step = 0.95) {
  const out = [];
  for (let x = x0; x < x1;) {
    const r = Math.round(size[0] + rng() * (size[1] - size[0]));
    out.push([Math.round(x), Math.round(y - Math.sin((x - x0) / 38) * wave - rng() * wave * 0.5), r]);
    x += r * step;
  }
  return out;
}

/** Light on water: broken lines that get longer and further apart towards the viewer. */
function shimmer(c, x, y, w, h, cols, seed = 1, dense = 0.5) {
  const rng = c.rng(seed);
  for (let j = 0; j < h; j += 1) {
    const near = j / h;
    const n = Math.round((w / (7 + near * 26)) * dense);
    for (let i = 0; i < n; i += 1) c.hline(Math.round(x + rng() * w), y + j, Math.round(2 + near * 14 * rng() + rng() * 3), cols[Math.floor(rng() * cols.length)]);
  }
}

/** A soft light in rings that thin out, on what is there already (or on nothing). */
function halo(c, x, y, r, cols, dense = 0.9, only = null) {
  for (let j = -r; j <= r; j += 1) for (let i = -r; i <= r; i += 1) {
    const q = Math.hypot(i, j) / r; if (q >= 1) continue;
    const v = (1 - q) * cols.length; const k = Math.floor(v); const f = v - k;
    const col = (BAYER[(y + j) & 3][(x + i) & 3] + 0.5) / 16 < f ? cols[k] : cols[k - 1];
    if (col && (BAYER[(y + j + 2) & 3][(x + i + 1) & 3] + 0.5) / 16 < dense && (!only || only(x + i, y + j))) c.px(x + i, y + j, col);
  }
}
