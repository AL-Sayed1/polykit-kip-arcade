// Kip's Break Arcade addon: opens the arcade over the whole window (api.stage), offers a game in each break a finished
// focus session earns (api.pomodoro, and a Game button in the top bar with api.topbar), gives Kip XP for break games,
// adds the arcade's rewards and cabinet frame to Kip (api.kip) and a hidden free-play menu to Spotlight. The games
// themselves live in arcade/ (window.KipArcade).
PolyKitAddons.register('kip-arcade', async (api) => {
  'use strict';
  const Arcade = window.KipArcade;
  const parts = window.KipArcadeParts;
  if (!Arcade || !parts) {
    api.toast("Kip's Break Arcade could not load its games.");
    return;
  }

  // ---------------------------------------------------------------- storage
  // The games read and write scores through this (arcade/stats.js).
  parts.store = {
    get: (key) => api.storage.get(key, null),
    set: (key, value) => api.storage.set(key, value),
  };

  const FLAIRS = [
    { id: 'classic', label: 'Classic Amber CRT', line: 'Break Arcade cabinet dressed in Classic Amber CRT trim.' },
    { id: 'phosphor_mint', label: 'Mint Phosphor Frame', level: 10, line: 'Mint Phosphor frame equipped for your next Pomodoro arcade break!' },
    { id: 'sunset_gold', label: 'Sunset Gold Frame', level: 15, line: 'Sunset Gold arcade bezel gleaming! Almost makes me want a quick game now.' },
    { id: 'starlight', label: 'Starlight Arcade Trim', level: 18, line: 'Starlight Arcade Trim active! Prestige sparkle locked onto every mini-game.' },
  ];
  const level = () => api.kip.progress().level;
  const flairUnlocked = (id) => {
    const f = FLAIRS.find((x) => x.id === id);
    return Boolean(f) && level() >= (f.level || 1);
  };

  // Full-screen choice from an older PolyKit (3.0.4 and older), carried over once.
  if (!api.storage.get('carriedOver', false)) {
    try {
      const legacy = await api.invoke('legacy:fullScreen');
      if (typeof legacy === 'boolean') api.storage.set('fullScreen', legacy);
    } catch {}
    api.storage.set('carriedOver', true);
  }

  const fullScreenPref = () => api.storage.get('fullScreen', true) !== false;
  const flair = () => {
    const id = api.storage.get('flair', 'classic');
    return flairUnlocked(id) ? id : 'classic';
  };
  // Kip in the games looks as he does in PolyKit, in the cabinet frame picked in his wardrobe.
  const kipLook = () => ({ ...api.kip.appearance(), arcadeFlair: flair() });

  // ---------------------------------------------------------------- the arcade on a stage
  let stage = null;
  let controller = null;
  let opened = null; // which of the two is on the stage
  let closing = false;

  function closeArcade() {
    if (closing) return;
    closing = true;
    controller?.destroy?.();
    controller = null;
    const s = stage;
    stage = null;
    s?.close();
    closing = false;
  }

  /** kind: 'break' for the arcade of the breaks, 'study' for the games over Study Hub cards. One of them is open at a time. */
  function openStage(kind = 'break') {
    if (stage?.isOpen()) {
      if (kind !== opened) { controller?.destroy?.(); controller = createController(kind); }
      return controller;
    }
    stage = api.stage.open({
      label: "Kip's Break Arcade",
      html: '<div class="sheet kip-arcade-modal"><div id="kip-arcade-cabinet-host"></div></div>',
      fullScreen: fullScreenPref(),
      // Escape or a click beside it closes the arcade from its menus; in a game Escape pauses instead.
      onDismiss: () => !controller?.getCurrentState?.().isPlaying,
      onClose: () => {
        stage = null;
        closeArcade();
      },
      onFullScreenChange: () => controller?.syncFullscreen(),
    });
    controller = createController(kind);
    return controller;
  }

  function createController(kind) {
    opened = kind;
    const shared = {
      hostEl: stage.element.querySelector('#kip-arcade-cabinet-host'),
      getFullscreen: () => Boolean(stage?.isFullScreen()),
      onToggleFullscreen: () => {
        const next = !stage?.isFullScreen();
        stage?.setFullScreen(next);
        api.storage.set('fullScreen', next);
        return next;
      },
      getCompanionContext: () => ({ level: level(), custom: kipLook() }),
      loadMusic: (name) => api.invoke('music:track', name),
      onClose: () => closeArcade(),
    };
    return kind === 'study' ? Arcade.createStudyController({ ...shared, study }) : Arcade.createArcadeController({
      ...shared,
      // Only the hall of free play has the board that leads there; a break never shows that hall.
      onStudyGames: () => openStudy({ onBreakGames: () => openMenu(menuLabels) }),
      onAwardXp: (xp, info) => {
        if (info) api.storage.set('lastGame', { gameId: info.gameId, score: info.score, isNewBest: Boolean(info.isNewBest), at: Date.now() });
        if (xp > 0) api.kip.awardXp(xp);
      },
    });
  }

  // ---------------------------------------------------------------- the study games
  // They ask the person's own Study Hub cards. PolyKit picks the cards and keeps every review; there is no Kip XP for
  // playing, and no break is needed. That they open from the Study Hub is said in Help (app/help.js).
  // One Kipling can stay on Kip's own desk (app/kipsRoom.js). While the games are open they say
  // themselves what has changed; at any other time the file is read again after another window saved it.
  const kipsRoom = window.KipArcadeKipsRoom(api, parts);
  const lookAtBurrow = () => api.invoke('kiplings:peek').then((s) => kipsRoom.changed(s)).catch((err) => console.error('[kip arcade] the burrow could not be read', err));
  let later = null;
  api.on('kiplings:saved', () => { if (stage?.isOpen()) return; clearTimeout(later); later = setTimeout(lookAtBurrow, 1500); });
  lookAtBurrow();

  const holders = new Set();
  api.on('kiplings:holder', ({ token } = {}) => { for (const fn of [...holders]) fn(token); });
  const arrivals = new Set();
  api.on('kiplings:hold', ({ token } = {}) => { for (const fn of [...arrivals]) fn('hold', token); });
  api.on('kiplings:arrived', ({ token, save } = {}) => { for (const fn of [...arrivals]) fn('arrived', token, save); });
  const study = {
    decks: () => api.invoke('study:decks'),
    queue: (opts) => api.study.queue(opts),
    ask: (host, opts) => api.study.mountQuestion(host, opts),
    card: (deckId, cardId) => api.cards.read(deckId, cardId),
    picture: (ref) => api.attachments.read(ref),
    open: (deckId, cardId) => api.navigate.open({ kind: 'card', id: deckId, anchor: cardId }),
    // The Kiplings are kept by the main module, which is the only one that writes their file. The window that opened them
    // last has them; the others are told.
    kiplings: {
      open: (token) => api.invoke('kiplings:open', token),
      save: (token, save) => api.invoke('kiplings:save', token, save),
      export: (save) => api.invoke('kiplings:export', save),
      import: () => api.invoke('kiplings:import'),
      close: (token) => api.invoke('kiplings:close', token),
      onHolder(fn) { holders.add(fn); return () => holders.delete(fn); },
      /** fn(what, token, save): 'hold', to be answered with held(), and 'arrived'. */
      onArrive(fn) { arrivals.add(fn); return () => arrivals.delete(fn); },
      held: (token, ok) => api.invoke('kiplings:held', token, ok),
    },
    kip: kipsRoom,
  };
  const openStudy = (opts = {}) => openStage('study')?.open(opts);
  const GAME_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>';
  api.surfaces.addAction({ surface: 'study.ribbon.study', id: 'study-games', label: 'Study Games', title: 'Play with your own cards', icon: GAME_ICON, run: () => openStudy() });
  api.content.addAction({ id: 'study-games', label: 'Play with These Cards', on: ['deck'], run: ({ ids }) => openStudy({ deckIds: ids }) });

  let menuLabels = {}; // kept for the way back from the study games
  /** Free play: every game, no Kip XP. `labels` ({ header, mode, note }) re-titles the menu. */
  function openMenu(labels) {
    menuLabels = labels || {};
    openStage()?.openMenu(menuLabels);
  }

  // ---------------------------------------------------------------- Pomodoro breaks
  // A finished focus session draws a game from those Kip has unlocked; it stays the break's game (no re-roll).
  const pickBreakGame = () => Arcade.pickRandomGameId(Math.random, level());
  api.pomodoro.onChange((now, before) => {
    if (now.focusCompleted && !before.focusCompleted) api.storage.set('breakGame', pickBreakGame());
    if (before.phase !== 'focus' && now.phase === 'focus') {
      api.storage.remove('breakGame');
      if (stage?.isOpen()) controller?.notifyBreakOver?.(); // the Kip in the game says so
    }
  });

  function playBreakGame() {
    let gameId = api.storage.get('breakGame', null);
    if (!gameId || !Arcade.isGameUnlocked(gameId, level())) {
      gameId = pickBreakGame();
      api.storage.set('breakGame', gameId);
    }
    openStage()?.launchGame(gameId, { mode: 'pomodoro' });
  }

  // A break is earned when a finished focus session started it.
  const earned = (now) => now.phase !== 'focus' && now.focusCompleted;
  api.pomodoro.addAction({
    id: 'play',
    label: 'Play Break Game',
    title: 'Play a break game: Kip earns XP',
    when: earned,
    run: playBreakGame,
  });
  // The Game button in the top bar, right after the Pomodoro button, while an earned break is on.
  const gameButton = api.topbar.addButton({
    id: 'play',
    label: 'Play Break Game',
    text: 'Game',
    description: 'Kip drew a CRT mini-game for this break. Playing it gives Kip XP.',
    icon: GAME_ICON,
    tone: 'green',
    after: 'pomodoro',
    hidden: true,
    onClick: playBreakGame,
  });
  const showGameButton = (now) => gameButton.setHidden(!earned(now));
  showGameButton(api.pomodoro.state());
  api.pomodoro.onChange(showGameButton);

  // ---------------------------------------------------------------- Kip
  api.kip.addUnlocks([
    { id: 'lofi-tapper', level: 4, name: 'Lo-Fi Beat Tapper', description: 'New break game: catch records on the beat and play the song.' },
    { id: 'signal-untangle', level: 7, name: "Untangle Kip's Signal", description: 'New break game: turn old televisions until the picture reaches Kip.' },
    { id: 'phosphor-mint', level: 10, name: 'Arcade Mint Phosphor Flair', description: 'Cosmetic mint CRT frame & glow in Break Arcade.' },
    { id: 'sunset-gold', level: 15, name: 'Arcade Sunset Gold Flair', description: 'Cosmetic golden warm-studio bezel in Break Arcade.' },
    { id: 'starlight', level: 18, name: 'Arcade Starlight Flair', description: 'Cosmetic starlight cabinet shimmer in Break Arcade.' },
  ]);
  api.kip.addChoice({
    id: 'cabinet-frame',
    tab: 'studio',
    title: 'Break Arcade Cabinet Frame',
    options: FLAIRS.map((f) => ({ id: f.id.replace(/_/g, '-'), label: f.label, level: f.level || 1, line: f.line })),
    value: () => flair().replace(/_/g, '-'),
    choose: (id) => {
      const f = FLAIRS.find((x) => x.id.replace(/_/g, '-') === id);
      if (f && flairUnlocked(f.id)) api.storage.set('flair', f.id);
    },
  });

  api.kip.addLines('pomodoroBreak', [
    'Break time! Want a quick game? Game is right next to the Pomodoro button.',
    'Five minutes is exactly one jar of Planet Jam. Just saying.',
  ]);
  const titleOf = (gameId) => (Arcade.GAMES || []).find((g) => g.id === gameId)?.title || 'the arcade';
  api.kip.addSignal({
    id: 'kip-arcade-best',
    label: 'NEW HIGH SCORE',
    priority: 'calm',
    expression: 'victory_stars',
    pillTone: 'pill-accent',
    when: () => {
      const last = api.storage.get('lastGame', null);
      if (!last || !last.isNewBest || !(last.score > 0)) return null;
      if (Date.now() - Number(last.at || 0) > 20 * 60 * 1000) return null;
      return { lines: [`New best in ${titleOf(last.gameId)}: ${last.score}! I saw that.`, `${last.score} in ${titleOf(last.gameId)}. That one goes on the fridge.`] };
    },
  });

  // ---------------------------------------------------------------- Spotlight
  // The games open only on an earned Pomodoro break, or from the cheat code typed in full in Spotlight (never a
  // prefix, never inside another search).
  const CHEAT_CODE = 'iddqd';
  api.spotlight.addProvider((query) => {
    const q = String(query || '').trim().toLowerCase();
    if (q !== CHEAT_CODE) return [];
    const word = q.toUpperCase();
    return [{
      badge: 'Arcade',
      label: `Secret Cheat Unlocked (${word})`,
      sub: 'Free Play in cheat mode (0 XP)',
      searchText: q,
      action: () => openMenu({ header: `SECRET CHEAT UNLOCKED: ${word}`, mode: 'ARCADE CHEAT MODE', note: `${word} mode` }),
    }];
  });

  // ---------------------------------------------------------------- Help
  if (window.KipArcadeShowcase) {
    api.help.registerShowcase('titles', (host, ctx) => window.KipArcadeShowcase.titles(host, { ...ctx, look: kipLook }));
    api.help.registerShowcase('burrow', (host) => window.KipArcadeShowcase.burrow(host));
  }
  if (window.KipArcadeHelp) {
    api.help.addPages(window.KipArcadeHelp.pages);
    api.help.addSections('pomodoro', window.KipArcadeHelp.pomodoroSections);
    api.help.addSections('study-hub', window.KipArcadeHelp.studySections);
  }
});
