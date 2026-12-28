// The study games' own ways to answer a card of PolyKit's. Which one a card gets follows from what is on it: options
// to pick from, items to order, gaps to fill, a picture to pin, something to type, or only an answer to turn over. The
// marking is PolyKit's (answerCheck.js), so an answer is worth here what it is worth in a study deck. Cards of an addon's
// question type do not come here: PolyKit shows those itself (sheet.js).
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { verdictOf, plain } = parts.studyFeed;
  const Check = parts.answerCheck;

  const VERDICTS = [
    { verdict: 'missed', share: 0, label: 'Missed' },
    { verdict: 'partly', share: 0.5, label: 'Partly' },
    { verdict: 'right', share: 1, label: 'Knew It' },
  ];
  const PLACES = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
  const ENTER = ['Enter', 'NumpadEnter'];
  const PIN_STEP = { far: 4, near: 1 }; // percent of the picture, for the arrows

  const el = (tag, className, text) => { const n = root.document.createElement(tag); if (className) n.className = className; if (text !== undefined) n.textContent = text; return n; };
  const shuffle = (list) => { const out = [...list]; for (let i = out.length - 1; i > 0; i -= 1) { const k = Math.floor(Math.random() * (i + 1)); [out[i], out[k]] = [out[k], out[i]]; } return out; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /**
   * ui: what the panel gives them: { key, button, small, open(), turnOver(answer, buttons), marked(result, ctx), bar(...nodes), picture(ref) }.
   * Every way takes (card, ctx) and returns what stands under the question. ctx: { answer, give, back }.
   */
  function createWays({ ui, audio }) {
    const { key, button, small, open, turnOver, marked, bar } = ui;

    /** What PolyKit makes of an answer. One slipped letter counts as right here, and is pointed out. */
    function mark(card, answer, extra) {
      const res = Check.scoreAnswer(card, answer, extra);
      return res.near ? { ...verdictOf({ score: 1, tag: '' }), near: res.near } : verdictOf(res);
    }
    const done = (go) => button('Done', 'Enter', 'kip-arcade-question-reveal', go);
    const dontKnow = (go, hint = '0') => small('I Don\'t Know', hint, go);

    // ---------------------------------------------------------------- pieces
    /** Texts to press, with their numbers. */
    function options(texts, onPick) {
      const box = el('div', `kip-arcade-question-options${texts.some((t) => t.length > 16) ? ' is-wide' : ''}`);
      const list = texts.map((text, i) => {
        const b = el('button', 'kip-arcade-question-btn kip-arcade-question-option');
        b.type = 'button';
        b.append(key(i < 9 ? String(i + 1) : ''), el('span', 'kip-arcade-question-label', text));
        b.addEventListener('click', () => onPick(i));
        box.append(b);
        return b;
      });
      return { box, list, across: box.classList.contains('is-wide') ? 1 : 2 };
    }

    /** The arrows go from key to key. across: how many stand side by side. */
    function moveAlong(list, code, across) {
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -across, ArrowDown: across }[code];
      if (!by || (across === 3 && Math.abs(by) === 3)) return false;
      const at = list.indexOf(root.document.activeElement);
      const to = at < 0 ? (by > 0 ? 0 : list.length - 1) : (at + by + list.length) % list.length;
      list[to].focus({ preventScroll: false });
      audio.move();
      return true;
    }

    /** The picture of a card, in a frame that things can be put on. */
    function picture(card) {
      const box = el('div', 'kip-arcade-question-picture');
      box.append(ui.picture(card.backgroundImage));
      return box;
    }

    // ---------------------------------------------------------------- the ways
    /** A card nothing can mark but the player: turn it over, then say how it went. */
    function self(card, { answer, give, back }) {
      answer.append(plain(card.answerText) ? el('p', 'kip-arcade-question-back', card.answerText) : el('p', 'kip-arcade-question-more', 'This card has no answer written on it.'));
      if (card.explanation) answer.append(el('p', 'kip-arcade-question-more', card.explanation));
      if (!back) answer.append(el('p', 'kip-arcade-question-hint', 'You mark this one yourself. If you missed it you still get the peg, and the card comes back.'));
      const rate = (i) => { if (open()?.revealed) give({ verdict: VERDICTS[i].verdict, share: VERDICTS[i].share, tag: VERDICTS[i].verdict, self: true }); };
      const buttons = VERDICTS.map((v, i) => { const b = button(v.label, `Key ${i + 1}`, 'kip-arcade-question-rate', () => rate(i)); b.dataset.verdict = v.verdict; return b; });
      const turn = () => { if (!open() || open().revealed) return; audio.reveal(); turnOver(answer, buttons); };
      bar(button('Turn It Over', 'Space', 'kip-arcade-question-reveal', turn));
      open().keys = (e, { press, digit }) => {
        if (!open().revealed) { if (press) turn(); return press; }
        if (digit >= 1 && digit <= 3) { rate(digit - 1); return true; }
        return moveAlong(buttons, e.code, 3);
      };
      return [];
    }

    /** One of several, or a few of them. */
    function choose(card, ctx) {
      const texts = Check.getOptions(card).map(String);
      const right = Check.getCorrectOptions(card);
      const several = Boolean(card.multiSelect) || right.size > 1;
      const picked = new Set();
      const settle = (answer) => {
        if (!open() || open().revealed) return;
        list.forEach((b, i) => { b.disabled = true; b.classList.remove('is-picked'); b.classList.add(right.has(i) ? 'is-right' : answer.includes(i) ? 'is-wrong' : 'is-out'); });
        marked(mark(card, answer), { ...ctx, card });
      };
      const pick = (i) => {
        if (open()?.revealed) return;
        if (!several) { settle([i]); return; }
        if (picked.has(i)) picked.delete(i); else picked.add(i);
        audio.click();
        list[i].classList.toggle('is-picked', picked.has(i));
        list[i].setAttribute('aria-pressed', String(picked.has(i)));
        ready.disabled = !picked.size;
      };
      const { box, list, across } = options(texts, pick);
      const ready = done(() => { if (picked.size) settle([...picked]); });
      ready.disabled = true;
      const unknown = dontKnow(() => settle([]));
      if (several) bar(ready, unknown); else bar(unknown);
      open().keys = (e, { digit }) => {
        if (digit === 0) { settle([]); return true; }
        if (digit <= list.length) { pick(digit - 1); return true; }
        if (several && ENTER.includes(e.code) && picked.size) { settle([...picked]); return true; }
        return moveAlong(list, e.code, across);
      };
      return several ? [el('p', 'kip-arcade-question-hint', 'More than one can be right.'), box] : [box];
    }

    /** Steps to put in order: each press gives the next place, a second press takes it back. */
    function sort(card, ctx) {
      const steps = card.items.map(String);
      let texts = shuffle(steps);
      for (let i = 0; i < 9 && texts.every((t, k) => t === steps[k]); i += 1) texts = shuffle(steps);
      let picked = [];
      const places = [];
      const say = () => { places.forEach((p, i) => { const n = picked.indexOf(i); p.textContent = n < 0 ? '' : PLACES[n] || String(n + 1); list[i].classList.toggle('is-picked', n >= 0); }); ready.disabled = picked.length < texts.length; };
      const pick = (i) => {
        if (open()?.revealed) return;
        const n = picked.indexOf(i);
        if (n === texts.length - 1) return; // it went there by itself: whoever presses every step means to keep it
        picked = n < 0 ? [...picked, i] : picked.slice(0, n);
        // the last one can only go in one place
        if (n < 0 && picked.length === texts.length - 1) picked.push(texts.findIndex((_, k) => !picked.includes(k)));
        audio.click();
        say();
      };
      const settle = (answered) => {
        if (!open() || open().revealed || (answered && picked.length < texts.length)) return;
        list.forEach((b, i) => { b.disabled = true; b.classList.remove('is-picked'); b.classList.add(!answered ? 'is-out' : steps[picked.indexOf(i)] === texts[i] ? 'is-right' : 'is-wrong'); });
        marked(mark(card, answered ? picked.map((i) => texts[i]) : []), { ...ctx, card, right: steps.join(', ') });
      };
      const { box, list, across } = options(texts, pick);
      list.forEach((b) => { const p = el('span', 'kip-arcade-question-place'); places.push(p); b.append(p); });
      const ready = done(() => settle(true));
      say();
      bar(ready, dontKnow(() => settle(false)));
      open().keys = (e, { press, digit, onButton }) => {
        if (digit === 0) { settle(false); return true; }
        if (digit <= list.length) { pick(digit - 1); return true; }
        if (press && (e.code !== 'Space' || !onButton) && picked.length === texts.length) { settle(true); return true; }
        return moveAlong(list, e.code, across);
      };
      return [box];
    }

    /** A short answer, typed. calc: the numbers PolyKit drew for this card. */
    function type(card, ctx) {
      const { calc } = ctx;
      const unit = calc?.unit || card.unit;
      const field = el('input', 'kip-arcade-question-field');
      Object.assign(field, { type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 120, placeholder: unit ? `Type your answer in ${unit}` : 'Type your answer' });
      field.setAttribute('aria-label', 'Your answer');
      const settle = (answered) => {
        if (!open() || open().revealed || (answered && !field.value.trim())) return;
        const result = mark(card, answered ? field.value : '', { calc });
        field.disabled = true;
        field.classList.add(result.verdict === 'right' ? 'is-right' : 'is-wrong');
        const number = calc ? `${Math.round(calc.expected * 1000) / 1000}${unit ? ` ${unit}` : ''}` : '';
        marked(result, { ...ctx, card, right: number || card.answerText || Check.getAcceptedAnswers(card)[0] });
      };
      const ready = done(() => settle(true));
      ready.disabled = true;
      field.addEventListener('input', () => { ready.disabled = !field.value.trim(); audio.key(); });
      bar(ready, dontKnow(() => settle(false), ''));
      open().focus = () => field.focus({ preventScroll: true });
      open().keys = (e, { onButton }) => {
        if (ENTER.includes(e.code)) { if (onButton) return false; settle(true); return true; }
        if (e.target !== field && !onButton && e.key?.length === 1) field.focus({ preventScroll: true }); // the letter lands in the field
        return false;
      };
      return [field];
    }

    /**
     * Gaps to fill. gaps: [{ id, words: the texts it can take, or null to type one, right }]. place(nodes): puts the gaps
     * where they belong and returns what holds them. A word goes in the gap that is lit; the next empty one lights up.
     */
    function fill(card, ctx, gaps, place) {
      const given = new Map(); // gap id → text
      let at = 0;
      let words = null; // the texts on the keys now
      let keys = { box: el('div'), list: [], across: 2 };
      const shelf = el('div');
      const orders = new Map(); // one shuffle for every set of words
      const orderOf = (gap) => { const k = gap.words.join('\n'); if (!orders.has(k)) orders.set(k, shuffle([...new Set(gap.words)])); return orders.get(k); };
      const full = () => gaps.every((g) => String(given.get(g.id) || '').trim());
      const typed = gaps.every((g) => !g.words);

      const nodes = gaps.map((gap, i) => {
        const n = gap.words ? el('button', 'kip-arcade-question-btn kip-arcade-question-gap') : el('input', 'kip-arcade-question-field is-gap');
        if (gap.words) { n.type = 'button'; n.addEventListener('click', () => { if (open()?.revealed) return; given.delete(gap.id); audio.back(); go(i); }); } else {
          Object.assign(n, { type: 'text', autocomplete: 'off', spellcheck: false, maxLength: 80 });
          n.size = clamp(String(gap.right || '').length, 6, 14);
          n.addEventListener('focus', () => { at = i; say(); });
          n.addEventListener('input', () => { given.set(gap.id, n.value); audio.key(); say(); });
        }
        n.setAttribute('aria-label', `Gap ${i + 1}`);
        return n;
      });
      function say() {
        gaps.forEach((gap, i) => {
          const lit = i === at && !open()?.revealed;
          nodes[i].classList.toggle('is-lit', lit);
          if (gap.words) { nodes[i].textContent = given.get(gap.id) || String(i + 1); nodes[i].classList.toggle('is-filled', given.has(gap.id)); }
        });
        const used = new Set(given.values());
        keys.list.forEach((b, i) => b.classList.toggle('is-used', used.has(words[i])));
        ready.disabled = !full();
      }
      function go(i) {
        at = i;
        const gap = gaps[at];
        const next = gap.words ? orderOf(gap) : null;
        if (next !== words) { words = next; keys = words ? options(words, put) : { box: el('div'), list: [], across: 2 }; shelf.replaceChildren(keys.box); ui.layout(); }
        if (!gap.words) nodes[at].focus({ preventScroll: false });
        say();
      }
      function put(i) {
        if (open()?.revealed || !words) return;
        given.set(gaps[at].id, words[i]);
        audio.click();
        // on to the next gap that is still empty; the last word stays lit until the answer is given
        const next = gaps.findIndex((_, k) => !given.has(gaps[(at + 1 + k) % gaps.length].id));
        if (next >= 0) go((at + 1 + next) % gaps.length); else say();
      }
      function settle(answered) {
        if (!open() || open().revealed || (answered && !full())) return;
        const result = mark(card, answered ? Object.fromEntries(given) : {});
        const alone = gaps.map((g) => answered && g.isRight(String(given.get(g.id) || '')));
        gaps.forEach((gap, i) => { nodes[i].disabled = true; nodes[i].classList.remove('is-lit'); nodes[i].classList.add(alone[i] ? 'is-right' : 'is-wrong'); if (!alone[i]) { if (gap.words) nodes[i].textContent = gap.right; else nodes[i].value = gap.right; } });
        shelf.replaceChildren();
        marked(result, { ...ctx, card, right: '' });
      }
      const ready = done(() => settle(true));
      ready.disabled = true;
      bar(ready, dontKnow(() => settle(false), typed ? '' : '0'));
      open().focus = () => { if (!gaps[at].words) nodes[at].focus({ preventScroll: true }); };
      open().keys = (e, { press, digit, onButton }) => {
        const inField = nodes.includes(e.target) && e.target.tagName === 'INPUT';
        if (ENTER.includes(e.code) && !(onButton && !full())) {
          if (full()) { settle(true); return true; }
          const next = gaps.findIndex((g) => !String(given.get(g.id) || '').trim());
          if (inField && next >= 0) { go(next); return true; }
          return false;
        }
        if (inField) return false;
        if (digit === 0) { settle(false); return true; }
        if (digit <= keys.list.length) { put(digit - 1); return true; }
        if (e.code === 'Backspace' && given.size) { const last = [...given.keys()].pop(); given.delete(last); audio.back(); go(gaps.findIndex((g) => g.id === last)); return true; }
        if (press) return false;
        return keys.list.length ? moveAlong(keys.list, e.code, keys.across) : false;
      };
      const holder = place(nodes);
      go(0);
      return [holder, shelf];
    }

    /** Gaps in a line of text. */
    function gapsInText(card, ctx) {
      const own = card.blanks || card.gaps || [];
      const pool = (card.choices || []).map((c) => ({ text: String(c?.text ?? c), group: c?.group }));
      const gaps = own.map((b, i) => {
        const id = Number(b.index ?? i + 1);
        const texts = (b.options?.length ? b.options : b.choices || []).map((o) => String(o?.text ?? o));
        const fits = pool.filter((w) => b.group === undefined || w.group === undefined || w.group === b.group).map((w) => w.text);
        const words = texts.length ? texts : fits.length ? fits : null;
        return { id, words, right: String(b.answer ?? ''), isRight: (said) => Check.scoreAnswer({ ...card, [card.blanks ? 'blanks' : 'gaps']: [{ ...b, index: id }] }, { [id]: said }).score === 1 };
      });
      return fill(card, ctx, gaps, (nodes) => {
        const text = el('p', 'kip-arcade-question-text');
        const from = card.template || plainTemplate(card.templateHtml);
        for (const [i, piece] of from.split(/\{\{(\d+)\}\}/).entries()) {
          if (i % 2 === 0) text.append(piece);
          else { const k = gaps.findIndex((g) => g.id === Number(piece)); if (k >= 0) text.append(nodes[k]); }
        }
        return text;
      });
    }
    const plainTemplate = (html) => String(html || '').replace(/<[^>]*>/g, ' ');

    /** Two columns that belong together. */
    function pairUp(card, ctx) {
      const words = [...card.pairs.map((p) => String(p.match || '')), ...(card.distractors || []).map(String)].filter(Boolean);
      const gaps = card.pairs.map((p, i) => ({ id: i, words, right: String(p.match), isRight: (said) => said === String(p.match) })).filter((g) => card.pairs[g.id].match);
      return fill(card, ctx, gaps, (nodes) => {
        const box = el('div', 'kip-arcade-question-pairs');
        gaps.forEach((g, i) => { const row = el('div', 'kip-arcade-question-pair'); row.append(el('span', '', String(card.pairs[g.id].prompt || '')), nodes[i]); box.append(row); });
        return box;
      });
    }

    /** Names to put on a picture. */
    function nameParts(card, ctx) {
      const items = Check.getCanonicalDragItems(card);
      const zones = Check.getCanonicalImageZones(card).filter((z) => z.correctItemId);
      const nameOf = (id) => items.find((it) => it.id === id)?.text || '';
      const gaps = zones.map((z) => ({ id: z.id, zone: z, words: items.filter((it) => it.group === z.group).map((it) => it.text), right: nameOf(z.correctItemId), isRight: (said) => said === nameOf(z.correctItemId) }));
      // PolyKit marks by the id of a name
      const byId = { ...card, dropzones: card.dropzones.map((z) => ({ ...z, correctItemId: nameOf(String(z.correctItemId)) || z.correctItemId })) };
      return fill(byId, { ...ctx, card }, gaps, (nodes) => {
        const box = picture(card);
        gaps.forEach((g, i) => { Object.assign(nodes[i].style, { left: `${g.zone.x}%`, top: `${g.zone.y}%` }); box.append(nodes[i]); });
        return box;
      });
    }

    /** Pins to put on a picture, one after the other. */
    function pin(card, ctx) {
      const zones = Check.getCanonicalMarkerZones(card);
      const markers = Check.getCanonicalMarkers(card);
      const names = (markers.length ? markers : [{ id: '', label: 'Pin', count: 1 }]).flatMap((m) => Array.from({ length: Math.max(1, m.count, zones.filter((z) => z.markerId === m.id).length) }, () => m));
      const pins = names.map(() => null);
      let at = 0;
      const aim = { x: 50, y: 50, on: false };
      const box = picture(card);
      box.classList.add('is-aimed');
      const cross = el('span', 'kip-arcade-question-cross');
      const flags = names.map((m) => { const n = el('span', 'kip-arcade-question-pin'); n.append(el('span', '', m.label)); n.hidden = true; box.append(n); return n; });
      box.append(cross);
      const { box: shelf, list } = options(names.map((m) => m.label), (i) => { at = i; audio.click(); say(); });
      const put = (n, x, y) => Object.assign(n.style, { left: `${x}%`, top: `${y}%` });
      function say() {
        flags.forEach((n, i) => { n.hidden = !pins[i]; if (pins[i]) put(n, pins[i].x, pins[i].y); });
        list.forEach((b, i) => { b.classList.toggle('is-picked', i === at); b.classList.toggle('is-used', Boolean(pins[i]) && i !== at); });
        cross.hidden = !aim.on;
        put(cross, aim.x, aim.y);
        ready.disabled = !pins.some(Boolean);
      }
      function drop(x, y) {
        if (open()?.revealed) return;
        pins[at] = { markerId: names[at].id, x, y };
        audio.click();
        const next = names.findIndex((_, k) => !pins[(at + 1 + k) % names.length]);
        if (next >= 0) at = (at + 1 + next) % names.length;
        say();
      }
      function settle(answered) {
        if (!open() || open().revealed || (answered && !pins.some(Boolean))) return;
        const result = mark(card, answered ? pins.filter(Boolean) : []);
        aim.on = false;
        say();
        names.forEach((m, i) => { if (pins[i]) flags[i].classList.add(zones.some((z) => (!z.markerId || z.markerId === m.id) && Check.hitTestZone(pins[i].x, pins[i].y, z)) ? 'is-right' : 'is-wrong'); });
        for (const z of zones) {
          if (pins.some((p) => p && (!z.markerId || z.markerId === p.markerId) && Check.hitTestZone(p.x, p.y, z))) continue;
          const n = el('span', 'kip-arcade-question-pin is-answer');
          n.append(el('span', '', markers.find((m) => m.id === z.markerId)?.label || z.label));
          put(n, z.x, z.y);
          box.append(n);
        }
        list.forEach((b) => { b.disabled = true; });
        shelf.remove();
        box.classList.remove('is-aimed');
        marked(result, { ...ctx, card, right: '' });
      }
      box.addEventListener('click', (e) => { const r = box.getBoundingClientRect(); aim.on = false; drop(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100), clamp(((e.clientY - r.top) / r.height) * 100, 0, 100)); });
      const ready = done(() => settle(true));
      bar(ready, dontKnow(() => settle(false)));
      say();
      open().keys = (e, { digit }) => {
        if (digit === 0) { settle(false); return true; }
        if (digit <= list.length) { at = digit - 1; audio.click(); say(); return true; }
        if (ENTER.includes(e.code) && pins.some(Boolean)) { settle(true); return true; }
        if (e.code === 'Space' || ENTER.includes(e.code)) { if (!aim.on) { aim.on = true; say(); } else drop(aim.x, aim.y); return true; }
        const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code];
        if (!way) return false;
        const step = e.shiftKey ? PIN_STEP.near : PIN_STEP.far;
        Object.assign(aim, { on: true, x: clamp(aim.x + way[0] * step, 0, 100), y: clamp(aim.y + way[1] * step, 0, 100) });
        say();
        return true;
      };
      return [box, shelf];
    }

    /** From what is on the card to the way it is answered. */
    function wayFor(card, selfMarked) {
      if (selfMarked) return self;
      if (Check.getOptions(card).length) return choose;
      if (card.items?.length) return sort;
      if (card.pairs?.length) return pairUp;
      if (card.dropzones?.length) return card.dropzones.some((z) => z.correctItemId) ? nameParts : pin;
      if ((card.blanks || card.gaps)?.length && (card.template || card.templateHtml)) return gapsInText;
      return type;
    }

    return { wayFor };
  }

  const api = { createWays, VERDICTS };
  parts.studyWays = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
