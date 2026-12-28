// The Kiplings' room in the addon's window: the way in from the study hall, with every frame drawn, the pause, and that
// everybody is where they were when the player comes back.
const test = require('node:test');
const assert = require('node:assert/strict');
const { openWindow, decks } = require('./night.js');

/** Runs `body` in a window of its own, and looks for errors and for things drawn at no place afterwards. */
const inWindow = (name, opts, body) => test(name, async () => {
  const w = await openWindow({ decks: decks(['Four Cards']), ...opts });
  try { await body(w); assert.deepEqual(w.errors(), []); } finally { await w.close(); }
});
const enter = async (w) => { await w.open(); await w.pass(400); w.click('btn-arcade-cabinet-kiplings'); await w.until(() => w.state().scene === 'room' && w.inside().room?.ready, 'the room'); };
const names = (w) => w.inside().room.world.kips.map((k) => k.name);

inWindow('the study hall has two cabinets, the Kiplings first, and theirs opens the room', {}, async (w) => {
  await w.open();
  assert.equal(w.state().scene, 'hall');
  assert.deepEqual(w.$$('button').map((b) => b.id).filter((id) => id.startsWith('btn-arcade-cabinet-')), ['btn-arcade-cabinet-kiplings', 'btn-arcade-cabinet-bounce_back']);
  assert.equal(w.doc.activeElement.id, 'btn-arcade-cabinet-kiplings', 'the keys start at the Kiplings');
  assert.equal(w.$('#btn-arcade-break-games'), null, 'from the Study Hub there is no way to the break games');
  await enter(w);
  assert.equal(w.state().currentGameId, 'kiplings');
  assert.equal(names(w).length, 5);
  assert.equal(w.inside().room.world.things.length >= 8, true);
  await w.pass(60000); // a minute, every frame of it drawn
  assert.equal(w.h.app.questions.length, 0, 'nobody asks anything here');
  assert.equal(w.h.app.kipXp, 0);
});

inWindow('dusk, night, lamp, radio and curtains are drawn too', {}, async (w) => {
  await enter(w);
  const { world } = w.inside().room;
  for (const clock of [60, 145, 180, 14]) {
    world.clock = clock;
    for (const kind of ['lamp', 'radio']) { const t = world.things.find((o) => o.kind === kind); t.on = !t.on; }
    world.curtain = !world.curtain;
    await w.pass(3000);
  }
});

inWindow('the pause keeps the room still, and gives it back as it was', {}, async (w) => {
  await enter(w);
  await w.pass(2000);
  const first = names(w);
  w.press('KeyP');
  assert.equal(w.state().panel, 'pause');
  const at = w.inside().room.world.t;
  await w.pass(2000);
  assert.equal(w.inside().room.world.t, at, 'nothing moves');
  w.click('btn-arcade-resume');
  await w.pass(1000);
  assert.ok(w.inside().room.world.t > at);
  assert.deepEqual(names(w), first);
});

inWindow('the keys lift and let go', {}, async (w) => {
  await enter(w);
  await w.pass(500);
  const { world } = w.inside().room;
  w.press('Tab');
  await w.pass(500);
  assert.notEqual(w.$('#kip-arcade-live').textContent, '', 'a screen reader hears who it is');
  w.press('Space');
  await w.pass(100);
  assert.ok(world.hand.holds, 'somebody is held');
  w.press('Space');
  await w.pass(100);
  assert.equal(world.hand.holds, null);
});

inWindow('leaving and coming back: they are the same, and Bounce Back still opens', {}, async (w) => {
  await enter(w);
  await w.pass(1500);
  const five = names(w);
  w.press('KeyP');
  w.click('btn-arcade-all-games');
  await w.until(() => w.state().scene === 'hall', 'the hall');
  await enter(w);
  assert.deepEqual(names(w), five);
  w.press('KeyP');
  w.click('btn-arcade-all-games');
  await w.until(() => w.state().scene === 'hall', 'the hall');
  w.click('btn-arcade-cabinet-bounce_back');
  await w.pass(600);
  assert.equal(w.state().scene, 'title');
});

const CODE = ['id', 'dqd'].join('');
const cheat = async (w) => { w.h.app.spotlight.flatMap((fn) => fn(CODE, {}) || [])[0].action(); await w.pass(400); };

inWindow('a board leads from the free-play hall to the study games, and another one back', {}, async (w) => {
  await cheat(w);
  assert.ok(w.$('#btn-arcade-study-games'), 'the board hangs in the hall');
  const stage = w.h.app.stage.element;
  w.click('btn-arcade-study-games');
  await w.pass(400);
  assert.equal(w.h.app.stage.element, stage, 'the same stage, so nothing closes and opens again');
  assert.equal(w.state().scene, 'hall');
  assert.equal(w.doc.activeElement.id, 'btn-arcade-cabinet-kiplings');
  w.click('btn-arcade-break-games');
  await w.pass(400);
  assert.ok(w.$('#btn-arcade-study-games'), 'back in the hall of the break games');
  assert.match(stage.textContent, /SECRET CHEAT UNLOCKED/, 'which still has its own words');
  w.click('btn-arcade-study-games');
  await w.pass(400);
  w.click('btn-arcade-cabinet-kiplings');
  await w.until(() => w.inside().room?.ready, 'the room');
  await w.pass(1500);
  assert.equal(w.h.app.kipXp, 0);
});

inWindow('Escape goes back the way one came: out of the study hall to the break games, or out of the arcade', {}, async (w) => {
  await cheat(w);
  w.click('btn-arcade-study-games');
  await w.pass(400);
  w.press('Escape');
  await w.pass(400);
  assert.ok(w.$('#btn-arcade-study-games'), 'the hall of the break games');
});

inWindow('an earned break shows no way to the study games', {}, async (w) => {
  await w.h.finishFocus();
  await w.h.runPomodoroAction('play');
  await w.pass(600);
  assert.match(w.h.app.stage.element.textContent, /POMODORO BREAK REWARD/);
  assert.equal(w.$('#btn-arcade-study-games'), null);
});

inWindow('a mouse that rests where a cabinet appears does not pick it; one that moves does', {}, async (w) => {
  const point = (el, type, x, y) => el.dispatchEvent(Object.assign(new w.win.Event(type, { bubbles: type === 'pointermove' }), { clientX: x, clientY: y }));
  for (const _ of [1, 2]) { // the second time on a new screen
    point(w.doc, 'pointermove', 300, 200);
    point(w.doc, 'pointermove', 420, 150);
    await w.open();
    const bounce = w.$('#btn-arcade-cabinet-bounce_back');
    point(bounce, 'pointerenter', 420, 150);
    assert.equal(w.inside().screen.hot, 'btn-arcade-cabinet-kiplings', 'the Kiplings stay picked');
    point(bounce, 'pointermove', 421, 150);
    assert.equal(w.inside().screen.hot, 'btn-arcade-cabinet-bounce_back');
    w.click('btn-arcade-close');
    await w.pass(400);
  }
});
