// The games' catalog, difficulty curves and scores (moved from PolyKit's own tests with the games).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const kipArcade = require('./load')();
const parts = globalThis.KipArcadeParts;
const ADDON_ROOT = path.resolve(__dirname, '..');

test('The arcade exposes 5 curated games, Coffee Drop tiers, and zero em/en dashes', () => {
  assert.equal(kipArcade.GAMES.length, 5);
  assert.deepEqual(
    kipArcade.GAMES.map((g) => g.id),
    ['coffee_drop', 'cup_shuffle', 'signal_untangle', 'late_lecture', 'lofi_tapper']
  );

  assert.equal(kipArcade.COFFEE_TIERS.length, 8);
  assert.equal(kipArcade.COFFEE_TIERS[0].name, 'Coffee Bean');
  assert.equal(kipArcade.COFFEE_TIERS[kipArcade.COFFEE_TIERS.length - 1].name, 'Golden Grad Cap');
  assert.equal(typeof kipArcade.drawCoffeeObject, 'function');
  assert.deepEqual(kipArcade.DIFFICULTIES, ['easy', 'normal', 'hard']);
  for (const g of kipArcade.GAMES) {
    assert.ok(kipArcade.COFFEE_TIERS.every((t) => typeof t.asset === 'string' && t.asset.endsWith('.png')));
    const cfg = kipArcade.GAME_CONFIGS[g.id];
    assert.ok(cfg, `Missing GAME_CONFIGS entry for ${g.id}`);
    assert.ok(cfg.difficulties.easy && cfg.difficulties.normal && cfg.difficulties.hard);
    assert.equal(cfg.options.length >= 2, true, `Expected at least 2 customization options for ${g.id}`);
    const breakQuips = kipArcade.BREAK_OVER_QUIPS[g.id];
    assert.ok(Array.isArray(breakQuips) && breakQuips.length >= 5, `Expected >= 5 break-over dialogues for ${g.id}`);
  }
  for (const t of kipArcade.COFFEE_TIERS) {
    const assetAbs = path.join(ADDON_ROOT, t.asset.replace('polykit-addon://kip-arcade/', ''));
    assert.equal(fs.existsSync(assetAbs), true, `Missing Coffee Drop PNG sprite: ${assetAbs}`);
    const hdr = fs.readFileSync(assetAbs).subarray(0, 4);
    assert.deepEqual([...hdr], [0x89, 0x50, 0x4e, 0x47], `Expected valid PNG header for ${assetAbs}`);
  }

  const audit = kipArcade.getArcadeTextAudit();
  assert.equal(audit.totalTexts >= 95, true);
  assert.equal(audit.emDashCount, 0, 'Arcade titles, menus, hints, and Kip dialogues must contain zero em/en dashes');

  const picked = new Set([0, 0.21, 0.45, 0.65, 0.95].map((r) => kipArcade.pickRandomGameId(() => r)));
  assert.equal(picked.size, 5);
});

test('The arcade progressive difficulty scaling across Cup Shuffle, Signal Puzzle, and Lo-Fi Tapper', () => {
  // 1. Espresso Cup Shuffle scales cup counts 3 -> 4 -> 5
  assert.equal(kipArcade.getCupCountForRound(1), 3);
  assert.equal(kipArcade.getCupCountForRound(2), 3);
  assert.equal(kipArcade.getCupCountForRound(3), 4);
  assert.equal(kipArcade.getCupCountForRound(5), 4);
  assert.equal(kipArcade.getCupCountForRound(6), 5);

  // 2. Untangle Kip's Signal scales 3x3 -> 4x4 -> 5x5 and every board is solvable
  assert.deepEqual(kipArcade.getCircuitGridSizeForBoard(0), { rows: 3, cols: 3 });
  assert.deepEqual(kipArcade.getCircuitGridSizeForBoard(1), { rows: 4, cols: 4 });
  assert.deepEqual(kipArcade.getCircuitGridSizeForBoard(2), { rows: 5, cols: 5 });

  for (const dim of [3, 4, 5]) {
    for (let i = 0; i < 5; i++) {
      const grid = kipArcade.generateCircuitPuzzle(dim, dim);
      assert.equal(grid.length, dim);
      assert.equal(grid[0].length, dim);
      assert.equal(kipArcade.evaluateCircuitPower(grid).solved, false);
      for (let r = 0; r < dim; r++) {
        for (let c = 0; c < dim; c++) {
          if (grid[r][c].onPath) grid[r][c].rot = grid[r][c].solvedRot;
        }
      }
      const solvedEval = kipArcade.evaluateCircuitPower(grid);
      assert.equal(solvedEval.solved, true, `Failed solvability for ${dim}x${dim}`);
      const midR = Math.floor(dim / 2);
      assert.equal(solvedEval.poweredCells.has(`${midR},0`), true);
      assert.equal(solvedEval.poweredCells.has(`${midR},${dim - 1}`), true);
    }
  }

  // 3. Lo-Fi Beat Tapper fixes single-lane bug (uses all 3 lanes), graceful timing, plus 3-Strike & Hardcore 4-lane 1-life
  const chart = kipArcade.generateLofiChart();
  assert.equal(chart.lanes, 3);
  assert.ok(chart.durationMs >= 40000);
  assert.ok(chart.approachMs >= 1300);
  assert.ok(chart.goodMs >= 135 && chart.goodMs <= 180, 'Lo-Fi windows sit in the usual rhythm-game range');
  assert.equal(new Set(chart.notes.map((n) => n.lane)).size, 3, '3-lane Lo-Fi chart must spread notes across all 3 lanes');
  const earlyNotes = chart.notes.filter((n) => n.hitMs < 13000);
  const holdNotes = chart.notes.filter((n) => n.holdMs > 0);
  assert.ok(earlyNotes.length >= 10);
  assert.equal(earlyNotes.every((n) => n.holdMs === 0), true, 'Early warm-up should contain only gentle single taps');
  assert.ok(holdNotes.length >= 8, 'Lo-Fi chart must include Hold Notes');

  const strikeChart = kipArcade.generateLofiChart('normal', { playMode: 'strikes' });
  assert.equal(strikeChart.endless, true);
  assert.equal(strikeChart.maxLives, 3);
  assert.equal(strikeChart.lanes, 3);

  const hardcoreChart = kipArcade.generateLofiChart('normal', { playMode: 'hardcore' });
  assert.equal(hardcoreChart.endless, true);
  assert.equal(hardcoreChart.maxLives, 1);
  assert.equal(hardcoreChart.lanes, 4);
  assert.equal(new Set(hardcoreChart.notes.map((n) => n.lane)).size, 4, 'Hardcore Lo-Fi chart must spread notes across all 4 lanes');

  const hardChart = kipArcade.generateLofiChart('hard', { noteSpeed: 'brisk' });
  assert.equal(hardChart.lanes, 4);
  assert.equal(hardChart.notes.some((n) => n.lane === 3), true, 'Hard Lo-Fi chart must utilize 4th lane');
  assert.ok(hardChart.perfectMs < chart.perfectMs, 'Hard difficulty should have tighter hit timing');
  assert.equal(kipArcade.getCupCountForRound(1, 'easy'), 3);
  assert.equal(kipArcade.getCupCountForRound(1, 'hard'), 4);
  assert.deepEqual(kipArcade.getCircuitGridSizeForBoard(0, 'hard'), { rows: 4, cols: 4 });
});

test('scores and game choices are kept per difficulty in the addon store; break games earn XP, free play none', () => {
  const store = new Map();
  parts.store = { get: (k) => (store.has(k) ? store.get(k) : null), set: (k, v) => store.set(k, v) };
  try {
    const first = kipArcade.recordGameResult('cup_shuffle', 120, 'normal', { awardXp: false });
    assert.equal(first.highScore, 120);
    assert.equal(first.isNewBest, true);
    assert.equal(first.xpAwarded, 0);
    const lower = kipArcade.recordGameResult('cup_shuffle', 60, 'normal', { awardXp: false });
    assert.equal(lower.highScore, 120);
    assert.equal(lower.isNewBest, false);
    kipArcade.recordGameResult('cup_shuffle', 240, 'normal', { awardXp: false });
    kipArcade.recordGameResult('cup_shuffle', 95, 'hard', { awardXp: false });
    assert.equal(kipArcade.getHighScoreForDifficulty('cup_shuffle', 'normal'), 240);
    assert.equal(kipArcade.getHighScoreForDifficulty('cup_shuffle', 'hard'), 95);
    kipArcade.saveGamePrefs('lofi_tapper', { difficulty: 'hard', noteSpeed: 'brisk' });
    assert.equal(kipArcade.getGamePrefs('lofi_tapper').difficulty, 'hard');
    assert.equal(kipArcade.getGamePrefs('lofi_tapper').noteSpeed, 'brisk');
    const loaded = kipArcade.loadArcadeStats();
    assert.equal(loaded.highScores.cup_shuffle, 240);
    assert.equal(loaded.plays.cup_shuffle, 4);
    assert.ok(store.has('arcadeStats'), 'scores live in the addon store');
    const earned = kipArcade.recordGameResult('coffee_drop', 400, 'normal');
    assert.equal(earned.xpAwarded, kipArcade.computeGameXpBonus('coffee_drop', 400, true));
    assert.ok(earned.xpAwarded > 0 && earned.xpAwarded <= 50);
    assert.equal(kipArcade.loadArcadeStats().totalXpEarned, earned.xpAwarded);
  } finally {
    delete parts.store;
  }
});

test('Lo-Fi Beat Tapper opens at Kip Lv 4 and the Signal puzzle at Lv 7; break games come only from unlocked ones, and the games never reach into PolyKit', () => {
  assert.deepEqual({ ...kipArcade.GAME_UNLOCK_LEVELS }, { lofi_tapper: 4, signal_untangle: 7 });
  assert.equal(kipArcade.isGameUnlocked('coffee_drop', 1), true);
  assert.equal(kipArcade.isGameUnlocked('lofi_tapper', 3), false);
  assert.equal(kipArcade.isGameUnlocked('lofi_tapper', 4), true);
  assert.equal(kipArcade.isGameUnlocked('signal_untangle', 6), false);
  for (let i = 0; i < 40; i += 1) {
    assert.ok(['coffee_drop', 'cup_shuffle', 'late_lecture'].includes(kipArcade.pickRandomGameId(() => i / 40, 3)));
  }
  const dir = path.join(ADDON_ROOT, 'arcade');
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => path.join(dir, f))
    .concat(fs.readdirSync(path.join(dir, 'games')).map((f) => path.join(dir, 'games', f)));
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(src, /PolyKitCompanion|PolyKitArcade\b|window\.polykit\b/, `${path.basename(f)} reaches into PolyKit's internals`);
  }
});
