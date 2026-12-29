// Kiplings: keeps the burrow. It holds what is written down (life.js), runs the rooms they live in (world.js), carries
// changes from the one to the other and has everything saved by the addon's main module, the only one that writes the file.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const Life = parts.kiplingLife;
  const { createWorld, dice, FLOOR } = parts.kiplingWorld;
  const { createWatch } = parts.kiplingMoments;
  const { KINDS } = parts.kiplingRooms;

  const SAVE_MS = 700; // changes close together are saved once
  const TIDY_S = 25; // how often the rooms themselves are written down, while nothing else happens
  const MOST_THINGS = 26; // in one room
  const EGGS = [[172, 0], [206, 0], [138, 0], [452, 0], [26, 0]]; // where eggs lie in the nest
  const CHUNK = 0.05;
  const HOLD_MS = 4000; // how long it holds still for the file of another computer at most
  const AWAY = 120; // seconds of an absence that are played forward at most

  /** A place for the file when there is none, for the tests and for a PolyKit that could not read it. */
  const nowhere = () => { let kept = null; return { open: async () => ({ save: kept }), save: async (_t, s) => { kept = JSON.parse(JSON.stringify(s)); return { success: true }; }, get kept() { return kept; } }; };

  /**
   * store: { open(token), save(token, save), onHolder(fn) }, as app/app.js has it. now(): ms. chance(): random numbers for a
   * new burrow. onMoment(moment): something worth a photo happened. onTaken(): another window has the burrow now.
   * canTake(): whether what was played on another computer may come in now. onArrived(): it has.
   */
  function createKeeper({ store = nowhere(), now = () => Date.now(), chance = Math.random, onMoment = () => {}, onTaken = () => {}, canTake = () => true, onArrived = () => {} } = {}) {
    let s = null;
    const rooms = new Map(); // id -> { w, watch }
    const token = `${Math.floor(now()).toString(36)}-${Math.floor(chance() * 1e9).toString(36)}`;
    let taken = false;
    let dirty = false;
    let timer = null;
    let writing = null;
    let idle = 0;
    let still = null; // held still while the file is another's to write
    let me = '';
    const offArrive = store.onArrive?.((what, t, save) => { if (t === token && s && !taken) { if (what === 'hold') hold(); else arrived(save); } });
    /** Its own word in the state, for new ids (life.js). It is no part of what is saved. */
    const own = (state) => { if (state) Object.defineProperty(state, 'me', { value: me, configurable: true }); return state; };
    async function hold() {
      const ok = canTake() && await flush();
      if (ok) { clearTimeout(still); still = root.setTimeout(() => go_(), HOLD_MS); }
      store.held?.(token, Boolean(ok));
    }
    function go_() { clearTimeout(still); still = null; if (dirty) { dirty = false; touch(); } }
    /** What a player would notice, not how the marbles lie. */
    const gist = (o) => JSON.stringify([o.day, o.cards, o.bits, o.owe || 0, o.threads, o.sparks, o.warmth, o.ticket, o.home, [...o.kips, ...o.meadow].map((k) => [k.id, k.name, k.meals, k.genes.habits, k.learned, k.stay === undefined]).sort(), o.eggs.map((e) => e.id).sort(), Object.keys(o.rooms).sort(), o.closet.length, o.stored.length, o.posts.length, o.letters.map((l) => l.id).sort(), o.gaps.map((g) => g.pin), o.start, o.ribbons, o.pages.map((p) => p.key).sort()]);
    function arrived(save) {
      const next = own(Life.restore(save));
      if (next && gist(next) !== gist(s)) { s = next; build(); dirty = false; onArrived(); }
      go_();
    }
    const off = store.onHolder?.((t) => { if (t !== token && s) { taken = true; clearTimeout(timer); onTaken(); } });

    // ---------------------------------------------------------------- the rooms
    const spec = (k) => ({ id: k.id, name: k.name, genes: k.genes, age: Life.ageOf(s, k), form: Life.formOf(s, k), wear: k.wear, learned: k.learned, page: s.pages.find((p) => p.by === k.id) || null });
    function build() {
      rooms.clear();
      for (const id of Object.keys(s.rooms)) furnish(id);
      eggs();
    }
    function furnish(id) {
      const r = dice(Math.floor(chance() * 2 ** 31));
      const mine = s.kips.filter((k) => k.room === id);
      const w = createWorld({ r, kiplings: mine.map(spec), clock: s.clock, room: id, things: s.rooms[id].things });
      Object.assign(w, { wall: s.rooms[id].wall, floor: s.rooms[id].floor });
      w.news();
      rooms.set(id, { w, watch: createWatch(w, { r, seen: onMoment, taken: () => s.moments.map((m) => m.title) }) });
      return w;
    }
    const world = (id) => rooms.get(id)?.w || null;
    const whereIs = (id) => { for (const { w } of rooms.values()) { const k = w.kip(id); if (k) return { w, k }; } return null; };

    /** Eggs lie in the nest: one that is warming, and those that wait to be opened. */
    function eggs() {
      const w = world('nest');
      const want = [...s.eggs.map((e) => ({ egg: e.id, shell: { hue: e.mark.hue, state: 2 } })), ...(Life.pairOf(s) ? [{ egg: 'next', shell: { hue: s.last?.hue ?? 40, state: s.warmth >= Life.WARM / 2 ? 1 : 0 } }] : [])].slice(0, EGGS.length);
      for (const t of w.things.filter((o) => o.kind === 'egg')) if (!want.some((e) => e.egg === t.egg)) w.removeThing(t);
      want.forEach((e, i) => {
        const had = w.things.find((t) => t.kind === 'egg' && t.egg === e.egg);
        if (had) Object.assign(had, { shell: e.shell, x: EGGS[i][0] }); else w.addThing('egg', EGGS[i][0], FLOOR, { ...e, does: 'hatch' });
      });
    }

    /** One of them has changed: it goes on where it is, as it is now. */
    function refresh(id) {
      const k = Life.find(s, id);
      const at = whereIs(id);
      if (!at) return;
      if (!k || !s.kips.includes(k)) { at.w.removeKip(id); return; }
      const { x, y, side, joy, energy, fond, held } = at.k;
      if (held) at.w.release(0, 0);
      at.w.removeKip(id);
      const o = at.w.addKip(spec(k), x, y);
      Object.assign(o, { side, joy, energy, fond, wait: 0.5, air: y < FLOOR });
    }
    /** All of them, after a day or when pages have changed hands. */
    function refreshAll() {
      for (const k of s.kips) {
        const at = whereIs(k.id);
        const now_ = spec(k);
        if (!at) { world(k.room)?.arrive(now_); continue; }
        if (at.k.age !== now_.age || at.k.form?.bulk !== now_.form.bulk || at.k.form?.shade !== now_.form.shade || at.k.name !== now_.name) refresh(k.id);
        at.w.kip(k.id).page = now_.page;
      }
      for (const { w } of rooms.values()) for (const k of [...w.kips]) if (!s.kips.some((o) => o.id === k.id)) w.removeKip(k.id);
      eggs();
    }
    /** From one room into another: through the earth, or put there by hand at x. */
    function move(id, to, { x = null, dropped = false } = {}) {
      const k = s.kips.find((o) => o.id === id);
      const w = world(to);
      if (!k || !w) return false;
      const at = whereIs(id);
      if (at) { k.wear = { ...at.k.wear }; at.w.removeKip(id); }
      k.room = to;
      if (dropped) { const o = w.addKip(spec(k), x ?? 240, 60); Object.assign(o, { air: true }); } else w.arrive(spec(k), x);
      touch();
      return true;
    }

    // ---------------------------------------------------------------- time
    /** Every room goes on, whether it is seen or not. Gives back what happened in the one that is shown. */
    function step(dt, shown) {
      let news = [];
      for (const [id, { w, watch }] of rooms) {
        w.step(dt);
        const list = w.news();
        for (const e of list) happened(id, w, e);
        if (id === shown) { news = list; watch.step(dt); } else watch.step(dt, { quiet: true });
      }
      s.clock = rooms.get('nest').w.clock;
      idle += dt;
      if (idle > TIDY_S) { idle = 0; touch(); }
      return news;
    }
    function happened(id, w, e) {
      if (e.type === 'gone') { const to = rooms.has(e.to) ? e.to : 'nest'; if (s.kips.some((k) => k.id === e.kip.id)) move(e.kip.id, to); else w.removeKip(e.kip.id); }
      if (['dress', 'swipe', 'throw', 'lift'].includes(e.type)) touch();
    }
    /** Somebody sets off for another room by itself, now and then. */
    let roam = 40;
    function wander(dt, r) {
      if (rooms.size < 2 || (roam -= dt) > 0) return;
      roam = 50 + r() * 60;
      const { w } = [...rooms.values()][Math.floor(r() * rooms.size)];
      const free = w.kips.filter((k) => !k.act && !k.air && !k.held && !k.asleep && !k.inside && k.age !== 'baby' && w.levelOf(k) === 'floor');
      const k = free[Math.floor(r() * free.length)];
      const open = [...rooms.keys()].filter((id) => id !== w.room && rooms.get(id).w.kips.length < 7);
      const to = open[Math.floor(r() * open.length)];
      let x = null;
      for (let i = 0; i < 12 && x === null; i += 1) { const v = 40 + r() * 400; if (!w.covered(v)) x = v; }
      if (k && to && x !== null) w.begin(k, { act: 'leave', at: { x, y: FLOOR, to }, row: 'leave' });
    }

    /**
     * Plays time forward that nobody saw. Work in small pieces: run() does one and says whether there is more, so that the
     * window never stands still. best(): the best moment of it.
     */
    function away(secs) {
      const seeds = dice(Math.floor(chance() * 2 ** 31));
      let left = secs;
      for (const { watch } of rooms.values()) watch.best();
      return {
        run(ms = 6) {
          const until = root.performance.now() + ms;
          while (left > 0) {
            for (let i = 0; i < 10 && left > 0; i += 1) { left -= CHUNK; for (const [id, { w, watch }] of rooms) { w.step(CHUNK); for (const e of w.news()) happened(id, w, e); watch.step(CHUNK, { quiet: true }); } wander(CHUNK, seeds); }
            if (root.performance.now() > until) break;
          }
          return left > 0;
        },
        best() { return [...rooms.values()].map(({ watch }) => watch.best()).filter(Boolean).sort((a, b) => b.n - a.n)[0] || null; },
      };
    }

    // ---------------------------------------------------------------- saving
    function written() {
      for (const [id, { w }] of rooms) { s.rooms[id].things = w.layout(); for (const o of w.kips) { const k = s.kips.find((q) => q.id === o.id); if (k) k.wear = { head: o.wear.head, neck: o.wear.neck }; } }
      s.left = now();
      return s;
    }
    /** Something has changed: it is saved in a moment. */
    function touch() { dirty = true; if (!timer && !taken && !still) timer = root.setTimeout(() => { timer = null; flush(); }, SAVE_MS); }
    /** How long nobody was there since it was last saved, in seconds. Only a little of it is ever played forward. */
    const since = () => (Number.isFinite(s.left) ? Math.max(0, Math.min(AWAY, (now() - s.left) / 1000)) : 0);
    async function flush() {
      if (!s || taken || !dirty) return true;
      dirty = false;
      clearTimeout(timer); timer = null;
      const copy = JSON.parse(JSON.stringify(written()));
      const mine = (writing = (writing || Promise.resolve()).then(() => store.save(token, copy)).then((res) => { if (res?.taken) { taken = true; onTaken(); } else if (!res?.success) { dirty = true; } return Boolean(res?.success); }, () => { dirty = true; return false; }));
      return mine;
    }

    return {
      /** Reads the file and opens the burrow. */
      async load() {
        const got = await store.open(token);
        me = String(got?.me || '');
        s = (got?.save && Life.restore(got.save)) || null;
        const first = !s;
        s = own(s || Life.fresh(Math.floor(chance() * 2 ** 31)));
        const gone = since();
        taken = false;
        build();
        if (first) { dirty = true; await flush(); }
        return { first, away: gone };
      },
      /** Another burrow takes the place of this one: from a file, or a new one. */
      async replace(save) { const next = Life.restore(save); if (!next) return false; s = own(next); build(); dirty = true; return flush(); },
      build, furnish, refresh, refreshAll, move, eggs, step, wander, away, touch, flush, written, world, whereIs, spec,
      canPut: (id) => world(id).things.filter((t) => !t.fixed && KINDS[t.kind].price).length < MOST_THINGS,
      async close() { off?.(); offArrive?.(); clearTimeout(still); still = null; clearTimeout(timer); timer = null; if (s && !taken) { await flush(); await store.close?.(token); } },
      get s() { return s; }, get rooms() { return rooms; }, get taken() { return taken; }, get token() { return token; },
    };
  }

  const api = { createKeeper, nowhere, MOST_THINGS };
  parts.kiplingKeeper = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
