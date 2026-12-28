// The study games: runs them. The study hall, a game's title, the blackboard where the cards are chosen, the game itself,
// its pause screen and its results, on the arcade's own screen. The break games have core.js; what differs here is that a
// question may be open over the picture, that the cards are the player's own, and that a night can be left at any
// moment and goes on where it was.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { STUDY_GAMES } = parts.catalog;
  const { getHighScoreForDifficulty, recordGameResult, loadSetting, saveSetting } = parts.stats;
  const { createArcadeAudio } = parts.audio;
  const { createScreen } = parts.screen;
  const { createTitle, titlePictures } = parts.titles;
  const { createFx, shade, tint } = parts.fx;
  const { Actor } = parts.actor;
  const { want } = parts.images;
  const { wrap } = parts.text;
  const { getGameModule } = parts.registry;
  const { still, pickOne } = parts.kipPixel;
  const { STRENGTHS, LENGTHS, PER_BLOCK, SAVE_V } = parts.bounceRules;
  const { LINES } = parts.bounceLines;
  const { createBounceSound } = parts.bounceSound;
  const { createCardText } = parts.cardText;
  const { createSheet } = parts.studySheet;
  const { readCards, inOrder, withAsked, unchecked, checkedOnly } = parts.studyFeed;
  const { menus, bounceScenes: scenes, deskScenes: desk } = parts;

  const REVEAL_MS = 260;
  const CITY_MS = 2600; // how long the lit city is seen on its own
  const BOARD_MS = 3200; // and the finished wall before it
  const WAIT_MS = 400; // PolyKit is asked for cards this long before the screen says so
  const SAVE_MS = 6000;
  const RUN_KEY = 'bounceRun';
  const PREFS_KEY = 'bouncePrefs';
  const TIPS_KEY = 'bounceTips';
  const ASKED_KEY = 'bounceAsked'; // when each card was last asked here
  const RUN_V = 1;
  const SOUNDS = [['all', 'Music + Effects'], ['effects', 'Effects'], ['off', 'Off']];
  const ENOUGH = 15; // with this many cards due, only those are asked unless the player says otherwise
  const CARDS = { due: 'Only What Is Due', all: 'Due, Then Others', deck: 'The Whole Deck' };
  const NOTHING_DUE = 'Nothing is due here. Try: The Whole Deck';
  const HELP = {
    cards: { due: 'Only cards PolyKit wants to ask today.', all: 'What is due comes first. Then others from the same decks.', deck: 'Every card, due or not. The ones you had longest ago come first.' },
    length: { full: 'Five blocks, 25 cards, two bosses.', short: 'Three blocks, 15 cards, one boss.' },
    strength: { calm: 'Blocks need less power. For tired evenings.', stormy: 'The night as it is meant.', wild: 'Blocks need a third more power.' },
    deck: 'Tick the decks you want. They are mixed together.',
    start: 'Ready when you are!',
  };
  const ABOUT = {
    reviews: { off: 'Just for fun: playing does not change when PolyKit asks your cards.', on: 'Every answer is saved in PolyKit, as if you had studied the card.' },
    sound: 'The band waits outside while a question is open.', full: 'The arcade remembers this for next time.', tips: { on: 'Tips show up as things happen.', off: 'You have seen the tips. Turn them on to see them again.' } };
  const CONTROLS = 'Click a spot to hang a bulb, move to aim, click to fire. Or: arrows and Enter hang it, left and right aim, Shift for small steps, Space fires. Esc pauses.';

  /**
   * study: how PolyKit is reached (app/app.js): decks(), queue(options), ask(host, options), card(deckId, cardId), picture(ref),
   * open(deckId, cardId). The rest is as for the arcade's own controller (core.js).
   */
  function createStudyController({ hostEl, study, getFullscreen = () => false, onToggleFullscreen = () => {}, getCompanionContext = () => ({}), loadMusic = async () => null, onClose = () => {} }) {
    const context = () => getCompanionContext() || {};
    const look = () => context().custom || {};
    const [meta] = STUDY_GAMES;
    const module = getGameModule(meta.id);

    const arcade = createArcadeAudio({ load: loadMusic });
    arcade.setSound(loadSetting('sound', 'all'));
    const audio = createBounceSound(arcade);

    let scene = null; // hall, title, decks or play
    let panel = null; // over the scene: options, how, ask, warn, pause, board or results
    let title = null;
    let game = null;
    let run = null; // the night being played: { score, best, paused, over, ids, prefs, rows }
    let results = null;
    let hall = null;
    let board = null; // the blackboard: { decks, top, summary, rows, turn }
    let decks = []; // what PolyKit has, as study.decks() gives it
    let ticked = new Set();
    let fromHall = false; // whether there is a hall to go back to
    let items = []; // the buttons of the menu that is open
    let gameItems = []; // what the game itself put on the screen
    let how = null; // { page, age, back }
    let question = null; // a question before something is lost: { title, text }
    let warned = null; // { found, age, go } while the warning about cards is up
    let waiting = null; // { age } while PolyKit is asked
    let clock = 0;
    let since = 0;
    let shape = '';
    let destroyed = false;

    const fx = createFx();
    const screen = createScreen({ host: hostEl, className: `is-flair-${look().arcadeFlair || 'classic'}`, onFrame: frame, onKey, onPointer });
    const actor = new Actor({ look: look(), canDraw: screen.canDraw });
    const text = createCardText({ read: study.picture });
    const sheet = createSheet({ screen, audio, text, ask: study.ask, save: saveReview, saves: () => prefs.reviews, onDone: (card) => saveSetting(ASKED_KEY, withAsked(asked(), card)), onOpen: (row) => { leave(); study.open(row.deckId, row.cardId); } });

    const given = () => { const p = loadSetting(PREFS_KEY, null) || {}; const one = (v, of, or) => (Object.hasOwn(of, v) ? v : or); return { strength: one(p.strength, STRENGTHS, 'stormy'), length: one(p.length, LENGTHS, 'full'), cards: one(p.cards, CARDS, null), reviews: p.reviews === true }; };
    let prefs = given();
    const asked = () => loadSetting(ASKED_KEY, {});
    const setPrefs = (change) => { prefs = { ...prefs, ...change }; saveSetting(PREFS_KEY, prefs); };
    const scoreKey = (p = prefs) => `${p.strength}_${p.length}`;
    const best = (p) => getHighScoreForDifficulty(meta.id, scoreKey(p));
    const tips = {
      list: () => loadSetting(TIPS_KEY, []),
      seen: (id) => tips.list().includes(id),
      mark: (id) => { if (!tips.seen(id)) saveSetting(TIPS_KEY, [...tips.list(), id]); },
    };
    /** The night that was left open, or null. One of another version is not touched, and not offered. */
    function openRun() { const r = loadSetting(RUN_KEY, null); return r?.v === RUN_V && r.data?.run?.v === SAVE_V && Array.isArray(r.rows) ? r : null; }

    // ---------------------------------------------------------------- PolyKit
    /**
     * Saves the review of a card the game has shown and marked itself. PolyKit's own question panel does it, off the page: the
     * answer is shown (Space) and rated with its documented keys, 3 for known and 1 for not. Resolves with whether it is saved.
     */
    function saveReview(card, right) {
      return new Promise((resolve) => {
        const press = (p, key, code) => p.element.dispatchEvent(new root.KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true }));
        let opened = null;
        let over = false;
        const end = (ok) => { if (over) return; over = true; resolve(ok); opened?.close(); };
        const from = root.performance.now();
        const watch = () => {
          if (over) return;
          const failed = String(opened.element.querySelector('[role="status"]')?.textContent || '').trim();
          if (failed || root.performance.now() - from > SAVE_MS) end(false); else setTimeout(watch, 80);
        };
        study.ask(root.document.createElement('div'), { deckId: card.deckId, cardId: card.cardId, onRated: () => end(true) }).then((p) => {
          opened = p;
          press(p, ' ', 'Space');
          press(p, right ? '3' : '1', right ? 'Digit3' : 'Digit1');
          setTimeout(watch, 80);
        }).catch(() => end(false));
      });
    }

    /** The cards that could be asked tonight, as rows of PolyKit's queue, the first ones first. choice: one of CARDS. */
    async function gather(deckIds, choice) {
      if (!deckIds.length) return [];
      const { cards } = await study.queue({ deckIds, limit: 500, ...(choice === 'due' ? {} : { due: false }) });
      return inOrder(cards, choice, asked());
    }
    const needed = (p = prefs) => LENGTHS[p.length].blocks * PER_BLOCK;

    // ---------------------------------------------------------------- buttons
    const place = (list) => { for (const it of list) Object.assign(it, screen.button(it.id)); };
    function setItems(list, focus) { items = list; gameItems = []; screen.setButtons(list, { focus }); place(items); }
    const buttonSound = (fn, sound = 'select') => (...args) => { audio[sound](); fn(...args); };
    let lastHot = null;
    function hotSound() { if (lastHot !== screen.hot) { lastHot = screen.hot; if (since > 200) audio.move(); } }

    function clearScene() {
      game?.destroy();
      sheet.close();
      title?.leave();
      game = null; title = null; run = null; results = null; panel = null; hall = null; board = null; how = null; question = null; warned = null; waiting = null;
      fx.clear();
      actor.hush();
      actor.away = false;
      actor.costume({});
      since = 0;
    }

    function leave() { destroy(); onClose(); }

    const soundLabel = () => `Sound: ${SOUNDS.find(([id]) => id === arcade.getSound())[1]}`;
    function stepSound(by = 1) {
      const at = SOUNDS.findIndex(([id]) => id === arcade.getSound());
      const next = SOUNDS[(at + by + SOUNDS.length) % SOUNDS.length][0];
      arcade.setSound(next);
      saveSetting('sound', next);
    }
    const fullLabel = () => (getFullscreen() ? 'Exit Full Screen' : 'Full Screen');
    function toggleFull() { onToggleFullscreen(); syncFullscreen(); }
    function syncFullscreen() {
      for (const it of items) if (it.id === 'btn-arcade-menu-fullscreen' || it.id === 'btn-arcade-pause-fullscreen') { it.label = fullLabel(); screen.relabel(it.id, it.label); }
      if (panel === 'options') openOptions('full');
      screen.layout();
      sheet.layout();
    }

    // ---------------------------------------------------------------- the study hall
    function openHall() {
      clearScene();
      scene = 'hall';
      fromHall = true;
      want(['title/study', 'title/forfun', 'cabinet/bounce', ...titlePictures(meta.id)]);
      audio.silence();
      arcade.music('hall', 0.8);
      const at = screen.W / 2 - 70;
      hall = { walker: { x: at, to: null, facing: 1, moving: false } };
      const cabinet = { id: `btn-arcade-cabinet-${meta.id}`, label: `Play ${meta.title}`, at: desk.cabinetAt, data: { arcadePick: meta.id }, onHot: hotSound, onClick: buttonSound(() => openTitle()) };
      setItems([
        cabinet,
        { id: 'btn-arcade-close', label: 'Close', at: (s) => ({ x: s.W - 34, y: 2, w: 30, h: 13 }), onHot: hotSound, onClick: buttonSound(leave, 'back') },
        { id: 'btn-arcade-menu-fullscreen', label: fullLabel(), at: (s) => ({ x: s.W - 108, y: 2, w: 70, h: 13 }), onHot: hotSound, onClick: buttonSound(toggleFull) },
      ], cabinet.id);
      screen.announce(`Study games. ${desk.FOR_FUN} ${meta.title}. ${meta.tagline}`);
    }
    async function loadDecks() { decks = await study.decks(); return decks; }

    // ---------------------------------------------------------------- the title
    function openTitle({ settled = false } = {}) {
      clearScene();
      scene = 'title';
      want([...titlePictures(meta.id), ...module.pictures, 'title/decks']);
      title = createTitle(meta.id, { actor, audio });
      if (settled) title.logo('settled');
      actor.dress(look());
      actor.mood('smile');
      titleButtons();
      arcade.music(null);
      audio.music('title', 0.5);
      screen.announce(`${meta.title}. ${meta.tagline} ${CONTROLS}`);
    }
    function titleButtons(focus = null) {
      const kept = openRun();
      const list = [
        ...(kept ? [{ id: 'btn-arcade-continue', label: 'Continue', onClick: buttonSound(goOn) }] : []),
        { id: 'btn-arcade-start-game', label: kept ? 'New Night' : 'Play', onClick: buttonSound(() => openDecks()) },
        { id: 'btn-arcade-how', label: 'How to Play', onClick: buttonSound(() => openHow()) },
        { id: 'btn-arcade-options', label: 'Options', onClick: buttonSound(() => openOptions()) },
        ...(fromHall ? [{ id: 'btn-arcade-all-games', label: 'Study Games', onClick: buttonSound(openHall, 'back') }] : []),
        { id: 'btn-arcade-menu-back', label: 'Back to PolyKit', onClick: buttonSound(leave, 'back') },
      ];
      list.forEach((it, i) => { it.at = menus.titleLine(i, list.length); it.onHot = hotSound; });
      setItems(list, focus || list[0].id);
    }
    const nightName = (p = prefs) => `${LENGTHS[p.length].name}, ${STRENGTHS[p.strength].name}`.toUpperCase();
    function titleNote() {
      const kept = openRun();
      if (!kept) return 'JUST FOR FUN. IT DOES NOT REPLACE STUDYING.';
      const { at, blocks, total } = kept.data.run;
      return `OPEN NIGHT: BLOCK ${at + 1} OF ${blocks.length}, ${total} POWER`;
    }

    // ---------------------------------------------------------------- options
    function optionRows() {
      const seen = tips.list().length > 0;
      return [
        { key: 'sound', label: 'Sound', value: soundLabel().slice(7), about: ABOUT.sound, step: stepSound },
        { key: 'full', label: 'Full Screen', value: getFullscreen() ? 'On' : 'Off', about: ABOUT.full, step: toggleFull },
        { key: 'reviews', label: 'Save Reviews', value: prefs.reviews ? 'On' : 'Off', about: ABOUT.reviews[prefs.reviews ? 'on' : 'off'], step: () => setPrefs({ reviews: !prefs.reviews }) },
        { key: 'tips', label: 'Tips', value: seen ? 'Off' : 'On', about: seen ? ABOUT.tips.off : ABOUT.tips.on, step: () => saveSetting(TIPS_KEY, seen ? [] : Object.keys(parts.bounceLines.TIPS)) },
      ];
    }
    function openOptions(focusKey = 'sound') {
      panel = 'options';
      const rows = optionRows();
      const list = rows.map((row, i) => ({ id: row.key === 'full' ? 'btn-arcade-menu-fullscreen' : `btn-arcade-opt-${row.key}`, row, label: `${row.label}: ${row.value}`, at: menus.optionRow(i, rows.length), onHot: hotSound, onClick: (_e, xInside) => change(row, menus.optionStep(xInside)) }));
      list.push({ id: 'btn-arcade-options-back', label: 'Done', at: menus.optionBack(rows.length), onHot: hotSound, onClick: buttonSound(closePanel, 'back') });
      setItems(list, list.find((it) => it.row?.key === focusKey)?.id);
      audio.mix('menu');
    }
    function change(row, by) {
      row.step(by);
      audio.click();
      if (row.key !== 'full') openOptions(row.key); // full screen redraws them itself (syncFullscreen)
    }
    /** Back from a panel to the scene it was opened over. */
    function closePanel() {
      const was = panel;
      panel = null;
      question = null;
      warned = null;
      if (scene === 'title') { titleButtons({ options: 'btn-arcade-options', how: 'btn-arcade-how' }[was]); audio.mix('title'); }
      if (scene === 'decks') { boardButtons('btn-arcade-decks-start'); audio.mix('title'); }
    }

    // ---------------------------------------------------------------- how to play
    function openHow(page = 0, age = 0) {
      const back = panel === 'pause' || how?.back === 'pause' ? 'pause' : 'title';
      panel = 'how';
      how = { page, age, back };
      const last = desk.PAGES.length - 1;
      const list = [
        ...(page ? [{ id: 'btn-arcade-how-before', label: 'Before', at: desk.howButton(0), onClick: buttonSound(() => openHow(page - 1, 999), 'move') }] : []),
        { id: 'btn-arcade-how-done', label: 'Done', at: desk.howButton(1), onClick: buttonSound(closeHow, 'back') },
        ...(page < last ? [{ id: 'btn-arcade-how-next', label: 'Next', at: desk.howButton(2), onClick: buttonSound(() => openHow(page + 1, 999), 'move') }] : []),
      ];
      list.forEach((it) => { it.onHot = hotSound; });
      setItems(list, page < last ? 'btn-arcade-how-next' : 'btn-arcade-how-done');
      const { title: name, rows, things } = desk.PAGES[page];
      const { told } = parts.bounceRules;
      screen.announce(`How to play, page ${page + 1} of ${last + 1}. ${name}. ${things ? things.map((id) => `${told(id).name}: ${told(id).about}`).join('. ') : rows.map(([, n, about]) => `${n}. ${about}`).join(' ')}`);
      if (scene === 'title') audio.mix('menu');
    }
    function closeHow() {
      const { back } = how;
      how = null;
      if (back === 'pause') showPause('btn-arcade-pause-how'); else closePanel();
    }

    // ---------------------------------------------------------------- the blackboard: which cards tonight
    /** message: why the last try brought no cards. */
    async function openDecks({ message = '' } = {}) {
      clearScene();
      scene = 'decks';
      want(['title/decks']);
      board = { top: 0, summary: { text: 'Counting the cards...', count: 0 }, rows: [], turn: 0, message, ready: false };
      const mine = board;
      actor.dress(look());
      actor.mood('smile');
      arcade.music(null);
      audio.music('title', 0.5);
      say(pickOne(LINES.board));
      boardButtons();
      try { await loadDecks(); } catch (err) { console.error('[kip arcade] the decks could not be read', err); mine.failed = true; }
      if (board !== mine) return;
      const known = new Set(playable().map((d) => d.id));
      ticked = new Set([...ticked].filter((id) => known.has(id)));
      if (!ticked.size) ticked = new Set(playable().filter((d) => d.priority !== 'paused').map((d) => d.id));
      if (!prefs.cards) { const due = playable().filter((d) => ticked.has(d.id)).reduce((n, d) => n + d.dueCount + d.newCount, 0); prefs = { ...prefs, cards: due >= ENOUGH ? 'due' : 'all' }; }
      const first = playable().findIndex((d) => ticked.has(d.id)); // the chosen deck is on the part that is seen
      if (ticked.size < playable().length) board.top = Math.max(0, Math.min(first + 1, playable().length + 1 - desk.ROWS));
      board.ready = true;
      boardButtons('btn-arcade-decks-start');
      await countCards();
    }
    const playable = () => decks.filter((d) => d.cardCount > 0);
    const say = (words) => { actor.say(words, 60000); if (actor.line) { actor.line.rows = wrap(actor.line.text, 112); } };

    function boardRows() {
      const list = playable();
      const sum = (key) => list.reduce((n, d) => n + d[key], 0);
      return list.length ? [
        { all: true, title: 'All Decks', on: list.every((d) => ticked.has(d.id)), counts: { due: sum('dueCount'), new: sum('newCount'), all: sum('cardCount') } },
        ...list.map((d) => ({ deck: d.id, title: d.title, on: ticked.has(d.id), paused: d.priority === 'paused', counts: { due: d.dueCount, new: d.newCount, all: d.cardCount } })),
      ] : [];
    }
    function boardOptions() {
      const cycle = (key, of) => (by) => { const ids = Object.keys(of); setPrefs({ [key]: ids[(ids.indexOf(prefs[key]) + by + ids.length) % ids.length] }); };
      return [
        { key: 'cards', label: 'Cards', value: CARDS[prefs.cards || 'due'], step: cycle('cards', CARDS) },
        { key: 'length', label: 'Night', value: `${LENGTHS[prefs.length].name}: ${needed()} Cards`, step: cycle('length', LENGTHS) },
        { key: 'strength', label: 'Strength', value: STRENGTHS[prefs.strength].name, step: cycle('strength', STRENGTHS) },
      ];
    }
    function boardButtons(focus = null) {
      const all = boardRows();
      const { top } = board;
      const rows = all.slice(top, top + desk.ROWS).map((r, i) => ({ ...r, id: `btn-arcade-deck-${top + i}`, index: top + i, label: `${r.title}. ${r.counts.due} due, ${r.counts.new} new, ${r.counts.all} in all. ${r.on ? 'Ticked' : 'Not ticked'}`, at: desk.deckRow(i), onHot: () => help(HELP.deck), onClick: () => toggle(r) }));
      const more = [[-1, top > 0], [1, top + desk.ROWS < all.length]].filter(([, on]) => on).map(([way]) => ({ id: `btn-arcade-decks-${way < 0 ? 'up' : 'down'}`, way, label: way < 0 ? 'Decks above' : 'Decks below', at: desk.scrollAt(way), onHot: hotSound, onClick: () => scroll(way) }));
      const options = all.length ? boardOptions().map((row, i) => ({ id: `btn-arcade-opt-${row.key}`, row, label: `${row.label}: ${row.value}`, at: desk.optRow(i), onHot: () => help(HELP[row.key][prefs[row.key]]), onClick: (_e, x) => changeNight(row, desk.stepAt(x)) })) : [];
      const start = all.length ? [{ id: 'btn-arcade-decks-start', label: 'Start', disabled: !board.summary.count, at: desk.startAt, onHot: () => help(HELP.start), onClick: buttonSound(begin) }] : [];
      const back = { id: 'btn-arcade-decks-back', label: 'Back', at: desk.backAt, onHot: hotSound, onClick: buttonSound(() => openTitle({ settled: true }), 'back') };
      Object.assign(board, { rows, more, options, start: null, back });
      const list = [...rows, ...more, ...options, ...start, back];
      const at = list.find((it) => it.id === focus && !it.disabled) || rows[0] || back;
      setItems(list, at.id);
      board.rows = items.filter((it) => it.counts); // these have their places now
      [board.more, board.options] = [items.filter((it) => it.way), items.filter((it) => it.row)];
      board.start = items.find((it) => it.id === 'btn-arcade-decks-start') || null;
      board.back = items.find((it) => it.id === back.id);
    }
    function help(words) { hotSound(); if (since > 400 && board?.ready) { say(words); actor.line.age = 9999; } } // a help text is there at once, and not typed
    function toggle(row) {
      if (row.all) ticked = new Set(row.on ? [] : playable().map((d) => d.id)); else if (ticked.has(row.deck)) ticked.delete(row.deck); else ticked.add(row.deck);
      audio.chalk();
      board.message = '';
      boardButtons(screen.hot);
      countCards();
    }
    function changeNight(row, by) { row.step(by); audio.click(); board.message = ''; boardButtons(`btn-arcade-opt-${row.key}`); help(HELP[row.key][prefs[row.key]]); countCards(); }
    function scroll(way, focus = null) {
      const top = Math.max(0, Math.min(board.top + way, boardRows().length - desk.ROWS));
      if (top === board.top) return;
      board.top = top;
      audio.move();
      boardButtons(focus || screen.hot);
    }
    /** Asks PolyKit what tonight would bring, and writes it on the board. Only the last question counts. */
    async function countCards() {
      const mine = board;
      const turn = (mine.turn += 1);
      const write = (words, rows = [], bad = false) => {
        if (board !== mine || mine.turn !== turn) return;
        const before = mine.summary.count;
        mine.summary = { text: words, count: rows.length, bad };
        mine.found = rows;
        if (!before !== !rows.length || !before) boardButtons(screen.hot || 'btn-arcade-decks-start');
        screen.announce(words);
      };
      if (mine.failed) { write('PolyKit could not read your decks', [], true); return; }
      if (!playable().length) return;
      if (!ticked.size) { write('Tick a deck', [], true); return; }
      try {
        const rows = await gather([...ticked], prefs.cards);
        const tonight = rows.slice(0, needed());
        if (!tonight.length) { write(mine.message || NOTHING_DUE, [], true); return; }
        if (prefs.cards === 'deck' && rows.length > tonight.length) { write(`${tonight.length} of ${rows.length} cards tonight, others next time`, rows); return; }
        const n = (test) => tonight.filter(test).length;
        const list = [[n((c) => c.status === 'due' || c.status === 'learning'), 'due'], [n((c) => c.status === 'new'), 'new'], [n((c) => c.status === 'scheduled'), 'not due yet']].filter(([k]) => k).map(([k, what]) => `${k} ${what}`);
        write(`${tonight.length === 1 ? 'One card' : `${tonight.length} cards`} tonight: ${list.join(', ')}`, rows);
      } catch (err) { console.error('[kip arcade] the cards could not be counted', err); write('PolyKit could not read your cards', [], true); }
    }

    // ---------------------------------------------------------------- from the board into a night
    /** Asks first when something would be lost, or when cards do not fit the game. */
    function begin() {
      if (openRun()) {
        ask('A night is still open', 'Starting a new one ends it. What you built in it is gone then.', [['btn-arcade-ask-yes', 'Start a New Night', () => { saveSetting(RUN_KEY, null); prepare(); }], ['btn-arcade-ask-continue', 'Continue the Open One', goOn], ['btn-arcade-ask-back', 'Back', closePanel, 'back']]);
        return;
      }
      prepare();
    }
    function ask(name, words, choices) {
      panel = 'ask';
      question = { title: name, text: words };
      const list = choices.map(([id, label, fn, sound], i) => ({ id, label, at: desk.askAt(i, choices.length), onHot: hotSound, onClick: buttonSound(fn, sound) }));
      setItems(list, list[0].id);
      audio.mix('menu');
      screen.announce(`${name}. ${words}`);
      actor.feel('worry', 1600);
    }
    /** Runs what needs PolyKit's answer. Nothing can be pressed meanwhile, and after a moment the screen says why. */
    async function patiently(work) {
      if (waiting) return;
      const mine = (waiting = { age: 0 });
      setItems([], null);
      try { await work(() => waiting === mine && !destroyed); } catch (err) {
        console.error('[kip arcade] the night could not be started', err);
        if (waiting === mine && !destroyed) { waiting = null; openDecks({ message: 'PolyKit could not read these cards' }); }
      }
      if (waiting === mine) waiting = null;
    }
    const ids = () => [...ticked];
    function prepare() {
      const { length } = prefs;
      const choice = prefs.cards;
      panel = null;
      patiently(async (here) => {
        const rows = await gather(ids(), choice);
        const cards = await readCards(study.card, rows.slice(0, needed()));
        if (!here()) return;
        if (!cards.length) { waiting = null; openDecks({ message: NOTHING_DUE }); return; }
        const { noAnswer, byHand } = unchecked(cards);
        const go = (list) => { waiting = null; play({ cards: list }); };
        if (!noAnswer.length && !byHand.length) { go(cards); return; }
        // The ones that can be checked, and as many more of those as the night has room for.
        const without = async () => { const rest = rows.filter((r) => r.marking !== 'self').slice(0, LENGTHS[length].blocks * PER_BLOCK); return checkedOnly(await readCards(study.card, rest)); };
        waiting = null;
        warn({ noAnswer: noAnswer.length, byHand: byHand.length }, rows.some((r) => r.marking !== 'self') ? () => patiently(async (still_) => { const list = await without(); if (still_()) go(list); }) : null, () => play({ cards }));
      });
    }
    function warn(found, without, withThem) {
      panel = 'warn';
      warned = { found, age: 0 };
      const n = found.noAnswer + found.byHand;
      const list = [
        ...(without ? [{ id: 'btn-arcade-warn-without', label: `Leave ${n === 1 ? 'It' : 'Them'} Out`, onClick: buttonSound(without) }] : []),
        { id: 'btn-arcade-warn-with', label: 'Play Anyway', onClick: buttonSound(withThem) },
        { id: 'btn-arcade-warn-back', label: 'Back', onClick: buttonSound(closePanel, 'back') },
      ];
      list.forEach((it, i) => { it.at = scenes.warnAt(i, list.length); it.onHot = hotSound; });
      setItems(list, list[0].id);
      audio.mix('menu');
      const words = (k, one, many) => (k ? `${k} ${k === 1 ? `card ${one}` : `cards ${many}`}. ` : '');
      screen.announce(`Before you start. ${words(found.byHand, 'has to be marked by hand', 'have to be marked by hand')}${words(found.noAnswer, 'has no answer', 'have no answer')}They are not recommended for this game, because it cannot check them.`);
      actor.feel('worry', 1800);
    }

    /** Goes on with the night that was left open. */
    function goOn() {
      const kept = openRun();
      if (!kept) { openTitle({ settled: true }); return; }
      patiently(async (here) => {
        const cards = await readCards(study.card, kept.rows);
        if (here()) { waiting = null; play({ cards, kept }); }
      });
    }

    // ---------------------------------------------------------------- playing
    function play({ cards, kept = null }) {
      const with_ = kept ? kept.prefs : { ...prefs };
      const deckIds = kept ? kept.deckIds : ids();
      const rows = kept ? kept.rows : cards.map((c) => c.row);
      clearScene();
      scene = 'play';
      want([...module.pictures, ...titlePictures(meta.id)]);
      run = { score: kept?.data.run.total || 0, best: best(with_), paused: false, over: false, deckIds, prefs: with_ };
      actor.dress(look());
      playButtons();
      arcade.music(null);
      audio.music('board');
      game = module.create({
        screen, actor, audio, prefs: with_, fx, sheet, cards, saved: kept?.data || null, tips,
        setButtons: gameButtons, onScore: (v) => { run.score = v; }, onFinish: finish,
        onKeep: (data) => saveSetting(RUN_KEY, data ? { v: RUN_V, at: Date.now(), deckIds, prefs: with_, rows, data } : null),
      });
      screen.announce(`${meta.title} ${kept ? 'goes on' : 'started'}. ${CONTROLS}`);
    }

    const pauseItem = () => ({ id: 'btn-arcade-pause', label: run.paused ? 'Resume' : 'Pause', at: menus.pauseButton, onClick: () => { root.document.activeElement?.blur?.(); setPaused(!run.paused); } });
    function pauseItems() {
      const list = [
        { id: 'btn-arcade-resume', label: 'Resume', onClick: buttonSound(() => setPaused(false)) },
        ...(sheet.card && !sheet.answered ? [{ id: 'btn-arcade-pause-skip', label: 'Skip This Card', onClick: buttonSound(() => { setPaused(false); sheet.skip(); }) }] : []),
        { id: 'btn-arcade-pause-how', label: 'How to Play', onClick: buttonSound(() => openHow()) },
        { id: 'btn-arcade-pause-sound', label: soundLabel(), onClick: () => { stepSound(1); const it = items.find((x) => x.id === 'btn-arcade-pause-sound'); it.label = soundLabel(); screen.relabel(it.id, it.label); audio.click(); } },
        { id: 'btn-arcade-pause-fullscreen', label: fullLabel(), onClick: buttonSound(toggleFull) },
        { id: 'btn-arcade-pause-menu', label: 'Save and Leave', onClick: buttonSound(() => openTitle({ settled: true }), 'back') },
        { id: 'btn-arcade-pause-dashboard', label: 'Back to PolyKit', onClick: buttonSound(leave, 'back') },
      ];
      list.forEach((it, i) => { it.at = menus.pauseLine(i, list.length); it.onHot = hotSound; });
      return list;
    }
    function playButtons(focus = null) { items = [pauseItem()]; screen.setButtons([...items, ...gameItems], { focus }); place(items); place(gameItems); }
    /** The game puts its own buttons on the screen, beside the pause button. */
    function gameButtons(list, focus = null) { gameItems = list; if (!run.paused) playButtons(focus); }

    function showPause(focus = 'btn-arcade-resume') {
      panel = 'pause';
      const list = pauseItems();
      items = [pauseItem(), ...list];
      screen.setButtons(items, { focus });
      place(items);
    }
    function setPaused(on) {
      if (scene !== 'play' || run.over || run.paused === on) return;
      run.paused = on;
      if (on) {
        run.hot = gameItems.some((it) => it.id === screen.hot) ? screen.hot : null;
        run.mix = audio.mixed;
        game.pause(true);
        showPause();
        audio.mix('menu');
        return;
      }
      panel = null;
      const focus = run.hot || gameItems[0]?.id || null;
      playButtons(focus);
      root.document.activeElement?.blur?.();
      if (gameItems.length) screen.focusOn(focus);
      audio.mix(run.mix);
      game.pause(false);
    }

    // ---------------------------------------------------------------- the end
    function finish(score, end) {
      const res = recordGameResult(meta.id, score, scoreKey(run.prefs), { awardXp: false });
      Object.assign(run, { over: true, score: res.score });
      results = { ...end, title: end.won ? (end.lit === end.blocks ? 'THE CITY IS LIT' : 'THE NIGHT IS WON') : 'LIGHTS OUT', score: res.score, best: res.highScore, isNewBest: res.isNewBest, first: res.prevBest === 0, age: 0, deckIds: run.deckIds };
      panel = 'board'; // first the wall, then the city with the numbers
      items = [];
      gameItems = [];
      screen.setButtons([]);
      audio.mix(end.won ? 'lit' : 'end');
      screen.announce(`${results.title}. Known ${end.tally.known}, won back ${end.tally.won}, to look at again ${end.tally.again}.`);
    }
    function showResults() {
      if (panel !== 'board') return;
      panel = 'results';
      results.age = still() ? 0 : results.won ? -CITY_MS : -700; // a moment for the city itself, then the numbers
      setItems([], null);
      game.showCity();
      const { saved, failed } = results.reviews;
      const reviews = !saved && !failed ? 'Your PolyKit schedule is as it was.' : `${saved} reviews saved.${failed ? ` ${failed} could not be saved.` : ''}`;
      screen.announce(`Power made: ${results.score}. Best shot ${results.bestShot}, longest chain ${results.bestCombo}. ${reviews}`);
    }
    function resultButtons(focus) {
      const list = [
        { id: 'btn-arcade-replay', label: 'Play Again', onClick: buttonSound(() => { ticked = new Set(results.deckIds); openDecks(); }) },
        { id: 'btn-arcade-look-again', label: results.again.length ? `Look Again (${results.again.length})` : 'Look Again', onClick: buttonSound(() => sheet.list(results.again).then(() => { if (panel === 'results') screen.focusOn('btn-arcade-look-again'); })) },
        { id: 'btn-arcade-game-menu-res', label: 'Title Screen', onClick: buttonSound(() => openTitle({ settled: true }), 'back') },
        { id: 'btn-arcade-done', label: 'Back to PolyKit', onClick: buttonSound(leave, 'back') },
      ];
      list.forEach((it, i) => { it.at = scenes.resultAt(i, list.length); it.onHot = hotSound; });
      setItems(list, focus);
    }

    // ---------------------------------------------------------------- every frame
    function frame(dt) {
      if (destroyed) return;
      clock += dt;
      since += dt;
      if (waiting) waiting.age += dt;
      const { g } = screen;
      if (!g || !scene) return;
      const now = `${screen.W}|${screen.H}|${screen.s}`;
      if (now !== shape) { shape = now; sheet.layout(); }
      if (scene === 'hall') stepHall(g, dt);
      if (scene === 'title') stepTitle(g, dt);
      if (scene === 'decks') stepDecks(g, dt);
      if (scene === 'play') stepPlay(g, dt);
      if (how) { how.age += dt; desk.drawHow(g, screen, { items, page: how.page, t: clock, age: how.age }); }
      if (waiting?.age > WAIT_MS) desk.drawWaiting(g, screen, 'Getting your cards', clock, title?.colors || parts.titles.titleColors(meta.id));
      if (since < REVEAL_MS && !still()) shade(g, 0, 0, screen.W, screen.H, '#040811', 16 * (1 - since / REVEAL_MS));
    }

    function stepHall(g, dt) {
      const { walker } = hall;
      const item = items.find((it) => it.data?.arcadePick);
      const to = screen.hot === item.id ? item.x - 14 : null;
      walker.moving = to !== null && Math.abs(to - walker.x) > 1;
      if (walker.moving) { walker.facing = Math.sign(to - walker.x); walker.x += walker.facing * Math.min(Math.abs(to - walker.x), dt * 0.12); }
      place(items);
      desk.drawHall(g, screen, { item, corner: items.filter((it) => it !== item), meta, best: Math.max(...Object.keys(STRENGTHS).flatMap((strength) => Object.keys(LENGTHS).map((length) => best({ strength, length })))), walker, look: look(), t: clock });
    }

    const overlay = (g, colors, dt) => {
      if (panel === 'ask') desk.drawAsk(g, screen, { items, ...question, colors, t: clock });
      if (panel === 'warn') { warned.age += dt; scenes.drawWarning(g, screen, { items, found: warned.found, colors, t: clock, age: warned.age }); }
    };
    function stepTitle(g, dt) {
      title.update(dt, screen);
      place(items);
      title.draw(g, screen);
      const { colors } = title;
      if (panel === 'options') menus.drawOptions(g, screen, { items, rows: items.filter((it) => it.row).map((it) => it.row), colors, t: clock, about: (items.find((it) => it.id === screen.hot)?.row || items[0].row).about });
      else if (!panel) menus.drawTitle(g, screen, { items, colors: { ...colors, dim: '#b9d3e0' }, t: clock, best: best(), difficulty: nightName(), note: titleNote(), under: true });
      if (!panel) actor.drawBubble(g, { x: actor.x + 24, y: actor.y - 80 }, screen.W, 1);
    }
    function stepDecks(g, dt) {
      actor.update(dt);
      actor.lookAt(screen.pointer.x, screen.pointer.y);
      place(items);
      const empty = board.ready && !playable().length ? (board.failed ? 'PolyKit could not read your decks.' : 'No cards yet. Make a deck in the Study Hub, then come back!') : '';
      const words = board.ready && !empty ? board.summary : { text: empty ? '' : 'Counting the cards' };
      desk.drawDecks(g, screen, { rows: board.rows, options: board.options, scroll: board.more, start: board.start, back: board.back, summary: words, saves: prefs.reviews, actor, t: clock, empty });
      if (!panel) { const k = desk.kipAt(screen); actor.drawBubble(g, { x: k.x, y: k.y - 82, from: k.x - 70 }, screen.W, -1); }
      overlay(g, parts.titles.titleColors(meta.id), dt);
    }

    function stepPlay(g, dt) {
      if (!run.paused) {
        game.update(dt);
        fx.update(dt);
        actor.update(dt);
        if (panel === 'results') { results.age += dt; game.stepCity(dt); tally(dt); if (results.age >= 0 && !items.length) { audio.lift(); resultButtons('btn-arcade-replay'); } }
        if (panel === 'board' && game.endReady && results.waited === undefined) results.waited = 0;
        if (panel === 'board' && results.waited !== undefined && (results.waited += dt) > BOARD_MS) showResults();
      }
      const { colors, zoom } = game;
      const [ox, oy] = panel ? [0, 0] : fx.offset();
      g.rect(0, 0, screen.W, screen.H, colors.edge);
      g.x.save();
      g.x.translate(ox, oy);
      if (zoom && !panel) { // closer to the spark, but never past the edge of the picture
        const { x, y, by } = zoom;
        const from = (at, size) => Math.round(Math.min(0, Math.max(size - size * by, size / 2 - at * by)));
        g.x.setTransform(by, 0, 0, by, from(x, screen.W) + ox, from(y, screen.H) + oy);
      }
      game.draw(g);
      fx.draw(g, screen.W, screen.H);
      place(gameItems);
      if (!zoom) game.drawOver(g, gameItems);
      g.x.restore();
      place(items);
      const pause = items.find((it) => it.id === 'btn-arcade-pause') || null;
      if (panel !== 'results' && !zoom) menus.drawHud(g, screen, { score: run.score, best: run.best, colors, pause, paused: run.paused });
      if (game.dark) tint(g, 0, 0, screen.W, screen.H, colors.edge, 0.3 * game.dark);
      if (panel === 'pause') menus.drawPause(g, screen, { items: items.filter((it) => it !== pause), colors, t: clock, hint: 'The night is saved after every step. Close it whenever you like.' });
      if (panel === 'results') scenes.drawResults(g, screen, { items, r: results, age: results.age, t: clock });
      if (panel === 'results' && sheet.open) tint(g, 0, 0, screen.W, screen.H, colors.edge, 0.66);
    }

    function tally(dt) {
      const from = 260;
      const { age } = results;
      if (age > from && age < from + scenes.TALLY_MS && results.score > 0) { if (Math.floor((age - dt) / 60) !== Math.floor(age / 60)) audio.tally(Math.floor((age - from) / 60)); } else if (age >= from + scenes.TALLY_MS && !results.sung) { results.sung = true; if (results.score > 0) audio.select(); }
    }

    // ---------------------------------------------------------------- keys and the pointer
    const NAV = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
    const PRESS = ['Enter', 'NumpadEnter', 'Space'];
    const taken = (e) => { e.preventDefault?.(); e.stopPropagation?.(); };

    function onKey(type, e) {
      if (destroyed || e.ctrlKey || e.metaKey || e.altKey) return;
      const code = e.code || '';
      const playing = scene === 'play' && !run.over && !panel;
      if (type === 'up') {
        if (scene === 'play') game.key('up', code, e);
        if (code === 'Space') e.preventDefault?.(); // a held Space would press the button it was let go on
        return;
      }
      if (e.key === 'Escape') { if (e.repeat || goBack()) taken(e); return; }
      if (waiting) { taken(e); return; }
      if (panel === 'results' && sheet.open) { if (sheet.onKey(e)) taken(e); return; }
      if (panel === 'results' && results.age < 0) { if (PRESS.includes(code)) { if (!e.repeat && results.age > -CITY_MS + 500) results.age = 0; taken(e); } return; }
      if (panel === 'board') { if (PRESS.includes(code) && !e.repeat && game.endReady) showResults(); if (PRESS.includes(code)) taken(e); return; }
      if (playing) {
        if (code === 'KeyP' && !sheet.open && !e.repeat) { setPaused(true); taken(e); return; }
        if (game.key('down', code, e)) taken(e);
        return;
      }
      if (panel === 'pause' && code === 'KeyP' && !e.repeat) { setPaused(false); taken(e); return; }
      const nav = NAV[code];
      if (panel === 'how' && nav?.[0]) { const page = how.page + nav[0]; if (desk.PAGES[page]) { audio.move(); openHow(page, 999); } taken(e); return; }
      const hot = items.find((it) => it.id === screen.hot);
      if (nav?.[0] && hot?.row && !['how', 'ask', 'warn'].includes(panel)) { if (scene === 'decks') changeNight(hot.row, nav[0]); else change(hot.row, nav[0]); taken(e); return; }
      // The list of decks moves on under the arrows when it is longer than the board.
      if (scene === 'decks' && !panel && nav?.[1] && hot?.counts) {
        const to = hot.index + nav[1];
        if (boardRows()[to] && (to < board.top || to >= board.top + desk.ROWS)) { scroll(nav[1], `btn-arcade-deck-${to}`); taken(e); return; }
      }
      if (nav) { screen.step(...nav); taken(e); return; }
      if (PRESS.includes(code) && !e.repeat) { if (screen.hot) screen.button(screen.hot)?.el.click(); else screen.step(0, 1); taken(e); }
    }

    /** One step back. False when there is nowhere left to go, and the arcade may close. */
    function goBack() {
      if (waiting) { waiting = null; openTitle({ settled: true }); return true; }
      if (panel === 'how') { audio.back(); closeHow(); return true; }
      if (panel === 'options' || panel === 'ask' || panel === 'warn') { audio.back(); closePanel(); return true; }
      if (panel === 'results') { if (sheet.open) { sheet.close(); screen.focusOn('btn-arcade-look-again'); return true; } audio.back(); openTitle({ settled: true }); return true; }
      if (panel === 'board') { if (game.endReady) showResults(); return true; }
      if (scene === 'play') { audio.click(); setPaused(!run.paused); return true; }
      if (scene === 'decks') { audio.back(); openTitle({ settled: true }); return true; }
      if (scene === 'title' && fromHall) { audio.back(); openHall(); return true; }
      return false;
    }

    function onPointer(type, x, y) {
      if (destroyed) return;
      if (scene === 'play') {
        if (panel === 'board') { if (type === 'down' && game.endReady) showResults(); return; }
        if (panel === 'results') { if (type === 'down' && results.age < 0 && results.age > -CITY_MS + 500) results.age = 0; return; }
        if (!panel) game.pointer(type, x, y);
        return;
      }
      const k = scene === 'decks' ? desk.kipAt(screen) : null;
      if (type === 'down' && !panel && (title?.onKip(x, y, screen) || (k && Math.abs(x - k.x) < 34 && y > k.y - 74 && y < k.y))) {
        actor.hop(110);
        actor.feel(pickOne(['happy', 'whee', 'star', 'cheeky', 'love']), 1500);
        if (scene === 'decks') say(pickOne(LINES.board)); else actor.say(pickOne(LINES.title), 2600);
        audio.jump();
      }
    }
    const onWheel = (e) => { if (scene === 'decks' && !panel && !waiting && Math.abs(e.deltaY) > 2) { scroll(Math.sign(e.deltaY)); e.preventDefault(); } };
    screen.view.addEventListener('wheel', onWheel, { passive: false });

    // ---------------------------------------------------------------- from outside
    /** Without decks: the study hall. With them (from a deck's menu): the game's title, with those decks ticked. */
    function open({ deckIds = null } = {}) {
      if (!deckIds?.length) { fromHall = true; openHall(); return; }
      fromHall = false;
      ticked = new Set(deckIds);
      openTitle();
    }
    function destroy() {
      if (destroyed) return;
      clearScene();
      destroyed = true;
      audio.silence(0);
      sheet.destroy();
      text.destroy();
      arcade.close();
      screen.destroy();
    }

    return {
      open,
      destroy,
      setPaused,
      syncFullscreen,
      getCurrentState: () => ({ currentGameId: scene === 'hall' ? null : meta.id, scene, panel, isPlaying: scene === 'play' && !run.over, isPaused: Boolean(run?.paused) }),
      /** For the checks: where everything is. */
      get inside() { return { screen, audio, sheet, game, results, board, prefs, tips, waiting, items }; },
    };
  }

  const api = { createStudyController };
  parts.desk = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
