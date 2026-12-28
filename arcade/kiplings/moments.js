// Kiplings: moments. When one thing leads to the next over three habits or more, that gets a name and a photo. A photo is
// no picture but a list of who and what was there, so it can be painted again at any size (roomView.js, photo).
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const LONG = 3; // habits in a row that make a moment
  const APART = 75; // seconds from one to the next, so that each stays something special
  const WAIT = 0.55; // the photo is taken a moment after it began
  const NEAR = 110; // pixels round the place that are on the photo
  const MOST = [6, 16]; // Kiplings and things on it

  // What each habit is called in a title, and what somebody did in the line below it.
  const SAID = {
    digger: { a: ['Tunnel', 'Hole', 'Molehill'], did: 'dug a hole' }, glower: { a: ['Glow', 'Lantern'], did: 'lit up' }, hoarder: { a: ['Marble', 'Button', 'Treasure'], did: 'took it home' },
    copycat: { a: ['Copy', 'Mirror'], did: 'did it too' }, sleepwalker: { a: ['Sleepwalk', 'Pillow'], did: 'came along asleep' }, floater: { a: ['Balloon', 'Ceiling'], did: 'floated off' },
    singer: { a: ['Serenade', 'Opera'], did: 'sang about it' }, gardener: { a: ['Turnip', 'Flowerbed'], did: 'planted something' }, cook: { a: ['Soup', 'Kitchen'], did: 'made soup of it' },
    stacker: { a: ['Tower', 'Brick'], did: 'piled it up' }, climber: { a: ['Summit', 'Rafter'], did: 'climbed on top' }, shy: { a: ['Curtain', 'Hiding'], did: 'hid' },
  };
  const ENDS = ['Disaster', 'Affair', 'Incident', 'Mystery', 'Parade', 'Uproar', 'Rescue', 'Scandal', 'Miracle', 'Plan'];
  const pick = (r, list) => list[Math.floor(r() * list.length)];

  /** "The Great Marble Disaster". habits: what led to what. taken: the titles that are used up. */
  function title(habits, r, { night = false, taken = [] } = {}) {
    let text = '';
    for (let i = 0; i < 24 && (!text || taken.includes(text)); i += 1) {
      const a = pick(r, SAID[habits[0]].a);
      const b = pick(r, SAID[habits[habits.length - 1]].a);
      const end = pick(r, ENDS);
      text = pick(r, [`The Great ${a} ${end}`, `The ${a} and ${b} ${end}`, `The Day of the ${b}`, `The ${b} ${end}`, night ? `The Midnight ${a} ${end}` : `The Grand ${a} ${end}`]);
    }
    return text;
  }

  /** Watches one room. seen(moment): called when there is one. taken(): the titles there are already. */
  function createWatch(w, { r, seen, taken = () => [] }) {
    let from = 0; // where in the story it has read up to
    let last = -APART;
    let due = null;
    let lately = '';
    let best = null; // the best one since it was asked, for the time nobody was watching
    /** Who did what, one after the other. */
    function line(entry) {
      const bits = [];
      let end = w.story.lastIndexOf(entry);
      for (let n = entry.chain.length; n > 0 && end >= 0; n -= 1) {
        const want = entry.chain.slice(0, n).join();
        while (end >= 0 && w.story[end].chain.join() !== want) end -= 1;
        if (end < 0) break;
        const { who, habit } = w.story[end];
        bits.unshift({ who, text: `${w.kip(who)?.name || 'Somebody'} ${SAID[habit].did}` });
      }
      const few = bits.slice(-3);
      return { text: `${few.map((b) => b.text).join(', so ')}.`, who: [...new Set(bits.map((b) => b.who))] };
    }
    const good = (e) => e.chain.length >= LONG && new Set(e.chain).size >= LONG;
    return {
      /** quiet: nobody is watching, so only the best one is kept. */
      step(dt, { quiet = false } = {}) {
        if (w.story.length < from) from = Math.max(0, w.story.length - 50);
        for (; from < w.story.length; from += 1) {
          const e = w.story[from];
          if (!good(e)) continue;
          if (quiet) { const k = w.kip(e.who); if (k && !k.inside && (!best || e.chain.length > best.n)) best = { n: e.chain.length, e, shot: snap(w, k), ...line(e) }; continue; }
          if (due || w.t - last < APART || lately === e.chain.join()) continue;
          const told = line(e);
          if (told.who.length > 1) due = { e, wait: WAIT, told };
        }
        if (due && (due.wait -= dt) <= 0) {
          const k = w.kip(due.e.who);
          if (k && !k.inside) { last = w.t; lately = due.e.chain.join(); seen(whole(due.e, snap(w, k), due.told)); }
          due = null;
        }
      },
      /** The best one of the time nobody was watching, or null. */
      best() { const b = best; best = null; return b ? { ...whole(b.e, b.shot, b), n: b.n } : null; },
    };
    function whole(e, shot, told) { return { title: title(e.chain, r, { night: w.isNight(), taken: taken() }), text: told.text, who: told.who, habits: e.chain, shot }; }
  }

  const THING = ['kind', 'x', 'y', 'look', 'on', 'busy', 'turn', 'wear', 'sort', 'z', 'pile', 'by', 'id'];
  const KIP = ['id', 'name', 'genes', 'form', 'wear', 'x', 'y', 'side', 'z', 'air', 'asleep', 'climbs', 'puff', 'glow', 'carries', 'rides', 'rolls', 'turn', 'fear', 'joy', 'energy', 'thrown'];
  const short = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined && o[k] !== null && o[k] !== false && o[k] !== 0).map((k) => [k, typeof o[k] === 'number' ? Math.round(o[k] * 100) / 100 : o[k]]));
  /** Everything a photo needs, round one of them. */
  function snap(w, k) {
    const near = (o) => Math.abs(o.x - k.x) < NEAR && Math.abs(o.y - k.y) < NEAR;
    const close = (a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y);
    return {
      room: w.room, clock: Math.round(w.clock), t: Math.round(w.t * 10) / 10, curtain: w.curtain, wall: w.wall || 0, floor: w.floor || 0, x: Math.round(k.x), y: Math.round(k.y - k.h / 2),
      holes: w.holes.filter((h) => h.open > 0.4).map((h) => ({ x: Math.round(h.x), open: 1 })), tunnels: w.tunnels.map((s) => ({ x0: Math.round(s.x0), x1: Math.round(s.x1), closing: 0, left: 9 })),
      kips: w.kips.filter((o) => near(o) && !o.held).sort(close).slice(0, MOST[0]).map((o) => ({ ...short(o, KIP), act: o.act ? { name: o.act.name, step: o.act.step, t: Math.round(o.act.t * 10) / 10, kind: o.act.kind } : null, re: o.re ? { ...o.re } : null, feel: o.feel ? { ...o.feel } : null, inside: o.inside?.id || null })),
      things: w.things.filter((o) => (near(o) || (o.does === 'light' && o.on)) && !o.fixed && !o.held).sort(close).slice(0, MOST[1]).map((o) => short(o, THING)),
    };
  }

  const api = { LONG, SAID, title, createWatch, snap };
  parts.kiplingMoments = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
