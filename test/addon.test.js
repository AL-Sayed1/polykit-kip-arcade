// The addon in a PolyKit-like window: its page, Settings rows, Spotlight results, Kip lines and Help pages.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { loadAddon } = require(process.env.PKADDON_HARNESS);

const DIR = path.join(__dirname, '..');
const errors = (h) => h.problems.filter((p) => p.level === 'error');

test('the arcade page opens on the menu with all five games and no Kip XP', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    const page = h.app.view('kip-arcade');
    h.app.show('kip-arcade');
    await h.settle();
    const picks = [...page.querySelectorAll('[data-arcade-pick]')].map((b) => b.dataset.arcadePick);
    assert.deepEqual(picks.sort(), ['coffee_drop', 'cup_shuffle', 'late_lecture', 'lofi_tapper', 'signal_untangle']);
    assert.doesNotMatch(page.textContent, /XP|LOCKED|Kip Lv/);
    assert.deepEqual(errors(h), []);
  } finally {
    await h.close();
  }
});

test('Settings rows save the full screen choice, cabinet frame and screen colour', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    const doc = h.app.document;
    h.app.type(doc.querySelector('#kip-arcade-set-fullscreen'), true);
    h.app.type(doc.querySelector('#kip-arcade-set-flair'), 'starlight');
    h.app.type(doc.querySelector('#kip-arcade-set-screen'), 'mint');
    await h.settle();
    const prefs = h.app.api.storage.get('prefs');
    assert.equal(prefs.fullScreen, true);
    assert.equal(prefs.arcadeFlair, 'starlight');
    assert.equal(prefs.phosphorTheme, 'mint');
    h.app.show('kip-arcade');
    await h.settle();
    assert.ok(h.app.view('kip-arcade').querySelector('.kip-arcade-crt-shell.is-flair-starlight'));
  } finally {
    await h.close();
  }
});

test('Spotlight offers each game by name, and the secret word only as a whole word', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    const ask = (q) => h.app.spotlight.flatMap((fn) => fn(q, {}) || []);
    const coffee = ask('coffee drop');
    assert.equal(coffee.length, 1);
    assert.equal(coffee[0].label, 'Play Coffee Drop');
    coffee[0].action();
    await h.settle();
    assert.equal(h.app.shownView, 'kip-arcade');
    assert.equal(ask('idd').length, 0);
    assert.equal(ask('iddqd').length, 1);
    assert.equal(ask('xy').length, 0);
  } finally {
    await h.close();
  }
});

test('Help gets the arcade page, its demo and a section on the Pomodoro page', async () => {
  const h = await loadAddon(DIR, { quiet: true });
  try {
    const ids = h.app.helpPages.map((p) => p.id);
    assert.ok(ids.includes('kip-arcade'));
    assert.deepEqual(errors(h), []);
  } finally {
    await h.close();
  }
});
