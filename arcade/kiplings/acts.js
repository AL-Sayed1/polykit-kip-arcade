// Kiplings: how they do what they want, step by step, and how they get there: along the floor, up the ladder, over a hole,
// down one. Any Kipling can do any act, whatever its habits are, so a copycat can take up anything it sees.
// An act has tick(k, w, a, dt), which says true when it is over; start and stop where it needs them; copy: it is worth copying;
// limit: the most seconds it may take. a = { at, step, t, all }: t is the time in this step.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const next = (a, step = a.step + 1) => { a.step = step; a.t = 0; };
  const leap = (k, up, vx) => { k.vy = -Math.sqrt(2 * 640 * up); k.vx = vx; k.air = true; k.going = 0; };
  const thingOf = (w, a) => (a.at?.thing ? w.thing(a.at.thing.id) : null);

  /** One step along the ground towards x. True when it is there. */
  function walk(k, w, x, dt, { by = 5, pace = 1 } = {}) {
    // What lies at a hole is reached from its edge.
    const edge = k.y < w.FLOOR + 3 && !k.goesDown && w.levelOf(k) === 'floor' && w.holes.find((h) => h.open > 0.5 && Math.abs(x - h.x) < 15);
    if (edge) x = edge.x + (k.x < edge.x ? -16 : 16);
    const d = x - k.x;
    if (Math.abs(d) <= by) { k.going = 0; return true; }
    const dir = Math.sign(d);
    k.side = dir;
    // A hole in the way: most hop over it, some do not look.
    if (k.y < w.FLOOR + 3 && !k.goesDown) {
      const h = w.holes.find((o) => o.open > 0.5 && (o.x - k.x) * dir > 0 && (o.x - k.x) * dir < 20 && (x - o.x) * dir > 0);
      if (h && w.levelOf(k) === 'floor') {
        k.saw = k.saw?.hole === h ? k.saw : { hole: h, looks: !k.asleep && w.r() < 0.84 };
        if (k.saw.looks) { leap(k, 17, dir * 96); w.say('hop', k.x, k.y, { kip: k }); return false; }
      } else k.saw = null;
    }
    k.going = dir * pace;
    const speed = k.gait.pace * pace * (0.75 + k.energy * 0.45) * (k.carries ? 0.86 : 1);
    k.x += dir * Math.min(Math.abs(d), speed * dt);
    k.stride += dt * k.gait.beat * pace;
    return false;
  }

  /** On its way to a place on any level. True when it is there. */
  function go(k, w, at, dt, { by = 6, pace = 1 } = {}) {
    if (k.air || k.rides) return false;
    if (k.crouch > 0) { k.going = 0; k.crouch -= dt; if (k.crouch <= 0) { const jump = k.jump; k.jump = null; if (k.act && (k.act.tries = (k.act.tries || 0) + 1) > 4) { w.feel(k, 'dots'); w.finish(k, false); return false; } leap(k, jump.up, jump.vx); w.say('hop', k.x, k.y, { kip: k }); } return false; }
    const jump = (up, vx, wait = 0.22) => { k.crouch = wait; k.jump = { up, vx }; k.side = Math.sign(vx) || k.side; return false; };
    const L = w.LADDER;
    if (k.climbs) {
      const up = k.climbs === 'up';
      const rate = (22 + k.gait.pace * 0.5) * pace;
      const rung = L.x + (k.y - L.y) * ((L.foot - L.x) / (w.FLOOR - L.y));
      k.x += (rung - k.x) * Math.min(1, dt * 12);
      k.y += (up ? -rate : rate) * dt;
      k.stride += dt * 2.2;
      if (up && k.y <= L.y - 2) { const s = w.SHELVES.find((o) => o.by === 'ladder'); const way = L.x > (s.x0 + s.x1) / 2 ? -1 : 1; k.climbs = false; k.y = L.y; k.x = L.x + way * 5; k.side = way; }
      if (!up && k.y >= w.FLOOR) { k.climbs = false; k.y = w.FLOOR; }
      return false;
    }
    const [from, to] = [w.levelOf(k), w.levelOf(at)];
    // two tunnels that do not meet: up through the one, down into the other
    const apart = from === 'deep' && to === 'deep' && w.spanAt(k.x) !== w.spanAt(at.x);
    if (from === to && !apart) {
      const up = k.y - at.y;
      // It is on top of something, or this Kipling is: up with a hop, down with a step aside.
      const perched = up > 7 && Math.abs(w.under(k, at.x, at.y).y - at.y) < 5;
      if (perched) { if (walk(k, w, clamp(at.x, 24, 452), dt, { by: 5, pace })) return jump(up + 12, (at.x - k.x) * 2); return false; }
      if (up < -7) { const base = w.under(k, k.x, k.y).thing; if (base) { const side = Math.sign(at.x - base.x) || k.side; if (walk(k, w, clamp(base.x + side * (base.w / 2 + 9), 20, 456), dt, { by: 1, pace })) return true; return false; } }
      return walk(k, w, clamp(at.x, 24, 452), dt, { by: Math.max(by, 1), pace });
    }
    if (from === 'deep') {
      const s = w.spanAt(k.x);
      const holes = w.holes.filter((h) => h.open > 0.7 && s && h.x >= s.x0 && h.x <= s.x1);
      if (!holes.length) { // it digs itself out, beside whatever stands up there
        const lid = w.covered(k.x);
        if (lid) { const x = clamp(lid.x + (k.x < lid.x ? -1 : 1) * (lid.w / 2 + 16), 36, 444); k.side = Math.sign(x - k.x) || 1; k.x += k.side * 21 * dt; k.stride += dt * 3; w.dig(k.x - 14, k.x + 14, null); return false; }
        k.lost = (k.lost || 0) + dt; if (k.lost > 1.5) { k.lost = 0; w.openHole(k.x, null); } return false;
      }
      const out = holes.sort((a, b) => Math.abs(a.x - at.x) + Math.abs(a.x - k.x) * 0.5 - Math.abs(b.x - at.x) - Math.abs(b.x - k.x) * 0.5)[0];
      if (walk(k, w, out.x, dt, { by: 4, pace })) jump(72, at.x < out.x ? -46 : 46, 0.2);
      return false;
    }
    if (to === 'deep') {
      if (from !== 'floor') return go(k, w, { x: k.x, y: w.FLOOR }, dt, { by: 0, pace });
      const open = w.holes.filter((h) => h.open > 0.7);
      const there = open.filter((h) => w.spanAt(h.x) === w.spanAt(at.x));
      const holes = there.length ? there : open;
      if (!holes.length) { k.going = 0; return false; } // it has closed: giving up is up to the room (world.js)
      const down = holes.sort((a, b) => Math.abs(a.x - k.x) + Math.abs(a.x - at.x) - Math.abs(b.x - k.x) - Math.abs(b.x - at.x))[0];
      k.goesDown = true;
      walk(k, w, down.x, dt, { by: 1, pace });
      return false;
    }
    const shelf = (id) => w.SHELVES.find((s) => s.id === id);
    const [here, there] = [shelf(from), shelf(to)];
    // off a shelf that has no ladder: over the edge that is nearer to where it is going, if there is room
    const off = (s) => { const [l, r] = [s.x0 - 16, s.x1 + 16]; return l < 26 ? r : r > 454 ? l : at.x < (s.x0 + s.x1) / 2 ? l : r; };
    if (here?.by === 'ladder') {
      const out = L.x > (here.x0 + here.x1) / 2 ? 1 : -1; // which way the ladder's side of it looks
      const edge = out > 0 ? here.x1 - 4 : here.x0 + 4;
      const gap = there?.by === 'hop' ? (out > 0 ? there.x0 - here.x1 : here.x0 - there.x1) : 99;
      if (gap > 0 && gap < 60 && there.y >= here.y) { if (walk(k, w, edge, dt, { by: 3, pace })) return jump(30, out * 96); return false; }
      k.descent = k.descent || (w.r() < 0.45 && !k.carries ? 'leap' : 'ladder');
      if (k.descent === 'leap') { if (walk(k, w, edge, dt, { by: 3, pace })) { k.descent = null; jump(12, out * 70); } return false; }
      if (walk(k, w, L.x, dt, { by: 3, pace })) { k.descent = null; k.climbs = 'down'; }
      return false;
    }
    if (here) { walk(k, w, off(here), dt, { by: 1, pace }); return false; }
    // from the floor
    if (there?.by === 'hop') { const x = clamp(at.x, there.x0 + 14, there.x1 - 14); if (walk(k, w, x, dt, { by: 5, pace })) jump(w.FLOOR - there.y + 12, (x - k.x) * 1.4, 0.42); return false; }
    if (there?.by === 'ladder') { if (walk(k, w, L.foot, dt, { by: 3, pace })) k.climbs = 'up'; return false; }
    return true; // the hanging shelf is out of reach
  }

  /** Near enough to touch: the same level and within arm's length. */
  const close = (k, o, more = 0) => Math.abs(o.x - k.x) < (k.w + o.w) * 0.42 + 4 + more && Math.abs(o.y - k.y) < 16;
  const face = (k, o) => { if (Math.abs(o.x - k.x) > 2) k.side = o.x > k.x ? 1 : -1; };

  const ACTS = {
    // ---------------------------------------------------------------- what everybody does
    idle: {
      quiet: true,
      start: (k, w, a) => { a.kind = ['look', 'sit', 'stretch', 'sit', 'hum', 'scratch', 'sit'][Math.floor(w.r() * 7)]; a.for = a.kind === 'sit' ? 4 + w.r() * 5 : a.kind === 'look' || a.kind === 'hum' ? 2.5 + w.r() * 3 : 1.5; if (a.kind === 'hum' && w.r() < 0.5) w.say('hum', k.x, k.y, { kip: k }); },
      tick: (k, w, a) => a.t > a.for,
    },
    stroll: { limit: 14, tick: (k, w, a, dt) => go(k, w, a.at, dt, { pace: 0.8 }) },
    greet: {
      limit: 14,
      tick(k, w, a, dt) {
        const o = a.at.kip;
        if (o.held || o.inside || o.asleep) return true;
        if (a.step === 0) { if (close(k, o)) { face(k, o); if (!o.act || ['idle', 'stroll', 'come'].includes(o.act.name)) { if (o.act) w.finish(o); face(o, k); o.wait = 1.6; } w.say('chirp', k.x, k.y, { kip: k }); w.react(k, 'nod'); next(a); } else if (o.air || o.rides || (k.y !== o.y && a.all > 9)) return true; else go(k, w, o, dt, { by: 2 }); return false; }
        k.going = 0;
        if (a.t > 0.7 && !a.back) { a.back = true; if (!o.act && !o.air) { w.react(o, 'nod'); w.say('chirp', o.x, o.y, { kip: o }); if (w.r() < 0.5) { w.feel(k, 'heart'); k.joy = Math.min(1, k.joy + 0.06); o.joy = Math.min(1, o.joy + 0.06); } } else w.feel(k, 'dots'); }
        return a.t > 1.5;
      },
    },
    snack: {
      limit: 22,
      start: (k, w) => { if (k.carries) w.drop(k); },
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (!t || t.held) return true;
        if (a.step === 0) {
          if (t.by && t.by !== k.id) { w.react(k, 'huff'); w.feel(k, 'dots'); return true; }
          if (!close(k, t, -4)) { if (a.at.y !== t.y) a.at = { ...a.at, x: t.x, y: t.y }; go(k, w, t, dt, { by: 2, pace: 1.15 }); return false; }
          k.going = 0;
          if (!t.bites) { face(k, t); w.react(k, 'nod'); w.hit(t, 0.5, k.act.cause, { from: k.id }); return true; }
          w.take(k, t); t.eaten = true; next(a);
        }
        if (a.t > 0.75) { a.t = 0; t.look += 1; w.say('munch', k.x, k.y - k.h * 0.4, { kip: k }); k.energy = Math.min(1, k.energy + 0.08); k.joy = Math.min(1, k.joy + 0.05); if (t.look >= t.bites) { w.removeThing(t); w.feel(k, 'heart'); return true; } }
        return false;
      },
      stop: (k, w, a) => { const t = thingOf(w, a); if (t && t.by === k.id) { t.eaten = false; w.drop(k); } },
    },
    kick: {
      copy: true, busy: true, limit: 12,
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (!t || t.held || t.by || t.pile) return true;
        if (a.step === 0) {
          if (Math.abs(t.y - k.y) < 14 && Math.abs(t.x - k.x) < k.w * 0.5 + t.w * 0.5 + 3) { face(k, t); next(a); k.going = 0; } else go(k, w, t, dt, { by: 2, pace: 1.3 });
          return false;
        }
        if (a.t > 0.16 && !a.hit) {
          a.hit = true;
          // towards somebody, if there is one that way
          const mate = w.company(k).filter((o) => Math.sign(o.x - k.x) === k.side && Math.abs(o.y - k.y) < 20)[0];
          const far = mate ? Math.min(200, 60 + Math.abs(mate.x - k.x)) : 110 + w.r() * 80;
          Object.assign(t, { rest: false, vx: k.side * far, vy: -110 - w.r() * 120, cause: k.act.cause, last: 6, skip: k.id });
          w.say('kick', t.x, t.y, { kip: k, kind: t.kind });
          k.joy = Math.min(1, k.joy + 0.05);
        }
        return a.t > 0.5;
      },
      stop: (k, w, a) => { const t = thingOf(w, a); if (t && t.skip === k.id) t.skip = null; },
    },
    meddle: {
      copy: true, busy: true, limit: 18,
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (!t || t.held || t.by) return true;
        if (a.step === 0) { if (close(k, t, -2)) { k.going = 0; face(k, t); next(a); } else go(k, w, t, dt, { by: 3 }); return false; }
        if (a.t > 0.55 && !a.hit) { a.hit = true; w.react(k, 'nod'); w.hit(t, 0.5, k.act.cause, { from: k.id, dir: k.side }); }
        return a.t > 1.1;
      },
    },
    nap: {
      quiet: true, copy: true, limit: 34,
      start: (k, w, a) => { a.for = 9 + w.r() * 8; a.off = (w.r() - 0.5) * 8; if (k.carries && !k.asleep) w.drop(k); },
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (a.step === 0) {
          if (t && (t.held || t.by)) return true;
          const on = t?.top && !w.kips.some((o) => o !== k && o.asleep && Math.abs(o.x - t.x) < 12);
          const x = t ? t.x + (on ? a.off : (k.x < t.x ? -1 : 1) * (t.w / 2 + k.w / 2)) : k.x;
          if (go(k, w, { x, y: t ? t.y : k.y }, dt, { by: 4, pace: 0.8 })) { if (on && k.y > t.y - 4) { leap(k, 15, 0); } next(a); }
          return false;
        }
        if (k.air) return false;
        if (!k.asleep) { if (a.t < 0.9) return false; k.asleep = true; w.say('yawn', k.x, k.y, { kip: k }); a.t = 1; }
        a.snores = (a.snores || 0) + dt;
        if (a.snores > 2.6) { a.snores = 0; w.say('snore', k.x, k.y, { kip: k }); }
        return a.t > a.for && (k.energy > 0.85 || a.t > 20);
      },
      stop: (k, w, a, done) => { k.asleep = false; if (done) { w.say('wake', k.x, k.y, { kip: k }); w.react(k, 'nod'); } },
    },
    dance: {
      copy: true, busy: true, limit: 16,
      start: (k, w, a) => { a.for = 4 + w.r() * 5; a.x = clamp((a.at?.x ?? k.x) + (w.r() - 0.5) * 130, 30, 450); a.kind = Math.floor(w.r() * 3); },
      tick(k, w, a, dt) {
        if (a.step === 0) { if (w.levelOf(k) !== 'floor' || walk(k, w, a.x, dt, { by: 5, pace: 1.1 }) || a.t > 6) { k.going = 0; next(a); } return false; }
        const music = w.music();
        k.joy = Math.min(1, k.joy + dt * 0.02);
        k.energy = Math.max(0, k.energy - dt * 0.008);
        // without music it dances on for a moment, and then notices
        if (!music) { a.quiet = (a.quiet || 0) + dt; if (a.quiet > 1.6) { w.feel(k, 'dots'); return true; } }
        return a.t > a.for;
      },
    },
    peep: {
      copy: true, busy: true, limit: 20,
      start: (k, w, a) => { a.for = 2.5 + w.r() * 4; },
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (a.at?.thing && (!t || t.held)) return true;
        if (t && !t.hides) return true;
        if (a.step === 0) {
          if (t) { if (go(k, w, { x: t.x, y: t.y }, dt, { by: 4 })) { if (w.kips.some((o) => o.inside === t)) { const o = w.kips.find((q) => q.inside === t); w.react(k, 'bang'); w.feel(k, 'quest'); w.say('squeak', o.x, o.y, { kip: o }); return true; } w.goIn(k, t); next(a); } return false; }
          if (go(k, w, a.at.hole ? { x: a.at.x + (k.x < a.at.x ? -17 : 17), y: w.FLOOR } : a.at, dt, { by: 3 })) { k.going = 0; next(a); }
          return false;
        }
        if (t) { if (a.t > a.for) { w.comeOut(k); return true; } return false; }
        if (a.step === 1) { if (a.at.hole) k.side = a.at.x > k.x ? 1 : -1; if (a.t > 1.2) { if (a.at.hole && w.r() < 0.55 && w.holes.includes(a.at.hole)) next(a); else { w.feel(k, 'quest'); return true; } } return false; }
        if (a.step === 2) { if (w.isDeep(k.y)) { next(a); a.to = w.somewhere(k); w.feel(k, 'quest'); } else if (!w.holes.length) return true; else go(k, w, { x: a.at.x, y: w.DEEP }, dt); return false; }
        return go(k, w, a.to, dt) || a.t > 5;
      },
      stop: (k, w) => { if (k.inside) w.comeOut(k); },
    },
    perch: {
      quiet: true, limit: 20,
      start: (k, w, a) => { a.for = 4 + w.r() * 5; },
      tick(k, w, a, dt) {
        const o = a.at.kip;
        if (a.step === 2) { if (a.t > a.for || o.asleep && a.t > 2 && w.r() < dt) { w.hopOff(k); return true; } return false; }
        if (o.held || o.inside || !(k.air || w.canStandOn(k, o))) return true;
        if (a.step === 0) { if (Math.abs(o.x - k.x) < 30 && Math.abs(o.y - k.y) < 6) { k.going = 0; face(k, o); next(a); } else go(k, w, o, dt, { by: 2 }); return false; }
        if (a.t > 0.35 && !a.jumped) { a.jumped = true; const up = o.h + 16; const time = Math.sqrt((2 * up) / 640) + Math.sqrt((2 * 16) / 640); leap(k, up, (o.x - k.x) / time); w.say('hop', k.x, k.y, { kip: k }); return false; }
        return a.jumped && !k.air && !k.rides;
      },
      stop: (k) => { if (k.rides) { k.rides = null; k.air = true; k.vy = -90; } },
    },
    come: {
      limit: 9,
      tick(k, w, a, dt) {
        const h = w.hand;
        if (!h.here || h.holds) return true;
        const there = Math.abs(h.x - k.x) < 14 || go(k, w, { x: h.x, y: k.y }, dt, { by: 12, pace: 1.25 });
        if (a.step === 0) { if (there && !k.air) { k.going = 0; w.say('chirp', k.x, k.y, { kip: k }); next(a); } return false; }
        k.going = 0;
        k.side = h.x >= k.x ? 1 : -1;
        if (a.t > 1.6 && !a.hopped) { a.hopped = true; leap(k, 9, 0); w.say('hop', k.x, k.y, { kip: k }); }
        return a.t > 3.4;
      },
    },
    hide: {
      copy: true, limit: 9,
      start(k, w, a) { const box = w.things.find((t) => t.hides && !t.held && Math.abs(t.x - k.x) < 130 && Math.abs(t.y - k.y) < 10 && !w.kips.some((o) => o.inside === t)); if (!a.at && box) a.at = { x: box.x, y: box.y, thing: box }; a.for = 1.8 + w.r() * 2; w.say('squeak', k.x, k.y, { kip: k }); },
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (k.inside) { if (a.step === 0) next(a); if (a.t > a.for) { w.comeOut(k); return true; } return false; }
        if (t && a.step === 0) { if (t.held || w.kips.some((o) => o.inside === t)) return true; if (go(k, w, t, dt, { by: 4, pace: 1.7 })) { w.goIn(k, t); next(a); } return false; }
        k.going = 0;
        k.fear = Math.max(0, k.fear - dt * 0.1);
        return a.t > a.for;
      },
      stop: (k, w) => { if (k.inside) w.comeOut(k); },
    },
    boxed: {
      busy: true, limit: 14,
      start: (k, w, a) => { a.for = 4 + w.r() * 4; a.dir = w.r() < 0.5 ? -1 : 1; },
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (!t || k.inside !== t) return true;
        if (t.held || !t.rest || t.fixed || a.t < 0.7) return a.t > a.for;
        const s = w.SHELVES.find((o) => o.id === w.levelOf(t));
        const [lo, hi] = s ? [s.x0 + 16, s.x1 - 16] : [40, 440];
        if ((t.x <= lo && a.dir < 0) || (t.x >= hi && a.dir > 0)) { a.dir *= -1; w.hit(t, 0.2, k.act.cause); }
        t.x += a.dir * 24 * dt; t.walks = w.t; k.side = a.dir;
        if (a.t > a.for) { w.comeOut(k); return true; }
        return false;
      },
      stop: (k, w) => { if (k.inside) w.comeOut(k); },
    },

    // ---------------------------------------------------------------- what the habits bring
    dig: {
      copy: true, busy: true, limit: 30,
      start: (k, w, a) => { a.far = 3 + w.r() * 4.5; a.dir = w.r() < 0.5 ? -1 : 1; if (k.carries) w.drop(k); },
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (a.step === 0) {
          if (a.at.thing && (!t || t.held || t.by)) return true;
          if (go(k, w, a.at, dt, { by: 4, pace: 1.1 })) { if (t && k.y > t.y - 4) leap(k, 16, 0); next(a); w.say('sniff', k.x, k.y, { kip: k }); }
          return false;
        }
        if (k.air && a.step === 1) return false;
        k.going = 0;
        const dirt = (every, where = k.y) => { a.dirt = (a.dirt || 0) + dt; if (a.dirt > every) { a.dirt = 0; k.stride += 0.5; w.say(t ? 'feathers' : 'dirt', k.x + (w.r() - 0.5) * 10, where, { n: 3, kip: k, dir: a.dir }); } };
        if (t) { // a cushion: it goes in up to its ears
          dirt(0.16);
          if (a.t > 0.9 && t.look !== 2) { t.look = 2; t.flat = 0; w.say('rip', t.x, t.y, { kip: k }); w.mark('moving', t.x, t.y, 0.5, 2, { cause: a.cause }); }
          return a.t > 3.4;
        }
        if (a.step === 1) {
          if (w.levelOf(k) !== 'floor' || (!a.hole && w.covered(k.x))) return true;
          dirt(0.13);
          if (a.t > 0.9 && !a.hole) { a.hole = w.openHole(k.x, a.cause); w.say('open', k.x, w.FLOOR, { kip: k }); }
          if (a.hole && a.hole.open > 0.85) { k.x = a.hole.x; k.y = w.FLOOR + 6; k.air = true; k.vy = 60; k.goesDown = true; next(a); }
          return false;
        }
        if (a.step === 2) { // along
          if (k.air) return false;
          k.side = a.dir;
          const x = k.x + a.dir * 21 * dt;
          if (x < 36 || x > 444) { a.dir *= -1; a.turned = (a.turned || 0) + 1; } else { w.dig(x - 14, x + 14, a.cause); k.x = x; k.stride += dt * 3; }
          dirt(0.17, k.y - 6);
          if (!a.found && a.t > 1.6 && w.r() < dt * 0.35) { a.found = true; if (w.find(k.x + a.dir * 8, a.cause)) { w.feel(k, 'shine'); w.react(k, 'cheer'); } }
          if (a.t > a.far || a.turned > 1) next(a);
          return false;
        }
        if (a.step === 3) { // and up again
          dirt(0.13, k.y - 14);
          if (a.t > 0.6 && !a.out && w.covered(k.x)) { a.step = 2; a.t = a.far - 0.8; return false; }
          if (a.t > 0.6) { a.out = a.out || w.openHole(k.x, a.cause); if (a.out.open > 0.8) { k.x = a.out.x; leap(k, 78, a.dir * 44); w.say('popout', k.x, w.FLOOR, { kip: k }); w.react(k, 'cheer'); next(a); } }
          return false;
        }
        return !k.air;
      },
    },
    follow: {
      limit: 22,
      start: (k, w, a) => { a.for = 7 + w.r() * 7; a.gap = 10 + w.r() * 12; },
      tick(k, w, a, dt) {
        const o = a.at.kip;
        if (o.held || o.inside || !w.canReach(k, o)) return true;
        const same = w.levelOf(k) === w.levelOf(o) && !o.air;
        const gap = (k.w + o.w) * 0.36 + a.gap;
        if (!same) { if (!(o.air && w.levelOf(o) !== 'deep')) { const x = k.x; go(k, w, o, dt, { by: gap, pace: 1.2 }); if (k.x === x && !k.climbs && !k.air) a.stood = (a.stood || 0) + dt; } else { k.going = 0; a.stood = (a.stood || 0) + dt; } } else if (Math.abs(o.x - k.x) > gap) go(k, w, o, dt, { by: gap - 2, pace: 1.15 }); else { k.going = 0; face(k, o); a.stood = (a.stood || 0) + dt; }
        return a.t > a.for || a.stood > 4.5;
      },
    },
    collect: {
      copy: true, busy: true, limit: 40,
      start: (k, w, a) => { a.nook = k.nook || { x: k.x, y: k.y }; if (k.carries) a.step = 1; },
      tick(k, w, a, dt) {
        if (a.step === 0) {
          const t = thingOf(w, a);
          if (!t || t.held || t.pile === k.id || (t.by && w.kip(t.by)?.held)) return true;
          const o = t.by ? w.kip(t.by) : t;
          if (t.by === k.id) { next(a); return false; }
          if (Math.abs(o.x - k.x) < k.w * 0.4 + 5 && Math.abs(o.y - k.y) < 26) { k.going = 0; w.take(k, t); w.feel(k, 'shine'); next(a); return false; }
          if (!w.canReach(k, o) || (a.all > 14 && t.by)) return true;
          go(k, w, { x: o.x, y: w.levelOf(o) === 'floor' ? w.FLOOR : o.y }, dt, { by: 2, pace: 1.2 });
          return false;
        }
        if (!k.carries) return true;
        if (a.step === 1) { if (go(k, w, a.nook, dt, { by: 12 })) next(a); return false; }
        k.going = 0;
        if (a.t < 0.35) return false;
        if (k.nook) { w.stow(k); w.react(k, 'cheer'); } else w.drop(k);
        return true;
      },
      stop: (k, w, a, done) => { if (!done && k.carries) w.drop(k); },
    },
    guard: {
      quiet: true, limit: 20,
      start: (k, w, a) => { a.for = 4 + w.r() * 5; },
      tick(k, w, a, dt) {
        if (a.step === 0) { if (go(k, w, k.nook, dt, { by: 8 })) { k.going = 0; next(a); } return false; }
        const near = w.kips.find((o) => o !== k && !o.held && !o.asleep && Math.abs(o.x - k.x) < 42 && Math.abs(o.y - k.y) < 20);
        if (near) { face(k, near); if ((a.growl = (a.growl || 0) - dt) <= 0) { a.growl = 1.7; w.react(k, 'huff'); w.feel(k, 'cross'); w.say('huff', k.x, k.y, { kip: k }); near.vx = Math.sign(near.x - k.x) * 70; if (!near.act || near.act.name === 'idle') w.feel(near, 'sweat'); } } else if (a.t % 3 < dt) { k.side *= -1; w.say('count', k.x, k.y, { kip: k, n: w.pileOf(k).length }); }
        return a.t > a.for || !w.pileOf(k).length;
      },
    },
    copy: {
      limit: 20,
      start: (k, w, a) => { a.for = 1.8 + w.r() * 2.4; },
      tick(k, w, a, dt) {
        const o = a.at.kip;
        if (o.held || o.inside || !w.canReach(k, o)) return true;
        if (a.step === 0) {
          if (!o.act || !ACTS[o.act.name].copy) return true;
          // near enough to see it: it need not come all the way for something done on another level
          const seen = Math.abs(o.x - k.x) < (k.w + o.w) * 0.42 + 14 && Math.abs(o.y - k.y) < 60;
          if (seen && !k.air) { k.going = 0; face(k, o); next(a); w.say('watch', k.x, k.y, { kip: k }); } else go(k, w, w.isDeep(o.y) && !w.isDeep(k.y) ? { x: o.x, y: w.FLOOR } : o, dt, { by: 2, pace: 1.2 });
          return false;
        }
        k.going = 0;
        if (!o.act || !ACTS[o.act.name].copy) return a.t > 0.8;
        if (a.t > a.for) { // it has seen enough
          const act = o.act;
          w.begin(k, { act: act.name, at: act.at, row: 'copycat', habit: 'copycat', cause: act.cause, like: o.id });
          return false;
        }
        return false;
      },
    },
    sleepwalk: {
      copy: true, busy: true, limit: 46,
      start: (k, w, a) => { a.for = 14 + w.r() * 12; k.asleep = true; w.say('yawn', k.x, k.y, { kip: k }); a.to = w.somewhere(k); },
      tick(k, w, a, dt) {
        if (a.t < 1) return false;
        if (!k.carries && a.t > (a.free || 0)) {
          const reach = (o) => Math.abs(o.x - k.x) < 11 && Math.abs(o.y - k.y) < 8;
          const t = w.things.find((o) => o.carry && !o.by && !o.held && o.rest && reach(o));
          const o = !t && w.kips.find((q) => q !== k && q.asleep && q.act?.name === 'nap' && !q.rides && !q.held && !q.air && q.size <= k.size && reach(q));
          if (t) w.take(k, t); else if (o) { o.rides = k.id; k.carries = o.id; w.say('take', k.x, k.y, { kip: o }); }
          if (t || o) a.to = w.somewhere(k);
        }
        if (go(k, w, a.to, dt, { by: 5, pace: 0.62 }) || (a.way = (a.way || 0) + dt) > 14) { a.way = 0; k.going = 0; if (k.carries) { w.drop(k); a.free = a.t + 2.5; } a.to = w.somewhere(k); }
        return a.t > a.for && !k.air && !k.climbs;
      },
      stop: (k, w, a, done) => { k.asleep = false; if (k.carries) w.drop(k); if (done && !k.held) { k.wait = 0; k.energy = Math.min(1, k.energy + 0.2); w.feel(k, 'quest'); } },
    },
    swell: {
      copy: true, busy: true, limit: 22,
      start: (k, w, a) => { a.for = 5 + w.r() * 5; a.wind = (w.r() - 0.5) * 30; w.say('inflate', k.x, k.y, { kip: k }); },
      tick(k, w, a, dt) {
        k.going = 0;
        if (a.step === 0) { k.puff = Math.min(1, k.puff + dt * 1.5); if (k.puff >= 1 && !k.climbs) { k.air = true; next(a); } return false; }
        if (a.step === 1) {
          if (!k.air && a.t >= a.for) return true; // back on the ground
          k.air = true;
          const loud = w.music();
          const up = a.t < a.for ? -34 + Math.sin(w.t * 1.7) * 9 : 26;
          k.vy += (up - k.vy) * Math.min(1, dt * 2.4);
          k.vx += (a.wind + Math.sin(w.t * 0.6 + k.z) * 16 - k.vx) * Math.min(1, dt * 1.2);
          if (loud && a.t > a.for - 1 && a.t < a.for && w.r() < dt * 0.6) a.for += 2;
          // whatever it bumps against up there feels it
          for (const t of w.things) if (!t.held && !t.by && t.calm <= 0 && Math.abs(t.x - k.x) < (t.w + k.w) / 2 && t.y > k.y - k.h * 1.2 && t.y - t.h < k.y && w.r() < dt * 3) { w.hit(t, 0.35, a.cause, { from: k.id, dir: Math.sign(k.vx) }); a.wind *= -1; }
          return !k.air || a.t > 18;
        }
        // poked: out goes the air, and off it goes
        if (a.step === 3) { if (a.t < dt * 1.5) { k.vx = (w.r() < 0.5 ? -1 : 1) * (150 + w.r() * 90); k.vy = -140; k.spin = k.vx / 16; w.say('deflate', k.x, k.y, { kip: k }); } k.puff = Math.max(0, k.puff - dt * 1.9); k.vy += 260 * dt; k.vx *= 1 - dt * 0.8; k.thrown = 1; return k.puff <= 0; }
        return true;
      },
      stop: (k) => { k.shrink = true; },
    },
    sing: {
      copy: true, busy: true, limit: 34,
      start: (k, w, a) => { a.for = 4.5 + w.r() * 3; a.n = 0; },
      tick(k, w, a, dt) {
        if (a.step === 0) { if (go(k, w, a.at, dt, { by: 5 })) { k.going = 0; next(a); k.sings = true; } return false; }
        k.sings = true;
        if ((a.beat = (a.beat ?? 0.2) - dt) <= 0) {
          a.beat = 0.75; a.n += 1;
          w.say('sing', k.x, k.y - k.h, { kip: k, n: a.n });
          w.noise(k.x, k.y, 0.5, { sudden: false, cause: a.cause, from: k.id });
          k.joy = Math.min(1, k.joy + 0.02);
          if (a.n % 3 === 0) for (const o of w.company(k)) if (Math.hypot(o.x - k.x, o.y - k.y) < 130 && !o.kip.asleep) { w.feel(o.kip, 'note'); o.kip.joy = Math.min(1, o.kip.joy + 0.03); break; }
        }
        if (a.t < a.for) return false;
        // now and then it ends on a note nobody was ready for
        if (!a.end) { a.end = true; if (w.r() < 0.35) { a.high = true; a.t = a.for - 0.9; w.say('highnote', k.x, k.y - k.h, { kip: k }); w.noise(k.x, k.y, 0.72, { cause: a.cause, from: k.id }); return false; } }
        w.react(k, 'cheer');
        return true;
      },
      stop: (k) => { k.sings = false; },
    },
    plant: {
      copy: true, busy: true, limit: 20,
      start: (k, w) => { if (k.carries) w.drop(k); },
      tick(k, w, a, dt) {
        const h = a.at.hole;
        if (a.step === 0) { if (h && !w.holes.includes(h)) return true; if (go(k, w, { x: a.at.x + (h ? (k.x < a.at.x ? -17 : 17) : 0), y: w.FLOOR }, dt, { by: 3 })) { k.going = 0; next(a); if (h) k.side = h.x > k.x ? 1 : -1; } return false; }
        if ((a.dirt = (a.dirt || 0) + dt) > 0.2) { a.dirt = 0; w.say('dirt', k.x + k.side * 8, w.FLOOR, { n: 2, kip: k }); }
        if (a.t < 1.5 || a.done) return a.t > 2.1;
        a.done = true;
        const x = h ? h.x : k.x + k.side * 9;
        if (!w.canPlant() || (!h && w.covered(x)) || w.things.some((t) => t.kind === 'plant' && Math.abs(t.x - x) < 16)) return true;
        if (h) { h.opens = false; for (const s of w.tunnels) if (h.x >= s.x0 && h.x <= s.x1) s.left = Math.min(s.left, 1); }
        w.addThing('plant', x, w.FLOOR, { cause: a.cause, squash: 1, sort: Math.floor(w.r() * 4) });
        w.say('sprout', x, w.FLOOR, { kip: k });
        w.react(k, 'cheer');
        return false;
      },
    },
    tend: {
      copy: true, busy: true, limit: 18,
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (!t || t.held) return true;
        if (a.step === 0) { if (close(k, t, -2)) { k.going = 0; face(k, t); next(a); w.say('hum', k.x, k.y, { kip: k }); } else go(k, w, t, dt, { by: 3 }); return false; }
        if (a.t > 1.3 && !a.done) { a.done = true; if (w.grow(t, a.cause)) { w.feel(k, 'heart'); w.react(k, 'cheer'); } }
        return a.t > 2.2;
      },
    },
    cook: {
      copy: true, busy: true, limit: 40,
      start: (k, w) => { if (k.carries) w.drop(k); },
      tick(k, w, a, dt) {
        const t = thingOf(w, a);
        if (!t || t.held || (t.by && t.by !== k.id)) return true;
        if (a.step === 0) {
          if (!close(k, t, -4)) { go(k, w, t, dt, { by: 2, pace: 1.1 }); return false; }
          w.take(k, t); k.going = 0; next(a);
          a.warm = w.tagged('warm', k).filter((at) => at.thing !== t && !at.thing?.bites).sort((p, q) => Math.abs(p.x - k.x) - Math.abs(q.x - k.x))[0] || null;
          return false;
        }
        if (a.step === 1) {
          const at = a.warm ? { x: a.warm.x + (k.x < a.warm.x ? -1 : 1) * ((a.warm.thing?.w || 0) / 2 + k.w / 2), y: w.levelOf(a.warm) === 'floor' ? w.FLOOR : a.warm.y } : { x: k.x, y: k.y };
          if (go(k, w, at, dt, { by: 5 }) || a.t > 14) { k.going = 0; if (a.warm) face(k, a.warm); next(a); w.feel(k, 'food'); }
          return false;
        }
        if ((a.stir = (a.stir || 0) + dt) > 0.42) { a.stir = 0; w.say('stir', k.x + k.side * 8, k.y - 10, { kip: k, warm: Boolean(a.warm) }); }
        if (a.t < 3.2) return false;
        w.removeThing(t);
        // over a fire it is enough for two
        for (let i = 0; i < (a.warm ? 2 : 1); i += 1) if (w.things.filter((o) => o.kind === 'soup').length < 4) w.addThing('soup', clamp(k.x + k.side * (12 + i * 14), 24, 456), k.y, { cause: a.cause, squash: 1 });
        w.say('ready', k.x, k.y - 12, { kip: k });
        w.mark('moving', k.x, k.y, 0.6, 4, { cause: a.cause });
        w.react(k, 'cheer');
        return true;
      },
      stop: (k, w, a, done) => { if (!done && k.carries) w.drop(k); },
    },
    stack: {
      copy: true, busy: true, limit: 34,
      start: (k, w, a) => { if (k.carries) a.step = 1; },
      tick(k, w, a, dt) {
        if (!k.nook) k.nook = { x: k.x, y: k.y }; // a copycat builds where it stands
        const t = thingOf(w, a);
        if (a.step === 0) {
          if (!t || t.held || t.pile || t.by) return true;
          if (!close(k, t, -4)) { go(k, w, t, dt, { by: 2, pace: 1.1 }); return false; }
          k.going = 0; w.take(k, t); next(a);
          return false;
        }
        if (!k.carries) return true;
        if (a.step === 1) { if (go(k, w, { x: k.nook.x + (k.x < k.nook.x ? -15 : 15), y: k.nook.y }, dt, { by: 4 })) { k.going = 0; k.side = k.nook.x > k.x ? 1 : -1; next(a); } return false; }
        if (a.t < 0.45) return false;
        const n = w.build(k);
        if (n >= 4) { w.react(k, 'cheer'); w.feel(k, 'star'); w.say('tower', k.nook.x, k.nook.y - n * 14, { kip: k, n }); }
        return true;
      },
      stop: (k, w, a, done) => { if (!done && k.carries) w.drop(k); },
    },
    clamber: {
      copy: true, busy: true, limit: 34,
      start: (k, w, a) => { if (k.carries) w.drop(k); const s = a.at.shelf; if (s) a.x = clamp(s.x0 + 10 + w.r() * (s.x1 - s.x0 - 20), 30, 450); a.for = 2.5 + w.r() * 3; },
      tick(k, w, a, dt) {
        const s = a.at.shelf;
        if (!s) { // a pile or a tower: straight onto it
          const t = thingOf(w, a);
          if (!t || !t.pile) return true;
          if (a.step === 0) { if (go(k, w, { x: t.x + (k.x < t.x ? -22 : 22), y: w.levelOf(t) === 'floor' ? w.FLOOR : k.y }, dt, { by: 5, pace: 1.2 })) { k.going = 0; face(k, t); next(a); } return false; }
          if (a.t > 0.3 && !a.up) { a.up = true; const high = clamp(k.y - t.y + t.h + 14, 24, 110); leap(k, high, (t.x - k.x) / (2 * Math.sqrt((2 * high) / 640)) * 1.2); w.say('hop', k.x, k.y, { kip: k }); return false; }
          if (a.up && !k.air) { w.scatter(t.pile, k.x, 0.8, a.cause); w.react(k, 'cheer'); return true; }
          return a.t > 3;
        }
        if (a.step === 0) { if (go(k, w, { x: a.x, y: w.FLOOR }, dt, { by: 4 })) { k.going = 0; if (w.inWater(k.x)) return true; next(a); k.climbs = 'wall'; } return false; }
        if (a.step === 1) {
          k.climbs = 'wall';
          k.y -= (26 + k.gait.pace * 0.35) * dt; k.stride += dt * 2.4;
          if ((a.puff = (a.puff || 0) + dt) > 0.5) { a.puff = 0; w.say('scrabble', k.x, k.y, { kip: k }); }
          if (k.y <= s.y) { k.y = s.y; k.climbs = false; next(a); w.react(k, 'cheer'); w.feel(k, 'star'); w.say('summit', k.x, k.y - k.h, { kip: k }); }
          return false;
        }
        if (a.t < a.for) return false;
        if (!a.off) { a.off = true; leap(k, 22, (w.r() < 0.5 ? -1 : 1) * (90 + w.r() * 60)); w.say('hop', k.x, k.y, { kip: k }); return false; }
        return !k.air;
      },
      stop: (k) => { k.climbs = false; },
    },
    secret: {
      busy: true, limit: 16,
      start: (k, w, a) => { a.for = 5 + w.r() * 5; a.kind = Math.floor(w.r() * 3); },
      tick(k, w, a) {
        k.going = 0;
        const seen = w.kips.some((o) => o !== k && !o.asleep && !o.inside && Math.hypot(o.x - k.x, o.y - k.y) < 78) || (w.hand.here && Math.hypot(w.hand.x - k.x, w.hand.y - k.y + 20) < 60);
        if (seen && a.t > 0.6) { w.react(k, 'bang'); w.feel(k, 'sweat'); w.say('caught', k.x, k.y, { kip: k }); w.begin(k, { act: 'hide', at: null, row: 'peep', cause: a.cause }); return false; }
        k.joy = Math.min(1, k.joy + 0.0006);
        return a.t > a.for;
      },
    },
    // ---------------------------------------------------------------- the very small, hats, and the way out
    roll: {
      quiet: true, limit: 9,
      start: (k, w, a) => { a.dir = Math.sign(a.at.x - k.x) || 1; a.for = 1.4 + w.r() * 1.8; w.say('chirp', k.x, k.y, { kip: k }); },
      tick(k, w, a, dt) {
        const s = w.SHELVES.find((o) => o.id === w.levelOf(k));
        const x = k.x + a.dir * 46 * dt;
        if (x < (s ? s.x0 + 6 : 26) || x > (s ? s.x1 - 6 : 454)) a.dir *= -1; else k.x = x;
        k.side = a.dir; k.rolls = (k.rolls || 0) + a.dir * dt * 7;
        if (a.t > a.for) { if (w.r() < 0.4) { w.feel(k, 'star'); w.react(k, 'giggle'); w.say('giggle', k.x, k.y, { kip: k }); } return true; }
        return false;
      },
      stop: (k) => { k.rolls = 0; },
    },
    swipe: {
      busy: true, limit: 14,
      tick(k, w, a, dt) {
        const o = a.at.kip;
        if (o.held || o.inside || !o.wear.head || k.wear.head) return true;
        if (a.step === 0) { if (close(k, o)) { k.going = 0; face(k, o); next(a); } else if (o.air) return true; else go(k, w, o, dt, { by: 2, pace: o.asleep ? 0.7 : 1.15 }); return false; }
        if (a.t < 0.5) return false;
        k.wear.head = o.wear.head; o.wear.head = null;
        w.react(k, 'cheer'); w.feel(k, 'shine'); w.say('swipe', k.x, k.y - k.h, { kip: k });
        if (!o.asleep) { w.react(o, 'huff'); w.feel(o, 'cross'); if (!o.air && !o.rides) { if (o.act) w.finish(o, false); w.begin(o, { act: 'follow', at: { x: k.x, y: k.y, kip: k }, row: 'company' }); } }
        w.begin(k, { act: 'stroll', at: w.somewhere(k), row: 'stroll' });
        return false;
      },
    },
    leave: {
      limit: 22,
      tick(k, w, a, dt) {
        if (a.step === 0) { if (go(k, w, a.at, dt, { by: 4 })) { k.going = 0; if (w.covered(k.x)) return true; next(a); } return false; }
        if (a.step === 1) { if ((a.dirt = (a.dirt || 0) + dt) > 0.13) { a.dirt = 0; w.say('dirt', k.x, k.y, { n: 3, kip: k }); } if (a.t > 0.7) { a.hole = a.hole || w.openHole(k.x, null); if (a.hole.open > 0.8) { k.x = a.hole.x; k.y = w.FLOOR + 6; k.air = true; k.vy = 60; k.goesDown = true; next(a); } } return false; }
        if (!k.air) { w.say('gone', k.x, w.FLOOR, { kip: k, to: a.to || a.at.to }); return true; }
        return false;
      },
    },
  };

  const api = { ACTS, go, walk, leap, next };
  parts.kiplingActs = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
