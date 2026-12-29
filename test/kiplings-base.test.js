// The Kiplings' home in the addon's window, with every frame drawn: all views of the dial, every panel, an egg from the
// first card to its first steps, a contest, a letter, buying, saving and two windows at once.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { openWindow, decks } = require('./night.js');

const inWindow = (name, opts, body) => test(name, async () => {
  const w = await openWindow({ decks: decks(['Four Cards']), ...opts });
  try { await body(w); assert.deepEqual(w.errors(), []); } finally { await w.close(); }
});
const room = (w) => w.inside().room;
const life = (w) => room(w).keeper.s;
const ids = (w) => w.$$('button').map((b) => b.id);
const has = (w, id) => Boolean(w.$(`#${id}`));
/** What is written down in the addon's folder. */
const file = (w) => JSON.parse(fs.readFileSync(path.join(w.h.dataDir, 'kiplings.json'), 'utf8'));
const enter = async (w) => { await w.open(); await w.pass(400); w.click('btn-arcade-cabinet-kiplings'); await w.until(() => w.state().scene === 'room' && room(w)?.ready, 'the room'); await w.pass(300); };
/** Shuts whatever panel is open. */
const shut = async (w) => { for (let i = 0; i < 4 && room(w).base.panel; i += 1) { w.press('Escape'); await w.pass(200); } assert.equal(room(w).base.panel, null, 'no panel is left open'); };

inWindow('the dial goes to all five places, by key and by click, and every one is drawn', {}, async (w) => {
  await enter(w);
  for (const [i, view] of ['meadow', 'home', 'room', 'close', 'genes'].entries()) {
    w.press(`Digit${i + 1}`);
    await w.pass(1200);
    await shut(w);
    assert.equal(room(w).base.view, view);
    await w.pass(1500);
  }
  w.press('Digit3');
  await w.pass(300);
  assert.equal(room(w).base.view, 'room');
});

inWindow('every panel opens, is drawn, and Escape shuts it', {}, async (w) => {
  await enter(w);
  const s = life(w);
  Object.assign(s, { bits: 900, ticket: 1, threads: 3 });
  for (const [key, name] of [['KeyB', 'the board'], ['KeyX', 'the shop']]) {
    w.press(key);
    await w.pass(300);
    assert.ok(room(w).base.panel, name);
    const tabs = ids(w).filter((id) => id.startsWith('btn-arcade-tab-'));
    assert.ok(tabs.length >= 3, `${name} has its pages: ${ids(w)}`);
    for (const id of tabs) { w.click(id); await w.pass(400); }
    await shut(w);
  }
});

/** From the base through the board with the decks into a drill, and on until it is over. know: whether a card is known. */
async function drill(w, { know = () => true, stop = null, set = null } = {}) {
  w.click('btn-arcade-drill');
  await w.until(() => w.state().scene === 'decks' && w.$('#btn-arcade-decks-start') && !w.$('#btn-arcade-decks-start').disabled, 'the board can start');
  if (set) await set();
  w.click('btn-arcade-decks-start');
  await w.pass(600);
  if (w.state().panel === 'warn') w.click('btn-arcade-warn-with');
  await w.until(() => room(w).mode === 'drill' && w.inside().sheet.open, 'the first card');
  const asked = [];
  let last = null;
  for (let i = 0; i < 4000 && room(w).mode === 'drill'; i += 1) {
    const { sheet } = w.inside();
    const { drill: d } = room(w);
    const key = `${d.left}|${sheet.card?.id}`;
    if (sheet.open && sheet.card && key !== last) {
      last = key;
      const right = know(sheet.card, asked.length);
      asked.push({ id: sheet.card.cardId, right });
      await w.pass(400);
      w.answer(right);
      await w.pass(450);
      if (sheet.card?.selfMarked && !sheet.card.addon) w.press(right ? 'Digit3' : 'Digit1'); else w.press('Space');
      await w.pass(100);
      if (stop?.(asked)) return asked;
    } else await w.pass(100);
  }
  assert.equal(room(w).mode, 'base', 'the drill ends at home');
  return asked;
}

inWindow('eight cards that are known warm an egg; it is opened, named, and everything is in the file', { decks: decks() }, async (w) => {
  await enter(w);
  const s = life(w);
  assert.equal(s.kips.length, 5);
  const { bits } = s;
  const asked = await drill(w);
  assert.ok(asked.length >= 8, `ten cards were asked: ${asked.length}`);
  await w.pass(1500);
  assert.equal(s.eggs.length >= 1, true, 'an egg is ready');
  assert.ok(s.bits >= bits + asked.length, 'at least one bit a card');
  assert.equal(s.day, 1, 'ten cards are a day');
  w.click('btn-arcade-egg-ready');
  await w.pass(600);
  if (has(w, 'btn-arcade-spark-0')) { w.click('btn-arcade-spark-0'); await w.pass(300); }
  for (let i = 0; i < 3; i += 1) { w.click('btn-arcade-egg'); await w.pass(400); }
  assert.equal(s.kips.length, 6, 'six live here now');
  await w.pass(1500);
  w.click('btn-arcade-egg-name');
  await w.pass(300);
  const field = w.$('.kip-arcade-field');
  field.focus();
  field.value = 'Mo';
  field.dispatchEvent(new w.win.Event('input', { bubbles: true }));
  w.press('Enter');
  await w.pass(300);
  assert.equal(s.kips.at(-1).name, 'Mo');
  await shut(w);
  await w.pass(1500);
  assert.deepEqual(file(w).kips.map((k) => k.name), Array.from(s.kips, (k) => k.name));
});

inWindow('a miss costs nothing: it comes back after five others, and whoever carries the page celebrates later', { decks: decks() }, async (w) => {
  await enter(w);
  const s = life(w);
  const first = new Set();
  const asked = await drill(w, { know: (card, n) => { if (n === 0) { first.add(card.cardId); return false; } return !first.has(card.cardId); } });
  const at = asked.map((a, i) => (first.has(a.id) ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(at.slice(0, 2), [0, 6], 'five others come in between');
  assert.equal(s.pages.length, 1, 'the page of the one that was never won is carried about');
  await w.pass(1000);
  w.press('Digit3');
  const by = s.pages[0].by;
  room(w).base.open('page', { key: s.pages[0].key });
  await w.pass(500);
  assert.ok(has(w, 'btn-arcade-page-open'), 'Open Card');
  await shut(w);
  const again = await drill(w, { set: async () => { w.click('btn-arcade-opt-cards'); await w.pass(300); w.click('btn-arcade-opt-many'); w.click('btn-arcade-opt-many'); await w.pass(300); } });
  assert.ok(again.length);
  if (!s.pages.length) assert.ok(s.kips.some((k) => k.id === by));
});

inWindow('the whole card of a page is read in the game, which stays open behind it', { decks: decks() }, async (w) => {
  await enter(w);
  const s = life(w);
  const deck = decks()[0];
  const card = deck.cards[0];
  s.pages.push({ key: 'k', by: s.kips[0].id, deckId: deck.id, cardId: card.id, front: 'cut', back: 'cut', note: '' });
  room(w).base.open('page', { key: 'k' });
  await w.pass(300);
  w.click('btn-arcade-page-open');
  await w.pass(300);
  assert.equal(w.state().scene, 'room');
  assert.ok(w.inside().sheet.open, 'the card is up');
  assert.notEqual(w.$('.kip-arcade-question-row').textContent, 'cut', 'all of it, not what the page has room for');
  assert.ok(!w.$('.kip-arcade-question-list button'), 'and nothing on it leads out of the game');
  w.press('Escape');
  await w.pass(300);
  assert.ok(!w.inside().sheet.open);
  assert.equal(room(w).base.panel, 'page', 'back to the page');
  await shut(w);
  assert.equal(w.state().scene, 'room');
});

test('the mouse is a finger on a button, a mark in a field, and an arrow on what cannot be pressed', () => {
  const { over, SHAPES } = require('./load.js')().kiplingMouse;
  const el = (...is) => ({ closest: (list) => (is.some((one) => list.split(', ').includes(one)) ? { disabled: is.includes('off') } : null) });
  assert.equal(over(el('button')), 'finger');
  assert.equal(over(el('button', 'off')), 'arrow');
  assert.equal(over(el('textarea')), 'text');
  assert.equal(over(el('.is-aimed', '.kip-arcade-question')), 'cross');
  assert.equal(over(el('[draggable="true"]', 'button')), 'open');
  assert.equal(over(el('.kip-arcade-question')), 'arrow');
  assert.equal(over(el()), null, 'over the picture the game decides');
  for (const [name, i, x, y] of Object.values(SHAPES)) assert.ok(['cursors', 'hand'].includes(name) && i < 5 && x < 15 && y < 15);
});

inWindow('the painted hand is there only over somebody or something that can be lifted', {}, async (w) => {
  await enter(w);
  const { view } = w.inside().screen;
  const hand = () => view.classList.contains('kip-arcade-has-hand');
  const { world } = room(w);
  const ox = Math.round((w.inside().screen.W - 480) / 2);
  const oy = w.inside().screen.H - 270;
  const to = async (x, y) => { room(w).pointer('move', x + ox, y + oy, {}); await w.pass(50); };
  let [empty, over] = [0, 0];
  for (let y = 30; y < 250; y += 12) for (let x = 20; x < 460; x += 20) {
    await to(x, y);
    const o = world.pick(world.hand.x, world.hand.y);
    if (!o || o.fixed || world.kips.some((k) => k.page)) { assert.equal(hand(), false, `nothing to lift at ${x}, ${y}`); empty += 1; } else over += hand();
  }
  assert.ok(empty > 20 && over > 3, `${empty} empty, ${over} over something`);
  for (const view_ of ['meadow', 'close', 'genes']) { room(w).base.go(view_); await w.pass(150); assert.equal(hand(), false, view_); }
  room(w).base.go('room');
  await w.pass(300);
  w.press('ArrowRight');
  await w.pass(50);
  assert.equal(hand(), true, 'the keys need it to be seen');
  w.press('KeyC');
  await w.pass(200);
  assert.equal(w.state().scene, 'decks');
  assert.equal(hand(), false, 'there is nothing to lift among the decks');
});

inWindow('a page can be put away for good', {}, async (w) => {
  await enter(w);
  const s = life(w);
  s.pages.push({ key: 'k', by: s.kips[0].id, deckId: 'd', cardId: 'c', front: 'a', back: 'b', note: '', day: s.day });
  room(w).base.open('page', { key: 'k' });
  await w.pass(300);
  w.click('btn-arcade-page-done');
  await w.pass(300);
  assert.equal(s.pages.length, 0);
  assert.equal(room(w).base.panel, null);
});

inWindow('the cards are one press away from every view and every panel', {}, async (w) => {
  await enter(w);
  const home = async () => { await w.until(() => w.$('#btn-arcade-decks-start'), 'the board'); w.press('Escape'); await w.pass(300); };
  for (const view of ['meadow', 'home', 'room', 'close', 'genes']) { room(w).base.go(view); await w.pass(100); w.press('KeyC'); assert.equal(w.state().scene, 'decks', view); await home(); }
  for (const id of ['board', 'shop']) { room(w).base.open(id); await w.pass(100); w.click('btn-arcade-drill'); assert.equal(w.state().scene, 'decks', id); await home(); }
  room(w).base.c.who = life(w).kips[0].id;
  room(w).base.open('rename', { id: life(w).kips[0].id });
  await w.pass(200);
  w.$('.kip-arcade-field').focus();
  w.$('.kip-arcade-field').dispatchEvent(Object.assign(new w.win.Event('keydown', { bubbles: true, key: 'c' }), { code: 'KeyC' }));
  assert.equal(w.state().scene, 'room', 'a name may have a c in it');
});

inWindow('one of them is carried from room to room at Home, with every frame drawn', {}, async (w) => {
  await enter(w);
  const s = life(w);
  s.bits = 999;
  room(w).base.go('home');
  await w.pass(400);
  const free = ids(w).find((id) => /^btn-arcade-room-/.test(id) && !w.$(`#${id}`).disabled);
  if (free) w.click(free);
  await w.pass(400);
  const { W, H } = w.inside().screen;
  let held = 0;
  for (let y = 60; y < H - 10; y += 14) for (let x = 40; x < W - 40; x += 16) {
    room(w).pointer('down', x, y, {});
    for (const to of [[x + 12, y], [W / 2, H / 2], [W / 2 - 110, H - 60], [W / 2 + 110, H - 60]]) { room(w).pointer('move', ...to, {}); await w.pass(50); held += 1; }
    room(w).pointer('up', x, y, {});
    if (room(w).base.view !== 'home') { room(w).base.go('home'); await w.pass(50); }
    if (held > 2400) return;
  }
});

inWindow('a frame that goes wrong is not the last one', {}, async (w) => {
  await enter(w);
  const { base } = room(w);
  const { draw } = base;
  const told = [];
  w.win.reportError = (err) => told.push(err.message);
  base.draw = () => { throw new Error('once'); };
  await w.pass(300);
  assert.deepEqual(told, ['once'], 'it is said once');
  base.draw = draw;
  const { t } = room(w).world;
  await w.pass(500);
  assert.ok(room(w).world.t > t, 'and the room goes on');
  delete w.win.reportError;
});

inWindow('the wheel turns the page of a long card, and the dial only where no card is', { decks: decks() }, async (w) => {
  await enter(w);
  const turn = w.wheel;
  const { view } = w.inside().screen;
  assert.equal(room(w).base.view, 'room');
  assert.equal(turn(view, 120), true);
  assert.notEqual(room(w).base.view, 'room', 'without a card it turns the dial');
  await w.pass(400);
  await drill(w, { stop: (asked) => asked.length === 1 });
  await w.until(() => w.inside().sheet.open && w.$('.kip-arcade-question-body'), 'the next card');
  const body = w.$('.kip-arcade-question-body');
  for (const [name, value] of [['scrollHeight', 900], ['clientHeight', 300]]) Object.defineProperty(body, name, { configurable: true, value });
  body.scrollTop = 0;
  assert.equal(turn(body, 120), false, 'on the card nothing gets in its way');
  assert.equal(turn(view, 120), true);
  assert.equal(body.scrollTop, 120, 'beside it the card is turned as well');
});

inWindow('a drill can be left halfway, and what was won stays won', { decks: decks() }, async (w) => {
  await enter(w);
  const s = life(w);
  await drill(w, { stop: (asked) => asked.length === 4 });
  await w.pass(600);
  const { warmth, bits } = s;
  assert.ok(warmth >= 4);
  w.press('Escape');
  await w.pass(200);
  assert.equal(w.state().panel, 'pause');
  w.click('btn-arcade-resume');
  await w.pass(300);
  assert.equal(w.inside().sheet.open, true, 'the card is still there');
  w.press('Escape');
  w.click('btn-arcade-drill-home');
  await w.pass(800);
  assert.equal(room(w).mode, 'base');
  assert.deepEqual([s.warmth, s.bits], [warmth, bits]);
});

/** Somebody grows up, or old. */
const older = (w, k, days) => { k.born = life(w).day - days; room(w).keeper.refreshAll(); };

inWindow('bits buy things, rooms, paint and clothes; what is put away waits in the shop for nothing', {}, async (w) => {
  await enter(w);
  const s = life(w);
  s.bits = 0;
  w.press('KeyX');
  await w.pass(200);
  w.click('btn-arcade-ware-0');
  await w.pass(300);
  assert.equal(s.bits, 0);
  s.bits = 1000;
  const n = room(w).world.things.length;
  w.click('btn-arcade-ware-0');
  await w.pass(1500);
  assert.equal(room(w).world.things.length, n + 1, 'it falls into the room');
  assert.ok(s.bits < 1000);
  await shut(w);
  w.press('KeyX');
  w.click('btn-arcade-tab-rooms');
  w.click('btn-arcade-buy-kitchen');
  await w.pass(3000);
  assert.ok(s.rooms.kitchen, 'the kitchen is open');
  await shut(w);
  w.press('Digit3');
  room(w).base.go('room', { room: 'kitchen' });
  await w.pass(3000);
  assert.equal(room(w).base.room, 'kitchen');
  w.press('KeyX');
  w.click('btn-arcade-tab-paint');
  w.click('btn-arcade-paint-wall-2');
  await w.pass(300);
  w.click('btn-arcade-paint-floor-1');
  await w.pass(300);
  assert.deepEqual([s.rooms.kitchen.wall, s.rooms.kitchen.floor], [2, 1]);
  w.click('btn-arcade-tab-clothes');
  for (let i = 0; i < 12; i += 1) { w.click(`btn-arcade-ware-${i}`); await w.pass(100); }
  assert.ok(s.closet.length >= 10);
  await shut(w);
});

inWindow('one of them from close by: another name, clothes, a meal, a pair and the Meadow', {}, async (w) => {
  await enter(w);
  const s = life(w);
  s.closet.push('beanie', 'cape', 'medal');
  s.kips.forEach((k) => older(w, k, 6));
  w.press('Digit4');
  await w.pass(500);
  const me = () => s.kips.find((k) => k.id === room(w).base.c.who);
  w.click('btn-arcade-close-next');
  await w.pass(300);
  w.click('btn-arcade-close-dress');
  await w.pass(200);
  for (const id of ids(w).filter((x) => x.startsWith('btn-arcade-wear-')).slice(0, 3)) { if (has(w, id)) w.click(id); await w.pass(300); }
  assert.ok(me().wear.head || me().wear.neck, 'it wears something');
  await shut(w);
  w.click('btn-arcade-close-name');
  await w.pass(200);
  const field = w.$('.kip-arcade-field');
  field.focus(); field.value = 'Pip'; field.dispatchEvent(new w.win.Event('input', { bubbles: true }));
  w.click('btn-arcade-name-done');
  await w.pass(200);
  assert.equal(me().name, 'Pip');
  await shut(w);
  if (has(w, 'btn-arcade-close-feed')) { w.click('btn-arcade-close-feed'); await w.pass(300); const before = JSON.stringify(me().meals); w.click('btn-arcade-meal-0'); await w.pass(1500); assert.notEqual(JSON.stringify(me().meals), before, 'it has eaten'); await shut(w); }
  const gone = me().id;
  w.click('btn-arcade-close-meadow');
  await w.pass(600);
  assert.ok(s.meadow.some((k) => k.id === gone), 'it lives in the Meadow');
  assert.equal(s.kips.length, 4);
  await shut(w);
  w.press('Digit1');
  await w.pass(1500);
  w.click(`btn-arcade-away-${gone}`);
  await w.pass(300);
  w.click('btn-arcade-invite');
  await w.pass(600);
  assert.ok(s.kips.some((k) => k.id === gone), 'and comes back when it is asked to');
});

inWindow('wishes are made at the table of genes; a thread ties them in the order they were wished', {}, async (w) => {
  await enter(w);
  const s = life(w);
  w.press('Digit5');
  await w.pass(500);
  s.wishes = []; s.threads = 1;
  room(w).base.refresh();
  const genes = ids(w).filter((id) => id.startsWith('btn-arcade-gene-'));
  assert.ok(genes.length);
  w.click(genes.at(-1));
  await w.pass(300);
  assert.equal(s.wishes.length, 1);
  w.click('btn-arcade-slot-colour');
  await w.pass(300);
  w.click(ids(w).find((id) => id.startsWith('btn-arcade-gene-colour')));
  await w.pass(300);
  assert.equal(s.wishes.length, 2);
  assert.equal(w.win.KipArcadeParts.kiplingLife.tied(s).length, 1);
  w.$('#btn-arcade-slot-ears').dispatchEvent(new w.win.Event('pointerover', { bubbles: true }));
  await w.pass(200);
  assert.ok(ids(w).some((id) => id.startsWith('btn-arcade-gene-colour')), 'the way down to the cards over other parts changes nothing');
  w.click('btn-arcade-parent-1');
  await w.pass(300);
  const others = ids(w).filter((id) => id.startsWith('btn-arcade-pick-'));
  w.click(others.at(-1));
  await w.pass(500);
  await shut(w);
});

inWindow('somebody who fits answers a letter, moves there, and its postcard comes', {}, async (w) => {
  await enter(w);
  const s = life(w);
  const { showing } = w.win.KipArcadeParts.kiplingGenes;
  const k = s.kips[0];
  const { SLOTS } = w.win.KipArcadeParts.kiplingGenes;
  s.letters[0].wants = [{ k: 'habit', v: k.genes.habits[0] }, { k: 'body', v: k.genes.looks[SLOTS.indexOf('body')][0] }];
  s.letters[0].gift = { guest: true };
  assert.ok(showing(k.genes));
  w.press('KeyB');
  await w.pass(300);
  w.click('btn-arcade-letter-0');
  await w.pass(300);
  const id = `btn-arcade-pick-${k.id}`;
  if (has(w, id)) w.click(id);
  await w.pass(1500);
  if (has(w, 'btn-arcade-news-done')) w.click('btn-arcade-news-done');
  await w.pass(500);
  assert.ok(s.meadow.some((o) => o.id === k.id), 'it lives where the letter came from');
  room(w).base.go('meadow');
  await w.pass(300);
  assert.ok(!has(w, `btn-arcade-away-${k.id}`), 'and not in the Meadow');
  room(w).base.go('room');
  assert.ok(s.kips.some((o) => o.guest), 'a guest has come');
  await shut(w);
  w.press('KeyB');
  w.click('btn-arcade-tab-posts');
  await w.pass(500);
  await shut(w);
});

inWindow('a letter is taken down with its cross, and can be put back', {}, async (w) => {
  await enter(w);
  const s = life(w);
  const [first] = s.letters;
  w.press('KeyB');
  await w.pass(300);
  w.click('btn-arcade-letter-away-0');
  await w.pass(300);
  assert.ok(!has(w, 'btn-arcade-letter-0') && !has(w, 'btn-arcade-letter-away-0') && has(w, 'btn-arcade-letter-1'));
  assert.equal(w.doc.activeElement.id, 'btn-arcade-letter-back-0');
  w.click('btn-arcade-letter-back-0');
  await w.pass(300);
  assert.equal(s.letters[0].id, first.id);
  assert.ok(has(w, 'btn-arcade-letter-0'));
  await shut(w);
});

inWindow('a letter does not offer what cannot be done: two grown ones stay at home', {}, async (w) => {
  await enter(w);
  const s = life(w);
  const { SLOTS } = w.win.KipArcadeParts.kiplingGenes;
  s.kips.splice(2);
  const k = s.kips[0];
  s.letters[0].wants = [{ k: 'habit', v: k.genes.habits[0] }, { k: 'body', v: k.genes.looks[SLOTS.indexOf('body')][0] }];
  w.press('KeyB');
  await w.pass(300);
  const b = w.$('#btn-arcade-letter-0');
  assert.equal(b.disabled, true);
  assert.match(b.getAttribute('aria-label') || b.textContent, /Two Must Stay/);
});

inWindow('a chain of habits becomes a photo on the wall', {}, async (w) => {
  await enter(w);
  const { world } = room(w);
  const { snap } = w.win.KipArcadeParts.kiplingMoments;
  room(w).keeper.touch();
  const shot = snap(world, world.kips[0]);
  room(w).base.photo({ title: 'The Great Marble Disaster', text: 'Three habits and one marble.', who: world.kips.slice(0, 2).map((k) => k.name), habits: ['digger', 'hoarder', 'copycat'], shot });
  await w.pass(1500);
  assert.equal(life(w).moments.length, 1);
  await shut(w);
  w.press('KeyB');
  w.click('btn-arcade-tab-photos');
  await w.pass(500);
  w.click('btn-arcade-photo-0');
  await w.pass(500);
  await shut(w);
});

inWindow('the window that opened them last has them, and nothing is written from the other one', {}, async (w) => {
  await enter(w);
  await w.pass(1500);
  const names = Array.from(life(w).kips, (k) => k.name);
  const got = await w.h.app.api.invoke('kiplings:open', 'another window');
  assert.match(got.me, /^[a-z]{4}$/, 'this computer has a word of its own for new ids');
  assert.equal((await w.h.app.api.invoke('kiplings:open', 'another window')).me, got.me, 'and keeps it');
  assert.deepEqual(Array.from(got.save.kips, (k) => k.name), names);
  w.h.emit?.('kiplings:holder', { token: 'another window' });
  await w.pass(500);
  assert.equal(room(w).mode, 'taken');
  assert.ok(has(w, 'btn-arcade-kiplings-here'));
  w.click('btn-arcade-kiplings-here');
  await w.until(() => room(w).mode === 'base', 'they are back');
  assert.deepEqual(Array.from(life(w).kips, (k) => k.name), names);
});
