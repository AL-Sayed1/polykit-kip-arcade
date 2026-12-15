// Kip's Break Arcade addon: opens the arcade over the whole window (api.stage), offers a game in each break a finished
// focus session earns (api.pomodoro), gives Kip XP for break games and adds the arcade's rewards and cabinet frame to
// Kip (api.kip), and lists free play in Spotlight. The games themselves live in arcade/ (window.KipArcade).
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

  // Scores, play counts and the frame from the arcade that shipped inside PolyKit up to 3.0.4, carried over once.
  // Its XP stays banked in PolyKit (Kip keeps his level), so it is shown here but never given again.
  if (!api.storage.get('carriedOver', false)) {
    const old = api.kip.retiredData('arcadeStats');
    if (old && typeof old === 'object' && !api.storage.get('arcadeStats', null)) api.storage.set('arcadeStats', old);
    const oldFlair = api.kip.retiredData('custom.arcadeFlair');
    if (typeof oldFlair === 'string' && FLAIRS.some((f) => f.id === oldFlair)) api.storage.set('flair', oldFlair);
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
  // Kip in the games looks as he does in PolyKit, in the cabinet frame picked in his Customize sheet.
  const kipLook = () => ({ ...api.kip.appearance(), arcadeFlair: flair() });
  parts.kipLook = kipLook;

  // ---------------------------------------------------------------- the arcade on a stage
  let stage = null;
  let controller = null;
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

  function openStage() {
    if (stage?.isOpen()) return controller;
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
      onFullScreenChange: (on) => {
        const host = stage?.element.querySelector('#kip-arcade-cabinet-host');
        for (const id of ['btn-arcade-menu-fullscreen', 'btn-arcade-pause-fullscreen']) {
          const btn = host?.querySelector(`#${id}`);
          if (btn) btn.textContent = on ? 'Exit Full Screen' : 'Full Screen';
        }
      },
    });
    const host = stage.element.querySelector('#kip-arcade-cabinet-host');
    controller = Arcade.createArcadeController({
      hostEl: host,
      getFullscreen: () => Boolean(stage?.isFullScreen()),
      onToggleFullscreen: () => {
        const next = !stage?.isFullScreen();
        stage?.setFullScreen(next);
        api.storage.set('fullScreen', next);
        return next;
      },
      getCompanionContext: () => ({
        level: level(),
        custom: kipLook(),
        sceneSvg: () => api.kip.sceneSvg({ mood: 'pomodoro_done', vibe: 'lofi', weather: 'stars' }),
      }),
      onAwardXp: (xp, info) => {
        if (info?.quip) api.kip.say(info.quip, { seconds: 7 });
        if (info) api.storage.set('lastGame', { gameId: info.gameId, score: info.score, isNewBest: Boolean(info.isNewBest), at: Date.now() });
        if (xp > 0) {
          api.kip.awardXp(xp);
          api.toast(`+${xp} Kip XP${info?.isNewBest ? ' (New High Score!)' : ''}`);
        } else if (info?.isFreePlay && info?.isNewBest) {
          api.toast(`Practice New Best! (0 XP in ${info.freePlayNote || 'free play'})`);
        }
      },
      onClose: () => closeArcade(),
    });
    return controller;
  }

  /** Free play: every unlocked game, no Kip XP. `labels` ({ header, mode, note }) re-titles the menu. */
  function openMenu(labels) {
    openStage()?.openMenu(labels || {});
  }
  function playFree(gameId) {
    openStage()?.launchGame(gameId, { mode: 'free' });
  }

  // ---------------------------------------------------------------- Pomodoro breaks
  // A finished focus session draws a game from those Kip has unlocked; it stays the break's game (no re-roll).
  const pickBreakGame = () => Arcade.pickRandomGameId(Math.random, level());
  api.pomodoro.onChange((now, before) => {
    if (now.earnedBreak && !before.earnedBreak) api.storage.set('breakGame', pickBreakGame());
    if (before.phase !== 'focus' && now.phase === 'focus') {
      api.storage.remove('breakGame');
      // The break is over: a break game in progress says so (and Kip shows up to say it).
      if (stage?.isOpen() && controller?.getCurrentState?.().currentMode === 'pomodoro') controller.notifyBreakOver();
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

  const GAME_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4"/><circle cx="15.5" cy="11" r="1" fill="currentColor"/><circle cx="17.5" cy="13" r="1" fill="currentColor"/></svg>';
  api.pomodoro.addBreakAction({
    id: 'play',
    label: 'Play Break Game',
    shortLabel: 'Game',
    title: 'Play a break game: Kip earns XP',
    icon: GAME_ICON,
    run: playBreakGame,
  });

  // ---------------------------------------------------------------- Kip
  api.kip.addUnlocks([
    { id: 'lofi-tapper', level: 4, name: 'Lo-Fi Beat Tapper', description: 'New break mini-game: tap along to the lo-fi tape.' },
    { id: 'signal-untangle', level: 7, name: "Untangle Kip's Signal", description: 'New break mini-game: rewire the circuit before the clock runs out.' },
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
    'Break time! Want a quick game? Play Break Game is on the Pomodoro button.',
    'Five minutes is exactly one round of Coffee Drop. Just saying.',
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
  const FREE_PLAY = { header: "KIP'S BREAK ARCADE (FREE PLAY)", mode: 'FREE PLAY', note: 'free play' };
  // A word or two typed in full (never a prefix) opens free play in another mode; only its hash is kept here.
  const hash = (text) => {
    let h = 0x811c9dc5;
    for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0;
    return h.toString(16);
  };
  const HIDDEN = new Set(['6c74e559']);
  api.spotlight.addProvider((query) => {
    const q = String(query || '').trim().toLowerCase();
    if (q.length < 3) return [];
    if (/^[a-z]{5}$/.test(q) && HIDDEN.has(hash(q))) {
      const word = q.toUpperCase();
      return [{
        badge: 'Arcade',
        label: `Secret Cheat Unlocked (${word})`,
        sub: 'Free Play in cheat mode (0 XP)',
        searchText: q,
        action: () => openMenu({ header: `SECRET CHEAT UNLOCKED (${word})`, mode: 'ARCADE CHEAT MODE', note: `${word} mode` }),
      }];
    }
    const words = q.split(/\s+/);
    const out = [];
    const freeHay = "arcade kip's break game free play practice mini games coffee drop shuffle signal runner lofi";
    if (words.every((w) => freeHay.includes(w))) {
      out.push({
        badge: 'Arcade',
        label: "Kip's Break Arcade (Free Play)",
        sub: 'Practice unlocked mini-games (0 XP)',
        searchText: freeHay,
        action: () => openMenu(FREE_PLAY),
      });
    }
    for (const g of Arcade.GAMES || []) {
      if (!Arcade.isGameUnlocked(g.id, level())) continue;
      const hay = `${g.title} ${g.shortTitle || ''} arcade game play`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) continue;
      out.push({
        badge: 'Arcade',
        label: `Play ${g.title}`,
        sub: 'Free play (0 XP)',
        searchText: hay,
        action: () => playFree(g.id),
      });
    }
    return out;
  });

  // A shortcut can be set for free play in Settings > Keyboard Shortcuts.
  api.shortcuts.on('open', () => openMenu(FREE_PLAY));

  // ---------------------------------------------------------------- Help
  if (window.KipArcadeShowcase) api.help.registerShowcase('coffee-drop', window.KipArcadeShowcase.coffeeDrop);
  if (window.KipArcadeHelp) {
    api.help.addPages(window.KipArcadeHelp.pages);
    api.help.addSections('pomodoro', window.KipArcadeHelp.pomodoroSections);
  }
});
