// Moved from PolyKit's own tests when the arcade became this addon: text, on-screen Kip,
// Late to Lecture fairness, free play without XP and Cup Shuffle scaling.
const test = require('node:test');
const assert = require('node:assert/strict');
const loadArcade = require('./load.js');

const arcade = loadArcade();

test('arcade text has no em or en dashes; countdown and on-screen Kip games', () => {
  assert.equal(arcade.getArcadeTextAudit().emDashCount, 0);
  assert.deepEqual(arcade.COUNTDOWN_GAMES, ['late_lecture', 'lofi_tapper', 'cup_shuffle']);
  assert.equal(arcade.GAMES_WITH_ONSCREEN_KIP.includes('coffee_drop'), false);
  for (const id of ['late_lecture', 'lofi_tapper', 'cup_shuffle', 'signal_untangle']) {
    assert.equal(arcade.GAMES_WITH_ONSCREEN_KIP.includes(id), true, id);
  }
});

test('mini Kip SVG takes the screen colour, shell colour and an id prefix', () => {
  const svg = arcade.buildMiniKipSvg({ face: '^_^', phosphorTheme: 'mint', accessories: { glasses: true }, idPrefix: 'testmk_', solved: true });
  assert.equal(svg.includes('testmk_chassis'), true);
  assert.equal(svg.includes('#7CF2B8'), true);
  const styled = arcade.buildMiniKipSvg({ face: '>_', phosphorTheme: 'grape', shell: 'seafoam', idPrefix: 'v43_' });
  assert.equal(styled.includes('#D3A4FF'), true);
  assert.equal(styled.includes('#58B29F'), true);
});

test('Late to Lecture: wide field, varied obstacle rhythm, never below the fair gap', () => {
  assert.ok(arcade.LATE_LECTURE_BOUNDS.W >= 800);
  assert.ok(arcade.LATE_LECTURE_BOUNDS.H >= 320);
  const gaps = new Set();
  const patterns = new Set();
  for (let i = 0; i < 60; i++) {
    const r = (i * 0.137) % 1;
    let calls = 0;
    const pat = arcade.generateLateLecturePattern({ speed: 7.5, score: 140, diff: 'normal', rng: () => { calls += 1; return (r + calls * 0.193) % 1; } });
    patterns.add(pat.patternType);
    assert.ok(pat.items.length >= 1);
    for (const item of pat.items) {
      const min = arcade.computeLateLectureMinFairGap(7.5, item.kind);
      assert.ok(item.gapAfter >= min, `gap ${item.gapAfter} below ${min} for ${item.kind}`);
      gaps.add(item.gapAfter);
    }
  }
  assert.ok(patterns.size >= 4);
  assert.ok(gaps.size >= 10);
});

test('Cup Shuffle grows to six cups in late rounds', () => {
  assert.equal(arcade.getCupCountForRound(1, 'normal'), 3);
  assert.equal(arcade.getCupCountForRound(10, 'normal'), 6);
  assert.equal(arcade.getCupCountForRound(7, 'hard'), 6);
});
