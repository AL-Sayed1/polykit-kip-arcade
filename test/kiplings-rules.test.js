// The Kiplings' rules, without a window: what children have of their parents, how long wishes take, that no pair is the
// best at everything, that cards are worth the same however they are marked, that a year away costs nothing, and the file.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { livedIn } = require('./load.js');
const parts = require('./load.js')();
const { openWindow, decks } = require('./night.js');

const G = parts.kiplingGenes;
const L = parts.kiplingLife;
const O = parts.kiplingOlympics;
const fresh = (seed) => livedIn(parts, seed);
const { dice } = parts.kiplingWorld;
const same = (a, b) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
const pick = (r, list) => list[Math.floor(r() * list.length)];

/** Every gene is one there is, two for each part, and three habits that differ. */
function whole(genes) {
  assert.equal(genes.looks.length, G.SLOTS.length);
  genes.looks.forEach((pair, i) => { assert.equal(pair.length, 2); for (const v of pair) assert.ok(G.LOOKS[G.SLOTS[i]][v] !== undefined, `${G.SLOTS[i]} ${v}`); });
  assert.equal(new Set(genes.habits).size, 3);
  assert.ok(genes.habits.every((h) => G.HABIT_IDS.includes(h)));
}
/** Any gene one of the two has. */
const anyOf = (r, a, b) => { const p = r() < 0.5 ? a : b; const i = Math.floor(r() * (G.SLOTS.length + 1)); return i === G.SLOTS.length ? { k: 'habit', v: pick(r, p.habits) } : { k: G.SLOTS[i], v: pick(r, p.looks[i]) }; };

test('a thousand generations: every child is whole, comes from its parents, and what is tied shows', () => {
  const r = dice(4);
  let home = Array.from({ length: 6 }, () => G.wild(r));
  for (let n = 0; n < 1000; n += 1) {
    const [a, b] = [home[n % 6], home[(n + 1 + (n % 4)) % 6]];
    const ties = [anyOf(r, a, b)];
    let more = anyOf(r, a, b);
    while (more.k === ties[0].k) more = anyOf(r, a, b);
    ties.push(more);
    const spark = n % 9 === 0 ? G.sparks(r, home)[0] : null;
    const kid = G.child(r, a, b, ties, spark);
    whole(kid);
    for (const g of ties) assert.ok(G.shows(kid, g), `${g.k} ${g.v} is tied and shows`);
    kid.looks.forEach((pair, i) => { for (const v of pair) assert.ok([...a.looks[i], ...b.looks[i]].includes(v) || (spark?.k === G.SLOTS[i] && spark.v === v), 'no look out of nowhere'); });
    if (spark) assert.ok(G.has(kid, spark), 'a spark is in the child');
    home = [...home.slice(1), kid];
  }
});

test('the same seed is the same egg, whenever it is opened', () => {
  const warm = () => { const s = fresh(77); for (let i = 0; i < 8; i += 1) L.answer(s, { deckId: 'd', cardId: `c${i}`, status: 'new', front: '', back: '' }, true, 1e12 + i); return s; };
  const [a, b] = [warm(), warm()];
  assert.equal(a.eggs.length, 1);
  same(L.open(a, a.eggs[0].id), L.open(b, b.eggs[0].id));
});

test('two threads hold in one egg and never more, in the order they were wished', () => {
  const s = fresh(12);
  const [a] = L.pairOf(s);
  for (const g of [{ k: 'habit', v: a.genes.habits[0] }, { k: 'ears', v: a.genes.looks[G.SLOTS.indexOf('ears')][0] }, { k: 'tail', v: a.genes.looks[G.SLOTS.indexOf('tail')][0] }]) assert.equal(L.wish(s, g), 'on');
  s.threads = 9;
  assert.deepEqual(L.tied(s).map((g) => g.k), ['habit', 'ears']);
  for (let i = 0; i < 8; i += 1) L.answer(s, { deckId: 'd', cardId: `c${i}`, status: 'scheduled', front: '', back: '' }, true, 1e12 + i);
  assert.deepEqual(s.eggs[0].ties.map((g) => g.k), ['habit', 'ears']);
  assert.equal(s.threads, 7, 'and only those two are used up');
});

test('wishes come true in one, two or six eggs, as the plan has them', () => {
  const RUNS = 260;
  function eggs(seed, wishes) {
    const r = dice(seed);
    const home = Array.from({ length: 6 }, () => G.wild(r));
    const want = [];
    const from = [...home].sort(() => r() - 0.5);
    for (let i = 0; i < wishes; i += 1) {
      let g;
      do { const n = Math.floor(r() * 9); g = i === 0 ? { k: 'habit', v: pick(r, from[i].habits) } : { k: G.SLOTS[n], v: pick(r, from[i].looks[n]) }; } while (want.some((o) => o.k === g.k));
      want.push(g);
    }
    const score = (k) => want.reduce((n, g) => n + (G.shows(k, g) ? 1 : G.has(k, g) ? 0.5 : 0), 0);
    for (let n = 0; n < 200; n += 1) {
      if (home.some((k) => want.every((g) => G.shows(k, g)))) return n;
      let best = null;
      let most = -1;
      for (let i = 0; i < home.length; i += 1) {
        for (let j = i + 1; j < home.length; j += 1) {
          const v = want.reduce((m, g) => m + Math.max(...[home[i], home[j]].map((k) => (G.shows(k, g) ? 1 : G.has(k, g) ? 0.7 : 0))), 0) + 0.1 * (score(home[i]) + score(home[j]));
          if (v > most) { most = v; best = [home[i], home[j]]; }
        }
      }
      home.push(G.child(r, ...best, want.filter((g) => best.some((k) => G.has(k, g))).slice(0, L.TIES)));
      if (home.length > L.HOME) { home.sort((x, y) => score(y) - score(x)); home.pop(); }
    }
    return 200;
  }
  for (const [wishes, about] of [[2, 1], [3, 2], [4, 6]]) {
    const all = Array.from({ length: RUNS }, (_, i) => eggs(i * 7 + 1, wishes)).sort((a, b) => a - b);
    const middle = all[RUNS >> 1];
    assert.ok(Math.abs(middle - about) <= 1, `${wishes} wishes: ${middle} eggs, not about ${about}`);
  }
});

test('contests: every habit is good for something and bad for something', () => {
  for (const h of G.HABIT_IDS) {
    const worth = O.EVENT_IDS.map((ev) => O.TABLE[h]?.[ev] || 0);
    assert.ok(worth.filter((v) => v > 0).length >= 2, `${h} is good in two events`);
    assert.ok(worth.filter((v) => v < 0).length >= 2, `${h} is bad in two events`);
  }
});

test('contests: no pair of habits wins more than a third of them all', () => {
  const pairs = G.HABIT_IDS.flatMap((a, i) => G.HABIT_IDS.slice(i + 1).map((b) => [a, b]));
  const r = dice(5);
  const one = (q) => ({ name: 'A', genes: { looks: G.SLOTS.map((s) => (s === 'size' ? [1, 1] : [0, 0])), habits: [...q, G.HABIT_IDS.find((h) => !q.includes(h))] } });
  const N = 70;
  const win = pairs.map((q) => O.EVENT_IDS.reduce((sum, ev) => {
    let n = 0;
    for (let i = 0; i < N; i += 1) {
      const c = O.createContest({ ev, twist: null, four: [one(q), one(pick(r, pairs)), one(pick(r, pairs)), one(pick(r, pairs))], r });
      while (!c.over) c.step(0.25);
      if (c.place() === 1) n += 1;
    }
    return sum + n / N / O.EVENT_IDS.length;
  }, 0));
  const best = Math.max(...win);
  assert.ok(best <= 0.35, `${pairs[win.indexOf(best)]} wins ${Math.round(best * 100)}%`);
});

const NOW = 1.8e12;
const cards = (n, status) => Array.from({ length: n }, (_, i) => ({ deckId: 'd', cardId: `${status}${i}`, status, front: 'q', back: 'a', heavy: i % 10 === 0 }));
const wealth = (s) => ({ warmth: s.warmth + s.eggs.length * L.WARM, threads: s.threads, sparks: s.sparks });
/** A drill: each card is answered as `marks` says, and one that was missed comes back until it is won. */
function drill(list, marks) { const s = fresh(9); s.pair = [s.kips[0].id, s.kips[1].id]; const given = { threads: 0, sparks: 0, warmth: 0 }; list.forEach((card, i) => { for (const won of marks(i)) { const got = L.answer(s, card, won, NOW + i * 1000); given.threads += got.thread; given.sparks += got.spark; given.warmth += got.warmth; } }); return given; }

test('the same cards bring the same, whether they are marked honestly, too hard or too kindly', () => {
  const list = [...cards(12, 'due'), ...cards(9, 'new'), ...cards(6, 'learning')];
  const honest = drill(list, (i) => (i % 3 ? [true] : [false, true]));
  same(drill(list, () => [true]), honest);
  same(drill(list, () => [false, false, true]), honest);
  assert.ok(honest.threads === 6 && honest.sparks === 3 && honest.warmth > 27);
});

test('studying ahead of time never brings more than what is due, and the same cards bring threads once', () => {
  const [due, early] = [cards(20, 'due'), cards(20, 'scheduled')].map((list) => drill(list, () => [true]));
  assert.ok(early.warmth <= due.warmth && early.threads === 0 && early.sparks === 0 && due.threads === 6);
  const s = fresh(9);
  for (let round = 0; round < 4; round += 1) for (const card of cards(9, 'due')) L.answer(s, card, true, NOW + round * 600e3);
  assert.equal(s.threads, 3, 'four times the same nine cards are three threads, and they wait as long as nothing is wished');
});

test('a year away: nothing is lost, nobody is older or sad, and nothing is asked for', () => {
  const s = fresh(31);
  for (let i = 0; i < 25; i += 1) L.answer(s, { deckId: 'd', cardId: `c${i}`, status: 'due', front: 'q', back: 'a' }, i % 5 !== 0, NOW + i);
  const before = JSON.parse(JSON.stringify(s));
  const after = L.restore(before);
  same(after, before);
  const YEAR = 365 * 864e5;
  const got = L.answer(after, { deckId: 'd', cardId: 'later', status: 'due', front: 'q', back: 'a' }, true, NOW + YEAR);
  assert.equal(got.warmth, 1);
  for (const k of before.kips) { const now = L.find(after, k.id); assert.equal(L.ageOf(after, now), L.ageOf(before, k)); same([now.genes, now.name, now.wear], [k.genes, k.name, k.wear]); }
  for (const f of ['threads', 'sparks', 'bits']) assert.ok(after[f] >= before[f], f);
  assert.equal(after.pages.length, before.pages.length, 'pages are still carried, and nothing was said about them');
});

test('three hundred days of a burrow: always a pair, always whole, and written down word for word', () => {
  const s = fresh(42);
  const r = dice(8);
  let now = NOW;
  for (let day = 0; day < 300; day += 1) {
    for (let i = 0; i < 10; i += 1) { now += 4e4; L.answer(s, { deckId: `d${day % 3}`, cardId: `c${day}_${i}`, front: 'q', back: 'a', status: pick(r, ['new', 'due', 'learning', 'scheduled']), heavy: r() < 0.1 }, r() < 0.8, now); }
    assert.ok(L.pairOf(s), `day ${day} has a pair`);
    for (const e of [...s.eggs]) {
      if (L.isFull(s)) { const old = s.kips.filter((k) => L.canGo(s, k)).sort((a, b) => a.born - b.born)[0]; if (old) L.moveOut(s, old.id); }
      const kid = L.open(s, e.id, L.sparksFor(s, e)[0] || null);
      if (kid) whole(kid.genes);
    }
    for (const k of s.kips) while (L.hungry(s, k)) L.feed(s, k.id, pick(r, L.tray(s, k)));
    for (const k of s.kips.filter((o) => o.leaves)) L.moveOut(s, k.id);
    if (day % 10 === 0) same(L.restore(s), s);
  }
  assert.ok(s.kips.length <= L.HOME + 2 && s.meadow.length > 50);
});

test('a file that is broken in places keeps everybody who can be saved', () => {
  const s = fresh(6);
  const good = s.kips.map((k) => k.name);
  const bad = JSON.parse(JSON.stringify(s));
  Object.assign(bad, { bits: 'many', warmth: -4, eggs: [{ id: 3 }, null], letters: 'none', rooms: { cellar: {}, nest: { things: [{ kind: 'nothing' }, { kind: 'ball', x: 'here' }] } }, home: 'k99', closet: ['crown of thorns'] });
  bad.kips.push(null, { id: 'k77', genes: { looks: [], habits: [] } }, { ...bad.kips[0] });
  const now = L.restore(bad);
  assert.deepEqual(now.kips.map((k) => k.name), good);
  assert.deepEqual([now.bits, now.warmth, now.eggs.length, now.home, now.closet.length, Object.keys(now.rooms).join()], [0, 0, 0, null, 0, 'nest']);
  assert.equal(now.letters.length, 3);
  for (const nothing of [null, 7, 'text', [], {}, { kips: 'none' }]) assert.equal(L.restore(nothing), null);
});

test('a page is carried until its card is won, and not for ever: whoever is done with a subject sees it put down', () => {
  const s = fresh(dice({ seed: 5 }), NOW);
  const [mine] = cards(1, 'due');
  L.answer(s, { ...mine, cardId: 'old' }, false, NOW);
  const days = (n, from) => { for (let i = 0; i < n * L.DAY; i += 1) L.answer(s, { ...mine, deckId: 'other', cardId: `${from}${i}` }, true, NOW); };
  days(L.KEPT - 1, 'a');
  assert.equal(s.pages.length, 1, 'for a while it is a reminder');
  L.answer(s, { ...mine, cardId: 'old' }, false, NOW);
  days(L.KEPT - 1, 'b');
  assert.equal(s.pages.length, 1, 'missed again, it is carried on');
  days(1, 'c');
  assert.equal(s.pages.length, 0);
  L.answer(s, { ...mine, cardId: 'old' }, false, NOW);
  delete s.pages[0].day;
  assert.equal(L.restore(s).pages[0].day, s.day, 'one from an older file starts to count now');
  L.putAway(s, s.pages[0].key);
  assert.equal(s.pages.length, 0);
});

const inWindow = (name, opts, body) => test(name, async () => {
  const w = await openWindow({ decks: decks(['Four Cards']), ...opts });
  try { await body(w); assert.deepEqual(w.errors(), []); } finally { await w.close(); }
});
const enter = async (w) => { await w.open(); await w.pass(400); w.click('btn-arcade-cabinet-kiplings'); await w.until(() => w.state().scene === 'room' && w.inside().room?.ready, 'the room'); await w.pass(300); };
const copy = path.join(os.tmpdir(), `kip-arcade-copy-${process.pid}.json`);
test.after(() => fs.rmSync(copy, { force: true }));

inWindow('they can be saved as a file and brought back, and a wrong file changes nothing', { dialogs: { save: copy, open: [copy] } }, async (w) => {
  await enter(w);
  const life = () => w.inside().room.keeper.s;
  const menu = async (id) => { w.press('Escape'); await w.pass(200); w.click(id); await w.pass(600); };
  life().bits = 321;
  const names = life().kips.map((k) => k.name);
  await menu('btn-arcade-kiplings-save');
  await w.until(() => fs.existsSync(copy) && !w.state().panel, 'the file, and the room again');
  assert.equal(JSON.parse(fs.readFileSync(copy, 'utf8')).kind, 'kip-arcade-kiplings');
  life().bits = 5;
  life().kips[0].name = 'Somebody';
  await menu('btn-arcade-kiplings-load');
  await w.until(() => w.$('#btn-arcade-ask-yes'), 'the question');
  assert.equal(life().bits, 5, 'nothing happens before the answer');
  w.click('btn-arcade-ask-yes');
  await w.pass(800);
  assert.equal(life().bits, 321);
  assert.deepEqual(life().kips.map((k) => k.name), names);
  fs.writeFileSync(copy, '{"kind":"something else"}');
  await menu('btn-arcade-kiplings-load');
  assert.equal(life().bits, 321);
  assert.equal(w.$('#btn-arcade-ask-yes'), null);
});

inWindow('the arcade can be closed at every step, and it goes on from there', { decks: decks() }, async (w) => {
  const room = () => w.inside().room;
  const life = () => room().keeper.s;
  const file = () => JSON.parse(fs.readFileSync(path.join(w.h.dataDir, 'kiplings.json'), 'utf8'));
  /** Closes everything in the middle of it, and opens it again. */
  const leave = async (what) => {
    const s = life();
    const was = JSON.parse(JSON.stringify([s.kips.map((k) => [k.id, k.name, k.genes]), s.eggs.map((e) => e.id), s.warmth, s.bits, s.threads, s.sparks, s.wishes, s.pages.length, Object.keys(s.rooms), s.ticket]));
    w.h.app.stage.close();
    await w.pass(300);
    const f = file();
    assert.deepEqual([f.kips.map((k) => [k.id, k.name, k.genes]), f.eggs.map((e) => e.id), f.warmth, f.bits, f.threads, f.sparks, f.wishes, f.pages.length, Object.keys(f.rooms), f.ticket], was, what);
    await enter(w);
    assert.equal(room().mode, 'base');
    assert.equal(life().bits, f.bits);
  };
  await enter(w);
  Object.assign(life(), { bits: 300, threads: 2, ticket: 2, warmth: 7 });
  room().keeper.touch();
  await leave('in the room');
  for (const key of ['KeyB', 'KeyX']) { w.press(key); await w.pass(250); await leave(`with a panel open (${key})`); }
  for (const key of ['Digit1', 'Digit2', 'Digit4', 'Digit5']) { w.press(key); await w.pass(150); await leave(`on the way to another view (${key})`); }
  // a question that is open, one that was just won, and the egg that comes of it
  const drill = async () => { w.click('btn-arcade-drill'); await w.until(() => w.state().scene === 'decks' && w.$('#btn-arcade-decks-start') && !w.$('#btn-arcade-decks-start').disabled, 'the board'); w.click('btn-arcade-decks-start'); await w.pass(600); if (w.state().panel === 'warn') w.click('btn-arcade-warn-with'); await w.until(() => room().mode === 'drill' && w.inside().sheet.open, 'a card'); await w.pass(300); };
  await drill();
  await leave('with a question open');
  await drill();
  w.answer(true);
  await w.pass(60);
  if (w.inside().sheet.card?.selfMarked) { await w.pass(400); w.press('Digit3'); await w.pass(60); }
  await leave('right after an answer');
  assert.equal(life().eggs.length, 1, 'the last bit of warmth made an egg');
  room().startContest(life().kips[0].id);
  await w.pass(4000);
  await leave('in the middle of a contest');
  assert.equal(life().ticket, 2, 'a contest that was left can be held again');
});

test('a letter can be taken down and put back; the post brings another one after some cards, one at a time', () => {
  const M = parts.kiplingLetters;
  for (let seed = 1; seed < 30; seed += 1) {
    const s = fresh(seed);
    const [a, b, c] = s.letters;
    let n = 0;
    const card = (won = true) => L.answer(s, { deckId: 'd', cardId: `c${n += 1}`, status: 'due', front: 'q', back: 'a' }, won, 1.8e12 + n);
    const on = () => M.pins(s).map((o) => o.letter?.id ?? o.left);
    assert.equal(M.dismiss(s, 'nobody'), false);
    assert.equal(M.dismiss(s, b.id), true);
    same(on(), [a.id, M.POST, c.id]); // the others stay on their pins
    assert.equal(M.putBack(s, 1), true);
    same(on(), [a.id, b.id, c.id]);
    M.dismiss(s, c.id); M.dismiss(s, a.id);
    same(on(), [M.POST * 2, b.id, M.POST]);
    same(JSON.parse(JSON.stringify(L.restore(JSON.parse(JSON.stringify(s))))), s); // and it is kept like that
    for (let i = 1; i < M.POST; i += 1) assert.equal(card(i % 2 > 0).mail, false, 'a miss counts as well');
    same(on(), [M.POST + 1, b.id, 1]);
    assert.equal(card().mail, true);
    const [, , now] = M.pins(s);
    assert.ok(now.letter && now.letter.id !== c.id && now.letter.from !== c.from, 'somebody else wrote');
    same(on().slice(0, 2), [M.POST, b.id]);
    for (let i = 0; i < 3; i += 1) card();
    L.dawn(s); // another day does not hurry the post
    same(on().slice(0, 2), [M.POST - 3, b.id]);
    M.putBack(s, 0);
    same([on()[0], s.gaps.length, s.post], [a.id, 0, 0]);
    // whoever helps gets another one at once, on the same pin
    const k = s.kips.find((o) => L.canGo(s, o));
    b.wants = [{ k: 'habit', v: k.genes.habits[0] }];
    assert.ok(M.send(s, b.id, k.id));
    same([on()[0], on()[2]], [a.id, now.letter.id]);
    assert.ok(M.pins(s)[1].letter.id !== b.id && s.letters.length === 3);
  }
  const old = JSON.parse(JSON.stringify(fresh(3)));
  delete old.gaps; delete old.post;
  same([L.restore(old).gaps, L.restore(old).post, L.restore(old).letters.length], [[], 0, 3]);
  const odd = L.restore({ ...old, gaps: [{ pin: 7 }, { pin: 1, was: { id: 4 } }, { pin: 1 }, null], post: 400, letters: old.letters.slice(0, 1) });
  same([odd.gaps, odd.letters.length, odd.post], [[{ pin: 1, was: null }], 2, 9]);
});
