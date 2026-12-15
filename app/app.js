// Kip's Break Arcade addon: its sidebar page, Settings card, Spotlight results, Kip lines and Help pages.
// The games themselves live in arcade/ (window.KipArcade); this file wires them to the addon API.
PolyKitAddons.register('kip-arcade', async (api) => {
  'use strict';
  const Arcade = window.KipArcade;
  const parts = window.KipArcadeParts;
  if (!Arcade || !parts) {
    api.toast("Kip's Break Arcade could not load its games.");
    return;
  }

  // ---------------------------------------------------------------- storage and choices
  const PREFS_KEY = 'prefs';
  const FLAIRS = [
    ['classic', 'Classic Amber CRT'],
    ['phosphor_mint', 'Mint Phosphor Frame'],
    ['sunset_gold', 'Sunset Gold Frame'],
    ['starlight', 'Starlight Arcade Trim'],
  ];
  const SCREENS = [
    ['amber', 'Amber'],
    ['mint', 'Mint'],
    ['coral', 'Coral'],
    ['ice', 'Ice'],
    ['paper', 'Paper'],
  ];
  const DEFAULT_PREFS = { fullScreen: false, arcadeFlair: 'classic', phosphorTheme: 'amber' };

  function loadPrefs() {
    const saved = api.storage.get(PREFS_KEY, null);
    const out = { ...DEFAULT_PREFS, ...(saved && typeof saved === 'object' ? saved : {}) };
    if (!FLAIRS.some(([id]) => id === out.arcadeFlair)) out.arcadeFlair = DEFAULT_PREFS.arcadeFlair;
    if (!SCREENS.some(([id]) => id === out.phosphorTheme)) out.phosphorTheme = DEFAULT_PREFS.phosphorTheme;
    out.fullScreen = Boolean(out.fullScreen);
    return out;
  }
  function savePrefs(patch) {
    const next = { ...loadPrefs(), ...patch };
    api.storage.set(PREFS_KEY, next);
    return next;
  }

  // The games read and write scores through this (arcade/stats.js) and draw Kip with these choices (arcade/catalog.js).
  parts.store = {
    get: (key) => api.storage.get(key, null),
    set: (key, value) => api.storage.set(key, value),
  };
  parts.prefs = () => loadPrefs();

  // ---------------------------------------------------------------- the page
  const ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="12" height="8" rx="2.5"/><path d="M5 7v2M4 8h2"/><circle cx="10.5" cy="7.3" r=".6" fill="currentColor"/><circle cx="11.8" cy="8.9" r=".6" fill="currentColor"/></svg>';
  const page = api.views.add({
    id: 'kip-arcade',
    title: "Kip's Break Arcade",
    navLabel: 'Arcade',
    icon: ICON,
    html: '<div class="kip-arcade-page"><div class="kip-arcade-modal" id="kip-arcade-frame"><div id="kip-arcade-cabinet-host"></div></div></div>',
    spotlight: [{ label: "Kip's Break Arcade" }],
    onShow: () => showMenu(pendingLabels),
    onHide: () => {
      controller?.destroy?.();
      exitFullscreen();
    },
  });
  const pageRoot = page.querySelector('.kip-arcade-page');
  const host = page.querySelector('#kip-arcade-cabinet-host');
  let controller = null;
  let pendingLabels = null;
  let pendingGame = null;
  let leaving = false;

  const isFullscreen = () => document.fullscreenElement === pageRoot;
  function syncFullscreenClass() {
    pageRoot.classList.toggle('is-fullscreen', isFullscreen());
  }
  function enterFullscreen() {
    if (isFullscreen() || !pageRoot.requestFullscreen) return;
    pageRoot.requestFullscreen().catch(() => {});
  }
  function exitFullscreen() {
    if (isFullscreen() && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', syncFullscreenClass);

  function ensureController() {
    if (controller) return controller;
    controller = Arcade.createArcadeController({
      hostEl: host,
      getFullscreen: isFullscreen,
      onToggleFullscreen: () => {
        if (isFullscreen()) exitFullscreen();
        else enterFullscreen();
        return !isFullscreen();
      },
      getCompanionContext: () => ({ custom: { ...loadPrefs(), accessories: {}, windowScene: 'auto' } }),
      onAwardXp: (_xp, info) => {
        if (!info) return;
        api.storage.set('lastGame', {
          gameId: info.gameId,
          score: info.score,
          isNewBest: Boolean(info.isNewBest),
          at: Date.now(),
        });
        if (info.isNewBest && info.score > 0) api.toast(`New best in ${titleOf(info.gameId)}: ${info.score}`);
      },
      onClose: () => {
        if (leaving) return;
        leaving = true;
        exitFullscreen();
        api.views.show('dashboard');
        leaving = false;
      },
    });
    return controller;
  }

  function titleOf(gameId) {
    return (Arcade.GAMES || []).find((g) => g.id === gameId)?.title || 'the arcade';
  }

  function showMenu(labels) {
    const ctrl = ensureController();
    pendingLabels = null;
    if (pendingGame) {
      const id = pendingGame;
      pendingGame = null;
      ctrl.launchGame(id, { mode: 'free' });
    } else {
      ctrl.openMenu(labels || {});
    }
    if (loadPrefs().fullScreen) enterFullscreen();
  }

  function openArcade({ labels = null, gameId = null } = {}) {
    pendingLabels = labels;
    pendingGame = gameId;
    api.views.show('kip-arcade');
  }

  // ---------------------------------------------------------------- Settings > Addons (rows laid out like PolyKit's own)
  const options = (list, current) => list.map(([id, label]) => `<option value="${id}"${id === current ? ' selected' : ''}>${label}</option>`).join('');
  const prefs0 = loadPrefs();
  const fsRow = api.settings.addRow({
    title: "Open Kip's Break Arcade in Full Screen",
    description: 'The arcade fills your screen when you open it. Esc or its Full Screen button brings the window back.',
    html: `<input type="checkbox" class="toggle-switch" id="kip-arcade-set-fullscreen" aria-label="Open the arcade in full screen"${prefs0.fullScreen ? ' checked' : ''} />`,
  });
  const flairRow = api.settings.addRow({
    title: 'Arcade Cabinet Frame',
    description: "The trim around the arcade's CRT screen.",
    html: `<select class="select" id="kip-arcade-set-flair" aria-label="Arcade cabinet frame">${options(FLAIRS, prefs0.arcadeFlair)}</select>`,
  });
  const screenRow = api.settings.addRow({
    title: "Kip's Screen Colour in the Arcade",
    description: 'How Kip glows inside the games.',
    html: `<select class="select" id="kip-arcade-set-screen" aria-label="Kip's screen colour in the arcade">${options(SCREENS, prefs0.phosphorTheme)}</select>`,
  });
  const fsBox = fsRow.querySelector('#kip-arcade-set-fullscreen');
  const flairSel = flairRow.querySelector('#kip-arcade-set-flair');
  const screenSel = screenRow.querySelector('#kip-arcade-set-screen');
  fsBox?.addEventListener('change', () => savePrefs({ fullScreen: fsBox.checked }));
  flairSel?.addEventListener('change', () => savePrefs({ arcadeFlair: flairSel.value }));
  screenSel?.addEventListener('change', () => savePrefs({ phosphorTheme: screenSel.value }));
  api.settings.onShow(() => {
    const p = loadPrefs();
    if (fsBox) fsBox.checked = p.fullScreen;
    if (flairSel) flairSel.value = p.arcadeFlair;
    if (screenSel) screenSel.value = p.phosphorTheme;
  });

  // ---------------------------------------------------------------- Spotlight
  const SECRET = 'iddqd';
  api.spotlight.addProvider((query) => {
    const q = String(query || '').trim().toLowerCase();
    if (q.length < 3) return [];
    if (q === SECRET) {
      return [{
        badge: 'Arcade',
        label: 'Secret Cheat Unlocked (IDDQD)',
        sub: 'Every game, in cheat mode',
        searchText: SECRET,
        action: () => openArcade({ labels: { header: 'SECRET CHEAT UNLOCKED (IDDQD)', mode: 'ARCADE CHEAT MODE', note: 'cheat mode' } }),
      }];
    }
    const out = [];
    for (const g of Arcade.GAMES || []) {
      const hay = `${g.title} ${g.shortTitle || ''} arcade game play`.toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) continue;
      out.push({
        badge: 'Arcade',
        label: `Play ${g.title}`,
        sub: g.tagline || "Kip's Break Arcade",
        searchText: hay,
        action: () => openArcade({ gameId: g.id }),
      });
    }
    return out;
  });

  // ---------------------------------------------------------------- Kip
  api.kip.addLines('pomodoroBreak', [
    "Break time! The arcade is in the sidebar if you want a quick game.",
    'Five minutes is exactly one round of Coffee Drop. Just saying.',
  ]);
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

  // ---------------------------------------------------------------- Help
  if (window.KipArcadeShowcase) api.help.registerShowcase('coffee-drop', window.KipArcadeShowcase.coffeeDrop);
  api.help.addShowMe('open', { view: 'kip-arcade', selector: '#kip-arcade-cabinet-host', label: "Kip's Break Arcade" });
  if (window.KipArcadeHelp) {
    api.help.addPages(window.KipArcadeHelp.pages);
    api.help.addSections('pomodoro', window.KipArcadeHelp.pomodoroSections);
  }
});
