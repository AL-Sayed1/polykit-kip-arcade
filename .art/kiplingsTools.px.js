// Kiplings: the brushes that the things, the clothes, the screens and the places of this game are painted with.
// They are kept in one object, KT, because all files of this folder share one scope.
//
// Light comes from the upper left. A material is a list of tones, dark to bright; a brush says for every pixel how much light
// falls on it there, and picks the tone. Nothing is dithered.
pal(NEST);
const KT = (() => {
  /** A tone of `cols` (dark to bright) for a light of 0 to 1. The brightest tone is kept for the small spot that shines. */
  const CUTS = { 1: [], 2: [0.5], 3: [0.34, 0.78], 4: [0.24, 0.56, 0.88], 5: [0.17, 0.4, 0.68, 0.91], 6: [0.14, 0.32, 0.52, 0.74, 0.92] };
  const tone = (cols, v) => { let i = 0; for (const cut of CUTS[cols.length]) if (v > cut) i += 1; return cols[i]; };
  /** Something round: a ball or an egg. */
  const ball = (cx, cy, rx, ry, cols) => (x, y) => { const [a, b] = [(x - cx) / rx, (y - cy) / ry]; const up = Math.sqrt(Math.max(0, 1 - a * a - b * b)); return tone(cols, (-0.5 * a - 0.68 * b + 0.54 * up + 0.45) / 1.45); };
  /** Something round that stands upright: a jar, a drum. */
  const tube = (x0, x1, cols) => (x) => { const a = ((x + 0.5 - x0) / (x1 + 1 - x0)) * 2 - 1; return tone(cols, (-0.62 * a + 0.78 * Math.sqrt(Math.max(0, 1 - a * a)) + 0.5) / 1.5); };
  /** Something round that lies on its side: a pipe, a rail. */
  const pipe = (y0, y1, cols) => (x, y) => tube(y0, y1, cols)(y);

  const inOval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  /** A box with corners cut round by r. */
  const inBox = (x, y, w, h, r = 0) => (i, j) => { if (i < x || j < y || i >= x + w || j >= y + h) return false; const dx = Math.max(x + r - i - 0.5, i + 0.5 - (x + w - r), 0); const dy = Math.max(y + r - j - 0.5, j + 0.5 - (y + h - r), 0); return dx * dx + dy * dy <= r * r + 0.01 || r === 0; };
  /** Any flat shape, by its corners. */
  const inShape = (pts) => (x, y) => { let inside = false; for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) { const [ax, ay, bx, by] = [pts[i], pts[i + 1], pts[j], pts[j + 1]]; if ((ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside; } return inside; };
  /** Paints a shape. paint: a colour, or a function of the place. line: colour of a line round it. */
  function form(c, [x0, y0, x1, y1], inside, paint, line = null) {
    for (let y = Math.floor(y0) - 1; y <= Math.ceil(y1) + 1; y += 1) for (let x = Math.floor(x0) - 1; x <= Math.ceil(x1) + 1; x += 1) {
      if (inside(x, y)) { const k = typeof paint === 'function' ? paint(x, y) : paint; if (k) c.px(x, y, k); } else if (line && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) c.px(x, y, line);
    }
  }
  /** An oval in one go. */
  const oval = (c, cx, cy, rx, ry, paint, line) => form(c, [cx - rx, cy - ry, cx + rx, cy + ry], inOval(cx, cy, rx, ry), Array.isArray(paint) ? ball(cx, cy, rx, ry, paint) : paint, line);
  /** The same picture turned by `a` round a point: at(x, y) gives a colour or null. Asked pixel by pixel, so nothing frays. */
  const turned = (cx, cy, a, at) => (x, y) => { const [dx, dy] = [x - cx, y - cy]; return at(cx + dx * Math.cos(a) + dy * Math.sin(a), cy - dx * Math.sin(a) + dy * Math.cos(a)); };
  /** Fills a w x h field from a function that gives a colour or null. */
  const field = (c, w, h, at) => { for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const k = at(x, y); if (k) c.px(x, y, k); } };
  /** Something that bends: thick along a path, tapering. at: 0..1 -> [x, y], thick: 0..1 -> its width. */
  function limb(c, at, thick, [low, mid, lit], n = 60) {
    const pts = Array.from({ length: n + 1 }, (_, i) => [...at(i / n), thick(i / n) / 2]);
    for (const [x, y, r] of pts) for (let j = Math.floor(y - r); j <= y + r; j += 1) for (let i = Math.floor(x - r); i <= x + r; i += 1) if (Math.hypot(i + 0.5 - x, j + 0.5 - y) <= Math.max(0.71, r)) c.px(i, j, mid);
    for (const [x, y, r] of pts) if (r >= 1) { c.px(Math.floor(x + r * 0.5), Math.floor(y + r * 0.5), low); }
    for (const [x, y, r] of pts) if (r >= 0.8) { c.px(Math.floor(x - r * 0.55), Math.floor(y - r * 0.55), lit); }
  }
  /** Rows of keys. map: other colours for some of them. */
  const rows = (c, x, y, list, map = {}) => list.forEach((row, j) => [...row].forEach((k, i) => { if (k !== '.' && k !== ' ') c.px(x + i, y + j, map[k] || k); }));
  /**
   * A strip of n cells of w x h, each painted on its own in a field two smaller, which a dark line then goes round.
   * after: paints on the finished cell without a line (steam, water, light); there the field begins at 1, 1.
   */
  function cells(name, n, w, h, paint, after, down = 0) {
    for (let i = 0; i < n; i += 1) sprite(`_kt_${name}${i}`, { w: w - 2, h: h - 2, outline: 'k' }, (c) => paint(c, i));
    sprite(`kiplings_${name}`, { w: n * w, h }, ...Array.from({ length: n }, (_, i) => stamp(`_kt_${name}${i}`, i * w, down)), ...(after ? Array.from({ length: n }, (_, i) => (c) => after({ px: (x, y, k) => { if (x >= -1 && x < w - 1 && y >= -1 && y < h - 1) c.px(i * w + 1 + x, 1 + y + down, k); } }, i)) : []));
  }
  /** The same without a line and nothing after it: what the game lays over a strip of `cells`, place for place. */
  function bare(name, n, w, h, paint) {
    for (let i = 0; i < n; i += 1) sprite(`_kt_${name}${i}`, { w: w - 2, h: h - 2 }, (c) => paint(c, i));
    sprite(`kiplings_${name}`, { w: n * w, h }, ...Array.from({ length: n }, (_, i) => stamp(`_kt_${name}${i}`, i * w + 1, 1)));
  }
  /**
   * An egg in a field of w x h, its foot on the last row. state: 0 whole, 1 a first crack, 2 a wide crack with light behind it,
   * 3 open, the upper half leaning on the lower. spots: only the speckles, in greys. The large egg of the hatching and the
   * small one in the lists are the same egg.
   */
  const SPOTS = [[-0.36, -0.56, 0.2], [0.22, -0.7, 0.14], [0.52, -0.3, 0.22], [-0.04, -0.26, 0.16], [-0.68, -0.04, 0.17], [0.2, 0.3, 0.24], [-0.4, 0.46, 0.21], [0.74, 0.36, 0.17], [0.02, 0.78, 0.18], [0.5, 0.72, 0.13]];
  const ZIG = [[-1.3, 0.1], [-0.7, -0.75], [-0.38, 0.8], [-0.02, -1], [0.3, 0.55], [0.6, -0.8], [0.86, 0.3], [1.3, -0.3]];
  function egg(c, w, h, state, { spots = false, rx = w / 2 - 0.6, ry = h / 2 - 0.6, shell = ['#a88c72', '#cdb594', '#e9d6b2', 'w', 'W'], cy = h - ry - 0.6 } = {}) {
    const cx = (w - 1) / 2; const cut = 0.02; const px = 1 / ry;
    const half = (v) => (Math.abs(v) >= 1 ? 0 : (Math.sqrt(1 - v * v) * (1 + 0.17 * v)) / 1.015);
    const zig = (u) => { const i = Math.max(1, ZIG.findIndex(([a]) => a > u)); const [[a, p], [b, q]] = [ZIG[i - 1], ZIG[i]]; return cut + (p + ((q - p) * (u - a)) / (b - a)) * Math.max(2 * px, 0.13); };
    const spotAt = (u, v) => SPOTS.some(([a, b, r]) => ((u - a) / (r * Math.max(0.55, Math.sqrt(1 - a * a)))) ** 2 + ((v - b) / (r * 0.98)) ** 2 < 1);
    const skin = (u, v) => { const a = u / 1.02; const light = (-0.5 * a - 0.62 * v + 0.6 * Math.sqrt(Math.max(0, 1 - a * a - v * v)) + 0.45) / 1.45; return spots ? (spotAt(u, v) ? tone(['#8f8a96', '#bdb8c2', '#e2dfe6', '#ffffff'], light) : null) : tone(shell, light); };
    const on = (u, v) => Math.abs(u) <= half(v);
    // the hollow of a half: an oval round the cut, seen a little from above
    const hollow = (u, v, way) => { const e = half(cut); const d = (v - cut) * way; return Math.abs(u) < e && d > -0.12 && d < 0.17 * Math.sqrt(Math.max(0, 1 - (u / e) ** 2)); };
    const lid = (u, v) => { if (on(u, v) && v < zig(u)) return skin(u, v); if (hollow(u, v, 1) && !spots) return v > cut + 0.1 ? '#8c6f5c' : '#6b4f48'; return spots && hollow(u, v, 1) ? null : null; };
    const put = (at) => { for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const k = at((x - cx) / rx, (y - cy) / ry, x, y); if (k) c.px(x, y, k); } };
    if (state < 3) { put((u, v) => (on(u, v) ? skin(u, v) : null)); if (state === 1 && !spots) { let [x, y] = [cx - rx * 0.12, cy - ry * 0.94]; for (const [a, b] of [[0.2, 0.2], [-0.24, 0.16], [0.3, 0.2], [-0.12, 0.14]]) { c.line(Math.round(x), Math.round(y), Math.round(x + a * rx), Math.round(y + b * ry), '#6b4a3e'); if (rx > 20) for (const [i, k] of [[1, '#6b4a3e'], [2, 'W']]) c.line(Math.round(x) + i, Math.round(y), Math.round(x + a * rx) + i, Math.round(y + b * ry), k); x += a * rx; y += b * ry; } } if (state === 2) { const t = Math.max(1.05 * px, 0.06); put((u, v) => { if (!on(u, v)) return null; const d = Math.abs(v - zig(u)); if (spots) return null; const g = t * (1.5 - u * u * 1.3); return d < g ? (Math.abs(u) < 0.55 ? 'W' : 'Y') : d < g + 1.05 * px ? (v < zig(u) ? '#6b4a3e' : 'O') : null; }); if (spots) put((u, v) => (on(u, v) && Math.abs(v - zig(u)) < t + 1.1 * px ? '_' : null)); } return; }
    // open: the upper half has fallen back to the right and rests on the rim
    const a = 0.62; const [ox, oy] = [0.6, 0.12]; const k = ry / rx;
    put((u, v) => { const [p, q] = [u - ox, (v - oy) * k]; const [U, V] = [p * Math.cos(a) + q * Math.sin(a), -p * Math.sin(a) + q * Math.cos(a)]; return lid(U * 1.06 + 0.72, (V / k) * 1.06 + 0.06); });
    if (spots) put((u, v) => (on(u, v) && v >= zig(u) ? '_' : hollow(u, v, -1) ? '_' : null)); else put((u, v) => (hollow(u, v, -1) ? (v < cut - 0.09 ? '#8c6f5c' : '#57403f') : null));
    put((u, v) => (on(u, v) && v >= zig(u) ? (v < zig(u) + 1.1 * px && !spots ? 'W' : skin(u, v)) : null));
  }
  /** Steam or dust: a few round puffs that share one light. No line goes round it. */
  const puffs = (c, list, [low, mid, lit]) => { const at = (x, y) => list.some(([a, b, r]) => Math.hypot(x - a, y - b) <= r); for (const [a, b, r] of list) for (let y = Math.floor(b - r); y <= b + r; y += 1) for (let x = Math.floor(a - r); x <= a + r; x += 1) if (at(x, y)) c.px(x, y, !at(x + 1, y + 1) ? low : !at(x - 1, y - 1) || !at(x, y - 1) ? lit : mid); };

  /** Materials, dark to bright. */
  const M = {
    red: ['#5a1a2a', '#8f2f36', 'x', '#e2685a', 'X'], teal: ['#103a40', '#17595e', '#25817f', '#45b0a4', '#9be4d4'], iron: ['#161b28', '#232c3d', '#334058', '#4a5c78', '#7c93b0'],
    brass: ['#7a3d20', '#b8682c', '#e89a3c', 'O', 'Y'], gold: ['#8a4a22', 'o', 'O', 'Y'], steel: ['#3a3642', '#5f5a69', 'D', 'f', 'W'], wood: ['i', 'j', 'l', 'm', 'n'], pale: ['j', 'l', 'm', 'n', '#f7d9a8'],
    linen: ['#7a6150', 'Z', '#c0a888', 'z', 'w'], clay: ['#6e2f22', '#9c4229', '#c4562c', 'o', '#f4a266'], pumpkin: ['#8c3a22', '#bf5528', 'o', '#f39a3e', 'O'], yellow: ['#a8562a', 'o', '#f6a53f', 'O', 'Y'],
    blue: ['#1c2650', 'b', '#3a5591', 'B', 'c'], plum: ['#47204a', '#6e3566', 'e', '#c274a8', 'E'], leaf: ['#173a30', 'v', 'V', 'g', 'G'], fur: ['#4d2b20', '#744630', '#98623c', 'm', 'n'], rubber: ['#17121c', '#2a2430', '#443b4c', '#6f6478'],
    cream: ['#8f7866', '#b9a285', 'z', '#f0dfba', 'w'], cap: ['#6b1f30', '#a33038', 'x', '#e8705e', '#ffb09a'],
  };
  return { egg, bare, tone, ball, tube, pipe, inOval, inBox, inShape, form, oval, turned, field, limb, rows, cells, puffs, M };
})();
