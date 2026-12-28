// The panel a question of a study game stands on. It hangs from the scaffolding on two chains and is painted like the
// rest (styles/sheet.css), but it is an ordinary part of the page: real text that wraps, scrolls and can be read aloud.
//
// PolyKit's own cards are answered in the game's ways (ways.js). A question that an addon added is PolyKit's to show and
// to mark, exactly as in a study deck, and the panel only dresses it (styles/questions.css). So the maker of a question
// type needs to know nothing about the arcade. Either way the mark an answer got is the rating that is saved: nobody is
// asked how well they knew something that has just been checked.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, pickOne } = parts.kipPixel;
  const { verdictOf } = parts.studyFeed;
  const { createWays, VERDICTS } = parts.studyWays;
  const { drawNumbers } = parts.cardText;

  // In painted pixels:
  const WIDE = 288;
  const ROOMY = 392; // for an addon's question that would have to scroll
  const TOP = 60; // where it hangs, under the launcher
  const PIPE = 40; // the pipe its chains are hooked to
  const EDGE = 4;
  const LEAVE_MS = 190;
  const READ_MS = 340; // a press this soon after the card came, or after its answer did, was meant for something else
  const SLOW_MS = 400; // a card that takes longer says so
  const SAVE_MS = 4000; // a review that takes longer is not going to be saved
  const LIKE = 1.5; // one painted pixel is this many of PolyKit's: its sizes grow with the picture
  const WORDS = { right: ['Right!', 'That\'s it!', 'Exactly!'], partly: ['Partly right'], missed: ['Not this time'] };
  // What a look-again list says, by the tag an answer left behind. A tag that is not here reads "Missed".
  const TAG_WORDS = { skipped: 'Not answered', missed: 'Missed', partly: 'Partly right', order: 'Right steps, wrong order', scale: 'Right digits, wrong size. Check the units.' };
  const tagWords = (tag, wonBack) => `${Object.hasOwn(TAG_WORDS, tag) ? TAG_WORDS[tag] : TAG_WORDS.missed}${wonBack ? ', then right' : ''}`;
  const NEWS_MS = 8000; // how long after a press on an addon's question its news may move the card
  const ENTER_KEYS = ['Enter', 'NumpadEnter'];
  const PRESS = ['Space', ...ENTER_KEYS];
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const REACH = 'button, input, select, textarea, a[href], [tabindex]';

  const el = (tag, className, text) => { const n = root.document.createElement(tag); if (className) n.className = className; if (text !== undefined) n.textContent = text; return n; };
  const isField = (n) => Boolean(n) && ((n.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(n.type)) || ['TEXTAREA', 'SELECT'].includes(n.tagName) || n.isContentEditable);

  /**
   * screen: the pixel screen it hangs in. audio: for its small sounds. text: the reader of card texts (cardText.js).
   * ask(host, { deckId, cardId, onAnswer, onRated }): PolyKit's question panel. saves(): whether answers are saved as reviews at all. save(card, right): saves the review of a
   * card the game asked itself, and resolves with whether that worked. onOpen(row): goes to a card of the look-again list.
   */
  function createSheet({ screen, audio, text, ask: mount, saves = () => false, save: keep = async () => true, onDone = () => {}, onOpen = null }) {
    const sheet = el('section', 'kip-arcade-question');
    sheet.setAttribute('role', 'dialog');
    sheet.tabIndex = -1;
    sheet.hidden = true;
    const head = el('header', 'kip-arcade-question-head');
    const body = el('div', 'kip-arcade-question-body');
    const bar = el('div', 'kip-arcade-question-bar');
    screen.view.appendChild(sheet);
    // { kind: 'card' | 'list', since }. A card of the game's: revealed, keys(e, info), focus(). An addon's: panel, answered.
    let open = null;
    let roomy = false;
    // Where it hangs and how it is dressed: over Bounce Back's board, unless the game says otherwise (hang).
    const USUAL = { skin: '', top: TOP, least: EDGE, pipe: PIPE, across: 234, anchored: true, missed: 'you still get the peg, and the card comes back' }; // missed: what happens then, for whoever marks a card themself
    let place = USUAL;

    // ---------------------------------------------------------------- its place
    /**
     * Its pixels are as large as the scene's, to the nearest whole one of the display. It is laid out in the display's
     * own pixels and scaled back, so that letters and painted edges stay sharp at any zoom.
     */
    function layout() {
      const { s, W, H } = screen;
      const d = root.devicePixelRatio || 1;
      const u = Math.max(1, Math.round(s * d));
      const view = screen.view.getBoundingClientRect();
      const snap = (v, from) => Math.round((from + v) * d) / d - from;
      const [w, h] = [W * s, H * s];
      const [ox, oy] = [(W - 480) / 2, place.anchored ? H - 270 : 0]; // the scene's own corner
      const room = Math.floor(((w - EDGE * 2 * s) * d) / u);
      const pipe = (oy + place.pipe) * s;
      let wide = Math.min(WIDE, room);
      const fits = () => {
        sheet.style.width = `${wide * u}px`;
        sheet.classList.remove('is-long');
        const long = body.scrollHeight > body.clientHeight + 1;
        sheet.classList.toggle('is-long', long);
        return !long;
      };
      sheet.style.setProperty('--u', `${u}px`);
      sheet.style.setProperty('--like', String(u / LIKE + 1e-5)); // a hair over, so that whole pixels stay whole
      sheet.style.maxHeight = `${Math.floor(((h - (place.least + EDGE) * s) * d) / u) * u}px`;
      const at = body.scrollTop;
      if (roomy) wide = Math.min(ROOMY, room);
      if (!fits() && !roomy && open?.host) { roomy = true; wide = Math.min(ROOMY, room); fits(); }
      body.scrollTop = at;
      // It hangs over the board. A tall card is pulled up until all of it can be seen.
      const [across, tall] = [(wide * u) / d, sheet.offsetHeight / d];
      const top = Math.max(place.least * s, Math.min((oy + place.top) * s, h - EDGE * s - tall));
      const left = Math.max(EDGE * s, Math.min((ox + place.across) * s - across / 2, w - EDGE * s - across));
      sheet.style.transform = `translate(${snap(left, view.left)}px, ${snap(top, view.top)}px) scale(${1 / d})`; // its place in fractions, which left and top would round
      sharpen();
      const onPipe = open?.kind !== 'list' && top > pipe + (place.anchored ? 6 : 0) * s;
      sheet.style.setProperty('--chain', `${Math.round((onPipe ? top - pipe : top) * d)}px`);
    }

    /** Words in the middle of a button may start on half a pixel, which blurs them: one pixel more on the right moves them. */
    function sharpen() {
      const from = sheet.getBoundingClientRect().left;
      for (const b of bar.querySelectorAll('.kip-arcade-question-btn')) {
        b.style.paddingRight = '';
        const x = ((b.firstElementChild || b).getBoundingClientRect().left - from) * (root.devicePixelRatio || 1);
        if (Math.abs(x - Math.round(x)) > 0.2) b.style.paddingRight = '1px';
      }
    }

    function show(kind, label) {
      sheet.replaceChildren(head, body, bar);
      sheet.setAttribute('aria-label', label);
      sheet.classList.remove('is-leaving', 'is-coming', 'is-settled', 'is-waiting');
      sheet.hidden = false;
      body.scrollTop = 0;
      layout();
      void sheet.offsetWidth; // starts the entrance again
      sheet.classList.add('is-coming');
      sheet.dataset.kind = kind;
      open.since = performance.now();
      audio.lower();
    }

    /** Up and away. The answer counts at once; the panel needs a moment to leave. */
    function leave() {
      const { panel } = open;
      open = null;
      root.document.activeElement?.blur?.();
      sheet.classList.remove('is-coming', 'is-settled');
      sheet.classList.add('is-leaving');
      setTimeout(() => { panel?.close(); if (!open) { sheet.hidden = true; sheet.classList.remove('is-leaving'); } }, still() ? 0 : LEAVE_MS);
    }
    // What is on it grows when an answer comes to light, or a line is typed.
    const grown = root.ResizeObserver ? new root.ResizeObserver(() => { if (open && !sheet.hidden) { if (performance.now() - open.since > 400) sheet.classList.add('is-settled'); layout(); } }) : null;

    /**
     * An addon's question can say something new under its answer, such as a notice to agree to. After a press on it, what
     * comes to light below the part that is seen is scrolled up; while something is typed nothing moves.
     */
    let pressed = 0;
    const news = root.MutationObserver ? new root.MutationObserver((list) => {
      if (!open?.panel || open.answered || performance.now() - pressed > NEWS_MS || !sheet.classList.contains('is-long')) return;
      const shown = list.flatMap((m) => (m.type === 'attributes' ? [m.target] : [...m.addedNodes])).filter((n) => n.nodeType === 1 && n.isConnected && n.getClientRects().length).pop();
      if (!shown) return;
      const [a, b] = [shown.getBoundingClientRect(), body.getBoundingClientRect()];
      const below = a.bottom - b.bottom;
      if (below > 0) body.scrollBy({ top: Math.min(below / b.height * body.clientHeight + 12, Math.max(0, (a.top - b.top) / b.height * body.clientHeight)), behavior: 'instant' });
    }) : null;

    // A dialog that a question opens over the page, such as a picture seen large, is dressed like the question.
    const dress = (n) => {
      if (!open || n.nodeType !== 1 || !(n.matches('[aria-modal="true"]') || n.querySelector('[aria-modal="true"]'))) return;
      n.classList.add('kip-arcade-question-host', 'is-over');
      n.style.setProperty('--like', sheet.style.getPropertyValue('--like'));
    };
    const over = root.MutationObserver ? new root.MutationObserver((list) => { for (const m of list) m.addedNodes.forEach(dress); }) : null;
    over?.observe(root.document.body, { childList: true });

    const key = (text) => { const k = el('kbd', 'kip-arcade-question-key', text); k.setAttribute('aria-hidden', 'true'); return k; };
    function button(label, hint, className, onClick) {
      const b = el('button', `kip-arcade-question-btn ${className}`);
      b.type = 'button';
      b.append(el('span', 'kip-arcade-question-label', label), key(hint));
      b.addEventListener('click', onClick);
      return b;
    }

    // ---------------------------------------------------------------- a card
    /**
     * card: as the feed gives it. number, of, back (it has been missed before), last (the last light), notes ([[text, class]],
     * instead of what Bounce Back says about a heavy card). marked(verdict) runs
     * when the answer has been marked. Resolves with { verdict, share, tag, self, heard }, or { broken: true } when the
     * card could not be asked.
     */
    function ask({ card, number, of, back = false, last = false, notes: more = null, marked = null }) {
      return new Promise((done) => {
        const now = { kind: 'card', card, since: performance.now(), tell: marked };
        const mine = () => open === now;
        now.give = (result) => { if (!mine()) return; leave(); if (!result.broken) onDone(card); done(result); };
        open = now;
        roomy = false;
        const label = `Card ${number} of ${of}`;
        const notes = [];
        if (back) notes.push(['Back again', 'is-back']);
        if (more) notes.push(...more); else if (card.heavy && !back) notes.push(['Three sparks', 'is-heavy']);
        if (card.selfMarked) notes.push(['Mark it yourself', '']);
        head.replaceChildren(el('span', 'kip-arcade-question-plate', last ? `Last Light ${number} of ${of}` : label), ...notes.map(([text, cls]) => el('span', `kip-arcade-question-note ${cls}`, text)));
        if (notes.length < 2) head.append(el('span', 'kip-arcade-question-deck', card.deck));
        bar.className = 'kip-arcade-question-bar';
        bar.replaceChildren();
        delete sheet.dataset.verdict;
        if (card.addon || !card.q) askPolyKit(now, mine, label); else askHere(now, label, back);
      });
    }

    /** A card of PolyKit's own, answered in one of the game's ways. */
    function askHere(now, label, back) {
      const { card } = now;
      now.revealed = false;
      const answer = el('div', 'kip-arcade-question-answer');
      answer.hidden = true;
      const calc = drawNumbers(card.q);
      const front = text.question(card.q, { numbers: calc, onSize: () => { if (open) layout(); } });
      try {
        const rows = ways.wayFor(card.q, card.selfMarked)(card.q, { answer, give: (r) => now.give('saved' in r ? r : { ...r, saved: save(card, r.verdict === 'right') }), back, calc, missed: place.missed });
        body.replaceChildren(front, ...rows, answer);
      } catch (err) { console.error('[kip arcade] a card could not be shown', err); now.give({ broken: true }); return; }
      show('card', label);
      grown?.disconnect();
      for (const row of body.children) grown?.observe(row); // a gap that is filled can make a line more
      sheet.focus({ preventScroll: true });
      now.focus?.();
    }

    /** The answer comes to light under the question, with new keys below it. */
    function turnOver(answer, buttons) {
      open.revealed = true;
      open.answered = performance.now();
      answer.hidden = false;
      bar.replaceChildren(...buttons);
      sheet.classList.add('is-settled');
      sheet.focus({ preventScroll: true });
      layout();
      if (sheet.classList.contains('is-long')) body.scrollTop = Math.max(0, answer.offsetTop - body.offsetTop - body.clientHeight / 3);
    }

    /** Resolves with whether PolyKit has the review; null when none is meant to be saved. */
    const save = (card, right) => (saves() ? keep(card, right) : null);

    /** It has been marked: says so, shows what is right, and waits to be sent away. right: the answer, when the keys do not show it. */
    function marked(result, { card, answer, give, right = '' }) {
      if (!open || open.revealed) return;
      answer.dataset.verdict = result.verdict;
      answer.append(el('p', 'kip-arcade-question-verdict', result.tag === 'skipped' ? 'The answer' : pickOne(WORDS[result.verdict])));
      if (right) answer.append(el('p', 'kip-arcade-question-back', right));
      if (result.near) answer.append(el('p', 'kip-arcade-question-more', 'One letter was off.'));
      if (result.tag === 'scale') answer.append(el('p', 'kip-arcade-question-more', 'Right digits, wrong size. Check the units.'));
      if (card.explanation) answer.append(el('p', 'kip-arcade-question-more', card.explanation));
      open.tell?.(result.verdict, { verdict: result.verdict, share: result.share, tag: result.tag, self: false, saves: saves() });
      // A wrong answer makes no sound.
      if (result.verdict === 'right') audio.right(); else if (result.verdict === 'partly') audio.partly();
      const saved = save(open.card, result.verdict === 'right');
      const mine = open;
      saved?.then((ok) => { if (!ok && open === mine) { answer.append(notSaved()); layout(); } });
      const go = () => { if (open?.revealed && performance.now() - open.answered > READ_MS) give({ ...result, self: false, heard: true, saved }); };
      open.keys = (_e, { press }) => { if (press) go(); return press; };
      turnOver(answer, [button('Continue', 'Space', 'kip-arcade-question-reveal', go)]);
      screen.announce(answer.textContent);
    }
    const notSaved = () => el('p', 'kip-arcade-question-more is-alert', 'PolyKit could not save this review.');
    const ways = createWays({ audio, ui: { key, button, small: (label, hint, onClick) => button(label, hint, 'kip-arcade-question-small', onClick), open: () => open, bar: (...nodes) => bar.replaceChildren(...nodes), picture: (ref) => text.picture(ref, { onSize: () => { if (open) layout(); } }), turnOver, marked, layout: () => { if (open) layout(); } } });

    // ---------------------------------------------------------------- an addon's question
    /** PolyKit's question panel, on this one. */
    function askPolyKit(now, mine, label) {
      const { card } = now;
      Object.assign(now, { panel: null, answered: null, host: el('div', 'kip-arcade-question-host') });
      const { host } = now;
      body.replaceChildren(host);
      const slow = setTimeout(() => { if (mine() && !now.panel) { host.append(el('p', 'kip-arcade-question-wait', 'Getting your next card')); show('card', label); } }, SLOW_MS);
      let done = null; // what goes to the game once PolyKit has the review
      const answered = (result) => {
        if (!mine()) return;
        now.answered = performance.now();
        setTimeout(() => { if (mine()) toAnswer(host); }, 0); // the panel has put what it says under the answer by then
        if (result.score === null) { askPlayer(); return; }
        const { verdict } = verdictOf(result);
        sheet.dataset.verdict = verdict;
        const word = el('span', 'kip-arcade-question-result', result.tag === 'skipped' ? 'The answer' : pickOne(WORDS[verdict]));
        head.replaceChildren(head.firstChild, word);
        now.tell?.(verdict, saves() ? null : { ...verdictOf(result), self: false, saves: false });
        // A wrong answer makes no sound.
        if (verdict === 'right') audio.right(); else if (verdict === 'partly') audio.partly();
        screen.announce(word.textContent);
        const go = () => { if (performance.now() - now.answered > READ_MS) hand({ ...verdictOf(result), self: false, heard: true }); };
        now.keys = (_e, { press }) => { if (press) go(); return press; };
        bar.replaceChildren(button('Continue', 'Space', 'kip-arcade-question-reveal', go));
        layout();
      };
      /** The answer was only shown, or this type cannot mark one: the player says how it went, as with a flashcard. */
      function askPlayer() {
        audio.reveal();
        head.replaceChildren(head.firstChild, el('span', 'kip-arcade-question-result', 'Did you know it?'));
        const pick = (i) => { const v = VERDICTS[i]; if (v && performance.now() - now.answered > READ_MS) hand({ verdict: v.verdict, share: v.share, tag: v.verdict, self: true, heard: false }); };
        const keys = VERDICTS.map((v, i) => { const b = button(v.label, `Key ${i + 1}`, 'kip-arcade-question-rate', () => pick(i)); b.dataset.verdict = v.verdict; return b; });
        now.keys = (_e, { digit }) => { if (digit >= 1 && digit <= 3) { pick(digit - 1); return true; } return false; };
        bar.replaceChildren(...keys);
        layout();
      }
      /** Gives PolyKit's panel the rating that goes with the answer, by the key it takes ratings with. It saves the review. */
      function hand(result) {
        if (done || !mine()) return;
        if (!saves()) { now.give({ ...result, saved: null }); return; } // the panel is closed with its rating not given
        done = result;
        press(now.panel.element, result.verdict === 'right' ? '3' : '1');
        const since = performance.now();
        const wait = () => {
          if (!mine()) return;
          const failed = String(now.panel.element.querySelector('[role="status"]')?.textContent || '').trim();
          if (failed || performance.now() - since > SAVE_MS) now.give({ ...done, saved: Promise.resolve(false) }); else setTimeout(wait, 80);
        };
        setTimeout(wait, 80);
      }
      const rated = (result) => now.give({ ...(done || { ...verdictOf(result), self: result.marking === 'self', heard: result.marking !== 'self' }), saved: Promise.resolve(true) });

      Promise.resolve().then(() => mount(host, { deckId: card.deckId, cardId: card.cardId, onAnswer: answered, onRated: rated })).then((panel) => {
        clearTimeout(slow);
        if (!mine()) { panel.close(); return; }
        now.panel = panel;
        host.replaceChildren(panel.element);
        panel.element.addEventListener('keydown', roam);
        if (sheet.dataset.kind !== 'card' || sheet.hidden || sheet.classList.contains('is-leaving')) show('card', label); else layout();
        grown?.disconnect();
        grown?.observe(host);
        news?.disconnect();
        news?.observe(host, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
        panel.focus();
      }).catch((err) => { clearTimeout(slow); console.error('[kip arcade] a card could not be shown', err); now.give({ broken: true }); });
    }

    /** On a card that has to be scrolled: down to what the answer brought to light, but not past where it starts. */
    function toAnswer(host) {
      layout();
      if (!sheet.classList.contains('is-long')) return;
      const shown = [...host.querySelectorAll('.study-feedback-box, .study-qp-mark')].find((n) => n.getClientRects().length);
      const end = body.scrollHeight - body.clientHeight;
      const from = shown ? body.scrollTop + shown.getBoundingClientRect().top - body.getBoundingClientRect().top : end;
      body.scrollTo({ top: Math.min(end, from), behavior: 'instant' });
    }

    // ---------------------------------------------------------------- the look-again list
    /** rows: [{ deckId, cardId, name, front, back, tag, wonBack }]. Resolves when it is closed. title, note: another name for it, and what stands beside it. */
    function list(rows, { title = 'Look Again', note = rows.length === 1 ? 'One card' : `${rows.length} cards` } = {}) {
      return new Promise((done) => {
        head.replaceChildren(el('h2', 'kip-arcade-question-plate', title));
        if (rows.length && note) head.append(el('span', 'kip-arcade-question-deck', note));
        const all = rows.length ? el('ol', 'kip-arcade-question-list') : el('p', 'kip-arcade-question-front', 'Nothing to look at again.');
        for (const row of rows) {
          const li = el('li', row.wonBack ? 'is-won' : '');
          li.append(el('p', 'kip-arcade-question-row', row.front), el('p', 'kip-arcade-question-row-back', row.back || 'No answer written'));
          if (row.tag !== '') li.append(el('p', 'kip-arcade-question-row-tag', tagWords(row.tag, row.wonBack)));
          if (onOpen && row.cardId) { const b = el('button', 'kip-arcade-question-btn kip-arcade-question-small', 'Open Card'); b.type = 'button'; b.setAttribute('aria-label', `Open the card ${row.name} in PolyKit`); b.addEventListener('click', () => { audio.click(); onOpen(row); }); li.append(b); }
          all.append(li);
        }
        const close = () => { if (open?.kind !== 'list') return; leave(); done(); };
        body.replaceChildren(all);
        bar.className = 'kip-arcade-question-bar';
        bar.replaceChildren(button('Done', 'Enter', 'kip-arcade-question-reveal', () => { audio.back(); close(); }));
        delete sheet.dataset.verdict;
        roomy = false;
        open = { kind: 'list', close };
        show('list', title);
        sheet.focus({ preventScroll: true });
      });
    }

    // ---------------------------------------------------------------- keys
    /** The arrows go from one thing to the next, whatever they are, unless the question uses them itself. */
    function roam(e) {
      const way = ARROWS[e.key];
      if (!way || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || isField(e.target)) return;
      const all = [...open.panel.element.querySelectorAll(REACH)].filter((n) => !n.disabled && n.tabIndex >= 0 && n.getClientRects().length);
      if (!all.length) return;
      const mid = (n) => { const r = n.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
      let to = null;
      if (!all.includes(e.target)) to = way[0] + way[1] > 0 ? all[0] : all[all.length - 1];
      else {
        const [x, y] = mid(e.target);
        let best = Infinity;
        for (const n of all) {
          const [a, b] = mid(n);
          const along = (a - x) * way[0] + (b - y) * way[1];
          const aside = Math.abs((a - x) * way[1]) + Math.abs((b - y) * way[0]);
          if (n !== e.target && along > 2 && along + aside * 2 < best) { best = along + aside * 2; to = n; }
        }
      }
      e.preventDefault();
      if (!to) { body.scrollBy({ top: way[1] * body.clientHeight * 0.4 }); return; }
      to.focus();
      audio.move();
    }

    /** Presses that were still meant for the shot, or for the answer that has just been given. */
    const early = () => open?.kind === 'card' && performance.now() - Math.max(open.since, open.answered || 0) < READ_MS;
    const swallow = (e) => { e.preventDefault(); e.stopPropagation(); };
    let passing = false; // a key of ours is on its way to PolyKit's panel
    function press(to, key) { passing = true; to.dispatchEvent(new root.KeyboardEvent('keydown', { key, code: `Digit${key}`, bubbles: true, cancelable: true })); passing = false; }
    sheet.addEventListener('keydown', (e) => {
      if (passing) return;
      // Once an addon's question has its answer the panel has nothing more to ask: its rating keys stay out of reach.
      if (open?.panel && open.answered && e.key !== 'Escape' && e.key !== 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) { if (e.target.closest('.kip-arcade-question-btn') && PRESS.includes(e.code)) return; swallow(e); if (!e.repeat) onKey(e); return; }
      if (open?.kind === 'list') { if (PRESS.includes(e.code) && !e.repeat && !e.target.closest('button')) { swallow(e); open.close(); } else if (ARROWS[e.key]?.[1]) { swallow(e); body.scrollBy({ top: ARROWS[e.key][1] * body.clientHeight * 0.4 }); } return; }
      if (PRESS.includes(e.code) && ((early() && !(isField(e.target) && !open.answered)) || (e.repeat && !isField(e.target)))) swallow(e);
    }, true);
    sheet.addEventListener('keydown', (e) => { if (!passing && open?.keys && !open.panel && onKey(e)) e.preventDefault(); });
    for (const type of ['click', 'pointerdown']) sheet.addEventListener(type, (e) => { if (early() && !isField(e.target)) swallow(e); }, true);
    // The small sounds of an addon's question, which makes none itself.
    sheet.addEventListener('input', () => { pressed = 0; if (open?.panel) audio.key(); });
    sheet.addEventListener('click', (e) => { if (open?.panel && e.target.closest('button')) { pressed = performance.now(); audio.click(); } });
    sheet.addEventListener('keydown', (e) => { if (open?.panel && ENTER_KEYS.includes(e.code) && (e.ctrlKey || e.metaKey || !isField(e.target))) pressed = performance.now(); }, true);

    /** A key for the panel, wherever the focus is. True when it took it. */
    function onKey(e) {
      if (!open || sheet.hidden || e.ctrlKey || e.metaKey || e.altKey) return false;
      if (open.kind === 'list') { if (PRESS.includes(e.code) && !e.repeat) { open.close(); return true; } sheet.focus({ preventScroll: true }); return false; }
      if (open.keys) {
        if (e.repeat) return false;
        const digit = Number(/^(?:Digit|Numpad)(\d)$/.exec(e.code)?.[1] ?? NaN);
        if (open.keys(e, { press: PRESS.includes(e.code), digit, onButton: Boolean(e.target?.closest?.('button')) })) return true;
        const down = ARROWS[e.key]?.[1];
        if (down && sheet.classList.contains('is-long')) { body.scrollBy({ top: down * body.clientHeight * 0.4 }); return true; }
        return false;
      }
      if (!open.panel) return PRESS.includes(e.code);
      open.panel.focus(); // a letter lands in the field that has the focus now
      const to = root.document.activeElement;
      if (isField(to) && e.key.length === 1) return false;
      to?.dispatchEvent(new root.KeyboardEvent('keydown', { key: e.key, code: e.code, shiftKey: e.shiftKey, repeat: e.repeat, bubbles: true, cancelable: true }));
      return true;
    }
    // Letters that were still on their way when the first card came change its height.
    // The lettering is fetched before the first question needs it, and what is open by then is measured again.
    const fonts = root.document.fonts;
    if (fonts?.load) Promise.allSettled(['Kip Arcade', 'Kip Arcade Small', 'Kip Arcade Code'].map((name) => fonts.load(`10px '${name}'`))).then(() => { if (open && !sheet.hidden) layout(); });

    let had = null; // what had the focus before the pause
    return {
      /** For the checks: the card that is asked. */
      get card() { return open?.card || null; },
      ask, list,
      /** Where it hangs and how it is dressed, for another game than Bounce Back; without anything, as usual. */
      hang(how = null) { sheet.classList.remove(...[place.skin].filter(Boolean)); place = { ...USUAL, ...how }; if (place.skin) sheet.classList.add(place.skin); },
      layout() { if (open && !sheet.hidden) layout(); },
      onKey,
      get open() { return Boolean(open); },
      get answered() { return Boolean(open?.answered); },
      /** From the pause menu: the way out of a card that cannot be answered. It counts as not answered, and comes back. */
      skip() { if (open?.kind === 'card') open.give({ verdict: 'missed', share: 0, tag: 'skipped', self: false, heard: true, saved: null }); },
      /** The pause screen covers it, and gives it back as it was. */
      hide() { if (open) { had = sheet.contains(root.document.activeElement) ? root.document.activeElement : null; sheet.hidden = true; root.document.activeElement?.blur?.(); } },
      show() { if (open) { sheet.classList.remove('is-coming'); sheet.classList.add('is-settled'); sheet.hidden = false; layout(); if (had?.isConnected) had.focus({ preventScroll: true }); else if (open.focus && !open.revealed) open.focus(); else (open.panel || sheet).focus(); had = null; } },
      /** Away at once, with no answer. A list that is open counts as closed. */
      close() { const was = open; if (was?.kind === 'list') { was.close(); return; } was?.panel?.close(); open = null; sheet.hidden = true; },
      destroy() { open = null; over?.disconnect(); grown?.disconnect(); news?.disconnect(); sheet.remove(); },
    };
  }

  const api = { createSheet, tagWords };
  parts.studySheet = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
