// Bounce Back: how the play screen is painted. It is told what stands on the board and what is going on, and keeps only
// what moves by itself: lights coming on, things that wobble, numbers that count up. The rules are in bounceRules.js.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp, canvas } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width, wrap } = parts.text;
  const { pool, ring } = parts.fx;
  const { SPOTS, SPARK, BOARD, SPEAKER, SPEAKER_PLUS, FAN, FAN_PLUS, BESIDE, AROUND, DEAD_ROW, FUSES, GADGET_IDS, TOOL_IDS, FIRST_BOSSES, FINAL_BOSSES, PULL, WALK, isGadget, isCard, isTool, isFairy } = parts.bounceRules;

  const PICTURES = ['sky', 'city', 'citylit', 'wall', 'roof', 'meter', 'fuse', 'pegs', 'gadgets', 'launcher', 'spark', 'houses', 'tape', 'mat', 'warning', 'large', 'tools', 'toolbox', 'bosses', 'states', 'badges', 'shades', 'finals', 'finalshades', 'finalbadges', 'covers', 'stand'].map((n) => `bounce/${n}`);
  const COLORS = { text: '#fff3c4', hot: '#ffb340', dim: '#7496ab', edge: '#040811', bar: '#304e67', good: '#45ceb4', bad: '#d9483c' };
  const PEG_AT = { plain: 0, card: 1, gold: 2, dead: 3, fairy0: 4, fairy1: 5, fairy2: 6 };
  const FAIRY = ['#d064b8', '#ffb340', '#45ceb4'];
  const CELL = 20;
  const GAD = 28;
  const LAUNCH = { w: 52, h: 34, x: 26, y: 8, turns: 25, reach: 19 };
  const CITY_X = -80;
  const HOLD = { plain: 150, gadget: 620, dead: 420 }; // ms a thing keeps its working picture
  const TUBE = { x: 11, y: 31, w: 8, h: 65 };
  // cell: how large its picture is, the last three's larger. gone: how long it takes to leave.
  const FOE = {
    cell: 60, final: 84, hop: 520, gone: 1000, slowly: 1700,
    glow: { raccoon: '#ee8130', fridge: '#7ab4d0', moth: '#d064b8', moon: '#fff3c4', sheep: '#bfe4ef', kip: '#ee8130' },
    bar: { moon: 45, sheep: 42 }, // how far over its middle its strength is shown
  };
  const COVER = 32; // what lies over a thing that a boss has put out
  const COVERS = { fridge: 0, sheep: 1, kip: 4 };
  const ORBIT = { x: 45, y: 13, ms: 820 };
  const STAND = { w: 64, h: 48, plug: [18, 9] }; // what runs the launcher while Kip is under the wall
  const BADGE = 13;
  const BIG = 64;
  const TOOL = 18; // a small tool in the toolbox

  /** A small mark: 0 a better appliance, 1 to 3 the first bosses' faces, 4 a claw, 5 an arrow. */
  function drawBadge(g, i, x, y) { const img = pic('bounce/badges'); if (img) g.x.drawImage(img, i * BADGE, 0, BADGE, BADGE, Math.round(x), Math.round(y), BADGE, BADGE); }
  /** A boss's face, as small as a mark. */
  function drawFace(g, id, x, y) {
    const i = FINAL_BOSSES.indexOf(id);
    if (i < 0) { drawBadge(g, 1 + FIRST_BOSSES.indexOf(id), x, y); return; }
    const img = pic('bounce/finalbadges');
    if (img) g.x.drawImage(img, i * BADGE, 0, BADGE, BADGE, Math.round(x), Math.round(y), BADGE, BADGE);
  }
  const dark = new Map();
  /** The same picture without its light. */
  function unlit(name) {
    const img = pic(name);
    if (!img || dark.has(name)) return dark.get(name) || null;
    const c = canvas(img.width, img.height);
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.globalAlpha = 0.58;
    x.fillStyle = '#0a1526';
    x.fillRect(0, 0, c.width, c.height);
    dark.set(name, c);
    return c;
  }
  /** What a boss (`by`) has put out: frozen, eaten, asleep in a dream, or unplugged. */
  function drawOut(g, kind, x, y, { by, i = 0, t = 0 }) {
    const [px, py] = [Math.round(x), Math.round(y)];
    if (isCard(kind) && ['fridge', 'moth'].includes(by)) {
      const img = pic('bounce/states');
      if (img) g.x.drawImage(img, ((by === 'fridge' ? 0 : 2) + (kind === 'gold' ? 1 : 0)) * CELL, 0, CELL, CELL, px - 10, py - 10, CELL, CELL);
      return;
    }
    const big = isGadget(kind);
    const img = unlit(big ? 'bounce/gadgets' : 'bounce/pegs');
    const c = big ? GAD : CELL;
    if (img) g.x.drawImage(img, (big ? GADGET_IDS.indexOf(kind) : PEG_AT[kind]) * c, 0, c, c, px - c / 2, py - c / 2, c, c);
    const cover = pic('bounce/covers');
    if (!cover || !(by in COVERS)) return;
    const float = by === 'sheep' && !still() ? Math.round(Math.sin(t / 420 + i * 2) * 1.4) : 0;
    g.x.drawImage(cover, (COVERS[by] + (by === 'sheep' ? i % 3 : 0)) * COVER, 0, COVER, COVER, px - COVER / 2, py - COVER / 2 + float, COVER, COVER);
  }
  /** A bulb, a bolt or an appliance with its middle at x, y. */
  function drawThing(g, kind, x, y, working = false) {
    const big = isGadget(kind);
    const [img, c, i] = big ? [pic('bounce/gadgets'), GAD, GADGET_IDS.indexOf(kind)] : [pic('bounce/pegs'), CELL, PEG_AT[kind]];
    if (img) g.x.drawImage(img, i * c, working ? c : 0, c, c, Math.round(x) - c / 2, Math.round(y) - c / 2, c, c);
  }
  /** A tool as it lies in the toolbox, 18 x 18. */
  function drawTool(g, id, x, y) { const img = pic('bounce/toolbox'); if (img) g.x.drawImage(img, TOOL_IDS.indexOf(id) * TOOL, 0, TOOL, TOOL, Math.round(x), Math.round(y), TOOL, TOOL); }
  /** An appliance or a tool seen from close by, 64 x 64. */
  function drawLarge(g, id, x, y, working) { const [img, i] = isTool(id) ? [pic('bounce/tools'), TOOL_IDS.indexOf(id)] : [pic('bounce/large'), GADGET_IDS.indexOf(id)]; if (img) g.x.drawImage(img, i * BIG, working ? BIG : 0, BIG, BIG, Math.round(x), Math.round(y), BIG, BIG); }
  /** A boss with its middle at x, y. frame: 0 calm, 1 blinking, 2 at its trick, 3 hit. Kip is not among them: he is there himself. */
  function drawBoss(g, id, x, y, frame = 0) { const last = FINAL_BOSSES.includes(id); const img = pic(last ? 'bounce/finals' : 'bounce/bosses'); const c = last ? FOE.final : FOE.cell; if (img && id !== 'kip') g.x.drawImage(img, frame * c, (last ? FINAL_BOSSES : FIRST_BOSSES).indexOf(id) * c, c, c, Math.round(x) - c / 2, Math.round(y) - c / 2, c, c); }

  /** Where things are on this screen: everything of the scene hangs on the middle 480 and on the bottom edge. */
  function layout({ W, H }) {
    const x = Math.round((W - 480) / 2);
    const y = H - 270;
    return { x, y, W, H, board: { x: x + 84, y: y + 30 }, meter: { x: x + 1, y: y + 72 }, kip: { x: x + 436, y: y + 258 }, wall: { x: x + 74, y }, post: { x: x + 388, y: y + 40 } };
  }

  /** skyline: the city this night lights up (skyline.js). */
  function createBounceView({ skyline }) {
    let clock = 0;
    const hits = SPOTS.map(() => ({ age: 9999, lit: false, dx: 0, dy: 0 }));
    const drops = SPOTS.map(() => 9999); // ms since something was put there; below 0 it is still to come
    const before = SPOTS.map(() => 'plain'); // what is there until then
    const trails = new Map();
    let matAt = null; // { x, age }: where the mattress saved a spark
    const shown = { power: 0, need: 0, combo: 1, comboAge: 9999, shot: 0, shotAge: 9999 };
    const fuses = Array.from({ length: FUSES + 1 }, () => ({ age: 9999 })); // one more for a spare fuse
    let recoil = 0;
    let charge = null; // a spark on its way along the cable: 0 to 1
    let foe = null; // the boss on the wall: { id, x, y, from, hop, state, age, ms, gone }
    let onStand = false; // whether the cable starts at Kip's stand-in and not at himself
    const carried = []; // things on their way to or from a boss: { kind, from, to, age, ms }

    // ---------------------------------------------------------------- the city
    function drawCity(g, at) {
      g.rect(0, 0, at.W, at.H, '#0e2039');
      g.img(pic('bounce/sky'), at.x + CITY_X, 0);
      skyline.draw(g, at.x + CITY_X, 0);
    }

    // ---------------------------------------------------------------- the board
    function drawWall(g, at) { g.img(pic('bounce/wall'), at.wall.x, at.wall.y); }

    /** The things a rule draws over the whole wall: tape on a dead row, the wind, a speaker's reach, a cord's wires, the moon's pull. */
    function drawFields(g, at, { board, out = new Set(), twist, flying, plus = new Set() }) {
      const pull = plus.has('speaker') ? SPEAKER_PLUS : SPEAKER;
      const blow = plus.has('fan') ? FAN_PLUS : FAN;
      const { x, y } = at.board;
      g.x.save();
      g.x.beginPath();
      g.x.rect(x, y, BOARD.w, BOARD.h);
      g.x.clip(); // nothing of this reaches past the posts
      if (twist === 'row') g.img(pic('bounce/tape'), x, y + SPOTS[DEAD_ROW * 7.5 | 0].y - 5);
      if (twist === 'wind') {
        for (let i = 0; i < 16; i += 1) {
          const l = 10 + ((i * 7) % 16);
          const px = ((i * 71 + clock * (still() ? 0 : 0.09 + (i % 4) * 0.02)) % (BOARD.w + 40)) - 30;
          const from = clamp(px, 0, BOARD.w);
          const to = clamp(px + l, 0, BOARD.w);
          if (to > from) { g.hline(x + from, y + 24 + ((i * 53) % 204), to - from, i % 3 ? '#1d4269' : '#4585ad'); }
        }
      }
      if (foe?.id === 'moon' && foe.gone === null && foe.hop >= FOE.hop) {
        g.x.globalAlpha = flying ? 0.34 : 0.16;
        for (let k = 0; k < 3; k += 1) ring(g, x + foe.x, y + foe.y, still() ? PULL.reach - k * 20 : PULL.reach - ((clock * (flying ? 0.04 : 0.014) + k * 21) % 62), '#fff3c4');
        g.x.globalAlpha = 1;
      }
      board.forEach((kind, i) => {
        const s = SPOTS[i];
        if (out.has(i)) return; // it does not work
        if (kind === 'speaker') {
          g.x.globalAlpha = flying ? 0.5 : 0.22;
          for (let k = 0; k < (flying ? 3 : 1); k += 1) ring(g, x + s.x, y + s.y, flying && !still() ? pull.reach - ((clock * 0.05 + k * 27) % 66) : pull.reach, '#45ceb4');
          g.x.globalAlpha = 1;
        }
        if (kind === 'fan') for (let k = 0; k < 9; k += 1) { // the air goes up in short lines
          const up = still() ? (k * 23) % blow.high : (k * 23 + clock * (flying ? 0.13 : 0.05)) % blow.high;
          const fx = x + s.x - blow.wide + 3 + ((k * 17) % (blow.wide * 2 - 5));
          g.vline(Math.round(fx), Math.round(y + s.y - 13 - up), Math.max(2, Math.round(7 * (1 - up / blow.high))), up < blow.high * 0.55 ? '#4585ad' : '#2b5d88');
        }
        if (kind === 'night') for (const j of BESIDE[i]) if (isCard(board[j])) { const t = SPOTS[j]; for (let k = 1; k < 6; k += 1) g.px(Math.round(x + s.x + ((t.x - s.x) * k) / 6), Math.round(y + s.y + ((t.y - s.y) * k) / 6), (k + Math.floor(clock / 220)) % 3 ? '#a84f28' : '#ffd970'); }
        if (kind === 'cord') for (const j of (plus.has('cord') ? AROUND : BESIDE)[i]) if (isCard(board[j])) cord(g, x + s.x, y + s.y, x + SPOTS[j].x, y + SPOTS[j].y, hits[i].age < HOLD.gadget);
      });
      g.x.restore();
      if (board.some((kind, i) => kind === 'mattress' && !out.has(i))) g.img(pic('bounce/mat'), x, y + 231 + (matAt ? Math.min(12, matAt.age / 20) : 0));
    }

    function cord(g, x0, y0, x1, y1, live) {
      const n = Math.round(Math.hypot(x1 - x0, y1 - y0));
      for (let i = 0; i <= n; i += 1) {
        const u = i / n;
        const px = Math.round(x0 + (x1 - x0) * u);
        const py = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 5);
        g.px(px, py + 1, '#040811');
        g.px(px, py, live && (i + Math.floor(clock / 24)) % 6 < 3 ? '#ffffff' : live ? '#ffd970' : '#a84f28');
      }
    }

    /** out: what a boss has put out, and which one it was (`by`); frost: those of it that a fridge has left frozen. plus: the better appliances. charge: how full the battery is, 0 to 1. */
    function drawPegs(g, at, { board, out = new Set(), frost = new Set(), by = null, plus = new Set(), stored = 0, ghost = null, lifted = null, hover = null }) {
      const [pegs, gads] = [pic('bounce/pegs'), pic('bounce/gadgets')];
      if (!pegs || !gads) return;
      const fairy = (i) => isFairy(board, i, out) || (ghost?.kind === 'string' && ghost.ok !== false && board[i] === 'plain' && i !== ghost.spot && BESIDE[i].includes(ghost.spot));
      // light first, so that it never covers a peg
      board.forEach((kind, i) => {
        const s = SPOTS[i];
        const [x, y] = [at.board.x + s.x, at.board.y + s.y];
        const h = hits[i];
        if (fairy(i)) pool(g, x, y, h.lit ? 18 : 11, FAIRY[i % 3], h.lit ? 0.12 : 0.07, 3);
        else if (isCard(kind) && !out.has(i)) pool(g, x, y, h.lit ? 22 : 14, h.lit ? '#ffd970' : '#ee8130', h.lit ? 0.11 : 0.09, 3);
        else if (isGadget(kind) && h.age < HOLD.gadget) pool(g, x, y, 24, '#45ceb4', 0.1, 3);
      });
      board.forEach((kind, i) => {
        if (lifted === i) return;
        const s = SPOTS[i];
        const h = hits[i];
        const kick = still() || h.age > 140 ? 0 : Math.round(2 * (1 - h.age / 140));
        const coming = drops[i] < 0;
        const drop = still() || coming ? 0 : Math.round(Math.max(0, 1 - drops[i] / 130) ** 2 * 16);
        const [x, y] = [at.board.x + s.x + h.dx * kick, at.board.y + s.y + h.dy * kick - drop];
        if (out.has(i) && (isCard(kind) || isGadget(kind))) { drawOut(g, kind, x, y, { by: frost.has(i) ? 'fridge' : by, i, t: clock }); return; }
        const working = isCard(kind) || fairy(i) ? h.lit : h.age < (isGadget(kind) ? HOLD.gadget : HOLD[kind]) || (kind === 'fan' && flyingNow);
        thing(g, coming ? before[i] : fairy(i) ? `fairy${i % 3}` : kind, x, y, working, i);
        if (coming) return;
        if (kind === 'battery' && !working && stored) { const full = Math.max(1, Math.round(12 * Math.min(1, stored))); g.rect(Math.round(x) - 3, Math.round(y) + 9 - full, 7, full, stored >= 1 && Math.floor(clock / 200) % 2 ? '#fff3c4' : '#ffb340'); g.hline(Math.round(x) - 3, Math.round(y) + 9 - full, 7, '#fff3c4'); }
        if (isGadget(kind) && plus.has(kind)) drawBadge(g, 0, x + 4, y - 15);
      });
      if (ghost) {
        const s = SPOTS[ghost.spot];
        const [x, y] = [at.board.x + s.x, at.board.y + s.y];
        const bob = still() ? 0 : Math.round(Math.sin(clock / 140));
        pool(g, x, y, 18, ghost.ok === false ? '#d9483c' : '#ffd970', 0.12, 3);
        if (ghost.ok !== false) thing(g, ghost.kind, x, y - 3 + bob, false, 0);
        brackets(g, x, y, 11 + (Math.floor(clock / 260) % 2), ghost.ok === false ? COLORS.bad : '#ffffff');
      }
      if (hover !== null && !ghost) brackets(g, at.board.x + SPOTS[hover].x, at.board.y + SPOTS[hover].y, 11, '#bfe4ef');
    }

    const thing = (g, kind, x, y, working, i = 0) => drawThing(g, kind, x + (isGadget(kind) && working && !still() ? Math.round(Math.sin(clock / 28 + i)) : 0), y, working);

    function brackets(g, x, y, r, color) {
      const [cx, cy] = [Math.round(x), Math.round(y)];
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (const [dx, dy, w, h] of [[0, 0, 4, 1], [0, 0, 1, 4]]) {
          const px = sx < 0 ? cx - r + dx : cx + r - w + 1 - dx;
          const py = sy < 0 ? cy - r + dy : cy + r - h + 1 - dy;
          g.rect(px - 1, py - 1, w + 2, h + 2, '#040811');
        }
      }
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (const [w, h] of [[4, 1], [1, 4]]) g.rect(sx < 0 ? cx - r : cx + r - w + 1, sy < 0 ? cy - r : cy + r - h + 1, w, h, color);
    }

    /** A dot on every spot that is free, while something waits to be put down. */
    function drawFree(g, at, spots) {
      const on = still() || Math.floor(clock / 420) % 2 === 0;
      for (const i of spots) { const x = Math.round(at.board.x + SPOTS[i].x); const y = Math.round(at.board.y + SPOTS[i].y); g.rect(x - 2, y - 2, 5, 5, '#040811'); g.rect(x - 1, y - 1, 3, 3, on ? '#ffd970' : '#ee8130'); }
    }

    // ---------------------------------------------------------------- a boss
    /** What it is after: brackets round it and a claw over it. */
    function drawMarked(g, at, spots) {
      const beat = still() ? 0 : Math.floor(clock / 240) % 2;
      for (const i of spots) { const [x, y] = [at.board.x + SPOTS[i].x, at.board.y + SPOTS[i].y]; brackets(g, x, y, 10 + beat, COLORS.bad); drawBadge(g, 4, x - 6, y - 23 - beat); }
    }
    function foePlace() {
      const u = still() ? 1 : clamp(foe.hop / FOE.hop, 0, 1);
      const v = u * u * (3 - 2 * u);
      return [foe.from[0] + (foe.x - foe.from[0]) * v, foe.from[1] + (foe.y - foe.from[1]) * v - Math.sin(v * Math.PI) * 26];
    }
    /** The way it leaves: most fall behind the wall. The moon goes home, the sheep sinks into a sleep. Gives back where it is, or null once it cannot be seen. */
    function leaving(x, y) {
      const u = foe.gone / (foe.id === 'moon' || foe.id === 'sheep' ? FOE.slowly : FOE.gone);
      if (u > 1) return null;
      if (foe.id === 'moon') return [x + Math.sin(u * 5) * 8, y - u * u * 300, 1];
      if (foe.id === 'sheep') return !still() && u > 0.7 && Math.floor(foe.gone / 60) % 2 ? null : [x + Math.sin(u * 7) * 9, y + u * 46, 1];
      return !still() && Math.floor(foe.gone / 60) % 2 ? null : [x + Math.sin(u * 9) * 5, y + u * u * 260 - Math.sin(Math.min(1, u * 2.4) * Math.PI) * 26, 3];
    }
    function drawBar(g, x, y, w, share, [back, fill, shine]) {
      const long = share > 0 ? Math.max(1, Math.round(w * Math.min(1, share))) : 0;
      g.rect(x - 1, y - 1, w + 2, 6, COLORS.edge); g.rect(x, y, w, 4, back);
      if (long) { g.rect(x, y, long, 4, fill); g.hline(x, y, long, shine); }
    }
    /** left: how much of its strength it still has, 0 to 1. loot: what it holds; round the moon it can be seen. */
    function drawFoe(g, at, left, { loot = [] } = {}) {
      if (!foe || foe.id === 'kip') return;
      let [x, y] = foePlace();
      [x, y] = [at.board.x + x, at.board.y + y];
      let frame = null;
      if (foe.gone !== null) { const way = leaving(x, y); if (!way) return; [x, y, frame] = way; }
      const busy = foe.age < foe.ms;
      const floats = { moth: [170, 1.6], sheep: [520, 2.4], moon: [900, 1.6] }[foe.id];
      const shiver = busy && foe.state === 'hurt' && !still() ? Math.round(Math.sin(foe.age / 16) * 3 * (1 - foe.age / foe.ms)) : 0;
      const breath = still() || busy ? 0 : floats ? Math.round(Math.sin(clock / floats[0]) * floats[1]) : Math.round(Math.sin(clock / 460));
      const blink = foe.id === 'moth' ? Math.floor(clock / 240) % 2 === 1 : clock % 2900 < 130;
      pool(g, x, y, foe.id === 'moon' ? 46 : 34, FOE.glow[foe.id], 0.1, 3);
      const round = foe.id === 'moon' && foe.gone === null ? loot.map((l, i) => { const turn = (still() ? 0 : clock / ORBIT.ms) + (i / loot.length) * Math.PI * 2; return { kind: l.kind, x: x + Math.cos(turn) * ORBIT.x, y: y + Math.sin(turn) * ORBIT.y + Math.cos(turn) * 7, front: Math.sin(turn) > 0 }; }) : [];
      for (const o of round) if (!o.front) thing(g, o.kind, o.x, o.y, true);
      drawBoss(g, foe.id, x + shiver, y + breath, frame ?? (busy ? (foe.state === 'hurt' ? 3 : 2) : blink && !still() ? 1 : 0));
      for (const o of round) if (o.front) thing(g, o.kind, o.x, o.y, true);
      if (foe.gone !== null || foe.hop < FOE.hop) return;
      const w = foe.id in FOE.bar ? 50 : 38;
      drawBar(g, Math.round(x) - w / 2, Math.round(y) - (FOE.bar[foe.id] || 37), w, left, ['#33101a', COLORS.bad, '#ff9c8c']);
    }
    /** Kip under the wall: how full he is, over his head, and which way he is about to run (0 while he runs). x: his middle on the board. */
    function drawCharging(g, at, { x, full, way }) {
      const [mx, my] = [Math.round(at.board.x + x), at.board.y + WALK.y];
      drawBar(g, mx - 19, my - 38, 38, full, ['#12332f', COLORS.good, '#c4fbe0']);
      if (way) for (let k = 0; k < 3; k += 1) {
        if (x + way * (56 + k * 7) < 4 || x + way * (56 + k * 7) > BOARD.w - 4) break;
        const on = still() || Math.floor(clock / 160) % 4 > k;
        for (let i = 0; i < 4; i += 1) for (const s of [-1, 1]) g.rect(mx + way * (50 + k * 7 - i), my + 6 + s * i, 2, 1, on ? '#ffd970' : '#a84f28');
      }
    }
    const drawStand = (g, at) => g.img(pic('bounce/stand'), at.kip.x - STAND.w / 2, at.kip.y - STAND.h);
    function drawCarried(g, at) {
      for (const c of carried) { const u = clamp(c.age / c.ms, 0, 1); const v = u * u; const [x, y] = [c.from[0] + (c.to[0] - c.from[0]) * v, c.from[1] + (c.to[1] - c.from[1]) * v - Math.sin(u * Math.PI) * 18]; if (c.age >= 0) thing(g, c.kind, at.board.x + x, at.board.y + y, true); }
    }

    // ---------------------------------------------------------------- the launcher, its cable and the spark
    function cablePoint(at, u) {
      // from Kip's plug up to the bar, then along it
      const a = onStand ? [at.kip.x - STAND.w / 2 + STAND.plug[0], at.kip.y - STAND.h + STAND.plug[1]] : [at.kip.x - 30, at.kip.y - 66];
      const b = [at.post.x + 3, at.post.y + 3];
      const c = [at.board.x + SPARK.from.x + 5, at.post.y + 4];
      if (u < 0.45) { const v = u / 0.45; return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + Math.sin(v * Math.PI) * 14]; }
      const v = (u - 0.45) / 0.55;
      return [b[0] + (c[0] - b[0]) * v, b[1] + Math.abs(Math.sin(v * Math.PI * 4)) * 4];
    }
    function drawCable(g, at) {
      for (let i = 0; i <= 260; i += 1) { const [x, y] = cablePoint(at, i / 260); g.rect(x - 1, y - 1, 3, 3, '#040811'); }
      for (let i = 0; i <= 260; i += 1) { const [x, y] = cablePoint(at, i / 260); g.px(x, y, '#ee8130'); g.px(x, y + 1, '#a84f28'); }
      if (charge !== null) for (let k = 0; k < 5; k += 1) { const [x, y] = cablePoint(at, clamp(charge - k * 0.03, 0, 1)); g.rect(x - (k ? 1 : 2), y - (k ? 1 : 2), k ? 2 : 5, k ? 2 : 5, k ? '#ffd970' : '#ffffff'); }
    }
    function drawLauncher(g, at, angle, ready) {
      const img = pic('bounce/launcher');
      const f = clamp(Math.round((angle + SPARK.maxAim) / 0.1), 0, LAUNCH.turns - 1);
      const back = Math.round(recoil * 4);
      const x = at.board.x + SPARK.from.x - Math.round(Math.sin(angle) * back);
      const y = at.board.y + SPARK.from.y - Math.round(Math.cos(angle) * back);
      if (img) g.x.drawImage(img, (f % 5) * LAUNCH.w, Math.floor(f / 5) * LAUNCH.h, LAUNCH.w, LAUNCH.h, x - LAUNCH.x, y - LAUNCH.y, LAUNCH.w, LAUNCH.h);
      if (!ready) return;
      const [mx, my] = [x + Math.sin(angle) * LAUNCH.reach, y + Math.cos(angle) * LAUNCH.reach];
      pool(g, mx, my, 9 + (still() ? 0 : Math.round(Math.sin(clock / 90))), '#ffb340', 0.18, 3);
      g.circ(mx, my, 2, '#ffd970'); g.circ(mx, my, 1, '#ffffff');
    }
    /** Dots from the launcher to the first thing in the way, walking along it. */
    function drawAim(g, at, path) {
      const { points, end, split = points.length } = path;
      const walk = still() ? 0 : Math.floor(clock / 45) % 3;
      points.forEach(([x, y], i) => {
        if (y < SPARK.from.y + LAUNCH.reach - 4 || (i + 3 - walk) % 3) return;
        g.rect(at.board.x + x - 1, at.board.y + y - 1, 3, 3, '#040811');
        g.rect(at.board.x + x - 1, at.board.y + y - 1, 2, 2, i >= split ? '#d38a3c' : i % 2 ? '#ffd970' : '#fff3c4'); // darker behind the first thing it meets
      });
      if (end) { ring(g, Math.round(at.board.x + end[0]), Math.round(at.board.y + end[1]), 6, '#040811'); ring(g, Math.round(at.board.x + end[0]), Math.round(at.board.y + end[1]), 5, '#fff3c4'); }
    }
    function drawSparks(g, at, sparks) {
      const img = pic('bounce/spark');
      for (const s of sparks) {
        const t = trails.get(s) || [];
        t.forEach(([x, y], i) => {
          const u = i / t.length;
          const r = u > 0.8 ? 3 : u > 0.45 ? 2 : 1;
          g.circ(at.board.x + x, at.board.y + y, r, u > 0.85 ? '#ffd970' : u > 0.6 ? '#ffb340' : u > 0.3 ? '#ee8130' : '#a84f28');
        });
      }
      for (const s of sparks) {
        const [x, y] = [Math.round(at.board.x + s.x), Math.round(at.board.y + s.y)];
        pool(g, x, y, 16, '#ffb340', 0.14, 3);
        if (img) g.x.drawImage(img, (still() ? 0 : Math.floor(clock / 40) % 4) * 19, 0, 19, 19, x - 9, y - 9, 19, 19);
      }
    }

    // ---------------------------------------------------------------- the meter
    /** threat: the light a final boss takes if nothing hits it. */
    function drawMeter(g, at, { run, secret = [], fever, threat = 0 }) {
      const { x, y } = at.meter;
      g.img(pic('bounce/meter'), x, y);
      const b = run.block;
      const last = Boolean(run.last);
      const foeHere = !last && b.boss && !b.over && shown.power < b.need; // he is still up
      draw(g, x + 37, y + 12, last ? 'LAST LIGHT' : foeHere ? 'BOSS' : `BLOCK ${run.at + 1}`, { color: foeHere ? '#ff8470' : COLORS.hot, align: 'c' });
      if (foeHere) for (const at_ of [x + 11, x + 50]) if (secret.includes(b.boss)) draw(g, at_ + 7, y + 12, '?', { color: '#ff8470', align: 'c' }); else drawFace(g, b.boss, at_, y + 9);
      // one lamp a card
      if (!last) for (let i = 0; i < b.turns; i += 1) { const lx = x + 33 + i * (b.turns > 6 ? 5 : b.turns > 5 ? 6 : 7); g.rect(lx - 1, y + 27, 6, 5, COLORS.edge); g.rect(lx, y + 28, 4, 3, i < run.turn ? '#4c2b2a' : i === run.turn && Math.floor(clock / 400) % 2 === 0 ? '#ffffff' : '#ffb340'); }
      // the tube
      // Power fills it. Against a boss it is his strength, which runs out; Kip is the other way round, he gets fuller.
      const drains = foeHere && b.boss !== 'kip';
      const [body, shine, shade] = foeHere ? (drains ? ['#a32a2a', COLORS.bad, '#5c1620'] : ['#2a8a78', COLORS.good, '#1a5a52']) : ['#ee8130', '#ffb340', '#a84f28'];
      const share = last ? 1 : shown.power / b.need;
      const met = share >= 1;
      const h = Math.round(clamp(drains ? 1 - share : share, 0, 1) * TUBE.h);
      const [tx, ty] = [x + TUBE.x, y + TUBE.y + TUBE.h - h];
      if (h) {
        g.rect(tx, ty, TUBE.w, h, met ? '#ffd970' : body);
        g.rect(tx + 1, ty, 3, h, met ? '#fff3c4' : shine);
        g.vline(tx + TUBE.w - 1, ty, h, met ? '#ee8130' : shade);
        g.hline(tx, ty, TUBE.w, '#ffffff');
        if (!still()) for (let i = 0; i < 3; i += 1) { const by = (clock * 0.02 + i * 23) % h; g.px(tx + 2 + ((i * 3) % 5), ty + h - by, '#ffffff'); }
      }
      // What is about to be taken: his strength comes back, or Kip's battery runs down by this much.
      if (threat && foeHere) {
        const k = Math.max(1, Math.round((threat / b.need) * TUBE.h));
        const on = still() || Math.floor(clock / 300) % 2 === 0;
        if (on) g.rect(tx, drains ? ty - k : ty, TUBE.w, k, drains ? '#ff9c8c' : '#5c1620');
        draw(g, x + 37, y - 9, `MISS: -${threat}`, { color: '#ff8470', edge: COLORS.edge, align: 'c' });
      }
      // Power beyond what the block needs sets the tube on fire.
      if (met && !last) for (let i = 0; i < 9; i += 1) {
        const u = still() ? (i % 5) / 6 : ((clock / 520 + i * 0.37) % 1);
        const fx = tx + 4 + Math.sin(i * 2.4 + clock / 210) * (4 - u * 3);
        g.circ(Math.round(fx), Math.round(ty - 1 - u * (9 + Math.min(10, share * 3))), u < 0.35 ? 2 : u < 0.7 ? 1 : 0, u < 0.3 ? '#fff3c4' : u < 0.6 ? '#ffb340' : '#ee8130');
      }
      // still to go
      draw(g, x + 48, y + 37, drains ? 'LIFE' : 'TO GO', { size: 's', color: COLORS.dim, align: 'c' });
      const left = Math.max(0, Math.ceil(b.need - shown.power));
      if (last) draw(g, x + 48, y + 48, 'BONUS', { size: 's', color: COLORS.good, align: 'c' });
      else if (left) draw(g, x + 48, y + 48, String(left), { color: COLORS.text, align: 'c' });
      else draw(g, x + 48, y + 48, 'LIT!', { color: Math.floor(clock / 300) % 2 || still() ? COLORS.hot : '#ffffff', align: 'c' });
      // the combo
      draw(g, x + 48, y + 65, 'COMBO', { size: 's', color: COLORS.dim, align: 'c' });
      const jump = still() ? 0 : Math.round(Math.max(0, 1 - shown.comboAge / 160) * 3);
      const combo = `x${shown.combo}`;
      draw(g, x + 48, y + 77 - jump, combo, { color: shown.combo > 1 ? (fever ? '#ffffff' : COLORS.hot) : COLORS.bar, align: 'c', scale: width(combo) * 2 > 32 ? 1 : 2 });
      // the night's blocks, and the marks of what they bring
      const houses = pic('bounce/houses');
      if (houses) run.blocks.forEach((block, i) => {
        const f = block.over ? (block.lit ? 2 : 3) : i === run.at && !last ? 1 : 0;
        const hx = x + 10 + i * 11;
        g.x.drawImage(houses, f * 9, 0, 9, 11, hx, y + 104, 9, 11);
        if (block.boss && !block.over && secret.includes(block.boss)) { g.rr(hx - 1, y + 104, 11, 11, 2, '#040811'); draw(g, hx + 5, y + 106, '?', { color: '#ff8470', align: 'c' }); return; }
        if (block.boss && !block.over) { drawFace(g, block.boss, hx - 2, y + 103); return; }
        if (block.twist && !block.over) { g.rect(hx, y + 109, 9, 6, '#040811'); g.x.drawImage(houses, block.twist === 'wind' ? 36 : 45, 0, 9, 6, hx, y + 109, 9, 6); }
      });
      // the fuses
      const fuse = pic('bounce/fuse');
      const slots = FUSES + (run.tools.has('fuse') ? 1 : 0);
      if (fuse) for (let i = 0; i < slots; i += 1) {
        const blown = i >= run.fuses;
        const fx = x + (slots > FUSES ? 10 + i * 17 : i ? 41 : 14);
        const age = fuses[i].age;
        const shiver = blown && age < 500 && !still() ? Math.round(Math.sin(age / 18) * (1 - age / 500) * 2) : 0;
        if (!blown) pool(g, fx + 9, y + 152, 15 + (still() ? 0 : Math.round(Math.sin(clock / 300 + i))), '#ffb340', 0.09, 3);
        g.x.drawImage(fuse, blown && age > 90 ? 18 : 0, 0, 18, 40, fx + shiver, y + 132, 18, 40);
        if (blown && age < 90) g.rect(fx + 3, y + 140, 12, 24, '#ffffff');
        if (blown && age < 1800) for (let k = 0; k < 4; k += 1) { const u = (age / 900 + k / 4) % 1; g.circ(fx + 9 + Math.sin(u * 5 + k) * 4, y + 134 - u * 26, 1 + Math.round(u * 2), u < 0.5 ? '#304e67' : '#1f364c'); }
      }
    }

    /** The shot's number, in the sky over the board. It grows as it climbs. */
    function drawShot(g, at, { share = 1, done = false } = {}) {
      if (!shown.shot) return;
      const n = Math.round(shown.shot);
      const scale = n >= 200 ? 4 : n >= 20 ? 3 : 2;
      const jump = still() ? 0 : Math.round(Math.max(0, 1 - shown.shotAge / 120) * 3);
      const y = Math.max(3, at.board.y - 7 - scale * 7) - jump;
      const wide = width(String(n)) * scale;
      g.x.globalAlpha = 0.62;
      g.rr(at.board.x + 150 - Math.round(wide / 2) - 7, y - 4, wide + 14, scale * 7 + 7, 4, COLORS.edge);
      g.x.globalAlpha = 1;
      draw(g, at.board.x + 150, y, String(n), { color: n >= 250 ? '#ffffff' : n >= 60 ? '#fff3c4' : '#ffd970', edge: COLORS.edge, align: 'c', scale });
      if (share < 1 && !done) draw(g, at.board.x + 150 + Math.round(width(String(n)) * scale / 2) + 6, y + 2, `x${Math.round(share * 100) / 100}`, { color: COLORS.dim, edge: COLORS.edge });
    }

    /** What a peg stands for, beside it. s: the spot, or for a boss { x, y, row, gap }. wide: how long a line may be. */
    function drawName(g, at, s, { title, note, wide = 120, color = COLORS.text }) {
      const rows = wrap(title.toUpperCase(), wide, 'm').slice(0, 3);
      const w = Math.max(...rows.map((r) => width(r)), width(note, 's')) + 10;
      const h = rows.length * 9 + 13;
      const x = clamp(Math.round(at.board.x + s.x - w / 2), at.board.x + 1, at.board.x + BOARD.w - w - 1);
      const below = s.row < 4;
      const y = Math.round(at.board.y + s.y + (below ? s.gap || 14 : -(s.gap || 14) - h));
      g.rr(x - 1, y - 1, w + 2, h + 2, 3, COLORS.edge);
      g.rr(x, y, w, h, 2, '#142e4f');
      g.hline(x + 2, y, w - 4, '#4585ad');
      rows.forEach((r, i) => draw(g, x + 5, y + 4 + i * 9, r, { color }));
      draw(g, x + 5, y + 5 + rows.length * 9, note, { size: 's', color: '#7ab4d0' });
    }

    let flyingNow = false;
    function update(dt, sparks = []) {
      clock += dt;
      flyingNow = sparks.length > 0;
      if (foe) { foe.hop += dt; foe.age += dt; if (foe.gone !== null) { foe.gone += dt; if (foe.gone > FOE.slowly) foe = null; } }
      for (const c of [...carried]) { c.age += dt; if (c.age > c.ms) carried.splice(carried.indexOf(c), 1); }
      skyline.update(dt);
      for (const h of hits) h.age += dt;
      for (let i = 0; i < drops.length; i += 1) drops[i] += dt;
      for (const f of fuses) f.age += dt;
      if (matAt) matAt.age += dt;
      recoil = Math.max(0, recoil - dt / 160);
      shown.comboAge += dt;
      shown.shotAge += dt;
      const now = new Set(sparks);
      for (const key of trails.keys()) if (!now.has(key)) trails.delete(key);
      for (const s of sparks) { const t = trails.get(s) || []; const p = t.at(-1); if (!p || Math.hypot(p[0] - s.x, p[1] - s.y) > 1.5) t.push([s.x, s.y]); if (t.length > 13) t.shift(); trails.set(s, t); }
    }

    return {
      layout, update, thing, brackets, drawMarked, drawFoe, drawCharging, drawStand, drawCarried, drawCity, drawWall, drawFields, drawPegs, drawFree, drawCable, drawLauncher, drawAim, drawSparks, drawMeter, drawShot, drawName,
      get clock() { return clock; },
      /** A touch: the peg gives way a little to where it was hit from, and a card peg stays lit for the shot. */
      hit(spot, from = null) {
        const h = hits[spot];
        h.age = 0;
        h.lit = true;
        const [dx, dy] = from ? [SPOTS[spot].x - from[0], SPOTS[spot].y - from[1]] : [0, 1];
        const d = Math.hypot(dx, dy) || 1;
        h.dx = dx / d;
        h.dy = dy / d;
      },
      unlight() { for (const h of hits) h.lit = false; matAt = null; },
      /** Something comes to this spot, after so many ms; `was` stays there until then. */
      put(spot, after = 0, was = 'plain') { drops[spot] = -after; before[spot] = was; },
      /** The boss comes to where the rules have put it. */
      foeTo({ id, x, y }) { const from = foe && foe.gone === null ? [foe.x, foe.y] : [BOARD.w / 2, -70]; foe = { id, x, y, from, hop: 0, state: 'calm', age: 0, ms: 0, gone: null }; },
      foeDo(state, ms) { if (foe) Object.assign(foe, { state, age: 0, ms }); },
      foeGone() { if (foe) foe.gone = 0; },
      set stand(on) { onStand = on; },
      get foe() { return foe; },
      /** Something goes from one place of the board to another by itself. */
      carry(kind, from, to, { ms = 420, after = 0 } = {}) { carried.push({ kind, from, to, age: -after, ms }); },
      recoil() { recoil = 1; },
      set charge(v) { charge = v; },
      mattress(x) { matAt = { x, age: 0 }; },
      blow(i) { fuses[i].age = 0; },
      shown,
      setCombo(n) { if (n !== shown.combo) { shown.combo = n; shown.comboAge = 0; } },
      setShot(n) { if (n !== shown.shot) { shown.shot = n; shown.shotAge = 0; } },
    };
  }

  const api = { PICTURES, COLORS, layout, createBounceView, drawThing, drawLarge, drawTool, drawBoss, drawBadge, drawFace, FOE };
  parts.bounceView = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
