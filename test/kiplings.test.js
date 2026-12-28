// Kiplings without a window: what is passed on, that the habits know nothing of each other, that a room looks after itself
// for ten minutes, and that every touch is answered at once.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const parts = require('./load.js')();

const { kiplingGenes: genes, kiplingWorld: world, kiplingHabits: habits, kiplingActs: acts, kiplingBody: body, kiplingMotion: motion, kiplingRoomSound: roomSound, kiplingTouch: touch } = parts;
const DT = 1 / 30;
const DIR = path.join(__dirname, '..', 'arcade', 'kiplings');
const room = (seed, n = 5) => { const r = world.dice(seed); const w = world.createWorld({ r, kiplings: genes.strangers(r, n), clock: 14 }); w.news(); return w; };
const run = (w, seconds, each = () => {}) => { for (let t = 0; t < seconds; t += DT) { w.step(DT); each(w); } };
/** One that can be got at, with everybody else and every thing out of the way. */
function alone(seed) {
  const w = room(seed);
  const k = w.kips.find((o) => !o.inside);
  for (const o of w.kips) if (o !== k) Object.assign(o, { x: 440, y: world.FLOOR, act: null, wait: 99 });
  w.things = [];
  Object.assign(k, { x: 200, y: world.FLOOR, vx: 0, vy: 0, air: false, act: null, wait: 99, asleep: false, rides: null, climbs: false, carries: null, puff: 0 });
  w.news();
  return [w, k];
}
const middle = (k) => [k.x, k.y - k.h / 2];

test('every look has its odds, and rare looks are rare', () => {
  for (const slot of genes.SLOTS) assert.equal(genes.TIERS[slot].length, genes.LOOKS[slot].length, slot);
  assert.ok(genes.SLOTS.reduce((n, slot) => n + [...genes.TIERS[slot]].filter((t) => 'rx'.includes(t)).length, 0) >= 12, 'there are rare looks to find');
  const r = world.dice(5);
  const seen = { c: 0, r: 0, x: 0 };
  for (let i = 0; i < 6000; i += 1) for (const [slot, at] of [['body', 0], ['top', 10], ['skin', 11]]) { const tier = genes.tierOf(slot, genes.wild(r).looks[at][0]); if (tier in seen) seen[tier] += 1; }
  assert.ok(seen.c > seen.r * 3 && seen.r > seen.x * 3 && seen.x > 0, JSON.stringify(seen));
});

test('the same seed gives the same Kiplings, and thousands of them are whole', () => {
  assert.deepEqual(genes.strangers(world.dice(9), 5), genes.strangers(world.dice(9), 5));
  const r = world.dice(3);
  for (let i = 0; i < 2000; i += 1) {
    const g = genes.wild(r);
    g.looks.forEach((pair, at) => { assert.equal(pair.length, 2); for (const v of pair) assert.ok(genes.LOOKS[genes.SLOTS[at]][v], `${genes.SLOTS[at]} ${v}`); });
    assert.equal(new Set(g.habits).size, 3);
    for (const h of g.habits) assert.ok(habits.HABITS[h], h);
    if (i % 25 === 0) { const m = body.measure(g); assert.ok(m.w >= 10 && m.w <= 60 && m.h >= 10 && m.h <= 70, JSON.stringify(m)); }
  }
});

test('five strangers bring the first six habits, no two are alike, and one of them has something rare', () => {
  for (let seed = 1; seed <= 120; seed += 1) {
    const five = genes.strangers(world.dice(seed), 5);
    const pairs = five.map((k) => genes.habitsOf(k.genes).sort().join());
    assert.deepEqual([...new Set(pairs.join().split(','))].sort(), [...genes.STARTERS].sort(), `room ${seed}`);
    assert.equal(new Set(pairs).size, 5);
    assert.equal(new Set(five.map((k) => k.name)).size, 5);
    assert.equal(new Set(five.map((k) => k.genes.looks[0][0])).size, 5, 'five bodies');
    assert.ok(five.some((k) => genes.special(k.genes).length), `room ${seed} has something rare`);
  }
});

test('habits know tags, never each other', () => {
  const ids = Object.keys(habits.HABITS);
  assert.deepEqual([...ids].sort(), [...genes.HABIT_IDS].sort());
  for (const id of ids) {
    const h = habits.HABITS[id];
    for (const tag of [...h.seeks, ...h.leaves]) assert.ok(habits.TAGS.includes(tag), `${id}: ${tag}`);
    const said = Object.values(h).map(String).join('\n');
    for (const other of ids) if (other !== id) assert.doesNotMatch(said, new RegExp(`\\b${other}\\b`, 'i'), `${id} knows about ${other}`);
  }
  // In the acts and the room itself a habit may only ask about its own kind, never about two of them together.
  for (const file of ['acts.js', 'world.js']) for (const line of fs.readFileSync(path.join(DIR, file), 'utf8').split('\n')) {
    assert.ok(ids.filter((id) => line.includes(`'${id}'`)).length <= 1, `${file}: ${line.trim().slice(0, 120)}`);
  }
});

/** Lets a room be for ten minutes and looks at everybody in every step. */
function tenMinutes(seed, n) {
  const w = room(seed, n);
  const last = new Map();
  const did = new Set();
  const news = new Map();
  run(w, 600, () => {
    for (const e of w.news()) if (!news.has(e.type)) news.set(e.type, { ...e });
    for (const k of w.kips) {
      assert.ok([k.x, k.y, k.vx, k.vy, k.puff, k.glow, k.energy, k.joy].every(Number.isFinite), `${k.name} is nowhere`);
      assert.ok(k.x >= 0 && k.x <= 480 && k.y >= 0 && k.y <= 256, `${k.name} is outside: ${k.x} ${k.y}`);
      const l = last.get(k.id);
      const busy = k.asleep || k.inside || k.act?.name === 'dance';
      if (!l || busy || l.act !== k.act || Math.hypot(l.x - k.x, l.y - k.y) > 2) last.set(k.id, { x: k.x, y: k.y, t: w.t, act: k.act });
      else assert.ok(w.t - l.t < 10, `${k.name} is stuck: ${k.act?.name} in room ${seed}`);
    }
  });
  for (const s of w.story) did.add(s.habit);
  return { w, did, news };
}

test('rooms of random Kiplings run for ten minutes: no error, nobody stuck, every habit finds something to do', () => {
  const heard = new Set();
  for (const [seed, n] of [[11, 5], [222, 5], [3333, 5], [44444, 12]]) {
    const { w, did, news } = tenMinutes(seed, n);
    for (const id of new Set(w.kips.flatMap((k) => k.habits))) assert.ok(did.has(id), `nothing to do for ${id} in room ${seed}`);
    assert.ok(w.story.some((s) => s.chain.length >= 3), 'one thing leads to another');
    for (const type of news.keys()) heard.add(type);
  }
  assert.ok(heard.size > 30, `${heard.size} different things happened`);
});

/** How many are on the move at once, and hops a minute. */
function bustle(seed, minutes, each) {
  const w = room(seed);
  let [sum, frames, hops] = [0, 0, 0];
  run(w, minutes * 60, () => {
    each?.(w);
    sum += w.kips.filter((k) => k.going || k.air || k.climbs).length;
    frames += 1;
    hops += w.news().filter((e) => e.type === 'hop').length;
  });
  return { moving: sum / frames, hops: hops / minutes };
}

test('a room that is left alone is calm: mostly one or two are on the move, and playing with them livens it up', () => {
  const seeds = [5, 61, 712, 8123, 90001, 1234567];
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const calm = seeds.map((s) => bustle(s, 6));
  const lively = seeds.map((s) => bustle(s, 6, (w) => { w.stir = 1; }));
  const show = JSON.stringify([calm, lively]);
  assert.ok(mean(calm.map((c) => c.moving)) < 2, show);
  assert.ok(mean(calm.map((c) => c.hops)) < 25, show);
  assert.ok(mean(lively.map((c) => c.moving)) > mean(calm.map((c) => c.moving)) * 1.15, show);
});

test('two Kiplings with any two habits get along', () => {
  const ids = genes.HABIT_IDS;
  for (const [i, a] of ids.entries()) for (const b of ids.slice(i)) {
    const r = world.dice(70 + i);
    const w = world.createWorld({ r, kiplings: [a, b].map((h, j) => ({ name: `N${j}`, genes: genes.wild(r, { habits: [h] }) })), clock: 14 });
    const last = {};
    run(w, 120, () => { w.news(); for (const k of w.kips) { const l = last[k.id]; if (!l || k.asleep || k.inside || k.act?.name === 'dance' || l.act !== k.act || Math.hypot(l.x - k.x, l.y - k.y) > 2) last[k.id] = { x: k.x, y: k.y, t: w.t, act: k.act }; else assert.ok(w.t - l.t < 10, `${a} and ${b}: ${k.act?.name}`); } });
  }
});

test('whatever they do, they can be drawn', () => {
  const w = room(77);
  const { pose } = motion.createMotion();
  let n = 0;
  run(w, 90, () => {
    w.news();
    if ((n += 1) % 3) return;
    for (const k of w.kips) {
      const { pose: p, ...rest } = pose(k, w, DT * 3);
      for (const [name, v] of Object.entries({ ...p, ...rest })) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${k.act?.name}: ${name} is ${v}`);
      assert.equal(typeof motion.poseKey(p), 'string');
    }
  });
});

test('a poke is answered in the same moment, and it wakes a sleeper', () => {
  for (let seed = 1; seed <= 12; seed += 1) {
    const [w, k] = alone(seed);
    w.handAt(...middle(k), DT, true);
    w.poke(...middle(k));
    assert.ok(k.re, 'a face at once');
    assert.ok(w.news().some((e) => e.kip === k), 'and something to hear');
    k.re = null; k.asleep = true; k.pokes = 0;
    w.poke(...middle(k));
    assert.ok(k.re, 'also in its sleep');
    w.poke(...middle(k));
    assert.equal(k.asleep, false, 'the second poke wakes it at the latest');
  }
});

test('lifting, holding, tossing and landing', () => {
  const [w, k] = alone(4);
  assert.ok(w.grab(...middle(k)));
  assert.equal(k.held, true);
  assert.ok(w.news().some((e) => e.type === 'lift'));
  for (let i = 0; i < 20; i += 1) { w.handAt(120 + i * 9, 90 - i, DT, true); w.step(DT); }
  assert.ok(Math.abs(k.x - 291) < 30, 'it comes along');
  w.release();
  assert.equal(k.held, false);
  assert.ok(k.vx > 60, `it flies on the way the hand went: ${k.vx}`);
  const events = [];
  run(w, 3, () => events.push(...w.news()));
  assert.ok(events.some((e) => e.type === 'land' && e.kip === k && e.power > 0));
  assert.equal(k.air, false);
  assert.ok(k.x > 0 && k.x < 480);
});

test('stroking makes it glad', () => {
  const [w, k] = alone(6);
  const before = k.joy;
  for (let i = 0; i < 60; i += 1) { w.handAt(k.x + Math.sin(i / 4) * 6, k.y - k.h * 0.6, DT, true); w.stroke(k.id, 2.5); w.step(DT); }
  assert.ok(k.joy > before);
  assert.ok(w.news().some((e) => ['purr', 'heart'].includes(e.type)));
});

test('the keys do all that the mouse does', () => {
  const [w, k] = alone(8);
  const said = [];
  const hand = touch.createTouch(w, { say: (o) => said.push(o) });
  const step = (n) => { for (let i = 0; i < n; i += 1) { hand.step(DT); w.step(DT); } };
  for (let i = 0; i < w.kips.length && said.at(-1) !== k; i += 1) assert.equal(hand.key('down', 'Tab', {}), true);
  assert.equal(said.at(-1), k, 'Tab gets to everybody');
  step(30);
  hand.key('down', 'Space', {});
  assert.equal(k.held, true, 'Space lifts');
  hand.key('down', 'ArrowUp', {}); step(12); hand.key('up', 'ArrowUp', {});
  assert.ok(k.y < world.FLOOR - 20, 'arrows carry');
  hand.key('down', 'Space', {});
  assert.equal(k.held, false, 'Space lets go');
  step(60);
  Object.assign(k, { wait: 99, act: null, re: null }); w.news(); said.length = 0;
  for (let i = 0; i < w.kips.length && said.at(-1) !== k; i += 1) hand.key('down', 'Tab', {});
  step(20); w.news();
  hand.key('down', 'Enter', {}); hand.step(DT); hand.key('up', 'Enter', {});
  assert.ok(k.re, 'Enter pokes');
  assert.equal(hand.key('down', 'KeyQ', {}), false, 'other keys are left alone');
});

test('everything that can happen has a sound, on the five notes of the tune', () => {
  const said = new Set();
  for (const file of ['acts.js', 'world.js']) for (const [, type] of fs.readFileSync(path.join(DIR, file), 'utf8').matchAll(/say\('([a-zA-Z]+)'/g)) said.add(type);
  assert.ok(said.size > 40);
  const [, k] = alone(2);
  for (const type of said) {
    let sounds = 0;
    const count = () => { sounds += 1; };
    const s = roomSound.createRoomSound({ tone: count, hiss: count, layers: () => ({ turn() {}, start() {}, stop() {}, beat: () => 0 }) });
    s.play([{ type, x: 10, y: 10, kip: k, power: 1, n: 3 }], () => true);
    assert.ok(sounds > 0, `${type} is silent`);
  }
  for (let i = -10; i < 30; i += 1) assert.ok([5, 7, 9, 0, 2].includes(((roomSound.note(i) % 12) + 12) % 12));
});

test('the acts the wishes name are there', () => {
  const w = room(21);
  run(w, 30);
  for (const k of w.kips) for (const o of habits.wishes(k, w)) assert.ok(acts.ACTS[o.act], o.act);
});

test('everything they can wear has a picture, in colours that are there, on them and lying about', () => {
  const { PARTS } = parts.kiplingParts;
  const { FIXED } = parts.kiplingBody;
  const { WEAR, WEAR_IDS } = parts.kiplingRooms;
  for (const [at, kind] of [['head', 'Hat'], ['neck', 'Neck']]) {
    const list = WEAR_IDS.filter((id) => WEAR[id].at === at);
    list.forEach((id, i) => {
      const rows = PARTS[kind][i];
      assert.ok(rows?.length > 1, `${id} has a picture`);
      for (const key of rows.join('')) assert.ok(key === '.' || FIXED[key], `${id}: ${key}`);
    });
  }
  for (const rows of PARTS.Loose) for (const key of rows.join('')) assert.ok(key === '.' || FIXED[key]);
});
