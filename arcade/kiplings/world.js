// Kiplings: the room they live in. Where things are and how they fall, roll and pile up, the earth that can be dug, day and
// night, the tags that everything carries, and the player's hand. It has no screen and no sound: it says what happened
// (events) and roomView.js and roomSound.js show it. The same random numbers give the same afternoon.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { showing, habitsOf } = parts.kiplingGenes;
  const { measure } = parts.kiplingBody;
  const { HABITS, choose } = parts.kiplingHabits;
  const { ACTS } = parts.kiplingActs;
  const { FLOOR, ROOMS, KINDS, WEAR } = parts.kiplingRooms;

  // ---------------------------------------------------------------- what every room has in common (its own: rooms.js)
  const W = 480;
  const DEEP = 252; // the floor of a tunnel
  const LEFT = 16;
  const RIGHT = 464;
  const TOP = 26;
  const DAY = 150; // seconds of light, then of night
  const NIGHT = 70;

  const G = 640;
  const HOLE = 11; // half the width of the way down
  const TUNNEL_LASTS = 46;
  const MOST_DUG = 260; // pixels of tunnel at a time
  const MOST_FINDS = 3;
  const MOST_BISCUITS = 4;

  const MOST_SOUPS = 4;
  const MOST_PLANTS = 5;
  const RIPE = 4; // the last picture of a plant: it bears berries
  const GROWS = 34; // seconds from one picture to the next

  // How a body moves, by the body gene: its pace, and whether it bounces along (hop: how high) or slides.
  const GAITS = [
    { id: 'bounce', pace: 34, hop: 7, beat: 2.4 }, { id: 'tiptoe', pace: 30, hop: 1, beat: 4.6 }, { id: 'waddle', pace: 24, hop: 2, beat: 2.6 }, { id: 'inch', pace: 20, hop: 0, beat: 1.5 },
    { id: 'jelly', pace: 26, hop: 10, beat: 1.4 }, { id: 'skip', pace: 38, hop: 5, beat: 3.2 }, { id: 'march', pace: 28, hop: 0, beat: 3 }, { id: 'glide', pace: 32, hop: 0, beat: 0.8 },
    { id: 'totter', pace: 25, hop: 3, beat: 2 }, { id: 'spring', pace: 28, hop: 12, beat: 1.7 }, { id: 'ripple', pace: 22, hop: 0, beat: 1.9 }, { id: 'sway', pace: 24, hop: 1, beat: 1.8 },
  ];
  // How it takes things, by the mouth gene. toss: whether it likes being thrown (above 0) or not.
  const TEMPERS = [{ id: 'cheery', toss: 0.8 }, { id: 'sly', toss: 0.2 }, { id: 'feisty', toss: 0.9 }, { id: 'proper', toss: -0.7 }, { id: 'goofy', toss: 1 }, { id: 'cool', toss: -0.3 }, { id: 'gruff', toss: 0.6 }, { id: 'wise', toss: -0.5 }];

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /**
   * r: random numbers from 0 to 1. kiplings: [{ name, genes }], with an id, an age, a form (body.js), what they wear and a page
   * where the game keeps those. clock: seconds into the day it starts at. room: its id (rooms.js). things: what stands in it, as
   * layout() gives it back; without it the room is as new.
   */
  function createWorld({ r, kiplings, clock = 12, room = 'nest', things = null }) {
    const { shelves: SHELVES, ladder: LADDER, window: WINDOW, nooks: NOOKS, water = null } = ROOMS[room];
    let ids = 0;
    const w = {
      r, t: 0, clock, curtain: false, room, W, FLOOR, DEEP, SHELVES, LADDER, WINDOW, water, G, acts: ACTS,
      stir: 0, // how much the player has been playing with them lately, 0 to 1
      things: [], kips: [], holes: [], tunnels: [], marks: [], events: [], story: [],
      hand: { x: -99, y: -99, vx: 0, vy: 0, here: false, still: 0, holds: null, shake: 0, over: null },
    };
    const say = (type, x, y, more = {}) => { w.events.push({ type, x, y, ...more }); };
    w.say = say;

    // ---------------------------------------------------------------- making things and Kiplings
    function addThing(kind, x, y, more = {}) {
      const k = KINDS[kind];
      const t = { id: `t${ids += 1}`, kind, ...k, look: k.looks ? Math.floor(r() * k.looks) : 0, x, y, vx: 0, vy: 0, turn: 0, rest: true, held: false, by: null, pile: null, on: kind === 'lamp' || kind === 'stove', busy: 0, calm: 0, squash: 0, z: 2 + (ids % 3), cause: null, ...more };
      w.things.push(t);
      return t;
    }
    function removeThing(t) { w.things = w.things.filter((o) => o !== t); for (const k of w.kips) { if (k.carries === t.id) k.carries = null; k.hoard.delete(t.id); } if (w.hand.holds === t.id) w.hand.holds = null; }
    function addKip({ id = null, name, genes, age = 'grown', form = null, wear = null, page = null, learned = null }, x, y = FLOOR) {
      const s = showing(genes);
      const m = measure(genes, form);
      // a baby has no habits yet, a kid the first of them, and what an elder taught it comes on top
      const habits = [...habitsOf(genes).slice(0, age === 'baby' ? 0 : age === 'kid' ? 1 : 2), ...(learned && age !== 'baby' ? [learned] : [])];
      const k = {
        id: id || `k${ids += 1}`, name, genes, form, age, page, wear: { head: null, neck: null, ...wear }, habits: [...new Set(habits)], size: Math.max(0, s.size - (age === 'baby' ? 2 : age === 'kid' ? 1 : 0)), w: m.w, h: m.h, gait: GAITS[s.body], temper: TEMPERS[s.mouth],
        x, y, vx: 0, vy: 0, side: r() < 0.5 ? -1 : 1, z: (w.kips.length % 4) * 1.4 + 0.2, air: false, held: false, rides: null, inside: null, climbs: false,
        joy: 0.55 + r() * 0.3, energy: 0.6 + r() * 0.35, fear: 0, fond: 0.35, asleep: false, puff: 0, glow: 0, spin: 0, turn: 0, stride: r() * 9, going: 0,
        act: null, wait: 0.4 + r() * 5, re: null, echo: null, feel: null, carries: null, hoard: new Set(), nook: null, did: {}, heard: 0, thrown: 0, sank: 0, dizzy: 0,
      };
      // whoever piles things up has a place of its own for it
      if (k.habits.some((h) => HABITS[h].nook)) { const free = NOOKS.filter((n) => !w.kips.some((o) => o.nook === n)); k.nook = free[Math.floor(r() * free.length)] || null; }
      w.kips.push(k);
      return k;
    }
    w.addThing = addThing;
    w.removeThing = removeThing;
    w.addKip = addKip;

    const thing = (id) => w.things.find((t) => t.id === id) || null;
    const kip = (id) => w.kips.find((k) => k.id === id) || null;
    w.thing = thing;
    w.kip = kip;

    // ---------------------------------------------------------------- the ground
    const spanAt = (x) => w.tunnels.find((s) => x >= s.x0 && x <= s.x1) || null;
    const holeAt = (x, half = HOLE) => w.holes.find((h) => h.open > 0.7 && Math.abs(x - h.x) < half) || null;
    const isDeep = (y) => y > FLOOR + 8;
    /** Which floor something belongs to, also while it stands on a pile there. */
    const levelOf = (o) => (isDeep(o.y) ? 'deep' : SHELVES.find((s) => o.x >= s.x0 - 1 && o.x <= s.x1 + 1 && o.y <= s.y + 4 && o.y > s.y - 44)?.id || 'floor');
    Object.assign(w, { spanAt, holeAt, isDeep, levelOf });

    /** The first thing under a body at x, y that would carry it: { y, thing }. slim: it fits down a hole. */
    function under(o, x, y, { slim = true } = {}) {
      if (y > FLOOR + 3) return { y: DEEP };
      let best = slim && holeAt(x) ? { y: DEEP } : { y: FLOOR };
      for (const s of SHELVES) if (x >= s.x0 - 1 && x <= s.x1 + 1 && s.y >= y - 3 && s.y < best.y) best = { y: s.y };
      for (const t of w.things) {
        if (!t.top || t === o || t.held || t.by || !t.rest || t === o.inside) continue;
        const top = t.y - t.top + (t.kind === 'cushion' && t.look === 2 ? 4 : 0);
        if (Math.abs(x - t.x) < t.w / 2 + 1 && top >= y - 3 && top < best.y) best = { y: top, thing: t };
      }
      return best;
    }
    w.under = under;

    /** Digs a stretch of tunnel; stretches that meet become one. */
    function dig(x0, x1, cause) {
      const [a, b] = [clamp(Math.min(x0, x1), LEFT, RIGHT), clamp(Math.max(x0, x1), LEFT, RIGHT)];
      const touching = w.tunnels.filter((s) => s.x0 <= b + 2 && s.x1 >= a - 2 && !s.closing);
      const s = { x0: Math.min(a, ...touching.map((o) => o.x0)), x1: Math.max(b, ...touching.map((o) => o.x1)), left: TUNNEL_LASTS, closing: 0, cause };
      w.tunnels = [...w.tunnels.filter((o) => !touching.includes(o)), s];
      return s;
    }
    function openHole(x, cause) {
      const had = w.holes.find((h) => Math.abs(h.x - x) < HOLE * 2);
      if (had) { had.opens = true; return had; }
      const h = { x: clamp(x, LEFT + 12, RIGHT - 12), open: 0, opens: true, cause };
      w.holes.push(h);
      dig(h.x - 17, h.x + 17, cause);
      return h;
    }
    const inWater = (x) => Boolean(water && x > water.x0 && x < water.x1);
    w.inWater = inWater;
    /** What keeps the earth under it shut. */
    const lid = (t) => (t.w >= 28 || t.rooted || t.fixed) && !t.held && t.rest && Math.abs(t.y - FLOOR) < 4;
    /** What stands so wide over a place that no hole can open there: large things, water, the ladder or somebody's pile. */
    w.covered = (x) => w.things.find((t) => lid(t) && Math.abs(t.x - x) < t.w / 2 + 13)
      || (water && x > water.x0 - 14 && x < water.x1 + 14 ? { x: (water.x0 + water.x1) / 2, w: water.x1 - water.x0 } : null)
      || (Math.abs(x - LADDER.foot) < 24 ? { x: LADDER.foot, w: 20 } : null)
      || w.kips.filter((k) => k.nook && k.nook.y === FLOOR && Math.abs(k.nook.x - x) < 32).map((k) => ({ x: k.nook.x, w: 38 }))[0] || null;
    Object.assign(w, { dig, openHole });
    w.dugShare = () => Math.min(1, w.tunnels.reduce((n, s) => n + s.x1 - s.x0, 0) / MOST_DUG);

    function stepEarth(dt) {
      for (const h of w.holes) if (h.opens && h.open > 0.9 && w.things.some((t) => lid(t) && Math.abs(t.x - h.x) < t.w / 2 + 6)) h.opens = false; // a lid on it
      for (const h of w.holes) h.open = clamp(h.open + (h.opens ? 1.4 : -1.6) * dt, 0, 1);
      for (const s of w.tunnels) {
        if (w.kips.some((k) => k.y > FLOOR + 2 && k.x >= s.x0 - 6 && k.x <= s.x1 + 6)) s.left = Math.max(s.left, 9);
        if (w.hand.holds && isDeep(w.hand.y) && spanAt(w.hand.x) === s) s.left = Math.max(s.left, 3);
        s.left -= dt;
        if (s.left <= 0 && !s.closing) {
          s.closing = 0.001;
          for (const h of w.holes) if (h.x >= s.x0 - 1 && h.x <= s.x1 + 1) h.opens = false;
          // whatever lies down there is given back
          for (const t of w.things) if (isDeep(t.y) && t.x >= s.x0 - 4 && t.x <= s.x1 + 4 && !t.by && !t.held) { t.y = FLOOR; t.vy = -170 - r() * 60; t.vx = (r() - 0.5) * 60; t.rest = false; say('plop', t.x, FLOOR); }
        }
        if (s.closing) s.closing += dt * 1.4;
      }
      w.tunnels = w.tunnels.filter((s) => s.closing < 1);
      w.holes = w.holes.filter((h) => h.open > 0 || h.opens);
    }

    // ---------------------------------------------------------------- light, dark and loud
    const whole = DAY + NIGHT;
    /** 0 in the dark to 1 at noon, from the window alone. */
    function sky() {
      const c = w.clock % whole;
      const edge = 9;
      const day = c < DAY ? Math.min(1, c / edge, (DAY - c) / edge) : 0;
      return clamp(day, 0, 1);
    }
    w.sky = sky;
    w.isNight = () => sky() < 0.3 || w.curtain;
    w.outside = () => (w.curtain ? 0.05 : (0.1 + sky() * 0.9) * ROOMS[room].dim);
    /** How light it is at a place. */
    function lightAt(x, y) {
      let l = isDeep(y) ? 0.05 : w.outside();
      for (const t of w.things) if (t.does === 'light' && t.on) l = Math.max(l, 1.05 - Math.hypot(t.x - x, t.y - 18 - y) / 170 - (isDeep(y) !== isDeep(t.y) ? 0.6 : 0));
      for (const k of w.kips) if (k.glow > 0.2) l = Math.max(l, k.glow * 1.1 - Math.hypot(k.x - x, k.y - y) / 110 - (isDeep(y) !== isDeep(k.y) ? 0.6 : 0));
      return l;
    }
    w.lightAt = lightAt;
    w.dark = (x, y) => lightAt(x, y) < 0.32;

    /** Leaves a tag at a place for a while. */
    function mark(tag, x, y, power, secs, more = {}) { const m = { tag, x, y, power, left: secs, ...more }; w.marks.push(m); return m; }
    /** Something is heard. sudden: they start; otherwise it is only there (music). */
    function noise(x, y, power, { sudden = true, cause = null, from = null } = {}) {
      const m = mark('loud', x, y, power, sudden ? 0.7 : 0.6, { steady: !sudden, cause });
      for (const k of w.kips) {
        const d = Math.hypot(k.x - x, k.y - y);
        const felt = power * (1 - d / 330) * (isDeep(k.y) !== isDeep(y) ? 0.45 : 1) * (k.inside ? 0.7 : 1);
        if (felt > 0.12 && k.id !== from) hear(k, { ...m, power: felt }, sudden);
      }
      return m;
    }
    w.mark = mark;
    w.noise = noise;
    w.feel = feel;

    function hear(k, sign, sudden) {
      if (k.held) { if (sudden && sign.power > 0.35) react(k, 'bang'); return; }
      if (sudden) {
        const used = Math.min(1, k.heard / 3); // the third time in a row it is old news
        const felt = sign.power * (1 - used * 0.75);
        k.heard = Math.min(4, k.heard + 1);
        if (k.asleep && felt > 0.3) { wake(k, sign.cause); react(k, 'bang'); }
        if (!k.asleep && felt > 0.28) {
          k.fear = Math.min(1, k.fear + felt * 0.75);
          react(k, 'bang');
          feel(k, 'bang');
          if (!k.air && !k.climbs && !k.rides) { k.vy = -60 - felt * 70; k.air = true; }
          if (felt > 0.5 && k.carries && !k.puff) drop(k, { toss: true, cause: sign.cause });
          k.side = sign.x >= k.x ? 1 : -1;
          // Fright shows: whoever stands next to it can catch it, but it dies out.
          if (k.fear > 0.6 && !sign.echo) for (const o of w.kips) if (o !== k && Math.hypot(o.x - k.x, o.y - k.y) < 60) sense(o, { tag: 'scared', x: k.x, y: k.y, power: k.fear * 0.8, cause: k.act?.cause || sign.cause });
        }
      }
      sense(k, sign);
    }
    /** Lets its habits answer at once. */
    function sense(k, sign) {
      if (k.held || k.dizzy > 0) return;
      for (const id of k.habits) { const wish = HABITS[id].feels?.(k, w, sign); if (wish && k.act?.name !== wish.act) { begin(k, { ...wish, row: id, habit: id, cause: sign.cause }); return; } }
    }
    w.sense = sense;

    // ---------------------------------------------------------------- what carries a tag
    function place(o, more) { return { x: o.x, y: o.y, ...more }; }
    const seen = (k, t) => !t.held && !t.gone && (!t.by || t.by !== k.id) && (isDeep(t.y) === isDeep(k.y) || w.holes.some((h) => h.open > 0.7)) && canReach(k, t);
    /** One shelf in every room has no way up: only who floats, climbs or is put there gets on it. */
    const HIGH = SHELVES.find((s) => !s.by).id;
    function canReach(k, at) { return levelOf(at) !== HIGH || levelOf(k) === HIGH; }
    w.canReach = canReach;
    function tagged(tag, k) {
      const out = [];
      for (const t of w.things) {
        const has = t.tags.includes(tag) || (t.does === 'light' && t.on && (tag === 'light' || tag === 'warm')) || (tag === 'moving' && (!t.rest || (t.busy > 0 && ['spin', 'march'].includes(t.does)))) || (t.does === 'music' && t.on && tag === 'loud')
          || (tag === 'high' && t.pile) || (tag === 'wet' && t.does === 'pour' && t.busy > 0) || (tag === 'food' && t.kind === 'plant' && t.look >= RIPE);
        if (has && seen(k, t)) out.push(place(t, { thing: t, steady: t.does === 'music', cause: t.cause }));
      }
      if (tag === 'soft') for (let x = 40; x < 460; x += 28) if (!w.holes.some((h) => Math.abs(h.x - x) < 26) && !w.covered(x) && canReach(k, { x, y: FLOOR })) out.push({ x: x + (r() - 0.5) * 12, y: FLOOR });
      if (tag === 'wet' && water) for (let x = water.x0 + 16; x < water.x1; x += 34) out.push({ x, y: FLOOR });
      if (tag === 'high') for (const s of SHELVES) out.push({ x: s.x0 + 14 + r() * (s.x1 - s.x0 - 28), y: s.y, shelf: s });
      if (tag === 'hole' || tag === 'dark') for (const h of w.holes) if (h.open > 0.7) out.push({ x: h.x, y: DEEP, hole: h, cause: h.cause });
      for (const o of w.kips) if (o !== k && ((tag === 'asleep' && o.asleep) || (tag === 'loud' && o.sings) || (tag === 'light' && o.glow > 0.4) || (tag === 'scared' && o.fear > 0.5) || (tag === 'moving' && o.act) || (tag === 'high' && o.puff > 0.3))) out.push(place(o, { kip: o, steady: Boolean(o.sings), cause: o.act?.cause }));
      for (const m of w.marks) if (m.tag === tag && !m.steady) out.push(place(m, { mark: m, cause: m.cause }));
      return out;
    }
    w.tagged = tagged;
    w.company = (k) => w.kips.filter((o) => o !== k && !o.held && !o.inside && !o.rides && canReach(k, o)).map((o) => place(o, { kip: o, moving: Boolean(o.act && ACTS[o.act.name].busy), cause: o.act?.cause }));
    /** How many of the others are up to something: they take turns, unless the player stirs them up. */
    w.bustle = (k) => w.kips.filter((o) => o !== k && o.act && !ACTS[o.act.name].quiet).length;
    w.toys = (k) => w.things.filter((t) => t.roll && !t.pile && !t.by && seen(k, t)).map((t) => place(t, { thing: t, moving: !t.rest && Math.abs(t.vx) > 15, cause: t.cause }));
    w.gadgets = (k) => w.things.filter((t) => t.does && t.does !== 'shed' && !t.by && t.calm <= 0 && seen(k, t)).map((t) => place(t, { thing: t, sounds: Boolean(t.sounds) }));
    /** What can be carried off and stands about: the stuff towers are made of. */
    w.pieces = (k) => w.things.filter((t) => t.carry && t.rest && !t.pile && !t.by && !t.bites && seen(k, t)).map((t) => place(t, { thing: t, cause: t.cause }));
    w.plants = (k) => w.things.filter((t) => t.kind === 'plant' && seen(k, t)).map((t) => place(t, { thing: t, ripe: t.look >= RIPE, cause: t.cause }));
    w.canPlant = () => w.things.filter((t) => t.kind === 'plant').length < MOST_PLANTS;
    /** Whether there is music to dance to. */
    w.music = () => w.things.some((t) => t.does === 'music' && t.on) || w.kips.some((o) => o.sings);
    w.pileOf = (k) => w.things.filter((t) => t.pile === k.id);
    w.canStandOn = (k, o) => !o.air && !o.held && !o.rides && !o.climbs && !o.inside && !w.kips.some((q) => q.rides === o.id) && k.rides !== o.id && k.size <= o.size + 1;
    w.somewhere = (k) => {
      const level = levelOf(k);
      if (level === 'deep') { const s = spanAt(k.x); return s ? { x: s.x0 + r() * (s.x1 - s.x0), y: DEEP } : { x: k.x, y: FLOOR }; }
      const roll = r();
      const [up, hop] = ['ladder', 'hop'].map((by) => SHELVES.find((o) => o.by === by));
      if (roll < 0.22 && level !== up.id) return { x: up.x0 + 18 + r() * (up.x1 - up.x0 - 31), y: up.y };
      if (roll < 0.3 && level === up.id) return { x: hop.x0 + 14 + r() * (hop.x1 - hop.x0 - 28), y: hop.y };
      const s = SHELVES.find((o) => o.id === level);
      if (s && roll < 0.6) return { x: s.x0 + 12 + r() * (s.x1 - s.x0 - 24), y: s.y };
      return { x: 28 + r() * 424, y: FLOOR };
    };

    // ---------------------------------------------------------------- acts
    /** The habits that led here, one after the other: what a chain of events is measured by. */
    const chain = (before, habit) => { const list = before?.habits || []; return { habits: habit && list[list.length - 1] !== habit ? [...list, habit].slice(-6) : list }; };
    function begin(k, wish) {
      if (k.act) finish(k, false);
      const act = ACTS[wish.act];
      k.act = { name: wish.act, row: wish.row, habit: wish.habit, at: wish.at || null, step: 0, t: 0, all: 0, cause: chain(wish.cause || wish.at?.cause, wish.habit), like: wish.like || wish.at?.kip?.id || null };
      k.going = 0; k.crouch = 0; k.goesDown = false; k.descent = null;
      act.start?.(k, w, k.act);
      if (wish.habit) w.story.push({ t: w.t, who: k.id, habit: wish.habit, act: wish.act, chain: k.act.cause.habits });
      if (w.story.length > 4000) w.story.splice(0, 1000);
    }
    function finish(k, done = true) {
      const a = k.act;
      if (!a) return;
      k.act = null;
      k.going = 0;
      k.climbs = false;
      ACTS[a.name].stop?.(k, w, a, done);
      k.did[`${a.row}:${a.name}`] = w.t;
      k.wait = 0.4 + r() * 1.2;
      k.busied = !ACTS[a.name].quiet;
    }
    w.begin = begin;
    w.finish = finish;

    // What it does for a moment, whatever else it is at: seconds each lasts.
    const REACTIONS = { poke: 0.34, giggle: 1, pet: 0.5, bang: 0.55, splat: 0.7, cheer: 1, huff: 0.9, shake: 0.8, gulp: 0.5, nod: 0.5, squeak: 0.4 };
    function react(k, name) { if (k.re && k.re.name === name) { k.re.t = Math.min(k.re.t, 0.06); return; } k.re = { name, t: 0, len: REACTIONS[name] }; }
    function feel(k, icon, secs = 1.4) { k.feel = { icon, t: 0, len: secs }; }
    function wake(k, cause = null) { if (!k.asleep) return; k.asleep = false; if (k.act && ['nap', 'sleepwalk'].includes(k.act.name)) finish(k); if (cause) k.wait = 0.5; }
    Object.assign(w, { react, feel, wake });
    /** Whoever is copying k just now does what happened to k too, a moment later. */
    function echo(k, what) { for (const o of w.kips) if (o.act && o.act.like === k.id && (o.act.name === 'copy' || o.act.row === 'copycat') && !o.held) o.echo = { what, t: 0.32 }; }

    // ---------------------------------------------------------------- carrying and piles
    function take(k, t) {
      if (t.by) { const had = kip(t.by); if (had) { had.carries = null; react(had, 'huff'); feel(had, 'cross'); } }
      if (t.pile) { const owner = kip(t.pile); t.pile = null; if (owner && owner !== k && !owner.asleep && !owner.held && Math.hypot(owner.x - k.x, owner.y - k.y) < 150 && canReach(owner, k)) { feel(owner, 'cross'); react(owner, 'huff'); } }
      t.by = k.id; t.rest = false; t.vx = 0; t.vy = 0; k.carries = t.id;
      t.cause = k.act?.cause || null;
      say('take', t.x, t.y, { kind: t.kind });
    }
    function drop(k, { toss = false, cause = null } = {}) {
      const t = thing(k.carries);
      const friend = kip(k.carries);
      k.carries = null;
      if (friend) { friend.rides = null; friend.air = true; friend.vy = -40; return; }
      if (!t) return;
      t.by = null; t.rest = false; t.x = clamp(k.x + k.side * 6, LEFT, RIGHT); t.y = k.y - 8; t.cause = cause || k.act?.cause || null;
      if (toss) { t.vx = k.side * (30 + r() * 60); t.vy = -120 - r() * 50; }
    }
    /** Puts what it carries on its pile, three wide, then two, then one. */
    function stow(k) {
      const t = thing(k.carries);
      if (!t) return;
      const n = w.pileOf(k).length;
      let row = 0; let at = n; let wide = 4;
      while (at >= wide && wide > 1) { at -= wide; row += 1; wide -= 1; }
      k.carries = null;
      const level = k.nook.y;
      Object.assign(t, { by: null, pile: k.id, rest: true, vx: 0, vy: 0, x: clamp(k.nook.x + (at - (wide - 1) / 2) * 10, LEFT, RIGHT), y: level - row * 8, turn: 0, cause: k.act?.cause || null });
      k.hoard.add(t.id);
      say('stow', t.x, t.y, { n, kind: t.kind });
    }
    /** Puts what it carries on top of its tower. The higher that is, the likelier it is to come down. */
    function build(k) {
      const t = thing(k.carries);
      if (!t) return 0;
      const all = w.pileOf(k);
      const top = all.reduce((y, o) => Math.min(y, o.y - (o.top || o.h) + 1), k.nook.y);
      k.carries = null;
      Object.assign(t, { by: null, pile: k.id, rest: true, vx: 0, vy: 0, x: clamp(k.nook.x + (r() - 0.5) * 6, LEFT, RIGHT), y: top, turn: 0, cause: k.act?.cause || null });
      say('stow', t.x, t.y, { n: all.length, kind: t.kind });
      if (all.length > 2 && r() < (all.length - 2) * 0.17) t.shaky = 0.7;
      return all.length + 1;
    }
    /** A pile comes down: everything on it flies, and it is loud. */
    function scatter(owner, x, power, cause) {
      const all = w.things.filter((t) => t.pile === owner);
      if (!all.length) return;
      for (const t of all) { t.pile = null; t.rest = false; t.vx = (t.x - x) * 3 + (r() - 0.5) * 130; t.vy = -70 - r() * 130 * power; t.cause = cause; }
      if (all.length > 1) { say('crash', x, all[0].y, { n: all.length }); noise(x, all[0].y, 0.42 + all.length * 0.09, { cause }); }
    }
    Object.assign(w, { take, drop, stow, build, scatter });

    // ---------------------------------------------------------------- what happens when a thing is pressed, struck or landed on
    const at = (t, secs, calm) => { t.busy = secs; t.calm = calm; };
    const crumbs = (kind, t, most, more) => { if (w.things.filter((o) => o.kind === kind).length >= most) { say('clank', t.x, t.y); return null; } const b = addThing(kind, t.x, t.y - t.h + 2, { rest: false, vx: (r() < 0.5 ? -1 : 1) * (35 + r() * 60), vy: -190 - r() * 50, ...more }); say('pop', b.x, b.y); return b; };
    const DOES = {
      ring(t, power, cause, from) { at(t, 1.3, 0.5); say('ring', t.x, t.y, { kind: t.kind }); noise(t.x, t.y, 0.75, { cause, from }); },
      light(t) { t.on = !t.on; t.calm = 0.35; say(t.on ? 'lampOn' : 'lampOff', t.x, t.y, { kind: t.kind }); },
      music(t) { t.on = !t.on; t.calm = 0.5; t.plays = 0; say(t.on ? 'radioOn' : 'radioOff', t.x, t.y, { kind: t.kind }); },
      give(t, power, cause) { at(t, 1.6, 1.8); crumbs('biscuit', t, MOST_BISCUITS, { cause }); },
      serve(t, power, cause) { at(t, 1.6, 7); if (w.things.some((o) => o.does === 'light' && o.on && Math.abs(o.x - t.x) < 90)) crumbs('soup', t, MOST_SOUPS, { cause, vy: -120 }); else say('clank', t.x, t.y); },
      whistle(t, power, cause, from) { at(t, 2, 2.6); say('whistle', t.x, t.y - t.h); noise(t.x, t.y, 0.6, { cause, from }); },
      dust(t, power, cause) { at(t, 0.5, 1.2); say('puff', t.x, t.y - 10, { n: 16 }); for (const k of w.kips) if (!k.held && !k.asleep && Math.hypot(k.x - t.x, k.y - t.y) < 44) { react(k, 'squeak'); say('sneeze', k.x, k.y - k.h * 0.6, { kip: k }); k.vx = Math.sign(k.x - t.x || 1) * 70; } mark('moving', t.x, t.y, 0.5, 2, { cause }); },
      quack(t, power, cause, from) { at(t, 0.5, 0.3); say('quack', t.x, t.y); noise(t.x, t.y, 0.34, { cause, from }); },
      pour(t, power, cause) { at(t, 1.4, 1.6); say('pour', t.x, t.y - 8); mark('wet', t.x, t.y, 1, 8, { cause }); for (const p of w.things) if (p.kind === 'plant' && Math.abs(p.x - t.x) < 46 && Math.abs(p.y - t.y) < 12) grow(p, cause); },
      spin(t, power, cause) { t.busy = 3.4; t.calm = 0.4; t.cause = cause; say('spin', t.x, t.y - t.h); },
      march(t, power, cause, from, dir) { at(t, 7, 1); t.way = dir || (r() < 0.5 ? -1 : 1); say('wind', t.x, t.y - 8); },
      honk(t, power, cause, from) { at(t, 0.5, 0.6); say('honk', t.x, t.y - 6, { kind: t.kind }); noise(t.x, t.y, 0.7, { cause, from }); },
      squeeze(t) { at(t, 0.5, 0.3); say('squeeze', t.x, t.y); for (const k of w.kips) if (!k.held && !k.asleep && Math.hypot(k.x - t.x, k.y - t.y) < 40) { feel(k, 'heart'); k.joy = Math.min(1, k.joy + 0.08); k.fear = 0; } },
      boom(t, power, cause, from) { at(t, 0.4, 0.4); say('boom', t.x, t.y - t.h); noise(t.x, t.y, 0.55 + power * 0.3, { cause, from }); for (const o of w.things) if (o !== t && o.rest && !o.fixed && !o.pile && Math.abs(o.x - t.x) < t.w / 2 + 3 && Math.abs(o.y - (t.y - t.top)) < 5) { o.rest = false; o.vy = -190; } },
      shed(t, power, cause) { t.calm = 0.6; say('rustle', t.x, t.y - 12); if (t.look >= RIPE) { t.look = 2; t.grown = 0; for (let i = 0; i < 3; i += 1) addThing('berry', t.x + (i - 1) * 6, t.y - 18, { rest: false, vx: (i - 1) * 55 + (r() - 0.5) * 20, vy: -120 - r() * 60, cause }); } },
      hatch(t) { say('egg', t.x, t.y, { egg: t.egg, id: t.id }); },
    };
    /** A plant gets on: from a sprout to one with berries. */
    function grow(t, cause = null) { if (t.look >= RIPE) return false; t.look += 1; t.grown = 0; t.squash = 1; t.cause = cause; say(t.look >= RIPE ? 'ripe' : 'grow', t.x, t.y - 6 - t.look * 4); return true; }
    w.grow = grow;
    function hit(t, power = 0.5, cause = null, { from = null, dir = 0 } = {}) {
      if (t.gone) return;
      if (t.pile && power > 0.35) scatter(t.pile, t.x - dir * 8, power, cause);
      t.squash = Math.max(t.squash, 0.6 + power * 0.4);
      if (t.calm > 0 && t.does) return;
      t.cause = cause;
      DOES[t.does]?.(t, power, cause, from, dir);
      if (t.kind === 'cushion') { say('puff', t.x, t.y - 8); if (t.look === 2) { t.look = 0; say('fluff', t.x, t.y - 8); } }
      if (t.springs) say('boing', t.x, t.y, { power });
      if (t.hides) { say('thud', t.x, t.y); for (const k of w.kips) if (k.inside === t) { if (power > 0.45) comeOut(k); else { react(k, 'squeak'); say('squeak', k.x, k.y, { kip: k }); } } }
      if (t.roll) { t.rest = false; t.vx += (dir || (r() < 0.5 ? -1 : 1)) * (60 + power * 130); t.vy = -80 - power * 130; say(t.kind === 'ball' ? 'bounce' : 'clink', t.x, t.y, { power }); }
      if (t.kind === 'find') { t.rest = false; t.vy = -110; say('clink', t.x, t.y, { power }); }
    }
    w.hit = hit;

    function goIn(k, box) { k.inside = box; k.x = box.x; k.y = box.y; k.air = false; say('rustle', box.x, box.y); }
    function comeOut(k) { const box = k.inside; if (!box) return; k.inside = null; k.y = box.y - 2; k.air = true; k.vy = -170; k.vx = (r() < 0.5 ? -1 : 1) * 55; say('rustle', box.x, box.y); react(k, 'cheer'); if (k.act) finish(k); }
    Object.assign(w, { goIn, comeOut });

    // ---------------------------------------------------------------- things fall, roll and knock
    function stepThing(t, dt) {
      t.busy = Math.max(0, t.busy - dt);
      t.calm = Math.max(0, t.calm - dt);
      t.squash = Math.max(0, t.squash - dt * 3.2);
      if (t.kind === 'cushion' && t.look === 2) { t.flat = (t.flat || 0) + dt; if (t.flat > 24) { t.look = 0; t.flat = 0; say('fluff', t.x, t.y - 8); } } else t.flat = 0;
      if (t.does === 'music' && t.on) { t.play = (t.play || 0) + dt; t.plays = (t.plays || 0) + dt; if (t.play > 0.5) { t.play = 0; noise(t.x, t.y, 0.55, { sudden: false, cause: t.cause }); } if (t.kind === 'musicbox' ? t.plays > 16 : r() < dt / 45) hit(t); }
      if (t.shaky && (t.shaky -= dt) <= 0) { t.shaky = 0; if (t.pile) scatter(t.pile, t.x + 6, 0.8, t.cause); }
      if (t.kind === 'plant' && t.look < RIPE && (t.grown = (t.grown || 0) + dt) > GROWS) grow(t, t.cause);
      // a wound up robot walks until its spring has run down
      if (t.does === 'march' && t.busy > 0 && t.rest && !t.held && !t.by && !t.pile) { t.x += t.way * 22 * dt; t.steps = (t.steps || 0) + dt; if (t.steps > 0.3) { t.steps = 0; say('tick', t.x, t.y); } if (t.x < LEFT + 12 || t.x > RIGHT - 12) { t.x = clamp(t.x, LEFT + 12, RIGHT - 12); t.way *= -1; } if (w.things.some((o) => o !== t && !o.by && !o.held && o.rest && o.w > 12 && Math.abs(o.y - t.y) < 4 && Math.abs(o.x + 0 - (t.x + t.way * (t.w + o.w) / 2)) < 2)) t.way *= -1; }
      if (t.held) return;
      if (t.by) { const k = kip(t.by); if (!k || k.carries !== t.id) { t.by = null; t.rest = false; return; } t.x = k.x + k.side * (t.eaten ? k.w * 0.3 : 2); t.y = t.eaten ? k.y - k.h * 0.22 : k.y - k.h * (1 + k.puff * 0.25) + 3; return; }
      if (t.rest) {
        if (t.pile) return;
        const s = under(t, t.x, t.y, { slim: t.w < 20 });
        if (s.y > t.y + 1) t.rest = false; else if (s.thing) t.y = s.y;
        return;
      }
      const before = t.y;
      t.vy = Math.min(520, t.vy + G * dt);
      t.x += t.vx * dt;
      if (t.roll) t.turn += (t.vx * dt) / (t.w / 2);
      if (isDeep(t.y)) { const s = spanAt(t.x) || spanAt(t.x - t.vx * dt); if (s && (t.x < s.x0 + t.w / 2 || t.x > s.x1 - t.w / 2)) { t.x = clamp(t.x, s.x0 + t.w / 2, s.x1 - t.w / 2); t.vx *= -0.5; } }
      if (t.x < LEFT || t.x > RIGHT) { t.x = clamp(t.x, LEFT, RIGHT); t.vx *= -0.6; }
      t.y += t.vy * dt;
      if (t.y - t.h < TOP && t.vy < 0) { t.y = TOP + t.h; t.vy = 30; }
      if (t.y > FLOOR + 3 && t.y < DEEP - 20) { const h = holeAt(t.x, HOLE + 4); if (h) t.x = clamp(t.x, h.x - HOLE + t.w / 2, h.x + HOLE - t.w / 2 + 0.01); }
      knock(t);
      const s = under(t, t.x, before, { slim: t.w < 20 });
      if (t.vy > 0 && t.y >= s.y) {
        const speed = t.vy;
        t.y = s.y;
        if (speed > 70) {
          const power = clamp((speed - 60) / 380, 0, 1);
          say('land', t.x, t.y, { kind: t.kind, power });
          t.squash = Math.max(t.squash, 0.4 + power * 0.6);
          if (s.thing) hit(s.thing, 0.3 + power * 0.7, t.cause, { dir: Math.sign(t.vx) });
          if (['ring', 'quack', 'squeeze'].includes(t.does) && speed > 110) hit(t, power, t.cause);
          else if (power > 0.55 && !['cushion', 'ball'].includes(t.kind) && t.w > 14) noise(t.x, t.y, 0.3 + power * 0.25, { cause: t.cause });
          if (s.thing?.kind === 'cushion' || s.thing?.springs) { t.vy = -speed * (s.thing.springs ? 0.85 : 0.55); t.vx *= 0.8; return; }
          if (inWater(t.x) && !isDeep(t.y)) { say('splash', t.x, t.y, { power }); t.vx *= 0.3; if (t.floats) t.vy = -speed * 0.3; else t.vy = 0; return; }
          t.vy = -speed * t.bounce;
        } else t.vy = 0;
        t.vx *= t.roll ? 0.985 : 0.55;
        if (Math.abs(t.vy) < 40) { t.vy = 0; const slow = t.roll ? 26 * dt : 400 * dt; t.vx = Math.abs(t.vx) <= slow ? 0 : t.vx - Math.sign(t.vx) * slow; if (Math.abs(t.vx) < 3) { t.vx = 0; t.rest = true; if (t.look === 0 && t.roll) t.turn = Math.round(t.turn / (Math.PI / 4)) * (Math.PI / 4); } }
      }
    }
    /** What a fast thing runs into on its way. */
    function knock(t) {
      const speed = Math.hypot(t.vx, t.vy);
      if (speed < 75) return;
      t.last = Math.max(0, (t.last || 0) - 1);
      if (t.last) return;
      for (const o of w.things) {
        if (o === t || o.held || o.by || !o.rest || Math.abs(o.x - t.x) > (o.w + t.w) / 2 - 2 || t.y < o.y - o.h - 2 || t.y - t.h > o.y) continue;
        t.last = 14;
        hit(o, clamp(speed / 330, 0.3, 1), t.cause, { dir: Math.sign(t.vx) });
        if (!o.roll) t.vx *= -0.55;
        return;
      }
      for (const k of w.kips) {
        if (k.held || k.inside || k.id === t.skip || Math.abs(k.x - t.x) > (k.w + t.w) / 2 - 3 || t.y < k.y - k.h || t.y - t.h > k.y) continue;
        t.last = 16;
        bonk(k, t, speed);
        return;
      }
    }
    /** A Kipling is struck by a thing: it takes what it likes, sends a ball back, or rubs its head. */
    function bonk(k, t, speed) {
      const dir = Math.sign(t.vx) || (r() < 0.5 ? 1 : -1);
      say('bonk', k.x, k.y - k.h, { kip: k, power: clamp(speed / 300, 0.2, 1) });
      if (k.asleep) wake(k, t.cause);
      const wants = k.habits.some((id) => HABITS[id].seeks.some((tag) => t.tags.includes(tag) && KINDS[t.kind].carry)) && !k.carries;
      if (wants && !k.air && !k.puff) { react(k, 'gulp'); feel(k, 'heart'); k.joy = Math.min(1, k.joy + 0.15); if (k.act) finish(k); take(k, t); begin(k, { act: k.nook ? 'collect' : 'stroll', at: k.nook ? place(t, { thing: t }) : w.somewhere(k), row: k.nook ? 'hoarder' : 'stroll', habit: k.nook ? 'hoarder' : null }); return; }
      if (t.wear && !k.air) { dress(k, t); return; }
      if (t.bites && !k.air && !k.puff) { begin(k, { act: 'snack', at: place(t, { thing: t }), row: 'snack' }); return; }
      if (t.kind === 'ball' && k.energy > 0.25) { t.vx = -dir * (70 + r() * 90); t.vy = -170 - r() * 90; t.cause = k.act?.cause || t.cause; react(k, 'nod'); k.joy = Math.min(1, k.joy + 0.08); return; }
      react(k, speed > 230 ? 'splat' : 'huff');
      feel(k, speed > 230 ? 'star' : 'cross');
      t.vx = -dir * 40; t.vy = -90;
    }

    /** Puts on what was thrown or held over its head. What it wore there before falls off. */
    function dress(k, t) {
      const spot = WEAR[t.wear].at;
      undress(k, spot);
      k.wear[spot] = t.wear;
      removeThing(t);
      react(k, 'cheer'); feel(k, 'shine');
      say('dress', k.x, k.y - k.h, { kip: k, wear: t.wear });
    }
    function undress(k, spot, dir = 0) {
      const had = k.wear[spot];
      if (!had) return null;
      k.wear[spot] = null;
      return addThing('hat', k.x, k.y - k.h, { wear: had, tags: WEAR[had].shiny ? ['shiny'] : [], rest: false, vx: dir * 60 + (r() - 0.5) * 70, vy: -130, skip: k.id });
    }
    Object.assign(w, { dress, undress });

    // ---------------------------------------------------------------- Kiplings fall, ride, feel and choose
    function land(k, s, speed) {
      k.air = false; k.vy = 0; k.y = s.y;
      const power = clamp((speed - 110) / 340, 0, 1);
      const thrown = k.thrown > 0;
      say('land', k.x, k.y, { kip: k, power, soft: s.thing?.kind === 'cushion' });
      k.land = Math.max(k.land || 0, 0.25 + power * 0.75);
      // onto somebody's head
      if (!isDeep(k.y) && !s.thing) {
        const o = w.kips.find((q) => q !== k && !q.held && !q.inside && !q.air && Math.abs(q.x - k.x) < q.w * 0.5 && Math.abs(q.y - k.y) < 4 && thrown);
        if (o) { react(o, 'splat'); feel(o, 'star'); o.asleep && wake(o); echo(o, 'splat'); }
      }
      if (s.thing) {
        const t = s.thing;
        if ((t.kind === 'cushion' && speed > 150) || (t.springs && speed > 60)) { hit(t, 0.4, k.act?.cause); t.hops = w.t - (t.hopped || -9) < 1.6 ? (t.hops || 0) + 1 : 0; t.hopped = w.t; k.vy = -Math.min(t.springs || 330, t.springs ? t.springs * 0.75 ** t.hops : speed * 0.72); if (k.vy > -90) { k.vy = 0; k.vx = (r() < 0.5 ? -1 : 1) * 70; return; } k.air = true; k.joy = Math.min(1, k.joy + 0.1); k.vx *= 0.7; if (!k.cheered) { k.cheered = 1; react(k, 'cheer'); say('cheer', k.x, k.y, { kip: k }); } return; }
        if (t.hides && speed > 90 && !w.kips.some((q) => q.inside === t)) { hit(t, 0.3, null); goIn(k, t); feel(k, 'dots'); k.thrown = 0; begin(k, { act: 'hide', at: place(t, { thing: t }), row: 'peep' }); return; }
        if (speed > 100) hit(t, 0.35 + power * 0.6, k.act?.cause || null);
      }
      for (const t of w.things) if (t.pile && Math.abs(t.x - k.x) < 18 && Math.abs(t.y - k.y) < 30 && speed > 130 && t.pile !== k.id) { scatter(t.pile, k.x, 0.6 + power, k.act?.cause || k.cause || null); break; }
      if (inWater(k.x) && !s.thing && !isDeep(k.y)) say('splash', k.x, k.y, { power: Math.max(0.3, power), kip: k });
      if (speed > 90) k.vx *= 0.35; else k.vx = 0;
      if (k.asleep && power > 0.35) wake(k);
      if (thrown) {
        k.thrown = 0;
        const likes = k.temper.toss;
        if (power > 0.62) { k.dizzy = 1.1; react(k, 'splat'); feel(k, 'star', 1.5); echo(k, 'splat'); say('splat', k.x, k.y, { kip: k }); }
        if (likes > 0.5 && !k.asleep) { k.joy = Math.min(1, k.joy + 0.2); k.fond = Math.min(1, k.fond + 0.12); k.again = 0.9; } else if (likes < 0 && power > 0.3) { k.joy = Math.max(0.1, k.joy - 0.05); k.sulk = 0.9; }
      }
      if (speed > 160 && s.thing?.kind !== 'cushion') { const m = 0.1 + power * 0.25; if (m > 0.24) noise(k.x, k.y, m, { cause: k.act?.cause || null, from: k.id }); }
    }

    function stepKip(k, dt) {
      k.heard = Math.max(0, k.heard - dt / 5);
      k.fear = Math.max(0, k.fear - dt * 0.16);
      k.joy += (0.55 - k.joy) * dt * 0.012;
      k.land = Math.max(0, (k.land || 0) - dt * 3.4);
      k.dizzy = Math.max(0, k.dizzy - dt);
      k.energy = clamp(k.energy + (k.asleep ? dt / 17 : -dt / (k.age === 'elder' ? 130 : 230)), 0, 1);
      if (k.feel && (k.feel.t += dt) > k.feel.len) k.feel = null;
      if (k.re && (k.re.t += dt) > k.re.len) k.re = null;
      if (k.echo && (k.echo.t -= dt) <= 0) { react(k, k.echo.what); if (k.echo.what === 'bang' && !k.air) { k.vy = -90; k.air = true; } k.echo = null; }
      for (const id of k.habits) HABITS[id].always?.(k, w, dt);
      if (!k.air) k.cheered = 0;
      if (k.puff > 0 && k.act?.name !== 'swell') k.puff = Math.max(0, k.puff - dt * 1.6);
      if (k.held) { k.cause = null; return; }
      if (k.rides) {
        const o = kip(k.rides) || null;
        if (!o || o.rides === k.id) { k.rides = null; k.air = true; return; }
        k.x += (o.x + (o.carries === k.id ? 0 : Math.sin(w.t * 2.2) * 1.2) - k.x) * Math.min(1, dt * 14); k.y = o.y - o.h * (1 + o.puff * 0.25) + 2 - (o.lift || 0); k.side = o.side;
        if (o.held && k.act?.name === 'perch') { hopOff(k); return; }
      }
      if (k.inside) { k.x = k.inside.x; k.y = k.inside.y; if (k.inside.held || !k.inside.rest) { k.act.all = Math.min(k.act.all, 4); return; } }
      if (k.air && !k.rides) {
        const before = k.y;
        if (k.act?.name !== 'swell' || k.act.step === 0) k.vy = Math.min(480, k.vy + G * dt);
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        k.turn += k.spin * dt;
        const half = k.w * 0.35;
        if (k.y > FLOOR + 3) {
          const h = holeAt(k.x, HOLE + 8);
          if (k.y < DEEP - 26 && h) k.x += (h.x - k.x) * Math.min(1, dt * 12);
          else { const s = spanAt(k.x); if (s) k.x = clamp(k.x, s.x0 + 6, s.x1 - 6); }
        }
        if (k.x < LEFT + half || k.x > RIGHT - half) { if (Math.abs(k.vx) > 150) { say('bonk', k.x, k.y - k.h / 2, { kip: k, power: 0.7 }); k.land = 0.7; } k.x = clamp(k.x, LEFT + half, RIGHT - half); k.vx *= -0.55; k.spin *= -0.6; }
        if (k.y - k.h < TOP && k.vy < 0) { if (k.vy < -140) { say('bonk', k.x, TOP, { kip: k, power: 0.6 }); k.land = 0.6; } k.y = TOP + k.h; k.vy = 20; }
        if (k.vy > 0) {
          // on the way down: somebody's head, else the ground
          const o = w.kips.find((q) => q !== k && w.canStandOn(k, q) && Math.abs(q.x - k.x) < q.w * 0.42 && before <= q.y - q.h + 4 && k.y >= q.y - q.h + 2);
          if (o && k.vy < 330 && (k.thrown > 0 || k.act?.name === 'perch')) { k.rides = o.id; k.air = false; k.turn = 0; k.spin = 0; react(o, 'poke'); say('stack', k.x, k.y, { kip: k }); feel(o, 'quest'); k.thrown = 0; if (k.act?.name !== 'perch') begin(k, { act: 'perch', at: place(o, { kip: o }), row: 'perch' }); k.act.step = 2; k.act.t = 0; return; }
          const s = under(k, k.x, before);
          if (k.y >= s.y && k.act?.name === 'swell' && k.act.step === 1 && k.act.t < k.act.for) { k.y = s.y - 0.5; k.vy = Math.min(k.vy, -4); } else if (k.y >= s.y) { const speed = k.vy; k.turn = 0; k.spin = 0; land(k, s, speed); }
        }
        if (k.act?.name !== 'swell' && !(k.act?.name === 'copy')) return;
      } else if (!k.rides && !k.climbs && !k.inside) {
        const s = under(k, k.x, k.y, { slim: k.act?.name !== 'dig' });
        if (s.y > k.y + 3) { k.air = true; if (s.y === DEEP && !k.asleep && !k.goesDown) { react(k, 'bang'); say('whoa', k.x, k.y, { kip: k }); } k.goesDown = false; return; }
        k.y = s.y;
        if (Math.abs(k.vx) > 2) { k.x = clamp(k.x + k.vx * dt, LEFT + 8, RIGHT - 8); k.vx *= Math.max(0, 1 - dt * 7); }
        // a Kipling underground stays in the earth that has been dug
        if (isDeep(k.y)) { const q = spanAt(k.x) || w.tunnels.slice().sort((a, b) => Math.min(Math.abs(a.x0 - k.x), Math.abs(a.x1 - k.x)) - Math.min(Math.abs(b.x0 - k.x), Math.abs(b.x1 - k.x)))[0]; if (q) k.x = clamp(k.x, q.x0 + 4, q.x1 - 4); else { k.y = FLOOR; k.air = true; k.vy = -150; say('plop', k.x, FLOOR); } }
      }
      if (k.dizzy > 0 || (k.re && ['splat', 'giggle', 'bang', 'shake'].includes(k.re.name))) return;
      if (k.again > 0 && (k.again -= dt) <= 0 && !k.air) { react(k, 'cheer'); feel(k, 'heart'); say('again', k.x, k.y, { kip: k }); if (w.hand.here && !w.hand.holds) begin(k, { act: 'come', at: { x: w.hand.x, y: w.hand.y }, row: 'hand' }); return; }
      if (k.sulk > 0 && (k.sulk -= dt) <= 0) { react(k, 'huff'); feel(k, 'cross'); say('huff', k.x, k.y, { kip: k }); return; }
      if (k.act) {
        const a = k.act;
        a.t += dt; a.all += dt;
        // Getting nowhere: it gives up and wants something else.
        if ((a.step > 0 && !(a.step === 1 && k.carries && ['stack', 'collect'].includes(a.name))) || k.asleep || k.air || k.climbs || Math.hypot((a.x0 ?? -99) - k.x, (a.y0 ?? -99) - k.y) > 3) { a.x0 = k.x; a.y0 = k.y; a.still = 0; } else if ((a.still = (a.still || 0) + dt) > 3 && !['idle', 'follow', 'copy', 'swell'].includes(a.name)) { feel(k, 'dots'); finish(k); return; }
        const over = ACTS[a.name].tick(k, w, a, dt);
        if (k.act === a && (over || a.all > (ACTS[a.name].limit || 16))) finish(k);
        return;
      }
      if ((k.wait -= dt) <= 0) { if (k.fear > 0.62) begin(k, { act: 'hide', at: null, row: 'peep' }); else begin(k, choose(k, w)); }
    }
    function hopOff(k) { k.rides = null; k.air = true; k.vy = -120; k.vx = (r() < 0.5 ? -1 : 1) * 60; if (k.act?.name === 'perch') finish(k); }
    w.hopOff = hopOff;

    /** They do not stand inside each other for long. */
    function apart(dt) {
      for (let i = 0; i < w.kips.length; i += 1) for (let j = i + 1; j < w.kips.length; j += 1) {
        const [a, b] = [w.kips[i], w.kips[j]];
        if ([a, b].some((k) => k.held || k.air || k.rides || k.climbs || k.inside) || Math.abs(a.y - b.y) > 6) continue;
        const d = b.x - a.x; const room = (a.w + b.w) * 0.36;
        if (Math.abs(d) >= room) continue;
        if (a.going || b.going) continue; // on their way they pass in front of each other
        const push = ((room - Math.abs(d)) * (d >= 0 ? 1 : -1) || 1) * dt * 2.4;
        for (const [k, by] of [[a, -push], [b, push]]) if (!k.asleep && k.act?.name !== 'dig') { const s = SHELVES.find((o) => o.id === levelOf(k)); k.x = clamp(k.x + by, s ? s.x0 + 6 : LEFT + 8, s ? s.x1 - 4 : RIGHT - 8); }
      }
    }

    // ---------------------------------------------------------------- the hand
    const hand = w.hand;
    /** What is under a point: a Kipling first, then a small thing, then a large one. */
    function pick(x, y) {
      const inKip = (k) => !k.inside && Math.abs(x - k.x) < k.w / 2 + 2 && y < k.y + 3 - (k.lift || 0) && y > k.y - k.h - 7 - (k.lift || 0);
      const inThing = (t) => Math.abs(x - t.x) < t.w / 2 + 3 && y < t.y + 3 && y > t.y - t.h - 3;
      const kips = w.kips.filter(inKip).sort((a, b) => b.z - a.z);
      const things = w.things.filter((t) => !t.by && !(t.fixed && !t.does && !t.hides) && inThing(t)).sort((a, b) => a.w * a.h - b.w * b.h);
      return kips[0] || things[0] || null;
    }
    w.pick = pick;
    const stirred = (n) => { w.stir = Math.min(1, w.stir + n); };
    w.handAt = (x, y, dt, here = true) => {
      const moved = Math.hypot(x - hand.x, y - hand.y);
      const secs = Math.max(dt, 0.004);
      hand.vx += ((x - hand.x) / secs - hand.vx) * 0.45; hand.vy += ((y - hand.y) / secs - hand.vy) * 0.45;
      if (hand.holds) { const jerk = Math.hypot((x - hand.x) / secs - hand.vx, (y - hand.y) / secs - hand.vy); hand.shake = clamp(hand.shake + Math.min(jerk, 1500) / 9000 - dt * 0.5, 0, 1.4); } else hand.shake = 0;
      hand.still = moved > 0.8 ? 0 : hand.still + dt;
      Object.assign(hand, { x, y, here });
      hand.over = !here || hand.holds ? null : pick(x, y)?.id || null;
    };
    function stepHand(dt) {
      const o = hand.holds && (kip(hand.holds) || thing(hand.holds));
      if (!o) return;
      const isKip = Boolean(o.genes);
      // It hangs from the hand by its head, and follows with a little weight.
      const [tx, ty] = [hand.x, clamp(hand.y + (isKip ? o.h + 3 : o.h * 0.5), TOP + o.h, isDeep(hand.y) && spanAt(hand.x) ? DEEP : FLOOR)];
      const f = Math.min(1, dt * 26);
      o.x += (clamp(tx, LEFT + 4, RIGHT - 4) - o.x) * f; o.y += (ty - o.y) * f;
      if (isKip) {
        o.swing = (o.swing || 0) + ((clamp(hand.vx / 260, -1.1, 1.1) - (o.swing || 0)) * Math.min(1, dt * 7));
        if (hand.shake > 0.85) { hand.shake = 0.2; react(o, 'shake'); feel(o, 'star'); o.dizzy = 0.8; if (o.carries) drop(o, { toss: true }); say('shake', o.x, o.y, { kip: o }); if (o.puff) o.puff = 0; }
      }
    }
    /** Picks up what is there, or the one with this id. Gives back what it was, or null. */
    w.grab = (x, y, id = null) => {
      const named = id && (kip(id) || thing(id));
      const o = named && !named.inside && !named.by ? named : pick(x, y);
      if (!o || hand.holds || o.fixed) return null;
      stirred(0.3);
      hand.holds = o.id; hand.shake = 0; o.held = true;
      if (o.genes) {
        if (o.act) finish(o, false);
        for (const q of w.kips) if (q.rides === o.id && q.id !== o.carries) hopOff(q);
        const had = w.kips.find((q) => q.carries === o.id); if (had) had.carries = null;
        o.rides = null; o.air = false; o.climbs = false; o.spin = 0; o.turn = 0; o.dizzy = 0; o.vx = 0; o.vy = 0; o.swing = 0; o.again = 0; o.sulk = 0;
        // someone fast asleep is carried on sleeping
        if (!o.asleep) o.fond = Math.min(1, o.fond + 0.02);
        echo(o, 'bang');
        say('lift', o.x, o.y, { kip: o });
      } else {
        const owner = o.pile && kip(o.pile);
        if (owner && !owner.asleep && !owner.held) { feel(owner, 'cross'); react(owner, 'huff'); say('huff', owner.x, owner.y, { kip: owner }); }
        if (o.rooted) { say('rustle', o.x, o.y); o.rooted = false; }
        o.pile = null; o.rest = false; o.vx = 0; o.vy = 0;
        say('take', o.x, o.y, { kind: o.kind });
      }
      return o;
    };
    /** Lets go: gently, or with the swing the hand had. */
    w.release = (vx = hand.vx, vy = hand.vy) => {
      const o = hand.holds && (kip(hand.holds) || thing(hand.holds));
      hand.holds = null;
      if (!o) return null;
      o.held = false;
      stirred(0.2);
      const speed = Math.hypot(vx, vy);
      const k = speed > 90 ? Math.min(1, 430 / speed) * 0.8 : 0;
      o.vx = vx * k; o.vy = vy * k;
      if (o.genes) {
        o.air = true; o.thrown = 1; o.cause = null;
        o.spin = Math.abs(o.vx) > 110 ? clamp(o.vx / 34, -9, 9) : 0;
        if (k) say('throw', o.x, o.y, { kip: o });
        if (o.puff > 0.2 && !k) o.thrown = 0;
      } else {
        o.rest = false; o.last = 4; o.cause = null;
        // the box over somebody's head: now they are in it
        if (o.wear) { const q = w.kips.find((n) => !n.held && !n.inside && Math.abs(n.x - o.x) < n.w / 2 + 5 && o.y > n.y - n.h - 26 && o.y < n.y + 4); if (q) { dress(q, o); return o; } }
        if (o.hides) { const q = w.kips.find((n) => !n.held && !n.air && !n.inside && !n.rides && Math.abs(n.x - o.x) < 15 && n.y >= o.y - 6 && n.y - o.y < 60); if (q && !w.kips.some((n) => n.inside === o)) { o.x = q.x; if (q.act) finish(q); goIn(q, o); feel(q, 'quest'); begin(q, { act: 'boxed', at: place(o, { thing: o }), row: 'peep' }); } }
      }
      return o;
    };
    /** A tap with a finger. */
    w.poke = (x, y) => {
      const o = pick(x, y);
      stirred(0.25);
      if (!o) {
        if (WINDOW.curtains && Math.abs(x - WINDOW.x) < WINDOW.w / 2 && Math.abs(y - WINDOW.y) < WINDOW.h / 2) { w.curtain = !w.curtain; say(w.curtain ? 'curtainShut' : 'curtainOpen', WINDOW.x, WINDOW.y); return 'curtain'; }
        const h = w.holes.find((q) => Math.abs(q.x - x) < 16 && y > FLOOR - 8);
        if (h && !w.kips.some((k) => k.y > FLOOR + 2 && spanAt(k.x) === spanAt(h.x))) { const s = spanAt(h.x); if (s) s.left = 0; say('fill', x, FLOOR); return 'hole'; }
        if (y > FLOOR - 6 && inWater(x)) { say('splash', x, FLOOR, { power: 0.6 }); mark('moving', x, FLOOR, 0.6, 3); mark('wet', x, FLOOR, 0.6, 3); return 'water'; }
        if (y > FLOOR - 4) { say('dirt', x, FLOOR, { n: 4 }); mark('soft', clamp(x, 40, 440), FLOOR, 1, 7); mark('moving', x, FLOOR, 0.6, 3); return 'ground'; }
        return null;
      }
      if (!o.genes) { hit(o, 0.5, null, { dir: x < o.x ? 1 : -1 }); return o; }
      o.pokes = (w.t - (o.poked ?? -9) < 0.9 ? o.pokes : 0) + 1;
      o.poked = w.t;
      o.side = x >= o.x ? 1 : -1;
      if (o.asleep) { if (o.pokes >= 2 || r() < 0.35) { wake(o); feel(o, 'quest'); react(o, 'bang'); } else react(o, 'poke'); say('snore', o.x, o.y, { kip: o }); return o; }
      if (o.puff > 0.3 && o.act?.name === 'swell') { o.act.step = 3; o.act.t = 0; react(o, 'poke'); say('poke', o.x, o.y, { kip: o }); return o; }
      if (o.pokes >= 3) { react(o, 'giggle'); feel(o, 'note'); o.joy = Math.min(1, o.joy + 0.08); o.fond = Math.min(1, o.fond + 0.05); say('giggle', o.x, o.y, { kip: o }); echo(o, 'giggle'); if (o.pokes > 7 && o.temper.toss < 0.5) { o.pokes = 0; react(o, 'huff'); feel(o, 'cross'); say('huff', o.x, o.y, { kip: o }); w.begin(o, { act: 'stroll', at: { x: clamp(o.x + (o.x > x ? 90 : -90), 24, 456), y: o.y }, row: 'stroll' }); } } else { react(o, 'poke'); say('poke', o.x, o.y, { kip: o }); echo(o, 'poke'); }
      return o;
    };
    /** Stroking: far is how many pixels the hand moved over it just now. */
    w.stroke = (id, far) => {
      const k = kip(id);
      if (!k || k.held) return;
      k.stroked = (w.t - (k.strokedAt || -9) < 0.5 ? k.stroked || 0 : 0) + far;
      k.strokedAt = w.t;
      if (k.stroked < 26) return;
      if (!k.re || k.re.name !== 'pet') { react(k, 'pet'); say('purr', k.x, k.y, { kip: k }); echo(k, 'pet'); }
      k.re.t = 0;
      k.joy = Math.min(1, k.joy + far * 0.0016); k.fond = Math.min(1, k.fond + far * 0.0009); k.fear = Math.max(0, k.fear - far * 0.004);
      if (k.stroked > 90 && (!k.feel || k.feel.icon !== 'heart' || k.feel.t > 0.9)) { feel(k, 'heart'); say('heart', k.x, k.y - k.h, { kip: k }); k.stroked = 40; }
    };

    // ---------------------------------------------------------------- time
    /** dt in seconds. Long stretches are taken in small steps, so a slow computer gets the same room. */
    w.step = (dt) => {
      for (let left = Math.min(dt, 0.25); left > 1e-6; left -= 1 / 60) {
        const d = Math.min(left, 1 / 60);
        w.t += d;
        const was = w.isNight();
        w.clock += d;
        w.stir = Math.max(0, w.stir - d / 30);
        if (was !== w.isNight() && !w.curtain) say(w.isNight() ? 'night' : 'morning', W / 2, 60);
        for (const m of w.marks) m.left -= d;
        if (w.marks.length) w.marks = w.marks.filter((m) => m.left > 0);
        stepEarth(d);
        stepHand(d);
        for (const t of [...w.things]) stepThing(t, d);
        for (const k of w.kips) stepKip(k, d);
        apart(d);
      }
    };
    /** What happened since the last time it was asked. */
    w.news = () => { const list = w.events; w.events = []; return list; };

    /** A key, a cap or a button out of the earth, unless enough of them lie about. */
    w.find = (x, cause) => {
      if (w.things.filter((t) => t.kind === 'find').length >= MOST_FINDS) return null;
      const looks = [3, 4, 5].filter((n) => !w.things.some((t) => t.kind === 'find' && t.look === n));
      const t = addThing('find', x, DEEP - 6, { look: looks[Math.floor(r() * looks.length)], rest: false, vy: -90, vx: (r() - 0.5) * 40, cause });
      say('find', x, DEEP - 10);
      return t;
    };

    // ---------------------------------------------------------------- coming and going
    /** Takes one out of the room, with what it carries put down. */
    w.removeKip = (id) => {
      const k = kip(id);
      if (!k) return null;
      if (k.act) finish(k, false);
      if (k.carries) drop(k);
      for (const o of w.kips) if (o.rides === id) hopOff(o);
      for (const t of w.things) { if (t.pile === id) t.pile = null; if (t.by === id) t.by = null; }
      if (hand.holds === id) hand.holds = null;
      w.kips = w.kips.filter((o) => o !== k);
      return k;
    };
    /** Somebody comes up out of the earth: all rooms of the burrow hang together down there. */
    w.arrive = (k, x = null) => {
      let to = x;
      for (let i = 0; to === null && i < 40; i += 1) { const v = 40 + r() * 400; if (!w.covered(v)) to = v; }
      if (to === null) { const o = addKip(k, 40 + r() * 400, TOP + 60); o.air = true; o.thrown = 0; return o; }
      const h = openHole(to, null);
      h.open = 0.8;
      const o = addKip(k, h.x, FLOOR + 6);
      Object.assign(o, { air: true, vy: -Math.sqrt(2 * G * 60), vx: r() < 0.5 ? -44 : 44, goesDown: false, wait: 0.8 });
      react(o, 'cheer');
      say('popout', h.x, FLOOR, { kip: o });
      h.opens = false; for (const s of w.tunnels) if (h.x >= s.x0 && h.x <= s.x1) s.left = Math.min(s.left, 2);
      return o;
    };
    /** What stands in the room, to be written down. What lies about for a moment only, or belongs to the room, is left out. */
    w.layout = () => w.things.filter((t) => !t.fixed && !['biscuit', 'find', 'soup', 'berry', 'page', 'egg'].includes(t.kind)).map((t) => {
      const o = { kind: t.kind, x: Math.round(clamp(t.x, LEFT, RIGHT)), y: Math.round(t.by || t.held || isDeep(t.y) || !t.rest ? FLOOR : t.y) };
      if (t.look && t.kind !== 'cushion') o.look = t.look;
      if (t.on !== (t.kind === 'lamp') && t.does === 'light') o.on = t.on;
      if (t.wear) o.wear = t.wear;
      if (t.sort) o.sort = t.sort;
      return o;
    });

    // what belongs to the room, then what stands in it
    for (const [kind, x, y] of ROOMS[room].things) if (KINDS[kind].fixed) addThing(kind, x, y);
    const own = things || ROOMS[room].things.filter(([kind]) => !KINDS[kind].fixed).map(([kind, x, y], i) => ({ kind, x, y, ...(kind === 'marble' ? { look: i % 3 } : {}) }));
    for (const { kind, x, y, look, on, wear, sort } of own) if (KINDS[kind]) addThing(kind, x, y, { ...(look !== undefined && { look }), ...(sort && { sort }), ...(on !== undefined && { on }), ...(kind === 'hat' && { wear, tags: WEAR[wear]?.shiny ? ['shiny'] : [] }) });
    const spots = [330, 60, 410, 230, 110, 180, 380];
    kiplings.forEach((k, i) => addKip(k, spots[i % spots.length] + (r() - 0.5) * 20, FLOOR));
    return w;
  }

  /** The random numbers of a room: the same seed gives the same ones. */
  function dice(seed) { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  const api = { createWorld, dice, KINDS, GAITS, TEMPERS, FLOOR, DEEP, HOLE, DAY, NIGHT, RIPE };
  parts.kiplingWorld = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
