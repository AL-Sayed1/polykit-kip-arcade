// The first afternoon with the Kiplings: a burrow with two eggs and nobody else, Kip who shows a new player around, and
// that none of it stands between the player and the cards. The rules first, then in the addon's window with every frame drawn.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const load = require('./load.js');
const { openWindow, decks } = require('./night.js');

const parts = load();
const { kiplingLife: L, kiplingGenes: G, kiplingWelcome, kiplingPanels, text } = parts;
const plain = (o) => JSON.parse(JSON.stringify(o));
const right = (s, n, from = 0) => { let eggs = 0; for (let i = 0; i < n; i += 1) eggs += Boolean(L.answer(s, { deckId: 'd', cardId: `c${from + i}`, status: 'due', front: 'q', back: 'a' }, true, 1.8e12 + i).egg); return eggs; };

test('a new burrow has two eggs and nobody else, and the player decides what is in them', () => {
  for (let seed = 1; seed < 60; seed += 1) {
    const s = L.fresh(seed);
    assert.deepEqual([s.kips.length, s.eggs.length, s.start, s.letters.length], [0, 2, 'eggs', 0]);
    const all = s.eggs.map((e) => L.sparksFor(s, e).map((g) => g.v));
    assert.deepEqual(all.flat().sort(), [...G.STARTERS].sort(), 'the first six habits are all there, each in one egg');
    const [first, second] = [...s.eggs];
    const one = L.open(s, first.id, { k: 'habit', v: all[0][2] });
    assert.equal(one.genes.habits[0], all[0][2], 'what was chosen comes first');
    assert.deepEqual([...one.genes.habits].sort(), [...all[0]].sort());
    assert.equal(L.ageOf(s, one), 'baby');
    assert.equal(L.settle(s), false, 'the other one is still closed');
    L.open(s, second.id, { k: 'habit', v: all[1][0] });
    assert.equal(L.settle(s), true);
    assert.ok(s.kips.every((k) => L.ageOf(s, k) === 'grown') && L.pairOf(s), 'they are grown, and a pair');
    assert.deepEqual([s.warmth, s.eggs.length, s.start, s.letters.length], [L.WARM / 2, 0, 'play', 3]);
    assert.equal(right(s, 4), 1, 'four more cards and the first egg of their own is there');
  }
});

test('cards that are played before the eggs are opened are not lost, and nothing breaks', () => {
  const s = L.fresh(4);
  assert.equal(right(s, 26), 0, 'without parents there is no egg');
  L.answer(s, { deckId: 'd', cardId: 'missed', status: 'due', front: 'q', back: 'a' }, false, 1.8e12);
  assert.equal(s.pages.length, 0, 'nobody is there to carry a page');
  assert.equal(s.warmth, 26);
  for (const e of [...s.eggs]) L.open(s, e.id, L.sparksFor(s, e)[0]);
  L.settle(s);
  assert.equal(s.eggs.length, 1, 'it can be opened at once');
  assert.equal(s.warmth, 26 + 4 - 8);
  assert.ok(s.kips.every((k) => L.ageOf(s, k) === 'grown'));
});

test('the file keeps how far they have come, and older ones are never led through it again', () => {
  const s = L.fresh(9);
  assert.deepEqual(plain(L.restore(plain(s))), plain(s));
  L.open(s, s.eggs[0].id);
  assert.deepEqual(plain(L.restore(plain(s))), plain(s), 'one hatched, one to go');
  L.open(s, s.eggs[0].id);
  L.settle(s);
  for (const at of ['play', 'next', 'cards', null]) { s.start = at; assert.deepEqual(plain(L.restore(plain(s))), plain(s)); }
  const old = plain(load.livedIn(parts, 5));
  delete old.start; old.seen = {};
  const now = L.restore(old);
  assert.deepEqual([now.start, now.kips.length, now.seen.more], [null, 5, true]);
  const lost = L.restore({ ...plain(L.fresh(3)), eggs: [] });
  assert.ok(L.pairOf(lost) && lost.start === null, 'without the eggs strangers move in, as before');
});

test('what Kip says fits his bubble, and the ways to more Kiplings fit their panel', () => {
  for (const [id, line] of Object.entries(kiplingWelcome.SAY)) {
    const rows = text.wrap(line.replace('{n}', '4'), 116);
    assert.ok(rows.length <= 4, `${id}: ${rows.length} rows`);
    for (const r of rows) assert.ok(text.width(r) <= 116, r);
  }
  for (const [, name, about] of kiplingPanels.WAYS) { assert.ok(text.width(name) <= 230, name); assert.ok(text.width(about, 's') <= 236, `${about}: ${text.width(about, 's')}`); }
});

// ---------------------------------------------------------------- in the window
const inWindow = (name, opts, body) => test(name, async () => {
  const w = await openWindow({ decks: decks(['Four Cards']), burrow: false, ...opts });
  try { await body(w); assert.deepEqual(w.errors(), []); } finally { await w.close(); }
});
const room = (w) => w.inside().room;
const life = (w) => room(w).keeper.s;
const has = (w, id) => Boolean(w.$(`#${id}`));
const live = (w) => w.$('#kip-arcade-live').textContent;
const file = (w) => JSON.parse(fs.readFileSync(path.join(w.h.dataDir, 'kiplings.json'), 'utf8'));
const enter = async (w) => { await w.open(); await w.pass(400); w.click('btn-arcade-cabinet-kiplings'); await w.until(() => w.state().scene === 'room' && room(w)?.ready, 'the room'); await w.pass(900); };
const hatch = async (w, n = 0) => {
  w.click('btn-arcade-welcome-open');
  await w.pass(300);
  w.click(`btn-arcade-spark-${n}`);
  for (let i = 0; i < 3; i += 1) { w.click('btn-arcade-egg'); await w.pass(300); }
  await w.pass(600);
  w.click('btn-arcade-egg-done');
  await w.pass(300);
};

inWindow('a new player hatches both, is shown around, and the game is theirs', {}, async (w) => {
  await enter(w);
  assert.equal(life(w).kips.length, 0);
  assert.match(live(w), /Two eggs/);
  for (const id of ['btn-arcade-board', 'btn-arcade-shop', 'btn-arcade-dial-genes', 'btn-arcade-egg-ready']) assert.equal(has(w, id), false, `${id} can wait`);
  for (const key of ['Digit1', 'Digit5', 'KeyB', 'KeyX', 'PageDown', 'KeyF', 'KeyQ', 'Tab', 'Space']) { w.press(key); await w.pass(100); }
  assert.deepEqual([room(w).base.view, room(w).base.panel], ['room', null], 'there is nothing to turn the dial to yet');
  await hatch(w, 1);
  assert.equal(life(w).kips.length, 1);
  await w.pass(1000);
  assert.match(live(w), /One more/);
  // the keys do it, too
  w.press('Enter');
  await w.pass(300);
  assert.equal(room(w).base.panel, 'egg');
  w.press('Escape');
  await w.pass(300);
  await hatch(w, 0);
  await w.until(() => life(w).start === 'play', 'both are grown');
  assert.ok(life(w).kips.every((k) => L.ageOf(life(w), k) === 'grown'));
  await w.pass(300);
  assert.ok(has(w, 'btn-arcade-board') && has(w, 'btn-arcade-dial-genes'), 'everything is open now');
  w.click('btn-arcade-welcome-next');
  await w.pass(200);
  assert.match(live(w), /theirs/);
  w.click('btn-arcade-welcome-next');
  await w.pass(200);
  assert.match(live(w), /4 more/);
  w.click('btn-arcade-welcome-skip');
  await w.pass(5000);
  assert.equal(life(w).start, null);
  assert.equal(w.$$('button').some((b) => b.id.startsWith('btn-arcade-welcome')), false, 'Kip has gone upstairs');
  await w.pass(1500);
  assert.equal(file(w).start, null);
});

inWindow('the introduction goes on where it was left', {}, async (w) => {
  await enter(w);
  const again = async () => { await w.pass(900); w.h.app.stage.close(); await w.pass(400); await enter(w); };
  await again();
  assert.equal(life(w).eggs.length, 2);
  await hatch(w);
  const [{ name }] = life(w).kips;
  await again();
  assert.deepEqual([life(w).kips[0].name, life(w).eggs.length, life(w).start], [name, 1, 'eggs']);
  await hatch(w);
  await w.until(() => life(w).start === 'play', 'both are grown');
  w.click('btn-arcade-welcome-next');
  await again();
  assert.equal(life(w).start, 'next');
  assert.match(live(w), /theirs/);
});

/** From the room to the first card; then `n` right answers, and home. */
const drill = async (w, press, n) => {
  press();
  await w.until(() => w.state().scene === 'decks' && w.$('#btn-arcade-decks-start') && !w.$('#btn-arcade-decks-start').disabled, 'the board can start');
  w.click('btn-arcade-decks-start');
  await w.pass(600);
  if (w.state().panel === 'warn') w.click('btn-arcade-warn-with');
  await w.until(() => room(w).mode === 'drill' && w.inside().sheet.open, 'the first card');
  for (let i = 0; i < n; i += 1) {
    await w.pass(400);
    const { card } = w.inside().sheet;
    w.answer(true);
    await w.pass(450);
    if (card?.selfMarked && !card.addon) w.press('Digit3'); else w.press('Space');
    await w.pass(600);
  }
  if (room(w).mode === 'drill') { w.press('Escape'); await w.pass(200); w.click('btn-arcade-drill-home'); }
  await w.until(() => room(w).mode === 'base', 'home');
  await w.pass(1200);
};

inWindow('the cards are there from the first moment on, and the eggs wait', { decks: decks() }, async (w) => {
  await enter(w);
  await drill(w, () => w.press('KeyC'), 3);
  assert.deepEqual([life(w).start, life(w).eggs.length, life(w).kips.length], ['eggs', 2, 0]);
  assert.ok(life(w).warmth >= 3);
  assert.ok(has(w, 'btn-arcade-welcome-open'), 'Kip is still beside them');
  await hatch(w);
  await hatch(w);
  await w.until(() => life(w).start === 'play', 'both are grown');
  assert.ok(life(w).warmth >= 7 || life(w).eggs.length);
});

inWindow('the first egg of their own cards is opened, and then it is told how to get more', { decks: decks() }, async (w) => {
  await enter(w);
  await hatch(w); await hatch(w);
  await w.until(() => life(w).start === 'play', 'both are grown');
  w.click('btn-arcade-welcome-next'); await w.pass(100);
  w.click('btn-arcade-welcome-next'); await w.pass(100);
  await drill(w, () => w.click('btn-arcade-welcome-cards'), 4);
  assert.equal(life(w).start, null, 'whoever has found the cards has seen it all');
  assert.equal(life(w).eggs.length, 1);
  assert.equal(room(w).base.panel, null);
  // the egg in the straw opens under the hand, too
  const egg = room(w).keeper.world('nest').things.find((t) => t.egg === life(w).eggs[0].id);
  await w.until(() => { if (!room(w).base.panel) { room(w).base.touch.pointer('down', egg.x, egg.y - 8); room(w).base.touch.pointer('up', egg.x, egg.y - 8); } return room(w).base.panel === 'egg'; }, 'the egg', 20000); // somebody may stand in front of it
  await w.pass(300);
  if (has(w, 'btn-arcade-spark-0')) w.click('btn-arcade-spark-0');
  for (let i = 0; i < 3; i += 1) { w.click('btn-arcade-egg'); await w.pass(300); }
  w.click('btn-arcade-egg-done');
  await w.pass(400);
  assert.equal(room(w).base.panel, 'more');
  w.click('btn-arcade-more-done');
  await w.pass(1500);
  assert.equal(room(w).base.panel, null, 'once');
  w.press('Escape');
  await w.pass(200);
  w.click('btn-arcade-kiplings-more');
  await w.pass(300);
  assert.equal(room(w).base.panel, 'more', 'and in the pause menu whenever it is wanted');
});
