// Bounce Back: the rules. The board, how a spark flies, what each thing does when it is touched, and what an answer
// does to a run. Nothing here draws or makes a sound, so the same code runs in the game and in the checks (test/).
// A card reaches this file as three facts and a result: is it heavy, is it marked by the player, is it new; and
// right, partly or missed with a share from 0 to 1. What kind of question it was is never asked.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  // ---------------------------------------------------------------- the board, in pixels and seconds
  const BOARD = { w: 300, h: 240, floor: 250, rows: 7, top: 52, rowGap: 26 };
  const SPARK = { r: 5, gravity: 420, launch: 190, from: { x: 150, y: 14 }, maxAim: 1.2, fan: 0.12, atMost: 8, life: 12, step: 1 / 120 };
  const PEG_R = 7;
  const BOUNCE = { plain: 0.62, card: 0.8, gold: 0.8, dead: 0.15, wall: 0.85 };
  const POINTS = { plain: 1, card: 10, gold: 30, boss: 15 };
  const WIND = 70; // sideways push of a windy night
  const DEAD_ROW = 3; // the fourth row
  const RETOUCH = 0.12; // seconds before the same peg counts again for the same spark

  const SPOTS = [];
  for (let row = 0; row < BOARD.rows; row += 1) {
    const odd = row % 2;
    for (let c = 0; c < (odd ? 7 : 8); c += 1) SPOTS.push({ x: (odd ? 37 : 18) + c * 37.7, y: BOARD.top + row * BOARD.rowGap, row });
  }
  const near = (reach) => SPOTS.map((a, i) => SPOTS.map((b, j) => j).filter((j) => j !== i && Math.hypot(a.x - SPOTS[j].x, a.y - SPOTS[j].y) < reach));
  const BESIDE = near(48);
  const AROUND = near(78); // as far as a better cord reaches

  /**
   * The appliances. The first touch in a shot raises the combo by one, as a bulb does, and sets them off; the speaker, the
   * fan, the night light and the surge protector work all the time, touched or not. `plus` is what a better one does: one that is on the wall already can be found again, and gets a star.
   */
  const GADGETS = {
    toaster: { name: 'Toaster', about: 'Kicks a spark back up', plus: 'Kicks twice in a shot' },
    lava: { name: 'Lava Lamp', about: 'Splits a spark in two', plus: 'Splits a spark in three' },
    kettle: { name: 'Kettle', about: 'Combo +3', plus: 'Combo +6' },
    cord: { name: 'Extension Cord', about: 'Sets off the bulbs beside it', plus: 'Reaches bulbs farther away' },
    speaker: { name: 'Speaker', about: 'Pulls sparks towards it', plus: 'Pulls harder, from farther away' },
    mattress: { name: 'Mattress', about: 'Saves one spark from the bottom', plus: 'Saves two sparks from the bottom' },
    record: { name: 'Record Player', about: 'Plays the last five bulbs again', plus: 'Plays every bulb of the shot again' },
    surge: { name: 'Surge Protector', about: 'Broken bulbs raise the combo instead of cutting it', plus: 'Broken bulbs raise the combo by 3' },
    fan: { name: 'Fan', about: 'Blows sparks back up. Combo +2 each time', plus: 'Blows harder. Combo +4 each time' },
    night: { name: 'Night Light', about: 'Bulbs beside it give 10 more', plus: 'Bulbs beside it give 20 more' },
    battery: { name: 'Battery', about: 'Stores a tenth of every shot. Hit it to get it all', plus: 'Stores a fifth of every shot' },
    bell: { name: 'Doorbell', about: 'Sets off one bulb in every row', plus: 'Sets off two bulbs in every row' },
    washer: { name: 'Washing Machine', about: 'Back up to the top, and every bulb is like new', plus: 'Does it twice in a shot' },
    coffee: { name: 'Coffee Maker', about: 'The next four bulbs give double', plus: 'The next eight bulbs give double' },
    string: { name: 'Fairy Lights', about: 'Bolts beside them count as bulbs', plus: 'Those bolts give 20 instead of 10' },
    pig: { name: 'Piggy Bank', about: 'Pays 8 for every bulb the shot has hit', plus: 'Pays 16 for every bulb the shot has hit' },
  };
  const GADGET_IDS = Object.keys(GADGETS);
  /** The tools. They do not hang on the wall: whoever has one has it for the rest of the night. */
  const TOOLS = {
    filament: { name: 'Strong Filament', about: 'Bulbs give 4 more' },
    polish: { name: 'Metal Polish', about: 'Bolts give 3 instead of 1' },
    leaf: { name: 'Gold Leaf', about: 'Gold bulbs give 30 more' },
    button: { name: 'Big Button', about: 'Shots start at combo x3' },
    streak: { name: 'Hot Streak', about: 'Cards known in a row start the combo higher' },
    pair: { name: 'Double Plug', about: 'The first shot of a block has one more spark' },
    cable: { name: 'Long Cable', about: 'Half of the spare power goes to the next block' },
    level: { name: 'Spirit Level', about: 'Shows more of the way a spark will go' },
    hammer: { name: 'Hammer', about: 'Hits on a boss count five times' },
    fuse: { name: 'Spare Fuse', about: 'One more fuse' },
  };
  const TOOL_IDS = Object.keys(TOOLS);
  const TWICE = ['toaster', 'washer']; // a better one does its thing two times in a shot
  const WASHED = { y: 30, vy: 60 }; // where a washing machine puts a spark, and how fast it falls from there
  const STREAK_MOST = 5;
  const CARRY_MOST = 0.4; // of what the next block needs
  const TOAST_KICK = 370;
  const MATTRESS_KICK = 380;
  const SPEAKER = { reach: 80, pull: 260 };
  const SPEAKER_PLUS = { reach: 108, pull: 330 };
  const FAN = { wide: 24, high: 74, push: 820, breath: 0.6, combo: 2 };
  const FAN_PLUS = { wide: 30, high: 104, push: 900, breath: 0.9, combo: 4 }; // breath: for how long it can hold one spark, in seconds

  /**
   * The bosses. All of them keep the same rule: hitting one hurts it, stops what it was about to do and undoes what it
   * has done. They differ in what they do at the end of a turn in which nothing hit them. A boss covers one spot of the
   * wall and goes to another after every turn, so it is something to aim at. rows: where it hangs; the moth sits on bulbs.
   */
  const BOSSES = {
    raccoon: { name: 'The Raccoon', trick: 'Steals the marked bulb', hit: 'Hit him and he drops everything', r: 19, rows: [1, 4] },
    fridge: { name: 'The Old Fridge', trick: 'Freezes the marked bulbs', hit: 'Hit it and the ice falls off', r: 22, rows: [2, 4] },
    moth: { name: 'The Great Moth', trick: 'Eats the light she sits on', hit: 'Hit her and the lights come back', r: 16, rows: null },
  };
  const BOSS_KICK = 300; // a spark that lands on one flies up again

  const isCard = (kind) => kind === 'card' || kind === 'gold';
  const isGadget = (kind) => Object.hasOwn(GADGETS, kind);
  const isTool = (id) => Object.hasOwn(TOOLS, id);

  /** A bolt that fairy lights hang on. */
  const isFairy = (board, spot) => board[spot] === 'plain' && BESIDE[spot].some((i) => board[i] === 'string');
  /** What a bulb, or a bolt with fairy lights on it, gives before the combo. */
  function worthOf({ board, plus, tools, twist }, spot) {
    if (twist === 'row' && SPOTS[spot].row === DEAD_ROW) return 0;
    const beside = BESIDE[spot].some((i) => board[i] === 'night') ? (plus.has('night') ? 20 : 10) : 0;
    if (board[spot] === 'plain') return (plus.has('string') ? 20 : POINTS.card) + beside;
    return POINTS[board[spot]] + (tools.has('filament') ? 4 : 0) + (board[spot] === 'gold' && tools.has('leaf') ? 30 : 0) + beside;
  }
  /** What the player reads about an appliance or a tool: { name, about }. */
  const told = (id, plus = false) => { const it = GADGETS[id] || TOOLS[id]; return { name: it.name, about: plus ? it.plus : it.about }; };

  // ---------------------------------------------------------------- a shot
  /**
   * One shot at a wall: { board, out, plus, tools, boss, stored, twist, left, combo }. board: what stands on each spot. out: the spots
   * whose bulb is frozen or eaten; the first touch only wakes it up. plus: the appliances that are better ones. boss:
   * { x, y, r, spot, loot } or null. stored: what is in the battery. left: what the boss can still take, or null. combo:
   * what the shot starts with.
   * The wall itself is not changed; what the shot did to it is in shot.board and shot.out (run.bank takes it over).
   *
   * step() moves everything by 1/120 second and returns what happened: { type: 'touch' | 'boss' | 'beaten' | 'wall' |
   * 'split' | 'blown' | 'washed' | 'mattress' | 'out', x, y, ... }. A touch also has { spot, kind, points, base, combo (what the
   * points were multiplied by), comboNow, first, by, woke, doubled, fairy }: `by` is the appliance that set it off, `woke` that it only
   * got its light back, `doubled` that a coffee maker paid for it twice, `fairy` that it is a bolt with fairy lights on it.
   */
  function createShot(wall, angle, { sparks = 1, share = 1, life = SPARK.life } = {}) {
    const { twist = null, plus = new Set(), tools = new Set(), stored = 0, left = null, combo: start = 1 } = wall;
    const board = [...(wall.board || wall)];
    const out = new Set(wall.out || []);
    const flying = [];
    for (let i = 0; i < sparks; i += 1) {
      const a = angle + (i - (sparks - 1) / 2) * SPARK.fan;
      flying.push({ x: SPARK.from.x, y: SPARK.from.y, vx: Math.sin(a) * SPARK.launch, vy: Math.cos(a) * SPARK.launch, age: 0, last: -1, lastAt: -1, blown: 0 });
    }
    const spotsOf = (id) => SPOTS.map((_, i) => i).filter((i) => board[i] === id);
    const pull = plus.has('speaker') ? SPEAKER_PLUS : SPEAKER;
    const wind = plus.has('fan') ? FAN_PLUS : FAN;
    const [speakers, fans] = [spotsOf('speaker'), spotsOf('fan')];
    const strung = new Set(SPOTS.map((_, i) => i).filter((i) => isFairy(board, i)));
    const guarded = board.includes('surge');
    const used = new Map(); // spot -> how often it has done its once-in-a-shot thing
    const did = (spot) => used.get(spot) || 0;
    const recent = []; // what the last card touches were worth
    const shot = {
      sparks: flying, used, board, out, boss: wall.boss || null, share, bossHits: 0, beaten: false, paid: false,
      score: 0, combo: start, bestCombo: start, cards: 0, coffee: 0, touches: 0, time: 0, made: sparks, saves: spotsOf('mattress').length * (plus.has('mattress') ? 2 : 1), get done() { return !flying.length; },
    };
    let events = [];

    const raise = (by) => { shot.combo += by; shot.bestCombo = Math.max(shot.bestCombo, shot.combo); };
    const add = (points) => { shot.score += points; };
    const worth = (spot) => worthOf({ board, plus, tools, twist }, spot);
    /** A bulb gives its points, and the first time in a shot it raises the combo. */
    function touchCard(spot, spark, by = null) {
      const kind = board[spot];
      if (out.has(spot)) { out.delete(spot); events.push({ type: 'touch', spot, kind, x: spark.x, y: spark.y, base: 0, combo: shot.combo, points: 0, comboNow: shot.combo, first: false, by, woke: true }); return; }
      const doubled = shot.coffee > 0;
      if (doubled) shot.coffee -= 1;
      const base = worth(spot) * (doubled ? 2 : 1);
      const { combo } = shot;
      const first = !did(spot);
      add(base * combo);
      if (!by) { recent.push(base); if (recent.length > 5 && !plus.has('record')) recent.shift(); }
      if (first) { used.set(spot, 1); shot.cards += 1; raise(1); }
      events.push({ type: 'touch', spot, kind, x: spark.x, y: spark.y, base, combo, points: base * combo, comboNow: shot.combo, first, by, doubled, fairy: kind === 'plain' });
    }
    /** The bulbs that a doorbell sets off: in every row the one nearest to it that has not been touched yet. */
    const rung = (spot) => Array.from({ length: BOARD.rows }, (_, row) => SPOTS.map((_s, i) => i)
      .filter((i) => SPOTS[i].row === row && isCard(board[i]) && !did(i) && !out.has(i) && shot.boss?.spot !== i)
      .sort((a, b) => Math.abs(SPOTS[a].x - SPOTS[spot].x) - Math.abs(SPOTS[b].x - SPOTS[spot].x) || a - b).slice(0, plus.has('bell') ? 2 : 1)).flat();

    function touch(spot, spark) {
      const kind = board[spot];
      shot.touches += 1;
      if (isCard(kind) || (kind === 'plain' && strung.has(spot))) { touchCard(spot, spark); return; }
      const e = { type: 'touch', spot, kind, x: spark.x, y: spark.y, base: 0, combo: shot.combo, points: 0, comboNow: shot.combo, first: !did(spot), by: null, plus: plus.has(kind) };
      if (kind === 'plain') { e.base = tools.has('polish') ? 3 : POINTS.plain; e.points = e.base * shot.combo; }
      if (kind === 'dead') {
        e.guarded = guarded;
        if (!guarded) { shot.combo = Math.max(1, Math.ceil(shot.combo / 2)); e.lost = e.combo - shot.combo; } else if (e.first) { used.set(spot, 1); raise(plus.has('surge') ? 3 : 1); e.raised = true; }
      }
      if (TWICE.includes(kind) && did(spot) === 1 && plus.has(kind)) { e.first = true; used.set(spot, 2); raise(1); } else if (isGadget(kind) && e.first) {
        used.set(spot, 1);
        raise(1);
        if (kind === 'kettle') raise(plus.has('kettle') ? 6 : 3);
        if (kind === 'record') { e.base = recent.reduce((a, b) => a + b, 0); e.points = e.base * shot.combo; e.replayed = recent.length; }
        if (kind === 'coffee') shot.coffee += plus.has('coffee') ? 8 : 4;
        if (kind === 'pig') { e.base = shot.cards * (plus.has('pig') ? 16 : 8); e.points = e.base * shot.combo; e.paid = shot.cards; }
        if (kind === 'battery') { e.base = stored; e.points = stored * shot.combo; shot.paid = stored > 0; }
      }
      add(e.points);
      e.comboNow = shot.combo;
      events.push(e);
      if (!e.first) return;
      if (kind === 'cord') { for (const j of (plus.has('cord') ? AROUND : BESIDE)[spot]) if (isCard(board[j]) && !did(j) && !out.has(j) && shot.boss?.spot !== j) touchCard(j, spark, 'cord'); }
      if (kind === 'bell') for (const j of rung(spot)) touchCard(j, spark, 'bell');
    }

    /** What the boss has done is undone: bulbs come back to their places and the lights with them. */
    function undo() { for (const { spot, kind } of shot.boss?.loot || []) if (board[spot] === 'plain') board[spot] = kind; out.clear(); }
    function hitBoss(spark) {
      const { boss, combo } = shot;
      const [dx, dy] = [spark.x - boss.x, spark.y - boss.y];
      const d = Math.hypot(dx, dy);
      const reach = SPARK.r + boss.r;
      if (d >= reach) return;
      const [nx, ny] = [dx / (d || 1), dy / (d || 1)];
      spark.x = boss.x + nx * (reach + 0.01);
      spark.y = boss.y + ny * (reach + 0.01);
      const into = spark.vx * nx + spark.vy * ny;
      if (into >= 0) return;
      spark.vx -= 1.7 * into * nx;
      spark.vy -= 1.7 * into * ny;
      if (ny < 0.2) spark.vy = Math.min(spark.vy, -BOSS_KICK);
      if (spark.last === 'boss' && spark.age - spark.lastAt < RETOUCH) return;
      spark.last = 'boss';
      spark.lastAt = spark.age;
      const first = !shot.bossHits;
      shot.bossHits += 1;
      shot.touches += 1;
      const base = POINTS.boss * (tools.has('hammer') ? 5 : 1);
      add(base * combo);
      if (first) { undo(); raise(1); }
      events.push({ type: 'boss', x: spark.x, y: spark.y, base, combo, points: base * combo, comboNow: shot.combo, first });
    }

    /** Pushes a spark out of a peg and turns it round. */
    function bounce(spark, spot) {
      const peg = SPOTS[spot];
      const [dx, dy] = [spark.x - peg.x, spark.y - peg.y];
      const d = Math.hypot(dx, dy);
      const reach = SPARK.r + PEG_R;
      if (d >= reach || shot.boss?.spot === spot) return;
      const [nx, ny] = [dx / (d || 1), dy / (d || 1)];
      spark.x = peg.x + nx * (reach + 0.01);
      spark.y = peg.y + ny * (reach + 0.01);
      const into = spark.vx * nx + spark.vy * ny;
      if (into >= 0) return;
      const kind = board[spot];
      const back = 1 + (BOUNCE[kind] ?? BOUNCE.plain);
      spark.vx -= back * into * nx;
      spark.vy -= back * into * ny;
      const fresh = !did(spot);
      const again = fresh || (did(spot) === 1 && plus.has(kind));
      if (kind === 'toaster' && again) { spark.vy = -TOAST_KICK; spark.vx -= (spark.x - BOARD.w / 2) * 0.4; }
      if (kind === 'lava' && fresh) {
        for (const way of plus.has('lava') ? [40, -90] : [40]) {
          if (shot.made >= SPARK.atMost) break;
          shot.made += 1;
          flying.push({ ...spark, vx: -spark.vx + way, vy: spark.vy - 60, last: spot, lastAt: spark.age });
          events.push({ type: 'split', spot, x: spark.x, y: spark.y });
        }
      }
      if (spot !== spark.last || spark.age - spark.lastAt > RETOUCH) { touch(spot, spark); spark.last = spot; spark.lastAt = spark.age; }
      if (kind === 'washer' && again) {
        const [x, y] = [spark.x, spark.y];
        Object.assign(spark, { y: WASHED.y, vx: spark.vx * 0.5, vy: WASHED.vy, blown: 0 });
        SPOTS.forEach((_, i) => { if (isCard(board[i]) || strung.has(i)) used.delete(i); }); // clean bulbs raise the combo again
        events.push({ type: 'washed', spot, x, y, to: [spark.x, spark.y] });
      }
    }

    function move(spark) {
      const dt = SPARK.step;
      spark.vy += SPARK.gravity * dt;
      if (twist === 'wind') spark.vx += WIND * dt;
      for (const m of speakers) {
        const [dx, dy] = [SPOTS[m].x - spark.x, SPOTS[m].y - spark.y];
        const d = Math.hypot(dx, dy);
        if (d < pull.reach && d > 14) { spark.vx += (dx / d) * pull.pull * dt; spark.vy += (dy / d) * pull.pull * dt; }
      }
      for (const m of fans) {
        const over = SPOTS[m].y - spark.y;
        if (over > 0 && over < wind.high && Math.abs(spark.x - SPOTS[m].x) < wind.wide && spark.blown < wind.breath) {
          if (!spark.blown) { raise(wind.combo); events.push({ type: 'blown', spot: m, x: spark.x, y: spark.y, combo: wind.combo, comboNow: shot.combo }); }
          spark.vy -= wind.push * dt;
          spark.blown += dt;
        }
      }
      if (shot.saves && spark.y > BOARD.h - 4 && spark.vy > 0) { shot.saves -= 1; spark.vy = -MATTRESS_KICK; spark.y = BOARD.h - 5; events.push({ type: 'mattress', x: spark.x, y: BOARD.h }); }
      spark.x += spark.vx * dt;
      spark.y += spark.vy * dt;
      spark.age += dt;
      if (spark.x < SPARK.r) { spark.x = SPARK.r; spark.vx = Math.abs(spark.vx) * BOUNCE.wall; events.push({ type: 'wall', x: 0, y: spark.y }); }
      if (spark.x > BOARD.w - SPARK.r) { spark.x = BOARD.w - SPARK.r; spark.vx = -Math.abs(spark.vx) * BOUNCE.wall; events.push({ type: 'wall', x: BOARD.w, y: spark.y }); }
      if (shot.boss) hitBoss(spark);
      const row = Math.round((spark.y - BOARD.top) / BOARD.rowGap);
      if (row < 0 || row >= BOARD.rows) return;
      for (let i = 0; i < SPOTS.length; i += 1) if (Math.abs(SPOTS[i].row - row) <= 1) bounce(spark, i);
    }

    shot.step = () => {
      events = [];
      for (const spark of [...flying]) move(spark);
      shot.time += SPARK.step;
      for (let i = flying.length - 1; i >= 0; i -= 1) {
        const s = flying[i];
        if (s.y < BOARD.floor && s.age < life) continue;
        flying.splice(i, 1);
        events.push({ type: 'out', x: s.x, y: s.y, faded: s.y < BOARD.floor });
      }
      // The boss has had enough: it goes, and everything it did goes with it.
      if (shot.boss && left !== null && Math.round(shot.score * share) >= left) { undo(); events.push({ type: 'beaten', x: shot.boss.x, y: shot.boss.y }); shot.boss = null; shot.beaten = true; }
      return events;
    };
    /** Runs to the end at once, for the checks and to look ahead. */
    shot.finish = () => { while (!shot.done) shot.step(); return shot; };
    return shot;
  }

  /**
   * The spark's path from the launcher to the first thing it touches, for the aim line: points every few steps, and the
   * spot. hits: how many touches it is followed for; `spot` and `boss` are always of the first.
   */
  function aimPath(wall, angle, { every = 4, hits = 1 } = {}) {
    const shot = createShot(wall, angle);
    const points = [];
    let first = null;
    let count = 0;
    for (let i = 0; !shot.done; i += 1) {
      const [spark] = shot.sparks;
      if (i % every === 0) points.push([spark.x, spark.y]);
      const hit = shot.step().find((e) => ['touch', 'mattress', 'boss'].includes(e.type));
      if (!hit) continue;
      count += 1;
      first = first || { spot: hit.spot ?? null, boss: hit.type === 'boss', split: points.length + 1 };
      if (count >= hits) return { points, ...first, end: [hit.x, hit.y] };
    }
    return { points, spot: null, boss: false, split: points.length, ...first, end: null };
  }

  // ---------------------------------------------------------------- a run
  const PER_BLOCK = 5;
  const NEEDS = [130, 480, 1300, 1900, 4900];
  const FEWER = { 1: 1, 2: 1.6, 3: 1.9, 4: 1.5, 5: 1 }; // a short night has as many fuses as a long one, so its blocks need more
  const STRENGTHS = { calm: { name: 'Calm', by: 0.7 }, stormy: { name: 'Stormy', by: 1 }, wild: { name: 'Wild', by: 1.35 } };
  const LENGTHS = { full: { name: 'Full Night', blocks: 5 }, short: { name: 'Short Night', blocks: 3 } };
  const TWISTS = { wind: { name: 'Windy Night', about: 'The wind pushes sparks to the right' }, row: { name: 'Dead Row', about: 'Bulbs in the fourth row score nothing, but still raise the combo' } };
  const STARTERS = [18, 19, 26]; // three bulbs of Kip's own, close together under the launcher, so that the first shot rings
  const FUSES = 2;
  const BACK_AFTER = 5; // a missed card is asked again this many cards later
  const HEAVY_SPARKS = 3;
  const ANGRY_AT = 0.5; // a boss that has lost half its strength does more
  const SAVE_V = 1;

  /** Decks differ a lot, so the targets follow the cards of the run. Never shown to the player. */
  function deckFactor(cards) {
    const share = (key) => (cards.length ? cards.filter((c) => c[key]).length / cards.length : 0);
    const [self, fresh, heavy] = [share('selfMarked'), share('fresh'), share('heavy')];
    return (1 + 1.3 * self) * (1.25 - 0.75 * fresh * (1 - self)) * (0.9 + 1.1 * heavy + 0.5 * heavy * self);
  }

  /** What each block of a night brings: a boss at the very end and, on longer nights, one halfway; weather in between. */
  function planNight(n, rng) {
    const pick = (list) => list[Math.floor(rng() * list.length)];
    const plan = Array.from({ length: n }, () => ({ twist: null, boss: null }));
    if (n < 2) return plan;
    if (n >= 4) { plan[n - 1].boss = 'moth'; plan[n === 4 ? 1 : 2].boss = pick(['raccoon', 'fridge']); } else plan[n - 1].boss = pick(Object.keys(BOSSES));
    const order = rng() < 0.5 ? ['wind', 'row'] : ['row', 'wind'];
    plan.forEach((b, i) => { if (i && !b.boss) b.twist = order.shift() || null; });
    return plan;
  }

  /**
   * A run over a list of cards ({ id, heavy, selfMarked, fresh, ... }). It goes in turns:
   *   ask() -> the next card; rate(result) -> what the answer does; place(spot) when a peg is owed;
   *   fire(angle) -> a shot when a spark is owed; bank(shot) once it is over -> what the block has now;
   *   trick() -> what a boss does when nothing hit it this turn; endTurn() -> whether that was the block's last.
   * After a block's last turn endBlock() says how it went. offer() draws three appliances, take(id) then place(spot).
   * saved: what run.save() gave, to go on with a run where it was left.
   */
  function createRun(cards, { strength = 'stormy', length = 'full', rng = Math.random, plan = null, saved = null } = {}) {
    const board = SPOTS.map(() => 'plain');
    const whole = Math.min(LENGTHS[length].blocks, Math.floor(cards.length / PER_BLOCK));
    const factor = saved ? saved.factor : deckFactor(cards.slice(0, 25)) * STRENGTHS[strength].by;
    const night = plan || planNight(whole, rng);
    const block = (i, turns) => ({ need: Math.max(5, Math.round((NEEDS[i] * factor * (FEWER[whole] || 1) * turns) / PER_BLOCK)), turns, power: 0, lit: false, over: false, twist: night[i]?.twist || null, boss: night[i]?.boss || null });
    const blocks = whole ? Array.from({ length: whole }, (_, i) => block(i, PER_BLOCK)) : [block(0, Math.max(1, cards.length))];
    const fresh = [...cards];
    const returning = []; // { entry, at }
    const out = new Set(); // spots whose bulb is frozen or eaten
    const plus = new Set(); // appliances that are better ones
    const tools = new Set();
    const run = {
      board, blocks, out, plus, tools, strength, length, factor, fuses: FUSES, at: 0, turn: 0, asked: 0, total: 0, bestShot: 0, bestCombo: 0, beaten: 0,
      stored: 0, // what is in the battery
      streak: 0, // cards known in a row
      fired: 0, // shots in this block
      spare: 0, // what a long cable brings to the next block
      boss: null, // who hangs on the wall: { id, x, y, r, spot, marked, loot, hit, angry }
      owed: null, // the peg waiting for a spot: 'card' or an appliance
      spark: null, // the shot waiting to be fired: { sparks, share }
      entry: null, // the card being asked: { card, back, spot, missed, wasMissed, tag }
      entries: [], // every card met so far, in order
      last: null, // the queue of the last light, once it starts
      over: false, won: false,
      get block() { return blocks[run.at]; },
      get twist() { return run.last ? null : run.block.twist; },
      /** What a shot's combo starts at. */
      get combo() { return 1 + (tools.has('button') ? 2 : 0) + (tools.has('streak') ? Math.min(STREAK_MOST, run.streak) : 0); },
      /** The wall as a shot sees it. */
      get wall() { return { board, out, plus, tools, combo: run.combo, boss: run.boss, stored: run.stored, twist: run.twist, left: run.boss ? run.block.need - run.block.power : null }; },
    };
    if (!saved) for (const i of STARTERS) board[i] = 'card';
    const free = (from = 0) => SPOTS.map((_, i) => i).filter((i) => board[i] === 'plain' && SPOTS[i].row >= from && run.boss?.spot !== i && !run.boss?.loot.some((l) => l.spot === i));
    const bulbs = () => SPOTS.map((_, i) => i).filter((i) => isCard(board[i]) && !out.has(i));
    const stillMissed = () => run.entries.filter((e) => e.missed);
    const shuffled = (list) => list.map((v) => [rng(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

    /** The next card: one that is back from being missed, or a new one. */
    function ask() {
      if (run.last) { run.entry = run.last.shift() || null; if (run.entry) run.entry.back = true; return run.entry; }
      let k = returning.findIndex((r) => r.at <= run.asked);
      if (k < 0 && !fresh.length && returning.length) k = 0;
      if (k >= 0) { run.entry = returning.splice(k, 1)[0].entry; run.entry.back = true; return run.entry; }
      const card = fresh.shift();
      if (!card) { run.entry = null; return null; }
      run.entry = { card, back: false, spot: null, missed: false, wasMissed: false, tag: null };
      run.entries.push(run.entry);
      return run.entry;
    }

    /** The card could not be shown at all. It leaves the run without a trace, and the next one takes its turn. */
    function drop() {
      const e = run.entry;
      run.entry = null;
      if (e && !e.back) run.entries.splice(run.entries.indexOf(e), 1);
    }
    /** No card is left for the turns that are still to come: this block is the last, and needs only its part. */
    function cutShort() {
      const b = run.block;
      if (run.last || run.turn >= b.turns) return;
      b.need = Math.round((b.need * run.turn) / b.turns);
      b.turns = run.turn;
      blocks.length = run.at + 1;
    }

    /**
     * result: { verdict: 'right' | 'partly' | 'missed', share, tag, self }. self: only the player could judge it. Says what
     * happens: { peg, spot, sparks, share, returns, gold }.
     */
    function rate({ verdict, share = verdict === 'right' ? 1 : 0, tag = verdict, self = run.entry.card.selfMarked }) {
      const e = run.entry;
      const { card, back } = e;
      const right = verdict === 'right';
      run.streak = right ? run.streak + 1 : 0;
      const kind = self ? 'self' : 'checked';
      const did = { verdict, peg: null, spot: null, sparks: 0, share: right || kind === 'self' ? 1 : verdict === 'partly' ? share : 0, returns: false, gold: false };
      if (!run.last) run.asked += 1;
      if (right) {
        e.missed = false;
        if (back && e.spot !== null) {
          const taken = run.boss?.loot.find((l) => l.spot === e.spot); // a raccoon may be holding it
          if (taken) taken.kind = 'gold'; else board[e.spot] = 'gold';
          out.delete(e.spot);
          did.gold = true;
          did.spot = e.spot;
        } else did.peg = 'card';
      } else {
        e.missed = true;
        e.wasMissed = true;
        e.tag = tag;
        if (!back) {
          if (kind === 'self') did.peg = 'card';
          else {
            const spots = free(1);
            const at = spots.length ? spots : free();
            if (at.length) { did.spot = at[Math.floor(rng() * at.length)]; board[did.spot] = 'dead'; e.spot = did.spot; did.dead = true; }
          }
          returning.push({ entry: e, at: run.asked - 1 + BACK_AFTER });
          did.returns = true;
        }
      }
      if (did.peg && !free().length) did.peg = null; // a full board: nothing to place, the spark still flies
      run.owed = did.peg;
      const sparks = did.share > 0 ? (card.heavy && !back ? HEAVY_SPARKS : 1) + (tools.has('pair') && !run.fired ? 1 : 0) : 0;
      did.sparks = run.last ? 0 : sparks; // the last light has one spark at the very end
      run.spark = did.sparks ? { sparks: did.sparks, share: did.share } : null;
      return did;
    }

    function place(spot) {
      if (!run.owed || !free().includes(spot)) return false;
      board[spot] = run.owed;
      if (run.owed === 'card' && run.entry) run.entry.spot = spot;
      run.owed = null;
      return true;
    }

    /** Between blocks anything but a broken bulb may move, to a free spot or into another's place. */
    const canLift = (spot) => isCard(board[spot]) || isGadget(board[spot]);
    function move(from, to) {
      if (from === to || !canLift(from) || !(board[to] === 'plain' || canLift(to))) return false;
      [board[from], board[to]] = [board[to], board[from]];
      for (const e of run.entries) if (e.spot === from) e.spot = to; else if (e.spot === to) e.spot = from;
      return true;
    }

    const fire = (angle) => { const s = run.spark || { sparks: 1, share: 1 }; return createShot(run.wall, Math.max(-SPARK.maxAim, Math.min(SPARK.maxAim, angle)), s); };

    /** The shot is over: its share goes to the block, and what it did to the wall stays. */
    function bank(shot) {
      const share = run.spark?.share ?? 1;
      const gain = Math.round(shot.score * share);
      run.total += gain;
      run.bestShot = Math.max(run.bestShot, gain);
      run.bestCombo = Math.max(run.bestCombo, shot.bestCombo);
      run.spark = null;
      run.fired += 1;
      shot.board.forEach((kind, i) => { board[i] = kind; });
      out.clear();
      for (const i of shot.out) out.add(i);
      if (shot.paid) run.stored = 0; else if (board.includes('battery')) run.stored += Math.round(gain * (plus.has('battery') ? 0.2 : 0.1));
      if (run.last) return { gain, share, met: false };
      const b = run.block;
      const before = b.power;
      b.power += gain;
      if (run.boss && shot.bossHits) { run.boss.hit = true; run.boss.loot = []; }
      if (run.boss && b.power >= b.need) leave();
      return { gain, share, met: before < b.need && b.power >= b.need };
    }

    // ---------------------------------------------------------------- a boss
    /** It moves to another place and marks what it is after. */
    function lurk() {
      const { boss } = run;
      const kind = BOSSES[boss.id];
      boss.hit = false;
      boss.angry = run.block.power >= run.block.need * ANGRY_AT;
      const there = bulbs();
      let best;
      if (kind.rows) best = shuffled(SPOTS.map((_, i) => i).filter((i) => i !== boss.spot && board[i] === 'plain' && SPOTS[i].row >= kind.rows[0] && SPOTS[i].row <= kind.rows[1] && SPOTS[i].x > 36 && SPOTS[i].x < 264 && !boss.loot.some((l) => l.spot === i)));
      else { // a moth goes to where it is brightest: among the bulbs with the most others beside them, never the same one twice
        const light = (i) => BESIDE[i].filter((j) => there.includes(j)).length;
        best = shuffled(there.filter((i) => i !== boss.spot)).sort((a, b) => light(b) - light(a)).slice(0, 3);
        if (rng() < 0.5) best.reverse();
      }
      boss.spot = best[0] ?? boss.spot ?? 26;
      [boss.x, boss.y] = [SPOTS[boss.spot].x, SPOTS[boss.spot].y];
      const far = (i) => Math.hypot(SPOTS[i].x - boss.x, SPOTS[i].y - boss.y);
      if (boss.id === 'moth') boss.marked = [boss.spot, ...(boss.angry ? BESIDE[boss.spot] : [])].filter((i) => there.includes(i));
      else if (boss.id === 'raccoon') boss.marked = there.sort((a, b) => far(a) - far(b)).slice(0, boss.angry ? 2 : 1); // whatever is within reach
      else boss.marked = shuffled(there).slice(0, boss.angry ? 3 : 2);
    }
    function arrive() { const { boss: id } = run.block; run.boss = id ? { id, x: 0, y: 0, r: BOSSES[id].r, spot: null, marked: [], loot: [], hit: false, angry: false } : null; if (run.boss) lurk(); return run.boss; }
    /** It goes, and gives back what it took. */
    function leave() { for (const { spot, kind } of run.boss?.loot || []) board[spot] = kind; out.clear(); run.boss = null; }
    /** The end of a turn. { id, spots, stopped }: what it did to which bulbs, or that a hit stopped it. null without a boss. */
    function trick() {
      const { boss } = run;
      if (!boss) return null;
      const did = { id: boss.id, stopped: boss.hit, spots: [] };
      if (!boss.hit) {
        did.spots = boss.marked.filter((i) => isCard(board[i]) && !out.has(i));
        for (const i of did.spots) if (boss.id === 'raccoon') { boss.loot.push({ spot: i, kind: board[i] }); board[i] = 'plain'; } else out.add(i);
      }
      return did;
    }

    /** One card is done with. True when that was the block's last. */
    function endTurn() { run.turn += 1; run.entry = null; const over = run.turn >= run.block.turns; if (run.boss && !over) lurk(); return over; }

    function endBlock() {
      const b = run.block;
      b.over = true;
      b.lit = b.power >= b.need;
      if (b.boss && b.lit) run.beaten += 1;
      leave();
      run.spare = b.lit && tools.has('cable') ? Math.floor((b.power - b.need) / 2) : 0;
      if (!b.lit) run.fuses -= 1;
      const lost = run.fuses <= 0;
      const last = run.at === blocks.length - 1;
      if (lost) { run.over = true; run.won = false; } else if (last) run.won = blocks.some((one) => one.lit); // a deck of a few cards has one block, and that may have stayed dark
      return { lit: b.lit, lost, last, boss: b.boss };
    }
    /** On to the next one. Returns what a long cable has brought there. */
    function nextBlock() {
      Object.assign(run, { at: run.at + 1, turn: 0, fired: 0 });
      const { block: b } = run;
      b.power = Math.min(run.spare, Math.round(b.need * CARRY_MOST));
      run.spare = 0;
      return b.power;
    }

    /**
     * Three finds to choose from: { id, plus, tool }. Two appliances that are not on the wall yet, or one of those and one
     * that is and would become a better one; and a tool, unless `tools` is false. better: a beaten boss leaves only
     * appliances, and only better ones.
     */
    function offer({ better = false, tools: withTool = !better } = {}) {
      const has = (id) => board.includes(id);
      const fresh_ = shuffled(GADGET_IDS.filter((id) => !has(id)));
      const mine = shuffled(GADGET_IDS.filter((id) => has(id) && !plus.has(id)));
      const boxed = shuffled(TOOL_IDS.filter((id) => !tools.has(id) && (id !== 'hammer' || blocks.some((b) => b.boss && !b.over))));
      const list = better ? [...mine.slice(0, 2), ...fresh_] : mine.length && rng() < 0.75 ? [fresh_[0], mine[0], ...fresh_.slice(1)] : [...fresh_, ...mine];
      const finds = list.filter(Boolean).slice(0, 3).map((id) => ({ id, plus: better || has(id), tool: false }));
      if (withTool && boxed.length) finds.splice(2, 1, { id: boxed[0], plus: false, tool: true });
      return finds;
    }
    /** Takes one. True when it has to be put on the wall first; one that is there already just gets better, and a tool is a tool. */
    function take(id, better = false) {
      if (isTool(id)) { tools.add(id); if (id === 'fuse') run.fuses += 1; return false; }
      if (board.includes(id)) { plus.add(id); return false; }
      if (!free().length) return false;
      if (better) plus.add(id);
      run.owed = id;
      return true;
    }

    /** Every card still missed is asked once more, then one spark for the whole board. */
    function lastLight() { run.last = stillMissed(); run.spark = null; return run.last.length; }
    const finish = () => { run.over = true; };

    /** Cards met, by how they ended. */
    const tally = () => ({
      known: run.entries.filter((e) => !e.wasMissed).length,
      won: run.entries.filter((e) => e.wasMissed && !e.missed).length,
      again: stillMissed().length,
      seen: run.entries.length,
    });

    /** The run as plain data. A card is only its id: the deck is read again when the run goes on. */
    function save() {
      const no = (e) => run.entries.indexOf(e);
      return structuredClone({
        v: SAVE_V, strength, length, factor, board, out: [...out], plus: [...plus], tools: [...tools], blocks, boss: run.boss, stored: run.stored, streak: run.streak, fired: run.fired, spare: run.spare,
        fuses: run.fuses, at: run.at, turn: run.turn, asked: run.asked, total: run.total, bestShot: run.bestShot, bestCombo: run.bestCombo, beaten: run.beaten,
        owed: run.owed, spark: run.spark, entry: no(run.entry), last: run.last ? run.last.map(no) : null,
        fresh: fresh.map((c) => c.id), returning: returning.map((r) => ({ no: no(r.entry), at: r.at })),
        entries: run.entries.map(({ card, ...e }) => ({ ...e, id: card.id })),
      });
    }
    if (saved) {
      const byId = new Map(cards.map((c) => [c.id, c]));
      const { v: _v, out: wasOut, plus: wasPlus, tools: wasTools, board: was, blocks: nights, entry, last, fresh: rest, returning: back, entries, ...plainly } = structuredClone(saved);
      was.forEach((kind, i) => { board[i] = kind; });
      blocks.splice(0, blocks.length, ...nights);
      for (const i of wasOut) out.add(i);
      for (const id of wasPlus) plus.add(id);
      for (const id of wasTools) tools.add(id);
      Object.assign(run, plainly);
      // A card that was deleted since then is not asked again; what it left on the wall stays there.
      const kept = entries.map(({ id, ...e }) => ({ ...e, card: byId.get(id) || { id, name: 'A card that is gone', front: '', back: '', gone: true } }));
      run.entries.push(...kept);
      run.entry = kept[entry] || null;
      run.last = last ? last.map((i) => kept[i]).filter((e) => !e.card.gone) : null;
      fresh.splice(0, fresh.length, ...rest.map((id) => byId.get(id)).filter(Boolean));
      returning.push(...back.map((r) => ({ entry: kept[r.no], at: r.at })).filter((r) => !r.entry.card.gone));
    }
    return Object.assign(run, { ask, drop, cutShort, rate, place, canLift, move, fire, bank, arrive, trick, endTurn, endBlock, nextBlock, offer, take, lastLight, finish, tally, free, save });
  }

  const api = { BOARD, SPARK, PEG_R, SPOTS, BESIDE, AROUND, GADGETS, GADGET_IDS, TOOLS, TOOL_IDS, BOSSES, STRENGTHS, LENGTHS, TWISTS, PER_BLOCK, NEEDS, FUSES, DEAD_ROW, SPEAKER, SPEAKER_PLUS, FAN, FAN_PLUS, STARTERS, SAVE_V, isCard, isGadget, isTool, isFairy, worthOf, told, createShot, aimPath, deckFactor, planNight, createRun };
  parts.bounceRules = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
