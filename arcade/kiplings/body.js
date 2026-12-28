// Kiplings: draws one from its genes and a pose. It works on rows of keys (parts.js) and hands back finished pixels, so it
// needs neither a picture nor a canvas: the same code serves the arcade, Kip's own windows and the tests.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { PARTS } = parts.kiplingParts;
  const { showing } = parts.kiplingGenes;

  const SIZE = 72; // the square a Kipling is drawn in
  const FOOT = { x: 36, y: 60 }; // where it stands in that square
  const SCALE = [0.86, 1, 1.16]; // small, middling, big
  const AGES = { baby: 0.58, kid: 0.78, grown: 1, elder: 1 };
  /** How big one is. form: { age, bulk, shade }: what growing up and its meals made of it, bulk and shade from -2 to 2. */
  const sizeOf = (s, form) => SCALE[s.size] * (AGES[form?.age] || 1) * (1 + (form?.bulk || 0) * 0.07);

  // ---------------------------------------------------------------- colours
  // [hue, saturation, lightness] of the middle tone. Shadows lean to plum and light to honey, as in Kip's own rooms.
  const COLOURS = [[27, 74, 61], [9, 73, 60], [343, 62, 63], [292, 33, 49], [236, 52, 65], [203, 62, 58], [177, 48, 42], [104, 42, 52], [68, 40, 43], [44, 82, 60], [20, 40, 41], [222, 19, 45], [205, 30, 90], [262, 34, 25]];
  const SECONDS = [[39, 72, 86], [30, 28, 95], [22, 85, 78], [342, 76, 83], [268, 58, 80], [198, 62, 84], [156, 48, 74], [51, 86, 72], [32, 46, 66], [352, 58, 48], [240, 34, 34], [16, 38, 28]];
  const FIXED = { k: '#1a0e12', i: '#f3b0a2', I: '#c56f68', w: '#fffaf0', e: '#241419', m: '#6b1c2c', t: '#ff7f8c', h: '#ff8f86', g: '#79c862', G: '#3b8752', y: '#ffc545', Y: '#fff3c4', o: '#ff7a2e', '*': '#ffffff', '+': '#a9b4ff',
    // what they wear: red, blue, straw, silver and violet, dark to light
    R: '#9c2b34', x: '#d4483f', X: '#ff8a70', B: '#2b3f7e', C: '#4a78c8', j: '#8fc0f0', n: '#a8763a', N: '#e0b45c', u: '#f7dc94', z: '#58647a', s: '#9aa7b8', S: '#dbe4ee', v: '#4a2c78', V: '#7d52b8' };
  // Two skins that bring their own colours: the night sky, and gold.
  const NIGHT = { 1: '#0f0c2b', 2: '#1b1748', 3: '#2c2670', 4: '#463c9c', 5: '#7a6cd0', a: '#2f1650', b: '#5a2878', c: '#8c3f98', d: '#c868b4', A: '#f0a4d0' };
  const GOLD = { 1: '#6e3610', 2: '#ad641a', 3: '#e9a42a', 4: '#ffd457', 5: '#fff7c8', a: '#7c4a24', b: '#c08a45', c: '#f3cf86', d: '#ffe9b4', A: '#fffbe6' };

  const SKIN = Object.fromEntries(parts.kiplingGenes.LOOKS.skin.map((id, i) => [id, i]));
  const near = (from, to, by) => { const d = ((to - from + 540) % 360) - 180; return from + d * by; };
  function rgb(h, s, l) {
    const [S, L] = [Math.min(100, s) / 100, Math.max(0, Math.min(97, l)) / 100];
    const f = (n) => { const k = (n + (((h % 360) + 360) % 360) / 30) % 12; return Math.round(255 * (L - S * Math.min(L, 1 - L) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
    return [f(0), f(8), f(4)];
  }
  /** Five tones around a middle one, dark to light. */
  const ramp = ([h, s, l]) => [
    rgb(near(h, 290, 0.2), s * 0.66, l * 0.52), rgb(near(h, 310, 0.12), s * 0.82, l * 0.76), rgb(h, s, l),
    rgb(near(h, 48, 0.12), s * 1.05, l + (100 - l) * 0.26), rgb(near(h, 50, 0.2), s * 1.05, l + (100 - l) * 0.6),
  ];
  const hex = (v) => [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
  const inks = new Map();
  /** key -> [r, g, b] for a Kipling's colours. */
  function ink(colour, second, skin = 0, form = null) {
    const [shade, old] = [form?.shade || 0, form?.age === 'elder'];
    const id = `${colour}.${second}.${skin}.${shade}.${old}`;
    // a bright one has more colour, a pale one more light, and with age both go
    const own = ([h, s, l]) => [h, (s + shade * 8) * (old ? 0.62 : 1), l - shade * 3.5 + (old ? (80 - l) * 0.3 : 0)];
    if (!inks.has(id)) {
      const map = {};
      for (const [k, v] of Object.entries(FIXED)) map[k] = hex(v);
      ramp(own(COLOURS[colour])).forEach((c, i) => { map['12345'[i]] = c; });
      ramp(own(SECONDS[second])).forEach((c, i) => { map['abcdA'[i]] = c; });
      for (const [k, v] of Object.entries(skin === SKIN.starry ? NIGHT : skin === SKIN.golden ? GOLD : {})) map[k] = hex(v);
      map.H = map[3].map((v, i) => Math.round(v * 0.55 + map.h[i] * 0.45));
      inks.set(id, map);
    }
    return inks.get(id);
  }

  // ---------------------------------------------------------------- shape
  const BODY = PARTS.Body.map((rows) => {
    const top = rows.findIndex((r, j) => /[^.]/.test(r) && j >= 0 && (r.match(/[^.]/g) || []).length > 3);
    const first = rows.findIndex((r) => /[^.]/.test(r));
    const half = rows.map((r) => { const a = r.search(/[^.]/); return a < 0 ? 0 : 16 - a; });
    return { rows, top, first, tall: 28 - top, half, widest: Math.max(...half) };
  });
  // How each body carries its face and its ears: v is a height from the top (0) to the feet (1), gap half the way between the eyes.
  const FACE = [
    { v: 0.4, gap: 5, ear: 7, earV: 0.16 }, { v: 0.27, gap: 4, ear: 5, earV: 0.1 }, { v: 0.27, gap: 4, ear: 5, earV: 0.1 }, { v: 0.34, gap: 6, ear: 9, earV: 0.13 },
    { v: 0.38, gap: 5, ear: 6, earV: 0.14 }, { v: 0.5, gap: 5, ear: 6, earV: 0.3 }, { v: 0.36, gap: 5, ear: 7, earV: 0.06 }, { v: 0.32, gap: 4, ear: 6, earV: 0.13 },
    { v: 0.25, gap: 4, ear: 6, earV: 0.12 }, { v: 0.64, gap: 4, ear: 9, earV: 0.17 }, { v: 0.42, gap: 6, ear: 10, earV: 0.2 }, { v: 0.23, gap: 4, ear: 4, earV: 0.07 },
  ];
  const { WEAR, WEAR_IDS } = parts.kiplingRooms;
  const HATS = WEAR_IDS.filter((id) => WEAR[id].at === 'head');
  const NECKED = WEAR_IDS.filter((id) => WEAR[id].at === 'neck');
  const TOADSTOOL = 9;
  const CAP = 12; // the rows of a toadstool that are its cap
  const FRONT_EARS = new Set([7]);
  const GILLS = 9; // these grow out of its cheeks
  // How far every kind of ear sits in from the edge of its picture, so its foot is on the head.
  const EAR_IN = [1, 1, 2, 1, 1, 0, 1, 4, 2, 3, 0, 1, 1];
  const MAIN = { a: '1', b: '2', c: '3', d: '4', A: '5' };
  const SECOND = { 1: 'a', 2: 'b', 3: 'c', 4: 'd', 5: 'A' };
  const DARKER = { 1: '1', 2: '1', 3: '2', 4: '2', 5: '3', a: 'a', b: 'a', c: 'b', d: 'b', A: 'c' };

  // What goes round a neck: how many rows of its body it covers, in which colours from the light side to the dark one, and
  // what hangs from it (parts.js, Neck). A cape is behind it as well.
  const NECKS = { scarf: { rows: 3, keys: 'XxR', stripe: 'u', aside: 1 }, bowtie: { rows: 1, keys: 'jCB' }, collar: { rows: 2, keys: 'XxR' }, medal: { rows: 1, keys: 'jCB' }, cape: { rows: 2, keys: 'uNn', cloth: 'Vv' } };
  const CYCLOPS = 10;
  const THREE = 11;

  const REST = { face: 0, nod: 0, squash: 1, puff: 1, lean: 0, turn: 0, feet: [[0, 0], [0, 0]], hands: [[0, 0], [0, 0]], ears: [0, 0], earLift: 0, tail: 0, side: 1, eyes: 'own', mouth: 'own', gaze: [0, 0], blush: false, wide: 0, hem: 0, flap: 0, t: 0 };

  /**
   * genes: a Kipling's genes. pose: what differs from REST:
   *   face, nod      how far its face has slid towards where it looks, in pixels      side   1 heading right, -1 left (the tail is behind)
   *   squash, puff   below 1 it is flatter and wider; above 1 it is blown up          lean   how far its top leans over, in pixels
   *   turn           turned as a whole, in radians                                    ears, tail   how far they lag behind, in pixels
   *   flap           wings, from -1 (down) to 1 (up)                               t      seconds, for what flickers or twinkles on it
   * Returns { px, w, h }: a key for every pixel, '' where there is none.
   */
  function shape(genes, pose = {}, form = null) {
    const p = { ...REST, ...pose };
    const s = showing(genes);
    const b = BODY[s.body];
    const f = FACE[s.body];
    const colours = ink(s.colour, s.second, s.skin, form);
    const size = sizeOf(s, form) * p.puff;
    const sy = size * p.squash;
    const sx = size / Math.sqrt(Math.max(0.3, p.squash)) + p.wide;
    let px = new Array(SIZE * SIZE).fill('');
    const put = (x, y, key) => { if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) px[y * SIZE + x] = key; };
    const get = (x, y) => (x >= 0 && y >= 0 && x < SIZE && y < SIZE ? px[y * SIZE + x] : '');
    const cx = FOOT.x;
    const tall = b.tall * sy;
    const base = FOOT.y - 2; // its feet stick out below
    const high = (v) => base - (1 - v) * tall;
    const across = (v) => p.lean * (1 - v);
    const halfAt = (v) => b.half[Math.min(27, Math.max(b.top, Math.round(b.top + v * (b.tall - 1))))] * sx;

    /** Lays rows of keys down with their foot at x, y. bend: how far its far end (top, or bottom with `hangs`) is pushed aside. */
    function lay(rows, x, y, { flip = false, bend = 0, stretch = 0, hangs = false, map = null } = {}) {
      const h = rows.length;
      const w = rows[0].length;
      const H = h + stretch;
      for (let j = 0; j < H; j += 1) {
        const row = rows[Math.min(h - 1, Math.floor((j * h) / H))];
        const away = hangs ? j / H : 1 - j / H;
        const push = Math.round(bend * away * away);
        for (let i = 0; i < w; i += 1) {
          const key = row[flip ? w - 1 - i : i];
          if (key === '.') continue;
          put(Math.round(x) + i + push, Math.round(y) - (hangs ? 0 : H) + j, (map && map[key]) || key);
        }
      }
    }

    /** The same for something it wears: fur right beside the cloth is darker, so a straw hat shows on yellow fur too. */
    function worn(rows, x, y, more) {
      const had = px.slice();
      lay(rows, x, y, more);
      const cloth = px.map((key, i) => key !== had[i]);
      for (let i = SIZE; i < px.length - SIZE; i += 1) if (!cloth[i] && DARKER[px[i]] && (cloth[i - 1] || cloth[i + 1] || cloth[i - SIZE] || cloth[i + SIZE])) px[i] = DARKER[DARKER[px[i]]] || px[i];
    }

    // what grows on its back
    const back = -p.side;
    const grown = s.back ? PARTS.Back[s.back - 1] : null;
    if (grown) {
      const w = grown[0].length;
      const put1 = (x, y, way, more) => lay(grown, way < 0 ? x - w : x, y, { flip: way > 0, ...more });
      const kind = parts.kiplingGenes.LOOKS.back[s.back];
      if (kind === 'spines') { const n = Math.max(3, Math.round(tall / 6)); for (let i = n - 1; i >= 0; i -= 1) { const v = 0.02 + (i / n) * 0.8; put1(cx + back * (halfAt(v) - 3) + across(v), high(v) + 5, back); } }
      else if (['bat', 'moth', 'feather'].includes(kind)) for (const way of [-1, 1]) put1(cx + way * (halfAt(0.42) - 4) + across(0.42), high(0.42) + 6 - Math.round(p.flap * 2), way, { stretch: Math.round(grown.length * p.flap * 0.28), bend: p.flap * -way * -2 });
      else if (kind === 'shell') put1(cx + back * (halfAt(0.6) - 6) + across(0.5), base, back);
      else put1(cx + back * (halfAt(0.4) - 5) + across(0.4), high(0.5) + 2, back);
    }

    // the tail
    const tail = PARTS.Tail[s.tail];
    const tv = 0.84;
    const tx = cx + back * (halfAt(tv) - 1) + across(tv);
    const tails = parts.kiplingGenes.LOOKS.tail[s.tail];
    const drag = (up, bend, map) => lay(tail, back < 0 ? tx - tail[0].length : tx, high(tv) + 3 - up, { flip: back > 0, bend, map });
    if (parts.kiplingGenes.LOOKS.back[s.back] === 'shell') { /* it has its house there */ } else if (tails === 'twin') { drag(8, p.tail - back * 3, DARKER); drag(0, p.tail + back * 1); } else drag(tails === 'bolt' || tails === 'flame' ? 3 : 0, p.tail);

    // what it wears round its neck, and the cape that falls behind it
    const neck = NECKS[form?.wear?.neck] || null;
    const neckY = Math.min(Math.round(high(f.v) + 9 * Math.min(1, size)), Math.round(base) - 4);
    if (neck?.cloth) for (let y = neckY; y < base; y += 1) { const v = (y - high(0)) / tall; const w = Math.round(halfAt(v) + 2 + (y - neckY) * 0.28); const sway = Math.round(p.tail * 0.4 * (y - neckY) / tall); for (let x = -w; x < w; x += 1) put(cx + x + sway + Math.round(across(v)), y, Math.abs(x) > w - 2 || (x + 40) % 7 === 0 ? neck.cloth[1] : neck.cloth[0]); }

    // the ears that stand behind its head
    const ear = PARTS.Ear[s.ears];
    const earY = high(f.earV) + 3;
    const slide = p.face * 0.35;
    const layEars = () => [-1, 1].forEach((at, n) => {
      const x = cx + at * (f.ear * sx) + across(f.earV) + slide;
      const w = ear[0].length;
      const inn = EAR_IN[s.ears];
      const hung = cx + at * (halfAt(f.earV + 0.06) + 1) + across(f.earV) + slide;
      if (s.ears === GILLS) { const v = Math.min(0.7, f.earV + 0.22); const side = cx + at * (halfAt(v) - 3) + across(v) + slide; lay(ear, at < 0 ? side - w : side, high(v) + 5, { flip: at > 0, bend: p.ears[n] * 0.5 }); } else if (FRONT_EARS.has(s.ears)) lay(ear, at < 0 ? hung - w + inn : hung - inn, earY - 5, { flip: at > 0, bend: p.ears[n], stretch: Math.round(-p.earLift), hangs: true });
      else lay(ear, at < 0 ? x - w + inn + 1 : x - inn - 1, earY, { flip: at > 0, bend: p.ears[n], stretch: Math.round(p.earLift) });
    });
    if (!FRONT_EARS.has(s.ears)) layEars();

    // the body in its coat
    const behind = px.slice();
    const mine = new Uint8Array(SIZE * SIZE);
    const coat = PARTS.Coat[s.coat];
    const rowsUp = Math.ceil((28 - b.first) * sy);
    for (let j = 0; j < rowsUp; j += 1) {
      const y = Math.round(base) - 1 - j;
      const from = 27 - Math.floor((j + 0.5) / sy);
      if (from < b.first) continue;
      const v = (from - b.top + 0.5) / b.tall;
      const shift = Math.round(across(v) + (p.hem ? Math.sin(v * 5 + p.hem) * 1.2 * v : 0));
      const reach = Math.ceil(16 * sx);
      for (let i = -reach; i < reach; i += 1) {
        const at = Math.floor((i + 0.5) / sx) + 16;
        const key = b.rows[from]?.[at];
        if (!key || key === '.') continue;
        const cu = Math.floor(12 + ((at - 15.5) / b.widest) * 12);
        const cv = Math.floor(Math.max(0, Math.min(0.999, v)) * 24);
        const x = cx + i + shift;
        const cap = s.body === TOADSTOOL && from - b.top < CAP;
        const dots = cap && [[-9, 5, 2], [0, 2, 2], [8, 6, 2], [3, 8, 1], [-4, 8, 1]].some(([dx, dy, r]) => Math.hypot(at - 16 - dx, (from - b.top - dy) * 1.2) <= r + 0.3);
        put(x, y, dots ? '4' : cap !== (coat[cv]?.[Math.max(0, Math.min(23, cu))] === 'c') ? SECOND[key] : key);
        if (x >= 0 && x < SIZE && y >= 0 && y < SIZE) mine[y * SIZE + x] = 1;
      }
    }
    // where its body passes in front of its tail and ears, a darker edge keeps them apart
    for (let y = 1; y < SIZE - 1; y += 1) for (let x = 1; x < SIZE - 1; x += 1) {
      const i = y * SIZE + x;
      if (mine[i] && [i - 1, i + 1, i - SIZE, i + SIZE].some((k) => !mine[k] && behind[k])) px[i] = DARKER[px[i]] || px[i];
    }

    skin();

    // on top of its head: what grows there, or what it wears over it
    const hat = PARTS.Hat?.[HATS.indexOf(form?.wear?.head)] || null;
    if (hat) worn(hat, cx + across(0) + slide - hat[0].length / 2, high(0) + 4, { flip: p.side < 0 });
    else if (s.top) {
      const kind = parts.kiplingGenes.LOOKS.top[s.top];
      const rows = kind === 'candle' ? [...PARTS.Flame[Math.floor(p.t * 7) % 2], ...PARTS.Top[s.top - 1].slice(6)] : PARTS.Top[s.top - 1];
      lay(rows, cx + across(0) + slide - rows[0].length / 2, high(0) + (kind === 'mohawk' || kind === 'crown' ? 3 : 2), { bend: kind === 'candle' || kind === 'horn' || kind === 'crown' ? 0 : p.ears[0] * 0.6, flip: p.side < 0 && kind !== 'candle' });
    }

    /** What its surface is like. Works on the body alone: ears, tail and face stay as they are. */
    function skin() {
      if (!s.skin) return;
      const is = (x, y) => x >= 0 && y >= 0 && x < SIZE && y < SIZE && mine[y * SIZE + x] === 1;
      const midY = base - tall * 0.5;
      const own = (key) => (/[a-dA]/.test(key) ? 'abcdA' : '12345');
      const step = (key, by) => { const l = own(key); const i = l.indexOf(key); return i < 0 ? key : l[Math.max(0, Math.min(4, i + by))]; };
      const atFace = (x, y) => Math.abs(x - cx - across(f.v) - p.face) < f.gap + 4 && Math.abs(y - high(f.v) - p.nod - 2) < 6;
      const all = []; for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) if (is(x, y)) all.push([x, y]);
      if (s.skin === SKIN.fluffy) {
        // how far every pixel around it is from its edge, and the colour there
        const far = new Map();
        for (const [x, y] of all) {
          if (is(x - 1, y) && is(x + 1, y) && is(x, y - 1) && is(x, y + 1)) continue;
          for (let j = -4; j <= 4; j += 1) for (let i = -4; i <= 4; i += 1) { const at = (y + j) * SIZE + x + i; if (is(x + i, y + j) || y + j < 2 || y + j >= base || x + i < 2 || x + i >= SIZE - 2) continue; const d = Math.hypot(i, j); const had = far.get(at); if (!had || d < had.d) far.set(at, { d, from: get(x, y) }); }
        }
        const more = [];
        for (const [at, { d, from }] of far) {
          const [x, y] = [at % SIZE, Math.floor(at / SIZE)];
          const tooth = ((Math.atan2(y - midY, x - cx) / Math.PI + 1) * 8.5) % 1;
          if (d <= 4.3 * (1 - Math.abs(tooth - 0.3) * 1.6)) more.push([x, y, x < cx && y < midY ? step(from, 1) : from]);
        }
        for (const [x, y, key] of more) put(x, y, key);
        for (const [x, y] of all) if ((x * 5 + y * 11) % 43 === 0 && !atFace(x, y)) { put(x, y, step(get(x, y), -1)); if (is(x + 1, y + 1)) put(x + 1, y + 1, step(get(x + 1, y + 1), -1)); if (is(x + 2, y)) put(x + 2, y, step(get(x + 2, y), -1)); }
      } else if (s.skin === SKIN.woolly) {
        const n = Math.round(9 * size);
        for (let i = 0; i < n; i += 1) {
          const a = -Math.PI * 1.12 + (i / (n - 1)) * Math.PI * 1.24;
          let q = 2; while (q < 34 && is(Math.round(cx + across(0.4) + Math.cos(a) * q), Math.round(midY + Math.sin(a) * q))) q += 0.5;
          const [ox, oy] = [cx + across(0.4) + Math.cos(a) * (q - 2), midY + Math.sin(a) * (q - 1)]; const lobe = 4.6 + (i % 2) * 0.9;
          for (let y = -6; y <= 6; y += 1) for (let x = -6; x <= 6; x += 1) { if (Math.hypot(x, y) > lobe) continue; const [X, Y] = [Math.round(ox + x), Math.round(oy + y)]; if (atFace(X, Y)) continue; const key = is(X, Y) ? get(X, Y) : is(Math.round(ox - Math.cos(a) * 2), Math.round(oy - Math.sin(a) * 2)) ? get(Math.round(ox - Math.cos(a) * 2), Math.round(oy - Math.sin(a) * 2)) : '3'; const e = Math.hypot(x + 1, y + 1.4) / lobe; if (Y < base) put(X, Y, e < 0.55 ? step(key, 1) : e > 1.05 ? step(key, -1) : key); }
        }
        for (const [x, y] of all) if (!atFace(x, y) && y > midY && y < base - 3) { const [i, j] = [((x - cx) % 9 + 9) % 9, ((Math.round(y - base) + (Math.floor((x - cx) / 9) & 1) * 3) % 7 + 7) % 7]; if ((j === 0 && i > 1 && i < 5) || (i === 1 && j > 0 && j < 3) || (j === 3 && i > 1 && i < 4)) put(x, y, step(get(x, y), -1)); }
      } else if (s.skin === SKIN.scaly) {
        for (const [x, y] of all) { if (atFace(x, y)) continue; const Y = Math.round(y - base) + 80; const [row, j] = [Math.floor(Y / 4), Y % 4]; const i = ((x - cx + (row & 1) * 3) % 6 + 6) % 6; if ([[0, 5], [0, 5], [1, 4], [2, 3]][j].includes(i)) put(x, y, step(get(x, y), -1)); else if (j < 2 && (i === 2 || i === 1)) put(x, y, step(get(x, y), 1)); }
      } else if (s.skin === SKIN.shaggy) {
        for (const [x, y] of all) { const strand = ((x - cx + Math.round(Math.sin(y / 4 + Math.floor((x - cx) / 4)) * 0.8)) % 4 + 4) % 4; if (strand === 0) put(x, y, step(get(x, y), -1)); else if (strand === 2 && y < midY) put(x, y, step(get(x, y), 1)); }
      } else if (s.skin === SKIN.jelly) {
        for (const [i, j, r] of [[-0.42, 0.34, 2.4], [0.4, -0.3, 1.5], [0.28, 0.42, 1.2]]) { const [ox, oy] = [Math.round(cx + i * halfAt(0.6)), Math.round(midY + j * tall)]; for (let y = -3; y <= 3; y += 1) for (let x = -3; x <= 3; x += 1) { const d = Math.hypot(x, y); if (d <= r && is(ox + x, oy + y)) put(ox + x, oy + y, d > r - 1 ? step(get(ox + x, oy + y), 1) : '5'); } }
        for (const [x, y] of all) if (!is(x - 2, y) || !is(x, y - 2)) put(x, y, step(get(x, y), 1));
      } else if (s.skin === SKIN.starry) {
        for (const [x, y] of all) { const h = Math.abs(Math.sin((x - cx) * 12.9 + Math.round(y - base) * 78.2) * 43758.5) % 1; if (atFace(x, y) || h > 0.075) continue; const on = Math.sin(p.t * 2.2 + h * 900) > -0.4; put(x, y, h < 0.03 && on ? '*' : '+'); if (h < 0.009 && on) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (is(x + i, y + j)) put(x + i, y + j, '+'); }
      } else if (s.skin === SKIN.golden) {
        const sweep = (p.t * 16) % 90;
        for (const [x, y] of all) { const u = x - cx + (y - base) * 0.6 + 40; if (Math.abs(u - 26) < 2 || Math.abs(u - 31) < 1 || Math.abs(u - sweep) < 2) put(x, y, step(get(x, y), 1)); if (!is(x + 1, y) || !is(x, y + 2)) put(x, y, step(get(x, y), -1)); }
      }
    }

    if (neck) {
      for (let j = 0; j < neck.rows; j += 1) for (let x = 0; x < SIZE; x += 1) { const i = (neckY + j) * SIZE + x; if (mine[i]) { const u = (x - cx) / Math.max(4, halfAt((neckY - high(0)) / tall)); px[i] = neck.stripe && (((x - cx + j) % 6) + 6) % 6 === 0 ? neck.stripe : neck.keys[u < -0.35 ? 0 : u < 0.45 ? 1 : 2]; } }
      const hung = PARTS.Neck?.[NECKED.indexOf(form.wear.neck)];
      if (hung) worn(hung, cx + across(f.v + 0.2) + p.face * 0.3 + (neck.aside ? p.side * 4 : 0) - hung[0].length / 2, neckY + neck.rows - 1, { hangs: true, bend: p.tail * 0.3 });
    }

    // feet and hands
    const wide = Math.min(halfAt(0.92) * 0.55, 7);
    const sock = s.coat === 5 ? SECOND : null;
    if (s.body !== 7 || p.feet.some(([, y]) => y)) p.feet.forEach(([dx, dy], n) => { const at = n ? 1 : -1; lay(PARTS.Foot, cx + at * wide - 2.5 + dx, FOOT.y + 1 + dy, { flip: n > 0, map: sock }); });
    p.hands.forEach(([dx, dy], n) => { const at = n ? 1 : -1; const v = 0.68; const x = cx + at * (halfAt(v) - 0.5) + across(v) - 2 + dx + slide; const y = high(v) + 3 + dy; for (const [ox, oy] of [[0, 0]]) lay(PARTS.Hand, x + ox, y + oy, { flip: n > 0, map: sock }); edge(x, y); });
    /** A darker line above a hand, where it lies on the body. */
    function edge(x, y) { for (let i = 0; i < 4; i += 1) { const X = Math.round(x) + i; const Y = Math.round(y) - 5; const k = get(X, Y); if (k && DARKER[k] && mine[Y * SIZE + X] && i > 0 && i < 3) put(X, Y, DARKER[k]); } }

    const mid = base - tall * 0.5;
    const [cos, sin] = [Math.cos(p.turn), Math.sin(p.turn)];
    if (p.turn) {
      if (FRONT_EARS.has(s.ears)) layEars();
      const out = new Array(SIZE * SIZE).fill('');
      for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) {
        const [dx, dy] = [x + 0.5 - cx, y + 0.5 - mid];
        const k = get(Math.floor(cx + dx * cos + dy * sin), Math.floor(mid - dx * sin + dy * cos));
        if (k) out[y * SIZE + x] = k;
      }
      px = out;
    }

    // the face: when it is turned its features go round with it but are never turned themselves, so they stay clear
    const upside = cos < -0.2;
    const at = (u, v) => { const [dx, dy] = [u - cx, v - mid]; return p.turn ? [cx + dx * cos - dy * sin, mid + dx * sin + dy * cos] : [u, v]; };
    const feature = (rows, u, v, flip = false) => {
      const [x, y] = at(u, v);
      // dark lines on dark fur would not be seen: they are drawn light there
      const under = colours[get(Math.round(x), Math.round(y))];
      const dark = under && under[0] * 0.3 + under[1] * 0.59 + under[2] * 0.11 < 74 && rows.join('').split('w').length < 4;
      lay(upside ? [...rows].reverse() : rows, Math.round(x - rows[0].length / 2), Math.round(y) + Math.ceil(rows.length / 2), { flip, map: dark ? { e: 'w' } : null });
    };
    const fy = high(f.v) + p.nod;
    const fx = cx + across(f.v) + p.face;
    const one = s.eyes === CYCLOPS;
    if (form?.bare) { // seen from close by its face is painted on afterwards, and so is the line around it (closeView.js)
      if (FRONT_EARS.has(s.ears) && !p.turn) layEars();
      return { px, w: SIZE, h: SIZE, face: { x: fx, y: fy, gap: f.gap * (sx > 1.05 ? 1.1 : sx < 0.7 ? 0.78 : sx < 0.92 ? 0.9 : 1), v: f.v }, base: Math.round(base), top: Math.round(high(0)) };
    }
    const eyeRows = p.eyes === 'own' ? PARTS.Eye[s.eyes] : one ? PARTS.Wide[p.eyes] : PARTS.Look[p.eyes];
    const gap = f.gap * (sx > 1.05 ? 1.1 : sx < 0.7 ? 0.78 : sx < 0.92 ? 0.9 : 1);
    if (!p.turn) for (const way of [-1, 1]) { const x = Math.round(fx + way * (gap + 3)); const y = Math.round(fy) + 3; for (const i of [-1, 0]) if (mine[y * SIZE + x + i]) put(x + i, y, p.blush ? 'h' : 'H'); }
    if (one) feature(eyeRows, fx + p.gaze[0], fy + p.gaze[1] - 1); else for (const way of [-1, 1]) feature(eyeRows, fx + way * gap + p.gaze[0], fy + p.gaze[1], way > 0 && (p.eyes === 'tight' || p.eyes === 'cross' || (p.eyes === 'own' && s.eyes === 6)));
    if (s.eyes === THREE && !hat) feature(eyeRows, fx + p.gaze[0], fy + p.gaze[1] - 5);
    const mouth = p.mouth === 'own' ? PARTS.Mouth[s.mouth] : PARTS.Say[p.mouth];
    feature(mouth, fx, Math.round(fy) + (one ? 6 : 4) + mouth.length / 2);
    // long hair falls over its brow and its feet
    if (s.skin === SKIN.shaggy && !p.turn) {
      const wide1 = Math.round(halfAt(f.v) * 0.8);
      for (let i = -wide1; i <= wide1; i += 1) { const x = Math.round(fx - p.face * 0.5) + i; const long = Math.round(fy - 2 + [0, 1, 2, 0][((i % 4) + 4) % 4] - Math.abs(i) * -0.12); for (let y = Math.round(high(0) + 3); y <= long; y += 1) if (mine[y * SIZE + x]) put(x, y, ((i % 4) + 4) % 4 === 3 ? '2' : y === long ? '3' : '4'); }
      const low = Math.round(halfAt(0.95));
      for (let i = -low; i < low; i += 1) for (let y = 0; y < [2, 3, 1, 0][((i % 4) + 4) % 4]; y += 1) put(cx + i, Math.round(base) + y, ((i % 4) + 4) % 4 === 1 ? '3' : '2');
    }
    if (FRONT_EARS.has(s.ears) && !p.turn) layEars();

    // the line around everything
    const line = [];
    for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) if (!px[y * SIZE + x] && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) line.push(y * SIZE + x);
    for (const i of line) px[i] = 'k';
    return { px, w: SIZE, h: SIZE };
  }

  /** Finished pixels, four bytes each. glow: 0 to 1, how much it shines from inside. */
  function pixels(genes, pose, { glow = 0, into = null, form = null } = {}) {
    const s = showing(genes);
    const { px } = shape(genes, pose, form);
    const colours = ink(s.colour, s.second, s.skin, form);
    const jelly = s.skin === SKIN.jelly;
    const out = into || new Uint8ClampedArray(SIZE * SIZE * 4);
    for (let i = 0; i < px.length; i += 1) {
      const key = px[i];
      if (!key) { out[i * 4 + 3] = 0; continue; }
      let [r, g, b] = colours[key];
      if (glow && key !== 'e' && key !== 'm') {
        const [R, G, B] = key === 'k' ? [196, 110, 40] : [255, 240, 176];
        const by = glow * (key === 'k' ? 0.75 : /[1-5a-dA]/.test(key) ? 0.5 : 0.2);
        r += (R - r) * by; g += (G - g) * by; b += (B - b) * by;
      }
      out[i * 4] = r; out[i * 4 + 1] = g; out[i * 4 + 2] = b; out[i * 4 + 3] = jelly && /[1-4a-d]/.test(key) ? (/[1a]/.test(key) ? 215 : 165) : 255;
    }
    return out;
  }

  /** How tall and how wide it is in the room, without ears and tail. */
  function measure(genes, form = null) {
    const s = showing(genes);
    const b = BODY[s.body];
    const k = sizeOf(s, form);
    return { w: Math.round(b.widest * 2 * k), h: Math.round(b.tall * k) + 2 };
  }

  /**
   * The same Kipling half as large, for the whole burrow at once: 36 x 36 keys. Two pixels by two become one, and the line
   * around it is drawn anew, so it stays one pixel wide.
   */
  function tiny(genes, pose, form = null) {
    const { px } = shape(genes, pose, form);
    const n = SIZE / 2;
    const out = new Array(n * n).fill('');
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) {
      const at = (y * 2) * SIZE + x * 2;
      const four = [px[at], px[at + 1], px[at + SIZE], px[at + SIZE + 1]].filter((k) => k && k !== 'k');
      if (four.length < 2) continue;
      const count = (k) => four.filter((o) => o === k).length;
      out[y * n + x] = count('e') > 1 ? 'e' : four.filter((k) => k !== 'e').sort((a, b) => count(b) - count(a))[0] || 'e';
    }
    const line = [];
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (!out[y * n + x] && ((x && out[y * n + x - 1]) || (x < n - 1 && out[y * n + x + 1]) || (y && out[(y - 1) * n + x]) || (y < n - 1 && out[(y + 1) * n + x]))) line.push(y * n + x);
    for (const i of line) out[i] = 'k';
    return out;
  }
  /** Keys into bytes, for tiny() and whatever else is made of keys: colours is what ink() gives. */
  function bytes(keys, colours, into) { keys.forEach((k, i) => { const c = k && colours[k]; if (c) into.set([c[0], c[1], c[2], 255], i * 4); }); return into; }

  const api = { tiny, bytes, FIXED, SKIN, SIZE, FOOT, SCALE, AGES, REST, rgb, ramp, COLOURS, SECONDS, shape, pixels, measure, ink, tones: (i) => ramp(COLOURS[i]) };
  parts.kiplingBody = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
