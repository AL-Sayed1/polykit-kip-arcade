// Kip Break Arcade: runs the arcade. One pixel screen (screen.js) shows the hall, a game's title, its options, the
// game itself, the pause menu and the results; this decides which, reads the keys and keeps the clock.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { GAMES, GAME_UNLOCK_LEVELS, COUNTDOWN_GAMES, GAME_CONFIGS, GAME_QUIPS, BREAK_OVER_QUIPS, HALL_LINES, TITLE_LINES, getLofiKeys, formatQuip, getGameMeta, normalizeDifficulty } = parts.catalog;
  const { loadArcadeStats, getGamePrefs, saveGamePrefs, getScoreKeyForPrefs, getHighScoreForDifficulty, recordGameResult, loadSetting, saveSetting } = parts.stats;
  const { createArcadeAudio } = parts.audio;
  const { createScreen } = parts.screen;
  const { createTitle, titlePictures } = parts.titles;
  const { createIntro } = parts.intro;
  const { createFx, shade } = parts.fx;
  const { Actor } = parts.actor;
  const { want } = parts.images;
  const { getGameModule } = parts.registry;
  const { still, pickOne } = parts.kipPixel;
  const menus = parts.menus;

  const REVEAL_MS = 260;
  const RESULTS_AFTER_MS = 900; // the last moment of a game is seen before the results cover it
  const SOUNDS = [['all', 'Music + Effects'], ['effects', 'Effects'], ['off', 'Off']];
  const HALL_PICTURES = ['title/hall', 'logo/arcade', 'cabinet/planets', 'cabinet/books', 'cabinet/signal', 'cabinet/lecture', 'cabinet/lofi', 'title/sign'];

  function getGameUnlockLevel(gameId) {
    return GAME_UNLOCK_LEVELS[gameId] || 1;
  }

  /** Also false for a game that is not in the arcade (any more). */
  function isGameUnlocked(gameId, level = 1) {
    return GAMES.some((g) => g.id === gameId) && Math.max(1, Number(level) || 1) >= getGameUnlockLevel(gameId);
  }

  // Break games are drawn only from what the player has unlocked (all games when no level is given).
  function pickRandomGameId(rng = Math.random, level = Infinity) {
    const pool = GAMES.filter((g) => isGameUnlocked(g.id, level));
    const r = typeof rng === 'function' ? rng() : Math.random();
    const idx = Math.max(0, Math.min(pool.length - 1, Math.floor(r * pool.length)));
    return pool[idx].id;
  }

  /** The label of a score table: the difficulty, and the mode when that has its own table. */
  function scoreLabel(gameId, prefs) {
    const key = getScoreKeyForPrefs(gameId, prefs);
    const diff = normalizeDifficulty(prefs.difficulty, gameId);
    const name = (GAME_CONFIGS[gameId].difficulties[diff]?.label || diff).toUpperCase();
    return key.endsWith('_strikes') ? `${name}, 3 STRIKES` : name;
  }

  function createArcadeController({
    hostEl,
    getFullscreen = () => false,
    onToggleFullscreen = () => false,
    getCompanionContext = () => ({}),
    loadMusic,
    onAwardXp = () => {},
    onClose = () => {},
    onStudyGames = null, // goes over to the study games: then a board in the hall leads there
  } = {}) {
    const context = () => getCompanionContext() || {};
    const look = () => context().custom || {};
    const kipLevel = () => Math.max(1, Number(context().level) || 1);

    const audio = createArcadeAudio({ load: loadMusic });
    audio.setSound(loadSetting('sound', 'all'));

    let scene = null; // hall, title or play
    let panel = null; // options, pause or results, over the scene
    let mode = 'pomodoro';
    let meta = null;
    let title = null;
    let intro = null;
    let game = null;
    let run = null; // the game being played: { score, best, scoreKey, prefs, over, countdown, wait }
    let results = null;
    let call = null; // Kip's word that the break is over
    let hall = null;
    let actor = null;
    let clock = 0; // for things that blink and bounce
    let since = 0; // ms since this scene came up
    let destroyed = false;
    const fx = createFx();

    const FREE_PLAY_LABELS = Object.freeze({ header: 'FREE PLAY', mode: 'ARCADE FREE PLAY', note: 'free play' });
    let labels = { ...FREE_PLAY_LABELS };

    const screen = createScreen({ host: hostEl, className: `is-flair-${flair()}`, onFrame: frame, onKey, onPointer });
    function flair() { return look().arcadeFlair || 'classic'; }

    // ---------------------------------------------------------------- moving between scenes
    function clearScene() {
      game?.destroy?.();
      game = null;
      run = null;
      results = null;
      panel = null;
      intro = null;
      title?.leave();
      title = null;
      hall = null;
      fx.clear();
      if (call && actor?.line?.hold) call.told = false; // cut off: he says it again on the next screen
      actor?.hush();
      since = 0;
    }

    function kip() {
      actor ||= new Actor({ look: look(), canDraw: screen.canDraw });
      return actor;
    }

    function leave() {
      destroy();
      onClose();
    }

    function toggleFullscreen() {
      onToggleFullscreen();
      syncFullscreen();
    }

    const fullscreenLabel = () => (getFullscreen() ? 'Exit Full Screen' : 'Full Screen');
    /** The window went in or out of full screen, from here or from the system. */
    function syncFullscreen() {
      screen.relabel('btn-arcade-menu-fullscreen', fullscreenLabel());
      screen.relabel('btn-arcade-pause-fullscreen', fullscreenLabel());
      screen.layout();
    }

    const soundLabel = () => `Sound: ${SOUNDS.find(([id]) => id === audio.getSound())[1]}`;
    function stepSound(by = 1) {
      const at = SOUNDS.findIndex(([id]) => id === audio.getSound());
      const next = SOUNDS[(at + by + SOUNDS.length) % SOUNDS.length][0];
      audio.setSound(next);
      saveSetting('sound', next);
      playMusic();
    }

    function playMusic() {
      if (scene === 'play') audio.music(panel === 'pause' || run?.over || game?.ownMusic ? null : meta.id, 0.6);
      else if (scene === 'title') audio.music(meta.tune?.(getGamePrefs(meta.id)) || meta.id, panel ? 0.5 : 1);
      else audio.music('hall', 0.8);
    }

    const buttonSound = (fn, sound = 'select') => (...args) => { audio[sound](); fn(...args); };

    // ---------------------------------------------------------------- the hall
    function openMenu(opts = {}) {
      clearScene();
      if (opts && typeof opts === 'object' && Object.keys(opts).length) {
        labels = { ...FREE_PLAY_LABELS };
        for (const k of Object.keys(FREE_PLAY_LABELS)) if (typeof opts[k] === 'string' && opts[k].trim()) labels[k] = opts[k].trim().slice(0, 80);
      }
      scene = 'hall';
      mode = 'free';
      const from = meta;
      meta = null;
      call = null;
      if (screen.canDraw) want([...HALL_PICTURES, ...GAMES.flatMap((g) => titlePictures(g.id))]);
      const stats = loadArcadeStats();
      hall = {
        line: pickOne(HALL_LINES),
        walker: { x: screen.W / 2, to: null, facing: 1, moving: false },
        games: GAMES.map((g, i) => {
          const locked = !isGameUnlocked(g.id, kipLevel());
          const level = getGameUnlockLevel(g.id);
          return {
            meta: g, locked, level, best: stats.highScores[g.id] || 0,
            item: {
              id: `btn-arcade-cabinet-${g.id}`,
              label: locked ? `Locked cabinet. Unlocks at Kip Lv ${level}` : `Play ${g.title}`,
              at: menus.cabinetAt(i),
              data: locked ? {} : { arcadePick: g.id },
              onHot: () => { if (hall && hall.hot !== i) { hall.hot = i; audio.move(); } },
              onClick: locked
                ? () => { audio.back(); fx.shake(2); }
                : () => { audio.select(); launchGame(g.id, { mode: 'free' }); },
            },
          };
        }),
        sign: onStudyGames ? { id: 'btn-arcade-study-games', label: 'Go to the study games: Kiplings and Bounce Back', at: menus.signAt(1), onHot: () => { if (hall && hall.hot !== 'sign') { hall.hot = 'sign'; audio.move(); } }, onClick: buttonSound(() => onStudyGames()) } : null,
        corner: [
          { id: 'btn-arcade-close', label: 'Close', at: (s) => ({ x: s.W - 34, y: 2, w: 30, h: 13 }), onClick: buttonSound(leave, 'back') },
          { id: 'btn-arcade-menu-fullscreen', label: fullscreenLabel(), at: (s) => ({ x: s.W - 108, y: 2, w: 70, h: 13 }), onClick: buttonSound(toggleFullscreen) },
        ],
      };
      const start = hall.games.find((x) => x.meta.id === from?.id && !x.locked) || hall.games[0];
      screen.setButtons([...hall.games.map((x) => x.item), ...(hall.sign ? [hall.sign] : []), ...hall.corner], { focus: start.item.id });
      place(hall.games.map((x) => x.item));
      screen.announce(`Kip's Break Arcade. ${labels.header}. Pick a cabinet.`);
      playMusic();
    }

    // The painters read each button's place, which the screen works out.
    function place(items) { for (const it of items) Object.assign(it, screen.button(it.id)); }

    // ---------------------------------------------------------------- a game's title
    const note = () => (mode === 'pomodoro' ? 'POMODORO BREAK REWARD' : labels.mode);

    function openTitle(next, { dive = false } = {}) {
      clearScene();
      scene = 'title';
      meta = next;
      const k = kip();
      if (screen.canDraw) {
        want(titlePictures(meta.id).concat(dive ? ['title/desk'] : []));
        title = createTitle(meta.id, { actor: k, audio });
        k.mood('smile');
        if (dive && !still()) {
          intro = createIntro({ actor: k });
          title.logo('wait');
          audio.boot();
        }
      }
      getGameModule(meta.id)?.pictures && screen.canDraw && want(getGameModule(meta.id).pictures);
      titleButtons();
      screen.announce(`${meta.title}. ${note()}. ${meta.tagline} ${controlsFor(getGamePrefs(meta.id))}`);
      playMusic();
    }

    let items = [];
    function setItems(list, focus) {
      items = list;
      screen.setButtons(list.concat(callButtons()), { focus });
      place(items);
    }

    function titleButtons(focus = 'btn-arcade-start-game') {
      const list = [
        { id: 'btn-arcade-start-game', label: 'Play', onClick: buttonSound(() => launchPlay()) },
        { id: 'btn-arcade-options', label: 'Options', onClick: buttonSound(() => openOptions()) },
        ...(mode === 'free' ? [{ id: 'btn-arcade-all-games', label: 'All Games', onClick: buttonSound(() => openMenu(), 'back') }] : []),
        { id: 'btn-arcade-menu-back', label: 'Back to PolyKit', onClick: buttonSound(leave, 'back') },
      ];
      list.forEach((it, i) => { it.at = menus.titleLine(i, list.length); it.onHot = hotSound; });
      setItems(list, focus);
    }

    let lastHot = null;
    function hotSound() { if (lastHot !== screen.hot) { lastHot = screen.hot; if (since > 200) audio.move(); } }

    // ---------------------------------------------------------------- options
    function optionRows() {
      const prefs = getGamePrefs(meta.id);
      const cfg = GAME_CONFIGS[meta.id];
      const diff = normalizeDifficulty(prefs.difficulty, meta.id);
      const cycle = (key, values, at) => (by) => saveGamePrefs(meta.id, { [key]: values[(at + by + values.length) % values.length] });
      const diffs = Object.keys(cfg.difficulties);
      const rows = [{ key: 'difficulty', label: 'Difficulty', value: cfg.difficulties[diff].label, about: cfg.difficulties[diff].summary, step: cycle('difficulty', diffs, diffs.indexOf(diff)) }];
      for (const opt of cfg.options) {
        if (opt.onlyOn && !opt.onlyOn.includes(diff)) continue;
        const why = opt.lockedOn?.[diff];
        const at = Math.max(0, opt.choices.findIndex((c) => c.value === prefs[opt.key]));
        rows.push({ key: opt.key, label: opt.label, value: why ? 'Locked' : opt.choices[at].label, about: why || opt.choices[at].about || opt.about || '', locked: Boolean(why), step: why ? null : cycle(opt.key, opt.choices.map((c) => c.value), at) });
      }
      rows.push({ key: 'sound', label: 'Sound', value: soundLabel().slice(7), about: 'Each game has its own tune.', step: stepSound });
      rows.push({ key: 'fullscreen', label: 'Full Screen', value: getFullscreen() ? 'On' : 'Off', about: 'The arcade remembers this for next time.', step: toggleFullscreen });
      return rows;
    }

    function openOptions(focusKey = 'difficulty') {
      panel = 'options';
      const rows = optionRows();
      const list = rows.map((row, i) => ({
        id: row.key === 'fullscreen' ? 'btn-arcade-menu-fullscreen' : `btn-arcade-opt-${row.key}`, row, label: `${row.label}: ${row.value}`, at: menus.optionRow(i, rows.length), onHot: hotSound,
        onClick: (_e, xInside) => change(row, menus.optionStep(xInside)),
      }));
      list.push({ id: 'btn-arcade-options-back', label: 'Done', at: menus.optionBack(rows.length), onHot: hotSound, onClick: buttonSound(closePanel, 'back') });
      setItems(list, list.find((it) => it.row?.key === focusKey)?.id);
      playMusic();
    }

    function change(row, by) {
      if (!row.step) { audio.back(); return; }
      row.step(by);
      audio.click();
      if (row.key === 'difficulty') kip().feel({ easy: 'snug', normal: 'smile', hard: 'focus', hardcore: 'gasp' }[getGamePrefs(meta.id).difficulty] || 'smile', 1600);
      openOptions(row.key);
    }

    function closePanel() {
      panel = null;
      if (scene === 'title') titleButtons('btn-arcade-options');
      playMusic();
    }

    // ---------------------------------------------------------------- playing
    function controlsFor(prefs) {
      const four = meta.id === 'lofi_tapper' && ['hard', 'hardcore'].includes(prefs.difficulty);
      return four ? `Tap or hold ${getLofiKeys(prefs.laneKeys).join(' / ')}, the arrow keys, or click the lanes.` : meta.controls;
    }

    function launchPlay() {
      const next = meta;
      clearScene();
      scene = 'play';
      meta = next;
      const prefs = getGamePrefs(meta.id);
      const scoreKey = getScoreKeyForPrefs(meta.id, prefs);
      run = { score: 0, best: getHighScoreForDifficulty(meta.id, scoreKey), scoreKey, prefs, over: false, countdown: 0, wait: 0, paused: false };
      const k = kip();
      k.dress(look());
      k.mood('calm');
      const module = getGameModule(meta.id);
      if (screen.canDraw && module.pictures) want(module.pictures);
      playButtons();
      game = module.create({
        screen, actor: k, audio, prefs, fx, look: look(), best: run.best,
        onScore: (v) => { run.score = Math.max(0, Math.round(v)); },
        onFinish: finish,
      });
      const line = pickOne(GAME_QUIPS[meta.id].start);
      if (game.greets !== false) k.say(formatQuip(line), 3600);
      screen.announce(`${meta.title} started. ${controlsFor(prefs)}`);
      playMusic();
    }

    function playButtons() {
      const pauseItems = [
        { id: 'btn-arcade-resume', label: 'Resume', onClick: buttonSound(() => setPausedState(false)) },
        { id: 'btn-arcade-pause-restart', label: 'Restart', onClick: buttonSound(() => launchPlay()) },
        { id: 'btn-arcade-pause-sound', label: soundLabel(), onClick: () => { stepSound(1); screen.relabel('btn-arcade-pause-sound', soundLabel()); items.find((it) => it.id === 'btn-arcade-pause-sound').label = soundLabel(); audio.click(); } },
        { id: 'btn-arcade-pause-fullscreen', label: fullscreenLabel(), onClick: buttonSound(() => { toggleFullscreen(); items.find((it) => it.id === 'btn-arcade-pause-fullscreen').label = fullscreenLabel(); }) },
        { id: 'btn-arcade-pause-menu', label: 'Title Screen', onClick: buttonSound(() => backToTitle(), 'back') },
        { id: 'btn-arcade-pause-dashboard', label: 'Back to PolyKit', onClick: buttonSound(leave, 'back') },
      ];
      pauseItems.forEach((it, i) => { it.at = menus.pauseLine(i, pauseItems.length); it.group = 'kip-arcade-pause-overlay'; it.onHot = hotSound; });
      const pause = { id: 'btn-arcade-pause', label: run.paused ? 'Resume' : 'Pause', at: menus.pauseButton, onClick: () => { root.document?.activeElement?.blur?.(); if (!run.countdown) setPausedState(!run.paused); } };
      setItems([pause, ...pauseItems]);
      screen.showGroup('kip-arcade-pause-overlay', run.paused);
    }

    function backToTitle() {
      openTitle(meta);
      title?.logo('now');
    }

    function setPausedState(next) {
      if (scene !== 'play' || run.over) return;
      if (next) {
        run.countdown = 0;
        if (run.paused && panel === 'pause') return;
        run.paused = true;
        panel = 'pause';
        game.pause?.(true);
        screen.relabel('btn-arcade-pause', 'Resume');
        screen.showGroup('kip-arcade-pause-overlay', true);
        screen.focusOn('btn-arcade-resume');
        playMusic();
        return;
      }
      if (!run.paused) return;
      panel = null;
      screen.showGroup('kip-arcade-pause-overlay', false);
      screen.hot = null;
      root.document?.activeElement?.blur?.();
      if (COUNTDOWN_GAMES.includes(meta.id)) {
        run.countdown = 3000;
        audio.click();
        return;
      }
      resume();
    }

    function resume() {
      run.countdown = 0;
      run.paused = false;
      game.pause?.(false);
      screen.relabel('btn-arcade-pause', 'Pause');
      playMusic();
    }

    // ---------------------------------------------------------------- the end of a game
    /** end: { title, rows: [[label, value], ...], happy } from the game. */
    function finish(finalScore, end = {}) {
      if (!run || run.over) return;
      run.over = true;
      run.countdown = 0;
      run.score = Math.max(0, Math.round(finalScore));
      const free = mode === 'free';
      const res = recordGameResult(meta.id, run.score, run.scoreKey, { awardXp: !free });
      const pool = res.isNewBest ? (free ? GAME_QUIPS.freeBest : GAME_QUIPS.newBest) : GAME_QUIPS[meta.id].finish;
      const quip = formatQuip(pickOne(pool), { score: res.score, xp: res.xpAwarded, note: labels.note });
      results = {
        title: end.title || 'Game over', score: res.score, best: res.highScore, isNewBest: res.isNewBest, rows: end.rows || [], happy: res.isNewBest || Boolean(end.happy),
        reward: free ? 'PRACTICE, NO XP' : `+${res.xpAwarded} KIP XP`, quip, actor: kip(), age: 0,
      };
      run.wait = still() ? 1 : RESULTS_AFTER_MS;
      audio.music(null);
      onAwardXp(res.xpAwarded, res);
      if (!screen.canDraw) showResults();
    }

    function showResults() {
      panel = 'results';
      const k = kip();
      k.costume({});
      k.mood(results.isNewBest ? 'star' : results.happy ? 'happy' : 'smile');
      k.say(results.quip, 9000);
      if (results.happy) k.hop(120);
      const list = [
        { id: 'btn-arcade-replay', label: 'Play Again', onClick: buttonSound(() => launchPlay()) },
        { id: 'btn-arcade-game-menu-res', label: 'Title Screen', onClick: buttonSound(() => backToTitle(), 'back') },
        ...(mode === 'free' ? [{ id: 'btn-arcade-menu', label: 'All Games', onClick: buttonSound(() => openMenu(), 'back') }] : []),
        { id: 'btn-arcade-done', label: 'Back to PolyKit', onClick: buttonSound(leave, 'back') },
      ];
      list.forEach((it, i) => { it.at = menus.resultLine(i, list.length); it.onHot = hotSound; });
      setItems(list, 'btn-arcade-replay');
      screen.announce(`${results.title}. Score ${results.score}. ${results.isNewBest ? 'New best! ' : ''}${results.reward}. ${results.quip}`);
    }

    // ---------------------------------------------------------------- the break is over
    function notifyBreakOver() {
      if (!meta) return;
      call = { text: formatQuip(pickOne(BREAK_OVER_QUIPS[meta.id])), told: false };
      audio.coin();
      setCallButtons();
      screen.announce(`The break is over. ${call.text}`);
    }

    /** The Kip who is in the game says so himself, as soon as he can be seen: after the dive, a menu or a pause. */
    function tellBreak() {
      if (call.told || intro || run?.paused || panel === 'options') return;
      call.told = true;
      kip().feel('proud', 2600);
      kip().say(call.text, call.text.length * 55 + 4000, { hold: true });
    }

    function setCallButtons() {
      setItems(items, screen.hot);
      if (scene === 'play') screen.showGroup('kip-arcade-pause-overlay', panel === 'pause');
    }

    function keepPlaying() {
      call = null;
      if (actor?.line?.hold) actor.hush();
      setCallButtons();
    }

    const callSpot = () => (scene === 'title' ? 'title' : panel === 'results' ? 'results' : 'play');

    function callButtons() {
      if (!call) return [];
      call.items = [
        { id: 'btn-arcade-break-dismiss', label: 'Keep Playing', at: menus.callLine(0, callSpot), onClick: buttonSound(keepPlaying, 'back') },
        { id: 'btn-arcade-break-exit', label: 'Back to Study', at: menus.callLine(1, callSpot), onClick: buttonSound(leave) },
      ];
      return call.items;
    }

    // ---------------------------------------------------------------- every frame
    function frame(dt) {
      if (destroyed) return;
      clock += dt;
      since += dt;
      const g = screen.g;
      if (scene === 'play') stepPlay(dt);
      if (!g) return;
      audio.tick(game?.pace?.() || 1);
      if (scene === 'hall') { stepHall(dt); drawHall(g); }
      else if (scene === 'title') { stepTitle(dt); drawTitleScene(g); }
      else if (scene === 'play') drawPlay(g);
      if (call) {
        tellBreak();
        place(call.items);
        menus.drawCall(g, screen, { items: call.items, where: callSpot(), t: clock });
      }
      if (since < REVEAL_MS && !intro && !still()) shade(g, 0, 0, screen.W, screen.H, '#05040f', 16 * (1 - since / REVEAL_MS));
    }

    function stepHall(dt) {
      const w = hall.walker;
      const goal = hall.hot === 'sign' ? hall.sign.x + 58 : hall.games[hall.hot ?? 0].item.x + 40;
      const gap = goal - w.x;
      w.moving = Math.abs(gap) > 1.5;
      if (w.moving) { w.facing = Math.sign(gap); w.x += Math.sign(gap) * Math.min(Math.abs(gap), dt * (still() ? 10 : 0.22)); }
      fx.update(dt);
    }

    function drawHall(g) {
      place(hall.games.map((x) => x.item));
      place(hall.corner);
      if (hall.sign) place([hall.sign]);
      const [ox, oy] = fx.offset();
      g.x.save();
      g.x.translate(ox, oy);
      menus.drawHall(g, screen, { games: hall.games, corner: hall.corner, sign: hall.sign, walker: hall.walker, look: look(), t: clock, header: labels.header, note: hall.line });
      g.x.restore();
    }

    function stepTitle(dt) {
      if (intro) {
        intro.update(dt);
        if (intro.done) skipIntro();
        return;
      }
      title.update(dt, screen);
    }

    function skipIntro() {
      if (!intro) return;
      intro = null;
      title.logo('now');
      since = 1000;
    }

    function drawTitleScene(g) {
      if (intro) { intro.draw(g, screen, (under) => title.draw(under, screen)); return; }
      place(items);
      title.draw(g, screen);
      const stats = loadArcadeStatsNow();
      if (panel === 'options') {
        const hotRow = items.find((it) => it.id === screen.hot)?.row;
        menus.drawOptions(g, screen, { items, rows: items.filter((it) => it.row).map((it) => it.row), colors: title.colors, t: clock, about: hotRow?.about || items[0].row.about });
      } else menus.drawTitle(g, screen, { items, colors: title.colors, t: clock, best: stats.best, difficulty: stats.label, note: note() });
      actor.drawBubble(g, { x: actor.x, y: actor.y - 84 }, screen.W, 1);
    }

    let kept = null;
    function loadArcadeStatsNow() {
      const prefs = getGamePrefs(meta.id);
      const key = `${meta.id}|${JSON.stringify(prefs)}`;
      if (kept?.key !== key || since < 40) kept = { key, best: getHighScoreForDifficulty(meta.id, getScoreKeyForPrefs(meta.id, prefs)), label: scoreLabel(meta.id, prefs) };
      return kept;
    }

    function stepPlay(dt) {
      if (panel === 'results') { results.age += dt; actor.update(dt); fx.update(dt); tally(dt); return; }
      if (run.over) {
        run.wait -= dt;
        game.update(dt, true);
        fx.update(dt);
        actor.update(dt);
        if (run.wait <= 0) showResults();
        return;
      }
      if (run.countdown > 0) {
        const before = Math.ceil(run.countdown / 1000);
        run.countdown -= dt;
        const now = Math.ceil(run.countdown / 1000);
        if (run.countdown <= 0) { audio.coin(); resume(); } else if (now !== before) audio.click();
        return;
      }
      if (run.paused) return;
      game.update(dt, false);
      fx.update(dt);
      actor.update(dt);
    }

    function tally(dt) {
      const from = 260;
      if (results.age > from && results.age < from + menus.TALLY_MS && results.score > 0) {
        if (Math.floor((results.age - dt) / 60) !== Math.floor(results.age / 60)) audio.tally(Math.floor((results.age - from) / 60));
      } else if (results.age >= from + menus.TALLY_MS && !results.sung) {
        results.sung = true;
        if (results.isNewBest) { audio.win(); actor.hop(130); fx.burst(screen.W / 2 + 46, screen.H / 2 - 50, 46, { colors: ['#ffc45c', '#fff6e0', '#ff8470', '#a9e6e2'], speed: 150, life: 1100, gravity: 120 }); } else if (results.score > 0) audio.coin();
      }
    }

    const playColors = () => game.colors || parts.titles.titleColors(meta.id);
    function drawPlay(g) {
      const colors = playColors();
      const [ox, oy] = panel ? [0, 0] : fx.offset();
      g.rect(0, 0, screen.W, screen.H, colors.edge);
      g.x.save();
      g.x.translate(ox, oy);
      actor.away = panel === 'results';
      game.draw(g);
      actor.away = false;
      if (panel !== 'results') fx.draw(g, screen.W, screen.H);
      g.x.restore();
      place(items);
      const pause = items.find((it) => it.id === 'btn-arcade-pause');
      if (panel !== 'results') menus.drawHud(g, screen, { score: run.score, best: run.best, colors, pause: run.over ? null : pause, paused: run.paused, extra: game.hudNote?.() || null });
      if (panel === 'pause') menus.drawPause(g, screen, { items: items.filter((it) => it !== pause), colors, t: clock, hint: `${controlsFor(run.prefs)} Esc or P pauses, R restarts.` });
      else if (run.countdown > 0) menus.drawCountdown(g, screen, Math.ceil(run.countdown / 1000), 1000 - (run.countdown % 1000), colors);
      else if (panel === 'results') { menus.drawResults(g, screen, { items, r: results, colors, age: results.age, t: clock }); fx.draw(g, screen.W, screen.H); }
    }

    // ---------------------------------------------------------------- keys and the mouse
    const NAV = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
    const taken = (e) => { e.preventDefault?.(); e.stopPropagation?.(); };

    function onKey(type, e) {
      if (destroyed || e.ctrlKey || e.metaKey || e.altKey) return;
      const code = e.code || '';
      const key = String(e.key || '').toLowerCase();
      const playing = scene === 'play' && !run.over && !panel;
      if (type === 'up') {
        if (playing || run?.countdown) game.key?.('up', code, e);
        // a held Space would press the button it was let go on
        if (code === 'Space') e.preventDefault?.();
        return;
      }
      if (key === 'escape') { if (goBack()) taken(e); return; }
      if (intro) { if (!e.repeat) { skipIntro(); taken(e); } return; }
      if (scene === 'play') {
        // R restarts from the pause screen or the results, so a mistyped key mid-run costs nothing.
        if (key === 'r' && !e.repeat && (panel === 'pause' || panel === 'results')) { launchPlay(); taken(e); return; }
        if (key === 'p' && !run.over) { if (!e.repeat) setPausedState(Boolean(run.countdown) || !run.paused); taken(e); return; }
        if (playing) { if (game.key?.('down', code, e)) taken(e); return; }
        if (!panel) return;
      }
      const row = panel === 'options' ? items.find((it) => it.id === screen.hot)?.row : null;
      if (row && (code === 'ArrowLeft' || code === 'KeyA')) { change(row, -1); taken(e); return; }
      if (row && (code === 'ArrowRight' || code === 'KeyD')) { change(row, 1); taken(e); return; }
      if (NAV[code]) { screen.step(...NAV[code]); taken(e); return; }
      if ((code === 'Enter' || code === 'NumpadEnter' || code === 'Space') && !e.repeat) { if (screen.hot) screen.button(screen.hot)?.el.click(); else screen.step(0, 1); taken(e); }
    }

    /** One step back. False when there is nowhere left to go, and the arcade may close. */
    function goBack() {
      if (intro) { skipIntro(); return true; }
      if (panel === 'options') { audio.back(); closePanel(); return true; }
      if (scene === 'play' && !run.over) { setPausedState(Boolean(run.countdown) || !run.paused); return true; }
      if (scene === 'play') { if (panel === 'results') { audio.back(); backToTitle(); } return true; }
      if (scene === 'title' && mode === 'free') { audio.back(); openMenu(); return true; }
      return false;
    }

    function onPointer(type, x, y, e) {
      if (destroyed) return;
      if (intro) { if (type === 'down') skipIntro(); return; }
      if (scene === 'play' && !run.over && !panel && !run.paused) { game.pointer?.(type, x, y, e); return; }
      if (type === 'down' && scene === 'title' && !panel && title?.onKip(x, y, screen)) {
        actor.hop(110);
        actor.feel(pickOne(['happy', 'whee', 'star', 'cheeky', 'love']), 1500);
        actor.say(pickOne(TITLE_LINES[meta.id]), 2600);
        audio.jump();
      }
    }

    // Switching to another window must not cost the run.
    const onAway = () => { if (scene === 'play' && !run.over && (!run.paused || run.countdown)) setPausedState(true); };
    root.addEventListener?.('blur', onAway);

    // ---------------------------------------------------------------- from outside
    function launchGame(gameId, { mode: how = 'pomodoro', skipIntro: noDive = false, skipMenu = false } = {}) {
      mode = how === 'free' ? 'free' : 'pomodoro';
      const next = getGameMeta(gameId);
      if (!isGameUnlocked(next.id, kipLevel())) {
        if (mode === 'free') openMenu();
        else launchGame(pickRandomGameId(Math.random, kipLevel()), { mode, skipIntro: noDive, skipMenu });
        return;
      }
      if (skipMenu) { meta = next; launchPlay(); } else openTitle(next, { dive: !noDive });
    }

    function destroy() {
      if (destroyed) return;
      clearScene();
      destroyed = true;
      root.removeEventListener?.('blur', onAway);
      audio.close();
      screen.destroy();
    }

    return {
      openMenu,
      launchGame,
      destroy,
      setPaused: setPausedState,
      notifyBreakOver,
      syncFullscreen,
      getCurrentState: () => ({
        currentMode: mode,
        currentGameId: meta?.id || null,
        scene,
        panel,
        isPlaying: scene === 'play' && !run.over,
        isPaused: Boolean(run?.paused),
        isCountingDown: Boolean(run?.countdown > 0),
      }),
    };
  }

  const api = {
    getGameUnlockLevel,
    isGameUnlocked,
    pickRandomGameId,
    createArcadeController,
  };
  parts.core = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
