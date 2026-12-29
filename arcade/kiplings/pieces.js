// Kiplings: what the screens around the rooms are put together from. The wooden frames and planks, the small pictures for
// bits, threads and sparks, the sign of a deck, and what one gene looks like, shown on somebody plain.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width, wrap } = parts.text;
  const { HABIT_IDS, SLOTS, LOOKS } = parts.kiplingGenes;
  const { SIGNS } = parts.kiplingLife;
  const { pixels, tiny, bytes, ink, SIZE, REST } = parts.kiplingBody;

  const INK = { text: '#fff3da', hot: '#ffbe55', dim: '#c9b08c', edge: '#120b12', bar: '#45272a', good: '#8fd07a', bad: '#ff8a70', cool: '#9fd4ea', paper: '#4a2a24', faint: '#8a6248' };
  const ICONS = ['cards', 'bit', 'thread', 'spark', 'board', 'shop', 'crate', 'egg', 'ribbon', 'photo', 'letter', 'post', 'star', 'lock', 'paint', 'heart', 'door', 'cup', 'shirt', 'page', 'moon', 'pair', 'tray', 'book'];
  const STOPS = ['meadow', 'home', 'room', 'close', 'genes'];
  // Strips and frames of the screens (.art/kiplingsScreens.px.js), each cell [w, h].
  const CELL = { icons: [13, 13], habits: [13, 13], signs: [9, 9], stops: [15, 15], meals: [24, 22], arrow: [9, 11], knob: [23, 23], dial: [133, 27], pip: [7, 8], ribbons: [15, 22] };
  const PICTURES = ['cursors', 'panel', 'plank', 'well', ...Object.keys(CELL), 'eggbig', 'eggbigspots', 'miniegg', 'minieggspots', 'straw', 'paper', 'hill', 'hillfront', 'meadow', 'closeup', 'table', ...parts.kiplingRooms.ROOM_IDS.map((id) => `mini${id}`), 'miniboards'].map((n) => `kiplings/${n}`);

  /** One cell of a strip with its corner at x, y. */
  function cell(g, name, i, x, y, { alpha = 1, scale = 1 } = {}) {
    const p = pic(`kiplings/${name}`);
    if (!p || i < 0) return;
    const [w, h] = CELL[name];
    if (alpha < 1) g.x.globalAlpha = alpha;
    g.x.drawImage(p, i * w, 0, w, h, Math.round(x), Math.round(y), w * scale, h * scale);
    g.x.globalAlpha = 1;
  }
  const icon = (g, name, x, y, o) => cell(g, 'icons', ICONS.indexOf(name), x, y, o);
  const habit = (g, id, x, y, o) => cell(g, 'habits', HABIT_IDS.indexOf(id), x, y, o);

  /** A picture whose corners stay as they are while its middle is repeated. i: which one of a row of them. */
  function nine(g, name, x, y, w, h, { edge = 16, cell: size = 48, i = 0 } = {}) {
    const p = pic(`kiplings/${name}`);
    if (!p) return;
    const [X, Y, W, H] = [x, y, w, h].map(Math.round);
    const mid = size - edge * 2;
    const tall = p.height;
    const midH = tall - edge * 2;
    const put = (sx, sy, sw, sh, dx, dy, dw, dh) => { if (dw > 0 && dh > 0) g.x.drawImage(p, i * size + sx, sy, Math.min(sw, dw), Math.min(sh, dh), dx, dy, Math.min(sw, dw), Math.min(sh, dh)); };
    for (let a = X + edge; a < X + W - edge; a += mid) {
      const n = Math.min(mid, X + W - edge - a);
      for (let b = Y + edge; b < Y + H - edge; b += midH) put(edge, edge, n, midH, a, b, n, Y + H - edge - b);
      put(edge, 0, n, edge, a, Y, n, edge); put(edge, tall - edge, n, edge, a, Y + H - edge, n, edge);
    }
    for (let b = Y + edge; b < Y + H - edge; b += midH) { const n = Math.min(midH, Y + H - edge - b); put(0, edge, edge, n, X, b, edge, n); put(size - edge, edge, edge, n, X + W - edge, b, edge, n); }
    put(0, 0, edge, edge, X, Y, edge, edge); put(size - edge, 0, edge, edge, X + W - edge, Y, edge, edge);
    put(0, tall - edge, edge, edge, X, Y + H - edge, edge, edge); put(size - edge, tall - edge, edge, edge, X + W - edge, Y + H - edge, edge, edge);
  }
  const panel = (g, x, y, w, h) => nine(g, 'panel', x, y, w, h);
  /** A sunk place for a picture or a row of a list. */
  const well = (g, x, y, w, h, on = false) => nine(g, 'well', x, y, w, h, { edge: 5, cell: 16, i: on ? 1 : 0 });
  const paper = (g, x, y, w, h) => nine(g, 'paper', x, y, w, h, { edge: 8, cell: 32 });

  /** A button as a plank: it lies there, lights up under the hand, or is greyed out. */
  function plank(g, it, hot, { text = it.label, image = null, align = 'c', size = 'm', note = '', glad = false } = {}) {
    const press = hot && !still() ? Math.round(Math.sin(root.performance.now() / 160) * 0.6) : 0;
    const [x, y, w, h] = [it.x, it.y + press, it.w, it.h];
    nine(g, 'plank', x, y, w, h, { edge: 5, cell: 24, i: it.disabled ? 2 : hot ? 1 : 0 });
    const color = it.disabled ? INK.faint : hot || glad ? INK.hot : INK.text;
    const tall = size === 's' ? 5 : 7;
    const ty = y + Math.round((h - tall) / 2);
    const pad = image ? 16 : 0;
    const shown = fit(text, w - 10 - pad - (note ? width(note, size) + 6 : 0), size);
    const from = align === 'c' ? x + Math.round((w - width(shown, size) - pad) / 2) : x + 6;
    if (image) (typeof image === 'function' ? image : (gx, ix, iy) => icon(gx, image, ix, iy, { alpha: it.disabled ? 0.45 : 1 }))(g, from - 1, y + Math.round((h - 13) / 2));
    draw(g, from + pad, ty, shown, { color, edge: INK.edge, size });
    if (note) draw(g, x + w - 6, ty, note, { color: it.disabled ? INK.faint : INK.hot, edge: INK.edge, align: 'r', size });
  }
  /** Cuts a line that is too long for its place. */
  function fit(text, max, size = 'm') {
    let s = String(text);
    if (width(s, size) <= max) return s;
    while (s.length > 1 && width(`${s}...`, size) > max) s = s.slice(0, -1);
    return `${s.trimEnd()}...`;
  }
  const lines = (g, x, y, text, max, { most = 9, step = 10, ...o } = {}) => { const all = wrap(text, max, o.size); all.slice(0, most).forEach((l, i) => draw(g, x, y + i * step, i === most - 1 && all.length > most ? fit(`${l}...`, max, o.size) : l, { color: INK.text, ...o })); return Math.min(most, all.length) * step; };

  // ---------------------------------------------------------------- the sign of a deck, in its colour
  const tinted = new Map();
  function sign(g, mark, x, y) {
    if (!mark) return;
    const p = pic('kiplings/signs');
    if (!p) return;
    const key = `${mark.sign}|${mark.hue}`;
    let c = tinted.get(key);
    if (!c) {
      c = canvas(9, 9);
      const q = c.getContext('2d');
      q.drawImage(p, -SIGNS.indexOf(mark.sign) * 9, 0);
      q.globalCompositeOperation = 'source-atop';
      q.globalAlpha = 0.55;
      q.fillStyle = `hsl(${mark.hue} 85% 60%)`;
      q.fillRect(0, 0, 9, 9);
      tinted.set(key, c);
    }
    g.img(c, Math.round(x), Math.round(y));
  }

  // ---------------------------------------------------------------- one gene, on somebody plain
  const PLAIN = { body: 0, ears: 2, eyes: 1, mouth: 0, tail: 0, coat: 0, colour: 0, second: 0, size: 1, back: 0, top: 0, skin: 0 };
  // Where to look: [large or small, x, y, w, h] in that picture. The face is only clear when it is large.
  const LOOK_AT = { eyes: [1, 25, 38, 22, 15], mouth: [1, 25, 42, 22, 15], default: [0, 7, 9, 22, 21] };
  const TEAL = LOOKS.second.indexOf('mint');
  const samples = new Map();
  function sample(gene) {
    const key = `${gene.k}${gene.v}`;
    let c = samples.get(key);
    if (c) return c;
    const [large, x, y, w, h] = LOOK_AT[gene.k] || LOOK_AT.default;
    const looks = SLOTS.map((slot) => { const v = slot === gene.k ? gene.v : slot === 'ears' && gene.k === 'body' ? 10 : slot === 'coat' && gene.k === 'second' ? LOOKS.coat.indexOf('belly') : PLAIN[slot]; return [v, v]; });
    if (gene.k === 'second' && looks[SLOTS.indexOf('coat')][0] < 0) looks[SLOTS.indexOf('coat')] = [1, 1];
    if (gene.k === 'eyes' && LOOKS.eyes[gene.v] === 'iris') looks[SLOTS.indexOf('second')] = [TEAL, TEAL]; // its eyes have its second colour, so that has to be one that is seen
    const genes = { looks, habits: ['digger', 'singer', 'shy'] };
    const pose = { ...REST, side: gene.k === 'tail' || gene.k === 'back' ? 1 : 1, t: 0 };
    const n = large ? SIZE : SIZE / 2;
    const whole = canvas(n, n);
    const q = whole.getContext('2d');
    const image = q.createImageData(n, n);
    const s = Object.fromEntries(SLOTS.map((slot, i) => [slot, looks[i][0]]));
    if (large) pixels(genes, pose, { into: image.data }); else bytes(tiny(genes, pose), ink(s.colour, s.second, s.skin, null), image.data);
    q.putImageData(image, 0, 0);
    c = canvas(w, h);
    c.getContext('2d').drawImage(whole, -x, -y);
    samples.set(key, c);
    return c;
  }
  /** A gene as a small picture, in the middle of a place of w x h. */
  function gene(g, it, x, y, w = 22, h = 21) {
    if (it.k === 'habit') { habit(g, it.v, x + (w - 13) / 2, y + (h - 13) / 2); return; }
    const c = sample(it);
    const [cw, ch] = [Math.min(w, c.width), Math.min(h, c.height)];
    g.x.drawImage(c, Math.floor((c.width - cw) / 2), Math.floor((c.height - ch) / 2), cw, ch, Math.round(x + (w - cw) / 2), Math.round(y + (h - ch) / 2), cw, ch);
  }

  const api = { INK, ICONS, STOPS, CELL, PICTURES, cell, icon, habit, nine, panel, well, paper, plank, fit, lines, sign, gene, sample };
  parts.kiplingPieces = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
