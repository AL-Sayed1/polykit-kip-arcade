// Makes the pixel fonts of the question sheet: node .art/font.js
//
// Capitals, digits and signs are read out of the arcade's own lettering (arcade/text.js and arcade/kip/pixel.js), so a
// word on the sheet has the same letters as a word in the picture. The small letters, accents and the signs a study card
// needs are drawn below. One pixel is 100 units and an em is 10 pixels: at a font size of 10 screen pixels every edge
// falls on the grid.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const between = (text, from, to) => { const at = text.indexOf(from); return text.slice(at + from.length, text.indexOf(to, at)); };
const objectOf = (text) => new Function(`return {${text}}`)(); // our own source, read at build time only

// ---------------------------------------------------------------- the letters: { w, top, rows: ['.#.', ...] }, row 6 stands on the line
const glyphs = new Map();
const bits = (w, rows, radix) => rows.map((d) => parseInt(d, radix).toString(2).padStart(w, '0').replace(/0/g, '.').replace(/1/g, '#'));
const medium = read('arcade/text.js');
for (const [ch, r] of Object.entries(objectOf(between(medium, 'const ROWS = {', '};')))) glyphs.set(ch, { w: 5, top: 0, rows: bits(5, [...r.replace(/ /g, '')], 32) });
for (const [ch, [w, r]] of Object.entries(objectOf(between(medium, 'const NARROW = {', '};')))) glyphs.set(ch, { w, top: 0, rows: bits(w, [...r], 16) });
glyphs.set('×', glyphs.get('x')); // the arcade's x is the sign in "x3"

const add = (ch, top, art) => { const rows = art.split('/').map((r) => r.replace(/ /g, '.')); const w = Math.max(...rows.map((r) => r.length)); glyphs.set(ch, { w, top, rows: rows.map((r) => r.padEnd(w, '.')) }); };
const LOW = {
  a: ' ### /    #/ ####/#   #/ ####', c: ' ####/#    /#    /#    / ####', e: ' ### /#   #/#####/#    / ####', m: '###### /#  #  #/#  #  #/#  #  #/#  #  #', n: '#### /#   #/#   #/#   #/#   #',
  o: ' ### /#   #/#   #/#   #/ ### ', r: '# ##/##  /#   /#   /#   ', s: ' ####/#    / ### /    #/#### ', u: '#   #/#   #/#   #/#   #/ ####', v: '#   #/#   #/#   #/ # # /  #  ',
  w: '#  #  #/#  #  #/#  #  #/#  #  #/ ###### ', x: '#   #/ # # /  #  / # # /#   #', z: '#####/   # /  #  / #   /#####', ı: '#/#/#/#/#',
  g: ' ####/#   #/#   #/#   #/ ####/    #/ ### ', p: '#### /#   #/#   #/#   #/#### /#    /#    ', q: ' ####/#   #/#   #/#   #/ ####/    #/    #', y: '#   #/#   #/#   #/#   #/ ####/    #/ ### ',
  æ: ' ### ### /    #   #/ ########/#   #    / ### ####', œ: ' ### ### /#   #   #/#   #####/#   #    / ### ####', ø: ' ####/#  ##/# # #/##  #/#### ', µ: '#   #/#   #/#   #/##  #/# ## /#    /#    ', π: '#####/ # # / # # / # # / # ##', ω: ' #   # /#     #/#  #  #/#  #  #/ ## ## ', α: ' ## #/#  # /#  # /#  # / ## #',
};
const TALL = {
  b: '#    /#    /#### /#   #/#   #/#   #/#### ', d: '    #/    #/ ####/#   #/#   #/#   #/ ####', f: '  ##/ #  /####/ #  / #  / #  / #  ', h: '#    /#    /#### /#   #/#   #/#   #/#   #', i: '#/ /#/#/#/#/#',
  j: '  #/   /  #/  #/  #/  #/  #/  #/## ', k: '#   /#   /#  #/# # /##  /# # /#  #', l: '# /# /# /# /# /# / #', t: ' #  / #  /####/ #  / #  / #  /  ##', ß: ' ##  /#  # /#  # /# ## /#   #/#   #/# ## ',
  β: ' ##  /#  # /# ## /#   #/#   #/##  #/# ## /#    /#    ', θ: ' ## /#  #/#  #/####/#  #/#  #/ ## ', λ: '#    / #   / #   /  #  / # # /#   #/#   #', δ: ' ### /#    / ##  / ### /#   #/#   #/ ### ',
  '"': '# #/# #', '#': ' # # / # # /#####/ # # /#####/ # # / # # ', $: '  #  / ####/# #  / ### /  # #/#### /  #  ', '@': ' ### /#   #/# ###/# # #/# ###/#    / ####', '[': '##/# /# /# /# /# /##', ']': '##/ #/ #/ #/ #/ #/##',
  '{': '  #/ # / # /#  / # / # /  #', '}': '#  / # / # /  #/ # / # /#  ', '\\': '#   /#   / #  / #  /  # /  # /   #', '|': '#/#/#/#/#/#/#', '*': '     /# # #/ ### /#####/ ### /# # #', '`': '# / #', '^': ' # /# #',
  '“': ' # #/# # ', '”': ' # #/# # ', '‘': ' #/# ', '’': ' #/# ', '„': '   /   /   /   /   /   / # #/# # ', '°': ' # /# #/ # ', '²': '## /  #/ # /###', '³': '###/ ##/  #/###', '¹': ' #/##/ #/ #', '½': '#   # /#  #  /# # ##/  #  #/ #  # /#  ###',
  '¿': '  #  /     /  #  / #   /#    /#   #/ ### ', '¡': '#/ /#/#/#/#/#', '£': '  ## / #  #/ #   /#### / #   / #   /#####', '€': '  ###/ #   /#### / #   /#### / #   /  ###', Δ: '  #  /  #  / # # / # # /#   #/#   #/#####', Ω: ' ### /#   #/#   #/#   #/#   #/ # # /## ##', Σ: '#####/#    / #   /  #  / #   /#    /#####',
  '√': '   ###/   #  /   #  /#  #  / # #  /  ##  /   #  ', '∞': '      /      / ## ## /#  #  #/ ## ## ', Æ: ' ########/#   #    /#   #    /#########/#   #    /#   #    /#   #####', Ø: ' ####/#  ##/#  ##/# # #/##  #/##  #/#### ', Œ: ' ########/#   #    /#   #    /#   #####/#   #    /#   #    / ########',
};
const AT = { // [row, art]
  _: [7, '#####'], '=': [2, '####/    /####'], '~': [3, ' #  #/# ## '], ';': [2, ' #/  / #/ #/# '], ',': [5, ' #/ #/# '], '<': [1, '  #/ # /#  / # /  #'], '>': [1, '#  / # /  #/ # /#  '], '•': [2, '###/###/###'], '·': [3, '#'], '…': [6, '# # #'],
  '–': [3, '#####'], '—': [3, '#######'], '−': [3, '#####'], '÷': [1, '  #  /     /#####/     /  #  '], '→': [1, '   #  /    # /######/    # /   #  '], '←': [1, '  #   / #    /######/ #    /  #   '], '↑': [1, '  #  / ### /# # #/  #  /  #  '], '↓': [1, '  #  /  #  /# # #/ ### /  #  '], '↔': [1, '  #   #  / #     # /#########/ #     # /  #   #  '], '⇌': [1, '    # /######/      /######/ #    '],
  '≤': [0, '   #/ ## /#   / ## /   #/    /####'], '≥': [0, '#   / ## /   #/ ## /#   /    /####'], '≠': [1, '    #/#####/  #  /#####/#    '], '≈': [2, ' #  #/# ## /     / #  #/# ## '], '±': [0, '  #  /  #  /#####/  #  /  #  /     /#####'], '✓': [1, '     #/    # /#  #  / ##   / #   '],
  '✗': [1, '#   #/ # # /  #  / # # /#   #'], '✕': [1, '#   #/ # # /  #  / # # /#   #'], '↻': [0, ' ### #/#   ##/#  ###/#     /#    #/ #### '], '↺': [0, '# ### /##   #/###  #/     #/#    #/ #### '], '⌖': [0, '   #   /  ###  / #   # /## # ##/ #   # /  ###  /   #   '], '⌘': [0, '##   ##/# # # #/ ##### /  # #  / ##### /# # # #/##   ##'], '🔍': [0, ' ###   /#   #  /#   #  /#   #  / ### # /     ##/      #'],
};
for (const [ch, art] of Object.entries(LOW)) add(ch, 2, art);
for (const [ch, art] of Object.entries(TALL)) add(ch, 0, art);
for (const [ch, [top, art]] of Object.entries(AT)) add(ch, top, art);
glyphs.set('\u00a0', glyphs.get(' '));

// Letters with an accent: the letter and its mark, one row apart.
const MARKS = { '\u0301': ' #/# ', '\u0300': '# / #', '\u0302': ' # /# #', '\u0308': '# #', '\u0303': ' # #/# # ', '\u030a': ' # /# #/ # ', '\u030c': '# #/ # ', '\u0304': '###', '\u0306': '# #/ # ', '\u0307': '#', '\u030b': ' # #/# # ' };
const BELOW = { '\u0327': ' # /## ', '\u0328': ' # / ##' };
for (let code = 0xc0; code < 0x180; code += 1) {
  const ch = String.fromCharCode(code);
  const [base, mark, more] = ch.normalize('NFD');
  if (!mark || more || glyphs.has(ch)) continue;
  const from = glyphs.get(base === 'i' ? 'ı' : base);
  const art = (MARKS[mark] || BELOW[mark])?.split('/');
  if (!from || !art) continue;
  const below = Boolean(BELOW[mark]);
  const mw = Math.max(...art.map((r) => r.length));
  const w = Math.max(from.w, mw);
  const first = from.rows.findIndex((r) => r.includes('#')) + from.top;
  const top = below ? 7 : first - 1 - art.length;
  const grid = new Map();
  const put = (rows, y, x) => rows.forEach((r, j) => { const row = grid.get(y + j) || Array(w).fill('.'); [...r].forEach((c, i) => { if (c === '#') row[x + i] = '#'; }); grid.set(y + j, row); });
  put(from.rows, from.top, Math.floor((w - from.w) / 2));
  put(art, top, Math.floor((w - mw) / 2));
  const [lo, hi] = [Math.min(...grid.keys()), Math.max(...grid.keys())];
  glyphs.set(ch, { w, top: lo, rows: Array.from({ length: hi - lo + 1 }, (_, i) => (grid.get(lo + i) || Array(w).fill('.')).join('')) });
}

// The small print: three pixels wide, five high, capitals only.
const small = new Map();
const kip = read('arcade/kip/pixel.js');
for (const [ch, r] of Object.entries(objectOf(between(kip, 'const LETTERS = {', '};')))) small.set(ch, { w: 3, top: 2, rows: bits(3, [...r], 10) });
for (const [ch, { w, r }] of Object.entries(objectOf(between(kip, 'Object.assign(FONT, {', '});')))) small.set(ch, { w, top: 2, rows: bits(w, r.map(String), 10) });
for (const [ch, g] of [...small]) if (/[A-Z]/.test(ch)) small.set(ch.toLowerCase(), g);
small.set('\u00a0', small.get(' '));

// For code: every letter has the same room, six pixels. A few are too wide for that and are drawn again; a sign that has
// no narrow form takes the room of two.
const CELL = 5;
const NARROWED = { m: [2, '## # /# # #/# # #/# # #/# # #'], w: [2, '#   #/# # #/# # #/# # #/ # # '], '—': [3, '#####'], '→': [1, '  #  /   # /#####/   # /  #  '], '←': [1, '  #  / #   /#####/ #   /  #  '], '✓': [1, '    #/   # /# #  / #   ']  };
const code = new Map([...glyphs].map(([ch, gl]) => {
  if (NARROWED[ch]) { const [top, art] = NARROWED[ch]; gl = { w: CELL, top, rows: art.split('/').map((r) => r.replace(/ /g, '.')) }; }
  const room = Math.ceil((gl.w + 1) / (CELL + 1)) * (CELL + 1) - 1;
  const left = Math.floor((room - gl.w) / 2);
  return [ch, { w: room, top: gl.top, rows: gl.rows.map((r) => ('.'.repeat(left) + r).padEnd(room, '.')) }];
}));

// ---------------------------------------------------------------- the font file
const PX = 100;
const UP = 10; // rows above the line
const DOWN = 2;

/** The outline round a glyph's pixels: closed loops with the ink on their right hand side. */
function outline({ rows, top }) {
  const on = (x, y) => rows[y]?.[x] === '#';
  const next = new Map();
  const edge = (a, b) => { const k = a.join(); if (!next.has(k)) next.set(k, []); next.get(k).push(b); };
  rows.forEach((r, y) => [...r].forEach((c, x) => {
    if (c !== '#') return;
    if (!on(x, y - 1)) edge([x, y], [x + 1, y]);
    if (!on(x + 1, y)) edge([x + 1, y], [x + 1, y + 1]);
    if (!on(x, y + 1)) edge([x + 1, y + 1], [x, y + 1]);
    if (!on(x - 1, y)) edge([x, y + 1], [x, y]);
  }));
  const loops = [];
  while (next.size) {
    const start = next.keys().next().value.split(',').map(Number);
    const loop = [];
    let at = start;
    let way = null;
    do {
      const ways = next.get(at.join());
      // where two pixels meet at a corner, turn right: each keeps its own loop
      let pick = 0;
      if (ways.length > 1 && way) pick = Math.max(0, ways.findIndex((b) => b[0] - at[0] === -way[1] && b[1] - at[1] === way[0]));
      const [to] = ways.splice(pick, 1);
      if (!ways.length) next.delete(at.join());
      const dir = [to[0] - at[0], to[1] - at[1]];
      if (!way || dir[0] !== way[0] || dir[1] !== way[1]) loop.push(at);
      way = dir;
      at = to;
    } while (at.join() !== start.join());
    const [a, b, z] = [loop[0], loop[1], loop[loop.length - 1]];
    if ((a[0] === b[0] && a[0] === z[0]) || (a[1] === b[1] && a[1] === z[1])) loop.shift();
    loops.push(loop.map(([x, y]) => [x * PX, (7 - (top + y)) * PX]));
  }
  return loops;
}

const u16 = (...v) => { const b = Buffer.alloc(v.length * 2); v.forEach((n, i) => b.writeUInt16BE(n & 0xffff, i * 2)); return b; };
const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((n, i) => b.writeUInt32BE(n >>> 0, i * 4)); return b; };
const pad = (b) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b);

function font(family, set) {
  const missing = { w: 5, top: 0, rows: ['#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####'] };
  const chars = [...set.keys()].map((c) => c.codePointAt(0)).sort((a, b) => a - b);
  const list = [missing, ...chars.map((c) => set.get(String.fromCodePoint(c)))];
  let [maxPoints, maxLoops] = [0, 0];
  const box = [0, 0, 0, 0];
  const boxes = [];
  const glyf = list.map((gl) => {
    const loops = outline(gl);
    if (!loops.length) { boxes.push(0); return Buffer.alloc(0); }
    const pts = loops.flat();
    maxPoints = Math.max(maxPoints, pts.length);
    maxLoops = Math.max(maxLoops, loops.length);
    const [xs, ys] = [pts.map((p) => p[0]), pts.map((p) => p[1])];
    const b = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    boxes.push(b[0]);
    [box[0], box[1], box[2], box[3]] = [Math.min(box[0], b[0]), Math.min(box[1], b[1]), Math.max(box[2], b[2]), Math.max(box[3], b[3])];
    let n = -1;
    const deltas = (v) => u16(...v.map((x, i) => x - (i ? v[i - 1] : 0)));
    return pad(Buffer.concat([u16(loops.length, ...b), u16(...loops.map((l) => (n += l.length))), u16(0), Buffer.alloc(pts.length, 1), deltas(xs), deltas(ys)]));
  });
  let at = 0;
  const loca = u32(0, ...glyf.map((b) => (at += b.length)));
  const adv = list.map((gl) => (gl.w + 1) * PX);
  // one segment a character, and the closing one
  const segs = [...chars.flatMap((c, i) => (c < 0xffff ? [[c, c, i + 1 - c, 0]] : [])), [0xffff, 0xffff, 1, 0]];
  const n = segs.length;
  const pow = Math.floor(Math.log2(n));
  const sub = Buffer.concat([u16(4, 16 + n * 8, 0, n * 2, 2 ** (pow + 1), pow, n * 2 - 2 ** (pow + 1)), u16(...segs.map((s) => s[1])), u16(0), u16(...segs.map((s) => s[0])), u16(...segs.map((s) => s[2])), u16(...segs.map(() => 0))]);
  const names = [[1, family], [2, 'Regular'], [3, `${family} 1.0`], [4, family], [5, 'Version 1.0'], [6, family.replace(/ /g, '')]].map(([id, t]) => [id, Buffer.from(t, 'utf16le').swap16()]);
  let off = 0;
  const name = Buffer.concat([u16(0, names.length, 6 + names.length * 12), ...names.map(([id, b]) => { const r = u16(3, 1, 0x409, id, b.length, off); off += b.length; return r; }), ...names.map(([, b]) => b)]);
  const tables = {
    'OS/2': Buffer.concat([u16(4, 600, 400, 5, 0, 500, 500, 0, 100, 500, 500, 0, 400, 100, 300, 0), Buffer.alloc(10), u32(1, 0, 0, 0), Buffer.from('KIPA'), u16(0x40, chars[0], Math.min(0xffff, chars[chars.length - 1]), UP * PX, -DOWN * PX, 0, UP * PX, DOWN * PX), u32(1, 0), u16(500, 700, 0, 32, 1)]),
    // a second table for the signs past 0xffff
    cmap: Buffer.concat([u16(0, 2, 3, 1), u32(20), u16(3, 10), u32(20 + sub.length), sub, u16(12, 0), u32(16 + chars.length * 12, 0, chars.length, ...chars.flatMap((c, i) => [c, c, i + 1]))]),
    gasp: u16(1, 1, 0xffff, 0x000a), // smooth when the edges are off the grid, and no hinting
    glyf: Buffer.concat(glyf),
    head: Buffer.concat([u32(0x00010000, 0x00010000, 0, 0x5f0f3cf5), u16(3, 1000), u32(0, 3600000000, 0, 3600000000), u16(...box, 0, 8, 2, 1, 0)]),
    hhea: Buffer.concat([u32(0x00010000), u16(UP * PX, -DOWN * PX, 0, Math.max(...adv), 0, 0, box[2], 1, 0, 0, 0, 0, 0, 0, 0, list.length)]),
    hmtx: u16(...list.flatMap((_, i) => [adv[i], boxes[i]])),
    loca,
    maxp: Buffer.concat([u32(0x00010000), u16(list.length, maxPoints, maxLoops, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0)]),
    name,
    post: u32(0x00030000, 0, 0, 0, 0, 0, 0, 0),
  };
  const sum = (b) => { let s = 0; const p = pad(b); for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };
  const tags = Object.keys(tables).sort();
  const p2 = Math.floor(Math.log2(tags.length));
  let pos = 12 + tags.length * 16;
  const head = [u32(0x00010000), u16(tags.length, 2 ** p2 * 16, p2, (tags.length - 2 ** p2) * 16)];
  let headAt = 0;
  for (const t of tags) { if (t === 'head') headAt = pos; head.push(Buffer.from(t), u32(sum(tables[t]), pos, tables[t].length)); pos += pad(tables[t]).length; }
  const file = Buffer.concat([...head, ...tags.map((t) => pad(tables[t]))]);
  file.writeUInt32BE((0xb1b0afba - sum(file)) >>> 0, headAt + 8);
  return file;
}

const out = path.join(ROOT, 'fonts');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'kip-arcade.ttf'), font('Kip Arcade', glyphs));
fs.writeFileSync(path.join(out, 'kip-arcade-small.ttf'), font('Kip Arcade Small', small));
fs.writeFileSync(path.join(out, 'kip-arcade-code.ttf'), font('Kip Arcade Code', code));
console.log(`${glyphs.size} letters and signs, ${small.size} in small print`);
