// The addon in a PolyKit-like window: the arcade on a stage, the Pomodoro break game, Kip XP, rewards and cabinet
// frame, carrying over the arcade that shipped inside PolyKit, the cheat-code free-play menu and Help.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadAddon } = require(process.env.PKADDON_HARNESS);

const DIR = path.join(__dirname, '..');
const errors = (h) => h.problems.filter((p) => p.level === 'error');
const ask = (h, q) => h.app.spotlight.flatMap((fn) => fn(q, {}) || []);
// The games open only on an earned break or from the cheat code typed in full in Spotlight.
const SECRET = String.fromCharCode(105, 100, 100, 113, 100);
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
    const action = h.app.pomodoroActions[0];
    assert.equal(action.key, 'kip-arcade:play');
    assert.equal(action.label, 'Play Break Game');
    const game = () => h.topbarButtons().find((b) => b.id === 'play');
    assert.deepEqual({ ...game(), hidden: undefined }, { id: 'play', label: 'Play Break Game', text: 'Game', tone: 'green', after: 'pomodoro', hidden: undefined });
    assert.equal(game().hidden, true, 'the Game button waits for an earned break');
    await h.finishFocus();
    assert.equal(game().hidden, false, 'Game shows next to the Pomodoro button in the break');
    const drawn = h.app.api.storage.get('breakGame');
    assert.ok(['late_lecture', 'overdue', 'planet_jam'].includes(drawn), `only unlocked games are drawn (${drawn})`);
    await h.runPomodoroAction('play');
    assert.ok(h.app.stage && !h.app.stage.closed);
    assert.match(h.app.stage.element.textContent, /POMODORO BREAK REWARD/);
    assert.equal(h.app.api.storage.get('breakGame'), drawn, 'no re-roll in the same break');
    await h.endBreak();
    const said = h.app.stage.element.textContent;
    assert.ok(require('./load.js')().catalog.BREAK_OVER_QUIPS[drawn].some((line) => said.includes(line)), 'Kip says the break is over, in the words of that game');
    assert.match(said, /Keep Playing[\s\S]*Back to Study/);
    assert.equal(h.app.api.storage.get('breakGame'), null);
    assert.equal(game().hidden, true, 'Game leaves the top bar when the break ends');
  } finally {
    await h.close();
  }
});

test('Escape closes the cheat-code free-play menu; free play gives no XP', async () => {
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
    assert.deepEqual(picks(low.app.stage), ['late_lecture', 'overdue', 'planet_jam']);
    assert.match(low.app.stage.element.textContent, /Unlocks at Kip Lv 4/);
    assert.deepEqual(Array.from(low.app.kipUnlocks, (u) => [u.id, u.level]), [['lofi-tapper', 4], ['signal-untangle', 7], ['phosphor-mint', 10], ['sunset-gold', 15], ['starlight', 18]]);
  } finally {
    await low.close();
  }
  const high = await loadAddon(DIR, { quiet: true, kipLevel: 7 });
  try {
    cheat(high).action();
    await high.settle();
    assert.deepEqual(picks(high.app.stage), ['late_lecture', 'lofi_tapper', 'overdue', 'planet_jam', 'signal_untangle']);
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

test('full-screen choice from an older PolyKit is carried over once', async () => {
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 12, legacyConfig: { arcade_fullscreen: false } });
  try {
    assert.equal(h.app.api.storage.get('fullScreen'), false);
    assert.equal(await h.invoke('legacy:fullScreen'), null, 'the old setting is removed once read');
    cheat(h).action();
    await h.settle();
    assert.equal(h.app.stage.full, false);
  } finally {
    await h.close();
  }
});

test('Spotlight offers the games only for the cheat code typed in full', async () => {
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 20 });
  try {
    for (const q of ['arcade', "kip's break arcade", 'free play', 'game', 'games', 'play', 'planet jam', 'overdue', 'late to lecture', 'lofi', 'signal', 'break', 'practice', 'cheat', 'secret']) {
      assert.deepEqual(ask(h, q), [], `nothing for "${q}"`);
    }
    for (let n = 1; n < SECRET.length; n += 1) assert.deepEqual(ask(h, SECRET.slice(0, n)), [], 'never for part of the cheat code');
    assert.deepEqual(ask(h, `${SECRET}s`), [], 'never for a longer word');
    assert.deepEqual(ask(h, `${SECRET} arcade`), [], 'never inside a longer search');
    const found = ask(h, `  ${SECRET.toUpperCase()} `);
    assert.equal(found.length, 1, 'the whole word, in any case and with spaces around it');
    assert.equal(found[0].label, `Secret Cheat Unlocked (${SECRET.toUpperCase()})`);
    found[0].action();
    await h.settle();
    assert.match(h.app.stage.element.textContent, new RegExp(`SECRET CHEAT UNLOCKED: ${SECRET.toUpperCase()}`));
    assert.equal(JSON.parse(fs.readFileSync(path.join(DIR, 'addon.json'), 'utf8')).shortcuts, undefined, 'no keyboard shortcut opens the arcade');
  } finally {
    await h.close();
  }
});

test('Help gets the arcade page, its demo and a section on the Pomodoro page, and the smoke test passes', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    const ids = h.app.helpPages.map((p) => p.id);
    assert.ok(ids.includes('kip-arcade') && ids.includes('kip-arcade-kiplings'));
    assert.ok(h.app.helpPages.every((p) => p.group === 'addons' && (!p.after || ids.includes(p.after))), 'apart from the pages of PolyKit');
    const res = await h.smoke();
    assert.ok(res.ok, JSON.stringify(res.steps.filter((s) => !s.ok)));
    assert.deepEqual(errors(h), []);
  } finally {
    await h.close();
  }
});

test('switching to another window pauses the game', async () => {
  const h = await loadAddon(DIR, { quiet: true, kipLevel: 7 });
  try {
    cheat(h).action();
    await h.settle();
    const stage = h.app.stage.element;
    stage.querySelector('[data-arcade-pick="signal_untangle"]').click();
    stage.querySelector('#btn-arcade-start-game').click();
    const overlay = stage.querySelector('#kip-arcade-pause-overlay');
    assert.equal(overlay.classList.contains('hidden'), true);
    h.app.fire(h.app.document, 'blur');
    assert.equal(overlay.classList.contains('hidden'), false, 'paused');
    assert.equal(stage.querySelector('#btn-arcade-pause').textContent, 'Resume');
    assert.deepEqual(errors(h), []);
  } finally {
    await h.close();
  }
});
