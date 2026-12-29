// Kiplings: the notice board. Letters from strangers who wish for somebody, the postcards of those who went, and which
// contests come next. Pure, like life.js: it only changes the state it is given.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { SLOTS, showing, shows, wild, nameFor, strangers, tierOf } = parts.kiplingGenes;
  const { WEAR, CLOTHES } = parts.kiplingRooms;
  const words = parts.kiplingWords;
  const Life = parts.kiplingLife;

  const LETTERS = 3; // pins on the board, one letter on each
  const POST = 10; // answered cards until the post brings a letter for a pin that was cleared; it brings one at a time
  const NEXT = 3; // contests that are known beforehand
  const POSTS = 24;
  const pick = (r, list) => list[Math.floor(r() * list.length)];

  // Who writes: a name, where they are, why they ask. The wish itself is added by the game.
  const WRITERS = [
    { id: 'lighthouse', who: 'Ottoline', at: 'the lighthouse', why: 'Our lighthouse is lonely, and the lamp only talks about ships.' },
    { id: 'bakery', who: 'Baker Crumb', at: 'the night bakery', why: 'Somebody has to keep the buns company until morning.' },
    { id: 'ferry', who: 'Captain Pell', at: 'the river ferry', why: 'It is forty steps from one bank to the other. We need a third passenger.' },
    { id: 'library', who: 'Miss Verso', at: 'the sunken library', why: 'All our readers are fish. They never bring anything back.' },
    { id: 'circus', who: 'The Wobbly Circus', at: 'the big tent', why: 'Our last act retired to grow radishes.' },
    { id: 'post', who: 'Postie Tock', at: 'the hill post office', why: 'The letters are heavy and the hill has not become smaller.' },
    { id: 'orchard', who: 'Granny Russet', at: 'the plum orchard', why: 'The plums fall faster than I can say good morning to them.' },
    { id: 'station', who: 'Station Eleven', at: 'the last railway stop', why: 'A train comes on Tuesdays. The rest of the week is long.' },
    { id: 'observatory', who: 'Doctor Umbra', at: 'the observatory', why: 'I count the stars and somebody should count me.' },
    { id: 'theatre', who: 'The Puddle Theatre', at: 'stage left', why: 'We have a curtain, a trapdoor and no idea what comes next.' },
    { id: 'garage', who: 'Nadir and Bolt', at: 'the moped garage', why: 'We can fix anything but the quiet.' },
    { id: 'inn', who: 'The Sleepy Heron', at: 'the inn on stilts', why: 'Room four sighs at night. We think it wants a guest.' },
    { id: 'market', who: 'Auntie Fennel', at: 'the floating market', why: 'My stall sells umbrellas. It has not rained since spring.' },
    { id: 'clock', who: 'The Clockmender', at: 'the tower with nine clocks', why: 'All nine are right. It is dreadfully dull.' },
    { id: 'reef', who: 'Coral and Son', at: 'the glass boat', why: 'You can see everything down there. Nobody to point at it with.' },
    { id: 'kiosk', who: 'Mister Lozenge', at: 'the kiosk by the pond', why: 'I sell three things and I am out of two.' },
  ];
  // What somebody with this habit writes home. {at}: where it lives now.
  const NEWS = {
    digger: ['There is a tunnel from {at} to the shop now. The shop was surprised.', 'I found a spoon. I found the drawer it belonged to as well, from below.', 'They asked for a cellar. They have six.'],
    glower: ['They switched the lamp off. I do it now.', 'Moths visit. We have a book club.', 'I was happy on Thursday and somebody got a sunburn.'],
    hoarder: ['My pile has a view of the sea now.', 'I have eleven keys. Nobody at {at} knows what they open. I do.', 'Somebody asked for their button back. We are still talking.'],
    copycat: ['They have a very polite dog. I am very polite now.', 'A heron stood on one leg all day. So did I. I won.', 'The new mirror and I do not get along.'],
    sleepwalker: ['I woke up in the pantry again. It was a good pantry.', 'They say I swept the whole of {at} last night. You are welcome, they say.', 'I went to bed here and got up there. The view was nice in between.'],
    floater: ['The brass band came. I saw all of it, from above.', 'They have tied a ribbon to my foot. I am also the weather vane now.', 'A door slammed. I am writing this from the ceiling.'],
    singer: ['The kettle at {at} is in G. We have worked something out.', 'I sing at six. People get up at five to be out by then. So kind.', 'There is an echo here. It is a little flat.'],
    gardener: ['There is moss on the stairs. I put it there.', 'Something grew in my hat. I have a second hat now.', 'We had berries for breakfast. And lunch. And a visitor, for berries.'],
    cook: ['Soup on Monday was good. Soup on Tuesday was Monday.', 'They asked what is in it. I asked if they were happy. They were.', 'I burnt the water, but only once.'],
    stacker: ['All the plates of {at} are in one place now. It is a tall place.', 'The tower fell. It was a better tower afterwards.', 'They wanted the chairs put away. You should see how far up they are.'],
    climber: ['I live on the roof. The roof is fine.', 'There is a taller thing next door. I leave tomorrow.', 'From up here you can see where you live. I waved.'],
    shy: ['Nobody has seen me yet. It is going very well.', 'I said hello to somebody. It was a coat. Still.', 'I danced in the shed. The shed will not tell.'],
  };
  const FIRST = ['I have arrived at {at}. They gave me the good blanket.', 'The way to {at} was long and I liked all of it.', 'This is {at}. I have my own peg.'];

  // ---------------------------------------------------------------- letters
  /** Every gene that somebody at home shows or carries, each once. */
  function around(s) {
    const out = new Map();
    for (const k of s.kips) {
      k.genes.looks.forEach((pair, i) => pair.forEach((v, n) => { const g = { k: SLOTS[i], v }; const id = `${g.k}${v}`; const had = out.get(id); out.set(id, { ...g, shown: (had?.shown || 0) + (n ? 0 : 1), of: [...(had?.of || []), k.id] }); }));
      k.genes.habits.forEach((v, n) => { const had = out.get(`habit${v}`); out.set(`habit${v}`, { k: 'habit', v, shown: (had?.shown || 0) + (n < 2 ? 1 : 0), of: [...(had?.of || []), k.id] }); });
    }
    return [...out.values()];
  }
  /** Things that are worth writing about: a habit, or a look that is one. Nobody writes for "smooth skin" or "no tail". */
  const telling = (g) => g.k === 'habit' || (!['size', 'second'].includes(g.k) && tierOf(g.k, g.v) !== 'n' && !(g.k === 'coat' && g.v === 0));
  const fits = (s, k, letter) => Life.canPair(s, k) && letter.wants.every((g) => shows(k.genes, g));
  /** Who can go to this one now. fits() may be true for more: two grown ones always stay at home. */
  const ready = (s, letter) => s.kips.filter((k) => fits(s, k, letter) && Life.canGo(s, k));
  const near = (k, letter) => letter.wants.filter((g) => shows(k.genes, g)).length;

  function write(s, r) {
    const all = around(s).filter(telling);
    const habits = all.filter((g) => g.k === 'habit');
    const looks = all.filter((g) => g.k !== 'habit');
    const sent = s.posts.filter((p) => p.first).length;
    const many = Math.min(4, 2 + (sent > 1 ? 1 : 0) + (sent > 4 && r() < 0.5 ? 1 : 0)) - (sent > 1 && r() < 0.35 ? 1 : 0);
    const one = pick(r, habits);
    const wants = [{ k: 'habit', v: one.v }];
    for (let i = 0; i < 200 && wants.length < many; i += 1) {
      const g = pick(r, r() < 0.22 ? habits : looks);
      if (!g || wants.some((o) => o.k === g.k && (g.k !== 'habit' || o.v === g.v)) || (g.k === 'habit' && wants.filter((o) => o.k === 'habit').length > 1)) continue;
      // it should take an egg: at first nobody at home has it all
      if (i < 150 && wants.length === many - 1 && s.kips.some((k) => [...wants, g].every((o) => shows(k.genes, o)))) continue;
      wants.push({ k: g.k, v: g.v });
    }
    const busy = new Set([...s.letters, ...s.gaps.map((o) => o.was)].map((l) => l?.from));
    const free = WRITERS.filter((o) => !busy.has(o.id));
    const from = pick(r, free.length ? free : WRITERS).id;
    const roll = r();
    const gift = roll < 0.42 ? { guest: true } : roll < 0.72 ? { wear: pick(r, CLOTHES) } : { bits: 20 + wants.length * 8 };
    return { id: Life.nextId(s, 'l'), from, wants, gift };
  }
  const writer = (id) => WRITERS.find((o) => o.id === id) || WRITERS[0];
  /** "Wanted: somebody who glows, with a curly tail." */
  function ask(letter) {
    const does = letter.wants.filter((g) => g.k === 'habit').map(words.say);
    const looks = letter.wants.filter((g) => g.k !== 'habit').map(words.say);
    return `Wanted: somebody${does.length ? ` who ${words.list(does)}` : ''}${looks.length ? `${does.length ? ', with' : ' with'} ${words.list(looks)}` : ''}.`;
  }

  /** Lets somebody go to whoever wrote. They stay in the family tree and write postcards. */
  function send(s, letterId, id, r = Life.dice(s)) {
    const letter = s.letters.find((l) => l.id === letterId);
    const k = s.kips.find((o) => o.id === id);
    if (!letter || !k || !fits(s, k, letter) || !Life.moveOut(s, id, letter.from)) return null;
    const at = s.letters.indexOf(letter);
    s.letters.splice(at, 1);
    const { gift } = letter;
    const got = { ...gift, who: k.name, at: writer(letter.from).at, bitsMore: 6 };
    Life.earn(s, 6 + (gift.bits || 0));
    if (gift.wear) s.closet.push(gift.wear);
    if (gift.guest) got.guest = invite(s, r, letter.from);
    post(s, k, pick(r, FIRST), { first: true });
    s.letters.splice(at, 0, write(s, r)); // whoever helps gets the next one at once, on the same pin
    fill(s, r);
    return got;
  }
  /** Somebody from outside who stays for one egg: it brings a habit and a look that nobody at home has, if there are any. */
  function invite(s, r, from) {
    const known = new Set(around(s).filter((g) => g.k === 'habit').map((g) => g.v));
    const news = parts.kiplingGenes.HABIT_IDS.filter((h) => !known.has(h));
    let genes = null;
    for (let i = 0; i < 60; i += 1) { genes = wild(r, { habits: news.length ? [pick(r, news)] : [] }); if (parts.kiplingGenes.special(genes).length) break; }
    return Life.add(s, { name: nameFor(r, Life.names(s)), genes, born: s.day - 5, guest: 1, came: from });
  }
  // ---------------------------------------------------------------- letters that are taken down
  /** What is on each pin, from left to right: { letter }, or { gap, left } with the cards until the post comes there. */
  function pins(s) {
    const rest = [...s.letters];
    return Array.from({ length: LETTERS }, (_, pin) => {
      const at = s.gaps.findIndex((o) => o.pin === pin);
      return at < 0 ? { letter: rest.shift() || null } : { gap: s.gaps[at], left: POST * (at + 1) - s.post };
    });
  }
  const spotOf = (s, pin) => pin - s.gaps.filter((o) => o.pin < pin).length; // where a letter on this pin is in the list
  /** Takes a letter down. Its pin stays empty until enough cards are answered, and it can be put back until then. */
  function dismiss(s, letterId) {
    const pin = pins(s).findIndex((o) => o.letter?.id === letterId);
    if (pin < 0) return false;
    const [was] = s.letters.splice(spotOf(s, pin), 1);
    if (!s.gaps.length) s.post = 0;
    s.gaps.push({ pin, was });
    return true;
  }
  function putBack(s, pin) {
    const at = s.gaps.findIndex((o) => o.pin === pin && o.was);
    if (at < 0) return false;
    const [{ was }] = s.gaps.splice(at, 1);
    s.letters.splice(spotOf(s, pin), 0, was);
    if (!at) s.post = 0; // the post was on its way with that one
    return true;
  }
  /** One card was answered. Gives back the letter the post has brought, if it has. */
  function postman(s, r = Life.dice(s)) {
    if (!s.gaps.length || (s.post += 1) < POST) return null;
    s.post = 0;
    const letter = write(s, r);
    const { pin } = s.gaps.shift();
    s.letters.splice(spotOf(s, pin), 0, letter);
    return letter;
  }
  function post(s, k, text, more = {}) { s.posts.unshift({ who: k.id, name: k.name, from: k.place, text: text.replace(/\{at\}/g, writer(k.place).at), day: s.day, read: false, ...more }); s.posts.length = Math.min(POSTS, s.posts.length); }

  // ---------------------------------------------------------------- the contests that are next
  function fill(s, r) {
    if (s.start === 'eggs') return; // nobody lives here yet
    while (s.letters.length + s.gaps.length < LETTERS) s.letters.push(write(s, r));
    const { EVENT_IDS, TWISTS } = parts.kiplingOlympics;
    while (s.events.length < NEXT) {
      const free = EVENT_IDS.filter((e) => !s.events.some((o) => o.ev === e) && s.lastEvent !== e);
      const ev = pick(r, free);
      s.events.push({ ev, twist: pick(r, TWISTS[ev]), seed: Math.floor(r() * 2 ** 31) });
    }
  }
  /** After loading: letters and contests that make no sense are replaced. */
  function mend(s, r, isGene) {
    const { EVENTS, TWISTS } = parts.kiplingOlympics;
    const sound = (l) => typeof l?.id === 'string' && Array.isArray(l.wants) && l.wants.length > 0 && l.wants.every(isGene) && Boolean(l.gift);
    s.letters = s.letters.filter(sound).slice(0, LETTERS);
    const taken = new Set();
    s.gaps = s.gaps.filter((o) => Number.isInteger(o?.pin) && o.pin >= 0 && o.pin < LETTERS && !taken.has(o.pin) && taken.add(o.pin)).slice(0, LETTERS - s.letters.length)
      .map(({ pin, was }) => ({ pin, was: sound(was) ? was : null }));
    s.post = s.gaps.length ? Math.min(s.post, POST - 1) : 0;
    s.events = s.events.filter((e) => EVENTS[e?.ev] && Number.isFinite(e.seed)).map((e) => ({ ...e, twist: TWISTS[e.ev].find((t) => t.id === e.twist?.id) || TWISTS[e.ev][0] })).slice(0, NEXT);
    s.posts = s.posts.filter((p) => p && typeof p.text === 'string').slice(0, POSTS);
    fill(s, r);
  }
  /** The three strangers of a contest: always the same for the same contest. */
  const rivals = (event) => strangers(Life.dice({ seed: event.seed }), 3);
  /** What a contest brings. place: 1 to 4. */
  function finish(s, id, place, r = Life.dice(s)) {
    const e = s.events.shift();
    if (!e) return null;
    s.lastEvent = e.ev;
    s.ticket = Math.max(0, s.ticket - 1);
    const k = s.kips.find((o) => o.id === id);
    const got = { bits: [14, 8, 5, 3][place - 1], wear: null };
    Life.earn(s, got.bits);
    if (place === 1) {
      s.ribbons[e.ev] = (s.ribbons[e.ev] || 0) + 1;
      if (k) k.ribbons = [...(k.ribbons || []), e.ev].slice(-20);
      if (r() < 0.55) { got.wear = r() < 0.3 ? pick(r, ['laurel', 'medal']) : pick(r, CLOTHES); s.closet.push(got.wear); }
    }
    fill(s, r);
    return got;
  }

  /** Another day: whoever lives elsewhere may write. */
  function dawn(s, r) {
    fill(s, r);
    const away = s.meadow.filter((k) => k.place && !s.posts.some((p) => p.who === k.id && s.day - p.day < 3));
    if (away.length && r() < 0.6) { const k = pick(r, away); const own = NEWS[pick(r, parts.kiplingGenes.habitsOf(k.genes))].filter((t) => !s.posts.some((p) => p.who === k.id && p.text === t.replace(/\{at\}/g, writer(k.place).at))); if (own.length) post(s, k, pick(r, own)); }
  }

  const api = { LETTERS, NEXT, WRITERS, NEWS, writer, ask, fits, ready, near, write, send, pins, dismiss, putBack, postman, POST, invite, fill, mend, rivals, finish, dawn, around, showing, WEAR };
  parts.kiplingLetters = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
