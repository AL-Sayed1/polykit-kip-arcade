// Two computers with one arcade (join.js): nobody gets lost, nothing is there twice, and both computers come to the same.
const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load');
const parts = load();
const { files, storage, about } = require('../join.js');
const { goods, kipKey } = require('../join/kiplings.js');

const Life = parts.kiplingLife;
const Letters = parts.kiplingLetters;
const { ROOM_IDS, KINDS, WEAR } = parts.kiplingRooms;
const copy = (v) => JSON.parse(JSON.stringify(v));
const joined = (base, older, newer) => files['kiplings.json'](copy({ base, older, newer }));
const fresh = (seed) => load.livedIn(parts, seed); // five who live there; Life.fresh is a new one with two eggs
/** Plays n steps of anything a player can do. */
function play(s, r, n, me) {
  s.me = me;
  const any = (list) => list[Math.floor(r() * list.length)];
  for (let i = 0; i < n; i += 1) {
    const what = Math.floor(r() * 16);
    if (Life.settle(s)) continue;
    if (what < 6) Life.answer(s, { deckId: `d${Math.floor(r() * 3)}`, cardId: `c${Math.floor(r() * 400)}`, front: 'f', back: 'b', status: any(['new', 'due', 'learning']), heavy: r() < 0.2 }, r() < 0.8, 1e12 + i * 6e4);
    else if (what === 6 && s.eggs.length) Life.open(s, any(s.eggs).id);
    else if (what === 14 && s.letters.length) Letters.dismiss(s, any(s.letters).id);
    else if (what === 15 && s.gaps.length) Letters.putBack(s, any(s.gaps).pin);
    else if (!s.kips.length) continue;
    else if (what === 7) Life.moveOut(s, any(s.kips).id);
    else if (what === 8 && s.meadow.length) Life.moveIn(s, any(s.meadow).id);
    else if (what === 9) { const id = any(ROOM_IDS); if (Life.buyRoom(s, id)) s.rooms[id].things = null; }
    else if (what === 10) { const kind = any(Object.keys(KINDS).filter((k) => KINDS[k].price)); if (Life.buyThing(s, kind)) s.stored.push({ kind }); }
    else if (what === 11) { Life.buyWear(s, any(Object.keys(WEAR))); }
    else if (what === 12) { const k = any(s.kips); const w = s.closet.find((id) => WEAR[id]); if (w) Life.dress(s, k.id, WEAR[w].at, w); }
    else if (what === 13) { const l = any(s.letters); const k = l && Letters.ready(s, l)[0]; if (k) Letters.send(s, l.id, k.id); else if (s.ticket > 0) Letters.finish(s, any(s.kips).id, 1 + Math.floor(r() * 4)); }
  }
  delete s.me;
  return s;
}
const who = (s) => [...s.kips, ...s.meadow].map(kipKey).sort();
const worth = (s) => s.bits - (s.owe || 0);
const sound = (s) => {
  const ids = [...s.kips, ...s.meadow].map((k) => k.id);
  assert.equal(new Set(ids).size, ids.length, 'every id once');
  assert.equal(new Set(s.eggs.map((e) => e.id)).size, s.eggs.length);
  assert.ok(s.kips.filter((k) => !k.guest).length <= Life.HOME);
  for (const f of ['bits', 'threads', 'sparks', 'warmth', 'day']) assert.ok(Number.isInteger(s[f]) && s[f] >= 0, f);
  for (const p of s.pages) assert.ok(s.kips.some((k) => k.id === p.by));
  // The board: three pins at most, each with one letter or one gap, and no letter there and taken down at once.
  assert.ok(s.letters.length + s.gaps.length <= Letters.LETTERS);
  assert.equal(new Set(s.gaps.map((g) => g.pin)).size, s.gaps.length);
  const mail = [...s.letters, ...s.gaps.map((g) => g.was).filter(Boolean)].map((l) => JSON.stringify([l.from, l.wants, l.gift]));
  assert.equal(new Set(mail).size, mail.length);
  // The introduction: two of the first at most, and none left over once it goes on.
  const first = s.eggs.filter((e) => e.first).length;
  assert.ok(s.start === 'eggs' ? s.kips.length + s.meadow.length + first >= 2 && first <= 2 : first === 0, `${s.start}, ${first} first eggs`);
  const whole = Life.restore(s);
  assert.deepEqual(who(whole).filter((k) => who(s).includes(k)), who(s), 'the game keeps everybody');
};

for (const [name, begin] of [['', fresh], [', from a new burrow on', Life.fresh]]) test(`what both did since they were the same adds up${name}`, () => {
  for (let seed = 1; seed <= 150; seed += 1) {
    const r = Life.dice({ seed: seed * 7919 });
    const base = play(begin(seed), r, Math.floor(r() * 120), 'a');
    const a = play(copy(base), r, Math.floor(r() * 60), 'a');
    const b = play(copy(base), r, Math.floor(r() * 60), 'b');
    const j = joined(base, a, b);
    sound(j);
    assert.deepEqual(joined(base, a, b), j, 'the same every time');
    // Everybody who was born or came on either side is here, and nobody twice.
    const twins = [...a.kips, ...a.meadow, ...b.kips, ...b.meadow].filter((k) => k.egg).map((k) => k.egg);
    const all = new Set([...who(a), ...who(b)]);
    for (const k of who(j)) assert.ok(all.has(k));
    if (new Set(twins).size === twins.length) for (const k of all) if (!who(j).includes(k)) assert.ok([...a.kips, ...b.kips].find((o) => kipKey(o) === k)?.guest, `lost ${k} (seed ${seed})`);
    assert.equal(new Set(who(j)).size, who(j).length);
    // One side did nothing: the other is what counts.
    assert.deepEqual(who(joined(base, base, b)), who(b));
    const [idle, back] = [joined(base, base, b), joined(base, a, base)];
    assert.deepEqual([worth(idle), goods(idle), idle.threads, idle.sparks, idle.warmth, idle.day], [worth(b), goods(b), b.threads, b.sparks, b.warmth, b.day]);
    assert.deepEqual([worth(back), goods(back), back.day], [worth(a), goods(a), a.day]);
    // Joined again with what is already in it, nothing changes.
    const again = joined(a, a, j);
    assert.deepEqual([worth(again), goods(again), who(again)], [worth(j), goods(j), who(j)]);
  }
});

test('coins and things are never made by joining', () => {
  const base = fresh(3);
  base.bits = 100;
  const [a, b] = [copy(base), copy(base)];
  assert.ok(Life.buyRoom(a, 'pond') && Life.buyRoom(b, 'pond'));
  const pond = joined(base, a, b);
  assert.deepEqual([pond.bits, pond.owe, Object.keys(pond.rooms)], [30, undefined, ['nest', 'pond']], 'one room, paid once');
  assert.equal(goods(pond)['thing:duck'], 1);
  // The same bits spent on two different rooms: both are there, and the bits are owed.
  const [c, d] = [copy(base), copy(base)];
  Life.buyRoom(c, 'pond'); Life.buyRoom(d, 'workshop');
  const both = joined(base, c, d);
  assert.deepEqual([both.bits, both.owe, Object.keys(both.rooms)], [0, 70, ['nest', 'pond', 'workshop']]);
  const s = Life.restore(both);
  for (let i = 0; i < 71; i += 1) Life.answer(s, { deckId: 'd', cardId: `x${i}`, status: 'scheduled' }, true, 1e12);
  assert.deepEqual([s.bits, s.owe || 0], [1, 0], 'paid off by the next ones');
  // The same egg opened on both: one of the two comes out.
  const warm = fresh(4);
  for (let i = 0; i < 8; i += 1) Life.answer(warm, { deckId: 'd', cardId: `c${i}`, status: 'scheduled' }, true, 1e12);
  assert.equal(warm.eggs.length, 1);
  const [e, f] = [copy(warm), copy(warm)];
  e.seed = 5; f.seed = 6;
  Life.open(e, e.eggs[0].id); Life.open(f, f.eggs[0].id);
  const nest = joined(warm, e, f);
  assert.deepEqual([nest.kips.length, nest.eggs.length], [6, 0]);
  // Opened on one of them only.
  assert.deepEqual([joined(warm, e, warm), joined(warm, warm, e), joined(null, e, warm)].map((o) => [o.kips.length, o.eggs.length]), [[6, 0], [6, 0], [6, 0]]);
});

test('two that never met', () => {
  // A burrow nobody has done anything in gives way, whichever is newer.
  const long = copy(play(fresh(11), Life.dice({ seed: 5 }), 200, 'a'));
  for (const nobody of [Life.fresh(12), fresh(12)]) assert.deepEqual([joined(null, nobody, long), joined(null, long, nobody)], [long, long]);
  // Two that were both played: everybody comes along, and bits are the higher number.
  const other = copy(play(fresh(13), Life.dice({ seed: 6 }), 200, 'b'));
  const j = joined(null, long, other);
  sound(j);
  assert.deepEqual(who(j), [...who(long), ...who(other)].sort());
  assert.equal(worth(j), Math.max(worth(long), worth(other)));
  assert.equal(j.day, Math.max(long.day, other.day));
  const ages = (s) => Object.fromEntries([...s.kips, ...s.meadow].map((k) => [kipKey(k), Life.ageOf(s, k)]));
  const now = ages(j);
  for (const [k, age] of [...Object.entries(ages(long)), ...Object.entries(ages(other))]) assert.equal(now[k], age, 'nobody gets older by it');
  // The same burrow restored from a copy counts nothing twice.
  const later = play(copy(long), Life.dice({ seed: 9 }), 60, 'a');
  assert.deepEqual([worth(joined(null, long, later)) <= Math.max(worth(long), worth(later)), who(joined(null, long, later)).length], [true, new Set([...who(long), ...who(later)]).size]);
  assert.equal(about.files['kiplings.json'](long), `${long.kips.length} Kiplings, day ${long.day}`);
});

test('the first two eggs on two computers', () => {
  const settle = (s) => { assert.equal(Life.settle(s), true); return s; };
  const crack = (s, i = 0) => { const e = s.eggs.filter((o) => o.first)[i]; Life.open(s, e.id, Life.sparksFor(s, e)[i]); return s; };
  const base = Life.fresh(21);
  // One opened on each: both are out, and the introduction goes on from there.
  const each = joined(base, crack(copy(base), 0), crack(copy(base), 1));
  sound(each);
  assert.deepEqual([each.kips.length, each.eggs.length, each.start], [2, 0, 'eggs']);
  settle(Life.restore(each));
  // Both opened on both: the same two, and their own egg is half warm, not all of it.
  const [a, b] = [copy(base), copy(base)].map((s) => settle(crack(crack(s))));
  b.start = 'cards';
  for (const j of [joined(base, a, b), joined(base, b, a), joined(null, a, b)]) { sound(j); assert.deepEqual([j.kips.length, j.eggs.length, j.start, j.warmth, j.letters.length], [2, 0, 'cards', 4, 3]); }
  // Done on one of them only.
  for (const j of [joined(base, a, base), joined(base, base, a)]) { sound(j); assert.deepEqual([j.kips.length, j.start, j.warmth], [2, 'play', 4]); }
  // Two new ones that never met, one egg opened in each: nobody is lost, and there are not four of them.
  const [c, d] = [crack(Life.fresh(31)), crack(Life.fresh(32))];
  const met = joined(null, c, d);
  sound(met);
  assert.deepEqual([who(met), met.eggs.length], [[...who(c), ...who(d)].sort(), 0]);
  // A new one beside one from before there was an introduction: that is over, and the closed eggs were never anybody's.
  const old = copy(fresh(8)); old.day = 4; delete old.start; delete old.gaps; delete old.post; delete old.seen.more;
  for (const j of [joined(null, old, c), joined(null, c, old)]) { assert.deepEqual([j.kips.length, j.eggs.length, j.start, j.seen.more], [6, 0, null, true]); sound(Life.restore(j)); }
  // Two from before stay what they were.
  assert.equal('start' in joined(null, old, { ...copy(old), bits: 90 }), false);
});

test('letters that were taken down on one computer', () => {
  const key = (l) => l && `${l.from}${JSON.stringify(l.wants)}`;
  const base = fresh(5);
  const [x, y, z] = base.letters;
  const board = (s) => { sound(s); return Letters.pins(Life.restore(s)).map((o) => (o.letter ? key(o.letter) : ['down', key(o.gap.was)])); };
  const down = copy(base); Letters.dismiss(down, y.id);
  const kept = [key(x), ['down', key(y)], key(z)];
  for (const j of [joined(base, down, base), joined(base, base, down)]) assert.deepEqual(board(j), kept);
  const more = copy(base); Letters.dismiss(more, x.id);
  assert.deepEqual(board(joined(base, down, more)), [['down', key(x)], ['down', key(y)], key(z)]);
  // Put up again on one of them.
  for (const j of [joined(down, base, down), joined(down, down, base)]) assert.deepEqual(board(j), base.letters.map(key));
  // Taken down here and answered there: it cannot be put back and answered again.
  const went = copy(base);
  went.letters.splice(1, 1, Letters.write(went, Life.dice(went)));
  assert.deepEqual(joined(base, went, down).gaps, [{ pin: 1, was: null }]);
});

test('ids from before computers had a word of their own', () => {
  const base = fresh(9);
  const warm = (seed) => { const s = copy(base); s.seed = seed; for (let i = 0; i < 8; i += 1) Life.answer(s, { deckId: 'd', cardId: `c${seed}${i}`, status: 'scheduled' }, true, 1e12); Life.open(s, s.eggs[0].id); return s; };
  const [a, b] = [warm(5), warm(6)];
  assert.equal(a.kips.at(-1).egg, b.kips.at(-1).egg, 'two eggs by one id');
  for (const from of [base, null]) { const j = joined(from, a, b); sound(j); assert.equal(j.kips.length, 7, 'both of them are here'); }
});

test('scores', () => {
  const s = parts.stats;
  const store = {};
  parts.store = { get: (k) => (k in store ? copy(store[k]) : null), set: (k, v) => { store[k] = copy(v); } };
  s.recordGameResult('overdue', 500);
  const base = copy(store.arcadeStats);
  s.recordGameResult('overdue', 900, 'hard'); s.saveGamePrefs('overdue', { difficulty: 'hard' });
  const a = copy(store.arcadeStats);
  store.arcadeStats = copy(base);
  s.recordGameResult('overdue', 600); s.recordGameResult('planet_jam', 50); s.recordGameResult('overdue', 20);
  const b = copy(store.arcadeStats);
  store.arcadeStats = storage.arcadeStats(copy({ base, older: a, newer: b }));
  const j = s.loadArcadeStats();
  assert.deepEqual([j.highScores.overdue, j.highScoresByDiff.overdue, j.plays.overdue, j.playsByDiff.overdue, j.plays.planet_jam], [900, { easy: 0, normal: 600, hard: 900 }, 4, { easy: 0, normal: 3, hard: 1 }, 1]);
  assert.equal(j.totalXpEarned, a.totalXpEarned + b.totalXpEarned - base.totalXpEarned);
  assert.equal(j.gamePrefs.overdue.difficulty, 'hard', 'the side that chose');
  const apart = storage.arcadeStats(copy({ base: null, older: a, newer: b }));
  assert.deepEqual([apart.plays.overdue, apart.highScores.overdue, apart.totalXpEarned], [3, 900, Math.max(a.totalXpEarned, b.totalXpEarned)]);
  assert.deepEqual(storage.bounceTips({ base: ['a', 'b'], older: ['a', 'c'], newer: ['a', 'b', 'd'] }), ['a', 'c', 'd']);
  assert.deepEqual(storage.bounceMet({ base: ['moth'], older: ['moth', 'fridge'], newer: ['moth', 'toaster'] }).sort(), ['fridge', 'moth', 'toaster'], 'met on either');
  delete parts.store;
});

test('an open burrow lets in what was played on another computer', async (t) => {
  const { createKeeper } = parts.kiplingKeeper;
  let file = null;
  let say = null;
  const said = [];
  file = copy(fresh(4));
  const store = {
    open: async () => ({ save: file, me: 'wxyz' }), save: async (_t, s) => { file = copy(s); return { success: true }; },
    onArrive: (fn) => { say = fn; return () => { say = null; }; }, held: (_t, ok) => said.push(ok), close: () => said.push('closed'),
  };
  let calm = true;
  let shown = 0;
  const keeper = createKeeper({ store, chance: Life.dice({ seed: 4 }), canTake: () => calm, onArrived: () => { shown += 1; } });
  t.after(() => keeper.close());
  await keeper.load();
  const base = copy(file);
  Life.answer(keeper.s, { deckId: 'd', cardId: 'here', status: 'new' }, true, 1e12);
  keeper.touch();
  calm = false;
  say('hold', keeper.token);
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual([said, file.bits], [[false], base.bits], 'a bad moment');
  calm = true;
  say('hold', 'another window');
  say('hold', keeper.token);
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual([said, file.bits], [[false, true], base.bits + 1], 'it saves what it has first');
  keeper.touch();
  await new Promise((r) => setTimeout(r, 900));
  const quiet = copy(file);
  const there = copy(base);
  for (let i = 0; i < 9; i += 1) Life.answer(there, { deckId: 'd', cardId: `there${i}`, status: 'due' }, true, 1e12);
  file = joined(base, quiet, there);
  say('arrived', keeper.token, copy(file));
  assert.deepEqual([shown, keeper.s.bits, keeper.s.eggs.length, keeper.world('nest').things.filter((o) => o.kind === 'egg').length], [1, base.bits + 10, 1, 2], 'the new egg, beside the one that warms next');
  const kid = Life.open(keeper.s, keeper.s.eggs[0].id);
  assert.deepEqual([kid.id, JSON.stringify(keeper.s).includes('"me"')], [`k${parseInt(kid.id.slice(1), 10)}wxyz`, false]);
  say('arrived', keeper.token, copy(keeper.written()));
  assert.equal(shown, 1, 'nothing new: nobody is moved');
  await keeper.close();
  assert.deepEqual([said.at(-1), say], ['closed', null]);
});
