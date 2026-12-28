// Kiplings: what they want. A habit never knows about another habit: it looks for a tag, does something, and what it does
// leaves a tag behind. That is all that sets them off against each other. What the acts look like step by step is in acts.js,
// the room that hands out the tags in world.js. Pure: no screen, no sound, no clock of its own.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const TAGS = ['shiny', 'soft', 'warm', 'wet', 'light', 'dark', 'loud', 'food', 'high', 'hole', 'moving', 'asleep', 'scared'];

  /** What is close is wanted more. reach: how far away it still draws a little. */
  const near = (k, at, reach = 150) => 1 / (1 + (Math.hypot(at.x - k.x, (at.y - k.y) * 1.6) / reach) ** 1.5);
  /** The nearest few of a list of places, so nobody weighs up the whole room. */
  const closest = (k, list, n = 3) => list.map((at) => ({ at, d: Math.hypot(at.x - k.x, (at.y - k.y) * 1.6) })).sort((a, b) => a.d - b.d).slice(0, n).map((x) => x.at);

  /**
   * What everybody wants a little. want(k, w) gives what could be done now: [{ act, at, score }], `at` being a place that
   * carries the tag ({ x, y, thing or kip }). A score of 1 is a strong wish. cool: seconds until the same act is as good as new.
   */
  const EVERYONE = {
    idle: { cool: 2, want: (k, w) => [{ act: 'idle', score: k.busied ? 1.2 - w.stir * 0.8 : 0.5 }] },
    stroll: { cool: 18, want: (k, w) => [{ act: 'stroll', at: w.somewhere(k), score: 0.42 + k.energy * 0.14 }] },
    company: { cool: 28, want: (k, w) => closest(k, w.company(k).filter((o) => !o.kip.asleep)).map((at) => ({ act: 'greet', at, score: 0.75 * near(k, at) })) },
    snack: { cool: 40, seeks: ['food'], want: (k, w) => closest(k, w.tagged('food', k)).map((at) => ({ act: 'snack', at, score: (at.thing.bites ? 0.95 : 0.35) * near(k, at, 260) })) },
    chase: { cool: 26, seeks: ['moving'], want: (k, w) => closest(k, w.toys(k)).map((at) => ({ act: 'kick', at, score: (at.moving ? 1.2 : 0.8) * near(k, at) * (0.6 + k.energy * 0.6) })) },
    meddle: { cool: 80, want: (k, w) => closest(k, w.gadgets(k)).map((at) => ({ act: 'meddle', at, score: 0.45 * near(k, at) })) },
    rest: { cool: 25, seeks: ['soft', 'warm'], want: (k, w) => {
      const tired = (1 - k.energy) * 1.1 + (w.dark(k.x, k.y) ? 0.35 : 0);
      const beds = closest(k, [...w.tagged('soft', k).filter((at) => at.thing), ...w.tagged('warm', k)], 2).map((at) => ({ act: 'nap', at, score: tired * 1.15 * near(k, at, 220) }));
      return [...beds, { act: 'nap', at: { x: k.x, y: k.y }, score: tired * 0.75 }];
    } },
    dance: { cool: 24, seeks: ['loud'], want: (k, w) => w.tagged('loud', k).filter((at) => at.steady).map((at) => ({ act: 'dance', at, score: 0.95 * near(k, at, 260) })) },
    peep: { cool: 45, seeks: ['hole'], want: (k, w) => closest(k, w.tagged('hole', k), 2).map((at) => ({ act: 'peep', at, score: 0.6 * near(k, at) })) },
    perch: { cool: 70, seeks: ['high'], want: (k, w) => closest(k, w.company(k).filter((o) => w.canStandOn(k, o.kip)), 1).map((at) => ({ act: 'perch', at, score: 0.7 * near(k, at, 110) })) },
    // a hat on another head is a better hat
    swipe: { cool: 200, want: (k, w) => (k.wear.head || k.age === 'baby' ? [] : closest(k, w.company(k).filter((o) => o.kip.wear.head && !o.kip.air), 1).map((at) => ({ act: 'swipe', at, score: 0.5 * near(k, at, 90) }))) },
    // the very small ones run after whoever is next, and roll about
    toddle: { cool: 9, want: (k, w) => (k.age !== 'baby' ? [] : [{ act: 'roll', at: w.somewhere(k), score: 0.75 }, ...closest(k, w.company(k).filter((o) => o.kip.age !== 'baby'), 1).map((at) => ({ act: 'follow', at, score: 0.95 }))]) },
    hand: { cool: 14, want: (k, w) => (w.hand.here && !w.hand.holds && w.hand.still > 1.2 && k.fond > 0.3 ? [{ act: 'come', at: { x: w.hand.x, y: w.hand.y }, score: 0.3 + k.fond * 0.7 }] : []) },
  };

  /**
   * The habits. seeks and leaves are its tags; want is as above; feels(k, w, sign) answers at once to something that happens
   * near by ({ tag, x, y, power, steady }) with the act it sets off, or nothing; always runs as long as its owner is in the room.
   */
  const HABITS = {
    digger: {
      name: 'Digger', cool: 24, seeks: ['soft'], leaves: ['hole', 'dark'],
      want: (k, w) => closest(k, w.tagged('soft', k).filter((at) => !at.thing?.fixed), 6).map((at) => ({ act: 'dig', at, score: (at.thing ? 0.8 : 1.35 - w.dugShare() * 1.7) * near(k, at, 200) })),
    },
    glower: {
      name: 'Glower', cool: 20, seeks: ['moving', 'dark'], leaves: ['light'],
      want: (k, w) => closest(k, w.company(k)).map((at) => ({ act: 'follow', at, score: (0.72 + (at.moving ? 0.25 : 0) + (w.dark(at.x, at.y) ? 0.45 : 0)) * near(k, at, 260) })),
      always: (k, w, dt) => {
        const friends = w.company(k).filter((o) => Math.hypot(o.x - k.x, o.y - k.y) < 70).length;
        const to = k.asleep ? 0.12 : Math.min(1, k.joy * (friends ? 0.75 + friends * 0.15 : 0.12) + (k.re?.name === 'pet' ? 0.6 : 0));
        k.glow += (to - k.glow) * Math.min(1, dt * 1.6);
      },
    },
    hoarder: {
      name: 'Hoarder', cool: 28, nook: true, seeks: ['shiny'], leaves: ['shiny', 'high'],
      want: (k, w) => {
        const all = w.tagged('shiny', k).filter((at) => at.thing.pile !== k.id);
        const lost = all.filter((at) => k.hoard.has(at.thing.id)).map((at) => ({ act: 'collect', at, score: 1.3 * near(k, at, 320) }));
        const found = closest(k, all.filter((at) => !k.hoard.has(at.thing.id))).map((at) => ({ act: 'collect', at, score: 0.95 * near(k, at, 300) }));
        const pile = w.pileOf(k);
        return [...lost, ...found, ...(pile.length ? [{ act: 'guard', at: k.nook, score: 0.3 + Math.min(4, pile.length) * 0.09 }] : [])];
      },
    },
    copycat: {
      name: 'Copycat', cool: 16, seeks: ['moving', 'asleep'], leaves: [],
      want: (k, w) => closest(k, w.company(k).filter((o) => o.kip.act && w.acts[o.kip.act.name].copy && o.kip.act.like !== k.id), 2).map((at) => ({ act: 'copy', at, score: 1.05 * near(k, at, 260) })),
    },
    sleepwalker: {
      name: 'Sleepwalker', cool: 14, seeks: ['dark'], leaves: ['moving', 'asleep'],
      want: (k, w) => (w.dark(k.x, k.y) ? [{ act: 'sleepwalk', at: { x: k.x, y: k.y }, score: 1.3 }]
        : closest(k, w.tagged('dark', k), 2).map((at) => ({ act: 'peep', at, score: 0.45 * near(k, at) }))),
    },
    floater: {
      name: 'Floater', cool: 16, seeks: ['loud', 'scared'], leaves: ['high', 'moving'],
      want: (k, w) => closest(k, [...w.tagged('loud', k), ...w.gadgets(k).filter((at) => at.sounds)], 2).map((at) => ({ act: at.steady ? 'swell' : 'meddle', at, score: (at.steady ? 1.1 : 0.7) * near(k, at, 260) })),
      feels: (k, w, sign) => ((sign.tag === 'loud' && sign.power > 0.3 && !sign.steady) || (sign.tag === 'scared' && sign.power > 0.45) ? { act: 'swell', at: sign } : null),
    },
    singer: {
      name: 'Singer', cool: 26, seeks: ['high'], leaves: ['loud'],
      want: (k, w) => {
        const crowd = Math.min(4, w.company(k).length);
        return closest(k, w.tagged('high', k).filter((at) => !at.kip), 2).map((at) => ({ act: 'sing', at, score: (0.62 + crowd * 0.12) * near(k, at, 320) })).concat({ act: 'sing', at: { x: k.x, y: k.y }, score: 0.4 + crowd * 0.06 });
      },
    },
    gardener: {
      name: 'Gardener', cool: 22, seeks: ['hole', 'wet', 'soft'], leaves: ['soft', 'food'],
      want: (k, w) => {
        const beds = w.canPlant() ? [...closest(k, w.tagged('hole', k).filter((at) => at.hole), 2).map((at) => ({ act: 'plant', at, score: 1.25 * near(k, at, 300) })), ...closest(k, w.tagged('soft', k).filter((at) => !at.thing), 2).map((at) => ({ act: 'plant', at, score: 0.62 * near(k, at, 220) }))] : [];
        return [...beds, ...closest(k, w.plants(k).filter((at) => !at.ripe), 3).map((at) => ({ act: 'tend', at, score: 0.95 * near(k, at, 260) }))];
      },
    },
    cook: {
      name: 'Cook', cool: 30, seeks: ['food', 'warm'], leaves: ['food', 'warm'],
      want: (k, w) => closest(k, w.tagged('food', k).filter((at) => at.thing.carry && at.thing.kind !== 'soup' && at.thing.bites)).map((at) => ({ act: 'cook', at, score: 1.15 * near(k, at, 300) }))
        .concat(closest(k, w.tagged('food', k).filter((at) => !at.thing.bites), 1).map((at) => ({ act: 'meddle', at, score: 0.7 * near(k, at, 260) }))),
    },
    stacker: {
      name: 'Stacker', cool: 12, nook: true, seeks: ['high'], leaves: ['high', 'moving'],
      want: (k, w) => { const n = w.pileOf(k).length; return n > 6 || !k.nook ? [] : closest(k, w.pieces(k)).map((at) => ({ act: 'stack', at, score: (0.85 + Math.min(4, n) * 0.08) * near(k, at, 300) })); },
    },
    climber: {
      name: 'Climber', cool: 24, seeks: ['high'], leaves: ['high', 'moving'],
      want: (k, w) => {
        const all = w.tagged('high', k);
        return [...all.filter((at) => at.shelf && at.shelf.id !== w.levelOf(k)).map((at) => ({ act: 'clamber', at, score: (at.shelf.by ? 0.6 : 0.95) * near(k, at, 340) })), ...closest(k, all.filter((at) => at.thing), 1).map((at) => ({ act: 'clamber', at, score: 0.8 * near(k, at, 220) }))];
      },
    },
    shy: {
      name: 'Shy one', cool: 20, seeks: ['dark', 'hole'], leaves: ['moving'],
      want: (k, w) => {
        const close = w.company(k).filter((o) => Math.hypot(o.x - k.x, o.y - k.y) < 105).length;
        const watched = w.hand.here && Math.hypot(w.hand.x - k.x, w.hand.y - k.y) < 90;
        const places = closest(k, [...w.tagged('dark', k), ...w.tagged('hole', k)], 2).map((at) => ({ act: 'peep', at, score: (0.5 + close * 0.22) * near(k, at, 260) }));
        return close || watched ? places : [...places, { act: 'secret', at: { x: k.x, y: k.y }, score: 1.15 }];
      },
      feels: (k, w, sign) => (((sign.tag === 'loud' && !sign.steady && sign.power > 0.34) || (sign.tag === 'scared' && sign.power > 0.4)) && !k.inside && !k.air ? { act: 'hide', at: null } : null),
    },
  };

  /** Everything a Kipling could do now, best first. */
  function wishes(k, w) {
    const out = [];
    // One or two are up to something and the rest look on: what happens can be seen, and what it sets off too.
    const crowd = Math.max(0, w.bustle(k) - w.stir * 3);
    const rows = [...Object.entries(EVERYONE), ...k.habits.map((id) => [id, HABITS[id]])];
    for (const [id, row] of rows) {
      const habit = HABITS[id] ? id : null;
      for (const o of row.want(k, w)) {
        const since = w.t - (k.did[`${id}:${o.act}`] ?? -999);
        const fresh = Math.min(1, 0.15 + (since / row.cool) * 0.85);
        const turn = w.acts[o.act].quiet || o.act === 'come' ? 1 : 1 / (1 + crowd * (habit ? 0.8 : 1.3));
        out.push({ ...o, row: id, habit, score: o.score * fresh * turn * (0.72 + w.r() * 0.56) });
      }
    }
    return out.filter((o) => o.score > 0.05).sort((a, b) => b.score - a.score);
  }

  /** One of the best few, the better ones more often: so it is never a clockwork. */
  function choose(k, w) {
    const top = wishes(k, w).slice(0, 3);
    let left = w.r() * top.reduce((n, o) => n + o.score ** 2, 0);
    for (const o of top) { left -= o.score ** 2; if (left <= 0) return o; }
    return top[0] || { act: 'idle', row: 'idle', habit: null, score: 0 };
  }

  const api = { TAGS, EVERYONE, HABITS, wishes, choose, near };
  parts.kiplingHabits = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
