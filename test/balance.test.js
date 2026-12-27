// The rules of each game, played without a screen: every run is fair, gets harder and ends.
const test = require('node:test');
const assert = require('node:assert/strict');

const load = require('./load');
const parts = load();
const { seeded } = load;
const DIFFICULTIES = parts.catalog.DIFFICULTIES;
const arcade = { ...parts.lateLecture, ...parts.signalUntangle };

const T = arcade.LATE_TUNING;
const ACTIONS = [{}, { jumpPressed: true }, { jumpReleased: true }, { down: true }];

// Depth-first search over every frame-by-frame input: true when some sequence clears all obstacles.
function canClear(obstacles, speed) {
  const dead = new Set();
  const walk = (kip, frame) => {
    const live = obstacles.map((o) => ({ ...o, x: o.x - (speed + o.speedOffset) * frame }));
    if (live.every((o) => o.x + o.width < arcade.KIP_BOX.x)) return true;
    const key = `${frame}|${kip.rise}|${kip.vy.toFixed(2)}|${kip.jumping}|${kip.speedDrop}|${kip.reachedMin}|${kip.buffered}`;
    if (dead.has(key)) return false;
    const next = obstacles.map((o) => ({ ...o, x: o.x - (speed + o.speedOffset) * (frame + 1) }));
    for (const input of ACTIONS) {
      const k = { ...kip };
      arcade.stepLateKip(k, input, speed);
      if (next.some((o) => arcade.lateKipHits(k, o))) continue;
      if (walk(k, frame + 1)) return true;
    }
    dead.add(key);
    return false;
  };
  return walk(arcade.createLateKip(), 0);
}

function variantsAt(speed) {
  const out = [];
  for (const [kind, spec] of Object.entries(arcade.OBSTACLE_TYPES)) {
    if (speed < spec.minSpeed || kind === 'warn_sign') continue;
    for (let size = 1; size <= 3; size++) {
      if (size > 1 && !(speed > spec.multipleSpeed)) continue;
      for (const base of spec.bases || [0]) {
        for (const speedOffset of spec.speedOffset ? [-spec.speedOffset, spec.speedOffset] : [0]) {
          out.push({ kind, type: spec.type, size, width: spec.w * size, height: spec.h, base, speedOffset });
        }
      }
    }
  }
  return out;
}

test('Late to Lecture uses the endless-runner pace table', () => {
  assert.deepEqual({ ...T.speeds.normal }, { start: 6, max: 13, accel: 0.001 });
  assert.equal(T.GRAVITY, 0.6);
  assert.equal(T.JUMP_VELOCITY, 10);
  assert.equal(T.GAP_COEFFICIENT, 0.6);
  assert.equal(T.MAX_GAP_COEFFICIENT, 1.5);
  assert.equal(T.CLEAR_FRAMES, 180);
  assert.equal(T.SCORE_COEFFICIENT, 0.025);
  assert.equal(T.WORLD_W, 600);
  assert.equal(arcade.computeLateLectureMinFairGap(6, 'books'), Math.round(17 * 6 + 72));
  assert.equal(arcade.computeLateLectureMinFairGap(13, 'tall_stack', 3), Math.round(75 * 13 + 72));
});

test('Late to Lecture jump arc: full hold is higher than a tap, and landing is exact', () => {
  const peak = (releaseAt) => {
    const k = arcade.createLateKip();
    let top = 0;
    for (let f = 0; f < 80; f++) {
      arcade.stepLateKip(k, { jumpPressed: f === 0, jumpReleased: f === releaseAt }, 6);
      top = Math.max(top, k.rise);
    }
    assert.equal(k.jumping, false);
    assert.equal(k.rise, 0);
    return top;
  };
  assert.ok(peak(-1) > 75 && peak(-1) < 100);
  assert.ok(peak(4) < peak(-1));
});

test('Late to Lecture director: no third repeat, flyers only at speed, groups only when fast enough', () => {
  let i = 0;
  const rng = () => ((i += 1) * 0.6180339887) % 1;
  const history = [];
  for (let n = 0; n < 600; n++) {
    const speed = 6 + (n % 8);
    const item = arcade.generateLateLecturePattern({ speed, rng, history }).items[0];
    assert.ok(!(history[0] === item.type && history[1] === item.type), 'same obstacle type three times in a row');
    if (item.type === 'flyer') assert.ok(speed >= 8.5);
    if (item.size > 1) assert.ok(speed > arcade.OBSTACLE_TYPES[item.kind].multipleSpeed);
    const min = arcade.computeLateLectureMinFairGap(speed, item.kind, item.size);
    assert.ok(item.gapAfter >= min && item.gapAfter <= Math.round(min * 1.5));
    history.unshift(item.type);
    history.length = Math.min(history.length, 2);
  }
});

test('Late to Lecture fairness: every obstacle pair at minimum gap is clearable up to top speed', () => {
  for (const speed of [6, 8.5, 13]) {
    for (const a of variantsAt(speed)) {
      for (const b of variantsAt(speed)) {
        const first = { ...a, x: 260 };
        const gap = arcade.computeLateLectureMinFairGap(speed, a.kind, a.size);
        const second = { ...b, x: first.x + first.width + gap };
        assert.ok(canClear([first, second], speed), `unclearable at ${speed}: ${a.kind}x${a.size}@${a.base} then ${b.kind}x${b.size}@${b.base}`);
      }
    }
  }
});

test('Signal keeps getting harder and the clock stays tight', () => {
  for (const diff of DIFFICULTIES) {
    let prevCells = 0;
    let prevPath = 0;
    for (let board = 0; board < 12; board++) {
      const { rows, cols } = arcade.getCircuitGridSizeForBoard(board, diff);
      const path = arcade.getCircuitMinPath(board, diff);
      assert.ok(rows * cols >= prevCells && path >= prevPath, `${diff} board ${board} got easier`);
      prevCells = rows * cols;
      prevPath = path;
      assert.ok(arcade.getSignalTimeBonus(cols, diff, board + 2) <= arcade.getSignalTimeBonus(cols, diff, board));
      assert.ok(arcade.getSignalTimeBonus(cols, diff, board) < arcade.SIGNAL_TUNING[diff].startSec * 0.5);
      for (let seed = 1; seed <= 15; seed++) {
        const grid = arcade.generateCircuitPuzzle(rows, cols, seeded(seed * 53 + board), path);
        assert.equal(arcade.evaluateCircuitPower(grid).solved, false);
        const solved = grid.map((row) => row.map((t) => ({ ...t, rot: t.onPath ? t.solvedRot : t.rot })));
        assert.equal(arcade.evaluateCircuitPower(solved).solved, true);
        const used = grid.flat().filter((t) => t.onPath).length;
        assert.ok(used >= path - 4, `${diff} board ${board}: path ${used}, wanted about ${path}`);
      }
    }
    assert.ok(prevPath >= arcade.getCircuitMinPath(0, diff) + 6, `${diff} paths barely grow`);
  }
  assert.ok(arcade.SIGNAL_TUNING.normal.startSec <= 35);
});

test('Signal: a dressed wall can always be solved, bolted sets are right, and the current is drawn as it flows', () => {
  for (const diff of DIFFICULTIES) {
    for (const boards of [0, 2, 4, 8, 12]) {
      for (let seed = 1; seed <= 12; seed += 1) {
        const rng = seeded(seed * 71 + boards);
        const { rows, cols } = arcade.getCircuitGridSizeForBoard(boards, diff);
        const wall = arcade.dressWall(arcade.generateCircuitPuzzle(rows, cols, rng, arcade.getCircuitMinPath(boards, diff)), boards, rng);
        assert.equal(arcade.evaluateCircuitPower(wall).solved, false);
        for (const tile of wall.flat()) {
          if (tile.bolted && tile.onPath) assert.equal(tile.rot, tile.solvedRot, 'a set that cannot turn is already right');
          if (tile.onPath) tile.rot = tile.solvedRot;
        }
        const power = arcade.evaluateCircuitPower(wall);
        assert.equal(power.solved, true);
        assert.equal(arcade.traceSignal(wall).size, power.poweredCells.size);
      }
    }
  }
  const quick = arcade.wallPoints({ size: 5, lit: 12, seconds: 20, storm: false, blind: false });
  assert.ok(quick > arcade.wallPoints({ size: 5, lit: 12, seconds: 5, storm: false, blind: false }), 'time left counts');
  assert.ok(arcade.wallPoints({ size: 5, lit: 12, seconds: 20, storm: true, blind: false }) > quick, 'a storm pays');
});

test('Planet Jam: two the same become the next one, two Suns go up, and a jar too full is lost', () => {
  const { createTank, pickPlanet, PLANET_JAR, PLANET_TUNING } = parts.planetJam;
  const { PLANETS } = parts.catalog;
  const run = (tank, ms) => { for (let t = 0; t < ms; t += 16) if (tank.update(16)) return true; return false; };
  for (let tier = 0; tier < PLANETS.length; tier += 1) {
    const merges = [];
    const tank = createTank({ onMerge: (m) => merges.push(m) });
    const { r } = PLANETS[tier];
    tank.add(PLANET_JAR.w / 2, PLANET_JAR.h - r, tier);
    tank.add(PLANET_JAR.w / 2 + 2, PLANET_JAR.h - r * 2.6, tier);
    run(tank, 1500);
    assert.equal(merges.length, 1, PLANETS[tier].name);
    const top = tier === PLANETS.length - 1;
    assert.equal(merges[0].tier, top ? null : tier + 1);
    assert.equal(merges[0].points, top ? PLANET_TUNING.BIG_BANG : PLANETS[tier + 1].points);
    assert.equal(tank.bodies.length, top ? 0 : 1);
  }
  for (const diff of DIFFICULTIES) {
    const rng = seeded(41);
    const tank = createTank({ difficulty: diff });
    let lost = false;
    let n = 0;
    for (; n < 400 && !lost; n += 1) { tank.add(rng() * PLANET_JAR.w, -30, pickPlanet(n, rng, diff)); lost = run(tank, 500); }
    assert.ok(lost, `${diff}: a jar filled without care overflows`);
    assert.ok(n > 12, `${diff}: but not within ${n} drops`);
    for (const b of tank.bodies) assert.ok(b.x >= b.r - 2 && b.x <= PLANET_JAR.w - b.r + 2 && b.y <= PLANET_JAR.h - b.r + 2, 'nobody leaves through the glass');
  }
  for (let i = 0; i < 200; i += 1) assert.ok(pickPlanet(i, seeded(i + 1), 'hard') <= 4, 'only the five smallest are handed out');
  assert.equal(pickPlanet(0, () => 0.99), 0);
});

test('Overdue: what hangs over is cut off, clean drops cost nothing and win width back, a miss ends it', () => {
  const { createPile, pointsForBook, PILE_TUNING } = parts.overdue;
  const dropAt = (pile, off) => { pile.moving.x = pile.moving.home + off; return pile.drop(); };
  for (const diff of DIFFICULTIES) {
    const cfg = PILE_TUNING[diff];
    const pile = createPile({ difficulty: diff, rng: seeded(9) });
    const cut = dropAt(pile, 20);
    assert.equal(cut.clean, false);
    assert.equal(cut.cut.w, 20);
    assert.equal(cut.cut.side, 1);
    assert.equal(pile.books.at(-1).w, PILE_TUNING.WIDTH - 20);
    assert.equal(dropAt(pile, cfg.clean).clean, true, 'a hair off still counts');
    assert.equal(pile.books.at(-1).w, PILE_TUNING.WIDTH - 20, 'and is lined up');
    for (let i = 1; i < cfg.streak + 1; i += 1) dropAt(pile, 0);
    assert.ok(pile.books.at(-1).w > PILE_TUNING.WIDTH - 20, 'a streak wins width back');
    assert.ok(pile.books.every((b) => b.w <= PILE_TUNING.WIDTH));
    const { height } = pile;
    assert.equal(dropAt(pile, 119).miss, true);
    assert.equal(pile.height, height);
    assert.equal(pile.moving, null);
    assert.equal(pile.drop(), null);
  }
  assert.ok(pointsForBook(true, 4) > pointsForBook(true, 1) && pointsForBook(true, 1) > pointsForBook(false, 0));
});

test('Lo-Fi: the records are the notes of the song, on the beat, and always playable', () => {
  const { createChart, LOFI_TUNING } = parts.lofiTapper;
  const { LOFI_SONGS, songNotes } = parts.songs;
  for (const [id, song] of Object.entries(LOFI_SONGS)) {
    assert.equal(song.lead.length, 32, id);
    assert.equal(song.chords.length, 32, id);
    for (const bar of song.lead) assert.equal(bar.split(' ').length, 16, `${id}: ${bar}`);
    const tune = songNotes(song);
    const step = song.beatMs / 4;
    const counts = {};
    for (const diff of [...DIFFICULTIES, 'hardcore']) {
      for (let seed = 1; seed <= 12; seed += 1) {
        const chart = createChart(diff, { song: id, rng: seeded(seed * 97) });
        const { notes, lanes } = chart;
        assert.equal(lanes, diff === 'hard' || diff === 'hardcore' ? 4 : 3);
        counts[diff] = new Set(notes.map((n) => n.hitMs)).size;
        assert.equal(new Set(notes.map((n) => n.lane)).size, lanes, `${diff} uses every lane`);
        const beats = [...new Set(notes.map((n) => n.hitMs))];
        for (const n of notes) {
          const at = (n.hitMs - LOFI_TUNING.LEAD_IN_MS) / step;
          const odd = Math.abs(at / 2 - Math.round(at / 2)) > 0.01;
          const place = odd ? Math.floor(at / 2) * 2 + 1 : Math.round(at);
          if (odd) assert.ok(Math.abs(at - Math.floor(at / 2) * 2 - 2 * LOFI_TUNING.SWING) < 1e-6, 'an off-beat note is as late as in the recording');
          assert.ok(tune.some((q) => q.at === place % (song.lead.length * 16) && q.pitch === n.pitch), `${diff}: a record that is not in the tune`);
          assert.ok(notes.every((q) => q === n || q.lane !== n.lane || q.hitMs >= n.hitMs + n.holdMs || q.hitMs < n.hitMs), 'nothing falls on a held record');
        }
        const lead = beats.map((ms) => notes.find((n) => n.hitMs === ms));
        for (let i = 2; i < lead.length; i += 1) assert.ok(!(lead[i].lane === lead[i - 1].lane && lead[i].lane === lead[i - 2].lane), `${diff}: one lane three times running`);
        for (let i = 1; i < lead.length; i += 1) assert.ok(lead[i].hitMs - lead[i - 1].hitMs >= step * (LOFI_TUNING.gap[LOFI_TUNING.level[diff]] - 0.13), `${diff}: too close`);
      }
    }
    assert.ok(counts.easy * 1.4 < counts.normal && counts.normal * 1.15 < counts.hard, JSON.stringify(counts));
  }
});

test('Lo-Fi: a single ends, an endless one speeds up smoothly, never runs out and allows a few misses', () => {
  const { createChart, getLofiClock, multiplier, LOFI_TUNING } = parts.lofiTapper;
  assert.deepEqual(getLofiClock(90000, null), { songMs: 90000, rate: 1 });
  for (const [diff, profile] of Object.entries(LOFI_TUNING.ramp)) {
    let prev = getLofiClock(0, profile);
    for (let t = 250; t <= 420000; t += 250) {
      const now = getLofiClock(t, profile);
      assert.ok(now.rate >= prev.rate && now.rate - prev.rate < 0.002, `${diff} jumps at ${t}`);
      assert.ok(Math.abs(now.songMs - prev.songMs - (250 * (now.rate + prev.rate)) / 2) < 1.5, `${diff} song position jumps at ${t}`);
      prev = now;
    }
    assert.equal(prev.rate, profile.max);
  }
  const single = createChart('normal', { rng: seeded(3) });
  assert.equal(single.maxLives, 0);
  assert.ok(single.endMs > 40000 && single.endMs < 48000, 'a single fits in a break');
  assert.ok(single.notes.every((n) => n.hitMs + n.holdMs <= single.endMs));
  for (const [diff, playMode, lives] of [['easy', 'strikes', 3], ['normal', 'strikes', 3], ['hardcore', 'timed', 1]]) {
    const chart = createChart(diff, { playMode, rng: seeded(5) });
    assert.equal(chart.maxLives, lives);
    assert.equal(chart.endMs, Infinity);
    chart.fill(400000);
    const inBars = (from, to) => chart.notes.filter((n) => n.hitMs >= LOFI_TUNING.LEAD_IN_MS + from * chart.barMs && n.hitMs < LOFI_TUNING.LEAD_IN_MS + to * chart.barMs).length;
    assert.ok(chart.notes.at(-1).hitMs > 400000);
    if (diff !== 'hardcore') assert.ok(inBars(32, 64) > inBars(0, 32), `${diff} asks for more the second time round`);
  }
  assert.deepEqual([0, 7, 8, 16, 24, 200].map(multiplier), [1, 1, 2, 3, 4, 4]);
  assert.deepEqual(Object.keys(parts.catalog.GAME_CONFIGS.lofi_tapper.difficulties), ['easy', 'normal', 'hard', 'hardcore']);
  const key = parts.stats.getScoreKeyForPrefs;
  assert.equal(key('lofi_tapper', { difficulty: 'hardcore' }), 'hardcore');
  assert.equal(key('lofi_tapper', { difficulty: 'normal', playMode: 'strikes' }), 'normal_strikes');
  assert.equal(key('late_lecture', { difficulty: 'hardcore' }), 'normal');
  assert.deepEqual(Object.values(parts.catalog.LOFI_KEY_LAYOUTS).map((k) => k.join('')), ['ASDF', 'DFJK']);
});
