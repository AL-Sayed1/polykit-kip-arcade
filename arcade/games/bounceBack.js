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
  const { createRun, aimPath, SPOTS, SPARK, BOARD, GADGETS, BOSSES, TWISTS, isGadget, isCard, isTool, worthOf, told } = parts.bounceRules;
  const { createBounceView, layout, PICTURES, COLORS } = parts.bounceView;
  const { createSkyline } = parts.skyline;
  const { LINES, LINE_FACE } = parts.bounceLines;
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
  // Where each part of a turn counts in the times at the end
  const TIME_OF = { ask: 'ask', place: 'place', pick: 'place', arrange: 'place', aim: 'aim', tip: null };
  const STEP_OF = { ask: 0, place: 1, aim: 2, charge: 2 }; // of the three steps of a turn
  const NAV = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
  const PRESS = ['Enter', 'NumpadEnter', 'Space'];

  /**
   * cards: the deck, in the order it is asked. saved: what onKeep was given, to go on from there. sheet: where questions are
   * shown. tips: { seen(id), mark(id) }. setButtons(list, focus) puts buttons on the screen. onKeep(data) is told after every step.
   */
  function create({ screen, actor, audio, prefs, fx, sheet, cards, saved = null, tips, setButtons, onScore, onFinish, onKeep }) {
    const skyline = createSkyline({ onLight: () => audio.windows() });
    const view = createBounceView({ skyline });
    const run = createRun(cards, { strength: prefs.strength, length: prefs.length, saved: saved?.run });
    // A short run shares the whole city out, so that a won one lights all of it: of three blocks the first and the last have two parts.
    const from = (i) => Math.round((i * 5) / run.blocks.length);
    const streets = run.blocks.map((_, i) => [0, 1, 2, 3, 4].slice(from(i), from(i + 1)));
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
    function kip(key, { ms = 3000, once = false, hop = 0 } = {}) {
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
    const onBoard = (x, y, w, h) => () => { const { board: b } = at(); return { x: b.x + x, y: b.y + y, w, h }; };
    const onMeter = (x, y, w, h) => () => { const { meter: m } = at(); return { x: m.x + x, y: m.y + y, w, h }; };
    const round = (spot, r) => onBoard(SPOTS[spot].x - r, SPOTS[spot].y - r, r * 2, r * 2);
    const nearestFree = (x, y) => run.free().reduce((best, i) => { const d = Math.hypot(SPOTS[i].x - x, SPOTS[i].y - y); return best === null || d < best[1] ? [i, d] : best; }, null)?.[0] ?? null;

    // ---------------------------------------------------------------- the question
    /** again: the card that was open when the run was left. */
    function ask({ again = false } = {}) {
      const entry = again && run.entry ? run.entry : run.ask();
      if (!entry) { if (run.last) lastSpark(); else { run.cutShort(); endBlock(); } return; }
      go('ask');
      if (!again) asked += 1;
      keep('ask');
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
          wordOver(x, y - 15, 'IT COMES BACK LATER', { size: 's', color: '#ffb091', life: 1300, rise: 5 });
        });
      }
      const again = entry.back && entry.missed; // it was back, and is missed once more: say that this is not the end of it
      if (again && entry.spot !== null) wait(LIGHTS_UP_MS, () => { const [x, y] = spotXY(entry.spot); view.hit(entry.spot); wordOver(x, y - 15, run.last ? 'STILL DARK' : 'ONE MORE TRY AT THE END', { size: 's', color: '#ffb091', life: 1500, rise: 5 }); });
      if (did.gold) { view.put(did.spot, LIGHTS_UP_MS, 'dead'); wait(LIGHTS_UP_MS, () => turnGold(did.spot)); }
      if (result.verdict === 'missed') {
        if (result.self) { if (Math.random() < 0.6) kip('selfMiss'); } else if (!kip('firstMiss', { once: true, ms: 4200 })) { actor.feel('side', 900); if (Math.random() < 0.7) wait(350, () => kip('miss')); }
      } else if (result.verdict === 'partly') kip('partly', { ms: 2200 });
      else if (did.gold) { if (!kip('goldFirst', { once: true, hop: 110 })) kip('gold', { hop: 110 }); }
      else if (card.heavy && did.sparks > 1) kip('heavy', { hop: 90 });
      else if (did.peg && !kip('firstPeg', { once: true, ms: 4200 })) actor.feel(pickOne(['happy', 'smile', 'proud', 'shiny']), 1200);

      if (did.dead && !tips.seen('broken')) { go('verdict'); keep(run.spark ? 'aim' : 'endTurn'); wait(LIGHTS_UP_MS + 700, () => teach('broken', round(did.spot, 15), run.spark ? aim : endTurn)); return; }
      if (did.peg) { hold('turn'); return; }
      if (run.spark) { aim(); return; }
      go('verdict');
      keep('endTurn');
      wait(LIGHTS_UP_MS + (did.gold ? 560 : did.dead || again ? 720 : 300), endTurn);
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
      fx.word(x, y - 14, 'WON BACK', { color: '#ffd970', edge: COLORS.edge, life: 1200 });
    }

    // ---------------------------------------------------------------- putting something down
    /** What comes after something is on the wall. */
    const NEXT = { turn: () => (run.spark ? aim() : endTurn()), ask: () => ask(), arrange };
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
      NEXT[next]();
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
      const ways = Array.from({ length: n }, (_, i) => angle + (i - (n - 1) / 2) * FAN);
      const [middle] = ways.splice(Math.floor((n - 1) / 2), 1);
      path = { angle, main: aimPath(wall, middle, { hits: run.tools.has('level') ? 3 : 1 }), sides: ways.map((way) => aimPath(wall, way)) };
      return path;
    }

    /** When this shot will bring the block its light, in seconds from now; null when it does not. The same shot always flies the same way. */
    function foresee() {
      const goal = run.last ? 0 : run.block.need - run.block.power;
      if (goal <= 0) return null;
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
        flight = { score: 0, before: run.last ? 0 : run.block.power, share: run.spark?.share ?? 1, hold: 0, acc: 0, fast: false, met: run.last ? true : run.block.power >= run.block.need, meetAt: foresee(), cheer: 0, steps: [], waiting: 0 };
        view.recoil();
        audio.fire();
        fx.shake(1.2);
        const a = at();
        fx.burst(a.board.x + SPARK.from.x + Math.sin(angle) * 20, a.board.y + SPARK.from.y + Math.cos(angle) * 20, 12, { colors: ['#ffffff', '#ffd970', '#ee8130'], speed: 120, gravity: 60, life: 260, spread: 1, angle: Math.PI / 2 - angle });
        actor.feel('wow', 700);
        go('fly');
      });
    }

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
      view.hit(e.spot, e.by ? null : [e.x, e.y]);
      if (e.woke) { // it only gets its light back
        audio[run.boss?.id === 'fridge' ? 'crack' : 'night']();
        fx.burst(x, y, 14, { colors: ['#ffffff', '#bfe4ef', '#7ab4d0'], speed: 70, up: 20, gravity: 190, life: 460 });
        fx.word(x, y - 14, 'AWAKE', { color: '#bfe4ef', edge: COLORS.edge, life: 700 });
        return;
      }
      if (e.points) { f.score += e.points; view.setShot(Math.round(f.score)); }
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
    const FREED = { raccoon: 'DROPPED!', fridge: 'THE ICE IS OFF!', moth: 'LIGHTS BACK!' };
    const HURT_MS = 420;
    function hitBoss(e, x, y) {
      const f = flight;
      f.score += e.points;
      view.setShot(Math.round(f.score));
      view.setCombo(e.comboNow);
      view.foeDo('hurt', HURT_MS);
      audio.bossHit(e.comboNow);
      if (e.first) audio.bossOuch();
      f.hold = Math.max(f.hold, e.first ? 110 : 60);
      fx.shake(Math.min(5, 2 + e.points / 90));
      fx.burst(x, y, 18, { colors: ['#ffffff', '#ff9c8c', '#d9483c'], speed: 120, up: 20, gravity: 160, life: 480 });
      fx.word(x, y - 20, `-${e.points}`, { color: '#ff9c8c', edge: COLORS.edge, scale: e.points >= 60 ? 2 : 1, life: 900, rise: 16 });
      if (e.first) {
        const { boss } = run;
        if (boss.loot.length || run.out.size) wordOver(x, y - 42, FREED[boss.id], { color: '#c4fbe0', life: 1200 });
        for (const l of boss.loot) { view.carry(l.kind, [boss.x, boss.y], [SPOTS[l.spot].x, SPOTS[l.spot].y]); view.put(l.spot, 420); }
        for (const i of run.out) { const [ox, oy] = spotXY(i); fx.burst(ox, oy, 8, { colors: ['#ffffff', '#bfe4ef', '#ffd970'], speed: 60, gravity: 180, life: 420 }); }
        if (run.out.size) audio.crack();
        if (Math.random() < 0.5) kip('bossHit', { ms: 1400 });
      }
      light();
    }
    function beaten(x, y) {
      const { boss } = run;
      for (const l of boss.loot) if (!shot.bossHits) { view.carry(l.kind, [boss.x, boss.y], [SPOTS[l.spot].x, SPOTS[l.spot].y]); view.put(l.spot, 420); }
      view.foeGone();
      audio.bossDown();
      flight.hold = Math.max(flight.hold, 320);
      fx.shake(6);
      fx.flash('#ffffff', 160, 0.5);
      for (const [n, speed] of [[40, 170], [26, 90]]) fx.burst(x, y, n, { colors: ['#ffffff', '#ffd970', '#ee8130', '#d9483c'], speed, up: 30, gravity: 150, life: 900, size: 2 });
      flight.down = boss.id;
    }

    /** Windows come on while the number climbs, for as much of it as counts. */
    function light() {
      if (run.last) return;
      const b = run.block;
      const now = flight.before + Math.round(flight.score * flight.share);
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
      headline(b.boss ? `${BOSSES[b.boss].name.toUpperCase()} IS BEATEN` : 'LIGHTS ON!', { color: '#ffd970', ms: b.boss ? 2200 : 1500 });
      kip(b.boss ? 'bossDown' : 'met', { ms: 2000, hop: 120 });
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
      keep(wasLast ? 'finish' : 'endTurn');
      const b = run.block;
      const close = !wasLast && run.turn === b.turns - 1 && b.power < b.need && b.power >= b.need * CLOSE;
      const a = at();
      const from = [a.board.x + 150, a.board.y - 24];
      view.setShot(0);
      flyer = gain ? { n: gain, all: Math.round(shot.score), share, age: 0, from, to: [30, 22] } : null;
      const { cheer: loud } = flight;
      shot = null;
      flight = null;
      if (close) { audio.close(); headline('SO CLOSE!', { small: `ONLY ${b.need - b.power} MORE`, color: '#ff8470', ms: 1500 }); kip('close', { ms: 2600 }); actor.feel('gasp', 1600); }
      else if (gain >= 400 && !wasLast) kip('huge', { ms: 2200, hop: 120 });
      else if (gain < 15 && Math.random() < 0.6) kip('dud', { ms: 2200 });
      else if (loud === 2 && Math.random() < 0.6) kip('chain', { ms: 1800 });
      wait(close ? 1500 : gain ? SETTLE_MS : 300, () => {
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
      if (did?.spots.length) { bossTakes(did); wait(TRICK_MS, nextTurn); } else nextTurn();
    }
    function nextTurn() {
      if (run.endTurn()) { endBlock(); return; }
      if (run.boss) { view.foeTo(run.boss); if (run.boss.id === 'moth') audio.flap(); }
      if (run.at === 0 && run.turn === 2 && offer('ask')) return;
      ask();
    }

    /** Nothing hit it this turn, so it does what it came for. */
    function bossTakes({ id, spots }) {
      go('trick');
      const { boss } = run;
      const word = { raccoon: 'STOLEN', fridge: 'FROZEN', moth: 'EATEN' }[id];
      view.foeDo('trick', TRICK_MS - 200);
      audio[{ raccoon: 'steal', fridge: 'freeze', moth: 'eat' }[id]]();
      spots.forEach((spot, i) => {
        const [x, y] = spotXY(spot);
        if (id === 'raccoon') view.carry(boss.loot.find((l) => l.spot === spot).kind, [SPOTS[spot].x, SPOTS[spot].y], [boss.x, boss.y], { after: i * 120 });
        fx.burst(x, y, 12, { colors: id === 'fridge' ? ['#ffffff', '#bfe4ef', '#7ab4d0'] : ['#ffd970', '#ee8130', '#7a4a3a'], speed: 60, gravity: 60, life: 520 });
        wordOver(x, y - 15, word, { color: '#ff8470', life: 1100 });
      });
      fx.shake(2);
      actor.feel('gasp', 900);
      if (!kip('bossTook', { once: true, ms: 2600 }) && Math.random() < 0.4) kip('bossTook', { ms: 2000 });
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
        headline(`BLOCK ${i + 1} STAYS DARK`, { small: end.lost ? '' : 'A FUSE BLEW, BUT THE NIGHT GOES ON', color: '#ff8470', ms: 1900 });
        if (!end.lost) wait(900, () => kip(run.fuses > 1 ? 'fuseMore' : 'fuse', { ms: 3200 }));
      }
      wait(end.lit ? 1050 : 1900, () => {
        if (end.lost) { lose(); return; }
        if (end.last) { lastLight(); return; }
        view.shown.power = run.nextBlock(); // what a long cable has brought
        audio.mix('board');
        if (!offer('arrange')) arrange();
      });
    }

    // ---------------------------------------------------------------- one of three
    /** Three finds to choose from; the first ones of a night are appliances only. False when there is nothing to choose. finds: the three, when they were drawn before. */
    function offer(next, finds = run.offer({ better: Boolean(loot), tools: !loot && next !== 'ask' })) {
      const list = run.free().length ? finds : finds.filter(({ id, tool }) => tool || run.board.includes(id)); // a full wall: only what gets better on its spot
      if (!list.length) return false;
      go('pick');
      keep('pick', { next, finds: list, loot });
      kip(loot ? 'loot' : 'pick', { ms: 2600 });
      pickItems = list.map(({ id, plus, tool }, i) => ({
        id: `btn-arcade-pick-${id}`, thing: id, plus, tool, mine: run.board.includes(id), label: `${told(id, plus).name}. ${told(id, plus).about}${tool ? '. Works all night' : ''}`, at: scenes.pickAt(i, list.length), onHot: () => audio.move(),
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
      wait(1300, NEXT[next]);
    }

    // ---------------------------------------------------------------- between blocks everything but a broken bulb may move
    function arrange() {
      go('arrange');
      keep('arrange');
      lifted = null;
      const b = run.block;
      const twist = b.twist ? TWISTS[b.twist] : null;
      const boss = b.boss ? BOSSES[b.boss] : null;
      const about = boss ? `${boss.name} is coming. ${boss.trick}` : twist ? twist.about : `${b.need} to go`;
      strip = { big: twist ? `BLOCK ${run.at + 1}: ${twist.name.toUpperCase()}` : `BLOCK ${run.at + 1}`, small: `${about}. MOVE WHAT YOU LIKE, OR START.`.toUpperCase(), color: boss ? '#ff8470' : COLORS.text, age: 0, ms: Infinity };
      if (twist) kip(b.twist, { ms: 3600 }); else kip('arrange', { ms: 3000 });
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
      keep('meet');
      audio.mix('boss', 0.4);
      audio.bossCome();
      actor.hush();
      actor.feel('gasp', 2400);
      const { name, trick, hit } = BOSSES[arrival];
      screen.announce(`${name}. ${trick}. ${hit}.`);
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
      wait(900, () => teach('boss', round(run.boss.spot, 40), ask));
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

    const overBoss = (x, y) => Boolean(run.boss) && Math.hypot(run.boss.x - x, run.boss.y - y) < run.boss.r;
    /** The bulb under a resting pointer, or under the keys between blocks. */
    function restOn(dt) {
      const a = at();
      const p = screen.pointer;
      let spot = null;
      if (['place', 'aim', 'arrange'].includes(phase) && !byKeys && p.inside && lifted === null) spot = overBoss(p.x - a.board.x, p.y - a.board.y) ? run.boss.spot : SPOTS.findIndex((s) => Math.hypot(a.board.x + s.x - p.x, a.board.y + s.y - p.y) < 11);
      if (phase === 'arrange' && byKeys && lifted === null) spot = cursor;
      if (rest.from && !byKeys && Math.hypot(p.x - rest.from[0], p.y - rest.from[1]) <= 3) spot = null; else rest.from = null;
      if (spot !== null && (spot < 0 || (run.board[spot] === 'plain' && run.boss?.spot !== spot))) spot = null;
      if (spot === rest.spot && !(phase === 'aim' && Math.hypot(p.x - (rest.x ?? p.x), p.y - (rest.y ?? p.y)) > 3)) rest.ms += dt;
      else rest = { spot, ms: 0, from: rest.from };
      [rest.x, rest.y] = [p.x, p.y];
    }
    function nameOf(spot) {
      const kind = run.board[spot];
      if (run.boss?.spot === spot) { const { name, trick, hit } = BOSSES[run.boss.id]; return { title: `${name}. ${trick}.`, note: `${hit}.`.toUpperCase() }; }
      if (isGadget(kind)) return { title: GADGETS[kind].name, note: told(kind, run.plus.has(kind)).about.toUpperCase() };
      const e = entryAt(spot);
      if (run.out.has(spot)) return { title: e ? e.card.name : 'A bulb of Kip\'s own', note: run.boss?.id === 'fridge' ? 'FROZEN. THE FIRST HIT FREES IT.' : 'OUT. THE FIRST HIT WAKES IT.' };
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
      g.x.globalAlpha = 0.6;
      g.ell(a.kip.x, a.kip.y, 38, 3, COLORS.edge);
      g.x.globalAlpha = 1;
      const cheers = ending ? ending.won : phase === 'fly' && flight?.cheer >= 2;
      actor.draw(g, a.kip.x, a.kip.y, { arms: cheers ? 'up' : 'hang' });
    }

    function drawBoard(g, a) {
      const inHand = run.owed;
      const b = run.block;
      const [here, out] = ending ? [ending.board, undefined] : shot ? [shot.board, shot.out] : [run.board, run.out]; // a spark sees what it has changed itself
      const ice = b.boss === 'fridge';
      view.drawWall(g, a);
      view.drawFields(g, a, { board: here, twist: ending ? null : run.twist, plus: run.plus, flying: phase === 'fly' });
      if (phase === 'place' && inHand) view.drawFree(g, a, run.free());
      const ghost = phase === 'place' && inHand ? { spot: cursor, kind: inHand } : phase === 'arrange' && lifted !== null ? { spot: cursor, kind: run.board[lifted], ok: cursor === lifted || run.board[cursor] !== 'dead' } : null;
      view.drawPegs(g, a, { board: here, out, ice, plus: run.plus, stored: run.stored / Math.max(20, b.need * 0.12), ghost, lifted: phase === 'arrange' ? lifted : null, hover: phase === 'arrange' && lifted === null && (byKeys || run.canLift(cursor)) ? cursor : null });
      if (run.boss && !shot && !ending && phase !== 'trick' && phase !== 'settle') view.drawMarked(g, a, run.boss.marked.filter((i) => isCard(run.board[i]) && !run.out.has(i)));
      view.drawFoe(g, a, 1 - view.shown.power / b.need);
      view.drawCarried(g, a);
      view.drawCable(g, a);
      if (phase === 'aim') { const p = aimLines(); for (const s of p.sides) view.drawAim(g, a, s); view.drawAim(g, a, p.main); }
      if (!ending) view.drawLauncher(g, a, angle, phase === 'aim');
      if (shot) view.drawSparks(g, a, shot.sparks);
      view.drawMeter(g, a, { run, fever: flight?.cheer >= 2 });
      if (phase === 'fly') view.drawShot(g, a, { share: flight.share });
      if (ending && !ending.city) scenes.drawKey(g, a, { tally: ending.tally, thing: view.thing, age });
      drawWords(g, a);
      if (rest.spot !== null && rest.ms > (byKeys ? 0 : phase === 'aim' ? NAME_AIMING_MS : NAME_AFTER_MS)) view.drawName(g, a, rest.spot, nameOf(rest.spot));
    }

    function drawWords(g, a) {
      if (strip && !(phase === 'fly' && strip.age > 700)) scenes.drawStrip(g, a, strip);
      else if (phase === 'place') scenes.drawPrompt(g, a, isGadget(run.owed) ? `PUT THE ${GADGETS[run.owed].name.toUpperCase()} ON THE WALL` : 'HANG YOUR BULB', asked < 4 ? 'CLICK A FREE SPOT, OR USE THE ARROWS AND ENTER' : isGadget(run.owed) ? told(run.owed, run.plus.has(run.owed)).about.toUpperCase() : '');
      else if (phase === 'aim') scenes.drawPrompt(g, a, `${run.boss ? `HIT ${BOSSES[run.boss.id].name.toUpperCase()}` : 'AIM AND FIRE'}${run.spark?.sparks > 1 ? `: ${['TWO', 'THREE', 'FOUR'][run.spark.sparks - 2]} SPARKS` : ''}`, shots < 3 ? 'CLICK TO FIRE, OR USE LEFT, RIGHT AND SPACE' : run.spark && run.spark.share < 1 ? `THIS SHOT COUNTS FOR ${run.spark.share === 0.5 ? 'HALF' : `${Math.round(run.spark.share * 100)}%`}` : '');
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
      if (!ending && phase !== 'pick' && phase !== 'meet') { scenes.drawSteps(g, a, STEP_OF[phase] ?? null, clock); scenes.drawTools(g, a, { tools: [...run.tools], streak: run.combo - (run.tools.has('button') ? 3 : 1), pointer: byKeys ? null : screen.pointer }); }
      if (phase === 'pick') scenes.drawPick(g, screen, { items, t: clock, age, from: loot, next: run.turn ? null : run.block });
      else if (phase === 'meet') { scenes.drawArrival(g, screen, { id: arrival, age, t: clock }); return; }
      else for (const it of items) scenes.drawButton(g, it, screen, clock);
      if (phase === 'tip') { scenes.drawTip(g, screen, { id: tip.id, spot: tip.spot(), age, t: clock }); return; }
      if (phase !== 'pick' || age > 260) actor.drawBubble(g, { x: a.kip.x - 4, y: a.kip.y - 84 }, screen.W, 1); // clear of the board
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
        if (Math.abs(x - a.kip.x) < 42 && y > a.kip.y - 74) { if (phase !== 'ask') { actor.hop(100); actor.feel(pickOne(['happy', 'cheeky', 'love', 'wink']), 1200); audio.jump(); } return; }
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
      strip = { big: 'BLOCK 1', small: `IT NEEDS ${run.block.need} POWER. YOU HAVE ${run.block.turns === 1 ? 'ONE CARD' : `${run.block.turns} CARDS`}.`, color: COLORS.text, age: 0, ms: 2600 };
      kip('start', { ms: 4200 });
      keep('start');
      go('verdict');
      const first = [...SPOTS.keys()].filter((i) => isCard(run.board[i]));
      first.forEach((spot, i) => { view.put(spot, 260 + i * 130); wait(260 + i * 130, () => { view.hit(spot); audio.put(); }); });
      wait(tips.seen('goal') ? 1500 : 900, () => teach('goal', onBoard(52, 90, 196, 76), () => teach('meter', onMeter(0, 6, 74, 96), () => { strip = null; ask(); })));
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
        start, ask: () => ask({ again: true }), marked: () => { count(saved.result.saves || null); answered(run.entry, { ...saved.result, heard: true }); }, place: () => (run.owed ? hold(next) : NEXT[next]()), aim, endTurn, endBlock, arrange, meet, lastAsk: lastLight, finish,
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
      destroy() { gone = true; later.length = 0; sheet.close(); },
      /** For the checks: where the game is, and the run itself. */
      get state() { return { phase, age, tip: tip?.id || null, reviews: { ...reviews }, cursor, angle, lock, asked, spent: { ...spent }, lifted, combo: view.shown.combo, shown: view.shown, sparks: shot ? shot.sparks.length : 0, fast: flight?.fast, run }; },
    };
  }

  registerGame({ id: 'bounce_back', pictures: PICTURES, create });
  parts.bounceBack = { create };
  if (inNode) module.exports = parts.bounceBack;
})(typeof window !== 'undefined' ? window : globalThis);
