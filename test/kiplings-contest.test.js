// The Odd Olympics in the addon's window, with every frame drawn: one contest from the board to the prize, and all ten.
const test = require('node:test');
const assert = require('node:assert/strict');
const { openWindow, decks } = require('./night.js');

const inWindow = (name, opts, body) => test(name, async () => {
  const w = await openWindow({ decks: decks(['Four Cards']), ...opts });
  try { await body(w); assert.deepEqual(w.errors(), []); } finally { await w.close(); }
});
const room = (w) => w.inside().room;
const life = (w) => room(w).keeper.s;
const enter = async (w) => { await w.open(); await w.pass(400); w.click('btn-arcade-cabinet-kiplings'); await w.until(() => w.state().scene === 'room' && room(w)?.ready, 'the room'); await w.pass(300); };

inWindow('a contest plays itself, can be helped once, and ends with a prize', {}, async (w) => {
  await enter(w);
  const s = life(w);
  s.ticket = 1;
  w.press('KeyB');
  await w.pass(200);
  w.click('btn-arcade-tab-contests');
  await w.pass(200);
  w.click('btn-arcade-contest');
  await w.pass(200);
  w.click(`btn-arcade-pick-${s.kips[0].id}`);
  await w.pass(200);
  await w.until(() => room(w).mode === 'contest', 'the contest');
  await w.until(() => room(w).contest.phase === 'run', 'the start');
  await w.pass(6000);
  w.press('Space');
  assert.equal(room(w).contest.running.calls, 0, 'it was called once');
  w.press('KeyP');
  const { t } = room(w).contest.running;
  await w.pass(2000);
  assert.equal(room(w).contest.running.t, t, 'the pause holds it');
  w.press('KeyP');
  await w.until(() => room(w).contest?.phase === 'done', 'the end');
  await w.pass(1000);
  const { bits } = s;
  assert.ok(bits > 0);
  w.click('btn-arcade-contest-done');
  await w.pass(500);
  assert.equal(room(w).mode, 'base');
  assert.equal(s.ticket, 0);
});

inWindow('a contest can be skipped, and the cards are one press away in the middle of it: the prize is kept', {}, async (w) => {
  await enter(w);
  const s = life(w);
  for (const [how, go] of [['skipped at the start', () => w.click('btn-arcade-contest-skip')], ['skipped in the run', () => w.click('btn-arcade-contest-skip')], ['left for the cards', () => w.press('KeyC')], ['left by the button', () => w.click('btn-arcade-contest-drill')]]) {
    s.ticket = 1;
    const { bits } = s;
    room(w).startContest(s.kips[0].id);
    await w.pass(200);
    if (how !== 'skipped at the start') await w.until(() => room(w).contest.phase === 'run', 'the start');
    go();
    await w.pass(100);
    assert.equal(s.ticket, 0, how);
    assert.ok(s.bits > bits, `${how}: its bits are there`);
    if (how.startsWith('skipped')) {
      assert.equal(room(w).contest.phase, 'done', how);
      w.press('Escape');
      await w.pass(200);
    } else {
      assert.equal(w.state().scene, 'decks', how);
      await w.until(() => w.$('#btn-arcade-decks-start'), 'the board');
      w.press('Escape');
      await w.pass(300);
    }
    assert.equal(room(w).mode, 'base', how);
  }
});

inWindow('all ten contests are drawn from start to end', {}, async (w) => {
  await enter(w);
  const s = life(w);
  const { EVENT_IDS, TWISTS } = w.win.KipArcadeParts.kiplingOlympics;
  for (const ev of EVENT_IDS) {
    s.ticket = 1;
    s.events[0] = { ...s.events[0], ev, twist: TWISTS[ev][0] };
    room(w).startContest(s.kips[0].id);
    await w.until(() => room(w).contest?.phase === 'done', ev);
    await w.pass(300);
    w.click('btn-arcade-contest-done');
    await w.pass(300);
  }
});
