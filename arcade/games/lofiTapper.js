// Kip Break Arcade: Lo-Fi Beat Tapper. Records drop onto Kip's turntables in time with a song, and catching them plays
// its tune: the melody is a recording of its own that goes quiet on a miss. The chart is made from the song's notes
// (arcade/songs.js); create() draws and plays it.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { GAME_QUIPS, normalizeDifficulty, getLofiKeys } = parts.catalog;
  const { registerGame } = parts.registry;
  const { LOFI_SONGS, songNotes } = parts.songs;
  const { still, pickOne, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw } = parts.text;
  const { tint, ring } = parts.fx;

  // Hit windows are real milliseconds either side of the beat, whatever the song's speed.
  const LOFI_TUNING = Object.freeze({
    LEAD_IN_MS: 1700, // from the first frame to the first bar
    SWING: 0.56, // the share of an eighth the first of two sixteenths takes, as in the recordings
    SINGLE_BARS: 16, // how much of the song a short game plays
    COMBO_STEP: 8, // records in a row for each step of the multiplier, up to 4
    windows: Object.freeze({
      easy: Object.freeze({ perfect: 90, good: 180 }),
      normal: Object.freeze({ perfect: 70, good: 160 }),
      hard: Object.freeze({ perfect: 50, good: 135 }),
      hardcore: Object.freeze({ perfect: 45, good: 135 }),
    }),
    approachMs: Object.freeze({ easy: 1650, normal: 1480, hard: 1350, hardcore: 1300 }),
    // The fewest sixteenths between two records. A song's off-beat notes only come where 1 is allowed.
    gap: Object.freeze([4, 2, 1]),
    level: Object.freeze({ easy: 0, normal: 1, hard: 2, hardcore: 2 }),
    // Endless games speed up after a warm-up, the song and the records together, evenly over `rampMs`.
    ramp: Object.freeze({
      easy: Object.freeze({ graceMs: 45000, rampMs: 200000, max: 1.25 }),
      normal: Object.freeze({ graceMs: 40000, rampMs: 200000, max: 1.35 }),
      hard: Object.freeze({ graceMs: 35000, rampMs: 200000, max: 1.4 }),
      hardcore: Object.freeze({ graceMs: 25000, rampMs: 180000, max: 1.55 }),
    }),
    tierBars: 32, // an endless game asks for more of the tune from this bar on
  });

  /** Where the song is after `elapsedMs` of play, and how fast it is running. No profile = steady. */
  function getLofiClock(elapsedMs, profile = null) {
    if (!profile || elapsedMs <= profile.graceMs) return { songMs: elapsedMs, rate: 1 };
    const boost = profile.max - 1;
    const t = elapsedMs - profile.graceMs;
    const rising = Math.min(t, profile.rampMs);
    const rate = 1 + (boost * rising) / profile.rampMs;
    const songMs = profile.graceMs + rising + (boost * rising * rising) / (2 * profile.rampMs) + (t - rising) * profile.max;
    return { songMs, rate };
  }

  /** Leaves out notes until they are `gap` sixteenths apart. The strong beats of a bar stay first. */
  function thinNotes(notes, gap) {
    if (gap <= 1) return notes.map((n) => ({ ...n }));
    const weight = (n) => (n.at % 8 === 0 ? 0 : n.at % 4 === 0 ? 1 : n.at % 2 === 0 ? 2 : 3);
    const kept = [];
    for (const n of [...notes].sort((a, b) => weight(a) - weight(b) || a.at - b.at)) if (kept.every((k) => Math.abs(k.at - n.at) >= gap)) kept.push({ ...n });
    return kept.sort((a, b) => a.at - b.at);
  }

  /** Gives a run of notes their lanes: low notes left, high notes right (or mirrored), and always playable. */
  function pickLanes(notes, lanes, state) {
    const pitches = [...new Set(notes.map((n) => n.pitch))].sort((a, b) => a - b);
    for (const n of notes) {
      const rank = pitches.indexOf(n.pitch);
      let lane = pitches.length < 2 ? 1 : Math.round((rank / (pitches.length - 1)) * (lanes - 1));
      if (state.mirror) lane = lanes - 1 - lane;
      const [a, b] = state.last;
      const quick = n.at - state.at <= 1;
      if ((lane === a && lane === b) || (quick && lane === a)) lane = a === 0 ? 1 : a === lanes - 1 ? lanes - 2 : a + (state.rng() < 0.5 ? 1 : -1);
      if (quick && a !== undefined && Math.abs(lane - a) > 1) lane = a + Math.sign(lane - a);
      n.lane = lane;
      state.last = [lane, a];
      state.at = n.at;
    }
    return notes;
  }

  /**
   * The records of one game. `notes` grows as `fill(songMs)` is called, so an endless game never runs out.
   * options: { song, playMode: 'timed' or 'strikes', noteSpeed, rng }
   */
  function createChart(difficulty = 'normal', { song: songId = 'rain', playMode = 'timed', noteSpeed = 'standard', rng = Math.random } = {}) {
    const diff = normalizeDifficulty(difficulty, 'lofi_tapper');
    const song = LOFI_SONGS[songId] || LOFI_SONGS.rain;
    const hardcore = diff === 'hardcore';
    const endless = hardcore || playMode === 'strikes';
    const lanes = hardcore || diff === 'hard' ? 4 : 3;
    const step = song.beatMs / 4;
    const barMs = song.beatMs * 4;
    const songBars = song.lead.length;
    const tune = songNotes(song);
    const levels = LOFI_TUNING.gap.map((gap) => thinNotes(tune, gap));
    const state = { rng, last: [], at: -9, mirror: false };
    const notes = [];
    let bar = 0;
    const timeOf = (at) => LOFI_TUNING.LEAD_IN_MS + (at - (at % 2)) * step + (at % 2 ? 2 * step * LOFI_TUNING.SWING : 0);
    const lastBar = endless ? Infinity : LOFI_TUNING.SINGLE_BARS;

    /** Two bars at a time: enough to see which way the tune goes. */
    function addPhrase() {
      const level = Math.min(2, LOFI_TUNING.level[diff] + (endless && bar >= LOFI_TUNING.tierBars ? 1 : 0));
      const from = (bar % songBars) * 16;
      const shift = (bar - (bar % songBars)) * 16;
      const phrase = levels[level].filter((n) => n.at >= from && n.at < from + 32).map((n) => ({ ...n, at: n.at + shift }));
      state.mirror = rng() < 0.5;
      pickLanes(phrase, lanes, state);
      phrase.forEach((n, i) => {
        const next = phrase[i + 1]?.at ?? (bar + 2) * 16;
        const held = Math.min(n.len, next - n.at) - 1;
        const note = { id: notes.length, lane: n.lane, pitch: n.pitch, hitMs: timeOf(n.at), holdMs: n.len >= 4 && held >= 3 ? held * step : 0, judged: false, holding: false };
        notes.push(note);
        // the hardest tables ask for two hands at the top of every fourth bar
        if (hardcore && n.at % 64 === 0) notes.push({ ...note, id: notes.length, lane: (n.lane + 2) % lanes, holdMs: 0 });
      });
      bar += 2;
    }
    const fill = (songMs) => { while (bar < lastBar && LOFI_TUNING.LEAD_IN_MS + bar * barMs < songMs + 9000) addPhrase(); };
    if (endless) fill(0); else while (bar < lastBar) addPhrase();

    const speed = { relaxed: 1.18, brisk: 0.86 }[noteSpeed] || 1;
    return {
      song, notes, fill, lanes, endless, barMs,
      maxLives: hardcore ? 1 : endless ? 3 : 0,
      endMs: endless ? Infinity : LOFI_TUNING.LEAD_IN_MS + lastBar * barMs,
      approachMs: Math.round(LOFI_TUNING.approachMs[diff] * speed),
      windows: LOFI_TUNING.windows[diff],
      ramp: endless ? LOFI_TUNING.ramp[diff] : null,
    };
  }

  const multiplier = (combo) => Math.min(4, 1 + Math.floor(combo / LOFI_TUNING.COMBO_STEP));

  // ---------------------------------------------------------------- the game
  const COLORS = { text: '#bffdf4', hot: '#ff74a8', dim: '#9a63e0', edge: '#06051a', bar: '#5c2a97' };
  const LANES = [{ main: '#ff5fb0', lit: '#ffc0e6', dark: '#8b2f7a' }, { main: '#3fe0e0', lit: '#c9fff6', dark: '#167d92' }, { main: '#ffc06a', lit: '#fff0c0', dark: '#b8662f' }, { main: '#8fe66a', lit: '#e4ffc4', dark: '#3f9150' }];
  const GOLD = { main: '#ffd84a', lit: '#fff8c8', dark: '#c8892a' };
  const LANE_W = 40;
  const REC = 30;
  const ARROWS = { 3: ['ArrowLeft', 'ArrowDown', 'ArrowRight'], 4: ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'] };
  const nowMs = () => root.performance?.now?.() ?? Date.now();

  function create({ screen, actor, audio, prefs = {}, fx, onScore, onFinish, rng = Math.random }) {
    const songId = LOFI_SONGS[prefs.song] ? prefs.song : 'rain';
    const chart = createChart(prefs.difficulty, { song: songId, playMode: prefs.playMode, noteSpeed: prefs.noteSpeed, rng });
    const { song, notes, lanes } = chart;
    const letters = lanes === 4 ? getLofiKeys(prefs.laneKeys) : ['A', 'S', 'D'];
    const view = () => ({ x: Math.round((screen.W - 480) / 2), y: screen.H - 270 });
    const hitY = () => view().y + 227;
    const boardX = () => view().x + 262 - lanes * (LANE_W / 2);
    const laneX = (lane) => boardX() + lane * LANE_W + 19;

    let elapsed = 0; // real time played
    let songMs = 0; // where the song is
    let rate = 1;
    let frameAt = nowMs();
    let first = 0; // the first record still to be judged
    let score = 0;
    let combo = 0;
    let bestCombo = 0;
    let lives = chart.maxLives;
    let done = false;
    let paused = false;
    let steps = 0; // speed steps called out
    const count = { perfect: 0, good: 0, miss: 0 };
    const down = Array(lanes).fill(false);
    const held = Array(lanes).fill(null);
    const caught = Array.from({ length: lanes }, () => ({ age: 999, gold: false }));
    const rings = [];
    let tick = 0;
    let bump = 0; // the combo number jumps when it grows
    const fever = () => multiplier(combo) === 4;

    const music = audio.song?.(songId) || null;
    actor.costume({ headphones: true, bop: true });

    function award(points) {
      score += Math.round(points);
      onScore(score);
    }

    function mistake(lane, word) {
      const had = fever();
      count.miss += 1;
      combo = 0;
      music?.lead(false);
      music?.top(false);
      audio.scratch();
      actor.feel(had ? 'dizzy' : 'worry', 700);
      fx.word(laneX(lane), hitY() - 32, word, { color: '#ff8f9c', edge: COLORS.edge, life: 620 });
      fx.shake(had ? 3 : 1.4);
      if (!chart.endless) return;
      lives -= 1;
      if (lives <= 0) end();
    }

    function end() {
      if (done) return;
      done = true;
      const total = count.perfect + count.good + count.miss;
      const share = total ? (count.perfect + count.good) / total : 0;
      music?.wind();
      if (chart.endless) audio.lose(); else audio.win();
      const title = chart.endless ? 'The needle skipped' : share > 0.96 ? 'Encore!' : share > 0.75 ? 'Good set' : 'Sound check';
      onFinish(score, { title, happy: share > 0.75, rows: [['Records caught', `${count.perfect + count.good} of ${total}`], ['Perfect', count.perfect], ['Longest streak', bestCombo]] });
    }

    function press(lane, at = nowMs()) {
      if (done || paused || lane < 0 || lane >= lanes || down[lane]) return;
      down[lane] = true;
      const here = songMs + clamp(at - frameAt, 0, 60) * rate;
      let hit = null;
      let off = Infinity;
      for (let i = first; i < notes.length && notes[i].hitMs < here + chart.windows.good * 2 * rate; i += 1) {
        const n = notes[i];
        if (n.judged || n.lane !== lane) continue;
        const d = (here - n.hitMs) / rate;
        if (Math.abs(d) < Math.abs(off)) { off = d; hit = n; }
      }
      if (!hit || Math.abs(off) > chart.windows.good) {
        // a tap close to a record but off the beat counts; tapping an empty lane does not
        if (hit && Math.abs(off) <= chart.windows.good * 2) mistake(lane, off < 0 ? 'EARLY' : 'LATE'); else audio.click();
        return;
      }
      const perfect = Math.abs(off) <= chart.windows.perfect;
      const was = multiplier(combo);
      hit.judged = true;
      combo += 1;
      bump = 160;
      bestCombo = Math.max(bestCombo, combo);
      count[perfect ? 'perfect' : 'good'] += 1;
      const mult = multiplier(combo);
      award((perfect ? 100 : 65) * mult);
      music?.lead(true);
      if (music?.playing) audio.tap(perfect); else audio.note(hit.pitch, hit.holdMs || 260);
      const c = fever() ? GOLD : LANES[lane];
      caught[lane] = { age: 0, gold: fever() };
      rings.push({ lane, age: 0, color: c.lit });
      fx.burst(laneX(lane), hitY() - 4, perfect ? 12 : 6, { colors: [c.main, c.lit], speed: perfect ? 110 : 70, up: 40, life: 380 });
      fx.word(laneX(lane), hitY() - 32, perfect ? 'PERFECT' : off < 0 ? 'EARLY' : 'LATE', { color: perfect ? c.lit : '#b9a8ff', edge: COLORS.edge, life: 420, rise: 10 });
      if (hit.holdMs) { hit.holding = true; held[lane] = hit; }
      if (mult > was) {
        const v = view();
        fx.word(v.x + 262, v.y + 96, mult === 4 ? 'FEVER!' : `x${mult}`, { color: mult === 4 ? GOLD.main : COLORS.text, edge: COLORS.edge, scale: mult === 4 ? 3 : 2, life: 900 });
        if (mult === 4) { music?.top(true); fx.flash(GOLD.main, 260, 0.25); audio.coin(); actor.feel('star', 1800); actor.say(pickOne(GAME_QUIPS.lofi_tapper.milestone), 2200); }
        actor.hop(mult === 4 ? 120 : 70);
      }
    }

    function letGo(lane) {
      if (lane < 0 || lane >= lanes) return;
      down[lane] = false;
      const n = held[lane];
      if (!n) return;
      held[lane] = null;
      n.holding = false;
      if (songMs >= n.hitMs + n.holdMs - 220 * rate) finishHold(lane);
    }

    function finishHold(lane) {
      award(50 * multiplier(combo));
      rings.push({ lane, age: 0, color: LANES[lane].lit });
      fx.burst(laneX(lane), hitY(), 10, { colors: [LANES[lane].lit, '#ffffff'], speed: 90, up: 50, life: 420 });
    }

    /** The game follows the recording while there is one, and its own clock otherwise. */
    function keepTime(dt) {
      elapsed += dt;
      frameAt = nowMs();
      rate = getLofiClock(elapsed, chart.ramp).rate;
      songMs += dt * rate;
      if (!music || audio.getSound() !== 'all') return;
      if (!music.playing) { if (music.loaded) music.play(songMs - LOFI_TUNING.LEAD_IN_MS, rate); return; }
      music.rate(rate);
      const gap = music.position() + LOFI_TUNING.LEAD_IN_MS - songMs;
      songMs += Math.abs(gap) > 150 ? gap : gap * 0.12;
    }

    function drawBoard(g, v) {
      const [x, w, y1] = [boardX(), lanes * LANE_W, screen.H];
      const hot = fever();
      g.rect(x - 5, 0, w + 9, y1, '#06051a');
      g.rect(x - 4, 0, 3, y1, hot ? GOLD.main : '#ff5fb0');
      g.rect(x + w, 0, 3, y1, hot ? GOLD.main : '#3fe0e0');
      g.rect(x - 1, 0, w + 1, y1, '#0d0a2a');
      const px = hitY() / chart.approachMs;
      const beat = song.beatMs;
      const from = songMs - LOFI_TUNING.LEAD_IN_MS;
      for (let b = Math.max(0, Math.ceil((from - 200) / beat)); ; b += 1) {
        const y = Math.round(hitY() - (b * beat - from) * px);
        if (y < 0) break;
        g.hline(x, y, w - 1, b % 4 ? '#17123f' : '#352678');
      }
      for (let i = 1; i < lanes; i += 1) g.vline(x + i * LANE_W - 1, 0, y1, '#231a58');
      down.forEach((on, i) => { if (on) for (let k = 0; k < 5; k += 1) tint(g, x + i * LANE_W, hitY() - 24 - k * 26, LANE_W - 1, 26, LANES[i].main, 0.24 - k * 0.045); });
      g.rect(x - 1, v.y + 202, w + 1, y1, '#06051a');
      g.hline(x - 1, v.y + 203, w, hot ? GOLD.dark : '#5a3ea6');
      const sheet = pic('lofi/decks');
      if (sheet) for (let i = 0; i < lanes; i += 1) g.x.drawImage(sheet, i * LANE_W, down[i] || caught[i].age < 110 ? LANE_W : 0, LANE_W, LANE_W, x + i * LANE_W, v.y + 206, LANE_W, LANE_W);
      letters.forEach((k, i) => draw(g, laneX(i), v.y + 255, k, { color: down[i] ? '#ffffff' : LANES[i].main, edge: COLORS.edge, align: 'c' }));
    }

    function record(g, lane, y, gold, spin) {
      const sheet = pic('lofi/records');
      if (sheet) g.x.drawImage(sheet, (gold ? 4 : lane) * REC, spin * REC, REC, REC, laneX(lane) - 15, Math.round(y) - 15, REC, REC);
    }

    function drawRecords(g) {
      const px = hitY() / chart.approachMs;
      const spin = Math.floor(songMs / (song.beatMs / 2)) % 2;
      const hot = fever();
      for (let i = notes.length - 1; i >= first; i -= 1) {
        const n = notes[i];
        const y = hitY() - (n.hitMs - songMs) * px;
        if (y - n.holdMs * px > screen.H + 20 || y - n.holdMs * px < -screen.H * 2) continue;
        if (n.judged && !n.holding) continue;
        const c = hot ? GOLD : LANES[n.lane];
        const head = n.holding ? hitY() : y;
        if (n.holdMs) {
          const top = Math.max(-4, y - n.holdMs * px);
          if (head > top) {
            const [x, h] = [laneX(n.lane), head - top];
            g.rect(x - 6, top, 13, h, '#06051a');
            g.rect(x - 5, top, 11, h, n.holding ? c.main : c.dark);
            g.rect(x - 3, top, 7, h, n.holding ? c.lit : c.main);
            for (let q = Math.round(top) + ((Math.round(songMs / 40)) % 6); q < head; q += 6) g.rect(x - 1, q, 3, 2, n.holding ? '#ffffff' : c.dark);
            g.rect(x - 6, top - 2, 13, 3, c.lit);
          }
        }
        if (head > -16) record(g, n.lane, head, hot, n.holding ? Math.floor(tick / 90) % 2 : spin);
      }
      // a caught record turns on the platter for a moment
      caught.forEach((q, i) => { if (q.age < 200 && !held[i]) record(g, i, hitY(), q.gold, Math.floor(q.age / 70) % 2); });
      for (const r of rings) { const u = r.age / 260; if (u < 1) { ring(g, laneX(r.lane), hitY(), 14 + u * 14, r.color); ring(g, laneX(r.lane), hitY(), 15 + u * 14, r.color); } }
    }

    const beatPart = () => { const at = songMs - LOFI_TUNING.LEAD_IN_MS; return at < 0 ? 1 : (at % song.beatMs) / song.beatMs; };
    const kick = () => (still() ? 0 : Math.max(0, 1 - beatPart() * 2.4));

    function drawCity(g, v) {
      const [cx, cy] = [v.x + 108, v.y + 94];
      const turn = tick / (fever() ? 700 : 1800);
      for (const side of [0, Math.PI]) for (let q = -3; q <= 3; q += 1) { const a = turn + side + q * 0.05; g.x.globalAlpha = 0.24 - Math.abs(q) * 0.05; g.line(cx + Math.cos(a) * 25, cy + Math.sin(a) * 25, cx + Math.cos(a) * 51, cy + Math.sin(a) * 51, fever() ? GOLD.main : '#bffdf4'); }
      g.x.globalAlpha = 1;
      for (let i = 0; i < 28; i += 1) {
        const h = 34 + ((i * 37) % 47);
        const rows = Math.floor((h - 7) / 5);
        const lit = Math.round(clamp(0.16 + 0.3 * Math.sin(tick / 310 + i * 1.7) ** 2 + 0.24 * Math.sin(tick / 190 + i * 0.6) ** 2 + kick() * 0.3 + multiplier(combo) * 0.05, 0, 1) * rows);
        for (let r = rows - lit; r < rows; r += 1) {
          const f = 1 - r / rows;
          const col = fever() ? (f > 0.6 ? GOLD.lit : GOLD.main) : f > 0.72 ? '#ff74a8' : f > 0.45 ? '#c94bb0' : '#3fe0e0';
          for (let q = 0; q < 4; q += 1) if ((i * 5 + r * 3 + q) % 7) g.rect(v.x - 77 + i * 23 + q * 4, v.y + 208 - h + 5 + r * 5, 3, 2, col);
        }
      }
      if (combo > 1) {
        const up = still() ? 0 : Math.round(Math.max(0, bump / 160) * 3);
        draw(g, cx, cy - 11 - up, `${combo}`, { color: '#4d1a4f', edge: combo > 99 ? '#ffc0e6' : null, align: 'c', scale: 2 });
        draw(g, cx, cy + 7, 'ROW', { color: '#8b2f7a', align: 'c' });
      }
      const mult = multiplier(combo);
      if (mult > 1) {
        const [mx, my] = [cx + 40, cy - 40];
        g.circ(mx, my, 12, '#06051a');
        g.circ(mx, my, 11, mult === 4 ? GOLD.main : '#5c2a97');
        draw(g, mx, my - 3, `x${mult}`, { color: mult === 4 ? '#4d1a4f' : '#ffffff', align: 'c' });
      }
    }

    function drawBox(g, v) {
      const [x, y] = [v.x + 24, v.y + 146];
      const k = Math.round(kick() * 3);
      g.img(pic('lofi/box'), x, y);
      for (const cx of [x + 28, x + 115]) {
        const cy = y + 51;
        g.circ(cx, cy, 15 + k, '#231a58'); g.circ(cx, cy, 13 + k, '#352678'); g.circ(cx, cy, 11 + k, '#231a58'); g.circ(cx, cy, 6 + k, '#06051a'); g.circ(cx, cy, 4 + k, fever() ? GOLD.main : '#9a63e0'); g.rect(cx - 2 - k, cy - 2 - k, 2, 2, '#ffffff');
      }
      // the tape winds from one reel to the other as the song goes
      const total = chart.endless ? song.lead.length * chart.barMs : chart.endMs - LOFI_TUNING.LEAD_IN_MS;
      const at = clamp(((Math.max(0, songMs - LOFI_TUNING.LEAD_IN_MS)) % total) / total, 0, 1);
      for (const [cx, r] of [[x + 65, 6 - at * 3], [x + 79, 3 + at * 3]]) {
        const cy = y + 46;
        g.circ(cx, cy, Math.round(r), '#06051a'); g.circ(cx, cy, 2, '#ffe6dc');
        const a = songMs / 260;
        g.px(cx + Math.round(Math.cos(a) * 1.4), cy + Math.round(Math.sin(a) * 1.4), '#8b2f7a');
      }
      draw(g, x + 10, y + 19, song.name.toUpperCase(), { color: '#3fe0e0', size: 's' });
      const left = chart.endless ? `x${rate.toFixed(1)}` : `${Math.max(0, Math.ceil((chart.endMs - songMs) / 1000))}`;
      draw(g, x + 134, y + 19, left, { color: '#ffc06a', size: 's', align: 'r' });
    }

    function drawLives(g, v) {
      for (let i = 0; i < chart.maxLives; i += 1) {
        const [x, y] = [v.x + 14 + i * 15, v.y + 48];
        const on = i < lives;
        g.circ(x, y, 6, '#06051a'); g.circ(x, y, 5, on ? '#ff5fb0' : '#231a58'); g.circ(x, y, 2, on ? '#ffc0e6' : '#17123f'); g.px(x, y, '#06051a');
      }
    }

    return {
      colors: COLORS,
      ownMusic: true,
      chart,
      get state() { return { songMs, rate, combo, lives, score, count, done }; },
      press,
      letGo,
      update(dt, over) {
        tick += dt;
        bump = Math.max(0, bump - dt);
        for (const q of caught) q.age += dt;
        for (const r of rings) r.age += dt;
        while (rings.length && rings[0].age > 260) rings.shift();
        if (over || done) return;
        const before = songMs;
        keepTime(dt);
        chart.fill(songMs);
        if (chart.ramp && Math.floor((rate - 1) * 10 + 1e-6) > steps) { steps += 1; const v = view(); fx.word(v.x + 262, v.y + 70, 'FASTER!', { color: GOLD.lit, edge: COLORS.edge, scale: 2, life: 1100 }); audio.zap(); }
        for (let lane = 0; lane < lanes; lane += 1) {
          const n = held[lane];
          if (!n) continue;
          const upTo = Math.min(songMs, n.hitMs + n.holdMs);
          const tenths = Math.floor(upTo / 140) - Math.floor(Math.max(before, n.hitMs) / 140);
          if (tenths > 0) { award(15 * tenths * multiplier(combo)); fx.burst(laneX(lane), hitY() - 6, 2, { colors: [LANES[lane].lit], speed: 60, up: 50, life: 300 }); }
          if (songMs >= n.hitMs + n.holdMs) { held[lane] = null; n.holding = false; finishHold(lane); }
        }
        for (let i = first; i < notes.length && notes[i].hitMs < songMs; i += 1) {
          const n = notes[i];
          if (!n.judged && songMs - n.hitMs > chart.windows.good * rate) { n.judged = true; mistake(n.lane, 'MISS'); if (done) return; }
        }
        while (first < notes.length && notes[first].judged && !notes[first].holding) first += 1;
        if (songMs >= chart.endMs) end();
      },
      pause(on) {
        paused = on;
        frameAt = nowMs();
        if (on) { music?.stop(); down.fill(false); }
      },
      destroy() {
        music?.stop();
        actor.costume({});
      },
      pointer(type, x) {
        const lane = Math.floor((x - boardX()) / LANE_W);
        if (type === 'down') press(lane);
        if (type === 'up' || type === 'leave') for (let i = 0; i < lanes; i += 1) letGo(i);
      },
      key(type, code, e) {
        const arrow = ARROWS[lanes].indexOf(code);
        const lane = arrow >= 0 ? arrow : letters.findIndex((k) => code === `Key${k}`);
        if (lane < 0) return false;
        if (type === 'up') letGo(lane); else if (!e?.repeat) press(lane);
        return true;
      },
      draw(g) {
        const v = view();
        g.img(pic('lofi/sky'), Math.round((screen.W - 640) / 2), screen.H - 360);
        drawCity(g, v);
        drawBox(g, v);
        g.img(pic('lofi/roof'), Math.round((screen.W - 640) / 2), v.y + 190);
        actor.lookAt(laneX(1), v.y + 150);
        actor.draw(g, v.x + 412, v.y + 219, { arms: fever() && beatPart() < 0.5 ? 'up' : undefined });
        drawBoard(g, v);
        drawRecords(g);
        drawLives(g, v);
        actor.drawBubble(g, { x: v.x + 404, y: v.y + 124 }, screen.W, 1);
      },
    };
  }

  const api = { LOFI_TUNING, getLofiClock, thinNotes, pickLanes, createChart, multiplier };
  parts.lofiTapper = api;
  registerGame({ id: 'lofi_tapper', create, pictures: ['lofi/sky', 'lofi/box', 'lofi/roof', 'lofi/decks', 'lofi/records'] });
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
