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
  const MET_KEY = 'bounceMet'; // the bosses, appliances and tools that have turned up in a night
  const ASKED_KEY = 'bounceAsked'; // when each card was last asked here
  const RUN_V = 1;
  const FIND = 'kip-arcade-find-deck';
  const SOUNDS = [['all', 'Music + Effects'], ['effects', 'Effects'], ['off', 'Off']];
  const ENOUGH = 15; // with this many cards due, only those are asked unless the player says otherwise
  const CARDS = { due: 'Only What Is Due', all: 'Due, Then Others', deck: 'The Whole Deck' };
  const NO_CARDS = 'No Cards'; // one more choice, for whoever came from the hall of free play. It is never kept: it holds for one night
  const NOTHING_DUE = 'Nothing is due here. Try: The Whole Deck';
  // The drill of the Kiplings: the same board, with its own choices.
  const PETS_KEY = 'kiplingsPrefs';
  const DRILL = { cards: { due: 'Due Only', all: 'Include Not Due' }, many: { 10: '10 Cards', 20: '20 Cards', all: 'All of Them' }, reviews: { off: 'Off', on: 'On' } };
  const DRILL_HELP = {
    cards: { due: 'Only cards PolyKit wants to ask today.', all: 'What is due comes first, then others.', early: 'Careful: answering early changes when these cards come back.' },
    many: { 10: 'Ten cards are a whole day for the Kiplings.', 20: 'Twenty cards: about two eggs.', all: 'Every card there is. Leave whenever you like.' },
    reviews: { off: 'Your PolyKit schedule stays as it is.', on: 'Every answer is saved in PolyKit as a review.' },
    start: 'They are all ears. Those who have some.',
  };
  const HELP = {
    cards: { due: 'Only cards PolyKit wants to ask today.', all: 'What is due comes first. Then others from the same decks.', deck: 'Every card, due or not. The ones you had longest ago come first.', none: 'No questions. Good chains earn good bulbs. Tonight only.' },
    length: { full: 'Five blocks, 25 cards, two bosses.', short: 'Three blocks, 15 cards, one boss.' },
    bare: { full: 'Five blocks, 25 sparks, three bosses.', short: 'Three blocks, 15 sparks, two bosses.' },
    strength: { calm: 'Blocks need less power. For tired evenings.', stormy: 'The night as it is meant.', wild: 'Blocks need a third more power.' },
    deck: 'Tick the decks you want. They are mixed together.',
    found: 'Pick one to play only that deck. Then add more, if you like.',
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
    const meta = STUDY_GAMES.find((m) => m.id === 'bounce_back');
    const module = getGameModule(meta.id);
    const pets = STUDY_GAMES.find((m) => m.id === 'kiplings');
    const petModule = getGameModule(pets.id);

    const arcade = createArcadeAudio({ load: loadMusic });
    arcade.setSound(loadSetting('sound', 'all'));
    const audio = createBounceSound(arcade);

    let scene = null; // hall, title, decks, play or room
    let panel = null; // over the scene: options, how, ask, warn, pause, board or results
    let title = null;
    let game = null;
    let run = null; // the night being played: { score, best, paused, over, ids, prefs, rows }
    let results = null;
    let hall = null;
    let room = null; // the Kiplings, while they are played with
    let own = []; // what the Kiplings themselves have put on the screen
    let drillPrefs = null;
    let board = null; // the blackboard: { decks, top, summary, rows, turn }
    let decks = []; // what PolyKit has, as study.decks() gives it
    let ticked = new Set();
    let fromHall = false; // whether there is a hall to go back to
    let onBreakGames = null; // goes back to the break games, for whoever came from there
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
    const mouse = parts.kiplingMouse.createMouse(screen);
    let pointed = false; // a room says that a click does something where the mouse is
    const actor = new Actor({ look: look(), canDraw: screen.canDraw });
    const text = createCardText({ read: study.picture });
    const sheet = createSheet({ screen, audio, text, ask: study.ask, save: saveReview, saves: () => prefs.reviews, onDone: (card) => saveSetting(ASKED_KEY, withAsked(asked(), card)), onOpen: (row) => { leave(); study.open(row.deckId, row.cardId); } });

    const given = () => { const p = loadSetting(PREFS_KEY, null) || {}; const one = (v, of, or) => (Object.hasOwn(of, v) ? v : or); return { strength: one(p.strength, STRENGTHS, 'stormy'), length: one(p.length, LENGTHS, 'full'), cards: one(p.cards, CARDS, null), reviews: p.reviews === true }; };
    let prefs = given();
    const asked = () => loadSetting(ASKED_KEY, {});
    const setPrefs = (change) => { prefs = { ...prefs, ...change }; saveSetting(PREFS_KEY, prefs); };
    const scoreKey = (p = prefs) => `${p.strength}_${p.length}`;
    const best = (p) => getHighScoreForDifficulty(meta.id, scoreKey(p));
    const met = {
      list: () => loadSetting(MET_KEY, []),
      has: (id) => met.list().includes(id),
      mark: (ids) => { const all = met.list(); const more = [...new Set(ids)].filter((id) => id && !all.includes(id)); if (more.length) saveSetting(MET_KEY, [...all, ...more]); },
    };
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
    const needed = (p = prefs) => (board?.pets ? (drillPrefs.many === 'all' ? 500 : Number(drillPrefs.many)) : LENGTHS[p.length].blocks * PER_BLOCK);
    const wanted = () => (board?.pets ? drillPrefs.cards : prefs.cards);

    // ---------------------------------------------------------------- buttons
    const place = (list) => { for (const it of list) Object.assign(it, screen.button(it.id)); };
    function setItems(list, focus) { items = list; gameItems = []; screen.setButtons(list, { focus }); place(items); }
    const buttonSound = (fn, sound = 'select') => (...args) => { audio[sound](); fn(...args); };
    let lastHot = null;
    function hotSound() { if (lastHot !== screen.hot) { lastHot = screen.hot; if (since > 200) audio.move(); } }

    /** keepRoom: the Kiplings only wait, for the board with the decks. */
    function clearScene({ keepRoom = false } = {}) {
      game?.destroy();
      sheet.close();
      title?.leave();
      if (keepRoom) room?.suspend(); else { room?.destroy(); room = null; sheet.hang(); }
      screen.view.classList.remove('kip-arcade-has-hand');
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
    /** back: the game that was left, which the hall then starts on. */
    function openHall({ back = pets.id } = {}) {
      clearScene();
      scene = 'hall';
      fromHall = true;
      want(['title/study', 'title/forfun', 'title/sign', 'title/beacon', 'cabinet/bounce', 'bounce/sky', 'bounce/city', 'bounce/citylit', 'bounce/pegs', 'bounce/spark', ...titlePictures(meta.id), ...titlePictures(pets.id)]);
      audio.silence();
      arcade.music('hall', 0.8);
      hall = { walker: { x: desk.standAt(back)(screen), facing: 1, moving: false }, crowd: parts.kiplingsGame.faces(3), shown: `btn-arcade-cabinet-${back}` };
      const most = Math.max(...Object.keys(STRENGTHS).flatMap((strength) => Object.keys(LENGTHS).map((length) => best({ strength, length }))));
      const cabinets = [[pets, 'EVERY CARD YOU WIN WARMS AN EGG.', openRoom], [meta, most > 0 ? `BEST ${menus.score(most)}` : 'NO SCORE YET', openTitle]].map(([it, note, go]) => ({ id: `btn-arcade-cabinet-${it.id}`, label: `Play ${it.title}`, game: it, note, at: desk.cabinetAt(it.id), data: { arcadePick: it.id }, onHot: () => { hall.shown = `btn-arcade-cabinet-${it.id}`; hotSound(); }, onClick: buttonSound(() => go()) }));
      setItems([
        ...cabinets,
        ...(onBreakGames ? [{ id: 'btn-arcade-break-games', label: 'Go to the break games', sign: true, at: menus.signAt(-1), onHot: hotSound, onClick: buttonSound(() => onBreakGames(), 'back') }] : []),
        { id: 'btn-arcade-close', label: 'Close', at: (s) => ({ x: s.W - 34, y: 2, w: 30, h: 13 }), onHot: hotSound, onClick: buttonSound(leave, 'back') },
        { id: 'btn-arcade-menu-fullscreen', label: fullLabel(), at: (s) => ({ x: s.W - 108, y: 2, w: 70, h: 13 }), onHot: hotSound, onClick: buttonSound(toggleFull) },
      ], hall.shown);
      screen.announce(`Study games. ${desk.FOR_FUN} ${cabinets.map((it) => `${it.game.title}. ${it.game.tagline}`).join(' ')}`);
    }

    // ---------------------------------------------------------------- the Kiplings' burrow
    /** decks: they are ticked, and the board opens at once (from a deck's own menu). */
    function openRoom({ drill = false } = {}) {
      clearScene();
      scene = 'room';
      want(petModule.pictures);
      arcade.music(null);
      run = { paused: false, over: false };
      own = [];
      room = petModule.create({
        screen, arcade,
        host: {
          store: study.kiplings,
          setItems(list, focus) { own = list; if (scene === 'room' && !run.paused) roomButtons(focus); },
          items: () => own,
          hover: hotSound,
          point: (on) => { pointed = on; },
          busy: () => mouse.busy,
          hand: (on) => { screen.view.classList.toggle('kip-arcade-has-hand', Boolean(on)); },
          drill: () => openDecks({ forPets: true }),
          openCard: readPage,
          kip: study.kip,
          actor,
        },
      });
      if (drill) openDecks({ forPets: true });
      else screen.announce(`${pets.title}. ${pets.tagline} ${pets.controls} Esc pauses.`);
    }
    /** The whole card of a page, read here: the game stays open behind it. */
    async function readPage(page) {
      const card = await Promise.resolve(study.card(page.deckId, page.cardId)).catch(() => null);
      if (scene !== 'room' || room?.mode !== 'base' || run.paused || sheet.open) return;
      const { front, back } = card ? parts.studyFeed.facts(page, card) : page;
      sheet.hang({ skin: 'is-kiplings', across: 240 });
      const before = own;
      setItems([], null);
      await sheet.list([{ front: front || page.front, back: back || page.back, name: '', tag: '' }], { title: 'A Page', note: '' });
      sheet.hang();
      if (scene === 'room' && room?.mode === 'base' && !run.paused) { own = before; roomButtons('btn-arcade-page-open'); }
    }
    function roomButtons(focus = null) {
      setItems([pauseItem(), ...own], focus);
      if (!focus) root.document.activeElement?.blur?.();
    }
    /** From the board back to them, with nothing changed. */
    function backToRoom() {
      clearScene({ keepRoom: true });
      scene = 'room';
      run = { paused: false, over: false };
      room.resume();
    }
    function startDrill(cards) {
      clearScene({ keepRoom: true });
      scene = 'room';
      run = { paused: false, over: false };
      sheet.hang(parts.kiplingDrill.SHEET);
      room.startDrill({ cards, sheet, onEnd: () => sheet.hang() });
    }
    function pauseRoom(on) {
      if (run.paused === on) return;
      if (!room.ready) return;
      run.paused = on;
      room.pause(on);
      const drilling = room.mode === 'drill';
      if (!on) { panel = null; question = null; roomButtons(room.mode === 'contest' ? null : undefined); if (drilling) sheet.show(); return; }
      if (drilling) sheet.hide();
      pauseRoomItems();
    }
    function pauseRoomItems(focus = 'btn-arcade-resume') {
      panel = 'pause';
      question = null;
      const { mode } = room;
      screen.view.classList.remove('kip-arcade-has-hand');
      const list = [
        { id: 'btn-arcade-resume', label: 'Resume', onClick: buttonSound(() => setPaused(false)) },
        ...(mode === 'drill' && sheet.card && !sheet.answered ? [{ id: 'btn-arcade-pause-skip', label: 'Skip This Card', onClick: buttonSound(() => { setPaused(false); sheet.skip(); }) }] : []),
        ...(mode === 'drill' ? [{ id: 'btn-arcade-drill-home', label: 'Back Home', onClick: buttonSound(() => { panel = null; run.paused = false; room.pause(false); room.drill.leave(); }) }] : []),
        soundItem(),
        ...(mode === 'base' && !room.base.welcome.empty ? [{ id: 'btn-arcade-kiplings-more', label: 'How to Get More', onClick: buttonSound(() => { setPaused(false); room.base.open('more'); }) }] : []),
        ...(mode === 'base' ? [{ id: 'btn-arcade-kiplings-save', label: 'Save My Kiplings', onClick: buttonSound(saveKiplings) }, { id: 'btn-arcade-kiplings-load', label: 'Load Kiplings', onClick: buttonSound(loadKiplings) }] : []),
        { id: 'btn-arcade-pause-fullscreen', label: fullLabel(), onClick: buttonSound(toggleFull) },
        ...(mode === 'drill' ? [] : [{ id: 'btn-arcade-all-games', label: 'Study Games', onClick: buttonSound(() => openHall({ back: pets.id }), 'back') }]),
        { id: 'btn-arcade-pause-dashboard', label: 'Back to PolyKit', onClick: buttonSound(leave, 'back') },
      ];
      list.forEach((it, i) => { it.at = menus.pauseLine(i, list.length); it.onHot = hotSound; });
      setItems([pauseItem(), ...list], focus);
    }
    /** All of them in one file, wherever the player wants it; and back again. */
    async function saveKiplings() {
      const got = await study.kiplings.export(room.save()).catch(() => null);
      if (!room || got?.canceled) return;
      setPaused(false);
      room.base.note(got?.success ? 'Saved. Keep the file somewhere safe.' : 'The file could not be written.', 'heart');
    }
    async function loadKiplings() {
      const got = await study.kiplings.import().catch(() => null);
      if (!room || got?.canceled) return;
      if (!got?.success) { setPaused(false); room.base.note(got?.message || 'That is not a file with Kiplings.', 'lock'); return; }
      const go = async () => { panel = null; run.paused = false; question = null; room.pause(false); await room.load(got.save); room.base.note('Welcome back, everybody!', 'heart'); };
      ask('Bring these Kiplings in?', 'They take the place of those who live here now. Save those first if you want to keep them.', [['btn-arcade-ask-yes', 'Bring Them In', go], ['btn-arcade-ask-no', 'Leave It', () => pauseRoomItems('btn-arcade-kiplings-load'), 'back']]);
    }
    function stepRoom(g, dt) {
      room.update(dt);
      if (!room || scene !== 'room') return;
      place(items);
      room.draw(g, dt);
      const pause = items.find((it) => it.id === 'btn-arcade-pause');
      if (pause && room.ready) menus.drawPauseButton(g, screen, { pause, colors: room.colors, paused: run.paused });
      if (panel === 'pause') menus.drawPause(g, screen, { items: items.filter((it) => it !== pause), colors: room.colors, t: clock, hint: room.hint });
      else if (panel === 'ask') overlay(g, room.colors, dt);
      else if (sheet.open && room.mode === 'base') tint(g, 0, 0, screen.W, screen.H, room.colors.edge, 0.55);
      else room.drawHand(g);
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
        ...(fromHall ? [{ id: 'btn-arcade-all-games', label: 'Study Games', onClick: buttonSound(() => openHall({ back: meta.id }), 'back') }] : []),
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
      if (scene === 'decks') { boardButtons('btn-arcade-decks-start'); if (!board.pets) audio.mix('title'); }
      if (scene === 'room') pauseRoomItems();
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
      const { title: name, things, entries } = desk.pageOf(page, met.has);
      screen.announce(`How to play, page ${page + 1} of ${last + 1}. ${name}. ${entries.map((e) => (things ? `${e.name}: ${e.about}.` : `${e.name}. ${e.about}`)).join(' ')}`);
      if (scene === 'title') audio.mix('menu');
    }
    function closeHow() {
      const { back } = how;
      how = null;
      if (back === 'pause') showPause('btn-arcade-pause-how'); else closePanel();
    }

    // ---------------------------------------------------------------- the blackboard: which cards tonight
    /** message: why the last try brought no cards. */
    async function openDecks({ message = '', forPets = Boolean(board?.pets) } = {}) {
      clearScene({ keepRoom: forPets });
      scene = 'decks';
      want(['title/decks']);
      board = { top: 0, query: '', summary: { text: 'Counting the cards...', count: 0 }, rows: [], turn: 0, message, ready: false, pets: forPets };
      if (forPets) { const p = loadSetting(PETS_KEY, null) || {}; drillPrefs = { cards: Object.hasOwn(DRILL.cards, p.cards) ? p.cards : null, many: Object.hasOwn(DRILL.many, p.many) ? String(p.many) : '10' }; }
      const mine = board;
      actor.dress(look());
      actor.mood('smile');
      if (!forPets) { arcade.music(null); audio.music('title', 0.5); }
      say(pickOne(forPets ? parts.kiplingDrill.LINES : LINES.board));
      boardButtons();
      try { await loadDecks(); } catch (err) { console.error('[kip arcade] the decks could not be read', err); mine.failed = true; }
      if (board !== mine) return;
      const known = new Set(playable().map((d) => d.id));
      ticked = new Set([...ticked].filter((id) => known.has(id)));
      if (!ticked.size) ticked = new Set(playable().filter((d) => d.priority !== 'paused').map((d) => d.id));
      if (forPets && !drillPrefs.cards) drillPrefs.cards = playable().some((d) => ticked.has(d.id) && d.dueCount + d.newCount > 0) ? 'due' : 'all';
      if (!prefs.cards) { const due = playable().filter((d) => ticked.has(d.id)).reduce((n, d) => n + d.dueCount + d.newCount, 0); prefs = { ...prefs, cards: due >= ENOUGH ? 'due' : 'all' }; }
      board.cards = prefs.cards;
      const first = playable().findIndex((d) => ticked.has(d.id)); // the chosen deck is on the part that is seen
      if (ticked.size < playable().length) board.top = Math.max(0, Math.min(first + 1, playable().length + 1 - desk.ROWS));
      board.ready = true;
      boardButtons('btn-arcade-decks-start');
      await countCards();
    }
    const playable = () => decks.filter((d) => d.cardCount > 0);
    const say = (words) => { actor.say(words, 60000); if (actor.line) { actor.line.rows = wrap(actor.line.text, 112); } };

    // Looking for a deck: every word has to be in its name or its course, capitals and accents do not matter.
    const plain = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const words = () => plain(board?.query).split(/\s+/).filter(Boolean);
    const found = () => { const all = words(); return playable().filter((d) => { const text = plain(`${d.title} ${d.courseCode}`); return all.every((q) => text.includes(q)); }); };
    const everything = () => playable().every((d) => ticked.has(d.id));
    function find(query) {
      board.query = query;
      board.top = 0;
      boardButtons(FIND);
      const n = found().length;
      screen.announce(words().length ? `${n === 1 ? 'One deck' : `${n || 'No'} decks`} found` : 'All decks');
      if (words().length && n && everything()) help(HELP.found);
    }

    function boardRows() {
      const list = found();
      const looking = words().length > 0;
      const sum = (key) => list.reduce((n, d) => n + d[key], 0);
      return list.length ? [
        ...(looking && list.length < 2 ? [] : [{ all: true, title: looking ? `All ${list.length} Found` : 'All Decks', on: list.every((d) => ticked.has(d.id)), counts: { due: sum('dueCount'), new: sum('newCount'), all: sum('cardCount') } }]),
        ...list.map((d) => ({ deck: d.id, title: d.title, code: looking && words().some((q) => !plain(d.title).includes(q)) ? d.courseCode : '', on: ticked.has(d.id), paused: d.priority === 'paused', counts: { due: d.dueCount, new: d.newCount, all: d.cardCount } })),
      ] : [];
    }
    function boardOptions() {
      if (board.pets) {
        const turn = (key) => (by) => { const ids = Object.keys(DRILL[key]); drillPrefs[key] = ids[(ids.indexOf(drillPrefs[key]) + by + ids.length) % ids.length]; saveSetting(PETS_KEY, drillPrefs); };
        const saves = prefs.reviews ? 'on' : 'off';
        return [
          { key: 'cards', label: 'Cards', value: DRILL.cards[drillPrefs.cards || 'due'], step: turn('cards'), about: () => (drillPrefs.cards === 'all' && prefs.reviews ? DRILL_HELP.cards.early : DRILL_HELP.cards[drillPrefs.cards || 'due']) },
          { key: 'many', label: 'How Many', value: DRILL.many[drillPrefs.many], step: turn('many'), about: () => DRILL_HELP.many[drillPrefs.many] },
          { key: 'reviews', label: 'Save Reviews', value: DRILL.reviews[saves], step: () => setPrefs({ reviews: !prefs.reviews }), about: () => DRILL_HELP.reviews[prefs.reviews ? 'on' : 'off'] },
        ];
      }
      const turnCards = (by) => {
        const all = [...Object.keys(CARDS), ...(onBreakGames ? ['none'] : [])];
        const to = all[(all.indexOf(board.bare ? 'none' : prefs.cards || 'due') + by + all.length) % all.length];
        board.bare = to === 'none';
        setPrefs({ cards: board.bare ? board.cards : to }); // what was chosen before stays chosen for the next night
      };
      const cycle = (key, of) => (by) => { const ids = Object.keys(of); setPrefs({ [key]: ids[(ids.indexOf(prefs[key]) + by + ids.length) % ids.length] }); };
      return [
        { key: 'cards', label: 'Cards', value: board.bare ? NO_CARDS : CARDS[prefs.cards || 'due'], step: turnCards, about: () => HELP.cards[board.bare ? 'none' : prefs.cards || 'due'] },
        { key: 'length', label: 'Night', value: `${LENGTHS[prefs.length].name}: ${needed()} ${board.bare ? 'Sparks' : 'Cards'}`, step: cycle('length', LENGTHS), ...(board.bare && { about: () => HELP.bare[prefs.length] }) },
        { key: 'strength', label: 'Strength', value: STRENGTHS[prefs.strength].name, step: cycle('strength', STRENGTHS) },
      ];
    }
    function boardButtons(focus = null) {
      const all = boardRows();
      const any = playable().length > 0;
      const { top } = board;
      const look = any ? [{ id: FIND, label: 'Find a deck', at: desk.findAt, field: { value: board.query, holder: 'Find a deck', onInput: find } }, ...(board.query ? [{ id: 'btn-arcade-decks-clear', label: 'Clear the search', at: desk.clearAt, onHot: hotSound, onClick: () => { audio.back(); find(''); } }] : [])] : [];
      const rows = all.slice(top, top + desk.ROWS).map((r, i) => ({ ...r, id: `btn-arcade-deck-${top + i}`, index: top + i, label: `${r.title}. ${r.counts.due} due, ${r.counts.new} new, ${r.counts.all} in all. ${r.on ? 'Ticked' : 'Not ticked'}`, at: desk.deckRow(i), onHot: () => help(words().length && everything() ? HELP.found : HELP.deck), onClick: () => toggle(r) }));
      const more = [[-1, top > 0], [1, top + desk.ROWS < all.length]].filter(([, on]) => on).map(([way]) => ({ id: `btn-arcade-decks-${way < 0 ? 'up' : 'down'}`, way, label: way < 0 ? 'Decks above' : 'Decks below', at: desk.scrollAt(way), onHot: hotSound, onClick: () => scroll(way) }));
      const options = any ? boardOptions().map((row, i) => ({ id: `btn-arcade-opt-${row.key}`, row, label: `${row.label}: ${row.value}`, at: desk.optRow(i), onHot: () => help(about(row)), onClick: (_e, x) => changeNight(row, desk.stepAt(x)) })) : [];
      const start = any ? [{ id: 'btn-arcade-decks-start', label: 'Start', disabled: !board.summary.count, at: desk.startAt, onHot: () => help(board.pets ? DRILL_HELP.start : HELP.start), onClick: buttonSound(begin) }] : [];
      const back = { id: 'btn-arcade-decks-back', label: 'Back', at: desk.backAt, onHot: hotSound, onClick: buttonSound(leaveBoard, 'back') };
      Object.assign(board, { rows, more, options, start: null, back });
      const list = [...look, ...rows, ...more, ...options, ...start, back];
      const at = list.find((it) => it.id === focus && !it.disabled) || rows[0] || back;
      setItems(list, at.id);
      board.rows = items.filter((it) => it.counts); // these have their places now
      [board.more, board.options] = [items.filter((it) => it.way), items.filter((it) => it.row)];
      board.start = items.find((it) => it.id === 'btn-arcade-decks-start') || null;
      board.back = items.find((it) => it.id === back.id);
      board.find = items.find((it) => it.field) || null;
      board.clear = items.find((it) => it.id === 'btn-arcade-decks-clear') || null;
    }
    function help(words) { hotSound(); if (since > 400 && board?.ready) { say(words); actor.line.age = 9999; } } // a help text is there at once, and not typed
    function toggle(row) {
      const these = row.all ? found().map((d) => d.id) : [row.deck];
      // Everything is ticked to begin with: whoever looks for a deck and picks it means that one alone.
      const only = words().length > 0 && everything() && these.length < playable().length;
      if (only) ticked = new Set(these); else for (const id of these) if (row.on) ticked.delete(id); else ticked.add(id);
      audio.chalk();
      board.message = '';
      boardButtons(screen.hot);
      if (only) { say(these.length === 1 ? 'Just that one tonight!' : 'Just those tonight!'); actor.line.age = 9999; }
      countCards();
    }
    const about = (row) => (row.about ? row.about() : HELP[row.key][prefs[row.key]]);
    const leaveBoard = () => (board.pets ? backToRoom() : openTitle({ settled: true }));
    function changeNight(row, by) { row.step(by); audio.click(); board.message = ''; boardButtons(`btn-arcade-opt-${row.key}`); help(about(row)); countCards(); }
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
      if (board.bare) { write(`No cards tonight, just ${needed()} sparks`, bareCards(needed())); return; }
      if (!ticked.size) { write('Tick a deck', [], true); return; }
      try {
        const rows = await gather([...ticked], wanted());
        const tonight = rows.slice(0, needed());
        if (!tonight.length) { write(mine.message || (mine.pets ? 'Nothing is due here. Try: Include Not Due' : NOTHING_DUE), [], true); return; }
        if (!mine.pets && prefs.cards === 'deck' && rows.length > tonight.length) { write(`${tonight.length} of ${rows.length} cards tonight, others next time`, rows); return; }
        const n = (test) => tonight.filter(test).length;
        const list = [[n((c) => c.status === 'due' || c.status === 'learning'), 'due'], [n((c) => c.status === 'new'), 'new'], [n((c) => c.status === 'scheduled'), 'not due yet']].filter(([k]) => k).map(([k, what]) => `${k} ${what}`);
        write(`${tonight.length === 1 ? 'One card' : `${tonight.length} cards`}${mine.pets ? '' : ' tonight'}: ${list.join(', ')}`, rows);
      } catch (err) { console.error('[kip arcade] the cards could not be counted', err); write('PolyKit could not read your cards', [], true); }
    }

    // ---------------------------------------------------------------- from the board into a night
    /** What a night without cards is made of: turns that ask nothing. */
    const bareCards = (n) => Array.from({ length: n }, (_, i) => ({ id: `none/${i}`, name: 'A bulb', front: '', back: '', heavy: false, fresh: false, selfMarked: false, row: { deckId: 'none', cardId: String(i) } }));
    /** Asks first when something would be lost, or when cards do not fit the game. */
    function begin() {
      if (!board.pets && openRun()) {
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
      if (scene !== 'room' && !board?.pets) audio.mix('menu');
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
      const { pets: forPets } = board;
      const choice = wanted();
      const many = needed();
      const start = (cards) => (forPets ? startDrill(cards) : play({ cards }));
      panel = null;
      if (board.bare) { play({ cards: bareCards(many), bare: true }); return; }
      patiently(async (here) => {
        const rows = await gather(ids(), choice);
        const cards = await readCards(study.card, rows.slice(0, many));
        if (!here()) return;
        if (!cards.length) { waiting = null; openDecks({ message: NOTHING_DUE }); return; }
        const { noAnswer, byHand } = unchecked(cards);
        const go = (list) => { waiting = null; start(list); };
        if (!noAnswer.length && !byHand.length) { go(cards); return; }
        // The ones that can be checked, and as many more of those as the night has room for.
        const without = async () => { const rest = rows.filter((r) => r.marking !== 'self').slice(0, many); return checkedOnly(await readCards(study.card, rest)); };
        waiting = null;
        warn({ noAnswer: noAnswer.length, byHand: byHand.length }, rows.some((r) => r.marking !== 'self') ? () => patiently(async (still_) => { const list = await without(); if (still_()) go(list); }) : null, () => start(cards));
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
        const cards = kept.prefs.bare ? bareCards(kept.rows.length) : await readCards(study.card, kept.rows);
        if (here()) { waiting = null; play({ cards, kept }); }
      });
    }

    // ---------------------------------------------------------------- playing
    function play({ cards, kept = null, bare = false }) {
      const with_ = kept ? kept.prefs : { ...prefs, ...(bare && { bare }) };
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
        screen, actor, audio, prefs: with_, fx, sheet, cards, saved: kept?.data || null, tips, met,
        setButtons: gameButtons, onScore: (v) => { run.score = v; }, onFinish: finish,
        onKeep: (data) => saveSetting(RUN_KEY, data ? { v: RUN_V, at: Date.now(), deckIds, prefs: with_, rows, data } : null),
      });
      screen.announce(`${meta.title} ${kept ? 'goes on' : 'started'}. ${CONTROLS}`);
    }

    const pauseItem = () => ({ id: 'btn-arcade-pause', label: run.paused ? 'Resume' : 'Pause', at: menus.pauseButton, onClick: () => { root.document.activeElement?.blur?.(); setPaused(!run.paused); } });
    const soundItem = () => ({ id: 'btn-arcade-pause-sound', label: soundLabel(), onClick: () => { stepSound(1); const it = items.find((x) => x.id === 'btn-arcade-pause-sound'); it.label = soundLabel(); screen.relabel(it.id, it.label); audio.click(); } });
    function pauseItems() {
      const list = [
        { id: 'btn-arcade-resume', label: 'Resume', onClick: buttonSound(() => setPaused(false)) },
        ...(sheet.card && !sheet.answered ? [{ id: 'btn-arcade-pause-skip', label: 'Skip This Card', onClick: buttonSound(() => { setPaused(false); sheet.skip(); }) }] : []),
        { id: 'btn-arcade-pause-how', label: 'How to Play', onClick: buttonSound(() => openHow()) },
        soundItem(),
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
      if (scene === 'room') { pauseRoom(on); return; }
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
      const { bare = false } = run.prefs; // without cards it is no best score
      const res = bare ? { score, highScore: best(run.prefs), prevBest: 1, isNewBest: false } : recordGameResult(meta.id, score, scoreKey(run.prefs), { awardXp: false });
      Object.assign(run, { over: true, score: res.score });
      results = { ...end, bare, title: end.won ? (end.lit === end.blocks ? 'THE CITY IS LIT' : 'THE NIGHT IS WON') : 'LIGHTS OUT', score: res.score, best: res.highScore, isNewBest: res.isNewBest, first: res.prevBest === 0, age: 0, deckIds: run.deckIds };
      panel = 'board'; // first the wall, then the city with the numbers
      items = [];
      gameItems = [];
      screen.setButtons([]);
      audio.mix(end.won ? 'lit' : 'end');
      screen.announce(bare ? `${results.title}.` : `${results.title}. Known ${end.tally.known}, won back ${end.tally.won}, to look at again ${end.tally.again}.`);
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
        ...(results.bare ? [] : [{ id: 'btn-arcade-look-again', label: results.again.length ? `Look Again (${results.again.length})` : 'Look Again', onClick: buttonSound(() => sheet.list(results.again).then(() => { if (panel === 'results') screen.focusOn('btn-arcade-look-again'); })) }]),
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
      const petsHere = scene === 'room' || (scene === 'decks' && Boolean(board?.pets));
      mouse.show(petsHere, scene === 'room' && pointed);
      const now = `${screen.W}|${screen.H}|${screen.s}`;
      if (now !== shape) { shape = now; sheet.layout(); }
      if (scene === 'hall') stepHall(g, dt);
      if (scene === 'title') stepTitle(g, dt);
      if (scene === 'decks') stepDecks(g, dt);
      if (scene === 'play') stepPlay(g, dt);
      if (scene === 'room') stepRoom(g, dt);
      if (how) { how.age += dt; desk.drawHow(g, screen, { items, page: how.page, t: clock, age: how.age, look: actor.look, met: met.has }); }
      if (waiting?.age > WAIT_MS) desk.drawWaiting(g, screen, 'Getting your cards', clock, title?.colors || parts.titles.titleColors(meta.id));
      if (since < REVEAL_MS && !still()) shade(g, 0, 0, screen.W, screen.H, '#040811', 16 * (1 - since / REVEAL_MS));
    }

    function stepHall(g, dt) {
      const { walker } = hall;
      const cabinets = items.filter((it) => it.game);
      const shown = cabinets.find((it) => it.id === hall.shown);
      const to = screen.hot === shown.id ? desk.standAt(shown.game.id)(screen) : null;
      walker.moving = to !== null && Math.abs(to - walker.x) > 1;
      if (walker.moving) { walker.facing = Math.sign(to - walker.x); walker.x += walker.facing * Math.min(Math.abs(to - walker.x), dt * 0.12); }
      place(items);
      desk.drawHall(g, screen, { cabinets, shown, sign: items.find((it) => it.sign), crowd: hall.crowd, corner: items.filter((it) => !it.game && !it.sign), walker, look: look(), t: clock });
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
      const tonight = board.ready && !empty ? board.summary : { text: empty ? '' : 'Counting the cards' };
      const none = board.ready && !empty && !board.rows.length ? ['NO DECK IS CALLED THAT', 'ESC CLEARS THE SEARCH'] : null;
      desk.drawDecks(g, screen, { ...(board.pets && { title: 'FOR THE EGG' }), rows: board.rows, options: board.options, scroll: board.more, start: board.start, back: board.back, find: board.find, clear: board.clear, none, summary: tonight, saves: prefs.reviews && !board.bare, off: board.bare, actor, t: clock, empty });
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
      // In the search field the keys write. Down and Enter go to what was found, Esc empties it first.
      if (scene === 'decks' && !panel && !waiting && e.target?.classList?.contains('kip-arcade-field')) {
        if (type === 'up' || e.isComposing) return;
        if (e.key === 'Escape') { if (board.query) { audio.back(); find(''); } else goBack(); taken(e); return; }
        if (['ArrowDown', 'Enter', 'NumpadEnter'].includes(code)) { const to = board.rows[0]; if (to) { audio.move(); screen.focusOn(to.id); } taken(e); }
        return;
      }
      const playing = scene === 'play' && !run.over && !panel;
      if (type === 'up') {
        if (scene === 'play') game.key('up', code, e);
        if (scene === 'room' && !panel) room.key('up', code, e);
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
      if (scene === 'room' && !panel) {
        if (room.mode === 'drill' || sheet.open) { if (sheet.onKey(e)) taken(e); return; }
        if (code === 'KeyP' && !e.repeat) { setPaused(true); taken(e); return; }
        const typed = e.target?.classList?.contains('kip-arcade-field');
        if (room.key('down', code, e)) { taken(e); return; }
        if (typed) return;
      }
      const nav = NAV[code];
      if (panel === 'how' && nav?.[0]) { const page = how.page + nav[0]; if (desk.PAGES[page]) { audio.move(); openHow(page, 999); } taken(e); return; }
      const hot = items.find((it) => it.id === screen.hot);
      if (nav?.[0] && hot?.row && !['how', 'ask', 'warn'].includes(panel)) { if (scene === 'decks') changeNight(hot.row, nav[0]); else change(hot.row, nav[0]); taken(e); return; }
      // The list of decks moves on under the arrows when it is longer than the board.
      if (scene === 'decks' && !panel && board.find && (code === 'Slash' || (nav?.[1] === -1 && hot?.counts && hot.index === 0))) { audio.move(); screen.focusOn(FIND); taken(e); return; }
      if (scene === 'decks' && !panel && nav?.[1] && hot?.counts) {
        const to = hot.index + nav[1];
        if (boardRows()[to] && (to < board.top || to >= board.top + desk.ROWS)) { scroll(nav[1], `btn-arcade-deck-${to}`); taken(e); return; }
      }
      if (nav) { screen.step(...nav); taken(e); return; }
      if (PRESS.includes(code) && !e.repeat) { if (screen.hot) screen.button(screen.hot)?.el.click(); else screen.step(0, 1); taken(e); }
    }

    /** One step back. False when there is nowhere left to go, and the arcade may close. */
    function goBack() {
      if (waiting) { waiting = null; if (board?.pets) openDecks(); else openTitle({ settled: true }); return true; }
      if (panel === 'how') { audio.back(); closeHow(); return true; }
      if (panel === 'options' || panel === 'ask' || panel === 'warn') { audio.back(); closePanel(); return true; }
      if (panel === 'results') { if (sheet.open) { sheet.close(); screen.focusOn('btn-arcade-look-again'); return true; } audio.back(); openTitle({ settled: true }); return true; }
      if (panel === 'board') { if (game.endReady) showResults(); return true; }
      if (scene === 'room' && !panel && room.mode === 'base' && sheet.open) { audio.back(); sheet.close(); return true; }
      if (scene === 'room' && !panel && room.back()) return true;
      if (scene === 'play' || scene === 'room') { audio.click(); setPaused(!run.paused); return true; }
      if (scene === 'decks') { audio.back(); leaveBoard(); return true; }
      if (scene === 'title' && fromHall) { audio.back(); openHall({ back: meta.id }); return true; }
      if (scene === 'hall' && onBreakGames) { audio.back(); onBreakGames(); return true; }
      return false;
    }

    function onPointer(type, x, y, e) {
      if (destroyed) return;
      if (scene === 'room') { if (!panel && !(sheet.open && room.mode === 'base')) room.pointer(type, x, y, e); return; }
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
    const onWheel = (e) => {
      // a question lies over everything: the wheel turns its page, wherever the pointer is
      const page = sheet.open && screen.view.querySelector('.kip-arcade-question:not([hidden]) .kip-arcade-question-body');
      if (page) { if (!page.contains(e.target) && page.scrollHeight > page.clientHeight) { e.preventDefault(); page.scrollTop += e.deltaY; } return; }
      if (scene === 'room' && !panel && Math.abs(e.deltaY) > 2) { e.preventDefault(); const at = root.performance.now(); if (at - (onWheel.last || 0) > 170 && room.wheel(Math.sign(-e.deltaY))) onWheel.last = at; return; }
      if (scene === 'decks' && !panel && !waiting && Math.abs(e.deltaY) > 2) { scroll(Math.sign(e.deltaY)); e.preventDefault(); } };
    screen.view.addEventListener('wheel', onWheel, { passive: false });

    // ---------------------------------------------------------------- from outside
    /** Without decks: the study hall. With them (from a deck's menu): the game's title, with those decks ticked. onBreakGames: a board in the hall then leads to the break games. */
    function open({ deckIds = null, onBreakGames: back = null } = {}) {
      onBreakGames = back;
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
      getCurrentState: () => ({ currentGameId: scene === 'hall' ? null : scene === 'room' || (scene === 'decks' && board?.pets) ? pets.id : meta.id, scene, panel, isPlaying: (scene === 'play' && !run.over) || scene === 'room', isPaused: Boolean(run?.paused) }),
      /** For the checks: where everything is. */
      get inside() { return { screen, audio, actor, sheet, game, room, results, board, prefs, tips, met, waiting, items }; },
    };
  }

  const api = { createStudyController };
  parts.desk = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
