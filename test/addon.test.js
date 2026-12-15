// The addon in a PolyKit-like window: the arcade on a stage, the Pomodoro break game, Kip XP, rewards and cabinet
// frame, carrying over the arcade that shipped inside PolyKit, Spotlight free play and Help.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadAddon } = require(process.env.PKADDON_HARNESS);

const DIR = path.join(__dirname, '..');
const errors = (h) => h.problems.filter((p) => p.level === 'error');
const ask = (h, q) => h.app.spotlight.flatMap((fn) => fn(q, {}) || []);
const picks = (stage) => [...stage.element.querySelectorAll('[data-arcade-pick]')].map((b) => b.dataset.arcadePick).sort();

test('there is no sidebar page: the arcade opens on a full-screen stage', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    assert.equal(h.app.views.size, 0, 'no page of its own');
    assert.equal(h.app.api.stage.isOpen(), false);
    ask(h, 'arcade')[0].action();
    await h.settle();
    const stage = h.app.stage;
    assert.ok(stage && !stage.closed);
    assert.equal(stage.full, true, 'full screen by default, as before');
    assert.ok(stage.element.querySelector('.kip-arcade-modal #kip-arcade-cabinet-host'));
    assert.deepEqual(errors(h), []);
  } finally {
    await h.close();
  }
});

test('a finished focus session offers Play Break Game, in Pomodoro mode, and the game gives Kip XP', async () => {
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 2 });
  try {
    const action = h.app.breakActions[0];
    assert.equal(action.key, 'kip-arcade:play');
    assert.equal(action.label, 'Play Break Game');
    assert.equal(action.shortLabel, 'Game');
    await h.finishFocus();
    const drawn = h.app.api.storage.get('breakGame');
    assert.ok(['coffee_drop', 'cup_shuffle', 'late_lecture'].includes(drawn), `only unlocked games are drawn (${drawn})`);
    await h.runBreakAction('play');
    assert.ok(h.app.stage && !h.app.stage.closed);
    assert.match(h.app.stage.element.textContent, /POMODORO BREAK REWARD/);
    assert.equal(h.app.api.storage.get('breakGame'), drawn, 'no re-roll in the same break');
    await h.endBreak();
    assert.equal(h.app.api.storage.get('breakGame'), null);
  } finally {
    await h.close();
  }
});

test('Escape closes the arcade from its menu; free play gives no XP', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    ask(h, 'arcade')[0].action();
    await h.settle();
    assert.match(h.app.stage.element.textContent, /FREE PLAY/);
    assert.equal(h.app.stage.dismiss('escape'), true);
    assert.equal(h.app.api.stage.isOpen(), false);
    assert.equal(h.app.kipXp, 0);
  } finally {
    await h.close();
  }
});

test('games wait for Kip levels 4 and 7, which are on his roadmap', async () => {
  const low = await loadAddon(DIR, { quiet: true, kipLevel: 3 });
  try {
    ask(low, 'arcade')[0].action();
    await low.settle();
    assert.deepEqual(picks(low.app.stage), ['coffee_drop', 'cup_shuffle', 'late_lecture']);
    assert.match(low.app.stage.element.textContent, /Unlocks at Kip Lv 4/);
    assert.equal(ask(low, 'signal').some((r) => /^Play /.test(r.label)), false, 'a locked game is not offered in Spotlight');
    assert.deepEqual(Array.from(low.app.kipUnlocks, (u) => [u.id, u.level]), [['lofi-tapper', 4], ['signal-untangle', 7], ['phosphor-mint', 10], ['sunset-gold', 15], ['starlight', 18]]);
  } finally {
    await low.close();
  }
  const high = await loadAddon(DIR, { quiet: true, kipLevel: 7 });
  try {
    ask(high, 'arcade')[0].action();
    await high.settle();
    assert.deepEqual(picks(high.app.stage), ['coffee_drop', 'cup_shuffle', 'late_lecture', 'lofi_tapper', 'signal_untangle']);
  } finally {
    await high.close();
  }
});

test("the cabinet frame is a choice in Kip's Customize, locked by level", async () => {
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 15 });
  try {
    const choice = h.app.kipChoices[0];
    assert.equal(choice.tab, 'studio');
    assert.deepEqual(Array.from(choice.options, (o) => [o.id, o.level]), [['classic', 1], ['phosphor-mint', 10], ['sunset-gold', 15], ['starlight', 18]]);
    choice.choose('starlight');
    assert.equal(choice.value(), 'classic', 'a frame above Kip\'s level is not taken');
    choice.choose('sunset-gold');
    assert.equal(choice.value(), 'sunset-gold');
    ask(h, 'arcade')[0].action();
    await h.settle();
    assert.ok(h.app.stage.element.querySelector('.kip-arcade-crt-shell.is-flair-sunset_gold'));
  } finally {
    await h.close();
  }
});

test('scores, frame and full-screen choice from the arcade that shipped inside PolyKit are carried over once', async () => {
  const retiredData = {
    arcadeStats: { highScores: { coffee_drop: 1234 }, plays: { coffee_drop: 9 }, totalXpEarned: 480 },
    'custom.arcadeFlair': 'phosphor_mint',
  };
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 12, retiredData, legacyConfig: { arcade_fullscreen: false } });
  try {
    assert.equal(h.app.api.storage.get('arcadeStats').highScores.coffee_drop, 1234);
    assert.equal(h.app.kipChoices[0].value(), 'phosphor-mint');
    assert.equal(h.app.api.storage.get('fullScreen'), false);
    assert.equal(await h.invoke('legacy:fullScreen'), null, 'the old setting is removed once read');
    assert.equal(h.app.kipXp, 0, 'banked XP stays in PolyKit and is not given again');
    ask(h, 'arcade')[0].action();
    await h.settle();
    assert.equal(h.app.stage.full, false);
    assert.match(h.app.stage.element.textContent, /480 Arcade XP/);
    assert.match(h.app.stage.element.textContent, /Best: 1234/);
  } finally {
    await h.close();
  }
});

test('Spotlight offers free play and each unlocked game; nothing for short or partial words', async () => {
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 7 });
  try {
    const free = ask(h, 'arcade');
    assert.equal(free[0].label, "Kip's Break Arcade (Free Play)");
    const coffee = ask(h, 'coffee drop');
    assert.equal(coffee.length, 2);
    assert.equal(coffee[1].label, 'Play Coffee Drop');
    assert.deepEqual(ask(h, 'xy'), []);
    assert.deepEqual(ask(h, 'zzzzz'), []);
  } finally {
    await h.close();
  }
});

test('Help gets the arcade page, its demo and a section on the Pomodoro page, and the smoke test passes', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    const ids = h.app.helpPages.map((p) => p.id);
    assert.ok(ids.includes('kip-arcade'));
    const res = await h.smoke();
    assert.ok(res.ok, JSON.stringify(res.steps.filter((s) => !s.ok)));
    assert.deepEqual(errors(h), []);
  } finally {
    await h.close();
  }
});
