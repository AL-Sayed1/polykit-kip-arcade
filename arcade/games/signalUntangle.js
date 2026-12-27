// Kip Break Arcade: Untangle Kip's Signal. A wall of old televisions, a piece of cable on each. Turn them until the
// current from the dish reaches Kip. The puzzle's rules are pure functions; create() draws and plays it.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { GAME_QUIPS, normalizeDifficulty } = parts.catalog;
  const { registerGame } = parts.registry;
  const { still, pickOne } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw } = parts.text;
  const { pool } = parts.fx;

  // TUNING (pipe-puzzle curve). Every cleared board makes the next one harder in some way: a bigger
  // grid (`sizes`, indexed by boards cleared, last one repeats) or a longer live path to untangle.
  // The clock never exceeds its starting value, and the pay-back per board shrinks as the run goes on.
  const SIGNAL_TUNING = Object.freeze({
    easy: Object.freeze({ startSec: 50, pathStep: 0.5, sizes: Object.freeze([3, 3, 4, 4, 4, 5]), bonusSec: Object.freeze({ 3: 8, 4: 13, 5: 18 }) }),
    normal: Object.freeze({ startSec: 35, pathStep: 1, sizes: Object.freeze([3, 4, 5, 5, 5, 6]), bonusSec: Object.freeze({ 3: 5, 4: 8, 5: 12, 6: 16 }) }),
    hard: Object.freeze({ startSec: 30, pathStep: 1.5, sizes: Object.freeze([4, 5, 5, 6]), bonusSec: Object.freeze({ 4: 6, 5: 9, 6: 13 }) }),
  });

  function getSignalTimeBonus(size, difficulty = 'normal', boardsCleared = 0) {
    const table = SIGNAL_TUNING[normalizeDifficulty(difficulty)].bonusSec;
    const sizes = Object.keys(table).map(Number);
    const paid = table[size] || table[size < Math.min(...sizes) ? Math.min(...sizes) : Math.max(...sizes)];
    // one second less for every two boards, never below 60% of the starting rate
    return Math.max(Math.ceil(paid * 0.6), paid - Math.floor(Math.max(0, boardsCleared) / 2));
  }

  function getCircuitGridSizeForBoard(boardsCleared = 0, difficulty = 'normal') {
    const { sizes } = SIGNAL_TUNING[normalizeDifficulty(difficulty)];
    const dim = sizes[Math.min(sizes.length - 1, Math.max(0, Math.floor(Number(boardsCleared) || 0)))];
    return { rows: dim, cols: dim };
  }

  /** Fewest tiles the live path must visit on this board. */
  function getCircuitMinPath(boardsCleared = 0, difficulty = 'normal') {
    const diff = normalizeDifficulty(difficulty);
    const { rows, cols } = getCircuitGridSizeForBoard(boardsCleared, diff);
    const base = rows <= 3 ? cols + 1 : cols + 2;
    const grown = base + Math.floor(Math.max(0, boardsCleared) * SIGNAL_TUNING[diff].pathStep);
    return Math.min(grown, Math.floor(rows * cols * 0.55));
  }

  const TILE_BASE_PORTS = {
    straight: [1, 3],
    corner: [0, 1],
    tee: [3, 0, 1],
    cross: [0, 1, 2, 3],
  };

  function rotatePorts(ports, rot) {
    const r = ((rot % 4) + 4) % 4;
    return ports.map((p) => (p + r) % 4);
  }

  function getTilePorts(tile) {
    if (!tile) return [];
    const base = TILE_BASE_PORTS[tile.type] || TILE_BASE_PORTS.corner;
    return rotatePorts(base, tile.rot || 0);
  }

  function matchTileShape(dirsSet) {
    const dirs = Array.from(dirsSet).sort((a, b) => a - b);
    if (dirs.length >= 4) return { type: 'cross', rot: 0 };
    if (dirs.length === 3) {
      for (let r = 0; r < 4; r++) {
        const rp = rotatePorts(TILE_BASE_PORTS.tee, r).sort((a, b) => a - b);
        if (rp[0] === dirs[0] && rp[1] === dirs[1] && rp[2] === dirs[2]) {
          return { type: 'tee', rot: r };
        }
      }
    }
    if (dirs.length === 2) {
      if ((dirs[0] + 2) % 4 === dirs[1]) {
        return { type: 'straight', rot: dirs[0] === 0 ? 1 : 0 };
      }
      for (let r = 0; r < 4; r++) {
        const rp = rotatePorts(TILE_BASE_PORTS.corner, r).sort((a, b) => a - b);
        if (rp[0] === dirs[0] && rp[1] === dirs[1]) {
          return { type: 'corner', rot: r };
        }
      }
    }
    const only = dirs[0] ?? 1;
    return { type: 'straight', rot: only === 0 || only === 2 ? 1 : 0 };
  }

  function evaluateCircuitPower(grid) {
    const rows = grid.length;
    const cols = rows ? grid[0].length : 0;
    const startR = Math.floor(rows / 2);
    const startC = 0;
    const endR = Math.floor(rows / 2);
    const endC = cols - 1;
    const poweredCells = new Set();

    if (!rows || !cols) return { poweredCells, solved: false };
    const startPorts = getTilePorts(grid[startR][startC]);
    if (!startPorts.includes(3)) {
      return { poweredCells, solved: false };
    }

    const queue = [[startR, startC]];
    poweredCells.add(`${startR},${startC}`);
    const deltas = [
      [-1, 0, 2],
      [0, 1, 3],
      [1, 0, 0],
      [0, -1, 1],
    ];

    while (queue.length) {
      const [r, c] = queue.shift();
      const ports = getTilePorts(grid[r][c]);
      for (const p of ports) {
        const [dr, dc, opp] = deltas[p];
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        const key = `${nr},${nc}`;
        if (poweredCells.has(key)) continue;
        const nPorts = getTilePorts(grid[nr][nc]);
        if (nPorts.includes(opp)) {
          poweredCells.add(key);
          queue.push([nr, nc]);
        }
      }
    }

    const endPorts = getTilePorts(grid[endR][endC]);
    const solved = poweredCells.has(`${endR},${endC}`) && endPorts.includes(1);
    return { poweredCells, solved };
  }

  function generateCircuitPuzzle(rows = 5, cols = 5, rng = Math.random, minPath = 0) {
    const midR = Math.floor(rows / 2);
    const floorLen = rows <= 3 ? cols + 1 : cols + 2;
    let path = null;
    for (let attempt = 0; attempt < 200 && !path; attempt++) {
      // a long target that keeps failing is relaxed, and each search is capped so it cannot stall
      const minLen = Math.max(floorLen, (minPath || floorLen) - Math.floor(attempt / 40));
      let budget = 1500;
      const visited = new Set([`${midR},0`]);
      const curPath = [[midR, 0]];
      const walk = (r, c) => {
        if (--budget < 0) return false;
        if (r === midR && c === cols - 1) return curPath.length >= minLen;
        const dirs = [
          [r, c + 1],
          [r - 1, c],
          [r + 1, c],
          [r, c - 1],
        ];
        for (let i = dirs.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          const tmp = dirs[i];
          dirs[i] = dirs[j];
          dirs[j] = tmp;
        }
        for (const [nr, nc] of dirs) {
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          const k = `${nr},${nc}`;
          if (visited.has(k)) continue;
          visited.add(k);
          curPath.push([nr, nc]);
          if (walk(nr, nc)) return true;
          curPath.pop();
          visited.delete(k);
        }
        return false;
      };
      if (walk(midR, 0)) path = curPath;
    }
    if (!path) {
      path = [];
      for (let c = 0; c < cols; c++) path.push([midR, c]);
    }

    const conns = Array.from({ length: rows }, () => Array.from({ length: cols }, () => new Set()));
    conns[midR][0].add(3);
    conns[midR][cols - 1].add(1);

    const dirBetween = (r1, c1, r2, c2) => {
      if (r2 === r1 - 1) return [0, 2];
      if (c2 === c1 + 1) return [1, 3];
      if (r2 === r1 + 1) return [2, 0];
      return [3, 1];
    };

    for (let i = 0; i < path.length - 1; i++) {
      const [r1, c1] = path[i];
      const [r2, c2] = path[i + 1];
      const [d1, d2] = dirBetween(r1, c1, r2, c2);
      conns[r1][c1].add(d1);
      conns[r2][c2].add(d2);
    }

    const pathSet = new Set(path.map(([r, c]) => `${r},${c}`));
    const fillerTypes = ['corner', 'straight', 'tee', 'corner'];

    const grid = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (__, c) => {
        if (pathSet.has(`${r},${c}`)) {
          const shape = matchTileShape(conns[r][c]);
          const offset = 1 + Math.floor(rng() * 3);
          return {
            type: shape.type,
            rot: (shape.rot + offset) % 4,
            solvedRot: shape.rot,
            onPath: true,
          };
        }
        const fType = fillerTypes[Math.floor(rng() * fillerTypes.length)];
        return {
          type: fType,
          rot: Math.floor(rng() * 4),
          solvedRot: 0,
          onPath: false,
        };
      })
    );

    if (evaluateCircuitPower(grid).solved) {
      grid[midR][0].rot = (grid[midR][0].rot + 1) % 4;
    }
    return grid;
  }

  /** The ways out of a set, round from the top: 0 up, 1 right, 2 down, 3 left. */
  const STEPS = [[-1, 0], [0, 1], [1, 0], [0, -1]];

  /** Follows the current from the dish: Map of 'row,col' to { from: the side it came in, step: how far along, outs: sides it left by }. */
  function traceSignal(grid) {
    const mid = Math.floor(grid.length / 2);
    const flow = new Map();
    if (!grid.length || !getTilePorts(grid[mid][0]).includes(3)) return flow;
    flow.set(`${mid},0`, { r: mid, c: 0, from: 3, step: 0, outs: [] });
    for (const at of flow.values()) {
      for (const p of getTilePorts(grid[at.r][at.c])) {
        const [r, c] = [at.r + STEPS[p][0], at.c + STEPS[p][1]];
        const back = (p + 2) % 4;
        if (p === at.from || !grid[r]?.[c] || !getTilePorts(grid[r][c]).includes(back)) continue;
        at.outs.push(p);
        if (!flow.has(`${r},${c}`)) flow.set(`${r},${c}`, { r, c, from: back, step: at.step + 1, outs: [] });
      }
    }
    return flow;
  }

  /**
   * What makes one wall differ from the next. Some sets on the way become junctions, so spare sets can be lit for points;
   * from the third wall some are bolted down (the ones on the way already right). Returns the grid, never solved.
   */
  function dressWall(grid, boards, rng = Math.random) {
    const size = grid.length;
    const cells = grid.flatMap((row, r) => row.map((tile, c) => ({ tile, r, c })));
    const mix = (list) => { for (let i = list.length - 1; i > 0; i -= 1) { const j = Math.floor(rng() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
    const way = mix(cells.filter(({ tile }) => tile.onPath && (tile.type === 'straight' || tile.type === 'corner')));
    for (const { tile } of way.splice(0, Math.round(way.length / 4))) {
      const need = rotatePorts(TILE_BASE_PORTS[tile.type], tile.solvedRot);
      const fits = [0, 1, 2, 3].filter((q) => need.every((p) => rotatePorts(TILE_BASE_PORTS.tee, q).includes(p)));
      tile.type = 'tee';
      tile.solvedRot = fits[Math.floor(rng() * fits.length)];
      tile.rot = (tile.solvedRot + 1 + Math.floor(rng() * 3)) % 4;
    }
    if (boards >= 2) {
      const n = Math.min(size - 1, 1 + Math.floor(boards / 2));
      for (const { tile } of way.splice(0, n)) { tile.rot = tile.solvedRot; tile.bolted = true; }
      for (const { tile } of mix(cells.filter((q) => !q.tile.onPath)).slice(0, n)) tile.bolted = true;
    }
    while (evaluateCircuitPower(grid).solved) { const loose = cells.filter(({ tile }) => !tile.bolted); const { tile } = loose[Math.floor(rng() * loose.length)]; tile.rot = (tile.rot + 1) % 4; }
    return grid;
  }

  /** From this wall on (walls cleared so far), lightning turns sets round. */
  const STORM_FROM = Object.freeze({ easy: 7, normal: 5, hard: 3 });

  /** Points for a wall: its size, every set that is lit, and the seconds left. Playing blind doubles it. */
  const wallPoints = ({ size, lit, seconds, storm = false, blind = false }) => (40 + size * 10 + lit * 10 + Math.floor(seconds) + (storm ? 40 : 0)) * (blind ? 2 : 1);

  // ---------------------------------------------------------------- the game
  const COLORS = { text: '#d2ffdf', hot: '#8df0b8', dim: '#4fbf95', edge: '#030909', bar: '#176a58' };
  const SET = 36; // px, one set on the wall
  const LIVE = { amber: { row: 2, lit: 5, glow: '#f08a2c', pip: '#fff3c4' }, mint: { row: 3, lit: 6, glow: '#2fae84', pip: '#ffffff' } };
  const TYPES = ['straight', 'corner', 'tee', 'cross'];
  const TURN_MS = 90;
  const PULSE_MS = 46; // the current's time across one set, once the way is open
  const WARN_MS = 1300; // how long a set crackles before lightning turns it

  function create({ screen, actor, audio, prefs = {}, fx, onScore, onFinish, rng = Math.random }) {
    const diff = normalizeDifficulty(prefs.difficulty);
    const blind = prefs.powerGlow === 'off';
    const live = LIVE[prefs.phosphorTheme] || LIVE.amber;
    const full = SIGNAL_TUNING[diff].startSec;
    const view = () => ({ x: Math.round((screen.W - 480) / 2), y: screen.H - 270 });
    let boards = 0;
    let lit = 0;
    let seconds = full;
    let score = 0;
    let now = 0;
    let phase = 'in'; // 'in': the wall drops into place, 'play', 'pulse': the current runs to Kip, 'out'
    let age = 0;
    let grid = null;
    let flow = new Map();
    let last = 0; // the furthest step, for the pulse
    let done = false;
    let storm = null; // { r, c, t } a set about to be hit
    let stormIn = 0;
    let bolt = null;
    let cursor = { r: 0, c: 0, shown: false };
    let fuzz = 0;

    const board = () => { const v = view(); const n = grid.length * SET; return { x: v.x + 206 - n / 2, y: Math.round(v.y + 138 - n / 2), n, size: grid.length }; };
    const stormy = () => boards >= STORM_FROM[diff];

    function newWall() {
      const { rows, cols } = getCircuitGridSizeForBoard(boards, diff);
      grid = dressWall(generateCircuitPuzzle(rows, cols, rng, getCircuitMinPath(boards, diff)), boards, rng);
      for (const row of grid) for (const tile of row) { tile.turn = 0; tile.body = Math.floor(rng() * 4); }
      flow = traceSignal(grid);
      cursor = { r: Math.floor(rows / 2), c: 0, shown: cursor.shown };
      storm = null;
      stormIn = 7000;
      phase = 'in';
      age = 0;
      if (boards === 2) fx.word(view().x + 206, view().y + 128, 'SOME ARE BOLTED DOWN', { color: COLORS.hot, edge: COLORS.edge, life: 2000 });
      if (boards === STORM_FROM[diff]) fx.word(view().x + 206, view().y + 128, 'STORM WARNING', { color: '#ff8f7a', edge: COLORS.edge, scale: 2, life: 2200 });
    }
    newWall();

    function check() {
      flow = traceSignal(grid);
      if (!evaluateCircuitPower(grid).solved) return;
      const mid = Math.floor(grid.length / 2);
      last = flow.get(`${mid},${grid.length - 1}`).step;
      phase = 'pulse';
      age = 0;
      storm = null;
    }

    function turn(r, c, by) {
      const tile = grid[r]?.[c];
      if (!tile || phase !== 'play' || done) return;
      cursor.r = r;
      cursor.c = c;
      if (tile.bolted) { audio.miss(); tile.shake = 240; return; }
      tile.rot = (tile.rot + by + 4) % 4;
      tile.turn -= by; // the picture still stands where it was, and swings round
      if (storm?.r === r && storm.c === c) storm = null;
      const before = flow.size;
      check();
      if (!blind && flow.size > before) audio.collect(Math.min(9, flow.size)); else audio.click();
    }

    function solved() {
      const v = view();
      const b = board();
      lit += flow.size;
      const got = wallPoints({ size: b.size, lit: flow.size, seconds, storm: stormy(), blind });
      const bonus = getSignalTimeBonus(b.size, diff, boards);
      boards += 1;
      score += got;
      seconds = Math.min(full, seconds + bonus);
      onScore(score);
      audio.win();
      actor.feel('joy', 1500);
      actor.hop(110);
      if (boards % 2) actor.say(pickOne(GAME_QUIPS.signal_untangle.milestone), 2200);
      fx.word(v.x + 206, b.y + b.n / 2 - 14, `+${got}`, { color: '#fff3c4', edge: COLORS.edge, scale: 3, life: 1100 });
      fx.word(v.x + 206, b.y + b.n / 2 + 14, `${flow.size} SETS LIT   +${bonus} SECONDS`, { color: COLORS.hot, edge: COLORS.edge, life: 1100 });
      fx.burst(v.x + 396, v.y + 176, 26, { colors: [live.pip, live.glow, COLORS.hot], speed: 110, up: 40, life: 700 });
      phase = 'out';
      age = 0;
    }

    function weather(dt) {
      if (bolt && (bolt.age += dt) > 240) bolt = null;
      if (!stormy() || phase !== 'play') return;
      if (!storm) {
        stormIn -= dt;
        if (stormIn > 0) return;
        const loose = [];
        grid.forEach((row, r) => row.forEach((tile, c) => { if (!tile.bolted && !(r === cursor.r && c === cursor.c)) loose.push([r, c]); }));
        const [r, c] = loose[Math.floor(rng() * loose.length)];
        storm = { r, c, t: 0 };
        return;
      }
      storm.t += dt;
      if (storm.t < WARN_MS) return;
      const { r, c } = storm;
      const tile = grid[r][c];
      const b = board();
      const by = 1 + Math.floor(rng() * 3);
      tile.rot = (tile.rot + by) % 4;
      tile.turn -= by;
      const [x, y] = [b.x + (c + 0.5) * SET, b.y + (r + 0.5) * SET];
      const pts = [[x, y]];
      while (pts.at(-1)[1] > -10) pts.push([pts.at(-1)[0] + (rng() - 0.5) * 30, pts.at(-1)[1] - 8 - rng() * 14]);
      bolt = { pts, age: 0 };
      fx.flash('#d2ffdf', 200, 0.45);
      fx.shake(2.5);
      fx.burst(x, y, 16, { colors: ['#ffffff', '#8df0b8'], speed: 120, life: 420 });
      audio.thunder();
      storm = null;
      stormIn = Math.max(4200, 8500 - boards * 350);
      check();
    }

    /** A point on the cable in a set, u from 0 at the side it comes in to 1 at the side it leaves by. */
    function along(from, to, u) {
      const side = [[18, 0], [36, 18], [18, 36], [0, 18]];
      if ((from + 2) % 4 === to || from === to) { const [a, b] = [side[from], side[to]]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      const [a, b] = [side[from], side[to]];
      const corner = [a[0] === 18 ? b[0] : a[0], a[1] === 18 ? b[1] : a[1]];
      const from0 = Math.atan2(a[1] - corner[1], a[0] - corner[0]);
      let span = Math.atan2(b[1] - corner[1], b[0] - corner[0]) - from0;
      if (span > Math.PI) span -= Math.PI * 2;
      if (span < -Math.PI) span += Math.PI * 2;
      return [corner[0] + Math.cos(from0 + span * u) * 18, corner[1] + Math.sin(from0 + span * u) * 18];
    }

    function drawSet(g, sheet, b, r, c) {
      const tile = grid[r][c];
      let x = b.x + c * SET;
      let y = b.y + r * SET;
      if (phase === 'in') { const u = Math.min(1, Math.max(0, (age - (r + c) * 26) / 260)); y -= Math.round((1 - u) ** 2 * 300); }
      if (phase === 'out' && age > 620) y += Math.round(((Math.max(0, age - 620 - (b.size - r + c) * 14)) / 300) ** 2 * 260);
      if (tile.shake > 0) x += Math.round(Math.sin(tile.shake / 18) * 2);
      const at = flow.get(`${r},${c}`);
      const on = at && (phase === 'pulse' ? age > at.step * PULSE_MS || !blind : phase === 'out' || !blind) && phase !== 'in';
      const cell = (i, j, dx, dy) => g.x.drawImage(sheet, i * SET, j * SET, SET, SET, dx, dy, SET, SET);
      cell(tile.body, 0, x, y);
      if (on) cell(live.lit, 0, x, y);
      const crackle = storm?.r === r && storm.c === c;
      if (crackle) for (let i = 0; i < 40; i += 1) g.px(x + 7 + Math.floor(Math.random() * 22), y + 7 + Math.floor(Math.random() * 22), i % 3 ? '#8df0b8' : '#ffffff');
      g.x.save();
      g.x.translate(x + 18, y + 18);
      g.x.rotate(((tile.rot + tile.turn) * Math.PI) / 2);
      cell(TYPES.indexOf(tile.type), on ? live.row : 1, -18, -18);
      g.x.restore();
      if (on && Math.abs(tile.turn) < 0.05) {
        const outs = at.outs.length ? at.outs : [(at.from + 2) % 4];
        const many = getTilePorts(tile).length > 2;
        for (const to of outs) for (const k of [0, 0.5]) {
          const u = still() ? k + 0.25 : (now / 620 + at.step + k) % 1;
          const [px, py] = many ? along(at.from, (at.from + 2) % 4, Math.min(u, 0.5)) : along(at.from, to, u);
          const [qx, qy] = many && u > 0.5 ? along((to + 2) % 4, to, u) : [px, py];
          g.rect(x + qx - 1, y + qy - 1, 2, 2, live.pip);
        }
      }
      if (tile.bolted) cell(4, 0, x, y);
      if (crackle && Math.floor(storm.t / 90) % 2) { g.hline(x, y, SET, '#ff8f7a'); g.hline(x, y + SET - 1, SET, '#ff8f7a'); g.vline(x, y, SET, '#ff8f7a'); g.vline(x + SET - 1, y, SET, '#ff8f7a'); }
    }

    function frame(g, b) {
      const v = view();
      const ground = v.y + 232;
      for (const x of [b.x + 4, b.x + b.n - 9]) { g.rect(x - 1, b.y, 8, Math.max(0, ground - b.y), '#030909'); g.rect(x, b.y, 5, Math.max(0, ground - b.y), '#4a3018'); g.vline(x, b.y, Math.max(0, ground - b.y), '#6d4a22'); }
      g.rr(b.x - 5, b.y - 5, b.n + 10, b.n + 10, 4, '#030909');
      g.rr(b.x - 4, b.y - 4, b.n + 8, b.n + 8, 3, '#4a3018');
      g.hline(b.x - 2, b.y - 4, b.n + 4, '#c98a3a');
      g.rect(b.x - 1, b.y - 1, b.n + 2, b.n + 2, '#030909');
    }

    /** A cable that hangs from one point to another. */
    function wire(g, x0, y0, x1, y1, sag, on) {
      const n = 16;
      const at = (i) => { const u = i / n; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag]; };
      for (const [w, col] of [[7, '#030909'], [5, on ? '#7a3b10' : '#33424a'], [3, on ? live.glow : '#4c6069'], [1, on ? live.pip : '#6d868c']]) for (let i = 0; i < n; i += 1) g.line(...at(i), ...at(i + 1), col, w);
      if (on && !still()) for (let k = 0; k < 3; k += 1) { const [x, y] = at(((now / 620 + k) % 3) / 3 * n); g.rect(x - 1, y - 1, 3, 3, live.pip); }
    }

    function clock(g) {
      const v = view();
      const [x, y, w] = [v.x + 146, v.y + 10, 120];
      const low = seconds <= 10 && !done;
      const hot = low && Math.floor(now / 220) % 2 ? '#ffffff' : low ? '#ff8f7a' : COLORS.hot;
      g.rr(x - 2, y - 2, w + 4, 10, 3, '#030909');
      g.rr(x - 1, y - 1, w + 2, 8, 2, '#0f4a3f');
      const fill = Math.round((w - 2) * (seconds / full));
      if (fill > 0) { g.rect(x + 1, y + 1, fill, 4, low ? '#ff6a5a' : '#239276'); g.hline(x + 1, y + 1, fill, low ? '#ffb8a8' : '#8df0b8'); }
      draw(g, x + w + 7, low ? y - 4 : y, `${Math.ceil(seconds)}`, { color: hot, edge: COLORS.edge, scale: low ? 2 : 1 });
    }

    return {
      colors: COLORS,
      get state() { return { boards, lit, seconds, score, grid, phase, flow }; },
      turn,
      pace: () => (seconds <= 10 ? 1.16 : 1 + Math.min(0.1, boards * 0.015)),
      hudNote: () => `CHANNEL ${boards + 1}`,
      update(dt, over) {
        now += dt;
        age += dt;
        for (const row of grid) for (const tile of row) { if (tile.turn) { const by = dt / TURN_MS; tile.turn = Math.abs(tile.turn) <= by ? 0 : tile.turn - Math.sign(tile.turn) * by * Math.max(1, Math.abs(tile.turn)); } if (tile.shake > 0) tile.shake -= dt; }
        weather(dt);
        // Kip's picture: snow until the current is near, clear once it arrives
        fuzz -= dt;
        if (phase !== 'pulse' && phase !== 'out' && fuzz <= 0) {
          const near = blind ? 0 : Math.max(0, ...[...flow.values()].map((q) => q.c + 1)) / grid.length;
          actor.static(520 * (1 - near * 0.72));
          fuzz = 520;
        }
        if (over || done) return;
        if (phase === 'in' && age > 300 + grid.length * 52) { phase = 'play'; check(); }
        if (phase === 'pulse') {
          const step = Math.floor(age / PULSE_MS);
          if (step !== Math.floor((age - dt) / PULSE_MS) && step <= last) audio.tally(step * 2);
          if (age > (last + 2) * PULSE_MS) solved();
          return;
        }
        if (phase === 'out') { if (age > 1150) newWall(); return; }
        if (phase !== 'play') return;
        const before = Math.ceil(seconds);
        seconds = Math.max(0, seconds - dt / 1000);
        if (seconds <= 10 && Math.ceil(seconds) !== before && seconds > 0) audio.step(Math.ceil(seconds));
        if (seconds <= 0) {
          done = true;
          audio.lose();
          actor.static(900);
          onFinish(score, { title: boards >= 6 ? 'Prime time' : boards >= 3 ? 'Good reception' : 'Off the air', happy: boards >= 3, rows: [['Channels tuned', boards], ['Sets lit', lit], ['Biggest wall', `${boards ? getCircuitGridSizeForBoard(boards - 1, diff).rows : 0} by ${boards ? getCircuitGridSizeForBoard(boards - 1, diff).cols : 0}`]] });
        }
      },
      pointer(type, x, y, e) {
        const b = board();
        const [c, r] = [Math.floor((x - b.x) / SET), Math.floor((y - b.y) / SET)];
        const on = c >= 0 && r >= 0 && c < b.size && r < b.size;
        if (type === 'move') { cursor.shown = on; if (on) { cursor.r = r; cursor.c = c; } }
        if (type === 'leave') cursor.shown = false;
        if (type === 'down' && on) turn(r, c, e?.button === 2 ? -1 : 1);
      },
      key(type, code) {
        const go = { ArrowUp: [-1, 0], KeyW: [-1, 0], ArrowDown: [1, 0], KeyS: [1, 0], ArrowLeft: [0, -1], KeyA: [0, -1], ArrowRight: [0, 1], KeyD: [0, 1] }[code];
        const by = { Space: 1, Enter: 1, KeyE: 1, KeyX: -1, KeyQ: -1 }[code];
        if (!go && !by) return false;
        if (type !== 'down') return true;
        const n = grid.length;
        cursor.shown = true;
        if (go) { cursor.r = (cursor.r + go[0] + n) % n; cursor.c = (cursor.c + go[1] + n) % n; audio.move(); } else turn(cursor.r, cursor.c, by);
        return true;
      },
      draw(g) {
        const v = view();
        const b = board();
        const sheet = pic('signal/sets');
        g.img(pic('title/signal_sky'), Math.round((screen.W - 640) / 2), screen.H - 360);
        if (bolt && (bolt.age < 80 || bolt.age > 130)) for (const [w, col] of [[5, '#239276'], [3, '#8df0b8'], [1, '#ffffff']]) for (let i = 0; i < bolt.pts.length - 1; i += 1) g.line(...bolt.pts[i], ...bolt.pts[i + 1], col, w);
        g.img(pic('signal/dish'), v.x + 4, v.y + 72);
        g.img(pic('signal/ground'), Math.round((screen.W - 640) / 2), v.y + 160);
        const rowY = b.y + (Math.floor(b.size / 2) + 0.5) * SET;
        const settled = phase !== 'in' && !(phase === 'out' && age > 620);
        const arrived = phase === 'out' && age < 1000;
        frame(g, b);
        wire(g, v.x + 58, v.y + 222, b.x - 3, rowY, 10, true);
        wire(g, b.x + b.n + 3, rowY, v.x + 366, v.y + 196, 8, arrived);
        if (arrived) pool(g, v.x + 400, v.y + 176, 62, live.glow, 0.08, 4);
        if (sheet) for (let r = 0; r < b.size; r += 1) for (let c = 0; c < b.size; c += 1) drawSet(g, sheet, b, r, c);
        if (cursor.shown && settled && phase === 'play' && !done) {
          const [x, y] = [b.x + cursor.c * SET, b.y + cursor.r * SET];
          const q = Math.floor(now / 300) % 2;
          for (const [cx, cy, sx, sy] of [[x - q, y - q, 1, 1], [x + SET - 1 + q, y - q, -1, 1], [x - q, y + SET - 1 + q, 1, -1], [x + SET - 1 + q, y + SET - 1 + q, -1, -1]]) { for (const [w, col] of [[3, '#030909'], [1, '#ffffff']]) { g.line(cx, cy, cx + sx * 8, cy, col, w); g.line(cx, cy, cx, cy + sy * 8, col, w); } }
        }
        actor.lookAt(b.x + (cursor.c + 0.5) * SET, b.y + (cursor.r + 0.5) * SET);
        actor.draw(g, v.x + 404, v.y + 230, { arms: arrived ? 'up' : undefined });
        clock(g);
        if (boards === 0 && phase === 'play' && now < 9000) draw(g, v.x + 206, v.y + 246, 'TURN THE SETS. BRING THE CURRENT TO KIP.', { color: COLORS.hot, edge: COLORS.edge, align: 'c' });
        actor.drawBubble(g, { x: v.x + 392, y: v.y + 134 }, screen.W, 1);
      },
    };
  }

  registerGame({ id: 'signal_untangle', create, pictures: ['title/signal_sky', 'signal/sets', 'signal/dish', 'signal/ground'] });

  const api = {
    SIGNAL_TUNING,
    STORM_FROM,
    getSignalTimeBonus,
    getCircuitGridSizeForBoard,
    getCircuitMinPath,
    generateCircuitPuzzle,
    evaluateCircuitPower,
    traceSignal,
    dressWall,
    wallPoints,
  };
  parts.signalUntangle = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
