// The games' catalog, unlocks and scores.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const parts = require('./load')();
const { catalog, core, stats, registry } = parts;
const ADDON_ROOT = path.resolve(__dirname, '..');
const FREE = ['planet_jam', 'overdue', 'late_lecture'];

test('five games, each with its difficulties, options, lines for Kip and a title screen', () => {
  assert.deepEqual(catalog.GAMES.map((g) => g.id), ['planet_jam', 'overdue', 'signal_untangle', 'late_lecture', 'lofi_tapper']);
  assert.deepEqual(catalog.DIFFICULTIES, ['easy', 'normal', 'hard']);
  for (const { id } of catalog.GAMES) {
    const cfg = catalog.GAME_CONFIGS[id];
    assert.ok(cfg.difficulties.easy && cfg.difficulties.normal && cfg.difficulties.hard, id);
    assert.ok(cfg.options.length >= 1, `${id} has an option of its own`);
    for (const opt of cfg.options) assert.ok(opt.choices.some((c) => c.value === opt.default), `${id}.${opt.key} starts on one of its choices`);
    assert.ok(catalog.BREAK_OVER_QUIPS[id].length >= 5, `${id} has lines for the end of a break`);
    const game = registry.getGameModule(id);
    assert.equal(typeof game.create, 'function', id);
    for (const name of [...game.pictures, ...parts.titles.titlePictures(id)]) assert.ok(fs.existsSync(path.join(ADDON_ROOT, 'assets', `${name}.png`)), `${id} wants ${name}.png`);
  }
  assert.equal(new Set([0, 0.21, 0.45, 0.65, 0.95].map((r) => core.pickRandomGameId(() => r))).size, 5);
});

test('two study games, which are not among the break games: no break draws them and they give no Kip XP', () => {
  assert.deepEqual(catalog.STUDY_GAMES.map((g) => g.id), ['kiplings', 'bounce_back']);
  for (const { id, title, tagline, controls } of catalog.STUDY_GAMES) {
    assert.ok(title && tagline && controls, id);
    assert.equal(catalog.GAMES.some((g) => g.id === id), false);
    assert.equal(core.isGameUnlocked(id, 99), false, 'nothing a break could open');
    for (let i = 0; i < 200; i += 1) assert.notEqual(core.pickRandomGameId(() => i / 200, 99), id);
    const game = registry.getGameModule(id);
    assert.equal(typeof game.create, 'function', id);
    for (const name of [...game.pictures, ...parts.titles.titlePictures(id)]) assert.ok(fs.existsSync(path.join(ADDON_ROOT, 'assets', `${name}.png`)), `${id} wants ${name}.png`);
  }
  const [{ id }] = catalog.STUDY_GAMES;
  for (const name of ['title/study', 'title/forfun', 'title/decks', 'title/beacon', 'cabinet/bounce']) assert.ok(fs.existsSync(path.join(ADDON_ROOT, 'assets', `${name}.png`)), `${id} wants ${name}.png`);
  const store = new Map();
  parts.store = { get: (k) => (store.has(k) ? store.get(k) : null), set: (k, v) => store.set(k, v) };
  try {
    assert.equal(stats.recordGameResult(id, 900, 'stormy_full', { awardXp: false }).xpAwarded, 0);
    stats.recordGameResult(id, 500, 'calm_short', { awardXp: false });
    assert.deepEqual([stats.getHighScoreForDifficulty(id, 'stormy_full'), stats.getHighScoreForDifficulty(id, 'calm_short'), stats.getHighScoreForDifficulty(id, 'wild_full')], [900, 500, 0], 'a best score for every kind of night');
    assert.equal(stats.loadArcadeStats().totalXpEarned, 0);
  } finally {
    delete parts.store;
  }
});

test('scores and choices are kept per difficulty in the addon store; break games earn XP, free play none', () => {
  const store = new Map();
  parts.store = { get: (k) => (store.has(k) ? store.get(k) : null), set: (k, v) => store.set(k, v) };
  try {
    const first = stats.recordGameResult('overdue', 120, 'normal', { awardXp: false });
    assert.deepEqual([first.highScore, first.isNewBest, first.xpAwarded], [120, true, 0]);
    const lower = stats.recordGameResult('overdue', 60, 'normal', { awardXp: false });
    assert.deepEqual([lower.highScore, lower.isNewBest], [120, false]);
    stats.recordGameResult('overdue', 240, 'normal', { awardXp: false });
    stats.recordGameResult('overdue', 95, 'hard', { awardXp: false });
    assert.equal(stats.getHighScoreForDifficulty('overdue', 'normal'), 240);
    assert.equal(stats.getHighScoreForDifficulty('overdue', 'hard'), 95);
    stats.saveGamePrefs('lofi_tapper', { difficulty: 'hard', noteSpeed: 'brisk', song: 'bus' });
    const prefs = stats.getGamePrefs('lofi_tapper');
    assert.deepEqual([prefs.difficulty, prefs.noteSpeed, prefs.song], ['hard', 'brisk', 'bus']);
    const loaded = stats.loadArcadeStats();
    assert.equal(loaded.highScores.overdue, 240);
    assert.equal(loaded.plays.overdue, 4);
    assert.ok(store.has('arcadeStats'), 'scores live in the addon store');
    const earned = stats.recordGameResult('planet_jam', 400, 'normal');
    assert.equal(earned.xpAwarded, stats.computeGameXpBonus('planet_jam', 400, true));
    assert.ok(earned.xpAwarded > 0 && earned.xpAwarded <= 50);
    assert.equal(stats.loadArcadeStats().totalXpEarned, earned.xpAwarded);
  } finally {
    delete parts.store;
  }
});

test('scores from before 2.0 still load, and the two games that left do no harm', () => {
  const old = { highScores: { coffee_drop: 900, late_lecture: 410 }, highScoresByDiff: { coffee_drop: { normal: 900 }, late_lecture: { normal: 410 } }, plays: { coffee_drop: 7, late_lecture: 3 }, totalXpEarned: 55 };
  parts.store = { get: (k) => (k === 'arcadeStats' ? old : null), set() {} };
  try {
    assert.equal(stats.getHighScoreForDifficulty('late_lecture', 'normal'), 410);
    assert.equal(stats.loadArcadeStats().totalXpEarned, 55);
    assert.equal(stats.getHighScoreForDifficulty('planet_jam', 'normal'), 0);
  } finally {
    delete parts.store;
  }
});

test('Lo-Fi opens at Kip level 4 and Signal at 7, and break games come only from unlocked ones', () => {
  assert.deepEqual({ ...catalog.GAME_UNLOCK_LEVELS }, { lofi_tapper: 4, signal_untangle: 7 });
  assert.equal(core.isGameUnlocked('planet_jam', 1), true);
  assert.equal(core.isGameUnlocked('lofi_tapper', 3), false);
  assert.equal(core.isGameUnlocked('lofi_tapper', 4), true);
  assert.equal(core.isGameUnlocked('signal_untangle', 6), false);
  assert.equal(core.isGameUnlocked('coffee_drop', 30), false, 'a break that drew it before the update draws again');
  for (let i = 0; i < 40; i += 1) assert.ok(FREE.includes(core.pickRandomGameId(() => i / 40, 3)));
});

test("the games never reach into PolyKit's internals", () => {
  const under = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? under(path.join(dir, f.name)) : [path.join(dir, f.name)]));
  const files = under(path.join(ADDON_ROOT, 'arcade'));
  assert.ok(files.length > 20);
  for (const f of files) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /PolyKitCompanion|PolyKitArcade\b|window\.polykit\b/, path.basename(f));
});
