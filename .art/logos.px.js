// The game logos: block letters built from a stroke, with thin mitred cuts, then painted by each game in its own way.
const GLYPHS = {
  D: (g, W, H, T, q) => { g.oct(0, 0, W, H, [0, q, q, 0]); g.hole(T, T, W - 2 * T, H - 2 * T, [0, q >> 1, q >> 1, 0]); g.cut(0, 0, T, T); g.cut(0, H, T, H - T); },
  O: (g, W, H, T, q) => { g.oct(0, 0, W, H, [q, q, q, q]); g.hole(T, T, W - 2 * T, H - 2 * T, [q >> 1, q >> 1, q >> 1, q >> 1]); g.cut(W, 0, W - T, T); g.cut(0, H, T, H - T); },
  C: (g, W, H, T, q) => { g.oct(0, 0, W, H, [q, q, q, q]); g.hole(T, T, W - 2 * T, H - 2 * T, [q >> 1, 0, 0, q >> 1]); g.hole(W - T - 1, Math.round(H * 0.34), T + 2, Math.round(H * 0.32)); g.cut(0, 0, T, T); g.cut(0, H, T, H - T); },
  G: (g, W, H, T, q) => { g.oct(0, 0, W, H, [q, q, 0, q]); g.hole(T, T, W - 2 * T, H - 2 * T, [q >> 1, 0, 0, q >> 1]); g.hole(W - T - 1, Math.round(H * 0.3), T + 2, Math.round(H * 0.16)); g.bar(Math.round(W * 0.5), Math.round(H * 0.46), Math.ceil(W * 0.5), Math.round(T * 0.8)); g.cut(0, 0, T, T); g.cut(0, H, T, H - T); },
  P: (g, W, H, T, q) => { const h = Math.round(H * 0.62); g.oct(0, 0, W, h, [0, q, q, 0]); g.bar(0, 0, T, H); g.hole(T, Math.round(T * 0.9), W - 2 * T, h - Math.round(T * 1.8), [0, q >> 1, q >> 1, 0]); g.cut(0, h, T, h - Math.round(T * 0.9)); },
  R: (g, W, H, T, q) => { const h = Math.round(H * 0.58); g.oct(0, 0, W, h, [0, q, q, 0]); g.bar(0, 0, T, H); g.poly([Math.round(W * 0.34), h - 2, Math.round(W * 0.34) + T + 1, h - 2, W, H, W - T - 1, H]); g.hole(T, Math.round(T * 0.9), W - 2 * T, h - Math.round(T * 1.8), [0, q >> 1, q >> 1, 0]); g.cut(T, h, W - 2, h); g.cut(0, 0, T, Math.round(T * 0.9)); },
  B: (g, W, H, T, q) => { const h = Math.round(H * 0.52); g.oct(0, 0, W - 1, h, [0, q, q, 0]); g.oct(0, h - 1, W, H - h + 1, [0, q, q, 0]); g.hole(T, T, W - 2 * T - 1, h - 2 * T + 1); g.hole(T, h + T - 1, W - 2 * T, H - h - 2 * T + 1); },
  S: (g, W, H, T, q) => { const m = Math.round((H - T) / 2); g.oct(0, 0, W, m + T, [q, 0, 0, q]); g.oct(0, m, W, H - m, [0, q, q, 0]); g.hole(T, T, W, m - T, [q >> 1, 0, 0, 0]); g.hole(-1, m + T, W - T + 1, m - T, [0, 0, q >> 1, 0]); g.cut(0, 0, T, T); g.cut(W, H, W - T, H - T); g.cut(W - T, m + T, W, m); },
  H: (g, W, H, T) => { const m = Math.round((H - T) / 2); g.bar(0, 0, T, H); g.bar(W - T, 0, T, H); g.bar(0, m, W, T); g.cut(T, m, T, m + T); g.cut(W - T - 1, m, W - T - 1, m + T); },
  U: (g, W, H, T, q) => { g.oct(0, 0, W, H, [0, 0, q, q]); g.hole(T, -1, W - 2 * T, H - T + 1, [0, 0, q >> 1, q >> 1]); g.cut(0, H, T, H - T); g.cut(W, H, W - T, H - T); },
  F: (g, W, H, T) => { g.bar(0, 0, T, H); g.bar(0, 0, W, T); g.bar(0, Math.round(H * 0.42), Math.round(W * 0.82), T); g.cut(0, 0, T, T); },
  L: (g, W, H, T) => { g.bar(0, 0, T, H); g.bar(0, H - T, W, T); g.cut(0, H, T, H - T); },
  E: (g, W, H, T) => { g.bar(0, 0, T, H); g.bar(0, 0, W, T); g.bar(0, H - T, W, T); g.bar(0, Math.round((H - T) / 2), Math.round(W * 0.82), T); g.cut(0, 0, T, T); g.cut(0, H, T, H - T); },
  I: (g, W, H, T) => { g.bar(0, 0, T, H); },
  N: (g, W, H, T) => { g.bar(0, 0, T, H); g.bar(W - T, 0, T, H); g.poly([0, 0, T + 1, 0, W, H, W - T - 1, H]); g.cut(T, Math.round(T * 0.4), T, H); g.cut(W - T - 1, 0, W - T - 1, H - Math.round(T * 0.4)); },
  A: (g, W, H, T, q) => { const p = Math.round(q * 1.4); g.oct(0, 0, W, H, [p, p, 0, 0]); g.hole(T, T, W - 2 * T, H, [q >> 1, q >> 1, 0, 0]); g.bar(T, Math.round(H * 0.56), W - 2 * T, Math.round(T * 0.85)); g.cut(T, Math.round(H * 0.56), T, Math.round(H * 0.56) + T - 2); g.cut(W, p, W - T, T + 1); },
  T: (g, W, H, T) => { g.bar(0, 0, W, T); g.bar(Math.round((W - T) / 2), 0, T, H); g.cut(Math.round((W - T) / 2), T, Math.round((W + T) / 2), T); },
  K: (g, W, H, T) => { g.bar(0, 0, T, H); g.poly([T - 1, H * 0.62, W - T - 1, 0, W, 0, T + 1, H * 0.78]); g.poly([T + 1, H * 0.4, T + 4, H * 0.32, W, H, W - T - 1, H]); },
  "'": (g, W, H, T) => { g.bar(0, 0, T, Math.round(H * 0.34)); },
  '-': (g, W, H, T) => { g.bar(0, Math.round(H * 0.42), Math.round(W * 0.7), Math.round(T * 0.9)); },
};
const NARROW = { I: (W, T) => T, "'": (W, T) => T, '-': (W) => Math.round(W * 0.7), ' ': (W) => Math.round(W * 0.55) };
const glyphWidth = (ch, W, T) => (NARROW[ch] ? NARROW[ch](W, T) : W);
const wordWidth = (word, W, T, gap) => [...word].reduce((n, ch) => n + glyphWidth(ch, W, T) + gap, -gap);

/** Paints one letter in key `c1`. Holes and cuts are erased. */
function letter(c, ch, x, y, W, H, T, c1, cuts = true) {
  const q = T < 5 ? 2.4 : Math.round(T * 0.5);
  const oct = (px, py, w, h, [a, b, d, e] = [0, 0, 0, 0], col = c1) => c.poly([x + px + a, y + py, x + px + w - b, y + py, x + px + w, y + py + b, x + px + w, y + py + h - d, x + px + w - d, y + py + h, x + px + e, y + py + h, x + px, y + py + h - e, x + px, y + py + a], col);
  GLYPHS[ch]?.({
    oct, bar: (px, py, w, h) => c.rect(x + px, y + py, w, h, c1), poly: (p) => c.poly(p.map((v, i) => v + (i % 2 ? y : x)), c1),
    hole: (px, py, w, h, k) => { if (w > 0 && h > 0) oct(px, py, w, h, k, '_'); },
    cut: (x0, y0, x1, y1) => { if (cuts) c.line(x + Math.min(x0, W - 1), y + Math.min(y0, H - 1), x + Math.min(x1, W - 1), y + Math.min(y1, H - 1), '_'); },
  }, W, H, T, q);
}

/** A word as a list of face pixels, slanted if asked, for a painter to colour. */
function wordPixels(c, word, { W = 26, H = 40, T = 9, gap = 3, slant = 0, cuts = true, tall = {} } = {}) {
  const w = wordWidth(word, W, T, gap);
  c.rect(0, 0, c.w, c.h, '_');
  let x = 0;
  const lift = Math.max(0, ...Object.values(tall));
  for (const ch of word) { const extra = tall[ch] || 0; letter(c, ch, x, lift - extra, W, H + extra, T, 'k', cuts); x += glyphWidth(ch, W, T) + gap; }
  const on = new Set();
  for (let y = 0; y < H + lift; y += 1) for (let i = 0; i < w; i += 1) if (c.is(i, y, 'k')) on.add((i + Math.round((H + lift - y) * slant)) * 1000 + y);
  c.rect(0, 0, c.w, c.h, '_');
  const has = (px, py) => px >= 0 && py >= 0 && on.has(px * 1000 + py);
  return { on: [...on].map((v) => [Math.floor(v / 1000), v % 1000]), has, w: w + Math.round((H + lift) * slant), h: H + lift };
}

/** The standard paint: a deep block behind, dithered bands down the face, a lit upper edge and a dark lower one. */
function paintWord(c, px, x, y, { bands, lit, low, block, deep = 5, dir = 1, edge = 'k', soft = 0.5 }) {
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  for (let d = deep + 1; d >= 1; d -= 1) for (const [i, j] of px.on) { for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1]]) c.px(x + i + Math.round(d * 0.6) * dir + ox, y + j + d + oy, edge); }
  for (let d = deep; d >= 1; d -= 1) for (const [i, j] of px.on) c.px(x + i + Math.round(d * 0.6) * dir, y + j + d, d > deep - 2 ? block[0] : block[block.length - 1]);
  for (const [i, j] of px.on) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!px.has(i + ox, j + oy)) c.px(x + i + ox, y + j + oy, edge);
  for (const [i, j] of px.on) {
    const v = (j / px.h) * bands.length - 0.5 + (bayer[j & 3][i & 3] / 16 - 0.5) * soft;
    let col = bands[Math.max(0, Math.min(bands.length - 1, Math.round(v)))];
    if (lit && !px.has(i, j - 1)) col = lit; else if (low && !px.has(i, j + 1)) col = low; else if (lit && !px.has(i - 1, j) && j < px.h * 0.6) col = lit;
    c.px(x + i, y + j, col);
  }
}

/** The small line over a logo, between two bars. */
function kicker(c, word, cx, y, { face, lit, edge = 'k', bar = face, reach = 0, W = 9, H = 12, T = 3 }) {
  const px = wordPixelsAt(c, word, { W, H, T, gap: 2, cuts: false });
  const x = Math.round(cx - px.w / 2);
  for (const [i, j] of px.on) c.rect(x + i - 1, y + j - 1, 3, 4, edge);
  for (const [i, j] of px.on) c.px(x + i, y + j, j < 2 ? lit : face);
  for (const s of [-1, 1]) { const from = s < 0 ? cx - reach : x + px.w + 6; const len = s < 0 ? x - 6 - from : cx + reach - from; if (len > 4) { c.rect(from - 1, y + 4, len + 2, 5, edge); c.rect(from, y + 5, len, 2, bar); c.hline(from, y + 5, len, lit); } }
}
// Letters need a clean patch to be measured on: a corner far outside the picture's own area.
function wordPixelsAt(c, word, opts) {
  const { W, H, T, gap } = opts; const on = []; let x = 0; const grid = [];
  const fake = { w: 400, h: 80, rect(px, py, w, h, col) { for (let j = py; j < py + h; j += 1) for (let i = px; i < px + w; i += 1) { (grid[j] ||= [])[i] = col !== '_'; } }, line() {}, poly(p, col) { for (let j = 0; j < 80; j += 1) for (let i = 0; i < 400; i += 1) { let inside = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) { const [xa, ya, xb, yb] = [p[a], p[a + 1], p[b], p[b + 1]]; if ((ya > j + 0.5) !== (yb > j + 0.5) && i + 0.5 < ((xb - xa) * (j + 0.5 - ya)) / (yb - ya) + xa) inside = !inside; } if (inside) (grid[j] ||= [])[i] = col !== '_'; } } };
  for (const ch of word) { letter(fake, ch, x, 0, W, H, T, 'k', false); x += glyphWidth(ch, W, T) + gap; }
  for (let j = 0; j < H; j += 1) for (let i = 0; i < x; i += 1) if (grid[j]?.[i]) on.push([i, j]);
  return { on, w: x - gap, h: H, has: (i, j) => Boolean(grid[j]?.[i]) };
}
