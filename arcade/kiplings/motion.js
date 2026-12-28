// Kiplings: how they move. What a Kipling is doing in the room (world.js) becomes a pose for body.js: the way its body
// walks, what each act looks like, its face, and ears and a tail that come along a moment later. It has no canvas and no
// sound. Twelve bodies walk in twelve ways, so each can be told by its walk alone.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { REST } = parts.kiplingBody;
  const { LOOKS, showing } = parts.kiplingGenes;

  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const WINGS = new Set(['bat', 'moth', 'feather'].map((id) => LOOKS.back.indexOf(id)));
  const LIVE = { skin: ['starry', 'golden'].map((id) => LOOKS.skin.indexOf(id)), top: [LOOKS.top.indexOf('candle')] };

  // ---------------------------------------------------------------- twelve ways to walk
  // ph: steps so far. Each sets the pose p and gives back how far off the ground it is, in pixels.
  const arc = (ph) => Math.abs(Math.sin(ph * Math.PI)); // one hop a step
  const legs = (p, ph, high, wide = 0) => { const s = Math.sin(ph * TAU); p.feet = [[wide * s, -Math.max(0, s) * high], [-wide * s, -Math.max(0, -s) * high]]; return s; };
  const GAITS = {
    bounce(p, ph, side) { const a = arc(ph); p.squash = 0.86 + a * 0.24; p.feet = [[0, a * 1.5], [0, a * 1.5]]; p.hands = [[0, -a * 2], [0, -a * 2]]; p.lean = side; return a * 7; },
    tiptoe(p, ph, side) { legs(p, ph, 4); p.squash = 1.06; p.lean = side * 2; p.hands = [[3, -3], [-3, -3]]; return 1 + arc(ph * 2); },
    waddle(p, ph) { const s = legs(p, ph, 3); p.lean = s * 3; p.hands = [[-1, -1 - s * 2], [1, -1 + s * 2]]; return Math.abs(s) * 1.5; },
    inch(p, ph, side) { const s = Math.sin(ph * TAU); p.wide = s * 0.15; p.squash = 1 - s * 0.14; p.lean = side * (1.5 - s * 1.5); p.feet = [[(side < 0 ? 1 : -1) * s * 2 * -side, 0], [s * 2 * side, 0]]; return 0; },
    jelly(p, ph, side) { const a = arc(ph); const land = Math.max(0, 1 - a * 4); p.squash = 1.16 - land * 0.42; p.lean = side * a * 3; p.feet = [[0, a * 2], [0, a * 2]]; return a * 10; },
    skip(p, ph, side) { const a = arc(ph); const odd = Math.floor(ph) % 2; p.feet = odd ? [[0, a], [side * 3 * a, -5 * a]] : [[side * 3 * a, -5 * a], [0, a]]; p.lean = side * 3; p.squash = 0.95 + a * 0.1; p.hands = odd ? [[0, -4 * a], [0, 2 * a]] : [[0, 2 * a], [0, -4 * a]]; return a * 6; },
    march(p, ph) { const s = legs(p, ph, 6); p.squash = 1.03; p.hands = [[0, s > 0 ? 0 : -4], [0, s > 0 ? -4 : 0]]; p.nod = Math.abs(s) > 0.6 ? 1 : 0; return 0; },
    glide(p, ph, side) { p.hem = ph * TAU || 0.1; p.lean = side * 3; p.hands = [[-side, 0], [-side, 0]]; return 3 + Math.sin(ph * TAU) * 2; },
    totter(p, ph) { const s = legs(p, ph, 2); p.lean = s * 4; p.nod = Math.cos(ph * TAU) > 0.4 ? 1 : 0; p.hands = [[-2, -3 - s * 2], [2, -3 + s * 2]]; return Math.abs(s) * 2; },
    spring(p, ph, side) { const u = ph % 1; if (u < 0.36) { p.squash = 1 - Math.sin((u / 0.36) * Math.PI) * 0.3; return 0; } const a = Math.sin(((u - 0.36) / 0.64) * Math.PI); p.squash = 1.12; p.feet = [[0, 2], [0, 2]]; p.lean = side; return a * 12; },
    ripple(p, ph, side) { const s = Math.sin(ph * TAU); p.squash = 1 + s * 0.16; p.wide = -s * 0.1; legs(p, ph * 2, 2, 2); p.lean = side * 2; return Math.max(0, s) * 2; },
    sway(p, ph) { const s = legs(p, ph, 2); p.lean = s * 6; p.hands = [[-1, s * 2], [1, -s * 2]]; return Math.abs(s); },
  };

  // ---------------------------------------------------------------- what it is busy with
  const hold = (p, x, y) => { p.hands = [[x, y], [-x, y]]; };
  const BUSY = {
    idle(p, k, a, t) {
      if (a.kind === 'look') p.look = { x: k.x + Math.sin(t * 2.1) * 90, y: k.y - 26 };
      if (a.kind === 'stretch') { const u = Math.sin(clamp(a.t / 1.4, 0, 1) * Math.PI); p.squash = 1 + u * 0.2; p.hands = [[-1, -7 * u], [1, -7 * u]]; if (u > 0.4) { p.eyes = 'shut'; p.mouth = 'open'; } }
      if (a.kind === 'scratch') { const s = Math.sin(t * 34); p.lean = -k.side * 3; p.feet = k.side > 0 ? [[0, 0], [2, -6 + s * 2]] : [[-2, -6 + s * 2], [0, 0]]; p.eyes = 'tight'; }
      if (a.kind === 'hum') { p.eyes = 'shut'; p.mouth = Math.sin(t * 8) > 0 ? 'tiny' : 'open'; p.lean = Math.sin(t * 4) * 2; }
      if (a.kind === 'sit') { p.squash = 0.88; p.feet = [[-2, 0], [2, 0]]; hold(p, 0, 1); }
    },
    greet(p, k, a, t) { if (a.step) { const up = k.side > 0 ? 1 : 0; p.hands = [[0, 0], [0, 0]]; p.hands[up] = [k.side * 2, -8 + Math.sin(t * 16) * 2]; p.eyes = 'glad'; } },
    snack(p, k, a, t) { if (a.step) { p.mouth = Math.sin(t * 22) > 0 ? 'chew' : 'tiny'; hold(p, 3, -4); p.eyes = 'glad'; p.squash = 1 + Math.sin(t * 22) * 0.03; } },
    kick(p, k, a) { if (!a.step) return; const u = a.t / 0.5; const foot = k.side > 0 ? 1 : 0; if (a.t < 0.16) { p.lean = -k.side * 4; p.feet[foot] = [-k.side * 3, -2]; } else { p.lean = -k.side * 2; p.feet[foot] = [k.side * 6, -4 * (1 - u)]; p.eyes = 'tight'; p.squash = 1.06; } },
    meddle(p, k, a) { if (!a.step) return; const arm = k.side > 0 ? 1 : 0; if (a.t < 0.55) { p.squash = 0.93; p.lean = k.side * 3; } else { p.hands[arm] = [k.side * 5, -7]; p.squash = 1.08; p.eyes = 'glad'; } },
    dance(p, k, a, t, m) {
      if (!a.step) return 0;
      const b = m.beat ?? t * 1.4;
      const u = b % 1;
      const hop = Math.sin(u * Math.PI);
      const odd = Math.floor(b) % 2 ? 1 : -1;
      p.eyes = Math.floor(b / 4) % 2 ? 'glad' : 'shut'; p.mouth = 'open';
      if (a.kind === 0) { p.squash = 0.84 + hop * 0.26; p.lean = odd * 4 * hop; p.hands = odd > 0 ? [[0, -8 * hop], [0, 0]] : [[0, 0], [0, -8 * hop]]; return hop * 5; }
      if (a.kind === 1) { p.face = Math.cos(b * Math.PI) * 5; p.side = Math.cos(b * Math.PI) >= 0 ? 1 : -1; p.squash = 1.04 + Math.sin(b * TAU) * 0.05; hold(p, -2, -5); return hop * 3; }
      p.lean = Math.sin(b * Math.PI) * 6; p.hands = [[-1, -7 + odd * 3], [1, -7 - odd * 3]]; p.feet = odd > 0 ? [[-2, 0], [0, -4 * hop]] : [[0, -4 * hop], [2, 0]]; p.squash = 0.96 + hop * 0.08;
      return 0;
    },
    peep(p, k, a) { if (a.step === 1 && !k.inside) { p.lean = k.side * 6; p.nod = 2; p.squash = 0.94; } },
    perch(p, k, a, t) { if (a.step === 2) { p.squash = 0.94; p.feet = [[-1, 0], [1, 0]]; p.hands = [[-2, -4 + Math.sin(t * 5)], [2, -4 - Math.sin(t * 5)]]; p.eyes = Math.sin(t * 0.9) > 0 ? 'glad' : 'own'; } else if (a.step === 1 && !k.air) p.squash = 0.8; },
    come(p, k, a, t) { if (a.step) { p.squash = 1.05 + Math.sin(t * 9) * 0.05; p.hands = [[0, -7 + Math.sin(t * 9) * 2], [0, -7 - Math.sin(t * 9) * 2]]; p.mouth = 'open'; return Math.max(0, Math.sin(t * 9)) * 3; } return 0; },
    hide(p, k, a, t) { if (!k.going) { p.squash = 0.78; p.eyes = 'tight'; p.mouth = 'wobble'; hold(p, 4, -7); p.shift = Math.sin(t * 46) > 0 ? 1 : 0; } },
    dig(p, k, a, t) {
      if (!a.step || k.air) return;
      const s = Math.sin(t * 24);
      p.hands = [[2 + (k.side > 0 ? 3 : -3), 1 + s * 4], [-2 + (k.side > 0 ? 3 : -3), 1 - s * 4]];
      if (a.step === 3) { p.hands = [[0, -8 + s * 3], [0, -8 - s * 3]]; p.squash = 1.1; p.nod = -2; p.eyes = 'tight'; return; }
      p.lean = k.side * 4; p.squash = 0.92 + s * 0.03; p.nod = 1;
      if (a.step === 1) p.eyes = 'tight';
    },
    collect(p, k, a, t) { if (k.carries) { hold(p, 1, -9 + (k.going ? Math.round(Math.sin(t * 10)) : 0)); p.eyes = 'glad'; } },
    guard(p, k, a, t) { if (!a.step) return; hold(p, -2, -1); p.squash = 1.05; p.wide = 0.05; if (a.growl > 1.0) { p.eyes = 'cross'; p.mouth = 'huff'; p.lean = k.side * 3; } else p.nod = Math.sin(t * 7) > 0.3 ? 1 : 0; },
    copy(p, k, a, t, m, w) {
      if (!a.step) return 0;
      const o = w.kip(a.at.kip.id);
      p.lean = k.side * 2;
      if (a.t < 0.7 || !o?.act || o.act.name === 'copy') { p.squash = 1.05; return 0; }
      // it tries out what it sees, on the spot
      const q = { ...p, feet: [[0, 0], [0, 0]], hands: [[0, 0], [0, 0]], look: null, shift: 0 };
      const up = BUSY[o.act.name]?.(q, { ...o, side: k.side, carries: null }, o.act, t, m, w) || 0;
      for (const f of ['squash', 'lean', 'hands', 'feet', 'eyes', 'mouth', 'nod', 'wide']) p[f] = q[f];
      return up;
    },
    sleepwalk(p, k, a, t) { p.eyes = 'shut'; p.mouth = 'tiny'; if (!k.carries) p.hands = [[k.side > 0 ? 4 : -1, -5], [k.side > 0 ? 1 : -4, -5]]; p.lean += Math.sin(t * 1.6) * 2; },
    swell(p, k, a, t) { if (a.step === 0) { p.eyes = 'tight'; p.blush = true; p.mouth = 'tiny'; } else { p.hands = [[-2, -2 + Math.sin(t * 5) * 2], [2, -2 - Math.sin(t * 5) * 2]]; p.feet = [[0, Math.sin(t * 6)], [0, -Math.sin(t * 6)]]; p.lean = Math.sin(t * 1.3) * 2; if (a.step === 3) { p.eyes = 'shock'; p.mouth = 'oh'; } else p.mouth = 'oh'; } },
    sing(p, k, a, t) {
      if (!a.step) return 0;
      const u = clamp((a.beat ?? 0) / 0.75, 0, 1); // 1 when a note begins
      p.mouth = a.high ? 'oh' : u > 0.25 ? 'open' : 'tiny'; p.eyes = a.high ? 'tight' : 'shut'; p.nod = -2;
      p.squash = a.high ? 1.22 : 1.02 + u * 0.1; p.lean = Math.sin(t * 2.1) * 3;
      p.hands = a.high ? [[-3, -8], [3, -8]] : [[2, -2 - u * 2], [2 * k.side, -5 - u * 3]];
      return a.high ? 1 : 0;
    },
    plant(p, k, a, t) { if (!a.step) return; const s = Math.sin(t * 13); p.lean = k.side * 5; p.nod = 2; p.squash = 0.86 + s * 0.04; p.hands = a.t < 1.5 ? [[k.side * 5, 3 + s * 3], [k.side * 5, 3 - s * 3]] : [[k.side * 4, 2], [k.side * 4, 2]]; p.eyes = a.t > 1.5 ? 'glad' : 'own'; },
    tend(p, k, a, t) { if (!a.step) return; p.lean = k.side * 4; p.nod = 1; p.squash = 0.95 + Math.sin(t * 5) * 0.02; p.hands = [[k.side * 4, -2 + Math.sin(t * 7) * 2], [k.side * 4, -2 - Math.sin(t * 7) * 2]]; p.eyes = 'glad'; p.mouth = Math.sin(t * 7) > 0 ? 'open' : 'tiny'; },
    cook(p, k, a, t) { if (a.step < 2) return; const s = t * 7; p.lean = k.side * 2 + Math.sin(s); p.nod = 1; p.squash = 0.97; p.hands = [[k.side * 4 + Math.cos(s) * 3, -5 + Math.sin(s) * 2], [k.side * 5 + Math.cos(s) * 3, -6 + Math.sin(s) * 2]]; p.mouth = Math.sin(t * 2.4) > 0.6 ? 'open' : 'own'; },
    stack(p, k, a) { if (a.step === 2) { const u = clamp(a.t / 0.45, 0, 1); p.squash = 1.02 + u * 0.12; p.hands = [[k.side * 3 * u, -9], [k.side * 3 * u, -9]]; p.nod = -1; p.mouth = 'tiny'; } },
    clamber(p, k, a, t) { if (a.step === 2) { p.hands = [[-2, -8 + Math.sin(t * 6)], [2, -8 - Math.sin(t * 6)]]; p.eyes = 'glad'; p.squash = 1.03 + Math.sin(t * 3) * 0.03; } },
    // what it only does when nobody looks
    secret(p, k, a, t) {
      const b = t * 2.6; const hop = Math.abs(Math.sin(b * Math.PI)); const odd = Math.floor(b) % 2 ? 1 : -1;
      p.eyes = 'glad'; p.blush = true;
      if (a.kind === 0) { p.face = Math.cos(b * Math.PI) * 5; p.side = Math.cos(b * Math.PI) >= 0 ? 1 : -1; p.hands = [[-3, -8], [3, -8]]; p.feet = [[0, 0], [k.side * 3, -5 * hop]]; return hop * 3; }
      if (a.kind === 1) { p.lean = odd * 6 * hop; p.hands = odd > 0 ? [[-1, -9 * hop], [2, 1]] : [[-2, 1], [1, -9 * hop]]; p.squash = 0.9 + hop * 0.14; return hop * 2; }
      p.mouth = hop > 0.5 ? 'open' : 'tiny'; p.nod = -2; p.hands = [[3, -3], [3, -4]]; p.lean = Math.sin(t * 3) * 4; // sings into its hand, without a sound
      return 0;
    },
    roll(p, k, a) { p.turn = k.rolls || 0; p.squash = 0.92; p.hands = [[1, -2], [-1, -2]]; p.feet = [[1, -2], [-1, -2]]; p.eyes = 'glad'; p.mouth = 'open'; },
    swipe(p, k, a) { if (!a.step) return; p.lean = k.side * 4; p.hands = [[k.side * 5, -9], [k.side * 5, -9]]; p.squash = 1.12; p.eyes = 'glad'; },
    leave(p, k, a, t) { if (a.step === 1) { const s = Math.sin(t * 24); p.lean = k.side * 3; p.nod = 1; p.squash = 0.9; p.hands = [[3, 1 + s * 4], [-3, 1 - s * 4]]; } },
  };

  // ---------------------------------------------------------------- what it does about something, for a moment
  // u goes from 0 to 1. Each may give back how far it is off the ground.
  const REACT = {
    poke(p, k, u) { p.squash = 1 - Math.sin(u * Math.PI) * 0.3; p.eyes = 'tight'; p.mouth = 'tiny'; },
    giggle(p, k, u, t) { p.shift = Math.sin(t * 44) > 0 ? 1 : -1; p.squash = 1 + Math.sin(t * 30) * 0.08; p.eyes = 'glad'; p.mouth = 'open'; p.blush = true; hold(p, 2, -2); },
    pet(p, k, u, t) { p.eyes = 'glad'; p.blush = true; p.mouth = 'own'; p.lean = Math.sin(t * 5) * 3; p.squash = 0.93 + Math.sin(t * 10) * 0.02; p.earLift = -1; },
    bang(p) { p.eyes = 'shock'; p.mouth = 'oh'; p.squash = 1.16; p.earLift = 3; p.hands = [[-2, -5], [2, -5]]; },
    splat(p, k, u) { p.squash = u < 0.45 ? 0.5 : 0.5 + Math.sin(((u - 0.45) / 0.55) * 2.2) * 0.6; p.eyes = 'dizzy'; p.mouth = 'wobble'; p.hands = [[-3, 2], [3, 2]]; },
    cheer(p, k, u) { const a = Math.abs(Math.sin(u * TAU)); p.eyes = 'glad'; p.mouth = 'open'; p.hands = [[-1, -8], [1, -8]]; p.squash = 0.94 + a * 0.14; return k.air ? 0 : a * 8; },
    huff(p, k, u) { p.face = -k.side * 4; p.look = null; p.eyes = 'cross'; p.mouth = 'huff'; p.squash = 0.95; p.feet = u < 0.5 ? [[0, 0], [0, Math.sin(u * 25) > 0 ? -4 : 0]] : p.feet; },
    shake(p, k, u, t) { p.eyes = 'dizzy'; p.mouth = 'wobble'; p.lean = Math.sin(t * 40) * 5; },
    gulp(p, k, u) { p.mouth = u < 0.5 ? 'open' : 'tiny'; p.nod = u < 0.5 ? -2 : 1; p.squash = 0.9 + u * 0.2; p.eyes = 'glad'; },
    nod(p, k, u) { p.nod = Math.sin(u * TAU * 1.5) > 0 ? 2 : 0; p.squash = 0.96 + Math.sin(u * TAU * 1.5) * 0.04; },
    squeak(p) { p.eyes = 'shock'; },
  };

  /** Remembers what lags behind on each of them. */
  function createMotion() {
    const minds = new Map();
    const fresh = (k) => ({ x: k.x, y: k.y, vx: 0, ear: 0, earV: 0, tail: 0, tailV: 0, face: 0, nod: 0, lean: 0, blink: 1 + (k.z % 3), seen: 0 });

    /**
     * The pose of one Kipling now: { pose, lift, shift, glow }. dt: seconds since the last time. beat: beats of the tune
     * that is on, if one is.
     */
    function pose(k, w, dt, { beat = null, calm = false } = {}) {
      let m = minds.get(k.id);
      if (!m) minds.set(k.id, (m = fresh(k)));
      const s = showing(k.genes);
      const t = w.t + k.z * 3.7;
      const p = { ...REST, feet: [[0, 0], [0, 0]], hands: [[0, 0], [0, 0]], side: k.side, look: null, shift: 0 };
      let up = 0;
      const a = k.act;
      const wild = k.temper.toss;

      // at rest it breathes, a ghost hangs in the air and a jelly never quite stands still
      p.squash = 1 + Math.sin(t * (k.asleep ? 1.9 : 2.6 + k.joy)) * (k.gait.id === 'jelly' ? 0.045 : 0.025) * (calm ? 0.4 : 1);
      if (k.gait.id === 'glide') { up = 2 + Math.sin(t * 2); p.hem = t * 3; }
      if (k.gait.id === 'sway' && !k.asleep) p.lean = Math.sin(t * 1.1) * 2;

      if (k.held) held(p, k, t, wild);
      else if (k.climbs) { const c = Math.sin(k.stride * TAU); p.hands = [[2, -8 - c * 4], [-2, -8 + c * 4]]; p.feet = [[2, -Math.max(0, c) * 5], [-2, -Math.max(0, -c) * 5]]; p.face = 0; p.lean = c * 1.5; } else if (k.air && a?.name !== 'swell') {
        const stretch = Math.min(0.2, Math.abs(k.vy) / 1500);
        p.squash = 1 + stretch; p.hands = [[-1, k.vy > 0 ? -8 : -3], [1, k.vy > 0 ? -8 : -3]]; p.feet = [[-1, 1], [1, 2]];
        if (k.thrown) { p.eyes = k.asleep ? 'shut' : wild > 0 ? 'glad' : 'shock'; p.mouth = k.asleep ? 'tiny' : wild > 0 ? 'open' : 'oh'; }
        p.turn = k.turn;
      } else {
        if (k.going) up = GAITS[k.gait.id](p, k.stride, k.side);
        up += BUSY[a?.name]?.(p, k, a, t, { beat }, w) || 0;
        if (k.crouch > 0) p.squash = 0.72;
        if (k.puff > 0) p.turn = k.turn;
      }
      if (k.carries && a?.name !== 'snack' && !k.held) hold(p, 1, -9);
      if (k.asleep && !k.held && !k.going) { p.squash = 0.84 + Math.sin(t * 1.9) * 0.05; p.eyes = 'shut'; p.mouth = Math.sin(t * 1.9) > 0.5 ? 'oh' : 'tiny'; p.earLift = -1; p.feet = [[-1, 0], [1, 0]]; if (k.gait.id === 'sway') p.lean = 6; }
      if (!k.asleep && k.fear > 0.5) { p.eyes = 'shock'; p.shift = Math.sin(t * 50) > 0 ? 1 : 0; }
      if (k.dizzy > 0) { p.eyes = 'dizzy'; p.lean = Math.sin(t * 9) * 3; }
      if (k.re) up = Math.max(up, REACT[k.re.name](p, k, clamp(k.re.t / k.re.len, 0, 1), t) || 0);
      if (k.asleep) { p.eyes = 'shut'; p.blush = false; }
      p.puff = 1 + k.puff * 0.3;
      if (k.puff > 0.1 && k.puff < 1) p.puff += Math.sin(t * 30) * 0.02;
      // the ground gives it a dent, and it swings back
      if (k.land > 0) { const l = k.land; p.squash *= 1 - 0.46 * l * Math.cos((1 - l) * 7); }

      // where it looks: at the hand when that is close, else at what it is after
      const h = w.hand;
      const eye = { x: k.x, y: k.y - k.h * 0.66 };
      const near = h.here && Math.hypot(h.x - eye.x, h.y - eye.y) < (h.holds ? 150 : 90);
      if (near && h.still < 4) m.seen = Math.min(1, m.seen + dt * 5); else m.seen = Math.max(0, m.seen - dt * 1.2);
      const to = p.look || (near && m.seen > 0.3 && !k.going ? h : null) || (a?.at?.kip ? w.kip(a.at.kip.id) : null) || (a?.at && !k.going ? a.at : null);
      let face = p.face || (k.going ? k.side * 2.5 : 0);
      let nod = p.nod;
      if (to && !k.asleep && !p.face) { face = clamp((to.x - eye.x) / 16, -3.4, 3.4); if (!p.nod) nod = clamp((to.y - (to.genes ? (to.h || 0) * 0.6 : 0) - eye.y) / 22, -2, 2); }
      const soft = Math.min(1, dt * 14);
      m.face += (face - m.face) * soft; m.nod += (nod - m.nod) * soft; m.lean += (p.lean - m.lean) * Math.min(1, dt * 24);
      Object.assign(p, { face: m.face, nod: m.nod, lean: m.lean });

      // ears and tail swing after it
      const secs = Math.max(dt, 0.004);
      const vx = clamp((k.x - m.x) / secs, -400, 400); const vy = clamp((k.y - m.y) / secs, -400, 400);
      m.x = k.x; m.y = k.y;
      m.vx += (vx - m.vx) * Math.min(1, dt * 18);
      const wag = k.re?.name === 'pet' || k.re?.name === 'cheer' ? Math.sin(t * 20) * 3 : k.joy > 0.7 ? Math.sin(t * 7) * 1.4 : Math.sin(t * 2) * 0.6;
      for (const [q, v, goal, stiff] of [['ear', 'earV', -m.vx / 34, 150], ['tail', 'tailV', -m.vx / 26 + wag, 90]]) {
        const d = Math.min(dt, 0.03);
        m[v] += ((clamp(goal, -4, 4) - m[q]) * stiff - m[v] * 11) * d;
        m[q] = clamp(m[q] + m[v] * d, -5, 5);
      }
      p.ears = [m.ear, m.ear]; p.tail = m.tail;
      p.earLift += clamp(vy / 80, -3, 4) + (k.held ? 2 : 0);

      // eyes shut for a moment now and then
      if ((m.blink -= dt) < 0) m.blink = 1.6 + ((Math.sin(w.t * 91.7 + k.z) + 1) * 2.4);
      if (m.blink < 0.11 && p.eyes === 'own') p.eyes = 'shut';
      if (k.energy < 0.16 && p.eyes === 'own' && Math.sin(t * 1.3) > 0.2) p.eyes = 'shut';

      if (WINGS.has(s.back)) p.flap = k.air || k.puff > 0.2 ? Math.sin(t * (k.puff > 0.2 ? 11 : 26)) : k.going ? Math.sin(t * 8) * 0.4 : Math.sin(t * 1.7) * 0.25;
      if (LIVE.skin.includes(s.skin) || LIVE.top.includes(s.top)) p.t = t;
      return { pose: tidy(p), lift: Math.round(up), shift: Math.round(p.shift), glow: Math.round(k.glow * 10) / 10 };
    }

    /** In the hand: every temper hangs there in its own way. */
    function held(p, k, t, wild) {
      const swing = k.swing || 0;
      p.turn = swing * 0.55;
      p.squash = 1.12;
      const kick = k.asleep ? 0 : { cheery: 9, sly: 3, feisty: 21, proper: 0, goofy: 13, cool: 1.5, gruff: 6, wise: 0 }[k.temper.id];
      const s = Math.sin(t * kick);
      p.feet = kick ? [[s * 2, 2 - Math.max(0, s) * 3], [s * 2, 2 - Math.max(0, -s) * 3]] : [[0, 2], [0, 2]];
      p.hands = k.asleep ? [[0, 2], [0, 2]] : wild > 0.5 ? [[-2, -6 + s * 2], [2, -6 - s * 2]] : wild < 0 ? [[3, 0], [-3, 0]] : [[-1, 1], [1, 1]];
      p.eyes = wild > 0.5 ? 'glad' : wild < -0.4 ? 'cross' : 'own';
      p.mouth = wild > 0.5 ? 'open' : wild < -0.4 ? 'huff' : 'tiny';
      if (Math.abs(swing) > 0.75) { p.eyes = wild > 0 ? 'glad' : 'shock'; p.mouth = wild > 0 ? 'open' : 'oh'; }
    }

    return { pose, forget: () => minds.clear() };
  }

  /** Whole pixels and coarse steps, so the same pose comes back often and need not be drawn again. */
  function tidy(p) {
    const r = Math.round;
    const step = (v, n) => Math.round(v / n) * n;
    return {
      side: p.side, face: r(p.face), nod: r(p.nod), squash: step(clamp(p.squash, 0.42, 1.4), 0.03), puff: step(p.puff, 0.03), lean: r(p.lean), turn: step(((p.turn % TAU) + TAU) % TAU, Math.PI / 12) % TAU,
      feet: p.feet.map(([x, y]) => [r(x), r(y)]), hands: p.hands.map(([x, y]) => [r(x), r(y)]), ears: p.ears.map(r), earLift: r(clamp(p.earLift, -4, 5)), tail: r(p.tail),
      eyes: p.eyes, mouth: p.mouth, gaze: [0, 0], blush: p.blush, wide: step(p.wide, 0.05), hem: p.hem ? step(p.hem % TAU, 0.6) + 0.01 : 0, flap: step(p.flap, 0.25), t: p.t ? step(p.t, 0.125) : 0,
    };
  }
  /** One text for one pose: two poses with the same text look the same. */
  const poseKey = (p) => `${p.side}|${p.face}|${p.nod}|${p.squash.toFixed(2)}|${p.puff.toFixed(2)}|${p.lean}|${p.turn.toFixed(2)}|${p.feet}|${p.hands}|${p.ears[0]}|${p.earLift}|${p.tail}|${p.eyes}|${p.mouth}|${p.blush ? 1 : 0}|${p.wide.toFixed(2)}|${p.hem.toFixed(1)}|${p.flap}|${p.t}`;

  const api = { createMotion, poseKey, tidy, GAITS, BUSY, REACT };
  parts.kiplingMotion = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
