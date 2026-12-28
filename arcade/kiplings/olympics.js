// Kiplings: the Odd Olympics. Ten contests of half a minute that play themselves: every habit helps in some of them and gets
// in the way in others, at a moment nobody can foresee. The player may call a name once. Pure: contest.js shows it.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { habitsOf, showing } = parts.kiplingGenes;

  const LENGTH = 24; // seconds
  const GOAL = 12; // what has to be reached to end it early
  const START = 5; // what everybody makes of it without any luck
  const LUCK = 6.5;
  const NUDGE = 1; // calls in one contest

  // kind: how it is shown. lanes: they move along a track. spots: each has a place of its own, and something there grows.
  const EVENTS = {
    sprint: { name: 'Sprint', about: 'From one end of the meadow to the other.', kind: 'lanes' },
    jump: { name: 'Long jump', about: 'A run, a leap, and as far as it goes.', kind: 'lanes' },
    hide: { name: 'Hide and seek', about: 'Kip counts to ten. The last one found wins.', kind: 'spots' },
    tower: { name: 'Tower', about: 'The highest pile of blocks.', kind: 'spots' },
    talent: { name: 'Talent show', about: 'The meadow claps for whatever it likes.', kind: 'spots' },
    spoon: { name: 'Egg and spoon', about: 'Fast, but not faster than the egg.', kind: 'lanes' },
    nap: { name: 'Napping', about: 'Who sleeps deepest. No snoring rules.', kind: 'spots' },
    treasure: { name: 'Treasure hunt', about: 'Coins are buried here. Nobody remembers where.', kind: 'spots' },
    tug: { name: 'Turnip pull', about: 'Four turnips that would rather stay.', kind: 'spots' },
    lantern: { name: 'Lantern walk', about: 'Through the dark wood, with the light still on.', kind: 'lanes' },
  };
  const EVENT_IDS = Object.keys(EVENTS);

  // What a habit does in a contest: from -2 to 2. What is not here makes no difference.
  const TABLE = {
    digger: { sprint: -1, hide: 2, treasure: 2, tower: -2, nap: -1, tug: 1 },
    hoarder: { treasure: 2, spoon: -2, sprint: -1, tower: 1 },
    glower: { hide: -2, lantern: 2, talent: 1, nap: -1 },
    singer: { talent: 2, hide: -2, nap: -2, tug: 1, lantern: 1 },
    copycat: { talent: -1, sprint: 1, tug: 1, treasure: -1 },
    sleepwalker: { nap: 2, sprint: -2, lantern: -1, jump: 1, spoon: 1 },
    floater: { jump: 2, sprint: -2, tug: -2, tower: 1, spoon: 1 },
    gardener: { treasure: 1, sprint: -1, hide: 1, talent: -1, lantern: 1 },
    cook: { nap: 1, talent: 1, spoon: 1, sprint: -1, lantern: -1, jump: -1 },
    stacker: { tower: 2, sprint: -1, hide: -1, treasure: 1, jump: -1 },
    climber: { tower: 1, jump: 1, hide: 1, nap: -2, tug: -1 },
    shy: { hide: 2, talent: -2, lantern: -1, spoon: 1, nap: 1, tug: -1 },
  };
  // What is said when it happens. {n}: its name.
  const LINES = {
    digger: { sprint: '{n} takes the tunnel. The tunnel goes somewhere else.', hide: '{n} is not behind anything. {n} is under it.', treasure: '{n} does this for free every day.', tower: '{n} digs. The tower was standing there.', nap: '{n} digs in its sleep. The bed is lower now.', tug: '{n} digs its feet in, up to the knees.' },
    hoarder: { treasure: '{n} smells silver.', spoon: 'The spoon is shiny. {n} hides the spoon.', sprint: 'A coin on the track. {n} has all the time in the world.', tower: '{n} guards every single block.' },
    glower: { hide: 'The bush is glowing. It is {n}.', lantern: '{n} does not need the lantern.', talent: '{n} lights the whole stage. Ooooh.', nap: '{n} is so happy that nobody can sleep. {n} neither.' },
    singer: { talent: '{n} hits a note, and the note says thank you.', hide: 'Somebody in the barrel is singing.', nap: '{n} sings itself a lullaby. All nine verses.', tug: 'Heave, sings {n}. Ho, sing the turnips.', lantern: '{n} sings, and the dark steps aside.' },
    copycat: { talent: '{n} does exactly what the last one did. Awkward.', sprint: '{n} copies the one in front, only faster.', tug: '{n} pulls the way they pull. Now with more pull.', treasure: '{n} digs where the others have already dug.' },
    sleepwalker: { nap: '{n} trained for this for years.', sprint: '{n} is asleep, and going home.', lantern: '{n} blows out the light. Good night.', jump: '{n} dreams of flying, and jumps along.', spoon: '{n} walks as smooth as milk. Eyes shut.' },
    floater: { jump: '{n} jumps and forgets to come down.', sprint: 'A bang. {n} goes up instead of on.', tug: '{n} pulls, and lifts off.', tower: '{n} puts the top block on from above.', spoon: '{n} floats over every bump.' },
    gardener: { treasure: '{n} knows this earth personally.', sprint: 'Look, a daisy, says {n}.', hide: '{n} grows a hedge and stands in it.', talent: '{n} waters the stage. It takes a while.', lantern: '{n} knows the way by its mushrooms.' },
    cook: { nap: '{n} had soup. That settles it.', talent: '{n} throws a pancake. It comes back.', spoon: 'Finally, a spoon, says {n}.', sprint: '{n} stops to see what smells so good.', lantern: '{n} warms its lunch over the lantern.', jump: '{n} jumps with a full stomach.' },
    stacker: { tower: '{n} breathes in. This is the moment.', sprint: 'The hurdles would look better in one pile, says {n}.', hide: '{n} stacks the crates. It was behind them.', treasure: '{n} stacks the coins, so none gets lost.', jump: '{n} is still building a ramp.' },
    climber: { tower: '{n} stands on its own tower and builds on.', jump: '{n} climbs a tree first. That helps.', hide: 'Nobody ever looks up. {n} knows that.', nap: 'The bedpost can be climbed, says {n}.', tug: '{n} has climbed the turnip.' },
    shy: { hide: '{n} has waited its whole life for this.', talent: 'The curtain is {n} now.', lantern: '{n} hides from the shadow of the lantern.', spoon: '{n} is very, very careful.', nap: '{n} pulls the blanket up to its ears.', tug: 'Somebody is looking. {n} lets go.' },
  };
  // What is different today. mod: by habit; size: for small, middling and big ones.
  const TWISTS = {
    sprint: [{ id: 'wind', name: 'Tailwind', about: 'Whoever floats, flies.', mod: { floater: 3 } }, { id: 'mud', name: 'Mud', about: 'Big feet are better.', size: [-1, 0, 1.4] }, { id: 'hurdles', name: 'Hurdles', about: 'Good for climbers.', mod: { climber: 1.6 }, size: [-0.6, 0, 0.4] }],
    jump: [{ id: 'wind', name: 'Headwind', about: 'Light ones are blown back.', mod: { floater: -1.6 }, size: [-0.6, 0, 0.8] }, { id: 'trampoline', name: 'Trampoline', about: 'Heavy ones go further.', size: [-0.4, 0, 1.4] }],
    hide: [{ id: 'fog', name: 'Fog', about: 'Even a lamp is hard to see.', mod: { glower: 1.6 } }, { id: 'leaves', name: 'Dry leaves', about: 'Small ones rustle less.', size: [1.4, 0, -1] }],
    tower: [{ id: 'wind', name: 'Wind', about: 'It helps to be heavy.', mod: { floater: -1.6 }, size: [-0.6, 0, 1] }, { id: 'cushions', name: 'Cushions', about: 'They are blocks, says the jury.', mod: { shy: 1.2, sleepwalker: 1.2 } }],
    talent: [{ id: 'dark', name: 'Power cut', about: 'Bring your own light.', mod: { glower: 1.8, shy: 1.2 } }, { id: 'tiny', name: 'Tiny stage', about: 'Small ones have more room.', size: [1.4, 0, -0.8] }],
    spoon: [{ id: 'fog', name: 'Fog', about: 'Slow is fine today.', mod: { sleepwalker: 1.2, glower: 1 } }, { id: 'ducks', name: 'Ducks on the track', about: 'They like singing.', mod: { singer: 1.6 } }, { id: 'ice', name: 'Slippery floor', about: 'Low ones fall less.', size: [1, 0, -1] }],
    nap: [{ id: 'party', name: 'Party next door', about: 'Loud, but there is cake.', mod: { cook: 1, floater: -1.4 } }, { id: 'cold', name: 'Cold floor', about: 'Big ones keep warm.', size: [-0.8, 0, 1.2] }],
    treasure: [{ id: 'rain', name: 'Rain', about: 'Soft earth for everybody with green fingers.', mod: { gardener: 1.6 } }, { id: 'dark', name: 'After dark', about: 'It takes a light.', mod: { glower: 1.8 } }],
    tug: [{ id: 'mud', name: 'Mud', about: 'Small ones slide.', size: [-1, 0, 1] }, { id: 'song', name: 'The band plays', about: 'Everybody pulls on the beat.', mod: { singer: 1, copycat: 1 } }],
    lantern: [{ id: 'wind', name: 'Wind', about: 'Candles hate it. Glowers do not care.', mod: { glower: 1 }, size: [0.8, 0, -0.4] }, { id: 'owls', name: 'Owls', about: 'They stare. The shy feel seen.', mod: { shy: -1.4, sleepwalker: 1.6 } }],
  };
  const EGGING = { cheery: 0.8, sly: 0.3, feisty: 1, proper: -0.6, goofy: 0.7, cool: -0.4, gruff: 0.5, wise: -0.5 };

  /** What a pair of habits is worth in a contest, without luck. */
  const worth = (genes, ev, twist = null) => {
    let n = habitsOf(genes).reduce((sum, h) => sum + (TABLE[h][ev] || 0) + (twist?.mod?.[h] || 0), 0);
    if (twist?.size) n += twist.size[showing(genes).size];
    return n;
  };
  /** How good it is at something, for the notice board: -1, 0 or 1. */
  const suits = (genes, ev, twist = null) => { const v = worth(genes, ev, twist); return v >= 1.5 ? 1 : v <= -1.5 ? -1 : 0; };

  /**
   * One contest. four: [{ id, name, genes, temper }], the first one is the player's. r: random numbers. step(dt) moves it on
   * and news() says what happened: { who, line, good } and { who, found }.
   */
  function createContest({ ev, twist = null, four, r }) {
    const events = [];
    const all = four.map((k, i) => {
      const luck = LUCK * r();
      const parts4 = Array.from({ length: 5 }, () => 0.3 + r());
      const sum = parts4.reduce((a, b) => a + b, 0);
      // when its habits come in: each once, never two at a time
      const own = habitsOf(k.genes).filter((h) => TABLE[h][ev]);
      if (r() < 0.5) own.reverse();
      const turns = own.map((h, n) => ({ habit: h, by: TABLE[h][ev], at: LENGTH * (own.length > 1 ? 0.16 + n * 0.4 : 0.22 + r() * 0.35) + r() * LENGTH * 0.12, len: 3.4, done: 0 }));
      const steady = worth(k.genes, ev, twist) - own.reduce((n, h) => n + TABLE[h][ev], 0);
      return { i, ...k, p: 0, pace: parts4.map((v) => (v / sum) * luck), steady, turns, turn: null, called: 0, out: false, spurt: 0, seen: 0 };
    });
    const c = {
      ev, twist, t: 0, over: false, all, calls: NUDGE,
      /** Calls the name of the player's own. Gives back what came of it: 'saved', 'spoilt', 'spurred' or 'puzzled'. */
      call() {
        const k = all[0];
        if (!c.calls || c.over || k.out) return null;
        c.calls -= 1;
        k.called = 1.1;
        const turn = k.turn;
        let how;
        if (turn) {
          // it is torn out of whatever it was at: good for it when that was nonsense
          const left = turn.by * (1 - turn.done);
          k.turn = null;
          how = turn.by < 0 ? 'saved' : 'spoilt';
          k.spurt += turn.by < 0 ? 0.9 : -0.3;
          if (Math.abs(left) < 0.1) how = 'puzzled';
        } else { const by = EGGING[k.temper] ?? 0.3; k.spurt += by; how = by > 0 ? 'spurred' : 'puzzled'; }
        return how;
      },
      step(dt) {
        if (c.over) return;
        c.t += dt;
        for (const k of all) {
          if (k.out) continue;
          const seg = Math.min(4, Math.floor((c.t / LENGTH) * 5));
          const base = (START + k.steady) / LENGTH + (k.pace[seg] * 5) / LENGTH;
          const due = !k.turn && k.turns.find((o) => !o.used && c.t >= o.at);
          if (due) { due.used = true; k.turn = due; events.push({ who: k.i, habit: due.habit, good: due.by > 0, line: LINES[due.habit][ev].replace(/\{n\}/g, k.name) }); }
          let by = Math.max(0.04, base) * dt;
          if (k.turn) { const u = Math.min(1 - k.turn.done, dt / k.turn.len); k.turn.done += u; by += k.turn.by * u; if (k.turn.done >= 1 - 1e-9) k.turn = null; }
          if (k.spurt) { const u = Math.sign(k.spurt) * Math.min(Math.abs(k.spurt), dt * 1.1); k.spurt -= u; by += u; if (Math.abs(k.spurt) < 1e-6) k.spurt = 0; }
          k.called = Math.max(0, k.called - dt);
          k.p = Math.max(0, k.p + by);
        }
        if (ev === 'hide') { // the seeker finds whoever is hidden worst
          const n = [0.5, 0.7, 0.88].filter((v) => c.t >= LENGTH * v).length;
          while (all.filter((k) => k.out).length < n) { const k = all.filter((o) => !o.out).sort((a, b) => a.p - b.p)[0]; k.out = true; k.outAt = c.t; events.push({ who: k.i, found: true }); }
        }
        const top = Math.max(...all.map((k) => k.p));
        if (c.t >= LENGTH || (ev !== 'hide' && top >= GOAL)) { c.over = true; events.push({ over: true }); }
      },
      news() { return events.splice(0); },
      /** Who came where: numbers of the four, the winner first. */
      ranks() { return [...all].sort((a, b) => (a.out && b.out ? b.outAt - a.outAt : (a.out ? 1 : 0) - (b.out ? 1 : 0)) || b.p - a.p).map((k) => k.i); },
      place: (i = 0) => c.ranks().indexOf(i) + 1,
    };
    return c;
  }

  const api = { LENGTH, GOAL, EVENTS, EVENT_IDS, TABLE, LINES, TWISTS, worth, suits, createContest };
  parts.kiplingOlympics = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
