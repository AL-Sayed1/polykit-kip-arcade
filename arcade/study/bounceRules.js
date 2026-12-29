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
    hammer: { name: 'Hammer', about: 'Hits on a boss count three times' },
    fuse: { name: 'Spare Fuse', about: 'One more fuse' },
  };
  const TOOL_IDS = Object.keys(TOOLS);
  /**
   * Two things that belong together. Whoever has both also has what they do together, wherever they hang. Everything but the
   * spare fuse is in one, so that every find can lead somewhere.
   */
  const PAIRS = {
    breakfast: { of: ['toaster', 'coffee'], name: 'Breakfast', about: 'Every kick of the toaster doubles three bulbs' },
    trampoline: { of: ['toaster', 'mattress'], name: 'Trampoline', about: 'The mattress saves one more, and reloads the toaster' },
    party: { of: ['speaker', 'record'], name: 'House Party', about: 'The record player pays double' },
    steam: { of: ['kettle', 'fan'], name: 'Hot Air', about: 'The fan adds 3 more to the combo' },
    spin: { of: ['washer', 'lava'], name: 'Spin Cycle', about: 'The washing machine splits the spark, too' },
    bank: { of: ['cord', 'battery'], name: 'Power Bank', about: 'The battery stores twice as much' },
    till: { of: ['bell', 'pig'], name: 'Cash Register', about: 'The doorbell makes the piggy bank pay' },
    garden: { of: ['string', 'night'], name: 'Garden Party', about: 'Bolts with fairy lights give 20 more' },
    seams: { of: ['surge', 'leaf'], name: 'Golden Seams', about: 'Broken bulbs pay like gold ones' },
    screws: { of: ['filament', 'polish'], name: 'Shiny Screws', about: 'The first six bolts of a shot raise the combo' },
    strip: { of: ['pair', 'cable'], name: 'Power Strip', about: 'The first two shots of a block have one more spark' },
    handy: { of: ['hammer', 'level'], name: 'Handyman', about: 'Hits on a boss count five times' },
    hot: { of: ['button', 'streak'], name: 'Hot Button', about: 'Shots start 2 higher' },
  };
  const PAIR_IDS = Object.keys(PAIRS);
  const isPair = (id) => Object.hasOwn(PAIRS, id);
  /** The pairs that are complete: a set of ids. has(id): whether that thing is there. */
  const pairsOf = (has) => new Set(PAIR_IDS.filter((id) => PAIRS[id].of.every(has)));
  const SHINY = 6; // bolts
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
   * has done, as far as that can be undone. They differ in what they do at the end of a turn in which nothing hit them, to bulbs and appliances alike:
   * some carry things off (`holds`), some put them out where they hang. Whatever is put out works
   * again after its first touch. What a final one took comes back when it goes; the others leave a mark that lasts. `most`: how
   * much of the wall one can have, so that a run of bad luck never empties it.
   *
   * A boss hangs over a spot of the wall and goes to another after every turn, so it is something to aim at. rows: where it
   * hangs; the moth sits on bulbs. r, and half: how big it is, a circle or a box with corners that round. pay: what a hit
   * gives before the combo. The three with `final` come at the end of a night, and each has something that helps the player
   * (`gift`): the moon bends sparks towards her, a dream of the sheep's that is popped raises the combo, and Kip, who runs to and
   * fro under the wall, heads every spark back up. why: what brings one of these here. down: what it says when it is beaten.
   */
  const BOSSES = {
    raccoon: { name: 'The Raccoon', trick: 'Steals what is marked', hit: 'Hit him and he drops it all. Or it leaves with him', r: 19, rows: [1, 4], pay: 25, holds: true, most: 3 },
    fridge: { name: 'The Old Fridge', trick: 'Freezes what is marked', hit: 'Hit it and all ice melts. Or things stay frozen all night', r: 22, rows: [2, 4], pay: 25, most: 5 },
    moth: { name: 'The Great Moth', trick: 'Eats the bulb she sits on, for good', hit: 'Hit her in time and she eats nothing', r: 16, rows: null, pay: 25, most: 4 },
    moon: { name: 'The Jealous Moon', why: 'With the city dark, everybody looks at her. She likes that.', trick: 'Pulls what is marked into her orbit, and your light with it', hit: 'Hit her and she lets go of the things', gift: 'She bends your sparks towards her', down: 'The Moon Goes Home', r: 28, rows: [2, 4], pay: 60, final: true, holds: true, most: 4 },
    sheep: { name: 'Sheep 999,999', why: 'One more and somebody could sleep. But all this light!', trick: 'Sends what is marked to sleep, and your light goes down', hit: 'Hit her and everything wakes up', gift: 'Every dream you pop: combo +1', down: 'The Sheep Is Asleep', r: 16, half: [12, 4], rows: [2, 4], pay: 60, final: true, most: 5, kick: 370 },
    kip: { name: 'Kip', soon: 'Kip is very low on battery', why: 'His battery is at one percent. He did not want to say it.', trick: 'Unplugs what is marked, and his battery runs down', hit: 'A spark on his head, and he plugs it in again', gift: 'He heads your sparks back up', down: 'Kip Is Fully Charged', r: 13, half: [29, 15], rows: null, pay: 60, final: true, most: 3, walks: true, kick: 385 },
  };
  const BOSS_IDS = Object.keys(BOSSES);
  const FIRST_BOSSES = BOSS_IDS.filter((id) => !BOSSES[id].final);
  const FINAL_BOSSES = BOSS_IDS.filter((id) => BOSSES[id].final);
  const AT_MOST = { first: 0.5, final: 0.45 }; // of the target: what one spark can take from a boss, so that it is a fight and not one lucky shot
  const DRAIN = 0.04; // of the target: the light a final boss takes at the end of a turn without a hit, for each thing it holds
  const BOSS_KICK = 300; // a spark that lands on one flies up again
  const PULL = { reach: 96, pull: 300 }; // of the moon
  const WALK = { y: 224, from: 46, to: 254, speed: 62 }; // Kip under the wall: only his upper half looks over the edge

  /** Where Kip is, this many seconds into a shot: he runs to one side, turns round and runs back. */
  function walkTo({ x, way }, time) {
    const wide = WALK.to - WALK.from;
    const at = ((way > 0 ? x - WALK.from : 2 * wide - (x - WALK.from)) + WALK.speed * time) % (2 * wide);
    return { x: WALK.from + (at <= wide ? at : 2 * wide - at), way: at < wide ? 1 : -1 };
  }
  /** Whether this spot is behind a boss: a spark cannot get there, and nothing can be hung on it. */
  const isBehind = ({ x, y, r, half: [hw, hh] = [0, 0], spot }, i) => i === spot || Math.hypot(Math.max(0, Math.abs(SPOTS[i].x - x) - hw), Math.max(0, Math.abs(SPOTS[i].y - y) - hh)) < r - 1;

  const isCard = (kind) => kind === 'card' || kind === 'gold';
  const isGadget = (kind) => Object.hasOwn(GADGETS, kind);
  const isTool = (id) => Object.hasOwn(TOOLS, id);
  /** What a boss can go for: anything but bolts and broken bulbs. */
  const isThing = (kind) => isCard(kind) || isGadget(kind);

  /** A bolt that fairy lights hang on. out: what a boss has put out does not work. */
  const isFairy = (board, spot, out = null) => board[spot] === 'plain' && BESIDE[spot].some((i) => board[i] === 'string' && !out?.has(i));
  /** What a bulb, or a bolt with fairy lights on it, gives before the combo. */
  function worthOf({ board, plus, tools, twist, out = null }, spot) {
    if (twist === 'row' && SPOTS[spot].row === DEAD_ROW) return 0;
    const beside = BESIDE[spot].some((i) => board[i] === 'night' && !out?.has(i)) ? (plus.has('night') ? 20 : 10) : 0;
    if (board[spot] === 'plain') return (plus.has('string') ? 20 : POINTS.card) + beside + (board.includes('night') ? 20 : 0); // only fairy lights bring a bolt here
    return POINTS[board[spot]] + (tools.has('filament') ? 4 : 0) + (board[spot] === 'gold' && tools.has('leaf') ? 30 : 0) + beside;
  }
  /** What the player reads about an appliance, a tool or a pair: { name, about }. */
  const told = (id, plus = false) => { const it = GADGETS[id] || TOOLS[id] || PAIRS[id]; return { name: it.name, about: plus ? it.plus : it.about }; };

  // ---------------------------------------------------------------- a shot
  /**
   * One shot at a wall: { board, out, frost, plus, tools, boss, stored, twist, left, combo }. board: what stands on each spot. out: the spots
   * whose bulb or appliance is frozen, asleep or unplugged; the first touch only wakes it up. plus: the appliances that are
   * better ones. frost: those of `out` that only the fridge can free for good. boss: { id, x, y, r, half, spot, loot, way } or null. known: the power the answer itself is worth, which the shot starts with. stored: what is in the battery. left: what the boss can still take, or null when this spark cannot beat it. combo:
   * what the shot starts with.
   * The wall itself is not changed; what the shot did to it is in shot.board and shot.out (run.bank takes it over).
   *
   * step() moves everything by 1/120 second and returns what happened: { type: 'touch' | 'boss' | 'beaten' | 'wall' |
   * 'split' | 'blown' | 'washed' | 'mattress' | 'out', x, y, ... }. A touch also has { spot, kind, points, base, combo (what the
   * points were multiplied by), comboNow, first, by, woke, doubled, fairy }: `by` is the appliance that set it off, `woke` that it only
   * got its light back, `doubled` that a coffee maker paid for it twice, `fairy` that it is a bolt with fairy lights on it.
   */
  function createShot(wall, angle, { sparks = 1, share = 1, life = SPARK.life, known = 0 } = {}) {
    const { twist = null, plus = new Set(), tools = new Set(), stored = 0, left = null, combo: start = 1 } = wall;
    const board = [...(wall.board || wall)];
    const out = new Set(wall.out || []);
    const frost = wall.frost || new Set();
    const flying = [];
    for (let i = 0; i < sparks; i += 1) {
      const a = angle + (i - (sparks - 1) / 2) * SPARK.fan;
      flying.push({ x: SPARK.from.x, y: SPARK.from.y, vx: Math.sin(a) * SPARK.launch, vy: Math.cos(a) * SPARK.launch, age: 0, last: -1, lastAt: -1, blown: 0 });
    }
    const spotsOf = (id) => SPOTS.map((_, i) => i).filter((i) => board[i] === id);
    const pull = plus.has('speaker') ? SPEAKER_PLUS : SPEAKER;
    const wind = plus.has('fan') ? FAN_PLUS : FAN;
    const strung = (i) => isFairy(board, i, out);
    // What works all the time, touched or not. A boss that is hit gives things back in the middle of a shot, so it is looked up again.
    let [speakers, fans, guarded, saves, saved, pairs, bolts] = [[], [], false, 0, 0, new Set(), 0];
    function wire() {
      const works = (id) => spotsOf(id).filter((i) => !out.has(i));
      [speakers, fans, guarded] = [works('speaker'), works('fan'), works('surge').length > 0];
      pairs = pairsOf((id) => tools.has(id) || works(id).length > 0);
      saves = works('mattress').length * (plus.has('mattress') ? 2 : 1) + (pairs.has('trampoline') ? 1 : 0);
    }
    wire();
    const foe = wall.boss ? { half: [0, 0], ...wall.boss } : null; // Kip walks about during a shot
    const { walks = false, kick: header = BOSS_KICK, pay = POINTS.boss } = BOSSES[foe?.id] || {};
    const hidden = (i) => Boolean(shot.boss) && isBehind(shot.boss, i);
    const used = new Map(); // spot -> how often it has done its once-in-a-shot thing
    const did = (spot) => used.get(spot) || 0;
    const recent = []; // what the last card touches were worth
    const shot = {
      sparks: flying, used, board, out, boss: foe, share, known, bossHits: 0, beaten: false, paid: false,
      score: known, combo: start, bestCombo: start, cards: 0, coffee: 0, touches: 0, time: 0, made: sparks, get done() { return !flying.length; },
    };
    let events = [];

    const raise = (by) => { shot.combo += by; shot.bestCombo = Math.max(shot.bestCombo, shot.combo); };
    const add = (points) => { shot.score += points; };
    const worth = (spot) => worthOf({ board, plus, tools, twist, out }, spot);
    /** What a boss has put out works again from the next touch on. A dream is popped, which raises the combo. */
    function wake(spot, spark) {
      out.delete(spot);
      wire();
      const { combo } = shot;
      const popped = foe?.id === 'sheep';
      if (popped) raise(1);
      events.push({ type: 'touch', spot, kind: board[spot], x: spark.x, y: spark.y, base: 0, combo, points: 0, comboNow: shot.combo, first: false, by: null, woke: true, popped });
    }
    /** A bulb gives its points, and the first time in a shot it raises the combo. */
    function touchCard(spot, spark, by = null) {
      const kind = board[spot];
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
      .filter((i) => SPOTS[i].row === row && isCard(board[i]) && !did(i) && !out.has(i) && !hidden(i))
      .sort((a, b) => Math.abs(SPOTS[a].x - SPOTS[spot].x) - Math.abs(SPOTS[b].x - SPOTS[spot].x) || a - b).slice(0, plus.has('bell') ? 2 : 1)).flat();

    function touch(spot, spark) {
      const kind = board[spot];
      shot.touches += 1;
      if (out.has(spot)) { wake(spot, spark); return; }
      if (isCard(kind) || strung(spot)) { touchCard(spot, spark); return; }
      const e = { type: 'touch', spot, kind, x: spark.x, y: spark.y, base: 0, combo: shot.combo, points: 0, comboNow: shot.combo, first: !did(spot), by: null, plus: plus.has(kind) };
      if (kind === 'plain') { e.base = tools.has('polish') ? 3 : POINTS.plain; e.points = e.base * shot.combo; if (pairs.has('screws') && !did(spot) && bolts < SHINY) { bolts += 1; used.set(spot, 1); raise(1); } }
      if (kind === 'dead') {
        e.guarded = guarded;
        if (guarded && pairs.has('seams')) { e.base = POINTS.gold + 30; e.points = e.base * shot.combo; e.pair = 'seams'; }
        if (!guarded) { shot.combo = Math.max(1, Math.ceil(shot.combo / 2)); e.lost = e.combo - shot.combo; } else if (e.first) { used.set(spot, 1); raise(plus.has('surge') ? 3 : 1); e.raised = true; }
      }
      if (TWICE.includes(kind) && did(spot) === 1 && plus.has(kind)) { e.first = true; used.set(spot, 2); raise(1); } else if (isGadget(kind) && e.first) {
        used.set(spot, 1);
        raise(1);
        if (kind === 'kettle') raise(plus.has('kettle') ? 6 : 3);
        if (kind === 'record') { e.base = recent.reduce((a, b) => a + b, 0) * (pairs.has('party') ? 2 : 1); if (pairs.has('party')) e.pair = 'party'; e.points = e.base * shot.combo; e.replayed = recent.length; }
        if (kind === 'coffee') shot.coffee += plus.has('coffee') ? 8 : 4;
        if (kind === 'pig') { e.base = shot.cards * (plus.has('pig') ? 16 : 8); e.points = e.base * shot.combo; e.paid = shot.cards; }
        if (kind === 'battery') { e.base = stored; e.points = stored * shot.combo; shot.paid = stored > 0; }
      }
      if (kind === 'toaster' && e.first && pairs.has('breakfast')) { shot.coffee += 3; e.pair = 'breakfast'; }
      add(e.points);
      e.comboNow = shot.combo;
      events.push(e);
      if (!e.first) return;
      if (kind === 'cord') { for (const j of (plus.has('cord') ? AROUND : BESIDE)[spot]) if (isCard(board[j]) && !did(j) && !out.has(j) && !hidden(j)) touchCard(j, spark, 'cord'); }
      if (kind === 'bell') for (const j of rung(spot)) touchCard(j, spark, 'bell');
      if (kind === 'bell' && pairs.has('till') && shot.cards) {
        const base = shot.cards * (plus.has('pig') ? 16 : 8);
        add(base * shot.combo);
        events.push({ type: 'touch', spot: spotsOf('pig')[0], kind: 'pig', x: spark.x, y: spark.y, base, combo: shot.combo, points: base * shot.combo, comboNow: shot.combo, first: true, by: 'bell', paid: shot.cards, pair: 'till' });
      }
    }

    /** What the boss has done is undone: things come back to their places, and all of them work again. */
    function undo() { for (const { spot, kind } of shot.boss?.loot || []) if (board[spot] === 'plain') board[spot] = kind; for (const i of [...out]) if (shot.boss?.id === 'fridge' || !frost.has(i)) out.delete(i); wire(); }
    function hitBoss(spark) {
      const { boss, combo } = shot;
      const [hw, hh] = boss.half;
      // the point of its inside that is nearest: for a round one its middle
      const [cx, cy] = [Math.max(boss.x - hw, Math.min(boss.x + hw, spark.x)), Math.max(boss.y - hh, Math.min(boss.y + hh, spark.y))];
      const [dx, dy] = [spark.x - cx, spark.y - cy];
      const d = Math.hypot(dx, dy);
      const reach = SPARK.r + boss.r;
      if (d >= reach) return;
      const [nx, ny] = d ? [dx / d, dy / d] : [0, -1];
      spark.x = cx + nx * (reach + 0.01);
      spark.y = cy + ny * (reach + 0.01);
      const into = (spark.vx - (walks ? boss.way * WALK.speed : 0)) * nx + spark.vy * ny;
      if (into >= 0) return;
      spark.vx -= 1.7 * into * nx;
      spark.vy -= 1.7 * into * ny;
      if (ny < 0.2) spark.vy = Math.min(spark.vy, -header);
      if (spark.last === 'boss' && spark.age - spark.lastAt < RETOUCH) return;
      spark.last = 'boss';
      spark.lastAt = spark.age;
      const first = !shot.bossHits;
      shot.bossHits += 1;
      shot.touches += 1;
      const base = pay * (pairs.has('handy') ? 5 : tools.has('hammer') ? 3 : 1);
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
      if (d >= reach || hidden(spot)) return;
      const [nx, ny] = [dx / (d || 1), dy / (d || 1)];
      spark.x = peg.x + nx * (reach + 0.01);
      spark.y = peg.y + ny * (reach + 0.01);
      const into = spark.vx * nx + spark.vy * ny;
      if (into >= 0) return;
      const kind = board[spot];
      const back = 1 + (BOUNCE[kind] ?? BOUNCE.plain);
      spark.vx -= back * into * nx;
      spark.vy -= back * into * ny;
      const works = !out.has(spot); // the touch that wakes it up does nothing else
      const fresh = works && !did(spot);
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
        SPOTS.forEach((_, i) => { if (isCard(board[i]) || strung(i)) used.delete(i); }); // clean bulbs raise the combo again
        events.push({ type: 'washed', spot, x, y, to: [spark.x, spark.y] });
        if (pairs.has('spin') && shot.made < SPARK.atMost) { shot.made += 1; flying.push({ ...spark, vx: -spark.vx - 50, last: -1 }); events.push({ type: 'split', spot, x: spark.x, y: spark.y, pair: 'spin' }); }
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
      if (foe?.id === 'moon' && shot.boss) {
        const [dx, dy] = [foe.x - spark.x, foe.y - spark.y];
        const d = Math.hypot(dx, dy);
        if (d < PULL.reach) { spark.vx += (dx / (d || 1)) * PULL.pull * dt; spark.vy += (dy / (d || 1)) * PULL.pull * dt; }
      }
      for (const m of fans) {
        const over = SPOTS[m].y - spark.y;
        if (over > 0 && over < wind.high && Math.abs(spark.x - SPOTS[m].x) < wind.wide && spark.blown < wind.breath) {
          if (!spark.blown) { const by = wind.combo + (pairs.has('steam') ? 3 : 0); raise(by); events.push({ type: 'blown', spot: m, x: spark.x, y: spark.y, combo: by, comboNow: shot.combo, ...(pairs.has('steam') && { pair: 'steam' }) }); }
          spark.vy -= wind.push * dt;
          spark.blown += dt;
        }
      }
      if (saves > saved && spark.y > BOARD.h - 4 && spark.vy > 0) { saved += 1; spark.vy = -MATTRESS_KICK; spark.y = BOARD.h - 5; if (pairs.has('trampoline')) for (const i of spotsOf('toaster')) used.delete(i); events.push({ type: 'mattress', x: spark.x, y: BOARD.h, ...(pairs.has('trampoline') && { pair: 'trampoline' }) }); }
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
      if (walks && shot.boss) Object.assign(foe, walkTo(wall.boss, shot.time));
      for (const spark of [...flying]) move(spark);
      shot.time += SPARK.step;
      for (let i = flying.length - 1; i >= 0; i -= 1) {
        const s = flying[i];
        if (s.y < BOARD.floor && s.age < life) continue;
        flying.splice(i, 1);
        events.push({ type: 'out', x: s.x, y: s.y, faded: s.y < BOARD.floor });
      }
      // The boss has had enough: it goes, and everything it did goes with it.
      if (shot.boss && left !== null && Math.round(shot.score * share) >= left) { if (BOSSES[shot.boss.id].final) undo(); events.push({ type: 'beaten', x: shot.boss.x, y: shot.boss.y }); shot.boss = null; shot.beaten = true; }
      return events;
    };
    /** Runs to the end at once, for the checks and to look ahead. */
    shot.finish = () => { while (!shot.done) shot.step(); return shot; };
    return shot;
  }

  /**
   * The spark's path from the launcher to the first thing it touches, for the aim line: points every few steps, and the
   * spot. hits: how many touches it is followed for; known, share: as in createShot; `spot` and `boss` are always of the first.
   */
  function aimPath(wall, angle, { every = 4, hits = 1, known = 0, share = 1 } = {}) {
    const shot = createShot(wall, angle, { known, share });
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
  const NEEDS = [390, 1080, 2900, 8000, 8800];
  const FEWER = { 1: 1, 2: 2.6, 3: 1.9, 4: 1.6, 5: 1 }; // a short night has as many fuses as a long one, so its blocks need more, the first one not as much
  const STRENGTHS = { calm: { name: 'Calm', by: 0.6 }, stormy: { name: 'Stormy', by: 1 }, wild: { name: 'Wild', by: 1.35 } };
  const LENGTHS = { full: { name: 'Full Night', blocks: 5 }, short: { name: 'Short Night', blocks: 3 } };
  const TWISTS = { wind: { name: 'Windy Night', about: 'The wind pushes sparks to the right' }, row: { name: 'Dead Row', about: 'Bulbs in the fourth row score nothing, but still raise the combo' } };
  const KNOWN = 0.085; // of what the block needs: what a right answer is worth by itself, before the spark has hit anything
  const BARE = 1.5; // a night without cards: only aiming and placing decide it, and there are more gold bulbs to do it with
  // A night without cards: what the last spark did takes the place of an answer. The combo it has to reach in each block, for a
  // bulb and for a gold one. Under the first it is a broken bulb.
  const CHAINS = [[3, 6], [4, 9], [6, 13], [8, 18], [10, 22]];
  const TOLD = 0.068; // the same for a card only the player can judge, right or not: being honest never costs anything
  const STARTERS = [18, 19, 26]; // three bulbs of Kip's own, close together under the launcher, so that the first shot rings
  const FUSES = 2;
  const FINDS = 2; // how many things the player picks after a block
  const BACK_AFTER = 5; // a missed card is asked again this many cards later
  const HEAVY_SPARKS = 3;
  const ANGRY_AT = 0.5; // a boss that has lost half its strength does more
  const SAVE_V = 1;

  /** Decks differ a lot, so the targets follow the cards of the run. Never shown to the player. */
  function deckFactor(cards) {
    const share = (key) => (cards.length ? cards.filter((c) => c[key]).length / cards.length : 0);
    const [self, fresh, heavy] = [share('selfMarked'), share('fresh'), share('heavy')];
    return (1 + 0.8 * self) * (1.18 - 0.45 * fresh * (1 - self)) * (0.9 + 1.1 * heavy + 0.5 * heavy * self);
  }

  /**
   * What each block of a night brings: one of the final bosses at the very end and, on longer nights, one of the others
   * halfway; weather in between. bare: without cards there are more of the others, two in a long night and one in a short one.
   */
  function planNight(n, rng, bare = false) {
    const pick = (list) => list[Math.floor(rng() * list.length)];
    const plan = Array.from({ length: n }, () => ({ twist: null, boss: null }));
    if (n < 2) return plan;
    plan[n - 1].boss = pick(FINAL_BOSSES);
    if (bare) for (const i of n >= 4 ? [1, 3] : n === 3 ? [1] : []) { if (i < n - 1) plan[i].boss = pick(FIRST_BOSSES.filter((id) => id !== plan[1].boss)); }
    else if (n >= 4) plan[n === 4 ? 1 : 2].boss = pick(FIRST_BOSSES);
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
   * bare: a night without cards. Nobody is asked and every turn has its spark, but what there is to hang follows from the
   * spark before it (CHAINS): a gold bulb, a bulb, or none and a broken one on the wall. Only sparks make power.
   * saved: what run.save() gave, to go on with a run where it was left.
   */
  function createRun(cards, { strength = 'stormy', length = 'full', bare = false, rng = Math.random, plan = null, saved = null } = {}) {
    const board = SPOTS.map(() => 'plain');
    const whole = Math.min(LENGTHS[length].blocks, Math.floor(cards.length / PER_BLOCK));
    const factor = saved ? saved.factor : (bare ? BARE : deckFactor(cards.slice(0, 25))) * STRENGTHS[strength].by;
    const night = plan || planNight(whole, rng, bare);
    const block = (i, turns) => ({ need: Math.max(5, Math.round((NEEDS[i] * factor * (i ? FEWER[whole] || 1 : Math.sqrt(FEWER[whole] || 1)) * turns) / PER_BLOCK)), turns, power: 0, lit: false, over: false, twist: night[i]?.twist || null, boss: night[i]?.boss || null });
    const blocks = whole ? Array.from({ length: whole }, (_, i) => block(i, PER_BLOCK)) : [block(0, Math.max(1, cards.length))];
    const fresh = [...cards];
    const returning = []; // { entry, at }
    const out = new Set(); // spots whose bulb or appliance does not work: frozen, asleep, unplugged
    const frost = new Set(); // those that freeze again after every spark, for as long as nothing hits the fridge
    const plus = new Set(); // appliances that are better ones
    const tools = new Set();
    const run = {
      board, blocks, out, frost, plus, tools, strength, length, factor, fuses: FUSES, at: 0, turn: 0, asked: 0, total: 0, bestShot: 0, bestCombo: 0,
      beaten: 0, burnt: false,
      stored: 0, // what is in the battery
      streak: 0, // cards known in a row
      fired: 0, // shots in this block
      spare: 0, // what a long cable brings to the next block
      boss: null, // who hangs on the wall: { id, x, y, r, spot, marked, loot, hit, angry }
      earned: 'card', // without cards: what the last spark has earned, 'gold', 'card' or 'dead'
      owed: null, // the peg waiting for a spot: 'card', 'gold' or an appliance
      spark: null, // the shot waiting to be fired: { sparks, share, known }
      entry: null, // the card being asked: { card, back, spot, missed, wasMissed, tag }
      entries: [], // every card met so far, in order
      last: null, // the queue of the last light, once it starts
      over: false, won: false,
      get block() { return blocks[run.at]; },
      get twist() { return run.last ? null : run.block.twist; },
      /** A find in the middle of a block: after the second card of a night, and of the second block of a short one. */
      get midway() { return run.turn === 2 && run.block.turns > 2 && (run.at === 0 || (run.at === 1 && blocks.length <= 3)); },
      /** Without cards: { bulb, gold }, the combos that the next spark has to reach for them. */
      get chain() { if (!bare || run.last || (run.at === blocks.length - 1 && run.turn >= run.block.turns - 1)) return null; const [bulb, gold] = CHAINS[run.at]; return { bulb, gold }; },
      /** The pairs the player has, also when a boss holds a half of one. */
      get pairs() { return pairsOf(has); },
      /** What a shot's combo starts at. */
      get combo() { return 1 + (tools.has('button') ? 2 : 0) + (run.pairs.has('hot') ? 2 : 0) + (tools.has('streak') ? Math.min(STREAK_MOST, run.streak) : 0); },
      /** The wall as a shot sees it. */
      get wall() { return { board, out, frost, plus, tools, combo: run.combo, boss: run.boss, stored: run.stored, twist: run.twist, left: run.boss && run.block.need - run.block.power <= run.atMost ? run.block.need - run.block.power : null }; },
      /** The power that one spark can bring at most: there is an end to what a boss can take. */
      get atMost() { return run.boss ? Math.ceil(run.block.need * AT_MOST[BOSSES[run.boss.id].final ? 'final' : 'first']) : Infinity; },
      /** The light a final boss takes when nothing hits it in this turn. */
      get threat() { return run.boss ? drained(held() + run.boss.marked.length) : 0; },
    };
    /** How much a boss has of the wall. */
    const held = () => [...out].filter((i) => !frost.has(i)).length + run.boss.loot.length;
    const drained = (things_) => (BOSSES[run.boss.id].final && run.turn < run.block.turns - 1 ? Math.min(run.block.power, Math.round(run.block.need * DRAIN * things_)) : 0);
    const freeze = () => { for (const i of frost) if (isThing(board[i])) out.add(i); else frost.delete(i); };
    /** What was on this spot is gone for good: a card that is known again brings a new bulb. */
    const forget = (spot) => { for (const e of run.entries) if (e.spot === spot) e.spot = null; };
    const has = (id) => tools.has(id) || board.includes(id) || Boolean(run.boss?.loot.some((l) => l.kind === id));
    /** The pair that this thing would complete: { id, other }, or null. */
    const partner = (thing) => { if (has(thing)) return null; for (const id of PAIR_IDS) { const { of } = PAIRS[id]; const other = of.find((x) => x !== thing); if (of.includes(thing) && has(other)) return { id, other }; } return null; };
    if (!saved) for (const i of STARTERS) board[i] = 'card';
    const free = (from = 0) => SPOTS.map((_, i) => i).filter((i) => board[i] === 'plain' && SPOTS[i].row >= from && !run.boss?.behind?.includes(i) && !run.boss?.loot.some((l) => l.spot === i));
    /** What is on the wall and works. */
    const things = (is = isThing) => SPOTS.map((_, i) => i).filter((i) => is(board[i]) && !out.has(i));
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

    /** A broken bulb gets stuck somewhere on the wall. */
    function breakOne(did) {
      const spots = free(1);
      const at = spots.length ? spots : free();
      if (!at.length) return false;
      did.spot = at[Math.floor(rng() * at.length)];
      board[did.spot] = 'dead';
      did.dead = true;
      return true;
    }
    /** Without cards: what the spark before this turn has earned. A long chain mends a broken bulb first: it turns to gold. */
    function deal(did) {
      const broken = shuffled(SPOTS.map((_, i) => i).filter((i) => board[i] === 'dead'));
      if (run.earned === 'dead') breakOne(did);
      else if (run.earned === 'gold' && broken.length) { [did.spot] = broken; board[did.spot] = 'gold'; did.gold = true; }
      else did.peg = run.earned;
      run.earned = 'card';
    }

    /**
     * result: { verdict: 'right' | 'partly' | 'missed', share, tag, self }. self: only the player could judge it. Says what
     * happens: { peg, spot, sparks, share, returns, gold }.
     */
    function rate({ verdict, share = verdict === 'right' ? 1 : 0, tag = verdict, self = run.entry.card.selfMarked }) {
      const e = run.entry;
      const { card, back } = e;
      const right = bare ? run.earned !== 'dead' : verdict === 'right';
      run.streak = right ? run.streak + 1 : 0;
      const kind = self ? 'self' : 'checked';
      const did = { verdict, peg: null, spot: null, sparks: 0, share: right || bare || kind === 'self' ? 1 : verdict === 'partly' ? share : 0, returns: false, gold: false };
      if (!run.last) run.asked += 1;
      if (bare) deal(did);
      else if (right) {
        e.missed = false;
        if (back && e.spot !== null) {
          const taken = run.boss?.loot.find((l) => l.spot === e.spot); // a raccoon may be holding it
          if (taken) taken.kind = 'gold'; else board[e.spot] = 'gold';
          out.delete(e.spot);
          frost.delete(e.spot);
          did.gold = true;
          did.spot = e.spot;
        } else did.peg = 'card';
      } else {
        e.missed = true;
        e.wasMissed = true;
        e.tag = tag;
        if (!back) {
          if (kind === 'self') did.peg = 'card';
          else if (breakOne(did)) e.spot = did.spot;
          returning.push({ entry: e, at: run.asked - 1 + BACK_AFTER });
          did.returns = true;
        }
      }
      if (did.peg && !free().length) did.peg = null; // a full board: nothing to place, the spark still flies
      run.owed = did.peg;
      const sparks = did.share > 0 ? (card.heavy && !back ? HEAVY_SPARKS : 1) + (tools.has('pair') && run.fired < (run.pairs.has('strip') ? 2 : 1) ? 1 : 0) : 0;
      did.sparks = run.last ? 0 : sparks; // the last light has one spark at the very end
      did.known = did.sparks && !run.last && !bare ? Math.round(run.block.need * (kind === 'self' ? TOLD : KNOWN)) : 0;
      run.spark = did.sparks ? { sparks: did.sparks, share: did.share, known: did.known } : null;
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
      const cold = [frost.has(to), frost.has(from)]; // the ice goes with it
      [from, to].forEach((i, k) => { for (const set of [frost, out]) if (cold[k]) set.add(i); else set.delete(i); });
      for (const e of run.entries) if (e.spot === from) e.spot = to; else if (e.spot === to) e.spot = from;
      return true;
    }

    const fire = (angle) => { const s = run.spark || { sparks: 1, share: 1 }; return createShot(run.wall, Math.max(-SPARK.maxAim, Math.min(SPARK.maxAim, angle)), s); };

    /** The shot is over: its share goes to the block, and what it did to the wall stays. */
    function bank(shot) {
      const share = run.spark?.share ?? 1;
      const gain = Math.round(shot.score * share);
      run.total += gain;
      run.bestShot = Math.max(run.bestShot, gain - Math.round(shot.known * share)); // of the spark, not of the answer
      run.bestCombo = Math.max(run.bestCombo, shot.bestCombo);
      run.spark = null;
      if (run.chain) run.earned = shot.bestCombo >= run.chain.gold ? 'gold' : shot.bestCombo >= run.chain.bulb ? 'card' : 'dead';
      run.fired += 1;
      shot.board.forEach((kind, i) => { board[i] = kind; });
      out.clear();
      for (const i of shot.out) out.add(i);
      if (shot.bossHits && run.boss?.id === 'fridge') frost.clear();
      freeze();
      if (shot.paid) run.stored = 0; else if (board.includes('battery')) run.stored += Math.round(gain * (plus.has('battery') ? 0.2 : 0.1) * (run.pairs.has('bank') ? 2 : 1));
      if (run.last) return { gain, share, met: false };
      const b = run.block;
      const before = b.power;
      b.power += Math.min(gain, run.atMost);
      if (run.boss) run.boss.shot = true;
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
      boss.shot = false;
      boss.angry = run.block.power >= run.block.need * ANGRY_AT;
      if (kind.walks) { // away from the wall that is near, so that he does not turn round at once
        const x = Math.round(WALK.from + rng() * (WALK.to - WALK.from));
        const toss = rng() < 0.5 ? 1 : -1;
        Object.assign(boss, { x, y: WALK.y, way: x < WALK.from + 60 ? 1 : x > WALK.to - 60 ? -1 : toss });
      }
      else {
        let best;
        if (kind.rows) {
          best = shuffled(SPOTS.map((_, i) => i).filter((i) => i !== boss.spot && board[i] === 'plain' && SPOTS[i].row >= kind.rows[0] && SPOTS[i].row <= kind.rows[1] && SPOTS[i].x > 36 && SPOTS[i].x < 264 && !boss.loot.some((l) => l.spot === i)));
          // a large one hangs where it hides as little as possible
          const hides = (i) => things().filter((j) => isBehind({ ...boss, ...SPOTS[i], spot: i }, j)).length;
          if (kind.final) best = best.map((i) => [hides(i), i]).sort((p, q) => p[0] - q[0]).map(([, i]) => i);
        } else { // a moth goes to where it is brightest: among the bulbs with the most others beside them, never the same one twice
          const there = things(isCard);
          const light = (i) => BESIDE[i].filter((j) => there.includes(j)).length;
          best = shuffled(there.filter((i) => i !== boss.spot)).sort((p, q) => light(q) - light(p)).slice(0, 3);
          if (rng() < 0.5) best.reverse();
        }
        boss.spot = best[0] ?? boss.spot ?? 26;
        [boss.x, boss.y] = [SPOTS[boss.spot].x, SPOTS[boss.spot].y];
        boss.behind = SPOTS.map((_, i) => i).filter((i) => isBehind(boss, i));
      }
      const far = (i) => Math.hypot(SPOTS[i].x - boss.x, SPOTS[i].y - boss.y);
      const seen = things().filter((i) => boss.id === 'moth' || !boss.behind?.includes(i));
      const close = [...seen].sort((p, q) => far(p) - far(q));
      const mixed = shuffled(seen);
      const more = boss.angry ? 1 : 0;
      /** So many of a list, with an appliance first when there is one. */
      const with_ = (list, n) => { const one = list.find((i) => isGadget(board[i])); return (one === undefined ? list : [one, ...list.filter((i) => i !== one)]).slice(0, n); };
      const after = {
        raccoon: () => close.slice(0, 1 + more), // whatever is within reach
        fridge: () => mixed.slice(0, 2 + more),
        moth: () => [boss.spot, ...BESIDE[boss.spot]].filter((i) => seen.includes(i) && isCard(board[i])).slice(0, 1 + more),
        moon: () => with_(close, 2 + more),
        sheep: () => with_(mixed, 2 + more),
        kip: () => [...close.filter((i) => isGadget(board[i])), ...close.filter((i) => isCard(board[i]))].slice(0, 1 + more), // where a plug is: a bulb only when there is no appliance
      }[boss.id]();
      boss.marked = after.slice(0, Math.max(0, kind.most - (boss.id === 'moth' ? boss.eaten : boss.id === 'fridge' ? frost.size : held())));
    }
    function arrive() { const { boss: id } = run.block; run.boss = id ? { id, x: 0, y: 0, r: BOSSES[id].r, half: BOSSES[id].half || [0, 0], spot: null, behind: [], marked: [], loot: [], eaten: 0, hit: false, shot: false, angry: false } : null; if (run.boss) lurk(); return run.boss; }
    /** It goes. A final one gives back what it took; what a raccoon still has, he keeps. */
    function leave() {
      for (const { spot, kind } of run.boss?.loot || []) if (BOSSES[run.boss.id].final) board[spot] = kind; else forget(spot);
      out.clear();
      freeze();
      run.boss = null;
    }
    /**
     * The end of a turn. { id, spots, kinds, stopped, drain }: what it did to what is on which spots, or that a hit stopped it, and the
     * light that a final one has taken. null without a boss, and after the last spark of a block. In a turn
     * without a spark (a missed card) it does nothing: not knowing something costs no more here than anywhere else.
     */
    function trick() {
      const { boss } = run;
      if (!boss || run.turn >= run.block.turns - 1) return null;
      const did = { id: boss.id, stopped: boss.hit, spots: [], kinds: [], drain: 0 };
      if (boss.shot && !boss.hit) {
        did.spots = boss.marked.filter((i) => isThing(board[i]) && !out.has(i));
        did.kinds = did.spots.map((i) => board[i]);
        for (const i of did.spots) {
          if (boss.id === 'moth') { board[i] = 'plain'; boss.eaten += 1; forget(i); }
          else if (BOSSES[boss.id].holds) { boss.loot.push({ spot: i, kind: board[i] }); board[i] = 'plain'; }
          else { out.add(i); if (boss.id === 'fridge') frost.add(i); }
        }
        did.drain = drained(held());
        run.block.power -= did.drain;
      }
      return did;
    }

    /**
     * One card is done with. True when that was the block's last. A final boss that is still there then cuts a fuse: as long as
     * another one is whole, that buys one more turn (run.burnt says so).
     */
    function endTurn() {
      run.turn += 1;
      run.entry = null;
      run.burnt = run.turn >= run.block.turns && run.fuses > 1 && Boolean(run.boss && BOSSES[run.boss.id].final);
      if (run.burnt) { run.fuses -= 1; run.block.turns += 1; }
      const over = run.turn >= run.block.turns;
      if (run.boss && !over) lurk();
      return over;
    }
    /** A turn that a fuse has bought, when no card is left to ask: the spark is free. False when this is not one. */
    function freeSpark() {
      if (run.last || !run.burnt) return false;
      run.spark = { sparks: 1, share: 1, known: 0 };
      return true;
    }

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
     * appliances, and only better ones. What would complete a pair comes up more often than anything else.
     */
    function offer({ better = false, tools: withTool = !better } = {}) {
      const likely = rng() < 0.7;
      const matching = (list) => (likely ? [...list.filter(partner), ...list.filter((id) => !partner(id))] : list);
      const fresh_ = matching(shuffled(GADGET_IDS.filter((id) => !has(id))));
      const mine = shuffled(GADGET_IDS.filter((id) => board.includes(id) && !plus.has(id)));
      const boxed = matching(shuffled(TOOL_IDS.filter((id) => !tools.has(id) && (id !== 'hammer' || blocks.some((b) => b.boss && !b.over)))));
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
        v: SAVE_V, strength, length, factor, board, out: [...out], frost: [...frost], plus: [...plus], tools: [...tools], blocks, boss: run.boss, stored: run.stored, streak: run.streak, earned: run.earned, fired: run.fired, spare: run.spare,
        fuses: run.fuses, at: run.at, turn: run.turn, asked: run.asked, total: run.total, bestShot: run.bestShot, bestCombo: run.bestCombo, beaten: run.beaten, burnt: run.burnt,
        owed: run.owed, spark: run.spark, entry: no(run.entry), last: run.last ? run.last.map(no) : null,
        fresh: fresh.map((c) => c.id), returning: returning.map((r) => ({ no: no(r.entry), at: r.at })),
        entries: run.entries.map(({ card, ...e }) => ({ ...e, id: card.id })),
      });
    }
    if (saved) {
      const byId = new Map(cards.map((c) => [c.id, c]));
      const { v: _v, out: wasOut, frost: wasFrost = [], plus: wasPlus, tools: wasTools, board: was, blocks: nights, entry, last, fresh: rest, returning: back, entries, ...plainly } = structuredClone(saved);
      was.forEach((kind, i) => { board[i] = kind; });
      blocks.splice(0, blocks.length, ...nights);
      for (const i of wasOut) out.add(i);
      for (const i of wasFrost) frost.add(i);
      for (const id of wasPlus) plus.add(id);
      for (const id of wasTools) tools.add(id);
      Object.assign(run, plainly);
      if (run.boss) run.boss = { half: [0, 0], behind: [run.boss.spot], eaten: 0, ...run.boss }; // a night from before the bosses had a size
      // A card that was deleted since then is not asked again; what it left on the wall stays there.
      const kept = entries.map(({ id, ...e }) => ({ ...e, card: byId.get(id) || { id, name: 'A card that is gone', front: '', back: '', gone: true } }));
      run.entries.push(...kept);
      run.entry = kept[entry] || null;
      run.last = last ? last.map((i) => kept[i]).filter((e) => !e.card.gone) : null;
      fresh.splice(0, fresh.length, ...rest.map((id) => byId.get(id)).filter(Boolean));
      returning.push(...back.map((r) => ({ entry: kept[r.no], at: r.at })).filter((r) => !r.entry.card.gone));
    }
    return Object.assign(run, { ask, drop, cutShort, rate, place, canLift, move, fire, bank, partner, arrive, trick, freeSpark, endTurn, endBlock, nextBlock, offer, take, lastLight, finish, tally, free, save });
  }

  const api = { BOARD, SPARK, PEG_R, SPOTS, BESIDE, AROUND, GADGETS, GADGET_IDS, TOOLS, TOOL_IDS, PAIRS, PAIR_IDS, FINDS, isPair, pairsOf, BOSSES, BOSS_IDS, FIRST_BOSSES, FINAL_BOSSES, PULL, WALK, AT_MOST, DRAIN, KNOWN, CHAINS, STRENGTHS, LENGTHS, TWISTS, PER_BLOCK, NEEDS, FUSES, DEAD_ROW, SPEAKER, SPEAKER_PLUS, FAN, FAN_PLUS, STARTERS, SAVE_V, isCard, isGadget, isTool, isThing, isFairy, isBehind, walkTo, worthOf, told, createShot, aimPath, deckFactor, planNight, createRun };
  parts.bounceRules = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
