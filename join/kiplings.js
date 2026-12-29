// Two burrows of the same player, one from each computer, become one. Everybody who lives in either comes along. Bits,
// threads and things to buy are counted from what both had the last time they were the same: what each side earned or
// spent since. Nobody knows that when they never met; then the higher number stays, so nothing is there twice.
const { createHash } = require('node:crypto');
const { add, best, pick, same, plain, num } = require('./stats.js');

require('../arcade/kip/pixel.js');
require('../arcade/kiplings/genes.js');
require('../arcade/kiplings/rooms.js');
const { ROOMS, KINDS, WEAR } = globalThis.KipArcadeParts.kiplingRooms;

const HOME = 12; // how many can live in the burrow (life.js)
const [POSTS, PHOTOS, PAGES, TICKETS, DAY] = [24, 12, 12, 3, 10];
const [PINS, POST] = [3, 10]; // letters on the board, and the cards until the post brings one (letters.js)
const HEAD_START = 4; // the warmth that comes with the end of the first two eggs (settle in life.js)
const START = ['eggs', 'play', 'next', 'cards', null]; // how far the introduction is; null: it is over, or there never was one
const THANKS = 6; // bits that come with every letter's gift (letters.js)

const list = (v) => (Array.isArray(v) ? v : []);
const copy = (v) => JSON.parse(JSON.stringify(v));
const short = (v) => createHash('sha1').update(JSON.stringify(v)).digest('hex').slice(0, 6);
const everybody = (s) => [...list(s?.kips), ...list(s?.meadow)];

/** Who somebody is, whatever it is called or wears by now: the genes, and where it came from. */
const kipKey = (k) => JSON.stringify([k.genes?.looks, [...list(k.genes?.habits)].sort(), num(k.gen), list(k.parents), k.came || '']);
const eggKey = (e) => JSON.stringify([e.a, e.b, num(e.gen), e.mark, e.names]);
const letterKey = (l) => JSON.stringify([l.from, l.wants, l.gift]);

const startOf = (s) => Math.max(0, START.indexOf(s?.start ?? null));

/** Nobody has done anything here yet: two eggs that are closed, or (before 2.2) the five who moved in by themselves. */
const isNew = (s) => !num(s.day) && !num(s.cards) && !list(s.meadow).length && list(s.eggs).every((e) => e.first) && !(list(s.kips).length && s.start) && !list(s.closet).length && !list(s.stored).length && Object.keys(plain(s.rooms)).length < 2 && !num(s.warmth);

/**
 * Older versions of the arcade counted ids on each computer for itself, so one id can mean two. Gives every id a second
 * name where it does: the same one on every computer, because it comes from what the thing is.
 */
function ownNames(saves, listOf, keyOf) {
  const ids = new Map(); // key -> the id it goes by
  const taken = new Map(); // id -> key
  const all = saves.filter(Boolean).flatMap(listOf).map((o) => [keyOf(o), o.id]);
  for (const [key, id] of all.sort(([a, x], [b, y]) => (x === y ? (a < b ? -1 : a > b ? 1 : 0) : x < y ? -1 : 1))) {
    if (ids.has(key)) continue;
    const own = taken.has(id) ? `${id}x${short(key)}` : id;
    ids.set(key, own);
    taken.set(own, key);
  }
  return (s) => new Map(listOf(s).map((o) => [o.id, ids.get(keyOf(o))]));
}
function renamed(s, kipIds, eggIds) {
  const kip = (id) => kipIds.get(id) || id;
  for (const k of everybody(s)) { k.id = kip(k.id); if (k.from) k.from = list(k.from).map(kip); if (k.egg) k.egg = eggIds.get(k.egg) || k.egg; }
  for (const e of list(s.eggs)) { e.id = eggIds.get(e.id) || e.id; e.from = list(e.from).map(kip); }
  if (s.pair) s.pair = list(s.pair).map(kip);
  if (s.home) s.home = kip(s.home);
  for (const p of list(s.pages)) p.by = kip(p.by);
  for (const p of list(s.posts)) p.who = kip(p.who);
  return s;
}
/** Days are counted on each computer: all of one side's move along, so nobody gets older or younger by it. */
function onDay(s, day) {
  const by = day - num(s.day);
  for (const k of everybody(s)) { k.born = num(k.born) === k.born || Number.isFinite(k.born) ? k.born + by : day; if (k.stay !== undefined) k.stay += by; }
  for (const f of ['pages', 'posts', 'moments']) for (const o of list(s[f])) if (Number.isFinite(o.day)) o.day += by;
  return s;
}

/** Everything that was bought or won, however it lies about: { 'thing:lamp': 2, 'wear:scarf': 1 }. */
function goods(s) {
  const out = {};
  const one = (name) => { out[name] = (out[name] || 0) + 1; };
  const thing = (t) => { if (t.kind === 'hat') one(`wear:${t.wear}`); else if (KINDS[t.kind]?.price) one(`thing:${t.kind}`); };
  for (const [id, room] of Object.entries(plain(s.rooms))) {
    if (Array.isArray(room?.things)) room.things.forEach(thing); else (ROOMS[id]?.things || []).forEach(([kind]) => thing({ kind }));
  }
  list(s.stored).forEach(thing);
  list(s.closet).forEach((id) => one(`wear:${id}`));
  for (const k of everybody(s)) for (const id of Object.values(plain(k.wear))) if (id) one(`wear:${id}`);
  return out;
}

/** By id: what either has; what one side took away since both had it is gone. */
function together(base, older, newer, keyOf, both) {
  const [b, o, n] = [base, older, newer].map((l) => new Map(list(l).map((x) => [keyOf(x), x])));
  const out = [];
  for (const key of new Set([...n.keys(), ...o.keys()])) {
    if (o.has(key) && n.has(key)) out.push(both ? both(b.get(key), o.get(key), n.get(key)) : n.get(key));
    else if (!b.has(key)) out.push(n.get(key) || o.get(key));
  }
  return out;
}

function sameKip(b, o, n) {
  const was = (f) => (b ? b[f] : undefined);
  const out = { ...o, ...n };
  for (const f of ['name', 'room', 'wear', 'guest', 'leaves', 'place', 'mark']) { const v = pick(was(f), o[f], n[f]); if (v === undefined) delete out[f]; else out[f] = v; }
  const fed = num(o.meals) > num(n.meals) ? o : n; // whoever ate more is as it became
  Object.assign(out, { born: Math.min(o.born, n.born), meals: fed.meals, bulk: fed.bulk, shade: fed.shade, learned: n.learned || o.learned || null, taught: Boolean(o.taught || n.taught) });
  out.genes = b && same(n.genes.habits, b.genes.habits) ? o.genes : same(n.genes.habits, o.genes.habits) ? n.genes : fed.genes;
  const ribbons = list(o.ribbons).length > list(n.ribbons).length ? o.ribbons : n.ribbons;
  if (ribbons) out.ribbons = ribbons;
  return out;
}

function joinBurrows({ base, older, newer }) {
  if (!Array.isArray(older?.kips) || !Array.isArray(newer?.kips)) return Array.isArray(older?.kips) ? older : newer;
  if (!base && isNew(older)) return newer;
  if (!base && isNew(newer)) return older;
  let [b, o, n] = [base && Array.isArray(base.kips) ? base : null, older, newer].map((s) => s && copy(s));
  const day = Math.max(num(o.day), num(n.day));
  const kipsOf = ownNames([b, o, n], everybody, kipKey);
  const eggsOf = ownNames([b, o, n], (s) => list(s.eggs), eggKey);
  [b, o, n] = [b, o, n].map((s) => s && onDay(renamed(s, kipsOf(s), eggsOf(s)), day));
  const was = (f) => (b ? b[f] : undefined);
  const count = (f) => add(b && num(b[f]), o[f], n[f]);
  const out = { ...o, ...n };
  for (const f of new Set([...Object.keys(o), ...Object.keys(n)])) { const v = pick(was(f), o[f], n[f]); if (v === undefined) delete out[f]; else out[f] = v; }

  // ---------------------------------------------------------------- who lives here
  const at = (s) => new Map([...list(s?.kips).map((k) => [k.id, 'home']), ...list(s?.meadow).map((k) => [k.id, 'meadow'])]);
  const [whereB, whereO, whereN] = [b, o, n].map(at);
  const byId = (s) => new Map(everybody(s || {}).map((k) => [k.id, k]));
  const [kipsB, kipsO, kipsN] = [b, o, n].map(byId);
  const twice = []; // the same letter answered with the same one, on both computers
  const [home, meadow] = [[], []];
  const hatched = new Map(); // egg -> who came out: only one can
  // An egg's id without the word of a computer may mean another egg on each, unless both had it. Then nobody is left behind.
  const oneEgg = (id) => /^e\d+[a-z]/.test(id) || list(b?.eggs).some((e) => e.id === id);
  for (const id of new Set([...kipsN.keys(), ...kipsO.keys()])) {
    const [x, y] = [kipsO.get(id), kipsN.get(id)];
    if (!(x && y) && kipsB.has(id)) continue;
    const k = x && y ? sameKip(kipsB.get(id), x, y) : y || x;
    if (k.egg && oneEgg(k.egg)) {
      const other = hatched.get(k.egg);
      if (other) continue;
      hatched.set(k.egg, k);
    }
    const sent = x?.place && y?.place && whereB.get(id) === 'home';
    if (sent && x.place === y.place) twice.push(x.place);
    const to = x?.place || y?.place ? (whereO.get(id) === 'meadow' || whereN.get(id) === 'meadow' ? 'meadow' : 'home') : x && y ? pick(whereB.get(id), whereO.get(id), whereN.get(id)) : (whereN.get(id) || whereO.get(id));
    if (to === 'meadow') {
      const away = whereN.get(id) === 'meadow' ? y : x;
      if (k.place === undefined && (x?.place || y?.place)) k.place = x?.place || y?.place;
      k.stay = Number.isFinite(away?.stay) ? away.stay : day;
      k.born = Math.min(k.born, k.stay);
      meadow.push(k);
    } else { delete k.stay; delete k.place; home.push(k); }
  }
  // One letter was answered and thanked for once.
  let back = 0;
  const lessWear = {};
  for (const place of twice) {
    const letter = [...list(b.letters), ...list(b.gaps).map((g) => g.was)].find((l) => l?.from === place);
    if (!letter) continue;
    back += THANKS + num(letter.gift?.bits);
    if (letter.gift?.wear) lessWear[letter.gift.wear] = (lessWear[letter.gift.wear] || 0) + 1;
    if (letter.gift?.guest) { const i = home.findIndex((k) => k.guest && k.came === place && !kipsB.has(k.id) && !kipsN.has(k.id)); if (i >= 0) home.splice(i, 1); }
  }
  // More than there is room for: those who came from the other computer last go to the Meadow, where nobody gets older.
  const first = new Set([...list(out.pair), out.home, ...list(n.kips).map((k) => k.id)].filter(Boolean));
  const living = home.filter((k) => !k.guest);
  const over = living.filter((k) => !first.has(k.id)).sort((x, y) => num(x.gen) - num(y.gen) || (x.id < y.id ? -1 : 1)).slice(0, Math.max(0, living.length - HOME));
  for (const k of over) { home.splice(home.indexOf(k), 1); k.stay = day; meadow.push(k); }
  out.kips = home;
  out.meadow = meadow;
  out.day = day;
  out.ids = best(o.ids, n.ids);
  out.eggs = together(b?.eggs, o.eggs, n.eggs, (e) => e.id, (_, x, y) => ({ ...x, ...y, sparked: Boolean(x.sparked && y.sparked) })).filter((e) => !hatched.has(e.id) && ![...home, ...meadow].some((k) => k.egg === e.id && num(k.gen) === num(e.gen) && same(list(k.parents), list(e.names))));

  // The introduction goes on where the one who is further is. The first eggs are never more than two, opened or not.
  const start = START[Math.max(startOf(o), startOf(n))];
  if (o.start === undefined && n.start === undefined) delete out.start; else out.start = start;
  const closed = out.eggs.filter((e) => e.first).slice(start === 'eggs' ? Math.max(0, 2 - home.length - meadow.length) : 0);
  out.eggs = out.eggs.filter((e) => !closed.includes(e));
  const twiceWarm = b?.start === 'eggs' && o.start !== 'eggs' && n.start !== 'eggs' ? HEAD_START : 0;

  // ---------------------------------------------------------------- rooms, and what stands in them
  out.rooms = {};
  let paidTwice = 0;
  for (const id of Object.keys(ROOMS)) {
    const [r, x, y] = [b?.rooms?.[id], o.rooms?.[id], n.rooms?.[id]];
    if (!x && !y) continue;
    if (b && !r && x && y) paidTwice += ROOMS[id].price;
    out.rooms[id] = copy(y || x);
    if (x && y) for (const f of ['wall', 'floor']) out.rooms[id][f] = pick(r?.[f], x[f], y[f]);
  }
  for (const k of out.kips) if (!out.rooms[k.room]) k.room = 'nest';
  out.stored = copy(list(n.stored));
  out.closet = [...list(n.closet)];
  const [had, there, here, now] = [b && goods(b), goods(o), goods(n), goods(out)];
  // A room bought on both computers brought its things twice.
  const extra = {};
  if (b) for (const id of Object.keys(ROOMS)) if (!b.rooms?.[id] && o.rooms?.[id] && n.rooms?.[id]) for (const [kind] of ROOMS[id].things) if (KINDS[kind]?.price) extra[`thing:${kind}`] = (extra[`thing:${kind}`] || 0) + 1;
  for (const [id, many] of Object.entries(lessWear)) extra[`wear:${id}`] = (extra[`wear:${id}`] || 0) + many;
  for (const name of [...new Set([...Object.keys(there), ...Object.keys(here), ...Object.keys(now)])].sort()) {
    let want = Math.max(0, add(had && num(had[name]), there[name], here[name]) - num(extra[name])) - num(now[name]);
    const id = name.slice(name.indexOf(':') + 1);
    const wear = name.startsWith('wear:');
    const from = list(o.stored).filter((t) => t.kind === id);
    for (; want > 0; want -= 1) { if (wear) { if (WEAR[id]) out.closet.push(id); else break; } else out.stored.push(copy(from.pop() || { kind: id })); }
    for (; want < 0; want += 1) if (!takeAway(out, id, wear)) break;
  }

  // ---------------------------------------------------------------- what is counted
  for (const f of ['threads', 'sparks', 'warmth', 'news', 'dues', 'grand']) if (o[f] !== undefined || n[f] !== undefined) out[f] = count(f);
  out.warmth = Math.max(0, num(out.warmth) - twiceWarm);
  out.tales = best(o.tales, n.tales);
  out.ticket = Math.min(TICKETS, count('ticket'));
  // The same bits spent on both computers are still only there once: what is missing is paid off by the next ones.
  const debt = (s) => num(s?.bits) - num(s?.owe);
  const bits = b ? debt(o) + debt(n) - debt(b) + paidTwice - back : Math.max(debt(o), debt(n));
  out.bits = Math.max(0, bits);
  if (bits < 0) out.owe = -bits; else delete out.owe;
  const sides = num(older.day) === num(newer.day) ? [o, n] : [num(older.day) > num(newer.day) ? o : n];
  out.today = [...new Set(sides.flatMap((s) => list(s.today)))].slice(0, DAY - 1);
  out.cards = Math.min(DAY - 1, Math.max(out.today.length, ...sides.map((s) => num(s.cards))));
  out.ribbons = Object.fromEntries([...new Set([...Object.keys(plain(o.ribbons)), ...Object.keys(plain(n.ribbons))])].map((ev) => [ev, add(b && num(plain(b.ribbons)[ev]), plain(o.ribbons)[ev], plain(n.ribbons)[ev])]));
  out.asked = { ...plain(o.asked) };
  for (const [key, when] of Object.entries(plain(n.asked))) out.asked[key] = best(out.asked[key], when);
  out.seen = { ...plain(o.seen), ...plain(n.seen) };
  if (out.start === null && (o.start === undefined || n.start === undefined)) out.seen.more = true; // played before there was an introduction

  // ---------------------------------------------------------------- the board and the wall
  const answered = (f, keyOf) => { const left = new Set(list(o[f]).map(keyOf)); const known = new Set(list(b?.[f]).map(keyOf)); return list(n[f]).filter((x) => left.has(keyOf(x)) || !known.has(keyOf(x))); };
  Object.assign(out, board(b, o, n));
  out.events = answered('events', (e) => `${e.ev}:${e.seed}`);
  const byDay = (x, y) => num(y.day) - num(x.day);
  out.posts = together(null, o.posts, n.posts, (p) => `${p.who}:${p.text}`, (_, x, y) => ({ ...y, read: Boolean(x.read || y.read) })).sort(byDay).slice(0, POSTS);
  out.moments = together(null, o.moments, n.moments, (m) => JSON.stringify([m.title, m.text, m.who])).sort(byDay).slice(0, PHOTOS);
  out.pages = together(b?.pages, o.pages, n.pages, (p) => p.key, (_, x, y) => ({ ...x, ...y, day: best(x.day, y.day) })).slice(-PAGES);
  for (const p of out.pages) if (!out.kips.some((k) => k.id === p.by)) p.by = out.kips[0]?.id;
  if (out.home && !out.kips.some((k) => k.id === out.home)) out.home = null;
  return out;
}

/**
 * The letters. The newer side's board stays. What the other one answered since is gone from it, and what the other one took
 * down is down here too: its pin waits for the post (gaps: { pin, was }, was: the letter that can be put back).
 */
function board(b, o, n) {
  const downOf = (s) => new Map(list(s?.gaps).filter((g) => g.was).map((g) => [letterKey(g.was), g]));
  const [downB, downO] = [downOf(b), downOf(o)];
  const [hungB, hungO] = [b, o].map((s) => new Set(list(s?.letters).map(letterKey)));
  const pins = new Map(list(n.gaps).map((g) => [g.pin, g]));
  const rest = [...list(n.letters)];
  const hung = new Map();
  for (let pin = 0; pin < PINS; pin += 1) if (!pins.has(pin) && rest.length) hung.set(pin, rest.shift());
  // Taken down on the newer side: put up again on the other, or answered there.
  const gaps = [];
  for (const g of pins.values()) {
    const key = g.was && letterKey(g.was);
    if (key && downB.has(key) && hungO.has(key)) hung.set(g.pin, g.was);
    else gaps.push({ pin: g.pin, was: key && (hungB.has(key) || downB.has(key)) && !hungO.has(key) && !downO.has(key) ? null : g.was });
  }
  for (const [pin, l] of [...hung]) {
    const key = letterKey(l);
    if (hungO.has(key) || !(hungB.has(key) || downB.has(key))) continue;
    if (downO.has(key) && downB.has(key)) continue; // it was put up again here
    hung.delete(pin);
    if (downO.has(key)) gaps.push({ pin, was: l });
  }
  if (o.gaps === undefined && n.gaps === undefined) return { letters: [...hung.values()] };
  return { letters: [...hung].sort(([x], [y]) => x - y).map(([, l]) => l), gaps, post: gaps.length ? Math.min(POST - 1, best(o.post, n.post)) : 0 };
}

/** Takes one away again, out of the shop's store first. */
function takeAway(s, id, wear) {
  const from = (l, i) => (i < 0 ? false : Boolean(l.splice(i, 1)));
  if (wear ? from(s.closet, s.closet.indexOf(id)) : from(s.stored, s.stored.findIndex((t) => t.kind === id))) return true;
  for (const room of Object.values(s.rooms)) if (Array.isArray(room.things) && from(room.things, room.things.findLastIndex((t) => (wear ? t.kind === 'hat' && t.wear === id : t.kind === id)))) return true;
  if (wear) for (const k of [...s.kips, ...s.meadow]) for (const spot of Object.keys(plain(k.wear))) if (k.wear[spot] === id) { k.wear[spot] = null; return true; }
  return false;
}

module.exports = { joinBurrows, goods, kipKey, isNew };
