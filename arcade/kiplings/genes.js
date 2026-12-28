// Kiplings: what is passed on. Twelve genes for looks, each in two copies of which the first one shows, and three habits of
// which the first two show. Here is also how two of them have a child. Pure: whoever asks brings the random numbers.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  // The order is the order in a Kipling's `looks`; every list is as long as there are kinds of it.
  const LOOKS = {
    body: ['dumpling', 'bean', 'pear', 'loaf', 'gumdrop', 'drop', 'mallow', 'ghost', 'snowman', 'toadstool', 'pancake', 'pillar'],
    ears: ['cat', 'bunny', 'bear', 'horns', 'bobble', 'sprout', 'antlers', 'floppy', 'ram', 'gills', 'none', 'owl', 'prongs'],
    eyes: ['dot', 'button', 'tall', 'sparkle', 'sleepy', 'round', 'lashes', 'iris', 'star', 'slit', 'cyclops', 'three'],
    mouth: ['smile', 'cat', 'fang', 'beak', 'teeth', 'smirk', 'tusks', 'whiskers'],
    tail: ['puff', 'curl', 'brush', 'bob', 'tuft', 'fin', 'none', 'lizard', 'bolt', 'flame', 'twin'],
    coat: ['plain', 'belly', 'spots', 'stripes', 'mask', 'socks', 'cap', 'half', 'bands', 'patch', 'drips', 'heart', 'bones'],
    colour: ['apricot', 'coral', 'rose', 'plum', 'periwinkle', 'sky', 'teal', 'leaf', 'moss', 'butter', 'cocoa', 'slate', 'snowy', 'midnight'],
    second: ['cream', 'snow', 'peach', 'blossom', 'lilac', 'ice', 'mint', 'lemon', 'sand', 'cherry', 'dusk', 'bark'],
    size: ['small', 'middling', 'big'],
    back: ['none', 'spines', 'bat', 'moth', 'shell', 'feather', 'crystals', 'garden'],
    top: ['none', 'tuft', 'mohawk', 'horn', 'feelers', 'flower', 'candle', 'crown'],
    skin: ['smooth', 'fluffy', 'woolly', 'scaly', 'jelly', 'shaggy', 'starry', 'golden'],
  };
  // How often each one turns up by itself: n nearly always (nothing there), c common, u uncommon, r rare, x hardly ever.
  const TIERS = {
    body: 'ccccccccuruu', ears: 'cccccccuuucur', eyes: 'ccccccccuurr', mouth: 'ccccccuu', tail: 'cccccccurrr', coat: 'ccccccccccuur',
    colour: 'ccccccccccccrr', second: 'cccccccccccc', size: 'ccc', back: 'nuuuurrr', top: 'ncuuuurx', skin: 'nuuururx',
  };
  const ODDS = { n: 20, c: 10, u: 4, r: 1.2, x: 0.3 };
  const SLOTS = Object.keys(LOOKS);
  // The first six live in every new burrow. The others come from outside: with a spark, or with a guest.
  const STARTERS = ['digger', 'glower', 'hoarder', 'copycat', 'sleepwalker', 'floater'];
  const HABIT_IDS = [...STARTERS, 'singer', 'gardener', 'cook', 'stacker', 'climber', 'shy'];
  const FIRST = ['Bo', 'Mi', 'Tu', 'Pip', 'Lo', 'Nu', 'Fi', 'Wim', 'Do', 'Ka', 'Ollo', 'Ze', 'Mum', 'Ru', 'Hob', 'Taff'];
  const LAST = ['bo', 'ble', 'ka', 'mo', 'nib', 'zu', 'li', 'ffin', 'do', 'wick', 'pa', 'gu', 'rro', 'na', 'tz', 'by'];

  const int = (r, n) => Math.floor(r() * n);
  const pick = (r, list) => list[int(r, list.length)];

  const tierOf = (slot, i) => TIERS[slot][i];
  /** One kind of a slot, rare ones rarely. */
  function draw(r, slot) {
    const odds = [...TIERS[slot]].map((t) => ODDS[t]);
    let left = r() * odds.reduce((a, b) => a + b, 0);
    for (let i = 0; i < odds.length; i += 1) { left -= odds[i]; if (left < 0) return i; }
    return 0;
  }
  /** What is special about one: its rare traits that show, the rarest first: [{ slot, id, tier }]. */
  function special(genes) {
    return SLOTS.map((slot, i) => ({ slot, id: LOOKS[slot][genes.looks[i][0]], tier: tierOf(slot, genes.looks[i][0]) })).filter((t) => t.tier === 'r' || t.tier === 'x').sort((a, b) => (a.tier === b.tier ? 0 : a.tier === 'x' ? -1 : 1));
  }

  /** A Kipling from nowhere in particular. habits: the ones it must have, the rest is drawn out of `from`. */
  function wild(r, { habits = [], from = HABIT_IDS } = {}) {
    const mine = [...habits];
    while (mine.length < 3) { const h = pick(r, from); if (!mine.includes(h)) mine.push(h); }
    return { looks: SLOTS.map((slot) => [draw(r, slot), draw(r, slot)]), habits: mine };
  }

  /** What can be seen of it: { body: 3, ears: 0, ... }. */
  const showing = (genes) => Object.fromEntries(SLOTS.map((slot, i) => [slot, genes.looks[i][0]]));
  const habitsOf = (genes) => genes.habits.slice(0, 2);

  const UNFIT = ['Kaka', 'Kaffin', 'Loli', 'Nutz'];
  /** After a consonant an ending is said more simply: Mumfin, Hobro, Pipitz. */
  const join = (first, last) => first + (/[aeiou]$/.test(first) ? last : last.replace(/^(.)\1/, '$1').replace(/^tz/, 'itz'));
  function nameFor(r, taken = []) {
    for (let i = 0; i < 40; i += 1) { const name = join(pick(r, FIRST), pick(r, LAST)); if (![...taken].includes(name) && !UNFIT.includes(name)) return name; }
    return pick(r, FIRST);
  }

  /** n strangers for one room: the first six habits are all there, no two have the same pair, and no two the same body while there are others. */
  function strangers(r, n) {
    const deal = (list) => { const left = [...list]; const out = []; while (left.length) out.push(left.splice(int(r, left.length), 1)[0]); return out; };
    const firsts = [...deal(STARTERS), ...deal(STARTERS)];
    const bodies = deal(LOOKS.body.map((_, i) => i)).sort((a, b) => 'cur'.indexOf(tierOf('body', a)) - 'cur'.indexOf(tierOf('body', b)) + (r() < 0.25 ? 2 : 0));
    const colours = deal(LOOKS.colour.map((_, i) => i).filter((i) => tierOf('colour', i) === 'c'));
    // Whoever comes in first, a room of strangers is worth looking at: something grows on one, and one has something rare.
    const gifts = deal(['back', 'top', 'skin']);
    const seen = new Set();
    const coats = new Set();
    const names = [];
    return Array.from({ length: n }, (_, i) => {
      // The sixth habit onwards goes round as somebody's second one, so none is missing.
      const one = firsts[i % firsts.length];
      const rest = STARTERS.filter((h) => h !== one && !seen.has([one, h].sort().join()));
      const missing = i < firsts.length - n ? firsts[n + i] : null;
      const two = missing && rest.includes(missing) ? missing : pick(r, rest.length ? rest : STARTERS.filter((h) => h !== one));
      seen.add([one, two].sort().join());
      const genes = wild(r, { habits: [one, two], from: STARTERS });
      genes.looks[0][0] = bodies[i % bodies.length];
      genes.looks[6][0] = colours[i % colours.length];
      if (i < gifts.length) { const at = SLOTS.indexOf(gifts[i]); while (!genes.looks[at][0] || (i === 0 && !'rx'.includes(tierOf(gifts[i], genes.looks[at][0])))) genes.looks[at][0] = draw(r, gifts[i]); }
      const skin = SLOTS.indexOf('skin'); // the first of a kind keeps its coat, so a room is never all fluff
      while (coats.has(genes.looks[skin][0])) genes.looks[skin][0] = draw(r, 'skin');
      if (genes.looks[skin][0]) coats.add(genes.looks[skin][0]);
      const name = nameFor(r, names);
      names.push(name);
      return { name, genes };
    });
  }

  // ---------------------------------------------------------------- having a child
  // A gene is { k, v }: k is a slot by name and v the number of its kind, or k is 'habit' and v the habit's name.
  const SHOWN = 0.7; // how often a parent passes on the copy that shows
  const at = (k) => SLOTS.indexOf(k);
  const shows = (genes, { k, v }) => (k === 'habit' ? genes.habits.indexOf(v) === 0 || genes.habits.indexOf(v) === 1 : genes.looks[at(k)][0] === v);
  const has = (genes, { k, v }) => (k === 'habit' ? genes.habits.includes(v) : genes.looks[at(k)].includes(v));

  /**
   * What two of them have. ties: genes that surely show, the first two at most. spark: a gene from outside, which the child
   * carries without showing it.
   */
  function child(r, a, b, ties = [], spark = null) {
    const sure = ties.filter((g) => has(a, g) || has(b, g)).slice(0, 2);
    const looks = SLOTS.map((_, i) => {
      const [x, y] = [a, b].map((p) => p.looks[i][r() < SHOWN ? 0 : 1]);
      return r() < 0.5 ? [x, y] : [y, x];
    });
    const pool = new Map();
    for (const p of [a, b]) p.habits.forEach((h, i) => pool.set(h, (pool.get(h) || 0) + (i < 2 ? 2 : 1)));
    const habits = sure.filter((g) => g.k === 'habit').map((g) => g.v);
    while (habits.length < 3 && pool.size > habits.length) {
      const left = [...pool].filter(([h]) => !habits.includes(h));
      let t = r() * left.reduce((n, [, w]) => n + w, 0);
      for (const [h, w] of left) { t -= w; if (t <= 0) { habits.push(h); break; } }
    }
    for (const g of sure) if (g.k !== 'habit') { const pair = looks[at(g.k)]; looks[at(g.k)] = [g.v, pair.find((v) => v !== g.v) ?? g.v]; }
    if (spark?.k === 'habit') { if (!habits.includes(spark.v)) habits[2] = spark.v; } else if (spark && looks[at(spark.k)][0] !== spark.v) looks[at(spark.k)][1] = spark.v;
    return { looks, habits };
  }

  /** How likely each gene is to show in a child of these two: [{ k, v, p }], the likeliest first. */
  function chances(a, b, k, ties = []) {
    const sure = ties.filter((g) => has(a, g) || has(b, g)).slice(0, 2).filter((g) => g.k === k);
    const odds = new Map();
    const add = (v, p) => odds.set(v, (odds.get(v) || 0) + p);
    if (k === 'habit') {
      for (const p of [a, b]) p.habits.forEach((h, i) => add(h, i < 2 ? 2 : 1));
      // two are drawn, without putting the first one back
      const tied = sure.map((g) => g.v);
      const free = [...odds].filter(([h]) => !tied.includes(h));
      const all = free.reduce((n, [, w]) => n + w, 0);
      const out = new Map(tied.map((h) => [h, 1]));
      const left = 2 - tied.length;
      for (const [h, w] of free) out.set(h, left <= 0 ? 0 : w / all + (left < 2 ? 0 : free.reduce((n, [o, q]) => (o === h ? n : n + (q / all) * (w / (all - q))), 0)));
      return [...out].map(([v, p]) => ({ k, v, p })).filter((g) => g.p > 0).sort((x, y) => y.p - x.p);
    }
    if (sure.length) return [{ k, v: sure[0].v, p: 1 }];
    for (const p of [a, b]) { const [x, y] = p.looks[at(k)]; add(x, SHOWN / 2); add(y, (1 - SHOWN) / 2); }
    return [...odds].map(([v, p]) => ({ k, v, p })).sort((x, y) => y.p - x.p);
  }

  /** Three genes from outside for a spark: what nobody in `family` has, one habit among them, and something rare now and then. */
  function sparks(r, family) {
    const known = (g) => family.some((p) => has(p, g));
    const out = [];
    const habits = HABIT_IDS.filter((v) => !known({ k: 'habit', v }));
    if (habits.length) out.push({ k: 'habit', v: pick(r, habits) });
    for (let i = 0; i < 400 && out.length < 3; i += 1) {
      const k = pick(r, SLOTS.filter((s) => s !== 'size'));
      const g = { k, v: draw(r, k) };
      // nothing on its back is no present, and a common colour only when nothing else is left
      if (out.some((o) => o.k === k) || tierOf(k, g.v) === 'n' || (i < 300 && (known(g) || tierOf(k, g.v) === 'c'))) continue;
      out.push(g);
    }
    return out;
  }

  const api = { STARTERS, SHOWN, shows, has, child, chances, sparks, LOOKS, TIERS, ODDS, tierOf, special, SLOTS, HABIT_IDS, wild, showing, habitsOf, nameFor, strangers };
  parts.kiplingGenes = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
