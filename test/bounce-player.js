// A stand-in player for Bounce Back's rules, for the checks (bounce.test.js) and for finding the targets:
//   node test/bounce-player.js [runs] [name part]
// It plays as a person would: it compares 13 aims by what the first 0.9 seconds bring, then misses by up to about 3
// degrees, puts bulbs near others and near the middle, and goes for a boss's side when there is one.
const rules = require('../arcade/study/bounceRules.js');

const { SPOTS, BESIDE, BOARD, aimPath, createShot, createRun } = rules;
const seeded = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const value = (board, i) => BESIDE[i].filter((j) => !['plain', 'dead'].includes(board[j])).length * 1.2 - Math.abs(SPOTS[i].x - BOARD.w / 2) / 90 - Math.abs(SPOTS[i].row - 2.5) * 0.35;

function pickSpot(run, how, r) {
  const free = run.free();
  if (!free.length) return -1;
  if (how === 'random') return free[Math.floor(r() * free.length)];
  let [best, at] = [null, free[0]];
  for (const i of free) { const v = value(run.board, i) + r() * 0.6; if (best === null || v > best) { best = v; at = i; } }
  return at;
}

function pickAim(run, how, r) {
  if (how === 'random') return (r() - 0.5) * 2.4;
  let [best, a] = [-Infinity, 0];
  const { boss } = run;
  // The aim line ends at the first thing in the way. When that can be the boss, most people take it.
  if (boss && r() < 0.8) {
    const straight = Array.from({ length: 41 }, (_, k) => -1.2 + k * 0.06).filter((c) => aimPath(run.wall, c).boss);
    if (straight.length) return straight[Math.floor(r() * straight.length)] + (r() + r() - 1) * 0.01;
  }
  for (let k = 0; k < 13; k += 1) {
    const c = -1.2 + k * 0.2;
    const shot = createShot(run.wall, c, { ...run.spark, life: 0.9 });
    let x = 0;
    while (!shot.done) { [{ x }] = shot.sparks; shot.step(); }
    const s = shot.score + r() * 0.5 + (boss ? (shot.bossHits ? 60 : 10 - Math.abs(x - boss.x) / 10) : 0);
    if (s > best) { best = s; a = c; }
  }
  return a + (r() + r() - 1) * 0.05;
}

/** After a block: gather bulbs and appliances from the edges towards the middle, two moves at most. */
function tidy(run, r) {
  for (let n = 0; n < 2; n += 1) {
    const [worst] = SPOTS.map((_, i) => i).filter((i) => run.canLift(i)).sort((a, b) => value(run.board, a) - value(run.board, b));
    if (worst === undefined) return;
    const to = pickSpot(run, 'smart', r);
    if (to >= 0 && value(run.board, to) > value(run.board, worst)) run.move(worst, to);
  }
}

/** One whole run. o: { recall, fresh, self, heavy, place, aim, gadgets, tidy, sham, lie, fake, strength, length, cards }. */
function play(seed, o = {}) {
  const r = seeded(seed);
  const cards = Array.from({ length: o.cards || (o.length === 'short' ? 15 : 25) }, (_, id) => ({ id, fresh: r() < (o.fresh ?? 0.3), selfMarked: r() < (o.self || 0), heavy: r() < (o.heavy ?? 0.1) }));
  const run = createRun(cards, { strength: o.strength || 'stormy', length: o.length || 'full', rng: r });
  const how = o.place || 'smart';
  const give = (better, first = false) => {
    if (o.gadgets === false) return;
    const list = o.only ? (run.plus.has(o.only) || run.tools.has(o.only) ? [] : [{ id: o.only }]) : run.offer({ better, ...(first ? { tools: false } : {}) });
    const pick = list[Math.floor(r() * list.length)];
    if (pick && run.take(pick.id, better)) run.place(pickSpot(run, how, r));
  };
  const seen = { time: 0, shots: 0, cards: 0, bossTurns: 0, bossHits: 0, per: [], power: [] };
  for (;;) {
    const { card, back } = run.ask();
    let ok = r() < (back ? 0.8 : card.fresh ? 0.4 : o.recall ?? 0.75);
    if (card.selfMarked && !back && ok && r() < (o.sham || 0)) ok = false;
    if (!ok && o.lie && card.selfMarked) ok = true;
    if (ok && !back && r() < (o.fake || 0)) ok = false;
    const partly = !ok && !card.selfMarked && r() < 0.2;
    run.rate({ verdict: ok ? 'right' : partly ? 'partly' : 'missed', share: ok ? 1 : partly ? 0.5 : 0 });
    if (run.owed) run.place(pickSpot(run, how, r));
    let gain = 0;
    if (run.boss) seen.bossTurns += 1;
    if (run.spark) { const shot = run.fire(pickAim(run, o.aim, r)).finish(); seen.time += shot.time; seen.shots += 1; seen.cards += shot.cards; if (shot.bossHits) seen.bossHits += 1; gain = run.bank(shot).gain; }
    seen.per.push(gain);
    run.trick();
    const over = run.endTurn();
    if (run.at === 0 && run.turn === 2) give(false, true); // after the second card
    if (!over) continue;
    seen.power.push(run.block.power / run.factor);
    const end = run.endBlock();
    if (end.last || end.lost) return { won: run.won && !end.lost, lit: run.blocks.map((b) => (b.over ? b.lit : null)), bosses: run.blocks.map((b) => b.boss), ...seen };
    give(Boolean(end.boss && end.lit));
    if (o.tidy !== false) tidy(run, r);
    run.nextBlock();
    run.arrive();
  }
}

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
/** Many runs with the same habits: how often they win, and what the shots are like. */
function many(o, n, from = 0) {
  const runs = Array.from({ length: n }, (_, i) => play((from + i) * 7919 + 13, o));
  const at = (list, p) => [...list].sort((a, b) => a - b)[Math.floor(list.length * p)] ?? 0;
  const longest = Math.max(...runs.map((x) => x.lit.length));
  return {
    win: mean(runs.map((x) => (x.won ? 1 : 0))),
    lit: Array.from({ length: longest }, (_, i) => mean(runs.filter((x) => x.lit[i] !== null && x.lit[i] !== undefined).map((x) => (x.lit[i] ? 1 : 0)))),
    power: Array.from({ length: longest }, (_, i) => at(runs.map((x) => x.power[i]).filter((v) => v !== undefined), 0.35)),
    time: mean(runs.map((x) => x.time / Math.max(1, x.shots))), cards: mean(runs.map((x) => x.cards / Math.max(1, x.shots))),
    boss: mean(runs.map((x) => (x.bossTurns ? x.bossHits / x.bossTurns : 0))),
    shots: [0, 2, 5, 10, 15, 24].map((i) => at(runs.map((x) => x.per[i]).filter((v) => v > 0), 0.5)),
  };
}

/** The habits that are compared: how someone plays, and what the deck is like. */
const HABITS = {
  ordinary: {}, 'random aim': { aim: 'random' }, 'random placing': { place: 'random', tidy: false }, 'both random': { aim: 'random', place: 'random', tidy: false }, 'no appliances': { gadgets: false },
  'missing on purpose': { fake: 0.35 }, 'knows 60%': { recall: 0.6 }, 'knows 90%': { recall: 0.9 }, 'all new': { fresh: 1 }, 'none new': { fresh: 0 },
  'self-marked, honest': { self: 1 }, 'self-marked, claims all': { self: 1, lie: true }, 'self-marked, false misses': { self: 1, sham: 0.35 }, 'half self-marked': { self: 0.5 },
  'many heavy': { heavy: 0.5 }, calm: { strength: 'calm' }, wild: { strength: 'wild' }, short: { length: 'short' }, 'short, calm': { length: 'short', strength: 'calm' }, '20 cards': { cards: 20 }, '12 cards': { cards: 12 },
};

/** The same, spread over the processor's cores: { habit: result } for these habits. needs: other targets, to try them out. */
function sweep(names, n, needs = null) {
  const { Worker } = require('node:worker_threads');
  const lanes = Math.max(1, Math.min(names.length, require('node:os').availableParallelism() - 2));
  const results = {};
  const queue = [...names];
  return Promise.all(Array.from({ length: lanes }, () => new Promise((resolve, reject) => {
    const worker = new Worker(__filename, { workerData: { needs } });
    const next = () => { const name = queue.shift(); if (name) worker.postMessage([name, n]); else worker.terminate().then(resolve); };
    worker.on('message', ([name, result]) => { results[name] = result; next(); });
    worker.on('error', reject);
    next();
  }))).then(() => results);
}

for (const id of [...rules.GADGET_IDS, ...rules.TOOL_IDS]) HABITS[`only ${id}`] = { only: id };

module.exports = { play, many, sweep, HABITS, seeded };

const { isMainThread, parentPort, workerData } = require('node:worker_threads');

if (!isMainThread && workerData && 'needs' in workerData) {
  if (workerData.needs) rules.NEEDS.splice(0, 5, ...workerData.needs);
  parentPort.on('message', ([name, n]) => parentPort.postMessage([name, many(HABITS[name], n)]));
} else if (require.main === module) {
  const names = Object.keys(HABITS).filter((name) => !process.argv[3] || process.argv[3].split(',').some((part) => name.includes(part)) || (process.argv[3] === 'habits' && !name.startsWith('only')));
  sweep(names, Number(process.argv[2]) || 200, process.argv[4]?.split(',').map(Number)).then((results) => {
    for (const name of names) {
      const m = results[name];
      console.log(name.padEnd(28), `win ${(m.win * 100).toFixed(0)}%`.padEnd(9), `lit ${m.lit.map((v) => (v * 100).toFixed(0)).join(' ')}`.padEnd(20), `power35 ${m.power.map((v) => Math.round(v)).join(' ')}`.padEnd(34), `boss hit ${(m.boss * 100).toFixed(0)}%`.padEnd(14), `${m.time.toFixed(1)}s`, `bulbs ${m.cards.toFixed(1)}`, `shots ${m.shots.join(' ')}`);
    }
  });
}
