// Bounce Back: the game. It takes a run (study/bounceRules.js) from one step to the next, shows each step with the
// painter (study/bounceView.js) and keeps the clock of everything that is not a rule: how long a hit holds, how a number
// climbs, when Kip says something. Nothing here is timed but the watching. After every step it hands the run over to be kept
// (onKeep), so that it can go on another day from the same step.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp, pickOne, rnd } = parts.kipPixel;
  const { wrap, draw, width } = parts.text;
  const { tint, pool } = parts.fx;
  const { pic } = parts.images;
  const { registerGame } = parts.registry;
  const { createRun, aimPath, SPOTS, SPARK, BOARD, GADGETS, PAIRS, BOSSES, TWISTS, WALK, isGadget, isCard, isTool, isThing, worthOf, told } = parts.bounceRules;
  const { createBounceView, layout, PICTURES, COLORS } = parts.bounceView;
  const { createSkyline } = parts.skyline;
  const { LINES, LINE_FACE } = parts.bounceLines;
  const { FLOOR, BODY } = parts.kipSprite;
  const { drawBossFace, FACES: TOUGH } = parts.bossFace;
  const scenes = parts.bounceScenes;

  const LOCK_MS = 250; // after the sheet leaves, and after a bulb is down: a second press does nothing
  const CHARGE_MS = 230;
  const SETTLE_MS = 520;
  const NAME_AFTER_MS = 320; // the pointer rests this long on a bulb before its name shows
  const NAME_AIMING_MS = 1000; // and while aiming, where it would lie over the bulbs, longer
  const LIGHTS_UP_MS = 300; // what an answer does to the board waits until the lights are up again
  const TURN_SPEED = { fast: 1.1, fine: 0.16 }; // radians a second
  const TAP = { fast: 0.03, fine: 0.006 };
  const FAN = SPARK.fan;
  const DIM_MS = 260; // the lights go down for a question, and come up again
  const DIM_STEPS = 5;
  const CHAIN_STEP_MS = 62; // what a cord or a doorbell sets off goes one after another
  const TRICK_MS = 1050;
  const TIP_MS = 350; // a tip stays at least this long
  // The hit that brings a block its light is seen coming: time slows down and the view goes closer.
  const SLOW = { before: 0.42, speed: 0.3, in: 160, out: 90 };
  const CLOSE = 0.85; // a block that got this far and no further was close
  // Kip as the boss: for a question he is in his corner, and for the rest of the turn under the wall, where sparks can land on him.
  const UNDER = ['verdict', 'place', 'aim', 'charge', 'fly', 'settle', 'trick'];
  // He acts the tough one all that time, whatever he feels: his usual faces, and what is left of them in the role.
  const ROLE = { rest: 'tough', paint: drawBossFace, as: { ...Object.fromEntries(Object.keys(TOUGH).map((id) => [id, id])), think: 'tough', focus: 'growl', wow: 'growl', gasp: 'growl', ow: 'growl', happy: 'hit', whee: 'hit', star: 'hit', smile: 'hit', proud: 'hit', shiny: 'hit', snug: 'grin', cheeky: 'grin', wink: 'grin', love: 'soft' } };
  const MELTS = { ...ROLE, rest: 'soft', as: {} }; // and when he is full
  const MELT_MS = 1600;
  const SLIP = { every: 9000, for: 1300 }; // while he is nearly empty it shows now and then
  // What he says in that role instead of his usual lines.
  const AS_BOSS = { miss: 'kipMiss', burnt: 'kipBurnt', selfMiss: 'kipMiss', partly: 'kipMiss', dud: 'kipDud', short: 'kipDud', chain: 'kipHit', huge: 'kipHit' };
  const BARE_LINES = { start: 'startBare', lost: 'lostBare', lastNone: 'lastSpark', gold: 'goldBare', goldFirst: 'goldBare' }; // where his usual ones are about cards
  const HOP_MS = 420;
  const FEET = Math.round(FLOOR - BODY.y - BODY.h / 2); // from his middle down to the ground
  // What each boss does, in a word and in colours, and what a hit undoes. back: a thing's first touch after that.
  const DOES = {
    raccoon: { took: 'STOLEN', kept: 'HE KEEPS IT!', freed: 'DROPPED!', back: 'AWAKE', note: 'OUT. THE FIRST HIT WAKES IT.', bits: ['#ffd970', '#ee8130', '#7a4a3a'], takes: 'steal', wakes: 'night' },
    fridge: { took: 'FROZEN', freed: 'THE ICE IS OFF!', back: 'FREE', kept: 'THE ICE STAYS', note: 'FROZEN. THE FIRST HIT OF A SPARK ONLY BREAKS THE ICE.', bits: ['#ffffff', '#bfe4ef', '#7ab4d0'], takes: 'freeze', wakes: 'crack' },
    moth: { took: 'EATEN', freed: 'LIGHTS BACK!', back: 'AWAKE', note: 'OUT. THE FIRST HIT WAKES IT.', bits: ['#ffd970', '#ee8130', '#7a4a3a'], takes: 'eat', wakes: 'night' },
    moon: { took: 'IN ORBIT', freed: 'SHE LETS GO!', back: 'AWAKE', note: 'OUT. THE FIRST HIT WAKES IT.', bits: ['#ffffff', '#fff3c4', '#7ab4d0'], takes: 'orbit', wakes: 'night' },
    sheep: { took: 'ASLEEP', freed: 'ALL AWAKE!', back: 'AWAKE', note: 'ASLEEP. THE FIRST HIT WAKES IT: COMBO +1.', bits: ['#ffffff', '#bfe4ef', '#f5a3d4'], takes: 'yawn', wakes: 'dream' },
    kip: { took: 'UNPLUGGED', freed: 'PLUGGED IN!', back: 'PLUGGED IN', note: 'UNPLUGGED. THE FIRST HIT PLUGS IT IN.', bits: ['#c4fbe0', '#45ceb4', '#ffd970'], takes: 'unplug', wakes: 'plug' },
  };
  // Where each part of a turn counts in the times at the end
  const TIME_OF = { ask: 'ask', place: 'place', pick: 'place', arrange: 'place', aim: 'aim', tip: null };
  const STEP_OF = { ask: 0, place: 1, aim: 2, charge: 2 }; // of the three steps of a turn
  const NAV = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  const PRESS = ['Enter', 'NumpadEnter', 'Space'];

  /**
   * cards: the deck, in the order it is asked. saved: what onKeep was given, to go on from there. sheet: where questions are
   * shown. tips: { seen(id), mark(id) }. met.mark(ids): what has turned up, for the book (How to Play). setButtons(list, focus) puts buttons on the screen. onKeep(data) is told after every step.
   */
  function create({ screen, actor, audio, prefs, fx, sheet, cards, saved = null, tips, met = { has: () => true, mark() {} }, setButtons, onScore, onFinish, onKeep }) {
    const skyline = createSkyline({ onLight: () => audio.windows() });
    const view = createBounceView({ skyline });
    const bare = Boolean(prefs.bare); // a night without cards
    const run = createRun(cards, { strength: prefs.strength, length: prefs.length, bare, saved: saved?.run });
    // A short run shares the whole city out, so that a won one lights all of it: of three blocks the first and the last have two parts.
    const from = (i) => Math.round((i * 5) / run.blocks.length);
    const streets = run.blocks.map((_, i) => [0, 1, 2, 3, 4].slice(from(i), from(i + 1)));
    const unmet = (id) => !met.has(id); // a boss nobody has seen yet is not given away
    let secret = run.blocks.map((b) => b.boss).filter((id) => id && id !== run.boss?.id && unmet(id));
    met.mark([...run.board.filter((id) => id && !isCard(id)), ...run.tools, run.boss?.id].filter(Boolean));
    const turnsInAll = run.blocks.reduce((n, b) => n + b.turns, 0);

    let phase = 'start';
    let age = 0; // ms in this phase
    let clock = 0;
    let lock = 0;
    let gone = false;
    let asked = saved?.asked || 0;
    let shots = saved?.shots || 0;
    const later = []; // { in, fn }: things that happen in a moment
    const spent = { ask: 0, place: 0, aim: 0, watch: 0, ...saved?.spent };
    const reviews = { saved: 0, failed: 0, ...saved?.reviews };
    const spoken = new Set(); // lines that are only for the first time

    let kept = null; // the step the run goes on from, if it is closed now: { step, ... }
    let after = null; // the step that comes once the thing in hand is on the wall
    let tip = null; // { id, spot(), then }
    let arrival = null; // the boss that is coming up behind the wall
    let cursor = 18; // the spot the keys are on
    let byKeys = false; // whether keys or the pointer moved last
    let lifted = null; // between blocks: the spot whose thing is in hand
    let angle = 0.3;
    let path = null; // { angle, main, sides }
    const held = new Set();
    let shot = null;
    let flight = null; // { score, before, share, hold, acc, fast, met, meetAt, cheer, steps, waiting }
    let slow = 0; // how far time has slowed down: 0 to 1
    let slowAt = [150, 120]; // the place it happens at
    let dim = 0; // how far the lights are down: 0 to 1
    let flyer = null; // the number on its way to the score
    let strip = null; // { big, small, color, age, ms }
    let pickItems = [];
    let loot = null; // the boss that left the three finds
    let rest = { spot: null, ms: 0 }; // what the pointer rests on
    let lastCount = saved?.lastCount || 0; // cards in the last light
    let under = 0; // how far Kip is on his way under the wall: 0 in his corner, 1 there
    let kipX = BOARD.w / 2; // where he is there
    let melt = 0; // ms the tough one still takes to be Kip again
    let slip = SLIP.every;
    let ending = null; // { board, tally, won, lit, ready, city }: what is left when the run is over

    // ---------------------------------------------------------------- small tools
    const wait = (ms, fn) => later.push({ in: ms, fn });
    function runLater(dt) {
      for (const it of [...later]) { it.in -= dt; if (it.in <= 0) { later.splice(later.indexOf(it), 1); if (!gone) it.fn(); } }
    }
    /** On to the next step. What the pointer happens to be on by then is not a question: it has to move first. */
    function go(next) { phase = next; age = 0; rest = { spot: null, ms: 0, from: [screen.pointer.x, screen.pointer.y] }; }
    const at = () => layout(screen);
    const spotXY = (spot) => { const a = at(); return [a.board.x + SPOTS[spot].x, a.board.y + SPOTS[spot].y]; };
    const entryAt = (spot) => run.entries.find((e) => e.spot === spot) || null;
    const headline = (big, { small = '', color = COLORS.text, ms = 1600 } = {}) => { strip = { big, small, color, age: 0, ms }; };
    /** Kip speaks, and pulls the face that goes with it. once: a line for the first time only. */
    function kip(said, { ms = 3000, once = false, hop = 0 } = {}) {
      const key = (kipIsBoss() && AS_BOSS[said]) || (bare && BARE_LINES[said]) || said;
      if (once) { if (spoken.has(key)) return false; spoken.add(key); }
      actor.say(pickOne(LINES[key]), ms);
      if (actor.line) actor.line.rows = wrap(actor.line.text, 74); // his bubble stays beside the board
      if (LINE_FACE[key]) actor.feel(LINE_FACE[key], Math.min(ms, 2200));
      if (hop) actor.hop(hop);
      return true;
    }
    const boardMix = () => (run.boss ? 'boss' : run.last || run.block.power >= run.block.need ? 'lit' : 'board');
    /** The step the run would go on from. Whatever is only shown is played again then, and ends the same way. */
    function keep(step, more = {}) { kept = { step, ...more }; store(); }
    function store() { onKeep({ run: run.save(), asked, shots, lastCount, spent: { ...spent }, reviews: { ...reviews }, ...kept }); }
    /** Shows a tip, the first time; then goes on. spot: what it is about, as a rectangle on the board. */
    function teach(id, spot, then) {
      if (tips.seen(id)) { then(); return; }
      tips.mark(id);
      go('tip');
      tip = { id, spot, then };
      audio.reveal();
      screen.announce(`${parts.bounceLines.TIPS[id].title}. ${parts.bounceLines.TIPS[id].text} Press Enter to go on.`);
    }
    function closeTip() {
      if (age < TIP_MS) return;
      const { then } = tip;
      tip = null;
      lock = LOCK_MS;
      audio.select();
      then();
    }
    // ---------------------------------------------------------------- Kip, when he is the boss himself
    /** He is, until he is full: from then on he is back in his corner, even while the shot goes on. */
    const kipIsBoss = () => run.boss?.id === 'kip' && !(shot && !shot.boss);
    /** The faces he pulls: the tough ones from the moment he comes up as the boss until he is full. */
    function act(dt) {
      if (melt > 0) { if ((melt -= dt) > 0) return; actor.play(null); actor.feel('star', 1800); }
      const tough = kipIsBoss() || (phase === 'meet' && arrival === 'kip');
      actor.play(tough ? ROLE : null);
      if (!tough || run.boss?.angry || (slip -= dt) > 0) return;
      slip = SLIP.every;
      if (phase === 'ask' || phase === 'aim') actor.feel('low', SLIP.for);
    }
    /** Something runs the launcher for him in the block in which he is the boss. */
    const standIn = () => under > 0 || (!ending && !run.last && run.block.boss === 'kip' && !run.block.over && Boolean(run.boss));
    function stroll(dt) {
      const go_ = phase === 'tip' ? under > 0.5 : kipIsBoss() && UNDER.includes(phase);
      under = still() ? Number(go_) : clamp(under + (go_ ? dt : -dt) / HOP_MS, 0, 1);
      view.stand = standIn();
      if (!run.boss || run.boss.id !== 'kip') return;
      if (shot?.boss) kipX = shot.boss.x;
      else if (!under) kipX = run.boss.x;
      else if (['place', 'aim', 'charge'].includes(phase)) kipX += clamp(run.boss.x - kipX, -dt * 0.5, dt * 0.5);
    }
    /** Where he stands on the screen: his feet. */
    function kipFeet(a) {
      const v = under * under * (3 - 2 * under);
      const to = [a.board.x + kipX, a.board.y + WALK.y + FEET];
      const step = shot?.boss && !still() ? Math.round(Math.abs(Math.sin(kipX / 7)) * -2) : 0;
      return [a.kip.x + (to[0] - a.kip.x) * v, a.kip.y + (to[1] - a.kip.y) * v - Math.sin(v * Math.PI) * 34 + step];
    }

    const onBoard = (x, y, w, h) => () => { const { board: b } = at(); return { x: b.x + x, y: b.y + y, w, h }; };
    const onMeter = (x, y, w, h) => () => { const { meter: m } = at(); return { x: m.x + x, y: m.y + y, w, h }; };
    const round = (spot, r) => onBoard(SPOTS[spot].x - r, SPOTS[spot].y - r, r * 2, r * 2);
    const nearestFree = (x, y) => run.free().reduce((best, i) => { const d = Math.hypot(SPOTS[i].x - x, SPOTS[i].y - y); return best === null || d < best[1] ? [i, d] : best; }, null)?.[0] ?? null;

    // ---------------------------------------------------------------- the question
    /** again: the card that was open when the run was left. */
    function ask({ again = false } = {}) {
      const entry = again && run.entry ? run.entry : run.ask();
      if (!entry) { if (run.last) lastSpark(); else if (run.freeSpark()) aim(); else { run.cutShort(); endBlock(); } return; }
      go('ask');
      if (!again) asked += 1;
      keep('ask');
      if (bare) { answered(entry, { verdict: 'right', heard: true }); return; }
      audio.mix(run.boss ? 'bossAsk' : 'question', 0.18);
      actor.hush();
      actor.mood('think');
      const left = run.last ? run.last.length : 0;
      sheet.ask({ card: entry.card, number: run.last ? lastCount - left : asked, of: run.last ? lastCount : turnsInAll, back: entry.back, last: Boolean(run.last), marked: (verdict, result) => { actor.feel({ right: 'happy', partly: 'smile', missed: 'side' }[verdict], 1500); if (result) keep('marked', { result }); } }).then((result) => {
        if (gone) return;
        if (!result.broken) { count(result.saved); answered(entry, result); return; }
        run.drop(); // its type is gone, or it breaks: the next card takes its place
        asked -= 1;
        ask();
      });
    }

    /** A review that PolyKit has taken in counts; one that failed is said. */
    function count(done) {
      if (done === null || done === undefined) return;
      Promise.resolve(done).then((ok) => {
        reviews[ok ? 'saved' : 'failed'] += 1;
        if (gone) return;
        if (!ok) { strip = { big: 'THAT REVIEW WAS NOT SAVED', small: 'POLYKIT WILL ASK THE CARD AGAIN ANOTHER DAY', color: '#ff8470', age: 0, ms: 3200 }; screen.announce('That review was not saved.'); }
        if (kept) store();
      });
    }

    function answered(entry, result) {
      lock = LOCK_MS;
      const { card } = entry;
      const did = run.rate(result);
      actor.mood('calm');
      audio.mix(boardMix(), 0.25);
      // The panel has played its sound already when it marked the card. A wrong answer makes no sound.
      if (result.heard) lock = LOCK_MS; else if (result.verdict === 'right') audio.right(); else if (result.verdict === 'partly') audio.partly();
      if (did.dead) {
        view.put(did.spot, LIGHTS_UP_MS);
        wait(LIGHTS_UP_MS, () => {
          const [x, y] = spotXY(did.spot);
          fx.burst(x, y, 9, { colors: ['#7a4a3a', '#a84f28', '#4585ad'], speed: 42, up: 16, gravity: 140, life: 480 });
          wordOver(x, y - 15, bare ? 'THE CHAIN WAS TOO SHORT' : 'IT COMES BACK LATER', { size: 's', color: '#ffb091', life: 1300, rise: 5 });
        });
      }
      const again = entry.back && entry.missed; // it was back, and is missed once more: say that this is not the end of it
      if (again && entry.spot !== null) wait(LIGHTS_UP_MS, () => { const [x, y] = spotXY(entry.spot); view.hit(entry.spot); wordOver(x, y - 15, run.last ? 'STILL DARK' : 'ONE MORE TRY AT THE END', { size: 's', color: '#ffb091', life: 1500, rise: 5 }); });
      if (did.gold) { view.put(did.spot, LIGHTS_UP_MS, 'dead'); wait(LIGHTS_UP_MS, () => turnGold(did.spot)); }
      if (bare && did.dead) { actor.feel('side', 900); if (Math.random() < 0.6) wait(350, () => kip('short')); }
      if (did.peg === 'gold') { audio.turnGold(); kip('gold', { hop: 110 }); }
      if (result.verdict === 'missed') {
        if (result.self) { if (Math.random() < 0.6) kip('selfMiss'); } else if (!kip('firstMiss', { once: true, ms: 4200 })) { actor.feel('side', 900); if (Math.random() < 0.7) wait(350, () => kip('miss')); }
      } else if (result.verdict === 'partly') kip('partly', { ms: 2200 });
      else if (did.gold) { if (!kip('goldFirst', { once: true, hop: 110 })) kip('gold', { hop: 110 }); }
      else if (card.heavy && did.sparks > 1) kip('heavy', { hop: 90 });
      else if (did.peg && !bare && !kip('firstPeg', { once: true, ms: 4200 })) actor.feel(pickOne(['happy', 'smile', 'proud', 'shiny']), 1200);

      if (did.dead && !bare && !tips.seen('broken')) { go('verdict'); keep(run.spark ? 'aim' : 'endTurn'); wait(LIGHTS_UP_MS + 700, () => teach('broken', round(did.spot, 15), run.spark ? aim : endTurn)); return; }
      if (did.peg) { hold('turn'); return; }
      if (run.spark) { aim(); return; }
      go('verdict');
      keep('endTurn');
      wait(LIGHTS_UP_MS + (did.gold ? 560 : did.dead || again ? 720 : 300), endTurn);
    }

    /** What a pair does is said, once in a shot. */
    function pairWord(e, x, y) {
      if (flight.pairs?.has(e.pair)) return;
      flight.pairs = (flight.pairs || new Set()).add(e.pair);
      wordOver(x, y - 32, PAIRS[e.pair].name.toUpperCase(), { color: '#45ceb4', life: 1200, rise: 8 });
    }
    /** Words over a spot, kept inside the wall. */
    function wordOver(x, y, text, o) {
      const { x: left } = at().board;
      const half = width(text, o.size) / 2 + 2;
      fx.word(clamp(x, left + half, left + BOARD.w - half), y, text, { edge: COLORS.edge, ...o });
    }

    function turnGold(spot) {
      const [x, y] = spotXY(spot);
      view.put(spot);
      audio.turnGold();
      fx.burst(x, y, 26, { colors: ['#fff3c4', '#ffd970', '#ffb340'], speed: 95, up: 20, gravity: 150, life: 720 });
      fx.word(x, y - 14, bare ? 'MENDED' : 'WON BACK', { color: '#ffd970', edge: COLORS.edge, life: 1200 });
    }

    // ---------------------------------------------------------------- putting something down
    /** What comes after something is on the wall. */
    // second: the other find after a block. pairs: whatever came to the wall or into the toolbox may have made one.
    const NEXT = { turn: () => (run.spark ? aim() : endTurn()), ask: () => ask(), second: () => { if (!offer('arrange')) arrange(); }, arrange };
    const paired = new Set(run.pairs); // the pairs that have been announced
    /** Goes on with `next`; first a pair that has just been completed is shown. */
    function onward(next) {
      const id = [...run.pairs].find((one) => !paired.has(one));
      if (!id) { NEXT[next](); return; }
      paired.add(id);
      met.mark([id]);
      go('verdict');
      keep(next);
      const { of, name, about } = PAIRS[id];
      for (const thing of of) {
        const [x, y] = isTool(thing) ? scenes.toolAt(at(), [...run.tools].indexOf(thing)).map((v) => v + 9) : spotXY(run.board.indexOf(thing));
        if (!isTool(thing)) view.hit(run.board.indexOf(thing));
        fx.burst(x, y, 26, { colors: ['#ffffff', '#c4fbe0', '#45ceb4', '#ffd970'], speed: 105, up: 24, gravity: 130, life: 820 });
      }
      audio.turnGold();
      headline(`${name.toUpperCase()}!`, { small: about.toUpperCase(), color: '#45ceb4', ms: 2100 });
      screen.announce(`A pair: ${name}. ${about}.`);
      kip('pair', { ms: 2600, hop: 110 });
      wait(1500, () => onward(next));
    }
    /** Something is in hand: it goes on a free spot, and the step `next` comes after that. */
    function hold(next) {
      const kind = run.owed;
      keep('place', { next });
      if (kind === 'card' && !tips.seen('place')) { teach('place', onBoard(4, 42, BOARD.w - 8, 176), () => hold(next)); return; }
      go('place');
      after = next;
      const near = run.free();
      if (board()[cursor] !== 'plain') cursor = nearestFree(SPOTS[cursor].x, SPOTS[cursor].y) ?? near[0];
      if (!byKeys && screen.pointer.inside) followPointer();
      if (isGadget(kind)) fx.word(...above(at().kip), GADGETS[kind].name.toUpperCase(), { color: '#ffd970', edge: COLORS.edge, life: 1600, rise: 8 });
    }
    const above = (k) => [k.x, k.y - 92];
    const board = () => run.board;

    function putDown(spot) {
      if (spot === null || !run.place(spot)) { audio.back(); return; }
      const [x, y] = spotXY(spot);
      cursor = spot;
      view.put(spot);
      audio.put();
      fx.burst(x, y + 6, 9, { colors: ['#fff3c4', '#ffb340', '#4585ad'], speed: 46, up: 12, gravity: 160, life: 340 });
      lock = LOCK_MS;
      const next = after;
      after = null;
      onward(next);
    }

    // ---------------------------------------------------------------- aim and fire
    function aim() {
      keep('aim');
      if (!tips.seen('aim')) { teach('aim', onBoard(96, -4, 108, 112), aim); return; }
      go('aim');
      path = null;
      view.setShot(0);
      view.setCombo(run.combo);
      held.clear();
      if (!byKeys && screen.pointer.inside) followPointer();
      kip('firstAim', { once: true, ms: 3800 });
    }
    function setAngle(v, { quiet = false } = {}) {
      const next = clamp(v, -SPARK.maxAim, SPARK.maxAim);
      if (!quiet && Math.floor(next / 0.1) !== Math.floor(angle / 0.1)) audio.turn();
      angle = next;
    }
    function aimLines() {
      if (path?.angle === angle) return path;
      const n = run.spark?.sparks || 1;
      const { wall } = run;
      const { known = 0, share = 1 } = run.spark || {};
      const ways = Array.from({ length: n }, (_, i) => angle + (i - (n - 1) / 2) * FAN);
      const [middle] = ways.splice(Math.floor((n - 1) / 2), 1);
      path = { angle, main: aimPath(wall, middle, { hits: run.tools.has('level') ? 3 : 1, known, share }), sides: ways.map((way) => aimPath(wall, way, { known, share })) };
      return path;
    }

    /** When this shot will bring the block its light, in seconds from now; null when it does not. The same shot always flies the same way. */
    function foresee() {
      const goal = run.last ? 0 : run.block.need - run.block.power;
      if (goal <= 0 || goal > run.atMost) return null;
      const probe = run.fire(angle);
      while (!probe.done) { probe.step(); if (Math.round(probe.score * probe.share) >= goal) return probe.time; }
      return null;
    }

    function fire() {
      go('charge');
      keep('fly', { angle });
      held.clear();
      shots += 1;
      audio.charge();
      actor.feel('focus', CHARGE_MS + 200);
      wait(CHARGE_MS, () => {
        view.charge = null;
        shot = run.fire(angle);
        if (kipIsBoss()) under = 1;
        flight = { score: shot.known, told: 0, before: run.last ? 0 : run.block.power, share: run.spark?.share ?? 1, most: run.last ? Infinity : run.atMost, hold: 0, acc: 0, fast: false, met: run.last ? true : run.block.power >= run.block.need, meetAt: foresee(), cheer: 0, steps: [], waiting: 0 };
        view.recoil();
        audio.fire();
        fx.shake(1.2);
        const a = at();
        fx.burst(a.board.x + SPARK.from.x + Math.sin(angle) * 20, a.board.y + SPARK.from.y + Math.cos(angle) * 20, 12, { colors: ['#ffffff', '#ffd970', '#ee8130'], speed: 120, gravity: 60, life: 260, spread: 1, angle: Math.PI / 2 - angle });
        actor.feel('wow', 700);
        go('fly');
        if (shot.known) answerCounts(Math.round(shot.known * flight.share));
      });
    }

    /** An answer is worth something by itself: it is in the tube before the spark has hit anything, and a boss feels it. The shot's own number starts at nothing. */
    function answerCounts(n) {
      flight.told = n;
      onScore(run.total + n);
      const { meter: m } = at();
      if (run.boss) {
        const [x, y] = bossXY();
        view.foeDo('hurt', 260);
        fx.word(x, y - (BOSSES[run.boss.id].final ? 54 : 46), `ANSWER ${kipIsBoss() ? '+' : '-'}${n}`, { color: '#c4fbe0', edge: COLORS.edge, life: 1000, rise: 12 });
        fx.burst(x, y, 10, { colors: ['#ffffff', '#c4fbe0', '#45ceb4'], speed: 80, gravity: 120, life: 380 });
      } else fx.word(m.x + 36, m.y - 6, `ANSWER +${n}`, { color: '#c4fbe0', edge: COLORS.edge, life: 1100, rise: 8 });
      light();
    }
    /** Where the boss is on the screen. */
    function bossXY() { const a = at(); const { x, y } = shot?.boss || run.boss; return [a.board.x + (kipIsBoss() ? kipX : x), a.board.y + y]; }

    // ---------------------------------------------------------------- watching
    function fly(dt) {
      const f = flight;
      const near = f.meetAt !== null && !f.met && !f.fast && !still() && f.meetAt > 0.6 && shot.time > f.meetAt - SLOW.before;
      if (near && !f.held) { f.held = true; audio.hold(); actor.feel('gasp', 1500); }
      slow = clamp(slow + (near ? dt / SLOW.in : -dt / SLOW.out), 0, 1);
      if (near && shot.sparks.length) { const lead = shot.sparks[0]; slowAt = [lead.x, lead.y]; }
      const time = dt * (f.fast ? 2 : near ? SLOW.speed : 1);
      if (f.hold > 0) f.hold -= time;
      else {
        f.acc += time / 1000;
        while (f.acc >= SPARK.step && !shot.done && f.hold <= 0) { f.acc -= SPARK.step; for (const e of shot.step()) happened(e); }
        if (f.hold > 0) f.acc = 0;
      }
      if (shot.sparks[0]) { const a = at(); const s = shot.sparks[0]; actor.lookAt(a.board.x + s.x, a.board.y + s.y); }
      if (shot.done && !f.waiting && f.hold <= 0) settle();
    }

    let chained = 0; // how many bulbs a cord or a doorbell has set off in this very step
    function happened(e) {
      const a = at();
      const [x, y] = [a.board.x + e.x, a.board.y + e.y];
      if (e.type === 'wall') { audio.wall(); return; }
      if (e.pair && !e.by) pairWord(e, x, y);
      if (e.type === 'split') { fx.burst(x, y, 14, { colors: ['#e06bb4', '#ffb340', '#fff3c4'], speed: 90, gravity: 80, life: 380 }); fx.word(x, y - 16, 'SPLIT!', { color: '#f5a3d4', edge: COLORS.edge, life: 700 }); return; }
      if (e.type === 'mattress') {
        view.mattress(e.x);
        audio.mattress();
        flight.hold = 60;
        fx.word(x, y - 22, 'SAVED!', { color: '#bfe4ef', edge: COLORS.edge, life: 800 });
        fx.burst(x, y - 8, 12, { colors: ['#ffffff', '#7ab4d0'], speed: 80, up: 60, gravity: 200, life: 420 });
        view.hit(shot.board.indexOf('mattress'));
        return;
      }
      if (e.type === 'washed') {
        const top = [a.board.x + e.to[0], a.board.y + e.to[1]];
        audio.washer();
        view.unlight(); // every bulb counts again
        flight.hold = 150;
        for (const [bx, by, n] of [[x, y, 16], [...top, 22]]) fx.burst(bx, by, n, { colors: ['#ffffff', '#bfe4ef', '#7ab4d0', '#c4fbe0'], speed: 84, up: 10, gravity: 70, life: 620 });
        fx.word(...top, 'LIKE NEW!', { color: '#c4fbe0', edge: COLORS.edge, life: 1000 });
        return;
      }
      if (e.type === 'blown') { audio.fan(); view.hit(e.spot); view.setCombo(e.comboNow); fx.word(x, y - 14, `COMBO +${e.combo}`, { color: '#bfe4ef', edge: COLORS.edge, life: 800 }); return; }
      if (e.type === 'boss') { hitBoss(e, x, y); return; }
      if (e.type === 'beaten') { beaten(x, y); return; }
      if (e.type === 'out') {
        if (e.faded) { audio.out(); fx.burst(x, y, 10, { colors: ['#a84f28', '#ee8130'], speed: 40, gravity: 20, life: 400 }); }
        else if (!shot.sparks.length) audio.out();
        return;
      }
      if (e.by) { // set off by an appliance: one after another
        chained += 1;
        flight.waiting += 1;
        const delay = chained * CHAIN_STEP_MS;
        flight.hold = Math.max(flight.hold, delay + 40);
        wait(delay / (flight.fast ? 2 : 1), () => { flight.waiting -= 1; touched(e); });
        return;
      }
      chained = 0;
      touched(e);
    }

    function touched(e) {
      const f = flight;
      const [x, y] = spotXY(e.spot);
      if (e.pair && e.by) pairWord(e, x, y);
      view.hit(e.spot, e.by ? null : [e.x, e.y]);
      if (e.woke) { // it only gets its light back
  const does = run.frost.has(e.spot) ? DOES.fridge : DOES[run.block.boss] || DOES.moth;
        audio[does.wakes]();
        view.setCombo(e.comboNow);
        fx.burst(x, y, 14, { colors: ['#ffffff', '#bfe4ef', '#7ab4d0'], speed: 70, up: 20, gravity: 190, life: 460 });
        fx.word(x, y - 14, e.popped ? 'COMBO +1' : does.back, { color: e.popped ? '#f5a3d4' : '#bfe4ef', edge: COLORS.edge, life: 700 });
        return;
      }
      if (e.points) { f.score += e.points; view.setShot(Math.round(f.score - shot.known)); }
      view.setCombo(e.comboNow);
      const sum = e.doubled ? `${e.base / 2} X 2 X ${e.combo}` : `${e.base} X ${e.combo}`;
      if (e.kind === 'plain' && !e.fairy) {
        audio.plain(e.combo);
        fx.word(x, y - 10, `+${e.points}`, { size: 's', color: '#a9c4d4', edge: COLORS.edge, life: 420, rise: 9 });
      } else if (isCard(e.kind) || e.fairy) {
        const gold = e.kind === 'gold';
        if (e.first) {
          f.steps.push(e.comboNow - 1);
          audio.chain(e.comboNow - 1);
          if (gold) audio.gold(e.comboNow - 1);
          f.hold = Math.max(f.hold, gold ? 62 : e.points >= 80 ? 48 : 26);
          fx.burst(x, y, gold ? 20 : 11, { colors: gold ? ['#ffffff', '#ffd970', '#ffb340'] : ['#fff3c4', '#ffb340', '#ee8130'], speed: gold ? 105 : 74, gravity: 140, life: gold ? 560 : 420 });
          if (e.points >= 150) fx.shake(Math.min(4.5, 1 + e.points / 160));
        } else audio.again(e.comboNow - 1);
        if (e.points) {
          const large = e.points >= 100 && e.first;
          fx.word(x, y - (large ? 24 : 18), `+${e.points}`, { color: gold ? '#ffd970' : '#ffffff', edge: COLORS.edge, scale: large ? 2 : 1, life: e.first ? 820 : 520, rise: 12 });
          if (e.first) fx.word(x, y - 7, sum, { size: 's', color: '#ffb340', edge: COLORS.edge, life: 820, rise: 12 });
        } else fx.word(x, y - 14, 'COMBO +1', { color: '#7ab4d0', edge: COLORS.edge, life: 700 });
      } else if (e.kind === 'dead') {
        audio.dead();
        if (e.points) fx.word(x, y - 24, `+${e.points}`, { color: '#ffd970', edge: COLORS.edge, life: 800 });
        if (e.raised) fx.word(x, y - 14, `COMBO x${e.comboNow}`, { color: '#45ceb4', edge: COLORS.edge, life: 800 });
        else if (e.lost) { fx.word(x, y - 14, `COMBO x${e.comboNow}`, { color: '#ff8470', edge: COLORS.edge, life: 900 }); fx.shake(1.4); actor.feel('ow', 700); }
        fx.burst(x, y, 6, { colors: ['#4c2b2a', '#a84f28'], speed: 40, gravity: 180, life: 320 });
      } else if (e.first) appliance(e, x, y, sum);
      else audio.plain(1);
      light();
      cheer(e.comboNow);
    }

    function appliance(e, x, y, sum) {
      const say = (text, color = '#45ceb4') => fx.word(x, y - 18, text, { color, edge: COLORS.edge, life: 900 });
      flight.hold = Math.max(flight.hold, 70);
      fx.burst(x, y - 4, 12, { colors: ['#c4fbe0', '#45ceb4', '#fff3c4'], speed: 78, up: 20, gravity: 150, life: 440 });
      if (e.kind === 'toaster') { audio.toaster(); say('UP!', '#ffd970'); }
      if (e.kind === 'lava') audio.lava();
      if (e.kind === 'kettle') { audio.kettle(); say(`COMBO +${e.plus ? 6 : 3}`); }
      if (e.kind === 'cord') { audio.cord(); say('ZAP!', '#ffd970'); }
      if (e.kind === 'speaker') audio.speaker();
      if (e.kind === 'mattress') audio.plain(1);
      if (e.kind === 'surge') audio.surge();
      if (e.kind === 'fan') audio.fan();
      if (e.kind === 'night') audio.night();
      if (e.kind === 'bell') { audio.bell(); say('DING DONG!', '#ffd970'); }
      if (e.kind === 'coffee') { audio.coffee(); say(`NEXT ${e.plus ? 8 : 4} DOUBLE`, '#ffd970'); }
      if (e.kind === 'string') audio.fairy();
      if (e.kind === 'pig') {
        audio.pig(e.paid);
        if (e.points) { flight.hold = 110; fx.burst(x, y - 8, 8 + e.paid * 2, { colors: ['#fff3c4', '#ffd970', '#ffb340'], speed: 90, up: 60, gravity: 220, life: 700 }); fx.word(x, y - 26, `+${e.points}`, { color: '#ffffff', edge: COLORS.edge, life: 1100, scale: e.points >= 100 ? 2 : 1 }); fx.word(x, y - 9, `SAVED ${sum}`, { size: 's', color: '#ffb340', edge: COLORS.edge, life: 1100 }); } else say('STILL EMPTY', '#a9c4d4');
      }
      if (e.kind === 'battery') {
        audio.battery(clamp(e.points / 400, 0.1, 1));
        if (e.points) { flight.hold = 120; fx.shake(Math.min(4, 1 + e.points / 200)); fx.burst(x, y, 30, { colors: ['#ffffff', '#ffd970', '#ffb340'], speed: 130, gravity: 120, life: 620 }); fx.word(x, y - 26, `+${e.points}`, { color: '#ffffff', edge: COLORS.edge, life: 1100, scale: 2 }); fx.word(x, y - 9, `STORED ${sum}`, { size: 's', color: '#ffb340', edge: COLORS.edge, life: 1100 }); } else say('STILL EMPTY', '#a9c4d4');
      }
      if (e.kind === 'record') {
        const again = flight.steps.slice(e.plus ? -8 : -5);
        audio.record(again.length ? again : [1]);
        if (e.points) { fx.word(x, y - 26, `+${e.points}`, { color: '#ffffff', edge: COLORS.edge, life: 1100, scale: e.points >= 100 ? 2 : 1 }); fx.word(x, y - 9, `AGAIN ${sum}`, { size: 's', color: '#ffb340', edge: COLORS.edge, life: 1100 }); flight.hold = 110; }
      }
    }

    // ---------------------------------------------------------------- hitting a boss
    const HURT_MS = 420;
    function hitBoss(e, x, y) {
      const f = flight;
      const charges = run.boss.id === 'kip'; // nobody is hurt: he heads it, and gets fuller
      f.score += e.points;
      view.setShot(Math.round(f.score - shot.known));
      view.setCombo(e.comboNow);
      view.foeDo('hurt', HURT_MS);
      if (charges) { audio.header(e.comboNow); actor.shake(2.4); actor.feel(pickOne(['happy', 'whee', 'star']), 700); f.header = clock; } else { audio.bossHit(e.comboNow); if (e.first) audio.bossOuch(); }
      f.hold = Math.max(f.hold, e.first ? 110 : 60);
      fx.shake(Math.min(5, 2 + e.points / 90));
      fx.burst(x, y, 18, { colors: charges ? ['#ffffff', '#c4fbe0', '#ffd970'] : ['#ffffff', '#ff9c8c', '#d9483c'], speed: 120, up: 20, gravity: 160, life: 480 });
      fx.word(x, y - 20, `${charges ? '+' : '-'}${e.points}`, { color: charges ? '#c4fbe0' : '#ff9c8c', edge: COLORS.edge, scale: e.points >= 60 ? 2 : 1, life: 900, rise: 16 });
      if (e.first) {
        const { boss } = run;
        const back = [...run.out].filter((i) => boss.id === 'fridge' || !run.frost.has(i));
        if (boss.loot.length || back.length) wordOver(x, y - 42, DOES[boss.id].freed, { color: '#c4fbe0', life: 1200 });
        for (const l of boss.loot) { view.carry(l.kind, [boss.x, boss.y], [SPOTS[l.spot].x, SPOTS[l.spot].y]); view.put(l.spot, 420); }
        for (const i of back) { const [ox, oy] = spotXY(i); fx.burst(ox, oy, 8, { colors: ['#ffffff', '#bfe4ef', '#ffd970'], speed: 60, gravity: 180, life: 420 }); }
        if (back.length) audio[DOES[boss.id].wakes]();
        if (Math.random() < 0.5) kip(charges ? 'kipHit' : 'bossHit', { ms: 1400 });
      }
      light();
    }
    function beaten(x, y) {
      const { boss } = run;
      const { final = false } = BOSSES[boss.id];
      if (!shot.bossHits && final) for (const l of boss.loot) { view.carry(l.kind, [boss.x, boss.y], [SPOTS[l.spot].x, SPOTS[l.spot].y]); view.put(l.spot, 420); }
      if (!shot.bossHits && !final && (boss.loot.length || (boss.id === 'fridge' && run.frost.size))) wordOver(x, y - 42, DOES[boss.id].kept, { color: '#ff8470', life: 1500 });
      view.foeGone();
      const last = Boolean(BOSSES[boss.id].final);
      audio[last ? 'finalDown' : 'bossDown']();
      flight.hold = Math.max(flight.hold, last ? 520 : 320);
      fx.shake(last ? 4 : 6);
      fx.flash('#ffffff', 160, last ? 0.35 : 0.5);
      const colors = last ? ['#ffffff', ...DOES[boss.id].bits] : ['#ffffff', '#ffd970', '#ee8130', '#d9483c'];
      for (const [n, speed] of [[40, 170], [26, 90]]) fx.burst(x, y, n, { colors, speed, up: 30, gravity: 150, life: 900, size: 2 });
      if (last) for (let i = 1; i < 6; i += 1) wait(i * 130, () => { const [bx, by] = [clamp(x + rnd(-70, 70), at().board.x + 10, at().board.x + BOARD.w - 10), y - rnd(0, 90)]; fx.burst(bx, by, 22, { colors, speed: 110, up: 20, gravity: 90, life: 1000 }); audio.pop(); });
      if (boss.id === 'kip') { melt = MELT_MS; actor.play(MELTS); actor.mood('calm'); }
      if (boss.id === 'sheep') for (let i = 0; i < 4; i += 1) wait(260 + i * 260, () => fx.word(x + 16 + i * 5, y - 16, 'Z', { color: '#bfe4ef', edge: COLORS.edge, life: 1200, rise: 22, scale: i % 2 ? 1 : 2 }));
      flight.down = boss.id;
    }

    /** Windows come on while the number climbs, for as much of it as counts. */
    function light() {
      if (run.last) return;
      const b = run.block;
      const got = Math.round(flight.score * flight.share);
      const now = flight.before + Math.min(flight.most, got);
      if (got >= flight.most && !flight.full && now < b.need) { flight.full = true; const [bx, by] = bossXY(); wordOver(bx, by - 58, kipIsBoss() ? 'NO MORE AT ONCE!' : 'MAX PER SPARK!', { color: '#ffd970', life: 1300 }); }
      view.shown.power = now;
      for (const c of streets[run.at]) skyline.power(c, now / b.need);
      if (now >= b.need * 2 && flight.before < b.need * 2 && !flight.burning) { flight.burning = true; audio.fire2(); const { meter: m } = at(); fx.word(m.x + 36, m.y - 6, 'DOUBLE POWER!', { color: '#ffd970', edge: COLORS.edge, life: 1300 }); }
      if (flight.met || now < b.need) return;
      flight.met = true;
      flight.hold = 190;
      audio.lit();
      audio.mix('lit', 0.12);
      for (const c of streets[run.at]) { skyline.signs(c); skyline.wave(c); }
      fx.flash('#ffd970', 200, 0.22);
      headline(b.boss ? (BOSSES[b.boss].down || `${BOSSES[b.boss].name} is beaten`).toUpperCase() : 'LIGHTS ON!', { color: '#ffd970', ms: b.boss ? 2600 : 1500 });
      kip({ moon: 'moonDown', sheep: 'sheepDown', kip: 'kipFull' }[b.boss] || (b.boss ? 'bossDown' : 'met'), { ms: 2000, hop: 120 });
    }

    function cheer(combo) {
      const level = combo >= 14 ? 3 : combo >= 9 ? 2 : combo >= 6 ? 1 : 0;
      if (level <= flight.cheer) return;
      flight.cheer = level;
      if (level === 1) actor.feel('happy', 1600);
      if (level === 2) { actor.feel('star', 2000); actor.hop(105); }
      if (level === 3) kip('chain', { ms: 1800, hop: 130 });
    }

    /** The shot is over: its number goes up to the score, and the next card comes. */
    function settle() {
      go('settle');
      slow = 0;
      const wasLast = Boolean(run.last);
      const { gain, share } = run.bank(shot);
      const { cheer: loud, before, told: answer, down } = flight;
      const own = gain - answer; // what the spark itself has made
      keep(wasLast ? 'finish' : 'endTurn');
      const b = run.block;
      const close = !wasLast && run.turn === b.turns - 1 && b.power < b.need && b.power >= b.need * CLOSE;
      const a = at();
      const from = [a.board.x + 150, a.board.y - 24];
      view.setShot(0);
      flyer = own ? { n: own, all: Math.round(shot.score - shot.known), share, age: 0, from, to: [30, 22] } : null;
      const half = Boolean(run.boss) && before < b.need / 2 && b.power >= b.need / 2;
      shot = null;
      flight = null;
      if (close) { audio.close(); headline('SO CLOSE!', { small: `ONLY ${b.need - b.power} MORE`, color: '#ff8470', ms: 1500 }); kip('close', { ms: 2600 }); actor.feel('gasp', 1600); }
      else if (half) kip(b.boss === 'kip' ? 'kipHalf' : 'half', { ms: 2400, hop: 100 });
      else if (own >= 400 && !wasLast) kip('huge', { ms: 2200, hop: 120 });
      else if (own < 15 && !down && Math.random() < 0.6) kip('dud', { ms: 2200 });
      else if (loud === 2 && Math.random() < 0.6) kip('chain', { ms: 1800 });
      const finale = Boolean(down) && BOSSES[down].final;
      if (finale) wait(own ? SETTLE_MS : 0, () => headline(BOSSES[down].down.toUpperCase(), { color: '#ffd970', ms: 1900 })); // once more, now that nothing flies in front of it
      wait(close ? 1500 : finale ? 1700 : gain ? SETTLE_MS : 300, () => {
        view.unlight();
        view.setCombo(run.combo);
        onScore(run.total);
        if (wasLast) finish(); else if (gain && !run.boss) teach('combo', onMeter(28, 60, 42, 34), endTurn); else endTurn();
      });
    }

    // ---------------------------------------------------------------- the end of a turn, and of a block
    function endTurn() {
      if (run.last) { ask(); return; }
      keep('endTurn');
      const did = run.trick();
      if (did?.spots.length || did?.drain) { bossTakes(did); wait(TRICK_MS, nextTurn); } else nextTurn();
    }
    function nextTurn() {
      if (run.endTurn()) { endBlock(); return; }
      if (run.boss) { view.foeTo(run.boss); if (run.boss.id === 'moth') audio.flap(); if (run.boss.id === 'sheep') audio.boing(); }
      if (run.burnt) { burnFuse(); return; }
      if (run.midway && offer('ask')) return;
      ask();
    }

    /** Nothing hit it this turn, so it does what it came for. */
    function bossTakes({ id, spots, kinds, drain }) {
      go('trick');
      const { boss } = run;
      const { took: word, takes, bits } = DOES[id];
      view.foeDo('trick', TRICK_MS - 200);
      audio[takes]();
      spots.forEach((spot, i) => {
        const [x, y] = spotXY(spot);
        if (BOSSES[id].holds || id === 'moth') view.carry(kinds[i], [SPOTS[spot].x, SPOTS[spot].y], [boss.x, boss.y], { after: i * 120 });
        fx.burst(x, y, 12, { colors: bits, speed: 60, gravity: 60, life: 520 });
        const near = spots.slice(0, i).some((j) => Math.abs(SPOTS[j].x - SPOTS[spot].x) < 72 && Math.abs(SPOTS[j].y - SPOTS[spot].y) < 10);
        if (!near) wordOver(x, y - 15, word, { color: '#ff8470', life: 1100 }); // one word is enough for two side by side
      });
      if (drain) drains(drain);
      if (id === 'kip') { actor.feel('snug', 900); if (Math.random() < 0.7) kip('kipTook', { ms: 2400 }); return; }
      fx.shake(2);
      actor.feel('gasp', 900);
      const words = id === 'sheep' ? 'sheepTook' : 'bossTook';
      if (!kip(words, { once: true, ms: 2600 }) && Math.random() < 0.4) kip(words, { ms: 2000 });
    }

    /** The light a final boss takes runs out of the tube, and windows go dark. */
    function drains(n) {
      const b = run.block;
      const { meter: m } = at();
      const STEPS = still() ? 1 : 12;
      audio.low();
      fx.word(m.x + 36, m.y - 6, `LIGHT -${n}`, { color: '#ff8470', edge: COLORS.edge, life: 1300, rise: 8 });
      for (let i = 1; i <= STEPS; i += 1) wait(260 + i * 40, () => { view.shown.power = b.power + n * (1 - i / STEPS); for (const c of streets[run.at]) skyline.power(c, view.shown.power / b.need); });
    }
    /** The cards have run out and the last boss is still there: he cuts a fuse, and the next one holds for one more spark. */
    function burnFuse() {
      go('verdict');
      keep('ask');
      audio.fuse();
      view.blow(run.fuses);
      fx.shake(4);
      fx.flash('#ffffff', 130, 0.4);
      headline('ONE MORE SPARK', { small: run.fuses > 1 ? 'A FUSE BLEW, THE NEXT ONE HOLDS' : 'A FUSE BLEW, THE LAST ONE HOLDS', color: '#ffd970', ms: 1900 });
      kip('burnt', { ms: 3000 });
      wait(1700, ask);
    }

    function endBlock() {
      go('blockEnd');
      keep('endBlock');
      const i = run.at;
      const stays = Boolean(run.boss); // it was not beaten, and leaves with the light of the block
      const end = run.endBlock();
      loot = end.boss && end.lit ? end.boss : null;
      if (stays) view.foeGone();
      if (end.lit) {
        streets[i].forEach(skyline.wave);
        audio.right();
        headline(`BLOCK ${i + 1} IS LIT`, { color: '#ffd970', ms: 1300 });
        kip('lit', { ms: 2400, hop: 90 });
      } else {
        audio.fuse();
        view.blow(run.fuses);
        streets[i].forEach(skyline.goDark);
        fx.shake(4);
        fx.flash('#ffffff', 130, 0.4);
        actor.static(260);
        actor.feel('ow', 900);
        headline(end.lost && BOSSES[end.boss]?.final ? 'THE CIRCUIT IS CUT' : `BLOCK ${i + 1} STAYS DARK`, { small: end.lost ? '' : 'A FUSE BLEW, BUT THE NIGHT GOES ON', color: '#ff8470', ms: 1900 });
        if (!end.lost) wait(900, () => kip(run.fuses > 1 ? 'fuseMore' : 'fuse', { ms: 3200 }));
      }
      wait(end.lit ? 1050 : 1900, () => {
        if (end.lost) { lose(); return; }
        if (end.last) { lastLight(); return; }
        view.shown.power = run.nextBlock(); // what a long cable has brought
        audio.mix('board');
        if (!offer('second')) arrange();
      });
    }

    // ---------------------------------------------------------------- one of three, and after a block that twice
    /** Three finds to choose from; the first ones of a night are appliances only. False when there is nothing to choose. finds: the three, when they were drawn before. */
    function offer(next, finds = run.offer({ better: Boolean(loot), tools: !loot && next !== 'ask' })) {
      const list = run.free().length ? finds : finds.filter(({ id, tool }) => tool || run.board.includes(id)); // a full wall: only what gets better on its spot
      if (!list.length) return false;
      met.mark(list.map(({ id }) => id));
      go('pick');
      keep('pick', { next, finds: list, loot });
      kip(loot ? 'loot' : 'pick', { ms: 2600 });
      pickItems = list.map(({ id, plus, tool }, i) => ({
        id: `btn-arcade-pick-${id}`, thing: id, plus, tool, mine: run.board.includes(id), goes: run.partner(id), label: `${told(id, plus).name}. ${told(id, plus).about}${tool ? '. Works all night' : ''}${run.partner(id) ? `. Goes with ${told(run.partner(id).other).name}: ${told(run.partner(id).id).about}` : ''}`, at: scenes.pickAt(i, list.length), onHot: () => audio.move(),
        onClick: () => { if (phase === 'pick' && age > LOCK_MS) took(id, plus, next); },
      }));
      setButtons(pickItems, pickItems[0].id);
      screen.announce(`Pick one. ${pickItems.map((it) => it.label).join('. ')}.`);
      return true;
    }
    function took(id, plus, next) {
      audio.select();
      pickItems = [];
      loot = null;
      setButtons([]);
      lock = LOCK_MS;
      if (run.take(id, plus)) { hold(next); return; }
      if (isTool(id)) { packed(id, next); return; }
      // It is on the wall already, and gets better where it is.
      go('verdict');
      keep(next);
      const [x, y] = spotXY(run.board.indexOf(id));
      view.hit(run.board.indexOf(id));
      audio.turnGold();
      fx.burst(x, y, 24, { colors: ['#ffffff', '#c4fbe0', '#45ceb4'], speed: 95, up: 20, gravity: 150, life: 700 });
      fx.word(x, y - 18, 'BETTER!', { color: '#45ceb4', edge: COLORS.edge, life: 1100 });
      kip('better', { ms: 2200 });
      wait(900, NEXT[next]);
    }

    /** A tool goes into the toolbox, and works from there. */
    function packed(id, next) {
      go('verdict');
      keep(next);
      const [x, y] = scenes.toolAt(at(), [...run.tools].indexOf(id));
      view.setCombo(run.combo);
      audio.packed();
      fx.burst(x + 9, y + 9, 20, { colors: ['#ffffff', '#ffd970', '#ffb340'], speed: 80, up: 20, gravity: 130, life: 620 });
      headline(told(id).name.toUpperCase(), { small: told(id).about.toUpperCase(), color: '#ffd970', ms: 1900 });
      kip('tool', { ms: 2400 });
      wait(1300, () => onward(next));
    }

    // ---------------------------------------------------------------- between blocks everything but a broken bulb may move
    function arrange() {
      go('arrange');
      keep('arrange');
      lifted = null;
      const b = run.block;
      const twist = b.twist ? TWISTS[b.twist] : null;
      const boss = b.boss ? BOSSES[b.boss] : null;
      const about = boss ? `${boss.soon || `${boss.name} is coming`}. ${boss.trick.split(', ')[0]}` : twist ? twist.about : `${b.need} to go`;
      strip = { big: twist ? `BLOCK ${run.at + 1}: ${twist.name.toUpperCase()}` : `BLOCK ${run.at + 1}`, small: `${about}. ${boss ? 'MOVE THINGS' : 'MOVE WHAT YOU LIKE'}, OR START.`.toUpperCase(), color: boss ? '#ff8470' : COLORS.text, age: 0, ms: Infinity };
      if (twist) kip(b.twist, { ms: 3600 }); else if (b.boss === 'kip') kip('kipSoon', { ms: 4200 }); else kip('arrange', { ms: 3000 });
      if (b.power) { // a long cable has brought some
        const { meter: m } = at();
        for (const c of streets[run.at]) skyline.power(c, b.power / b.need);
        audio.cord();
        fx.word(m.x + 34, m.y - 16, `+${b.power}`, { color: '#ffd970', edge: COLORS.edge, life: 2400 }); fx.word(m.x + 34, m.y - 6, 'NEXT DOOR', { color: '#ffd970', edge: COLORS.edge, life: 2400 });
      }
      const first = SPOTS.findIndex((_, i) => run.canLift(i));
      if (!run.canLift(cursor) && first >= 0) cursor = first;
      setButtons([{ id: 'btn-arcade-next-block', label: `Start Block ${run.at + 1}`, at: (s) => { const a = layout(s); return { x: a.board.x + 90, y: a.board.y + 222, w: 120, h: 15 }; }, onHot: () => audio.move(), onClick: startBlock }]);
      screen.announce(`Block ${run.at + 1}. ${twist ? `${twist.name}. ` : ''}${about}. Needs ${b.need}. Move things if you like, then start.`);
    }
    function startBlock() {
      if (phase !== 'arrange' || age < LOCK_MS) return;
      audio.select();
      lifted = null;
      strip = null;
      setButtons([]);
      if (run.block.boss) meet(); else ask();
    }

    /** The boss of this block comes up behind the wall. */
    function meet() {
      go('meet');
      arrival = run.block.boss;
      met.mark([arrival]);
      secret = secret.filter((id) => id !== arrival);
      keep('meet');
      audio.mix('boss', 0.4);
      audio[arrival === 'kip' ? 'low' : 'bossCome']();
      actor.hush();
      if (arrival !== 'kip') actor.feel('gasp', 2400);
      const { name, why, trick, hit, gift } = BOSSES[arrival];
      screen.announce(`${name}. ${why ? `${why} ` : ''}${trick}. ${hit}.${gift ? ` ${gift}.` : ''}`);
    }
    function fight() {
      if (phase !== 'meet' || age < scenes.BOSS_READY_MS) return;
      arrival = null;
      audio.select();
      run.arrive();
      view.foeTo(run.boss);
      lock = LOCK_MS;
      go('verdict');
      keep('ask');
      kip(run.boss.id, { ms: 3600 });
      actor.mood('calm');
      wait(900, () => teach('boss', run.boss.id === 'kip' ? () => onBoard(kipX - 48, 180, 96, 60)() : round(run.boss.spot, 40), () => (BOSSES[run.boss.id].final ? teach('drain', onMeter(0, 6, 74, 96), ask) : ask())));
    }
    function liftOrDrop(spot) {
      if (spot === null) return;
      if (lifted === null) { if (run.canLift(spot)) { lifted = spot; audio.lift(); } else if (run.board[spot] === 'dead') { audio.back(); fx.word(...spotXY(spot), 'STAYS PUT', { color: '#ff8470', edge: COLORS.edge, life: 700 }); } return; }
      if (spot === lifted) { lifted = null; audio.back(); return; }
      if (!run.move(lifted, spot)) { audio.back(); return; }
      view.put(spot);
      if (run.board[lifted] !== 'plain') view.put(lifted);
      lifted = null;
      cursor = spot;
      audio.put();
    }

    // ---------------------------------------------------------------- the last light
    function lastLight() {
      if (!run.last) lastCount = run.lastLight();
      audio.mix('lit');
      if (!lastCount) { kip('lastNone', { ms: 3600, hop: 110 }); lastSpark(); return; }
      go('lastAsk');
      keep('lastAsk');
      const n = lastCount;
      kip('last', { ms: 6000 });
      strip = { big: 'LAST LIGHT', small: `${n === 1 ? 'ONE BULB IS' : `${n} BULBS ARE`} STILL BROKEN. NOTHING TO LOSE, ONLY GOLD TO WIN.`, color: '#ffd970', age: 0, ms: Infinity };
      const choose = (fn) => () => { if (phase !== 'lastAsk' || age < LOCK_MS) return; audio.select(); strip = null; setButtons([]); fn(); };
      const place = (dx, w) => (s) => { const a = layout(s); return { x: a.board.x + dx, y: a.board.y + 222, w, h: 15 }; };
      setButtons([
        { id: 'btn-arcade-last-ask', label: 'Ask Them Again', at: place(46, 118), onHot: () => audio.move(), onClick: choose(() => ask()) },
        { id: 'btn-arcade-last-skip', label: 'Skip', at: place(180, 74), onHot: () => audio.move(), onClick: choose(() => { run.last = []; lastSpark(); }) },
      ], 'btn-arcade-last-ask');
      screen.announce(`Last Light. ${n} cards are still missed. Ask them again, or skip.`);
    }
    function lastSpark() {
      audio.mix('lit');
      kip('lastSpark', { ms: 3000 });
      headline('ONE LAST SPARK', { color: '#ffd970', ms: 1800 });
      aim();
    }

    // ---------------------------------------------------------------- the end
    function lose() {
      go('lose');
      audio.wind();
      for (let i = 0; i < 5; i += 1) wait(i * 130, () => skyline.goDark(i));
      headline('LIGHTS OUT', { color: '#ff8470', ms: 2600 });
      actor.feel('sad', 1700);
      wait(1900, finish);
    }

    /** The board as it is at the end: what is known shines, what is still missed is dark. */
    function finish() {
      go('board');
      run.finish();
      const shown = [...run.board];
      for (const e of run.entries) if (e.missed && e.spot !== null) shown[e.spot] = 'dead';
      const order = SPOTS.map((_, i) => i).filter((i) => isCard(shown[i]));
      order.forEach((spot, i) => wait(still() ? 0 : 260 + i * 46, () => { view.hit(spot); if (run.won) audio.count(i); }));
      onKeep(null); // there is nothing to go on with
      kept = null;
      const tally = run.tally();
      const lit = run.blocks.filter((b) => b.lit).length;
      ending = { board: shown, tally, lit, won: run.won, ready: 700 + order.length * 46 };
      headline(run.won ? (lit === run.blocks.length ? 'THE CITY IS LIT' : 'THE NIGHT IS WON') : 'TONIGHT\'S BOARD', { color: run.won ? '#ffd970' : COLORS.text, ms: Infinity });
      if (run.won) { audio.won(); wait(300, () => actor.hop(130)); }
      kip(run.won ? (lit === run.blocks.length ? 'won' : 'wonDark') : 'lost', { ms: 7000 });
      onFinish(run.total, {
        won: run.won, lit, blocks: run.blocks.length, tally, bestShot: run.bestShot, bestCombo: run.bestCombo, bosses: run.blocks.filter((b) => b.boss).length, beaten: run.beaten, reviews, spent: { ...spent },
        again: run.entries.filter((e) => e.wasMissed && !e.card.gone).map((e) => ({ deckId: e.card.deckId, cardId: e.card.cardId, name: e.card.name, front: e.card.front, back: e.card.back, tag: e.tag, wonBack: !e.missed })),
      });
    }

    // ---------------------------------------------------------------- every frame
    /** done: the run is over, and only what is left of it moves. */
    function update(dt) {
      clock += dt;
      age += dt;
      lock = Math.max(0, lock - dt);
      const kind = phase in TIME_OF ? TIME_OF[phase] : 'watch';
      if (!ending && kind) spent[kind] += dt;
      runLater(dt);
      if (strip && (strip.age += dt) > strip.ms) strip = null;
      stroll(dt);
      act(dt);
      dim = clamp(dim + (phase === 'ask' ? dt : -dt) / DIM_MS, 0, 1);
      if (flyer && (flyer.age += dt) > SETTLE_MS) flyer = null;
      if (phase === 'charge') view.charge = clamp(age / CHARGE_MS, 0, 1);
      if (phase === 'aim') steer(dt);
      if (phase === 'fly') fly(dt);
      view.update(dt, shot ? shot.sparks : []);
      if (phase !== 'fly') look();
      restOn(dt);
      if (ending?.city && ending.won && !still()) fireworks(dt);
    }

    function look() {
      if (phase === 'ask') { const a = at(); actor.lookAt(a.board.x + 120, a.board.y + 130); return; }
      if (phase === 'aim' && byKeys) { const a = at(); actor.lookAt(a.board.x + 150 + Math.sin(angle) * 120, a.board.y + 30 + Math.cos(angle) * 120); return; }
      actor.lookAt(screen.pointer.x, screen.pointer.y);
    }

    function steer(dt) {
      const way = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
      if (way) setAngle(angle + way * (held.has('fine') ? TURN_SPEED.fine : TURN_SPEED.fast) * (dt / 1000));
    }

    let nextRocket = 300;
    function fireworks(dt) {
      nextRocket -= dt;
      if (nextRocket > 0) return;
      nextRocket = rnd(300, 760);
      const a = at();
      const colors = pickOne([['#ffffff', '#ffd970', '#ffb340'], ['#ffffff', '#c4fbe0', '#45ceb4'], ['#ffffff', '#f5a3d4', '#e06bb4'], ['#ffffff', '#bfe4ef', '#7ab4d0']]);
      const [x, y] = [a.x + rnd(ending.city > 2600 ? 236 : 30, 460), rnd(20, 96)]; // clear of the numbers, once they are there
      for (const [n, speed, size] of [[34, 150, 1], [22, 96, 1], [14, 50, 2]]) fx.burst(x, y, n, { colors, speed, gravity: 62, life: 1250, size });
      audio.pop();
    }

    const overBoss = (x, y) => { const { boss } = run; return Boolean(boss) && Math.hypot(Math.max(0, Math.abs(boss.x - x) - boss.half[0]), Math.max(0, Math.abs(boss.y - y) - boss.half[1])) < boss.r; };
    /** The bulb under a resting pointer, or under the keys between blocks. */
    function restOn(dt) {
      const a = at();
      const p = screen.pointer;
      let spot = null;
      if (['place', 'aim', 'arrange'].includes(phase) && !byKeys && p.inside && lifted === null) spot = overBoss(p.x - a.board.x, p.y - a.board.y) ? 'boss' : SPOTS.findIndex((s) => Math.hypot(a.board.x + s.x - p.x, a.board.y + s.y - p.y) < 11);
      if (phase === 'arrange' && byKeys && lifted === null) spot = cursor;
      if (rest.from && !byKeys && Math.hypot(p.x - rest.from[0], p.y - rest.from[1]) <= 3) spot = null; else rest.from = null;
      if (spot !== null && spot !== 'boss' && (spot < 0 || run.board[spot] === 'plain')) spot = null;
      if (spot === rest.spot && !(phase === 'aim' && Math.hypot(p.x - (rest.x ?? p.x), p.y - (rest.y ?? p.y)) > 3)) rest.ms += dt;
      else rest = { spot, ms: 0, from: rest.from };
      [rest.x, rest.y] = [p.x, p.y];
    }
    function nameOf(spot) {
      if (spot === 'boss') { const { name, trick, hit } = BOSSES[run.boss.id]; return { title: `${name}. ${trick}.`, note: `${hit}.`.toUpperCase(), wide: 170 }; }
      const kind = run.board[spot];
      const e = entryAt(spot);
      if (run.out.has(spot)) return { title: isGadget(kind) ? GADGETS[kind].name : e ? e.card.name : 'A bulb of Kip\'s own', note: (run.frost.has(spot) ? DOES.fridge : DOES[run.block.boss] || DOES.moth).note };
      if (isGadget(kind)) return { title: GADGETS[kind].name, note: told(kind, run.plus.has(kind)).about.toUpperCase() };
      const worth = `${kind === 'dead' ? 0 : worthOf(run, spot)} X COMBO`;
      const note = kind === 'gold' ? `WON BACK. ${worth}` : kind === 'dead' ? 'HALVES THE COMBO. ITS CARD COMES BACK.' : e?.missed ? `${worth}. ITS CARD COMES BACK.` : worth;
      return { title: e ? e.card.name : 'A bulb of Kip\'s own', note };
    }

    const darkness = () => Math.ceil(dim * DIM_STEPS) / DIM_STEPS;
    function paint(g) {
      const a = at();
      // At the very end the wall comes down, and the whole city can be seen.
      const fall = ending?.city ? (still() ? a.H : Math.round((clamp(ending.city / 620, 0, 1) ** 2) * (a.H + 20))) : 0;
      view.drawCity(g, a);
      g.img(pic('bounce/roof'), a.x - 80, a.H - 60);
      if (fall < a.H) {
        g.x.save();
        g.x.translate(0, fall);
        drawBoard(g, a);
        g.x.restore();
      }
      // For a question the night gets darker, a step at a time. Kip's own screen keeps shining.
      const dark = darkness();
      if (dark) { tint(g, 0, 0, a.W, a.H, COLORS.edge, 0.52 * dark); pool(g, a.kip.x - 2, a.kip.y - 34, 62, '#ee8130', 0.05 * dark, 4); }
      if (under) return; // he is at the wall, and is painted with it
      g.x.globalAlpha = 0.6;
      g.ell(a.kip.x, a.kip.y, 38, 3, COLORS.edge);
      g.x.globalAlpha = 1;
      const cheers = ending ? ending.won : phase === 'fly' && flight?.cheer >= 2;
      actor.draw(g, a.kip.x, a.kip.y, { arms: cheers ? 'up' : 'hang' });
    }
    /** Kip on his way under the wall, and there. */
    function drawUnder(g, a) {
      if (!under) return;
      const heads = flight?.header !== undefined && clock - flight.header < 380;
      actor.draw(g, ...kipFeet(a), { arms: heads ? 'up' : 'hang' });
      if (under === 1 && kipIsBoss()) view.drawCharging(g, a, { x: kipX, full: view.shown.power / run.block.need, way: phase === 'place' || phase === 'aim' ? run.boss.way : 0 });
    }

    function drawBoard(g, a) {
      const inHand = run.owed;
      const b = run.block;
      const [here, out] = ending ? [ending.board, undefined] : shot ? [shot.board, shot.out] : [run.board, run.out]; // a spark sees what it has changed itself
      view.drawWall(g, a);
      if (standIn()) view.drawStand(g, a);
      view.drawFields(g, a, { board: here, out, twist: ending ? null : run.twist, plus: run.plus, flying: phase === 'fly' });
      if (phase === 'place' && inHand) view.drawFree(g, a, run.free());
      const ghost = phase === 'place' && inHand ? { spot: cursor, kind: inHand } : phase === 'arrange' && lifted !== null ? { spot: cursor, kind: run.board[lifted], ok: cursor === lifted || run.board[cursor] !== 'dead' } : null;
      view.drawPegs(g, a, { board: here, out, frost: run.frost, by: b.boss, plus: run.plus, stored: run.stored / Math.max(20, b.need * 0.12), ghost, lifted: phase === 'arrange' ? lifted : null, hover: phase === 'arrange' && lifted === null && (byKeys || run.canLift(cursor)) ? cursor : null });
      const marked = run.boss && !shot && !ending && phase !== 'trick' && phase !== 'settle' ? run.boss.marked.filter((i) => isThing(run.board[i]) && !run.out.has(i)) : [];
      view.drawFoe(g, a, 1 - view.shown.power / b.need, { loot: run.boss && !shot?.bossHits ? run.boss.loot : [] });
      view.drawMarked(g, a, marked);
      drawUnder(g, a);
      view.drawCarried(g, a);
      view.drawCable(g, a);
      if (phase === 'aim') { const p = aimLines(); for (const s of p.sides) view.drawAim(g, a, s); view.drawAim(g, a, p.main); }
      if (!ending) view.drawLauncher(g, a, angle, phase === 'aim');
      if (shot) view.drawSparks(g, a, shot.sparks);
      view.drawMeter(g, a, { run, secret, fever: flight?.cheer >= 2, threat: ['ask', 'place', 'aim'].includes(phase) ? run.threat : 0 });
      if (phase === 'fly') view.drawShot(g, a, { share: flight.share });
      if (ending && !ending.city && !bare) scenes.drawKey(g, a, { tally: ending.tally, thing: view.thing, age });
      drawWords(g, a);
      if (rest.spot !== null && rest.ms > (byKeys ? 0 : phase === 'aim' ? NAME_AIMING_MS : NAME_AFTER_MS)) view.drawName(g, a, rest.spot === 'boss' ? { ...run.boss, row: run.boss.y < 120 ? 0 : 7, gap: run.boss.r + run.boss.half[1] + 4 } : SPOTS[rest.spot], nameOf(rest.spot));
    }

    function drawWords(g, a) {
      if (strip && !(phase === 'fly' && strip.age > 700)) scenes.drawStrip(g, a, strip);
      else if (phase === 'place') scenes.drawPrompt(g, a, isGadget(run.owed) ? `PUT THE ${GADGETS[run.owed].name.toUpperCase()} ON THE WALL` : run.owed === 'gold' ? 'HANG YOUR GOLD BULB' : 'HANG YOUR BULB', asked < 4 ? 'CLICK A FREE SPOT, OR USE THE ARROWS AND ENTER' : isGadget(run.owed) ? told(run.owed, run.plus.has(run.owed)).about.toUpperCase() : '');
      else if (phase === 'aim') scenes.drawPrompt(g, a, `${run.boss ? (run.boss.id === 'kip' ? 'CHARGE KIP' : `HIT ${BOSSES[run.boss.id].name.toUpperCase()}`) : 'AIM AND FIRE'}${run.spark?.sparks > 1 ? `: ${['TWO', 'THREE', 'FOUR'][run.spark.sparks - 2]} SPARKS` : ''}`, shots < (bare ? 1 : 3) ? 'CLICK TO FIRE, OR USE LEFT, RIGHT AND SPACE' : run.chain ? `COMBO X${run.chain.gold}: GOLD BULB.  UNDER X${run.chain.bulb}: A BROKEN ONE.` : run.spark && run.spark.share < 1 ? `THIS SHOT COUNTS FOR ${run.spark.share === 0.5 ? 'HALF' : `${Math.round(run.spark.share * 100)}%`}` : '');
      if (flyer) {
        const u = clamp((flyer.age - 130) / (SETTLE_MS - 170), 0, 1);
        const v = u * u * (3 - 2 * u);
        const scale = u < 0.25 ? 3 : u < 0.7 ? 2 : 1;
        const [x, y] = [flyer.from[0] + (flyer.to[0] - flyer.from[0]) * v, flyer.from[1] + (flyer.to[1] - flyer.from[1]) * v - Math.sin(v * Math.PI) * 6];
        const text = flyer.share < 1 && u === 0 ? `${flyer.all} X ${Math.round(flyer.share * 100) / 100}` : `+${flyer.n}`;
        draw(g, x, Math.max(3, y), text, { color: '#ffffff', edge: COLORS.edge, align: 'c', scale: width(text) * scale > 200 ? 2 : scale });
      }
    }

    /** What lies over everything of the scene, the words that float up included. items: the game's own buttons, placed. */
    function drawOver(g, items) {
      const a = at();
      if (!ending && phase !== 'pick' && phase !== 'meet') { scenes.drawSteps(g, a, STEP_OF[phase] ?? null, clock, bare); scenes.drawTools(g, a, { tools: [...run.tools], streak: run.combo - (run.tools.has('button') ? 3 : 1), pointer: byKeys ? null : screen.pointer }); }
      if (phase === 'pick') scenes.drawPick(g, screen, { items, t: clock, age, from: loot, next: run.turn ? null : run.block, secret, nth: { second: 1, arrange: 2 }[kept?.next] || 0 });
      else if (phase === 'meet') { scenes.drawArrival(g, screen, { id: arrival, age, t: clock }); return; }
      else for (const it of items) scenes.drawButton(g, it, screen, clock);
      if (phase === 'tip') { scenes.drawTip(g, screen, { id: tip.id, spot: tip.spot(), age, t: clock }); return; }
      if (phase !== 'pick' || age > 260) actor.drawBubble(g, under > 0.5 ? { x: a.post.x + 6, y: a.kip.y - 70 } : { x: a.kip.x - 4, y: a.kip.y - 84 }, screen.W, 1, under > 0.5); // clear of the board
    }

    // ---------------------------------------------------------------- the pointer
    function followPointer() {
      const a = at();
      const [x, y] = [screen.pointer.x - a.board.x, screen.pointer.y - a.board.y];
      if (phase === 'aim') { setAngle(y > SPARK.from.y + 2 ? Math.atan2(x - SPARK.from.x, y - SPARK.from.y) : x < SPARK.from.x ? -SPARK.maxAim : SPARK.maxAim); return; }
      if (x < -20 || x > BOARD.w + 20 || y < 20 || y > BOARD.h + 10) return;
      let spot = null;
      if (phase === 'place') spot = nearestFree(x, y);
      if (phase === 'arrange') spot = SPOTS.reduce((best, s, i) => { const d = Math.hypot(s.x - x, s.y - y); return d < best[1] ? [i, d] : best; }, [null, lifted === null ? 16 : 26])[0];
      if (spot === null || spot === cursor) return;
      cursor = spot;
      if (phase === 'place' || lifted !== null) audio.hover();
    }

    let grabbed = null; // where a drag began
    function pointer(type, x, y) {
      if (ending) return;
      if (type === 'move') { byKeys = false; followPointer(); return; }
      const a = at();
      if (type === 'down') {
        byKeys = false;
        if (phase === 'tip') { closeTip(); return; }
        if (phase === 'meet') { fight(); return; }
        followPointer();
        if (phase === 'fly') { flight.fast = true; return; }
        if (lock > 0) return;
        if (!under && Math.abs(x - a.kip.x) < 42 && y > a.kip.y - 74) { if (phase !== 'ask') { actor.hop(100); actor.feel(pickOne(['happy', 'cheeky', 'love', 'wink']), 1200); audio.jump(); } return; }
        const inside = x > a.board.x - 12 && x < a.board.x + BOARD.w + 12 && y > a.board.y - 4;
        if (phase === 'place' && inside) putDown(cursor);
        else if (phase === 'aim' && x > a.wall.x) fire();
        else if (phase === 'arrange' && inside && Math.hypot(a.board.x + SPOTS[cursor].x - x, a.board.y + SPOTS[cursor].y - y) < 26) { const was = lifted; liftOrDrop(cursor); grabbed = was === null && lifted !== null ? lifted : null; }
        return;
      }
      if (type === 'up') { // a drag ends where it is let go; a plain click keeps the thing in hand
        if (phase === 'arrange' && grabbed !== null && lifted === grabbed && cursor !== grabbed) liftOrDrop(cursor);
        grabbed = null;
      }
    }

    // ---------------------------------------------------------------- the keys
    /** The next spot that way, among those that count now. */
    function stepCursor(dx, dy) {
      const list = phase === 'place' ? run.free() : SPOTS.map((_, i) => i);
      const from = SPOTS[cursor];
      let best = null;
      for (const i of list) {
        if (i === cursor) continue;
        const along = (SPOTS[i].x - from.x) * dx + (SPOTS[i].y - from.y) * dy;
        const aside = Math.abs((SPOTS[i].x - from.x) * dy) + Math.abs((SPOTS[i].y - from.y) * dx);
        if (along < 3) continue;
        const cost = along + aside * 2.2;
        if (!best || cost < best[1]) best = [i, cost];
      }
      if (best) { [cursor] = best; audio.hover(); }
    }

    function key(type, code, e) {
      if (type === 'up') {
        if (code === 'ArrowLeft' || code === 'KeyA') held.delete('left');
        if (code === 'ArrowRight' || code === 'KeyD') held.delete('right');
        if (code.startsWith('Shift')) held.delete('fine');
        return false;
      }
      if (phase === 'ask') return sheet.onKey(e);
      const press = PRESS.includes(code);
      const nav = NAV[code];
      if (ending || (!press && !nav && !code.startsWith('Shift'))) return false;
      if (press && (e.repeat || lock > 0)) return true;
      if (phase === 'pick' || phase === 'lastAsk') {
        if (nav) screen.step(...nav);
        else if (press && screen.hot) screen.button(screen.hot)?.el.click();
        return true;
      }
      if (phase === 'tip') { if (press) closeTip(); return true; }
      if (phase === 'meet') { if (press) fight(); return true; }
      byKeys = true;
      if (phase === 'fly') { if (press) flight.fast = true; return true; }
      if (phase === 'aim') {
        const fine = Boolean(e.shiftKey) || code.startsWith('Shift');
        if (fine) held.add('fine'); else held.delete('fine');
        if (press) { fire(); return true; }
        const way = nav ? nav[0] : 0;
        if (way && !e.repeat) { setAngle(angle + way * (fine ? TAP.fine : TAP.fast)); held.add(way > 0 ? 'right' : 'left'); held.delete(way > 0 ? 'left' : 'right'); }
        return true;
      }
      if (phase === 'place') { if (nav) stepCursor(...nav); else if (press) putDown(cursor); return true; }
      if (phase === 'arrange') {
        if (nav) { screen.focusOn(''); stepCursor(...nav); }
        else if (code === 'Space' && lifted === null) startBlock();
        else if (press && screen.hot) startBlock();
        else if (press) liftOrDrop(cursor);
        return true;
      }
      return press || Boolean(nav);
    }

    // ---------------------------------------------------------------- the beginning
    function start() {
      actor.mood('calm');
      audio.mix('board');
      strip = { big: 'BLOCK 1', small: `IT NEEDS ${run.block.need} POWER. YOU HAVE ${run.block.turns === 1 ? 'ONE CARD' : `${run.block.turns} ${bare ? 'SPARKS' : 'CARDS'}`}.`, color: COLORS.text, age: 0, ms: 2600 };
      kip('start', { ms: 4200 });
      keep('start');
      go('verdict');
      const first = [...SPOTS.keys()].filter((i) => isCard(run.board[i]));
      first.forEach((spot, i) => { view.put(spot, 260 + i * 130); wait(260 + i * 130, () => { view.hit(spot); audio.put(); }); });
      wait(tips.seen(bare ? 'chain' : 'goal') ? 1500 : 900, () => teach(bare ? 'chain' : 'goal', onBoard(52, 90, 196, 76), () => { if (bare) { strip = null; ask(); } else teach('meter', onMeter(0, 6, 74, 96), () => { strip = null; ask(); }); }));
    }
    /** Goes on with a run where it was left. */
    function resume() {
      const { step, next, finds, loot: left } = saved;
      actor.mood('calm');
      onScore(run.total);
      run.blocks.forEach((b, i) => { for (const c of streets[i] || []) { skyline.power(c, b.over ? (b.lit ? 1 : 0) : b.power / b.need); if (b.lit || (!b.over && b.power >= b.need)) skyline.signs(c); } });
      view.shown.power = run.block.power;
      if (run.boss) view.foeTo(run.boss);
      audio.mix(boardMix());
      kip('welcome', { ms: 3200 });
      lock = LOCK_MS;
      loot = left || null;
      go('verdict');
      kept = { step, next, finds, loot };
      const on = {
        start, ask: () => ask({ again: true }), marked: () => { count(saved.result.saves || null); answered(run.entry, { ...saved.result, heard: true }); }, place: () => (run.owed ? hold(next) : NEXT[next]()), aim, endTurn, endBlock, second: NEXT.second, arrange, meet, lastAsk: lastLight, finish,
        pick: () => { if (!offer(next, finds)) NEXT[next](); },
        fly: () => { angle = saved.angle; shots -= 1; aim(); wait(500, () => { if (phase === 'aim') { setAngle(saved.angle, { quiet: true }); fire(); } }); },
      };
      wait(step === 'start' ? 0 : 900, on[step]);
    }
    if (saved) resume(); else start();

    return {
      colors: COLORS,
      update,
      draw: paint,
      drawOver,
      key,
      pointer,
      pause(on) { if (on) { held.clear(); sheet.hide(); if (kept) store(); } else { lock = LOCK_MS; sheet.show(); } },
      /** The finished board has been looked at: the wall comes down. */
      showCity() { if (ending) { ending.city = 1; strip = null; } },
      stepCity(dt) { if (ending?.city) ending.city += dt; },
      get endReady() { return Boolean(ending) && age > ending.ready + 400; },
      /** How dark a question has made it: 0 to 1. The numbers in the corners go down with the rest. */
      get dark() { return darkness(); },
      /** While time is slow the view is closer to the spark: { x, y, by }. */
      get zoom() { const by = 1 + Math.ceil(slow * 4) / 4; const a = at(); return by > 1 ? { x: a.board.x + slowAt[0], y: a.board.y + slowAt[1], by } : null; },
      destroy() { gone = true; actor.play(null); later.length = 0; sheet.close(); },
      /** For the checks: where the game is, and the run itself. */
      get state() { return { phase, age, tip: tip?.id || null, reviews: { ...reviews }, cursor, angle, lock, asked, spent: { ...spent }, lifted, combo: view.shown.combo, shown: view.shown, sparks: shot ? shot.sparks.length : 0, fast: flight?.fast, run }; },
    };
  }

  registerGame({ id: 'bounce_back', pictures: PICTURES, create });
  parts.bounceBack = { create };
  if (inNode) module.exports = parts.bounceBack;
})(typeof window !== 'undefined' ? window : globalThis);
