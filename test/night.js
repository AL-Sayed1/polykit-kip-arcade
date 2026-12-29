// The addon in a PolyKit-like window that also has a clock, a canvas and the arcade's pictures. Whole nights of Bounce
// Back can be played in it in a moment, with every frame drawn; what is drawn where nothing can be is a mistake.
// Not a test file (no .test.js): bounce-night.test.js uses it.
const fs = require('node:fs');
const path = require('node:path');
const { loadAddon } = require(process.env.PKADDON_HARNESS);
const made = require('../.dev/decks.js');
const { seeded, livedIn } = require('./load.js');

const DIR = path.join(__dirname, '..');
const FRAME = 50; // ms, the longest step the screen takes at once

/** The decks of .dev/decks.js as PolyKit keeps them: with ids. */
const withIds = (list) => list.map((d) => {
  const id = `deck_${d.title.toLowerCase().replace(/\W+/g, '_')}`;
  return { priority: 'studying', tags: [], ...d, id, cards: d.cards.map((c, i) => ({ explanation: '', ...c, id: `${id}_${i + 1}` })) };
});
const decks = (titles = null) => withIds(made.decks().filter((d) => !titles || titles.includes(d.title)));
/** Ten more, to look for one among them. */
const shelfDecks = () => withIds(made.shelf());

/** opts: what loadAddon takes. seed: for everything the page leaves to chance. burrow: five Kiplings live there already; false for a player who has never been there. */
async function openWindow({ seed = 7, burrow = true, ...opts } = {}) {
  const h = await loadAddon(DIR, { quiet: true, ...opts });
  const doc = h.app.document;
  const make = h.app.kipChoices[0].value.constructor; // functions of the page's own world
  const win = make('return globalThis')();
  make('r', 'Math.random = r')(seeded(seed));
  const mistakes = [];
  if (burrow) fs.writeFileSync(path.join(h.dataDir, 'kiplings.json'), JSON.stringify(livedIn(require('./load.js')(), seed)));

  // ---------------------------------------------------------------- the clock
  let now = 1000;
  let frame = null;
  let ids = 0;
  let timers = [];
  win.performance = { now: () => now };
  win.setTimeout = (fn, ms = 0) => { ids += 1; timers.push({ id: ids, at: now + ms, fn }); return ids; };
  win.clearTimeout = (id) => { timers = timers.filter((t) => t.id !== id); };
  win.requestAnimationFrame = (fn) => { frame = fn; return 1; };
  win.cancelAnimationFrame = () => { frame = null; };
  const breathe = () => new Promise((r) => { setImmediate(r); });
  /** Lets this much time pass: timers, frames and whatever waits for an answer. */
  async function pass(ms = FRAME) {
    for (const end = now + ms; now < end;) {
      now += Math.min(FRAME, end - now);
      const due = timers.filter((t) => t.at <= now);
      timers = timers.filter((t) => t.at > now);
      for (const t of due) t.fn();
      const f = frame;
      frame = null;
      f?.(now);
      await breathe();
    }
  }
  async function until(test, what, most = 60000) {
    for (const end = now + most; !test();) { if (now > end) throw new Error(`Never came: ${what}`); await pass(); }
  }

  // ---------------------------------------------------------------- a canvas, and the pictures
  const gives = { getImageData: (_x, _y, w, k) => ({ data: new Uint8ClampedArray(w * k * 4) }), createImageData: (w, k) => ({ data: new Uint8ClampedArray(w * k * 4) }), createPattern: () => ({}), measureText: (t) => ({ width: String(t).length * 6 }) };
  const pen = (canvas) => new Proxy({ canvas }, {
    get: (o, k) => (k in o ? o[k] : (...args) => {
      const odd = args.find((a) => a === undefined || a === null || Number.isNaN(a));
      if (odd !== undefined || args.includes(undefined)) mistakes.push(`${String(k)}(${args.map((a) => (typeof a === 'object' && a ? 'picture' : a)).join(', ')})`);
      return gives[k]?.(...args);
    }),
    set: (o, k, v) => { if (typeof v === 'number' && Number.isNaN(v)) mistakes.push(`${String(k)} = NaN`); o[k] = v; return true; },
  });
  const Element = Object.getPrototypeOf(doc.createElement('canvas'));
  Object.assign(Element, { getContext() { this.pen ||= pen(this); return this.pen; }, getClientRects() { return [this.getBoundingClientRect()]; }, scrollBy() {} });
  win.Image = class {
    set src(url) {
      const file = path.join(DIR, decodeURI(String(url).replace('polykit-addon://kip-arcade/', '')));
      if (!fs.existsSync(file)) { mistakes.push(`there is no picture ${url}`); win.setTimeout(() => this.onerror?.()); return; }
      const head = fs.readFileSync(file);
      this.width = head.readUInt32BE(16);
      this.height = head.readUInt32BE(20);
      win.setTimeout(() => this.onload?.());
    }
  };

  // ---------------------------------------------------------------- PolyKit's question panel also takes keys
  h.app.questions.push = function push(rec) {
    rec.panel.element.addEventListener('keydown', (e) => { if (e.key === ' ') rec.answer(undefined); else if (/^[1-4]$/.test(e.key)) rec.rate(Number(e.key)); });
    return Array.prototype.push.call(this, rec);
  };

  let desk = null;
  const create = win.KipArcade.createStudyController;
  win.KipArcade.createStudyController = (o) => { desk = create(o); return desk; };

  const $ = (sel) => h.app.stage.element.querySelector(sel);
  const $$ = (sel) => [...h.app.stage.element.querySelectorAll(sel)];
  const inside = () => desk.inside;
  const state = () => ({ ...desk.getCurrentState(), ...(inside().game?.state || {}) });
  const KEYS = { Space: ' ' };
  /** A key, where the focus is. */
  function press(code, more = {}) {
    const at = doc.activeElement?.closest?.('.kip-arcade-question') && inside().sheet.open ? doc.activeElement : doc;
    for (const type of ['keydown', 'keyup']) at.dispatchEvent(Object.assign(new win.Event(type, { bubbles: true, key: KEYS[code] || code.replace(/^(Digit|Key)/, '') }), { code, ...more }));
  }
  /** A turn of the wheel over an element. Gives back whether somebody took it, so that the page there does not move by itself. */
  function wheel(at, deltaY) { const e = Object.assign(new win.Event('wheel', { bubbles: true, cancelable: true }), { deltaY }); at.dispatchEvent(e); return e.defaultPrevented; }
  function click(id) {
    const b = $(`#${id}`);
    if (!b) throw new Error(`There is no button ${id}; there are ${$$('button').map((x) => x.id).filter(Boolean).join(', ')}`);
    b.click();
  }

  // ---------------------------------------------------------------- the player
  const field = (n, text) => { n.focus(); n.value = String(text); n.dispatchEvent(new win.Event('input', { bubbles: true })); };
  const optionOf = (text) => $$('.kip-arcade-question-option').find((b) => b.querySelector('.kip-arcade-question-label').textContent === String(text));
  const pick = (text) => { const b = optionOf(text); if (!b) throw new Error(`No key says ${text}`); b.click(); };
  /** Answers the card that is open, the way that belongs to what is on it. */
  function answer(right) {
    const { card } = inside().sheet;
    const { q } = card;
    if (card.addon) { h.app.questions.at(-1).answer(q[right ? 'answerText' : 'nothing']); return; }
    if (card.selfMarked) { press('Space'); return; }
    if (!right) { $('.kip-arcade-question-small').click(); return; }
    const gaps = $$('.is-gap');
    if (q.options?.length) { for (const i of q.correctIndices) pick(q.options[i]); if (q.multiSelect) press('Enter'); return; }
    if (q.items?.length) q.items.slice(0, -1).forEach(pick);
    else if (q.pairs?.length) q.pairs.forEach((p) => pick(p.match));
    else if (q.markers?.length) {
      for (const z of q.dropzones) {
        const box = $('.kip-arcade-question-picture');
        const r = box.getBoundingClientRect();
        box.dispatchEvent(Object.assign(new win.Event('click', { bubbles: true }), { clientX: r.left + (r.width * z.x) / 100, clientY: r.top + (r.height * z.y) / 100 }));
      }
    } else if (q.dropzones?.length) q.dropzones.forEach((z) => pick(q.dragItems.find((d) => d.id === z.correctItemId).text));
    else if (gaps.length) q.blanks.forEach((b, i) => field(gaps[i], b.answer));
    else if ((q.blanks || q.gaps)?.length) (q.blanks || q.gaps).forEach((b) => pick(b.answer));
    else {
      const [, km, hours] = /goes (\S+) km in (\S+) hours/.exec($('.kip-arcade-question-front').textContent) || [];
      field($('.kip-arcade-question-field'), q.variables?.length ? km / hours : q.numericAnswer ?? q.acceptedAnswers[0]);
    }
    press('Enter');
  }

  const luck = seeded(seed + 1);
  /**
   * Plays on until `stop` says so, or the numbers of the night are there. know: how often a card is known, or a function of
   * the card. Returns what happened: the cards asked and the steps that were seen.
   */
  async function play({ know = 0.8, stop = () => false, most = 3600000 } = {}) {
    const knows = typeof know === 'function' ? know : () => luck() < know;
    const seen = { asked: [], phases: new Set(), picked: [] };
    let on = '';
    let sure = false;
    for (const end = now + most; now < end;) {
      await pass();
      const s = state();
      if (s.phase) seen.phases.add(s.phase);
      if (stop(s)) return seen;
      if (s.panel === 'board') { await pass(3000); press('Enter'); continue; }
      if (s.panel === 'results') { await pass(5000); return seen; }
      const { sheet, game } = inside();
      if (s.phase === 'ask' && sheet.open) {
        const { card } = sheet;
        const key = `${s.asked}/${game.state.run.last?.length ?? ''}/${card.id}`;
        if (key !== on) { on = key; sure = knows(card); seen.asked.push({ ...card.row, sure, back: game.state.run.entry.back }); await pass(400); answer(sure); continue; }
        await pass(400);
        if (card.selfMarked && !card.addon) press(sure ? 'Digit3' : 'Digit1'); else press('Space');
        await pass(100);
        continue;
      }
      if (s.lock > 0 || s.age < 300) continue;
      if (s.phase === 'pick') { const all = $$('button').filter((b) => b.id.startsWith('btn-arcade-pick-')); const b = all[Math.floor(luck() * all.length)]; seen.picked.push(b.id.replace('btn-arcade-pick-', '')); b.click(); continue; }
      if (s.phase === 'place') { for (let i = 0; i < 3; i += 1) press(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'][Math.floor(luck() * 4)]); press('Enter'); continue; }
      if (s.phase === 'aim') { press(luck() < 0.5 ? 'ArrowLeft' : 'ArrowRight'); press('Space'); continue; }
      if (s.phase === 'arrange') { press('Space'); continue; }
      if (s.phase === 'meet') { await pass(2500); press('Enter'); continue; }
      if (['tip', 'fly', 'lastAsk'].includes(s.phase)) press('Enter');
    }
    throw new Error(`The night did not end; it stands at ${JSON.stringify([state().phase, state().panel])}`);
  }

  // ---------------------------------------------------------------- the ways in
  /** Opens the study games from a deck's menu; without decks it is the study hall, as from the Study Hub's ribbon. */
  async function open(...titles) {
    const ids_ = titles.map((t) => h.deckList.find((d) => d.title === t).id);
    h.app.actions.find((a) => a.key === 'kip-arcade:study-games').run({ kind: 'deck', ids: ids_ });
    await pass(400);
  }
  /** To the blackboard, with these choices made on it: { cards, length, strength }. */
  async function board(choices = {}) {
    if (state().scene !== 'decks') click('btn-arcade-start-game');
    await pass(200);
    await until(() => inside().board?.ready && !/^Counting/.test(inside().board.summary.text), 'the board');
    for (const [key, value] of Object.entries(choices)) while (inside().prefs[key] !== value) { click(`btn-arcade-opt-${key}`); await pass(200); }
    return inside().board.summary.text;
  }
  /** From the title to the first card of a night. warned: what is pressed when some cards do not fit. */
  async function start({ warned = 'btn-arcade-warn-with', ...choices } = {}) {
    await board(choices);
    click('btn-arcade-decks-start');
    await until(() => state().scene === 'play' || state().panel, 'the night');
    if (state().panel === 'warn') { click(warned); await until(() => state().scene === 'play', 'the night'); }
  }
  return {
    wheel,
    h, win, doc, mistakes, pass, until, press, click, answer, play, open, board, start, state, inside, $, $$,
    stored: (key) => h.plain(h.app.api.storage.get(key, null)),
    get desk() { return desk; },
    errors: () => [...h.problems.filter((p) => p.level === 'error').map((p) => p.message || JSON.stringify(p)), ...new Set(mistakes)],
    close: () => { frame = null; timers = []; return h.close(); },
  };
}

module.exports = { openWindow, decks, shelfDecks, DIR };
