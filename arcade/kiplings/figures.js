// Kiplings: them outside a room. In the Meadow, on the hill, at a contest, over a question: whoever stands there breathes,
// blinks, walks or sleeps with the same poses as in a room (motion.js), but nothing it does has to be worked out first.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still, clamp } = parts.kipPixel;
  const { tiny, bytes, ink, SIZE, FOOT, REST, measure } = parts.kiplingBody;
  const { GAITS, BUSY, REACT, tidy, poseKey } = parts.kiplingMotion;
  const { showing } = parts.kiplingGenes;
  const { GAITS: PACES } = parts.kiplingWorld;

  const KEEP = 500;
  const seedOf = (id) => [...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 100;

  // Each mood changes a pose at rest. a: { u, side, ... } as the caller gives it. Gives back how high it is off the ground.
  const MOODS = {
    stand: () => 0,
    walk: (p, k, t, a) => GAITS[PACES[showing(k.genes).body].id](p, a.stride ?? t * 2.4, a.side || 1),
    run: (p, k, t, a) => { const s = (a.stride ?? t * 3.4) * Math.PI; const up = Math.abs(Math.sin(s)); p.squash = 0.86 + up * 0.26; p.lean = (a.side || 1) * 4; p.feet = [[Math.cos(s) * 5, -Math.max(0, Math.sin(s)) * 5], [-Math.cos(s) * 5, -Math.max(0, -Math.sin(s)) * 5]]; p.hands = [[-Math.cos(s) * 4, -2], [Math.cos(s) * 4, -2]]; p.ears = [-(a.side || 1) * 3, -(a.side || 1) * 3]; p.tail = -(a.side || 1) * 3; p.mouth = 'open'; return up * 5; },
    glad: (p, k, t) => { const hop = still() ? 0 : Math.abs(Math.sin(t * 6.5)); p.squash = 0.9 + hop * 0.16; p.eyes = 'glad'; p.mouth = 'open'; p.hands = [[-1, -7 * hop], [1, -7 * hop]]; return hop * 6; },
    proud: (p, k, t) => { p.eyes = 'glad'; p.squash = 1.04 + Math.sin(t * 3) * 0.02; p.hands = [[-2, -8], [2, -8]]; p.nod = -1; return 0; },
    shrug: (p, k, t) => { p.eyes = 'shut'; p.mouth = 'tiny'; p.hands = [[-3, -3], [3, -3]]; p.lean = Math.sin(t * 2) * 2; return 0; },
    sleep: (p, k, t) => { p.squash = 0.84 + Math.sin(t * 1.9) * 0.05; p.eyes = 'shut'; p.mouth = Math.sin(t * 1.9) > 0.5 ? 'oh' : 'tiny'; p.earLift = -1; p.feet = [[-1, 0], [1, 0]]; return 0; },
    jump: (p, k, t, a) => { p.squash = 1.16; p.eyes = 'glad'; p.mouth = 'open'; p.hands = [[-3, -8], [3, -8]]; p.feet = [[-2, 1], [2, 1]]; p.lean = (a.side || 1) * 3; return 0; },
    crouch: (p, k, t, a) => { p.squash = 0.74; p.lean = (a.side || 1) * 2; p.eyes = 'tight'; return 0; },
    pull: (p, k, t) => { const s = Math.sin(t * 5); p.lean = -6 - s * 3; p.squash = 0.9 + s * 0.05; p.hands = [[7, -1], [7, -2]]; p.feet = [[2, 0], [-2, 0]]; p.eyes = s > 0 ? 'tight' : 'own'; p.side = 1; p.face = 2; return 0; },
    dig: (p, k, t) => { const s = Math.sin(t * 17); p.lean = 5; p.nod = 2; p.squash = 0.84 + s * 0.06; p.hands = [[4, 2 + s * 4], [4, 2 - s * 4]]; p.side = 1; p.face = 2; return 0; },
    lift: (p, k, t) => { p.hands = [[2, -10], [-2, -10]]; p.squash = 1.05 + Math.sin(t * 4) * 0.02; p.nod = -1; return 0; },
    hold: (p, k, t, a) => { const up = MOODS.walk(p, k, t, a); p.hands = [[3, -6], [4, -6]]; return up * 0.5; },
    clap: (p, k, t) => { const s = Math.sin(t * 11); p.hands = [[4 + s * 2, -5], [-4 - s * 2, -5]]; p.eyes = 'glad'; p.squash = 1 + s * 0.02; return 0; },
    bow: (p, k, t, a) => { p.nod = 3; p.squash = 0.86; p.lean = (a.side || 1) * 5; p.hands = [[-3, -1], [3, -1]]; p.eyes = 'shut'; return 0; },
    fall: (p, k, t) => { p.eyes = 'dizzy'; p.mouth = 'oh'; p.squash = 0.78; p.hands = [[-4, 1], [4, 1]]; p.lean = Math.sin(t * 7) * 3; return 0; },
    float: (p, k, t) => { p.puff = 1.24; p.eyes = 'shock'; p.mouth = 'tiny'; p.hands = [[-4, -5], [4, -5]]; p.feet = [[-1, 1], [1, 1]]; p.lean = Math.sin(t * 2) * 3; return 0; },
    page: (p, k, t, a) => { const up = a.side ? MOODS.walk(p, k, t, a) : 0; p.hands = [[2, -8], [-2, -8]]; return up; },
    wave: (p, k, t) => { p.hands = [[0, 0], [3, -8 + Math.sin(t * 9) * 2]]; p.eyes = 'glad'; p.mouth = 'open'; return 0; },
  };
  // What a habit looks like while it does it, from the acts of a room: the act, the step it is at and what else it needs.
  const DOES = { digger: 'dig', glower: 'proud', hoarder: 'run', copycat: 'clap', sleepwalker: 'sleepwalk', floater: 'float', singer: 'sing', gardener: 'tend', cook: 'cook', stacker: 'lift', climber: 'clamber', shy: 'shiver' };

  function createFigures() {
    const kept = new Map();
    /**
     * How one of them stands at a moment. how: { mood, side, to: { x, y } from its eyes, glow, ... }. Also a habit's name as
     * mood: then it does what it does.
     */
    function pose(k, t0, how = {}) {
      const t = t0 + seedOf(k.id);
      const p = { ...REST, feet: [[0, 0], [0, 0]], hands: [[0, 0], [0, 0]], side: how.side || 1, face: 0 };
      const calm = still();
      p.squash = 1 + (calm ? 0 : Math.sin(t * 2.6) * 0.025);
      p.tail = calm ? 0 : Math.sin(t * 2.1);
      const mood = DOES[how.mood] || how.mood || 'stand';
      let lift = 0;
      if (MOODS[mood]) lift = MOODS[mood](p, k, t, how) || 0;
      else if (mood === 'shiver') { p.squash = 0.8; p.hands = [[3, -8], [-3, -8]]; p.lean = calm ? 0 : Math.sin(t * 30); p.eyes = 'shut'; } else if (mood === 'sleepwalk') { lift = MOODS.walk(p, k, t, { side: how.side, stride: how.stride ?? t * 1.4 }); p.eyes = 'shut'; p.hands = [[(how.side || 1) * 5, -6], [(how.side || 1) * 5, -6]]; } else if (BUSY[mood]) lift = BUSY[mood](p, { ...k, side: p.side, act: {}, temper: { toss: 0 }, z: 0, rolls: t * 6 }, { step: 2, t: (t % 2) + 0.2, beat: 0.5, high: false, kind: 0, ...how.act }, t, { beat: (t * 1.33) % 1 }) || 0;
      else if (REACT[mood]) lift = REACT[mood](p, k, clamp(how.u ?? (t % 1), 0, 1), t) || 0;
      if (how.to && !p.face) { p.face = clamp(how.to.x / 16, -3.4, 3.4); if (!p.nod) p.nod = clamp(how.to.y / 22, -2, 2); }
      if (how.side && !p.face) p.face = how.side * 2.4;
      if (p.eyes === 'own' && (t * 1.07) % 3.9 < 0.12) p.eyes = 'shut';
      p.t = t;
      return { pose: tidy(p), lift: Math.round(lift) };
    }
    function picture(k, p, { glow = 0, small = false } = {}) {
      const key = `${small ? 's' : 'l'}|${k.id}|${k.form ? `${k.form.age}${k.form.bulk}${k.form.shade}` : ''}|${k.wear?.head || ''}|${k.wear?.neck || ''}|${glow}|${poseKey(p)}`;
      let had = kept.get(key);
      if (had) { kept.delete(key); kept.set(key, had); return had; }
      const n = small ? SIZE / 2 : SIZE;
      had = canvas(n, n);
      const x = had.getContext('2d');
      const image = x.createImageData(n, n);
      const form = { ...k.form, wear: k.wear };
      if (small) { const s = showing(k.genes); bytes(tiny(k.genes, p, form), ink(s.colour, s.second, s.skin, form), image.data); } else parts.kiplingBody.pixels(k.genes, p, { glow, form, into: image.data });
      x.putImageData(image, 0, 0);
      kept.set(key, had);
      if (kept.size > KEEP) kept.delete(kept.keys().next().value);
      return had;
    }
    /** Draws one with its feet at x, y. Gives back where the top of its head is. how: as for pose, and small, shadow, flat. */
    function draw(g, k, x, y, t, how = {}) {
      const { pose: p, lift } = how.pose ? { pose: how.pose, lift: how.lift || 0 } : pose(k, t, how);
      const f = how.small ? 0.5 : 1;
      const up = Math.round((lift + (how.up || 0)) * f);
      const m = measure(k.genes, k.form);
      if (how.shadow !== false) { g.x.globalAlpha = 0.36 * clamp(1 - up / 70, 0.3, 1); g.ell(Math.round(x), Math.round(y), Math.max(3, Math.round(m.w * 0.42 * f)), how.small ? 0 : 1, '#120b12'); g.x.globalAlpha = 1; }
      if (how.small) g.img(picture(k, p, { small: true }), Math.round(x) - FOOT.x / 2, Math.round(y) - Math.round(FOOT.y / 2) - 1 - up);
      else g.img(picture(k, p, { glow: how.glow || 0 }), Math.round(x) - FOOT.x, Math.round(y) - FOOT.y - 1 - up);
      return { top: Math.round(y - up - m.h * f), w: m.w * f, h: m.h * f };
    }
    return { pose, draw, picture, forget: () => kept.clear() };
  }

  const api = { createFigures, MOODS, DOES };
  parts.kiplingFigures = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
