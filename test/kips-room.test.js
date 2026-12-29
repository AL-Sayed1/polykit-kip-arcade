// What the arcade brings into Kip's own room (app/kipsRoom.js): the Kipling on his desk, as a picture his room takes.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const parts = require('./load.js')();
const { openWindow, decks } = require('./night.js');

const { wild } = parts.kiplingGenes;
const { WEAR, WEAR_IDS } = parts.kiplingRooms;
const { picture } = parts.kiplingOnDesk;
const wears = (at) => [null, ...WEAR_IDS.filter((id) => WEAR[id].at === at)];

test('any Kipling, in any clothes and at any age, fits on his desk', () => {
  const r = parts.kiplingWorld.dice(11);
  for (let n = 0; n < 160; n += 1) {
    const [heads, necks] = [wears('head'), wears('neck')];
    const kip = { id: `k${n}`, genes: wild(r, {}), form: { age: ['baby', 'kid', 'grown', 'elder'][n % 4], bulk: (n % 5) - 2, shade: (n % 3) - 1 }, wear: { head: heads[n % heads.length], neck: necks[n % necks.length] } };
    const p = picture(kip);
    assert.ok(p.width <= 48 && p.height <= 48 && p.width > 10 && p.height > 10, `${p.width} x ${p.height}`);
    const keys = Object.keys(p.colors);
    assert.ok(keys.length <= 32 && keys.every((k) => k.length === 1 && k !== '.' && /^#[0-9a-f]{6}$/.test(p.colors[k])));
    assert.ok(p.frames.length <= 24);
    for (const f of p.frames) { const rows = f.split('\n'); assert.equal(rows.length, p.height); assert.ok(rows.every((row) => row.length === p.width && [...row].every((k) => k === '.' || p.colors[k]))); }
    for (const list of [p.loop, p.night, p.pressed]) assert.ok(list.length <= 64 && list.every((i) => p.frames[i]));
    assert.ok(new Set(p.loop.map((i) => p.frames[i])).size > 3, 'it moves');
    assert.ok(p.night.every((i) => !p.loop.includes(i)), 'at night it sleeps');
    // it stands on the desk in every moment but when it hops: some moment touches the lowest row
    assert.ok(p.frames.some((f) => /[^.]/.test(f.split('\n').at(-1))));
  }
});

const pieces = (w) => w.h.app.kipCosmetics;
const piece = (w, id) => pieces(w).find((p) => p.id === `kip-arcade:${id}`);
const room = (w) => w.inside().room;
const inWindow = (name, opts, body) => test(name, async () => {
  const w = await openWindow({ decks: decks(['Four Cards']), ...opts });
  try { await body(w); assert.deepEqual(w.errors(), []); } finally { await w.close(); }
});
const enter = async (w) => { await w.open(); await w.pass(400); w.click('btn-arcade-cabinet-kiplings'); await w.until(() => w.state().scene === 'room' && room(w)?.ready, 'the room'); await w.pass(300); };

inWindow('nothing of his changes until one is sent to him', {}, async (w) => {
  await enter(w);
  assert.deepEqual([...pieces(w)], []);
});

inWindow('one of them goes to his desk, changes with its name and clothes, and comes back', {}, async (w) => {
  await enter(w);
  const { keeper } = room(w);
  const { s } = keeper;
  assert.equal(piece(w, 'kipling'), undefined);
  w.press('Digit4');
  await w.pass(1200);
  w.click('btn-arcade-close-home');
  await w.pass(200);
  const k = s.kips.find((o) => o.id === s.home);
  assert.ok(k);
  assert.equal(piece(w, 'kipling').name, k.name);
  assert.equal(piece(w, 'kipling').spot, 'desk');
  const before = piece(w, 'kipling').picture.frames[0];
  parts.kiplingLife.rename(s, k.id, 'Biscuit');
  keeper.whereIs(k.id).k.wear.head = 'laurel';
  keeper.touch();
  w.h.app.stage.close(); // what was changed is seen once the arcade is left
  await w.pass(4000);
  assert.equal(piece(w, 'kipling').name, 'Biscuit');
  assert.notEqual(piece(w, 'kipling').picture.frames[0], before);
  await enter(w);
  w.press('Digit4');
  await w.pass(1200);
  w.click('btn-arcade-close-home');
  await w.pass(200);
  assert.equal(room(w).keeper.s.home, null);
  assert.equal(piece(w, 'kipling'), undefined);
});

test('an older PolyKit, which cannot take cosmetics, still plays everything', () => {
  const win = {};
  new Function('window', fs.readFileSync(path.join(__dirname, '..', 'app', 'kipsRoom.js'), 'utf8'))(win);
  const kip = win.KipArcadeKipsRoom({ kip: {}, storage: {} }, parts);
  assert.equal(kip.can, false);
  const s = require('./load.js').livedIn(parts, 3);
  s.home = s.kips[0].id;
  assert.doesNotThrow(() => { kip.changed(s); kip.changed(null); });
});
