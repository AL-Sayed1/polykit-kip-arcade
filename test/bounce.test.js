// Bounce Back's rules: every appliance, tool, boss and twist, what an answer does, that a night can be saved and goes on
// the same way, and how hard it is for players with different habits.
const test = require('node:test');
const assert = require('node:assert/strict');
const rules = require('./load.js')().bounceRules;
const { sweep, seeded } = require('./bounce-player.js');

const { SPOTS, BESIDE, AROUND, SPARK, BOARD, GADGETS, GADGET_IDS, TOOLS, TOOL_IDS, BOSSES, NEEDS, createShot, createRun, aimPath, worthOf, isFairy, planNight, deckFactor, told } = rules;
const EMPTY = SPOTS.map(() => 'plain');
const ANGLE = 0.3;

/** A wall with these things on it: { spot: kind }. */
const wall = (things = {}, more = {}) => ({ board: EMPTY.map((k, i) => things[i] || k), plus: new Set(more.plus), tools: new Set(more.tools), ...more, ...(more.plus ? { plus: new Set(more.plus) } : {}), ...(more.tools ? { tools: new Set(more.tools) } : {}) });
/** Flies a shot to its end and returns it with everything that happened in it. */
function fly(w, angle = ANGLE, o = {}) {
  const shot = createShot(w, angle, o);
  const events = [];
  while (!shot.done) events.push(...shot.step());
  return { shot, events, touches: events.filter((e) => e.type === 'touch') };
}
// The first thing a spark meets on an empty wall at this angle: what is tried out hangs there.
const FIRST = aimPath(wall(), ANGLE).spot;
const meet = (kind, more) => { const r = fly(wall({ [FIRST]: kind, ...more?.around }, more)); return { ...r, first: r.touches.find((e) => e.spot === FIRST) }; };
const deck = (n, o = {}) => Array.from({ length: n }, (_, id) => ({ id: `c${id}`, heavy: false, selfMarked: false, fresh: false, name: `c${id}`, ...(typeof o === 'function' ? o(id) : o) }));
const night = (n = 25, o = {}) => createRun(deck(n, o.cards), { rng: seeded(o.seed ?? 5), ...o });
/** One turn: this answer, the bulb on the first free spot, a shot when there is one. Says whether the block is over. */
function turn(run, verdict = 'right', { angle = ANGLE, more = {} } = {}) {
  const entry = run.ask();
  const did = run.rate({ verdict, ...more });
  if (run.owed) run.place(run.free().at(-1));
  const shot = run.spark ? run.fire(angle).finish() : null;
  const banked = shot ? run.bank(shot) : null;
  const trick = run.trick();
  return { entry, did, shot, banked, trick, over: run.endTurn() };
}

// ---------------------------------------------------------------- a shot
test('bolts give a point, bulbs ten, gold ones thirty, all times the combo; only the first touch raises it', () => {
  const bolt = meet('plain').first;
  assert.deepEqual([bolt.base, bolt.combo, bolt.comboNow], [1, 1, 1]);
  const bulb = meet('card').first;
  assert.deepEqual([bulb.base, bulb.combo, bulb.points, bulb.comboNow, bulb.first], [10, 1, 10, 2, true]);
  assert.equal(meet('gold').first.base, 30);
  const { shot, touches } = fly(wall(Object.fromEntries(SPOTS.map((_, i) => [i, 'card']))));
  assert.equal(shot.score, touches.reduce((n, e) => n + e.points, 0));
  assert.equal(shot.combo, 1 + new Set(touches.map((e) => e.spot)).size, 'one more for every bulb, once');
  for (const e of touches) assert.equal(e.points, e.base * e.combo);
});

test('the tools that change what things give: filament, polish, leaf, and the combo a shot starts at', () => {
  assert.equal(meet('card', { tools: ['filament'] }).first.base, 14);
  assert.equal(meet('gold', { tools: ['filament', 'leaf'] }).first.base, 64);
  assert.equal(meet('plain', { tools: ['polish'] }).first.base, 3);
  assert.equal(meet('card', { combo: 3 }).first.points, 30);
});

test('a broken bulb halves the combo; the surge protector turns that round', () => {
  assert.deepEqual([meet('dead', { combo: 7 }).first.comboNow, meet('dead', { combo: 1 }).first.comboNow], [4, 1]);
  const far = SPOTS.findIndex((_, i) => i !== FIRST && SPOTS[i].row === 6 && SPOTS[i].x < 30);
  assert.equal(meet('dead', { combo: 7, around: { [far]: 'surge' } }).first.comboNow, 8);
  assert.equal(meet('dead', { combo: 7, around: { [far]: 'surge' }, plus: ['surge'] }).first.comboNow, 10);
});

test('toaster, lava lamp, kettle and extension cord', () => {
  const up = (plus) => { const shot = createShot(wall({ [FIRST]: 'toaster' }, { plus }), ANGLE); let kicks = 0; let was = 0; while (!shot.done) { shot.step(); const v = shot.sparks[0]?.vy ?? 0; if (v < -360 && was > -360) kicks += 1; was = v; } return kicks; };
  assert.equal(up([]), 1);
  assert.ok(up(['toaster']) >= 1);
  const split = (plus, sparks = 1) => fly(wall({ [FIRST]: 'lava' }, { plus }), ANGLE, { sparks }).shot.made;
  assert.deepEqual([split([]), split(['lava'])], [2, 3]);
  assert.ok(split(['lava'], 8) <= SPARK.atMost, 'never more sparks than the wall can take');
  assert.deepEqual([meet('kettle').first.comboNow, meet('kettle', { plus: ['kettle'] }).first.comboNow], [5, 8], 'one for the touch, and three or six');
  const all = (plus) => { const around = Object.fromEntries(SPOTS.map((_, i) => [i, 'card'])); const { events } = meet('cord', { plus, around: { ...around, [FIRST]: 'cord' } }); return events.filter((e) => e.by === 'cord').map((e) => e.spot).sort((a, b) => a - b); };
  assert.ok(all([]).length >= BESIDE[FIRST].length - 1 && all([]).every((i) => BESIDE[FIRST].includes(i)));
  assert.ok(all(['cord']).length > all([]).length && all(['cord']).every((i) => AROUND[FIRST].includes(i)));
});

test('speaker, mattress and fan work without being touched', () => {
  // The speaker pulls: a spark that falls past it comes closer than it would.
  const side = SPOTS.findIndex((s) => s.row === 3 && s.x > 240);
  const near = (things, plus) => { const shot = createShot(wall(things, { plus }), 0.55); let best = Infinity; while (!shot.done && shot.time < 1) { const [s] = shot.sparks; best = Math.min(best, Math.hypot(s.x - SPOTS[side].x, s.y - SPOTS[side].y)); shot.step(); } return best; };
  assert.ok(near({ [side]: 'speaker' }) <= near({}));
  const saved = (plus) => fly(wall({ [side]: 'mattress' }, { plus })).events.filter((e) => e.type === 'mattress').length;
  assert.deepEqual([saved([]), saved(['mattress'])], [1, 2]);
  const blown = (plus) => fly(wall({ [SPOTS.findIndex((s) => s.row === 6 && s.x > 140 && s.x < 200)]: 'fan' }, { plus }), 0.05).events.filter((e) => e.type === 'blown');
  assert.equal(blown([])[0].combo, 2);
  assert.equal(blown(['fan'])[0].combo, 4);
  assert.equal(blown([]).length, 1, 'it holds a spark only so long');
});

test('night light and fairy lights change what is beside them', () => {
  const [next] = BESIDE[FIRST];
  assert.equal(meet('card', { around: { [next]: 'night' } }).first.base, 20);
  assert.equal(meet('card', { around: { [next]: 'night' }, plus: ['night'] }).first.base, 30);
  const bolt = meet('plain', { around: { [next]: 'string' } }).first;
  assert.deepEqual([bolt.base, bolt.comboNow, bolt.fairy], [10, 2, true], 'a bolt with lights on it is as good as a bulb');
  assert.equal(meet('plain', { around: { [next]: 'string' }, plus: ['string'] }).first.base, 20);
  assert.equal(isFairy(wall({ [next]: 'string' }).board, FIRST), true);
  assert.equal(isFairy(wall({ [next]: 'string', [FIRST]: 'card' }).board, FIRST), false);
});

test('record player, piggy bank and coffee maker count on what the shot has hit', () => {
  // A row of sparks over a full wall, with the thing wherever it is met late.
  const full = (kind, spot, plus) => fly({ ...wall({ ...Object.fromEntries(SPOTS.map((_, i) => [i, 'card'])), [spot]: kind }, { plus }) }, ANGLE, { sparks: 3 });
  let tried = 0;
  for (const spot of SPOTS.map((_, i) => i).filter((i) => SPOTS[i].row >= 4)) {
    for (const plus of [false, true]) {
      const before = (kind) => { const r = full(kind, spot, plus ? [kind] : []); const at = r.events.findIndex((e) => e.type === 'touch' && e.spot === spot); return at < 0 ? null : { hit: r.events[at], bulbs: r.events.slice(0, at).filter((e) => e.type === 'touch' && e.kind === 'card' && !e.by), later: r.events.slice(at + 1).filter((e) => e.type === 'touch' && e.kind === 'card') }; };
      const record = before('record');
      if (!record || record.bulbs.length < 6) continue;
      tried += 1;
      assert.equal(record.hit.base, (plus ? record.bulbs : record.bulbs.slice(-5)).reduce((n, e) => n + e.base, 0));
      assert.equal(record.hit.points, record.hit.base * record.hit.comboNow);
      const pig = before('pig');
      assert.equal(pig.hit.base, new Set(pig.bulbs.map((e) => e.spot)).size * (plus ? 16 : 8));
      const coffee = before('coffee');
      const double = coffee.later.filter((e) => e.doubled);
      assert.equal(double.length, Math.min(plus ? 8 : 4, coffee.later.length));
      assert.ok(double.every((e) => e.base === 20));
    }
  }
  assert.ok(tried >= 4, `tried on ${tried} walls`);
});

test('doorbell and washing machine', () => {
  const cards = Object.fromEntries(SPOTS.map((_, i) => [i, 'card']));
  for (const [plus, most] of [[[], 1], [['bell'], 2]]) {
    const { events } = meet('bell', { plus, around: { ...cards, [FIRST]: 'bell' } });
    const rows = events.filter((e) => e.by === 'bell').map((e) => SPOTS[e.spot].row);
    for (let row = 0; row < BOARD.rows; row += 1) assert.equal(rows.filter((r) => r === row).length, most, `row ${row}`);
  }
  for (const [plus, times] of [[[], 1], [['washer'], 2]]) {
    let [most, anew] = [0, 0];
    for (const spot of SPOTS.map((_, i) => i).filter((i) => SPOTS[i].row >= 3)) {
      const { events } = fly(wall({ ...cards, [spot]: 'washer' }, { plus }), ANGLE, { sparks: 8 });
      const washed = events.filter((e) => e.type === 'washed');
      most = Math.max(most, washed.length);
      if (!washed.length) continue;
      const at = events.indexOf(washed[0]);
      anew += events.slice(at).filter((e) => e.type === 'touch' && e.first && e.kind === 'card' && events.slice(0, at).some((b) => b.spot === e.spot)).length;
      assert.ok(washed[0].to[1] < SPOTS[0].y, 'the spark is back over the wall');
    }
    assert.equal(most, times);
    assert.ok(anew, 'a bulb that was hit raises the combo again');
  }
});

test('the battery keeps a share of every shot, and gives all of it when it is hit', () => {
  for (const [plus, share] of [[false, 0.1], [true, 0.2]]) {
    const run = night();
    run.board[FIRST] = 'battery';
    if (plus) run.plus.add('battery');
    run.stored = 40;
    run.ask();
    run.rate({ verdict: 'right' });
    run.place(run.free()[0]);
    const shot = run.fire(ANGLE).finish();
    const { gain } = run.bank(shot);
    assert.equal(run.stored, 0, 'it was hit');
    assert.ok(gain >= 40);
    run.endTurn();
    run.ask();
    run.rate({ verdict: 'right' });
    run.place(run.free()[0]);
    const away = [-1.1, -0.9, -0.7, 0.8, 1].map((a) => run.fire(a).finish()).find((s) => !s.paid && s.score > 20);
    const next = run.bank(away).gain;
    assert.equal(run.stored, Math.round(next * share));
  }
});

test('wind pushes sparks to the right; the dead row scores nothing and still raises the combo', () => {
  const end = (twist) => { const shot = createShot(wall({}, { twist }), 0); while (shot.sparks[0].y < 46) shot.step(); return shot.sparks[0].x; };
  assert.ok(end('wind') > end(null) + 0.4);
  const spot = SPOTS.findIndex((s) => s.row === rules.DEAD_ROW);
  assert.equal(worthOf(wall({ [spot]: 'gold' }, { twist: 'row' }), spot), 0);
  assert.equal(worthOf(wall({ [spot]: 'gold' }, { twist: null }), spot), 30);
  const all = fly(wall(Object.fromEntries(SPOTS.map((_, i) => [i, 'card'])), { twist: 'row' }), 0.1).touches;
  const there = all.filter((e) => SPOTS[e.spot].row === rules.DEAD_ROW);
  assert.ok(there.length && there.every((e) => e.points === 0) && there.some((e) => e.comboNow > e.combo));
});

test('a frozen or eaten bulb only wakes up at the first touch', () => {
  const { first, touches } = meet('card', { out: [FIRST] });
  assert.deepEqual([first.woke, first.points, first.comboNow], [true, 0, 1]);
  const again = touches.find((e) => e.spot === FIRST && !e.woke);
  if (again) assert.equal(again.base, 10);
});

test('every shot ends, the same one always flies the same way, and the aim line is the way it goes', () => {
  const r = seeded(99);
  const kinds = ['plain', 'plain', 'card', 'card', 'gold', 'dead', ...GADGET_IDS];
  for (let n = 0; n < 160; n += 1) {
    const board = EMPTY.map(() => kinds[Math.floor(r() * kinds.length)]);
    const w = { board, plus: new Set(GADGET_IDS.filter(() => r() < 0.5)), tools: new Set(TOOL_IDS.filter(() => r() < 0.3)), stored: 50, twist: [null, 'wind', 'row'][n % 3], combo: 1 + (n % 4) };
    const angle = (r() - 0.5) * 2.4;
    const o = { sparks: 1 + (n % 4) };
    const a = fly(w, angle, o);
    assert.ok(a.shot.time < SPARK.life * 3 + 1, `shot ${n} took ${a.shot.time} s`);
    assert.ok(a.shot.made <= SPARK.atMost && Number.isFinite(a.shot.score));
    assert.deepEqual([fly(w, angle, o).shot.score, fly(w, angle, o).events.length], [a.shot.score, a.events.length]);
    const path = aimPath(w, angle);
    const hit = fly(w, angle).events.find((e) => ['touch', 'mattress', 'boss'].includes(e.type));
    assert.deepEqual([path.spot, path.end], [hit?.spot ?? null, hit ? [hit.x, hit.y] : null]);
    assert.ok(aimPath(w, angle, { hits: 3 }).points.length >= path.points.length, 'a spirit level shows more of it');
  }
});

// ---------------------------------------------------------------- the bosses
test('a boss hit gives fifteen times the combo, five times that with the hammer, and undoes what it did', () => {
  const at = SPOTS[FIRST];
  const loot = SPOTS.findIndex((s) => s.row === 6);
  const boss = { id: 'raccoon', x: at.x, y: at.y, r: 19, spot: FIRST, loot: [{ spot: loot, kind: 'gold' }] };
  const hit = (tools) => fly(wall({}, { boss, tools, out: [3, 4], left: null }));
  const { shot, events } = hit([]);
  const first = events.find((e) => e.type === 'boss');
  assert.deepEqual([first.base, first.combo, first.comboNow, first.first], [15, 1, 2, true]);
  assert.equal(shot.board[loot], 'gold', 'what he stole is back');
  assert.equal(shot.out.size, 0, 'and the lights are on again');
  assert.equal(hit(['hammer']).events.find((e) => e.type === 'boss').base, 75);
  const done = fly(wall({}, { boss, left: 15 })).events.map((e) => e.type);
  assert.equal(done.filter((t) => t === 'beaten').length, 1);
  assert.ok(!done.slice(done.indexOf('beaten')).includes('boss'), 'it is gone from then on');
});

test('each boss does its own trick when nothing hits it, more of it when it is angry, and nothing when it was hit', () => {
  for (const id of Object.keys(BOSSES)) {
    for (const angry of [false, true]) {
      const run = createRun(deck(25), { rng: seeded(8), plan: [{ twist: null, boss: id }, ...Array(4).fill({ twist: null, boss: null })] });
      for (const i of [9, 10, 11, 12, 20, 21]) run.board[i] = 'card';
      if (angry) run.block.power = run.block.need * 0.6;
      run.arrive();
      const { marked } = run.boss;
      assert.ok(marked.length >= 1 && marked.every((i) => run.board[i] === 'card'), id);
      if (id !== 'moth') assert.equal(marked.length, { raccoon: [1, 2], fridge: [2, 3] }[id][angry ? 1 : 0], id);
      const did = run.trick();
      assert.deepEqual([did.stopped, did.spots.length], [false, marked.length]);
      for (const i of marked) assert.equal(id === 'raccoon' ? run.board[i] === 'plain' : run.out.has(i), true, id);
      const { spot } = run.boss;
      run.endTurn();
      assert.notEqual(run.boss.spot, spot, 'it goes to another place after every turn');
      run.boss.hit = true;
      assert.deepEqual([run.trick().stopped, run.trick().spots.length], [true, 0]);
      // It takes nothing with it when it leaves.
      run.block.power = run.block.need;
      run.turn = run.block.turns;
      assert.deepEqual([run.endBlock().boss, run.beaten, run.boss, run.out.size], [id, 1, null, 0]);
      for (const i of marked) assert.equal(run.board[i], 'card');
    }
  }
});

test('a night has a boss at the end, a long one another halfway, and weather in between', () => {
  for (let seed = 1; seed < 60; seed += 1) {
    const five = planNight(5, seeded(seed));
    assert.equal(five[4].boss, 'moth');
    assert.ok(['raccoon', 'fridge'].includes(five[2].boss));
    assert.deepEqual(five.map((b) => Boolean(b.twist)), [false, true, false, true, false]);
    assert.notEqual(five[1].twist, five[3].twist);
    const three = planNight(3, seeded(seed));
    assert.ok(Object.hasOwn(BOSSES, three[2].boss) && !three[0].boss && !three[0].twist);
  }
  assert.deepEqual(planNight(1, seeded(1)), [{ twist: null, boss: null }]);
});

// ---------------------------------------------------------------- answers
test('what an answer does: a bulb and a spark, three sparks for a long card, a part of one, or a broken bulb', () => {
  const by = (verdict, card = {}, more = {}) => { const run = night(25, { cards: card }); run.ask(); return { run, did: run.rate({ verdict, ...more }) }; };
  assert.deepEqual([by('right').did.peg, by('right').did.sparks, by('right', { heavy: true }).did.sparks], ['card', 1, 3]);
  const part = by('partly', {}, { share: 0.5 });
  assert.deepEqual([part.did.peg, part.did.sparks, part.did.share, part.did.dead, part.did.returns], [null, 1, 0.5, true, true]);
  const miss = by('missed');
  assert.deepEqual([miss.did.sparks, miss.did.dead, miss.run.board[miss.did.spot], miss.run.spark], [0, true, 'dead', null]);
  const self = by('missed', { selfMarked: true });
  assert.deepEqual([self.did.peg, self.did.sparks, self.did.returns], ['card', 1, true], 'owning up to a miss costs nothing');
});

test('half a shot counts half', () => {
  const run = night();
  run.ask();
  run.rate({ verdict: 'partly', share: 0.5 });
  const shot = run.fire(ANGLE).finish();
  assert.equal(run.bank(shot).gain, Math.round(shot.score / 2));
  assert.equal(run.block.power, run.total);
});

test('a missed card comes back five cards later, once, and won back it shines gold on its spot', () => {
  const run = night();
  const { entry, did } = turn(run, 'missed');
  for (let i = 0; i < 4; i += 1) { assert.notEqual(run.ask(), entry, `card ${i + 2}`); run.rate({ verdict: 'right' }); run.place(run.free()[0]); run.endTurn(); }
  run.endBlock();
  run.nextBlock();
  assert.equal(run.ask(), entry);
  assert.equal(entry.back, true);
  const back = run.rate({ verdict: 'right' });
  assert.deepEqual([back.gold, back.spot, run.board[did.spot], back.peg], [true, did.spot, 'gold', null]);
  assert.deepEqual(run.tally(), { known: 4, won: 1, again: 0, seen: 5 });

  const twice = night(6);
  turn(twice, 'missed');
  while (twice.turn < twice.block.turns) turn(twice);
  twice.endBlock();
  const asked = [];
  for (let e = twice.ask(); e; e = twice.ask()) { asked.push(e.card.id); twice.rate({ verdict: e.back ? 'missed' : 'right' }); if (twice.owed) twice.place(twice.free()[0]); }
  assert.deepEqual(asked, ['c0', 'c5'], 'missed again it stays away until the last light');
  assert.equal(twice.lastLight(), 1);
  assert.equal(twice.ask().card.id, 'c0');
  assert.equal(twice.rate({ verdict: 'right' }).gold, true);
  assert.equal(twice.ask(), null);
});

test('a card that cannot be shown leaves no trace, and a night without enough cards ends early with a smaller target', () => {
  const run = night(25);
  run.ask();
  run.drop();
  assert.equal(run.entries.length, 0);
  assert.equal(run.ask().card.id, 'c1');
  const short = night(25);
  turn(short);
  turn(short);
  const { need } = short.block;
  short.cutShort();
  assert.deepEqual([short.block.turns, short.blocks.length, short.block.need], [2, 1, Math.round((need * 2) / 5)]);
  assert.equal(night(3).blocks.length, 1, 'a few cards are one block');
  assert.equal(night(3).block.turns, 3);
  assert.equal(night(12).blocks.length, 2);
});

test('blocks need more and more, less on a calm night and more on a wild one; the deck decides how much', () => {
  assert.ok(NEEDS.every((n, i) => !i || n > NEEDS[i - 1]));
  const need = (strength) => createRun(deck(25), { strength, rng: seeded(1) }).blocks.map((b) => b.need);
  const [calm, stormy, wild] = ['calm', 'stormy', 'wild'].map(need);
  stormy.forEach((n, i) => assert.ok(calm[i] < n && n < wild[i]));
  assert.ok(deckFactor(deck(20, { fresh: true })) < deckFactor(deck(20)), 'new cards are harder to know');
  assert.ok(deckFactor(deck(20, { heavy: true })) > deckFactor(deck(20)), 'long cards fire three sparks');
  assert.ok(deckFactor(deck(20, { selfMarked: true })) > deckFactor(deck(20)), 'nothing is lost by a miss there');
});

test('a dark block blows a fuse, two of them end the night, and a spare one saves it', () => {
  const dark = (run) => { run.turn = run.block.turns; run.block.power = 0; const end = run.endBlock(); if (!end.lost && !end.last) run.nextBlock(); return end; };
  const run = night();
  assert.deepEqual([dark(run).lost, run.fuses, dark(run).lost, run.over, run.won], [false, 1, true, true, false]);
  const spare = night();
  assert.equal(spare.take('fuse'), false);
  assert.deepEqual([spare.fuses, dark(spare).lost, dark(spare).lost, dark(spare).lost], [3, false, false, true]);
});

// ---------------------------------------------------------------- finds
test('the tools that work on the whole night: big button, hot streak, double plug, long cable', () => {
  const run = night();
  assert.equal(run.combo, 1);
  run.take('button');
  assert.equal(run.combo, 3);
  run.take('streak');
  for (let i = 0; i < 8; i += 1) { if (run.turn >= run.block.turns) { run.endBlock(); run.nextBlock(); } turn(run); }
  assert.equal(run.combo, 3 + 5, 'five at most');
  run.ask();
  run.rate({ verdict: 'missed' });
  assert.equal(run.combo, 3, 'a miss ends the row');

  const plug = night();
  plug.take('pair');
  assert.deepEqual([turn(plug).did.sparks, turn(plug).did.sparks], [2, 1], 'the first shot of a block only');
  while (plug.turn < plug.block.turns) turn(plug);
  plug.endBlock();
  plug.nextBlock();
  assert.equal(turn(plug).did.sparks, 2);

  const cable = (spare) => { const r = night(); r.take('cable'); r.block.power = r.block.need + spare; r.turn = r.block.turns; r.endBlock(); return [r.nextBlock(), r.block.need]; };
  assert.equal(cable(60)[0], 30);
  const [most, need] = cable(100000);
  assert.equal(most, Math.round(need * 0.4), 'never more than a good start');
});

test('three finds are offered: never one that is had, never a hammer without a boss to come; a beaten boss leaves better ones', () => {
  for (let seed = 1; seed < 200; seed += 1) {
    const run = night(25, { seed });
    const first = run.offer({ tools: false });
    assert.ok(first.length === 3 && first.every((f) => !f.tool && !f.plus));
    for (const id of ['toaster', 'kettle', 'fan']) run.board[run.free()[0]] = id;
    run.plus.add('fan');
    run.take('polish');
    const list = run.offer();
    assert.equal(new Set(list.map((f) => f.id)).size, 3);
    assert.deepEqual(list.map((f) => f.tool), [false, false, true]);
    for (const { id, plus, tool } of list) {
      assert.ok(id !== 'fan' && id !== 'polish');
      if (!tool) assert.equal(plus, ['toaster', 'kettle'].includes(id));
    }
    assert.ok(run.offer({ better: true }).every((f) => f.plus && !f.tool));
    for (const b of run.blocks) b.over = true;
    assert.ok(!run.offer().some((f) => f.id === 'hammer'));
  }
});

test('an appliance is put on the wall, or gets better where it hangs; things can be moved but broken bulbs stay put', () => {
  const run = night();
  assert.equal(run.take('kettle'), true);
  assert.equal(run.owed, 'kettle');
  const [a, b] = run.free();
  assert.equal(run.place(a), true);
  assert.equal(run.place(b), false, 'only one');
  assert.equal(run.take('kettle'), false);
  assert.equal(run.plus.has('kettle'), true);
  run.board[b] = 'dead';
  assert.deepEqual([run.move(a, b), run.move(b, a), run.board[a]], [false, false, 'kettle']);
  const c = run.free()[3];
  assert.equal(run.move(a, c), true);
  assert.deepEqual([run.board[a], run.board[c]], ['plain', 'kettle']);
  const bulb = rules.STARTERS[0];
  assert.equal(run.move(c, bulb), true);
  assert.deepEqual([run.board[c], run.board[bulb]], ['card', 'kettle'], 'two things change places');
});

test('every find says what it does in a few words, and what a better one does', () => {
  assert.deepEqual([GADGET_IDS.length, TOOL_IDS.length], [16, 10]);
  for (const id of GADGET_IDS) assert.ok(told(id).about && told(id, true).about && told(id).about !== told(id, true).about, id);
  for (const { name, about, plus } of [...Object.values(GADGETS), ...Object.values(TOOLS)]) for (const words of [name, about, plus || '']) { assert.doesNotMatch(words, /[\u2013\u2014]/); assert.ok(words.length <= 64, words); }
});

// ---------------------------------------------------------------- saving
test('a night that is saved after any step goes on exactly as it would have', () => {
  const cards = deck(25, (i) => ({ heavy: i % 6 === 0, selfMarked: i % 7 === 0, fresh: i % 3 === 0 }));
  /** Plays a night with choices that come from the night itself, and saves and loads it before every step when asked to. */
  function through(saves) {
    let run = createRun(cards, { rng: seeded(21) });
    const step = () => { if (saves) run = createRun(cards, { rng: seeded(1000 + log.length), saved: JSON.parse(JSON.stringify(run.save())) }); };
    const log = [];
    for (let n = 0; ; n += 1) {
      const e = run.ask();
      step();
      const verdict = ['right', 'right', 'partly', 'right'][n % 4]; // a broken bulb is hung by chance: only its number of touches would differ
      if (verdict === 'partly') { run.rate({ verdict: 'right' }); } else run.rate({ verdict });
      step();
      if (run.owed) run.place(run.free()[(n * 7) % run.free().length]);
      step();
      if (run.spark) { const shot = run.fire(((n * 37) % 23) / 10 - 1.1).finish(); run.bank(shot); log.push([e.card.id, shot.score, run.block.power, run.stored]); }
      step();
      if (!run.endTurn()) continue;
      const end = run.endBlock();
      step();
      log.push([end.lit, run.fuses, run.total]);
      if (end.last || end.lost) return log;
      run.take(['battery', 'button', 'coffee', 'cable'][run.at]);
      step();
      if (run.owed) run.place(run.free()[3]);
      run.nextBlock();
    }
  }
  const plan = through(false);
  assert.ok(plan.length > 20);
  assert.deepEqual(through(true), plan);
});

test('a saved night holds no words of a card, only their ids', () => {
  const run = createRun(deck(25, { front: 'A secret question', back: 'A secret answer', name: 'A secret question' }), { rng: seeded(2) });
  turn(run, 'missed');
  turn(run);
  const saved = JSON.stringify(run.save());
  assert.doesNotMatch(saved, /secret/);
  assert.ok(saved.length < 8000, `${saved.length} characters`);
});

// ---------------------------------------------------------------- how hard it is
test('knowing the cards decides most, then placing and aiming; nothing is won by missing on purpose', { timeout: 300000 }, async () => {
  const names = ['ordinary', 'random aim', 'random placing', 'both random', 'missing on purpose', 'knows 60%', 'knows 90%', 'self-marked, honest', 'self-marked, claims all', 'self-marked, false misses', 'calm', 'wild', 'short', '12 cards'];
  const got = await sweep(names, 300);
  const win = Object.fromEntries(names.map((n) => [n, Math.round(got[n].win * 100)]));
  const say = JSON.stringify(win);
  assert.ok(win.ordinary >= 68 && win.ordinary <= 86, say);
  for (const poor of ['random aim', 'random placing', 'missing on purpose']) assert.ok(win[poor] <= win.ordinary - 20, `${poor}: ${say}`);
  assert.ok(win['both random'] < win['random aim'] && win['both random'] < win['random placing'], say);
  assert.ok(win['knows 60%'] < win.ordinary && win.ordinary < win['knows 90%'], say);
  assert.ok(win.wild < win.ordinary && win.ordinary < win.calm, say);
  const self = ['self-marked, honest', 'self-marked, claims all', 'self-marked, false misses'].map((n) => win[n]);
  assert.ok(Math.max(...self) - Math.min(...self) <= 8 + 5, `the same whatever is claimed, within what 300 nights can tell: ${say}`);
  for (const name of names) assert.ok(got[name].time < 12, `${name}: a shot takes ${got[name].time} s`);
});
