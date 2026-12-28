// Watches rooms of random Kiplings without a screen: node .dev/kiplingsWatch.js [rooms] [minutes] [seed] [nest|kitchen|...]
// What they did and how often, whether anybody got stuck, and which habits set each other off.
require('../test/load.js')();
const P = globalThis.KipArcadeParts;
const [rooms, minutes, seed0] = [Number(process.argv[2]) || 12, Number(process.argv[3]) || 10, Number(process.argv[4]) || 1];
const acts = {}; const secs = {}; const chains = {}; const events = {}; let stuck = 0; let longest = 0; let worst = null; const still = []; const len = {}; let missing = 0; const seq = [];
const movers = [0, 0, 0, 0, 0, 0]; let begun = 0; const hops = {}; const lands = {};
for (let n = 0; n < rooms; n += 1) {
  const r = P.kiplingWorld.dice(seed0 + n * 77);
  const w = P.kiplingWorld.createWorld({ r, kiplings: P.kiplingGenes.strangers(r, 5), room: process.argv[5] || 'nest' });
  const last = new Map(); const did = {};
  for (let t = 0; t < minutes * 60 * 30; t += 1) {
    w.step(1 / 30);
    for (const e of w.news()) {
      events[e.type] = (events[e.type] || 0) + 1;
      if (e.type === 'hop' || (e.type === 'land' && e.kip)) { const o = e.type === 'hop' ? hops : lands; const n = e.kip.act?.name || 'wait'; o[n] = (o[n] || 0) + 1; }
      if (e.type === 'land' && !e.kip) lands[`(${e.kind})`] = (lands[`(${e.kind})`] || 0) + 1;
    }
    movers[Math.min(5, w.kips.filter((k) => k.going || k.air || k.climbs || (k.act && ['dig', 'dance'].includes(k.act.name) && k.act.step > 0)).length)] += 1;
    for (const k of w.kips) if (k.act && k.act !== k.seenAct) { k.seenAct = k.act; begun += 1; }
    for (const k of w.kips) {
      const name = k.act ? k.act.name : 'wait';
      secs[name] = (secs[name] || 0) + 1 / 30;
      if (!Number.isFinite(k.x + k.y + k.vx + k.vy) || k.x < 0 || k.x > 480 || k.y < 0 || k.y > 256) throw new Error(`${k.name} is nowhere: ${k.x} ${k.y} ${name} room ${n} t ${w.t}`);
      const l = last.get(k.id) || { x: k.x, y: k.y, t: w.t, act: k.act, name };
      if (Math.hypot(l.x - k.x, l.y - k.y) > 2 || l.act !== k.act || k.asleep || name === 'dance' || name === 'idle' || k.inside) last.set(k.id, { x: k.x, y: k.y, t: w.t, act: k.act, name });
      else { const s = w.t - l.t; if (s > longest) { longest = s; worst = `${name} step ${k.act?.step} room ${n} at ${w.t.toFixed(0)}s x ${k.x.toFixed(0)} y ${k.y.toFixed(0)}`; } if (s > 10 && !l.told) { l.told = true; stuck += 1; still.push(name); } last.set(k.id, l); }
    }
  }
  for (const s of w.story) { did[s.habit] = 1; acts[`${s.habit}:${s.act}`] = (acts[`${s.habit}:${s.act}`] || 0) + 1; len[s.chain.length] = (len[s.chain.length] || 0) + 1; if (s.chain.length > 1) { const c = s.chain.slice(-2).join(' > '); chains[c] = (chains[c] || 0) + 1; } if (s.chain.length > 3) seq.push(s.chain.join(' > ')); }
  const have = new Set(w.kips.flatMap((k) => k.habits)); for (const h of have) if (!did[h]) { missing += 1; console.log('room', n, 'nothing to do for', h); }
}
const all = Object.values(secs).reduce((a, b) => a + b, 0);
const top = (o, k = 1, unit = '') => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([n, v]) => `${n} ${(v * k).toFixed(unit === '%' ? 1 : 1)}${unit}`).join(', ');
const per = 1 / (rooms * minutes);
console.log('time:', top(secs, 100 / all, '%'));
console.log('habit acts a minute:', top(acts, per));
console.log('chains a minute:', top(chains, per));
console.log('chain length:', JSON.stringify(len));
console.log('events a minute:', top(events, per));
const frames = movers.reduce((a, b) => a + b, 0);
console.log('calm: on the move at once', (movers.reduce((a, n, i) => a + n * i, 0) / frames).toFixed(2), '| 0 to 5 of them:', movers.map((n) => `${Math.round((100 * n) / frames)}%`).join(' '), '| acts begun a minute, each:', (begun * per / 5).toFixed(1));
console.log('hops a minute by act:', top(hops, per));
console.log('landings a minute by act:', top(lands, per));
console.log('stuck over 10 s:', stuck, [...new Set(still)].join(','), '| longest still:', longest.toFixed(1), worst, '| habits idle:', missing);
console.log('long chains:', [...new Set(seq)].slice(0, 6).join(' | '));
