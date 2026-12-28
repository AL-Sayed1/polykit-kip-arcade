// Kip Break Arcade: the pixel lettering. Two sizes: 'm' (5 x 7, menus and scores) and 's' (3 x 5, small print, from
// Kip's own screen font). Lines are drawn once per colour and kept.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { G, canvas, textWidth: smallWidth } = parts.kipPixel;

  // Seven rows a letter, each row a base-32 digit whose bits are the pixels.
  const ROWS = {
    A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhe', H: 'hhhvhhh', J: '72222ic', K: 'hikokih',
    L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih', S: 'fgge11u', T: 'v444444', U: 'hhhhhhe',
    V: 'hhhhha4', W: 'hhhllrh', X: 'hha4ahh', Y: 'hha4444', Z: 'v12 48gv', 0: 'ehjlphe', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he',
    6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c', '?': 'eh12404', '+': '044v440', '/': '1124 8gg', '%': 'op2 48j3', '&': 'cik8lid', x: '00ha4ah',
  };
  const NARROW = {
    I: [3, '7222227'], 1: [3, '2622227'], "'": [1, '1100000'], '-': [4, '000f000'], ':': [1, '0100010'], '.': [1, '0000001'], ',': [2, '0000012'], '!': [1, '1111101'],
    '(': [2, '1222221'], ')': [2, '2111112'], ' ': [3, '0000000'], '>': [4, '8cefec8'], '<': [4, '137f731'], '^': [5, '04ev000'], '|': [1, '1111111'],
  };
  const FONT = {};
  for (const [ch, r] of Object.entries(ROWS)) FONT[ch] = { w: 5, r: [...r.replace(/ /g, '')].map((d) => parseInt(d, 32)) };
  for (const [ch, [w, r]] of Object.entries(NARROW)) FONT[ch] = { w, r: [...r].map((d) => parseInt(d, 32)) };
  // Letters the font does not have are written with the nearest one it has.
  const NEAREST = { '\u2019': "'", '\u2018': "'", '\u201c': "'", '\u201d': "'", '"': "'", '\u2013': '-', '\u2014': '-', '\u00df': 'ss', '\u00e6': 'ae', '\u00c6': 'AE', '\u0153': 'oe', '\u0152': 'OE', '\u00f8': 'o', '\u00d8': 'O', '\u0142': 'l', '\u0141': 'L', '\u0131': 'i' };
  const plain = (text) => { const s = String(text); return /^[\x20-\x7e]*$/.test(s) && !s.includes('"') ? s : s.normalize('NFKD').replace(/\p{M}/gu, '').replace(/["\u0080-\uffff]/g, (ch) => NEAREST[ch] || ch); };
  const glyph = (ch) => FONT[ch] || FONT[ch.toUpperCase()] || FONT['?'];

  function width(text, size = 'm', gap = 1) {
    const s = plain(text);
    if (size === 's') return smallWidth(s);
    let w = -gap;
    for (const ch of s) w += glyph(ch).w + gap;
    return Math.max(0, w);
  }

  const kept = new Map();
  const KEEP = 400;
  /** A line of text on its own canvas. edge: an outline colour, or null. */
  function strip(text, { size, color, edge, gap }) {
    const key = `${size}|${color}|${edge}|${gap}|${text}`;
    const had = kept.get(key);
    if (had) return had;
    const w = width(text, size, gap);
    const h = size === 's' ? 5 : 7;
    const c = canvas(w + 2, h + 3);
    const ctx = c.getContext('2d');
    if (!ctx) return c;
    const g = new G(ctx);
    const paint = (dx, dy, col) => {
      if (size === 's') return g.text(1 + dx, 1 + dy, text, col);
      let x = 1 + dx;
      for (const ch of String(text)) {
        const f = glyph(ch);
        for (let j = 0; j < 7; j += 1) for (let i = 0; i < f.w; i += 1) if ((f.r[j] >> (f.w - 1 - i)) & 1) g.px(x + i, 1 + dy + j, col);
        x += f.w + gap;
      }
      return undefined;
    };
    if (edge) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2], [-1, 1], [1, 1]]) paint(dx, dy, edge);
    paint(0, 0, color);
    if (kept.size >= KEEP) kept.delete(kept.keys().next().value);
    kept.set(key, c);
    return c;
  }

  /**
   * Draws a line. o: { size: 'm' | 's', color, edge (outline colour), align: 'l' | 'c' | 'r', gap, scale }. Returns its width.
   */
  function draw(g, x, y, text, { size = 'm', color = '#fff6e0', edge = null, align = 'l', gap = 1, scale = 1 } = {}) {
    // The small x is a times sign (x3); between letters it is an X like any other.
    const s = size === 's' ? plain(text).toUpperCase() : plain(text).replace(/(?<=[a-z])x|x(?=[a-z])/gi, 'X');
    const w = width(s, size, gap) * scale;
    const at = align === 'c' ? x - Math.round(w / 2) : align === 'r' ? x - w : x;
    const pic = strip(s, { size, color, edge, gap });
    if (scale === 1) g.img(pic, at - 1, y - 1);
    else g.x.drawImage(pic, Math.round(at - scale), Math.round(y - scale), pic.width * scale, pic.height * scale);
    return w;
  }

  /** Breaks a line at spaces so no part is wider than `max` pixels. */
  function wrap(text, max, size = 'm', gap = 1) {
    const out = [];
    let line = '';
    for (const word of String(text).split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && width(next, size, gap) > max) { out.push(line); line = word; } else line = next;
    }
    if (line) out.push(line);
    return out;
  }

  const api = { width, draw, wrap };
  parts.text = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
