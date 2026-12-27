// What the player reads, and where the buttons over the painted screen are.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { actor, catalog, screen, menus, text, songs, kipPixel } = require('./load.js')();

test('everything the player reads is free of em and en dashes', () => {
  const audit = catalog.getArcadeTextAudit();
  assert.ok(audit.totalTexts >= 95);
  assert.equal(audit.emDashCount, 0);
  for (const { name } of Object.values(songs.LOFI_SONGS)) assert.doesNotMatch(name, /[\u2013\u2014]/);
  for (const file of ['app/help.js', 'addon.json', 'listing.json']) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), /[\u2013\u2014]/, file);
});

test('the screen always has room for the 480 x 270 a game is drawn for', () => {
  for (const [w, h] of [[1920, 1080], [2560, 1080], [1280, 1024], [900, 700], [400, 800], [3840, 2160]]) {
    const { W, H, s } = screen.fitScreen(w, h);
    assert.ok(W >= 480 && W <= 640 && H >= 270 && H <= 360, `${w}x${h} gives ${W}x${H}`);
    assert.ok(W * s <= w + 1 && H * s <= h + 1, `${w}x${h}: the picture fits the window`);
  }
});

test('buttons stay on the screen and never lie over each other, at every size', () => {
  for (const s of [{ W: 480, H: 270 }, { W: 640, H: 270 }, { W: 480, H: 360 }]) {
    for (const [name, at, count] of [['titleLine', menus.titleLine, 4], ['pauseLine', menus.pauseLine, 6], ['resultLine', menus.resultLine, 4], ['optionRow', menus.optionRow, 7]]) {
      const boxes = Array.from({ length: count }, (_, i) => at(i, count)(s));
      boxes.forEach((b, i) => {
        assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= s.W && b.y + b.h <= s.H, `${name} ${i} is off a ${s.W}x${s.H} screen`);
        const next = boxes[i + 1];
        if (next) assert.ok(next.y >= b.y + b.h || next.x >= b.x + b.w, `${name} ${i} lies over the next one`);
      });
    }
  }
});

test('Kip has something to say when the break ends in any game, and it fits his bubble', () => {
  for (const { id } of catalog.GAMES) {
    const lines = catalog.BREAK_OVER_QUIPS[id];
    assert.ok(new Set(lines).size >= 5, id);
    for (const line of lines) {
      const rows = text.wrap(line, 116);
      assert.ok(rows.length <= 5, `${rows.length} rows: ${line}`);
      for (const row of rows) assert.ok(text.width(row) <= 116, row);
    }
  }
});

test('the line about the break is not cut short by anything else he has to say', () => {
  const kip = new actor.Actor({ canDraw: false });
  kip.say('Nice one.');
  kip.say('Break is over.', 5000, { hold: true });
  kip.say('New best!');
  assert.equal(kip.line.text, 'Break is over.');
  kip.update(5001);
  kip.say('New best!');
  assert.equal(kip.line.text, 'New best!');
});

test('the small print has every letter and sign it is asked to draw', () => {
  const ink = (ch) => {
    const dots = [];
    const g = Object.assign(Object.create(kipPixel.G.prototype), { px: (x, y) => dots.push(`${x},${y}`) });
    g.text(0, 0, ch, 'W');
    return dots.join(' ');
  };
  const app = fs.readFileSync(path.join(__dirname, '..', 'app', 'app.js'), 'utf8');
  const labels = [...app.matchAll(/(?:header|mode): ['`]([^'`]+)['`]/g)].map((m) => m[1].replace(/\$\{word\}/, 'WORD'));
  assert.ok(labels.length >= 2);
  const lines = [...labels, ...Object.values(songs.LOFI_SONGS).map((s) => s.name), ...Object.values(catalog.BREAK_OVER_QUIPS).flat()];
  for (const line of lines) for (const ch of line) assert.ok(ch === '?' || ink(ch) !== ink('?'), `"${ch}" in "${line}"`);
});
