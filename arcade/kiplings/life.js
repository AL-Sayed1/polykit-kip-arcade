// Kiplings: what is written down. Who lives in the burrow, how old they are, the egg and its warmth, threads and sparks,
// what has been bought, who sent a letter. Every change to that goes through here. Pure: it knows no screen, no clock and
// no file; random numbers come from the state itself, so the same afternoon can be played again.
//
// Time is counted in cards, never in hours: ten answered cards are one day for the Kiplings. A year away changes nothing.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { wild, strangers, child, sparks, nameFor, habitsOf, has, shows, LOOKS, SLOTS, HABIT_IDS, STARTERS } = parts.kiplingGenes;
  const { ROOMS, ROOM_IDS, KINDS, WEAR } = parts.kiplingRooms;

  const WARM = 8; // what an egg needs
  const DAY = 10; // answered cards
  const EVERY = 3; // every third new card brings a spark, every third due one a thread
  const TIES = 2; // threads that hold in one egg
  const HOME = 12;
  const ROOMY = 5; // where to put the next one: rooms with fewer than this first
  const AGES = [['baby', 0], ['kid', 1], ['grown', 4], ['elder', 12]]; // from which day on
  const MEALS = 3;
  const WISHES = 4;
  const SOON = 20 * 3600e3; // a card asked again within this long brings warmth, but no thread
  const PAGES = 12;
  const KEPT = 3; // days a page is carried, thirty answered cards, unless its card is missed again
  const PHOTOS = 12;
  const VERSION = 1;
  // The introduction (welcome.js): the first two eggs are not both open yet, and what Kip shows after that.
  const START = ['eggs', 'play', 'next', 'cards'];
  const SHELLS = [18, 262]; // the colours of the first two eggs

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /** Random numbers out of the state: they go on where they were. */
  const dice = (s) => () => { s.seed = (s.seed + 0x6D2B79F5) | 0; let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = (r, list) => list[Math.floor(r() * list.length)];

  // ---------------------------------------------------------------- the mark of a deck
  const SIGNS = ['drop', 'leaf', 'star', 'moon', 'bolt', 'ring', 'heart', 'cross', 'wave', 'peak', 'key', 'bell'];
  /** The colour and the small sign that belong to a deck: worked out from its id, so they are always the same. */
  function markOf(deckId) {
    let h = 2166136261;
    for (const c of String(deckId)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h ^= h >>> 13;
    return { hue: ((h >>> 0) % 24) * 15, sign: SIGNS[(h >>> 8) % SIGNS.length] };
  }

  // ---------------------------------------------------------------- a new burrow
  const cost = (id) => ROOMS[id].price;
  function fresh(seed) {
    const s = {
      v: VERSION, seed: seed | 0, ids: 0, day: 0, cards: 0, clock: 14,
      bits: 12, warmth: 0, threads: 0, sparks: 0, news: 0, dues: 0,
      kips: [], meadow: [], pair: null, wishes: [], eggs: [], rooms: { nest: { things: null, wall: 0, floor: 0 } }, closet: [],
      letters: [], gaps: [], post: 0, posts: [], events: [], ticket: 0, ribbons: {}, pages: [], asked: {}, moments: [], tales: 0, last: null, home: null, seen: {}, stored: [], start: START[0],
    };
    const r = dice(s);
    // Two eggs from nowhere, for the player to open. Each has three of the first six habits, so none is missing at home.
    const habits = [...STARTERS];
    const tag = Array.from({ length: 4 }, (_, i) => String.fromCharCode(97 + ((seed >>> (i * 7)) % 26))).join(''); // two new burrows do not mean two eggs by one id
    for (let i = habits.length - 1; i > 0; i -= 1) { const j = Math.floor(r() * (i + 1)); [habits[i], habits[j]] = [habits[j], habits[i]]; }
    strangers(r, 2).forEach(({ genes }, i) => { const own = { looks: genes.looks, habits: habits.slice(i * 3, i * 3 + 3) }; s.eggs.push({ id: `${nextId(s, 'e')}${tag}`, first: true, a: own, b: own, from: [], names: [], gen: 0, ties: [], mark: { hue: SHELLS[i], sign: null }, sparked: false, spark: null }); });
    return s;
  }
  /**
   * A new id. s.me is a short word for this computer (keeper.js sets it, and it is not saved): the same player's burrow goes
   * on on other computers too, and two that come together must not mean two things by one id (join/kiplings.js).
   */
  const nextId = (s, letter) => `${letter}${s.ids += 1}${s.me || ''}`;
  /** Both of the first eggs are open: who was in them is grown at once, they are the pair, and their own egg is half warm. */
  function settle(s) {
    if (s.start !== START[0] || s.eggs.some((e) => e.first)) return false;
    for (const k of s.kips) k.born = Math.min(k.born, s.day - AGES[2][1]);
    newPair(s);
    s.start = START[1];
    s.warmth += WARM / 2;
    if (s.warmth >= WARM) lay(s, s.last || markOf('')); // somebody who played cards before opening them
    parts.kiplingLetters.fill(s, dice(s)); // the board is not empty on the first day
    return true;
  }
  function add(s, more) {
    const k = { id: nextId(s, 'k'), name: '', genes: null, room: roomFor(s), born: s.day, meals: 0, bulk: 0, shade: 0, wear: { head: null, neck: null }, mark: null, gen: 0, from: null, learned: null, taught: false, guest: 0, ...more };
    s.kips.push(k);
    return k;
  }
  /** The room of the burrow with the most space. */
  function roomFor(s) { const n = (id) => s.kips?.filter((k) => k.room === id).length || 0; const own = Object.keys(s.rooms); return own.find((id) => n(id) < ROOMY && id === 'nest') || own.sort((a, b) => n(a) - n(b))[0]; }

  const names = (s) => new Set([...s.kips, ...s.meadow].map((k) => k.name));
  const find = (s, id) => s.kips.find((k) => k.id === id) || s.meadow.find((k) => k.id === id) || null;
  const daysOf = (s, k) => (k.stay !== undefined ? k.stay : s.day) - k.born; // in the Meadow nobody gets older
  const ageOf = (s, k) => [...AGES].reverse().find(([, from]) => daysOf(s, k) >= from)?.[0] || 'baby';
  const formOf = (s, k) => ({ age: ageOf(s, k), bulk: k.bulk, shade: k.shade });
  /** Guests take nobody's place. */
  const living = (s) => s.kips.filter((k) => !k.guest).length;
  const isFull = (s) => living(s) >= HOME;

  // ---------------------------------------------------------------- pairs and wishes
  const canPair = (s, k) => Boolean(k) && ageOf(s, k) === 'grown';
  /** Both of the pair, or null when one of them is gone or too old. */
  function pairOf(s) { const [a, b] = (s.pair || []).map((id) => s.kips.find((k) => k.id === id)); return canPair(s, a) && canPair(s, b) && a !== b ? [a, b] : null; }
  function setPair(s, a, b) {
    if (a === b || !canPair(s, find(s, a)) || !canPair(s, find(s, b))) return false;
    s.pair = [a, b];
    s.wishes = s.wishes.filter((g) => canWish(s, g));
    return true;
  }
  const canWish = (s, g) => { const p = pairOf(s); return Boolean(p) && p.some((k) => has(k.genes, g)); };
  /** Puts a gene on the list of wishes, or takes it off. Two habits at most can show, and one look for each part. */
  function wish(s, g) {
    const same = (o) => o.k === g.k && o.v === g.v;
    if (s.wishes.some(same)) { s.wishes = s.wishes.filter((o) => !same(o)); return 'off'; }
    if (!canWish(s, g)) return null;
    if (g.k === 'habit') { const all = s.wishes.filter((o) => o.k === 'habit'); if (all.length > 1) s.wishes.splice(s.wishes.indexOf(all[0]), 1); } else s.wishes = s.wishes.filter((o) => o.k !== g.k);
    if (s.wishes.length >= WISHES) return 'full';
    s.wishes.push({ k: g.k, v: g.v });
    return 'on';
  }
  /** The wishes that are tied by now. */
  const tied = (s) => s.wishes.slice(0, Math.min(TIES, s.threads));

  // ---------------------------------------------------------------- a card in the drill
  /**
   * One question was answered. card: { deckId, cardId, front, back, status, heavy, name }, status being new, learning, due or
   * scheduled; won: whether it was right; now: ms. Gives back what came of it, for the strip above the question.
   */
  function answer(s, card, won, now, { note = '' } = {}) {
    const key = `${card.deckId}/${card.cardId}`;
    const got = { won, warmth: 0, bits: 0, thread: false, spark: false, egg: null, day: false, carried: null, laid: null, mail: false };
    const page = s.pages.find((p) => p.key === key);
    if (won) {
      got.warmth = card.heavy ? 2 : 1;
      got.bits = 1;
      earn(s, 1);
      const lately = now - (s.asked[key] || 0) < SOON;
      if (card.status === 'new' && !lately) { if ((s.news += 1) % EVERY === 0) { s.sparks += 1; got.spark = true; } }
      if ((card.status === 'due' || card.status === 'learning') && !lately) { if ((s.dues += 1) % EVERY === 0) { s.threads += 1; got.thread = true; } }
      if (page) { s.pages = s.pages.filter((p) => p !== page); got.laid = page.by; }
      s.warmth += got.warmth;
      s.last = markOf(card.deckId);
      if (card.heavy) { s.grand = (s.grand || 0) + 1; got.grand = true; }
      if (s.warmth >= WARM && lay(s, markOf(card.deckId))) got.egg = s.eggs[s.eggs.length - 1];
      s.asked[key] = now;
    }
    const hung = s.letters.length;
    got.day = tick(s, key);
    got.mail = s.letters.length > hung;
    const old = Object.entries(s.asked).filter(([, at]) => now - at > SOON);
    for (const [k] of old) delete s.asked[k];
    if (!won && s.kips.length) got.carried = carry(s, card, key, note);
    return got;
  }
  /** Somebody takes up the page of a card that was missed. It is only kept if the card is still missed at the end. */
  function carry(s, card, key, note) {
    const had = s.pages.find((p) => p.key === key);
    if (had) { Object.assign(had, { front: card.front, back: card.back, note, day: s.day }); return had.by; }
    const free = s.kips.filter((k) => !s.pages.some((p) => p.by === k.id));
    const by = pick(dice(s), free.length ? free : s.kips).id;
    s.pages.push({ key, by, deckId: card.deckId, cardId: card.cardId, front: String(card.front || '').slice(0, 300), back: String(card.back || '').slice(0, 300), note: String(note || '').slice(0, 200), day: s.day });
    if (s.pages.length > PAGES) s.pages.shift();
    return by;
  }
  /** The egg is warm: it is an egg of its own now, with everything that decides what is in it but the last draw. */
  function lay(s, mark) {
    const pair = pairOf(s) || newPair(s);
    if (!pair) return false;
    const ties = tied(s);
    s.eggs.push({ id: nextId(s, 'e'), a: pair[0].genes, b: pair[1].genes, from: pair.map((k) => k.id), names: pair.map((k) => k.name), gen: Math.max(pair[0].gen, pair[1].gen) + 1, ties, mark, sparked: s.sparks > 0, spark: null });
    s.warmth -= WARM;
    s.threads -= ties.length; // a thread without a wish waits for the next egg
    if (s.sparks > 0) s.sparks -= 1;
    return true;
  }
  /** Two who can, when the player's pair cannot any more. */
  function newPair(s) {
    const all = s.kips.filter((k) => canPair(s, k));
    if (all.length < 2) return null;
    const keep = all.find((k) => s.pair?.includes(k.id)) || all[0];
    s.pair = [keep.id, all.find((k) => k !== keep).id];
    s.wishes = s.wishes.filter((g) => canWish(s, g));
    return pairOf(s);
  }

  /** Counts a card towards the day. A card counts once a day, so a miss that comes back does not hurry them. */
  function tick(s, key) {
    s.today = s.today || [];
    if (s.today.includes(key)) return false;
    s.today.push(key);
    s.cards += 1;
    parts.kiplingLetters.postman(s);
    if (s.cards < DAY) return false;
    s.cards = 0; s.today = [];
    dawn(s);
    return true;
  }
  /** Another day. A page nobody asked about for a while is put down: the player may be done with that subject. */
  function dawn(s) {
    s.day += 1;
    s.pages = s.pages.filter((p) => s.day - p.day < KEPT);
    s.ticket = Math.min(3, s.ticket + 1);
    for (const k of s.kips) if (k.guest) k.guest = Math.max(1, k.guest);
    if (!pairOf(s)) newPair(s);
    parts.kiplingLetters.dawn(s, dice(s));
  }

  // ---------------------------------------------------------------- opening an egg
  /** What a spark could put into this egg: three genes nobody at home has. Always the same three for one egg. For one of the first two it is what its Kipling will love most. */
  function sparksFor(s, egg) {
    if (egg.first) return egg.a.habits.map((v) => ({ k: 'habit', v }));
    if (!egg.sparked || egg.spark) return [];
    if (!egg.choices) egg.choices = sparks(dice(s), [...s.kips.map((k) => k.genes), egg.a, egg.b]);
    return egg.choices;
  }
  /** Opens an egg. spark: the one of sparksFor that goes in. Gives back who hatched, or null when the home is full. */
  function open(s, id, spark = null) {
    const egg = s.eggs.find((e) => e.id === id);
    if (!egg || isFull(s)) return null;
    const r = dice(s);
    const genes = egg.first ? { looks: egg.a.looks, habits: [...egg.a.habits].sort((a, b) => (b === spark?.v) - (a === spark?.v)) } : child(r, egg.a, egg.b, egg.ties, spark);
    s.eggs = s.eggs.filter((e) => e !== egg);
    const taken = names(s);
    let name = nameFor(r, taken);
    for (let i = 0; i < 40 && taken.has(name); i += 1) name = nameFor(r, taken);
    const k = add(s, { name, genes, room: 'nest', egg: egg.id, ...(!egg.first && { mark: egg.mark, gen: egg.gen, from: egg.from, parents: egg.names }) });
    k.ties = egg.ties;
    // a guest who stayed for an egg goes home
    for (const g of s.kips.filter((o) => o.guest && egg.from.includes(o.id))) g.leaves = true;
    return k;
  }

  // ---------------------------------------------------------------- growing up
  const MEAL = {
    dumpling: { name: 'Dumpling', does: 'Grows bigger', bulk: 1 }, sprout: { name: 'Sprouts', does: 'Stays smaller', bulk: -1 },
    berry: { name: 'Bright berries', does: 'Brighter fur', shade: 1 }, milk: { name: 'Moon milk', does: 'Paler fur', shade: -1 },
    pepper: { name: 'Dream pepper', does: 'Wakes the habit it carries', wakes: true },
  };
  /** How many meals a kid can have now: one for each day since it stopped being a baby. */
  const hungry = (s, k) => (ageOf(s, k) === 'kid' ? Math.max(0, Math.min(MEALS, daysOf(s, k)) - k.meals) : 0);
  /** The three on its tray. The pepper is on it from the second meal on, as long as it can wake something. */
  function tray(s, k) {
    const size = (k.id.charCodeAt(1) + k.meals) % 2 ? 'dumpling' : 'sprout';
    const fur = (k.id.charCodeAt(k.id.length - 1) + k.meals) % 2 ? 'berry' : 'milk';
    return k.meals === 0 ? ['dumpling', 'sprout', fur] : [size, fur, 'pepper'];
  }
  function feed(s, id, meal) {
    const k = s.kips.find((o) => o.id === id);
    const m = MEAL[meal];
    if (!k || !m || !hungry(s, k) || !tray(s, k).includes(meal)) return null;
    k.meals += 1;
    k.bulk = clamp(k.bulk + (m.bulk || 0), -2, 2);
    k.shade = clamp(k.shade + (m.shade || 0), -2, 2);
    if (m.wakes) { const [a, b, c] = k.genes.habits; k.genes = { ...k.genes, habits: [a, c, b] }; return { woke: c, slept: b }; }
    return {};
  }
  /** An elder teaches one of its habits to a kid, once. */
  function teach(s, elder, kid, habit) {
    const [a, b] = [elder, kid].map((id) => s.kips.find((k) => k.id === id));
    if (!a || !b || a.taught || b.learned || ageOf(s, a) !== 'elder' || !['kid', 'baby'].includes(ageOf(s, b)) || !habitsOf(a.genes).includes(habit) || habitsOf(b.genes).includes(habit)) return false;
    a.taught = true; b.learned = habit;
    return true;
  }
  const pupils = (s, k) => (ageOf(s, k) === 'elder' && !k.taught ? s.kips.filter((o) => ['kid', 'baby'].includes(ageOf(s, o)) && !o.learned && habitsOf(k.genes).some((h) => !habitsOf(o.genes).includes(h))) : []);

  // ---------------------------------------------------------------- moving
  /** Out to the Meadow. Two always stay, so there is always a pair. */
  function moveOut(s, id, place = null) {
    const k = s.kips.find((o) => o.id === id);
    if (!k || (!k.guest && !canGo(s, k))) return false;
    s.kips = s.kips.filter((o) => o !== k);
    s.pages.filter((p) => p.by === id).forEach((p) => { p.by = pick(dice(s), s.kips).id; });
    if (s.home === id) s.home = null;
    k.stay = s.day; k.leaves = undefined;
    if (place) k.place = place;
    s.meadow.push(k);
    if (!pairOf(s)) newPair(s);
    return true;
  }
  /** Whether it may go: at least two who can have eggs stay behind. */
  /** The player has read enough of it. */
  const putAway = (s, key) => { s.pages = s.pages.filter((p) => p.key !== key); };
  const canGo = (s, k) => s.kips.filter((o) => o !== k && !o.guest && canPair(s, o)).length >= 2;
  function moveIn(s, id) {
    const k = s.meadow.find((o) => o.id === id);
    if (!k || isFull(s)) return false;
    s.meadow = s.meadow.filter((o) => o !== k);
    k.born = s.day - (k.stay - k.born); // its days go on where they stopped
    delete k.stay; delete k.place;
    k.guest = 0;
    k.room = roomFor(s);
    s.kips.push(k);
    return true;
  }
  function rename(s, id, name) { const k = find(s, id); const clean = String(name || '').replace(/[^\p{L}\p{N} '.]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12); if (!k || !clean) return false; k.name = clean; return true; }

  // ---------------------------------------------------------------- bits
  /** Bits that were spent twice, on two computers at once, are owed (join/kiplings.js): the next ones go there. */
  function earn(s, n) {
    const back = Math.min(s.owe || 0, n);
    if (back === s.owe) delete s.owe; else if (back) s.owe -= back;
    s.bits += n - back;
  }
  const pay = (s, price) => { if (s.bits < price) return false; s.bits -= price; return true; };
  function buyRoom(s, id) { if (s.rooms[id] || !ROOMS[id] || !pay(s, cost(id))) return false; s.rooms[id] = { things: null, wall: 0, floor: 0 }; return true; }
  const buyThing = (s, kind) => Boolean(KINDS[kind]?.price) && pay(s, KINDS[kind].price);
  function buyWear(s, id) { if (!WEAR[id]?.price || !pay(s, WEAR[id].price)) return false; s.closet.push(id); return true; }
  /** Things that are put away wait in the shop, and cost nothing to take out again. */
  const stow = (s, { kind, look, sort, wear }) => { if (kind === 'hat') s.closet.push(wear); else if (KINDS[kind]?.price) s.stored.push({ kind, ...(look && { look }), ...(sort && { sort }) }); else return false; return true; };
  const take = (s, i) => s.stored.splice(i, 1)[0] || null;
  const PAPER = 8; // a new wallpaper or floor
  function paint(s, room, what, n) { const at = s.rooms[room]; if (!at || at[what] === n || !pay(s, n ? PAPER : 0)) return false; at[what] = n; return true; }
  /** Puts something from the closet on it, or takes off what it wears there (id null). */
  function dress(s, id, spot, what) {
    const k = s.kips.find((o) => o.id === id);
    if (!k || (what && (WEAR[what]?.at !== spot || !s.closet.includes(what)))) return false;
    if (k.wear[spot]) s.closet.push(k.wear[spot]);
    if (what) s.closet.splice(s.closet.indexOf(what), 1);
    k.wear[spot] = what || null;
    return true;
  }

  // ---------------------------------------------------------------- moments
  function remember(s, moment) { s.tales += 1; s.moments.unshift({ ...moment, day: s.day }); s.moments.length = Math.min(PHOTOS, s.moments.length); }

  // ---------------------------------------------------------------- the file
  const isGene = (g) => g && typeof g.k === 'string' && (g.k === 'habit' ? HABIT_IDS.includes(g.v) : Boolean(LOOKS[g.k]?.[g.v]));
  const isGenes = (g) => Array.isArray(g?.looks) && g.looks.length === SLOTS.length && g.looks.every((p, i) => Array.isArray(p) && p.length === 2 && p.every((v) => Number.isInteger(v) && LOOKS[SLOTS[i]][v] !== undefined)) && Array.isArray(g.habits) && g.habits.length === 3 && new Set(g.habits).size === 3 && g.habits.every((h) => HABIT_IDS.includes(h));
  /**
   * What was read from a file, made whole: what is missing gets its first value, what makes no sense is left out, and whoever
   * can be saved is saved. Null when it is no burrow at all.
   */
  function restore(data) {
    if (!data || typeof data !== 'object' || !Array.isArray(data.kips)) return null;
    const s = { ...fresh(1), eggs: [], start: null, letters: [], events: [], ...JSON.parse(JSON.stringify(data)) };
    const num = (v, or = 0, max = 1e9) => (Number.isFinite(v) ? clamp(v, 0, max) : or);
    for (const f of ['bits', 'warmth', 'threads', 'sparks', 'news', 'dues', 'day', 'cards', 'ticket', 'clock', 'tales', 'post']) s[f] = num(s[f]);
    if (num(s.owe)) s.owe = num(s.owe); else delete s.owe;
    s.seed = Number.isFinite(s.seed) ? s.seed | 0 : 1; s.v = VERSION;
    for (const f of ['meadow', 'eggs', 'closet', 'letters', 'gaps', 'posts', 'events', 'pages', 'moments', 'wishes', 'stored']) if (!Array.isArray(s[f])) s[f] = [];
    for (const f of ['asked', 'seen', 'ribbons', 'rooms']) if (!s[f] || typeof s[f] !== 'object' || Array.isArray(s[f])) s[f] = {};
    if (!START.includes(s.start)) s.start = null;
    if (data.start === undefined) s.seen.more = true; // who has played before knows where eggs come from
    const ids = new Set();
    const whole = (k) => {
      if (!isGenes(k?.genes) || typeof k.id !== 'string' || ids.has(k.id)) return false;
      ids.add(k.id);
      Object.assign(k, { name: String(k.name || 'Pip').slice(0, 12), born: Number.isFinite(k.born) ? k.born : s.day, meals: num(k.meals, 0, MEALS), bulk: clamp(k.bulk | 0, -2, 2), shade: clamp(k.shade | 0, -2, 2), gen: num(k.gen), guest: num(k.guest), wear: { head: WEAR[k.wear?.head]?.at === 'head' ? k.wear.head : null, neck: WEAR[k.wear?.neck]?.at === 'neck' ? k.wear.neck : null }, learned: HABIT_IDS.includes(k.learned) ? k.learned : null });
      return true;
    };
    s.kips = s.kips.filter(whole);
    s.meadow = s.meadow.filter(whole);
    s.rooms = Object.fromEntries(Object.entries(s.rooms).filter(([id]) => ROOMS[id]).map(([id, o]) => [id, { things: Array.isArray(o?.things) ? o.things.filter((t) => KINDS[t?.kind] && Number.isFinite(t.x) && Number.isFinite(t.y) && (t.kind !== 'hat' || WEAR[t.wear])).slice(0, 60) : null, wall: num(o?.wall, 0, 9), floor: num(o?.floor, 0, 9) }]));
    s.rooms.nest = s.rooms.nest || { things: null, wall: 0, floor: 0 };
    for (const k of s.kips) if (!s.rooms[k.room]) k.room = 'nest';
    s.closet = s.closet.filter((id) => WEAR[id]);
    s.stored = s.stored.filter((t) => KINDS[t?.kind]?.price);
    s.wishes = s.wishes.filter(isGene).slice(0, WISHES);
    s.eggs = s.eggs.filter((e) => isGenes(e?.a) && isGenes(e?.b) && typeof e.id === 'string').map((e) => ({ ...e, ties: (e.ties || []).filter(isGene).slice(0, TIES), from: e.from || [], names: e.names || [], gen: num(e.gen, 1), mark: e.mark || markOf('') }));
    s.pages = s.pages.filter((p) => typeof p?.key === 'string').slice(-PAGES);
    for (const p of s.pages) if (!Number.isFinite(p.day) || p.day > s.day) p.day = s.day;
    s.ids = Math.max(num(s.ids), ...[...ids, ...s.eggs.map((e) => e.id)].map((id) => parseInt(id.slice(1), 10) || 0));
    // nobody left that can go on: strangers move in
    const r = dice(s);
    if (s.start === START[0] && s.kips.length + s.eggs.filter((e) => e.first).length < 2) s.start = null;
    if (!s.kips.length) s.pages = [];
    while (s.start !== START[0] && s.kips.filter((k) => canPair(s, k)).length < 2) add(s, { name: nameFor(r, names(s)), genes: wild(r), room: 'nest', born: s.day - AGES[2][1] });
    for (const p of s.pages) if (!s.kips.some((k) => k.id === p.by)) p.by = s.kips[0].id;
    if (!pairOf(s)) newPair(s);
    if (s.home && !s.kips.some((k) => k.id === s.home)) s.home = null;
    parts.kiplingLetters.mend(s, r, isGene);
    return s;
  }

  const api = { putAway, KEPT, WARM, DAY, TIES, HOME, MEALS, START, settle, WISHES, SOON, PAPER, AGES, MEAL, ROOM_IDS, SIGNS, markOf, dice, fresh, find, daysOf, ageOf, formOf, living, isFull, canPair, pairOf, setPair, canWish, wish, tied, answer, dawn, sparksFor, open, hungry, tray, feed, teach, pupils, moveOut, moveIn, canGo, rename, cost, buyRoom, buyThing, buyWear, paint, dress, remember, restore, add, names, shows, lay, stow, take, nextId, earn };
  parts.kiplingLife = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
