// The addon in a PolyKit-like window: the arcade on a stage, the Pomodoro break game, Kip XP, rewards and cabinet
// frame, carrying over the arcade that shipped inside PolyKit, the hidden free-play menu and Help.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadAddon } = require(process.env.PKADDON_HARNESS);

const DIR = path.join(__dirname, '..');
const errors = (h) => h.problems.filter((p) => p.level === 'error');
const ask = (h, q) => h.app.spotlight.flatMap((fn) => fn(q, {}) || []);
// The games open only on an earned break or from one hidden word typed in full in Spotlight. The repo keeps only the
// word's FNV-1a hash, so the tests find the word from that hash (prefix hashes are reused, so this takes milliseconds).
const SECRET = (() => {
  const src = fs.readFileSync(path.join(DIR, 'app', 'app.js'), 'utf8');
  const target = parseInt(/const HIDDEN = new Set\(\['([0-9a-f]+)'\]\)/.exec(src)[1], 16);
  const step = (h, c) => Math.imul(h ^ c, 0x01000193) >>> 0;
  const codes = [];
  const walk = (h, depth) => {
    if (depth === 5) return h === target;
    for (let c = 97; c <= 122; c += 1) {
      codes[depth] = c;
      if (walk(step(h, c), depth + 1)) return true;
    }
    return false;
  };
  assert.ok(walk(0x811c9dc5, 0), 'the hidden word is five letters');
  return String.fromCharCode(...codes);
})();
const cheat = (h) => ask(h, SECRET)[0];
const picks = (stage) => [...stage.element.querySelectorAll('[data-arcade-pick]')].map((b) => b.dataset.arcadePick).sort();

test('there is no sidebar page: the arcade opens on a full-screen stage', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    assert.equal(h.app.views.size, 0, 'no page of its own');
    assert.equal(h.app.api.stage.isOpen(), false);
    cheat(h).action();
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

test('Escape closes the hidden free-play menu; free play gives no XP', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    cheat(h).action();
    await h.settle();
    assert.match(h.app.stage.element.textContent, /SECRET CHEAT UNLOCKED/);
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
    cheat(low).action();
    await low.settle();
    assert.deepEqual(picks(low.app.stage), ['coffee_drop', 'cup_shuffle', 'late_lecture']);
    assert.match(low.app.stage.element.textContent, /Unlocks at Kip Lv 4/);
    assert.deepEqual(Array.from(low.app.kipUnlocks, (u) => [u.id, u.level]), [['lofi-tapper', 4], ['signal-untangle', 7], ['phosphor-mint', 10], ['sunset-gold', 15], ['starlight', 18]]);
  } finally {
    await low.close();
  }
  const high = await loadAddon(DIR, { quiet: true, kipLevel: 7 });
  try {
    cheat(high).action();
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
    cheat(h).action();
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
    cheat(h).action();
    await h.settle();
    assert.equal(h.app.stage.full, false);
    assert.match(h.app.stage.element.textContent, /480 Arcade XP/);
    assert.match(h.app.stage.element.textContent, /Best: 1234/);
  } finally {
    await h.close();
  }
});

test('Spotlight offers the games only for the hidden word typed in full', async () => {
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 20 });
  try {
    for (const q of ['arcade', "kip's break arcade", 'free play', 'game', 'games', 'play', 'coffee drop', 'cup shuffle', 'late to lecture', 'lofi', 'signal', 'break', 'practice', 'cheat', 'secret']) {
      assert.deepEqual(ask(h, q), [], `nothing for "${q}"`);
    }
    for (let n = 1; n < SECRET.length; n += 1) assert.deepEqual(ask(h, SECRET.slice(0, n)), [], 'never for part of the word');
    assert.deepEqual(ask(h, `${SECRET}s`), [], 'never for a longer word');
    assert.deepEqual(ask(h, `${SECRET} arcade`), [], 'never inside a longer search');
    const found = ask(h, `  ${SECRET.toUpperCase()} `);
    assert.equal(found.length, 1, 'the whole word, in any case and with spaces around it');
    assert.equal(found[0].label, `Secret Cheat Unlocked (${SECRET.toUpperCase()})`);
    found[0].action();
    await h.settle();
    assert.match(h.app.stage.element.textContent, new RegExp(`SECRET CHEAT UNLOCKED \\(${SECRET.toUpperCase()}\\)`));
    assert.equal(JSON.parse(fs.readFileSync(path.join(DIR, 'addon.json'), 'utf8')).shortcuts, undefined, 'no keyboard shortcut opens the arcade');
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
