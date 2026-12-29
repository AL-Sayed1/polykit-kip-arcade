// What the player reads, and where the buttons over the painted screen are.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { bossFace, kipFaces, actor, catalog, screen, menus, text, songs, kipPixel, deskScenes, bounceScenes, bounceLines } = require('./load.js')();

test('everything the player reads is free of em and en dashes', () => {
  const audit = catalog.getArcadeTextAudit();
  assert.ok(audit.totalTexts >= 95);
  assert.equal(audit.emDashCount, 0);
  for (const { name } of Object.values(songs.LOFI_SONGS)) assert.doesNotMatch(name, /[\u2013\u2014]/);
  const study = path.join(__dirname, '..', 'arcade', 'study');
  const files = fs.readdirSync(study).filter((f) => f !== 'answerCheck.js').map((f) => `arcade/study/${f}`); // the copy of PolyKit's marking reads dashes in answers
  const pets = fs.readdirSync(path.join(__dirname, '..', 'arcade', 'kiplings')).map((f) => `arcade/kiplings/${f}`);
  for (const file of ['app/help.js', 'app/showcase.js', 'app/app.js', 'addon.json', 'listing.json', 'arcade/games/bounceBack.js', 'arcade/games/kiplings.js', ...files, ...pets]) assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), /[\u2013\u2014]/, file);
});

test('every drawing call in Kiplings names something the brush can do', () => {
  const proto = Object.getOwnPropertyNames(kipPixel.G.prototype);
  const can = new Set(['createImageData', 'putImageData', ...proto, // the two of a bare canvas, which closeView.js also calls g
    ...Object.keys(new kipPixel.G({ fillRect() {}, canvas: {} }))]);
  const dir = path.join(__dirname, '..', 'arcade');
  for (const file of [...fs.readdirSync(path.join(dir, 'kiplings')).map((f) => `kiplings/${f}`), 'games/kiplings.js']) {
    for (const [, name] of fs.readFileSync(path.join(dir, file), 'utf8').matchAll(/(?<![\w.])g\.(\w+)\(/g)) assert.ok(can.has(name), `${file}: g.${name}`);
  }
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

test('the buttons of the study games keep apart too', () => {
  const D = deskScenes;
  const B = bounceScenes;
  const three = (at, n) => Array.from({ length: n }, (_, i) => at(i, n));
  const screens = {
    hall: [...['kiplings', 'bounce_back'].map(D.cabinetAt), menus.signAt(-1)],
    'break hall': [...[0, 1, 2, 3, 4].map(menus.cabinetAt), menus.signAt(1)],
    title: three(menus.titleLine, 6),
    pause: three(menus.pauseLine, 7),
    options: three(menus.optionRow, 4),
    board: [...Array.from({ length: D.ROWS }, (_, i) => D.deckRow(i)), ...[0, 1, 2].map(D.optRow), D.startAt, D.backAt],
    'board with more decks': [D.scrollAt(-1), D.scrollAt(1), D.optRow(0)],
    'how to play': [0, 1, 2].map(D.howButton),
    question: three(D.askAt, 2),
    warning: three(B.warnAt, 3),
    finds: three(B.pickAt, 3),
    results: three(B.resultAt, 4),
  };
  for (const s of [{ W: 480, H: 270 }, { W: 640, H: 270 }, { W: 480, H: 360 }, { W: 640, H: 360 }]) {
    for (const [name, list] of Object.entries(screens)) {
      const boxes = list.map((at) => at(s));
      boxes.forEach((b, i) => {
        assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= s.W && b.y + b.h <= s.H, `${name} ${i} is off a ${s.W}x${s.H} screen`);
        for (const o of boxes.slice(i + 1)) assert.ok(o.y >= b.y + b.h || b.y >= o.y + o.h || o.x >= b.x + b.w || b.x >= o.x + o.w, `${name} ${i} lies over another`);
      });
    }
  }
});

test('what Kip says in the study games fits his bubble, and the tips fit their card', () => {
  const { LINES, TIPS } = bounceLines;
  for (const [key, lines] of Object.entries(LINES)) for (const line of lines) {
    const rows = text.wrap(line, 74);
    assert.ok(rows.length <= 5, `${key}: ${rows.length} rows: ${line}`);
    for (const r of rows) assert.ok(text.width(r) <= 74, r);
  }
  for (const [id, { title, text: words }] of Object.entries(TIPS)) assert.ok(title.length <= 20 && words.length <= 100, id);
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

test('every face of the boss Kip is whole, whatever he looks at, and none of it leaves his glass', () => {
  const inside = (x, y, w, h, name) => assert.ok(x >= 0 && y >= 0 && x + w <= kipFaces.GLASS_W && y + h <= kipFaces.GLASS_H, `${name}: ${[x, y, w, h]}`);
  for (const name of Object.keys(bossFace.FACES)) {
    for (const look of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const open of [1, 0]) for (let t = 0; t < 4200; t += 300) {
      let drawn = 0;
      const g = {
        rect: (x, y, w, h) => { inside(x, y, w, h, name); drawn += 1; },
        ell: () => {},
        grid: (x, y, rows) => { rows.split('\n').forEach((row, j) => [...row].forEach((key, i) => { if (key !== '.' && key !== ' ') inside(x + i, y + j, 1, 1, name); })); drawn += 1; },
      };
      bossFace.drawBossFace(g, { name, colours: ['#1', '#2', '#3', '#4', '#5'], look, open, talking: t % 600 === 0, t, glasses: false });
      assert.ok(drawn >= 4, `${name}: eyes and a mouth`);
    }
  }
});
