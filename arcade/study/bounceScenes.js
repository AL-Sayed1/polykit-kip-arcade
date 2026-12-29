// Bounce Back: what is painted over the play screen. The line of words above the board, the three steps of a turn, tips, a
// boss that arrives, the choice of an appliance, the finished board with its key, and the results.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp } = parts.kipPixel;
  const { draw, width, wrap } = parts.text;
  const { tint, pool } = parts.fx;
  const { box, line, score } = parts.menus;
  const { pic } = parts.images;
  const { BOARD, BOSSES, FIRST_BOSSES, FINAL_BOSSES, TWISTS, told } = parts.bounceRules;
  const { COLORS, FOE, drawLarge, drawTool, drawBadge, drawFace } = parts.bounceView;
  const { TIPS } = parts.bounceLines;

  // ---------------------------------------------------------------- above the board
  /** A dark plate behind words that stand in front of the city, so that no sign shows between the letters. */
  function plate(g, x, y, w, h) {
    g.x.globalAlpha = 0.62;
    g.rr(x - Math.round(w / 2) - 6, y - 4, w + 12, h + 8, 4, COLORS.edge);
    g.x.globalAlpha = 1;
  }

  /** big: a headline; small: what goes with it. age: ms since it came, for the drop. */
  function drawStrip(g, at, { big, small = '', color = COLORS.text, age = 9999 }) {
    const drop = still() ? 0 : Math.round((1 - clamp(age / 160, 0, 1)) ** 2 * -14);
    const x = at.board.x + BOARD.w / 2;
    const wide = width(big) * 2 > BOARD.w - 60;
    const top = at.board.y - (small ? 26 : 22) + drop;
    plate(g, x, top, Math.max(width(big) * (wide ? 1 : 2), small ? width(small, 's') : 0), small ? 24 : 15);
    draw(g, x, top + (wide ? 4 : 0), big, { color, edge: COLORS.edge, align: 'c', scale: wide ? 1 : 2 });
    if (small) draw(g, x, top + 18, small, { size: 's', color: COLORS.text, edge: COLORS.edge, align: 'c' });
  }

  /** What to do now, in one line, and the keys for it while they are new. */
  function drawPrompt(g, at, text, keys = '') {
    const x = at.board.x + BOARD.w / 2;
    plate(g, x, at.board.y - (keys ? 20 : 14), Math.max(width(text), keys ? width(keys, 's') : 0), keys ? 17 : 8);
    draw(g, x, at.board.y - (keys ? 20 : 14), text, { color: COLORS.hot, edge: COLORS.edge, align: 'c' });
    if (keys) draw(g, x, at.board.y - 9, keys, { size: 's', color: COLORS.text, edge: COLORS.edge, align: 'c' });
  }

  /** A button in the wall, under the last row. */
  function drawButton(g, it, screen, t) {
    const hot = screen.hot === it.id;
    g.rr(it.x - 2, it.y - 2, it.w + 4, it.h + 5, 4, COLORS.edge);
    g.rr(it.x - 1, it.y - 1, it.w + 2, it.h + 2, 3, hot ? COLORS.hot : COLORS.bar);
    g.rr(it.x, it.y, it.w, it.h, 2, hot ? '#6b3a22' : '#142e4f');
    draw(g, it.x + it.w / 2, it.y + 4 + (hot && !still() && Math.floor(t / 260) % 2 ? 1 : 0), it.label.toUpperCase(), { color: hot ? '#ffffff' : COLORS.text, align: 'c' });
  }

  // ---------------------------------------------------------------- the three steps of a turn
  const STEPS = ['ANSWER', 'HANG', 'FIRE'];
  /** now: which of them the player is at, 0 to 2, or null while something plays by itself. */
  function drawSteps(g, at, step, t, bare = false) {
    const now = bare && step !== null ? step - 1 : step; // without cards there is nothing to answer
    const [x, y] = [at.x + 397, at.y + 34];
    g.x.globalAlpha = 0.72;
    g.rr(x, y, 74, bare ? 28 : 38, 4, COLORS.edge);
    g.x.globalAlpha = 1;
    STEPS.slice(bare ? 1 : 0).forEach((word, i) => {
      const ly = y + 5 + i * 10;
      const on = i === now;
      const done = now !== null && i < now;
      g.rect(x + 6, ly, 7, 7, on ? COLORS.hot : done ? COLORS.good : COLORS.bar);
      if (done) for (const [dx, dy] of [[1, 3], [2, 4], [3, 3], [4, 2], [5, 1]]) g.rect(x + 6 + dx, ly + dy, 1, 2, COLORS.edge);
      else draw(g, x + 8, ly + 1, String(i + 1), { size: 's', color: on ? COLORS.edge : COLORS.dim });
      draw(g, x + 18 + (on && !still() && Math.floor(t / 380) % 2 ? 1 : 0), ly, word, { color: on ? '#ffffff' : done ? COLORS.good : COLORS.dim });
    });
  }

  // ---------------------------------------------------------------- the toolbox, under the steps
  const BOX = { x: 397, y: 77, cell: 18, row: 4 };
  /** Where the n-th tool lies. */
  const toolAt = (at, n) => [at.x + BOX.x + 1 + (n % BOX.row) * BOX.cell, at.y + BOX.y + 1 + Math.floor(n / BOX.row) * BOX.cell];
  /** streak: how much higher the combo starts for cards known in a row. A tool under the pointer says what it does. */
  function drawTools(g, at, { tools, streak = 0, pointer = null }) {
    if (!tools.length) return;
    g.x.globalAlpha = 0.72;
    g.rr(at.x + BOX.x, at.y + BOX.y, 74, 2 + Math.ceil(tools.length / BOX.row) * BOX.cell, 4, COLORS.edge);
    g.x.globalAlpha = 1;
    let over = null;
    tools.forEach((id, i) => {
      const [x, y] = toolAt(at, i);
      drawTool(g, id, x, y);
      if (id === 'streak' && streak > 0) draw(g, x + 17, y + 11, `+${streak}`, { size: 's', color: '#ffffff', edge: COLORS.edge, align: 'r' });
      if (pointer?.inside && pointer.x >= x && pointer.x < x + BOX.cell && pointer.y >= y && pointer.y < y + BOX.cell) over = { id, x, y };
    });
    if (!over) return;
    const { name, about } = told(over.id);
    const rows = wrap(about, 96);
    const [w, h] = [Math.max(width(name.toUpperCase()), ...rows.map((r) => width(r))) + 12, 15 + rows.length * 9];
    const [x, y] = [at.x + BOX.x + 74 - w, at.y + BOX.y + BOX.cell * Math.ceil(tools.length / BOX.row) + 6];
    g.rr(x - 1, y - 1, w + 2, h + 2, 3, COLORS.edge);
    g.rr(x, y, w, h, 2, '#142e4f');
    g.hline(x + 2, y, w - 4, '#4585ad');
    draw(g, x + 6, y + 4, name.toUpperCase(), { color: COLORS.hot });
    rows.forEach((r, i) => draw(g, x + 6, y + 14 + i * 9, r, { color: COLORS.text }));
  }

  // ---------------------------------------------------------------- tips
  /** A tip: everything but what it is about steps back. spot: { x, y, w, h } of that on the screen. */
  function drawTip(g, screen, { id, spot, age, t }) {
    const u = still() ? 1 : clamp(age / 180, 0, 1);
    const { x, y, w, h } = spot;
    const dark = 0.7 * u;
    tint(g, 0, 0, screen.W, y, COLORS.edge, dark);
    tint(g, 0, y + h, screen.W, screen.H - y - h, COLORS.edge, dark);
    tint(g, 0, y, x, h, COLORS.edge, dark);
    tint(g, x + w, y, screen.W - x - w, h, COLORS.edge, dark);
    const beat = still() ? 0 : Math.floor(t / 260) % 2;
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const [bw, bh] of [[9, 2], [2, 9]]) g.rect(sx ? x + w - bw + 2 + beat : x - 2 - beat, sy ? y + h - bh + 2 + beat : y - 2 - beat, bw, bh, COLORS.hot);
    const { title, text } = TIPS[id];
    const rows = wrap(text, 168);
    const [bw, bh] = [190, 40 + rows.length * 10];
    // Beside what it is about, on the side that has room; under or over it when neither has.
    const right = x + w + 14 + bw < screen.W - 4;
    const left = x - 14 - bw > 4;
    const bx = right ? x + w + 14 : left ? x - 14 - bw : clamp(Math.round(x + w / 2 - bw / 2), 6, screen.W - bw - 6);
    const by = right || left ? clamp(Math.round(y + h / 2 - bh / 2), 30, screen.H - bh - 8) : y + h + 14 + bh < screen.H ? y + h + 14 : Math.max(6, y - bh - 14);
    const slide = Math.round((1 - u) ** 2 * 14);
    box(g, bx, by + slide, bw, bh, { ...COLORS, bar: COLORS.hot });
    draw(g, bx + 11, by + 9 + slide, title.toUpperCase(), { color: COLORS.hot });
    rows.forEach((l, i) => draw(g, bx + 11, by + 22 + i * 10 + slide, l, { color: COLORS.text }));
    if (age > 350 && (still() || Math.floor(t / 420) % 4)) draw(g, bx + bw - 10, by + bh - 11 + slide, 'CLICK OR ENTER', { size: 's', color: COLORS.dim, align: 'r' });
  }

  // ---------------------------------------------------------------- a boss arrives
  const SHADE = { w: 176, h: 112 };
  const BOSS_READY_MS = 1500;
  /** Beams that turn slowly behind the last boss of a night, up from the middle of its horizon. */
  function drawBeams(g, x, y, high, color, t) {
    g.x.globalAlpha = 0.1;
    for (let k = 0; k < 6; k += 1) {
      const lean = Math.tan((((k * 21 + (still() ? 0 : t * 0.006)) % 126) - 63) * (Math.PI / 180));
      for (let j = 6; j < high; j += 2) { const wide = 3 + j * 0.13; const from = Math.max(x - 150, x + lean * j - wide); const to = Math.min(x + 150, x + lean * j + wide); if (to > from) g.rect(Math.round(from), y - j - 2, Math.round(to - from), 2, color); }
    }
    g.x.globalAlpha = 1;
  }
  /** The block's boss, huge behind the wall, and then what it does and what helps against it. The last one of a night also says why it is here, and what it does for the player. */
  function drawArrival(g, screen, { id, age, t }) {
    const at = { x: Math.round(screen.W / 2), y: Math.round(screen.H / 2) };
    const u = still() ? 1 : clamp(age / 900, 0, 1);
    tint(g, 0, 0, screen.W, screen.H, COLORS.edge, 0.8 * clamp(age / 260, 0, 1));
    const { name, why, trick, hit, gift, final } = BOSSES[id];
    const color = FOE.glow[id];
    const top = at.y - 122;
    const rise = Math.round((1 - (1 - (1 - u) ** 3)) * 90) + (u < 1 && !still() ? Math.round(Math.sin(age / 22) * 1.4) : 0);
    g.x.save();
    g.x.beginPath();
    g.x.rect(0, 0, screen.W, top + SHADE.h);
    g.x.clip();
    if (final && u >= 1) drawBeams(g, at.x, top + SHADE.h, SHADE.h + 6, color, t);
    pool(g, at.x, top + 58 + rise / 2, 104, color, 0.07, 6);
    const img = pic(final ? 'bounce/finalshades' : 'bounce/shades');
    if (img) g.x.drawImage(img, (final ? FINAL_BOSSES : FIRST_BOSSES).indexOf(id) * SHADE.w, 0, SHADE.w, SHADE.h, at.x - SHADE.w / 2, top + rise, SHADE.w, SHADE.h);
    g.x.restore();
    const line_ = top + SHADE.h;
    g.hline(at.x - 150, line_, 300, color);
    g.hline(at.x - 150, line_ + 1, 300, COLORS.edge);
    if (age < 620 && !still()) return;
    const v = still() ? 1 : clamp((age - 620) / 200, 0, 1);
    draw(g, at.x, line_ + (final ? 9 : 11) - Math.round((1 - v) * 12), (id === 'kip' ? 'Kip?!' : name).toUpperCase(), { color: '#ffffff', edge: COLORS.edge, align: 'c', scale: 3 });
    if (age < 1000 && !still()) return;
    if (why) draw(g, at.x, line_ + 36, why.toUpperCase(), { color: '#bfe4ef', edge: COLORS.edge, align: 'c' });
    const rows = [[4, trick, '#ff8470'], [5, hit, COLORS.good], ...(gift ? [[0, gift, '#ffd970']] : [])];
    rows.forEach(([badge, text, ink], i) => {
      const w = width(text.toUpperCase()) + 20;
      const y = line_ + (final ? 51 + i * 16 : 44 + i * 18);
      drawBadge(g, badge, at.x - w / 2, y);
      draw(g, at.x - w / 2 + 20, y + 3, text.toUpperCase(), { color: ink, edge: COLORS.edge });
    });
    if (age > BOSS_READY_MS && (still() || Math.floor(t / 420) % 4)) draw(g, at.x, line_ + (final ? 105 : 90), 'CLICK OR ENTER TO GO ON', { color: COLORS.dim, edge: COLORS.edge, align: 'c' });
  }

  // ---------------------------------------------------------------- one of three
  const CARD = { w: 98, h: 132, gap: 6 };
  const pickAt = (i, n) => (s) => ({ x: Math.round(s.W / 2 - 6 - (n * CARD.w + (n - 1) * CARD.gap) / 2) + i * (CARD.w + CARD.gap), y: Math.round(s.H / 2) - 56, w: CARD.w, h: CARD.h });

  /** items: the three buttons, each with what it is as `thing`, and whether that is a better one (`plus`) or a tool (`tool`); goes: the pair it would complete, { id, other }. nth: 1 or 2 when there are two finds. from: the boss that left them. next: the block to come. */
  function drawPick(g, screen, { items, t, age, from = null, next = null, secret = [], nth = 0 }) {
    tint(g, 0, 0, screen.W, screen.H, COLORS.edge, 0.62 * clamp(age / 160, 0, 1));
    const mid = Math.round(screen.W / 2 - 6);
    const y0 = items[0].y;
    draw(g, mid, y0 - 38, ['PICK ONE', 'PICK TWO', 'ONE MORE'][nth], { color: COLORS.hot, edge: COLORS.edge, align: 'c', scale: 2 });
    draw(g, mid, y0 - 18, from ? `${BOSSES[from].name.toUpperCase()} LEFT THESE BEHIND` : items.some((it) => it.tool) ? 'HANG AN APPLIANCE ON THE WALL, OR TAKE A TOOL THAT WORKS ALL NIGHT' : 'IT GOES ON THE WALL. A SPARK THAT HITS IT SETS IT OFF.', { color: COLORS.text, edge: COLORS.edge, align: 'c' });
    if (next?.boss && secret.includes(next.boss)) { const text = 'NEXT: A BOSS YOU HAVE NOT MET YET'; plate(g, mid, y0 + CARD.h + 13, width(text), 9); draw(g, mid, y0 + CARD.h + 13, text, { color: '#ff8470', edge: COLORS.edge, align: 'c' }); }
    else if (next?.boss) {
      const text = `NEXT: ${BOSSES[next.boss].name.toUpperCase()}. ${BOSSES[next.boss].trick.split(', ')[0].toUpperCase()}.`;
      const w = width(text) + 18;
      plate(g, mid, y0 + CARD.h + 13, w, 9);
      drawFace(g, next.boss, mid - w / 2, y0 + CARD.h + 10);
      draw(g, mid - w / 2 + 18, y0 + CARD.h + 13, text, { color: '#ff8470', edge: COLORS.edge });
    } else if (next?.twist) { const text = `NEXT: ${TWISTS[next.twist].name.toUpperCase()}`; plate(g, mid, y0 + CARD.h + 13, width(text), 9); draw(g, mid, y0 + CARD.h + 13, text, { color: COLORS.text, edge: COLORS.edge, align: 'c' }); }
    const goes = items.find((it) => it.id === screen.hot)?.goes;
    if (goes) {
      const { name, about } = told(goes.id);
      const text = `${name.toUpperCase()}: ${about.toUpperCase()}`;
      const y = y0 + CARD.h + (next?.boss || next?.twist ? 27 : 13);
      plate(g, mid, y, width(text), 9);
      draw(g, mid, y, text, { color: '#45ceb4', edge: COLORS.edge, align: 'c' });
    }
    items.forEach((it, i) => {
      const hot = screen.hot === it.id;
      const u = still() ? 1 : clamp((age - i * 70) / 200, 0, 1);
      const y = it.y + Math.round((1 - u) ** 2 * 70) - (hot ? 3 : 0);
      if (!u) return;
      box(g, it.x, y, it.w, it.h, { ...COLORS, bar: hot ? COLORS.hot : COLORS.bar, dim: hot ? '#a84f28' : '#142e4f' });
      g.rect(it.x + 6, y + 8, it.w - 12, 70, it.tool ? '#33204e' : '#0e2039');
      g.hline(it.x + 6, y + 77, it.w - 12, COLORS.bar);
      if (hot) pool(g, it.x + it.w / 2, y + 46, 33, '#ffd970', 0.09, 3);
      drawLarge(g, it.thing, it.x + it.w / 2 - 32, y + 11, hot && (still() || t % 1500 < 1000));
      const { name, about } = told(it.thing, it.plus);
      if (it.tool) draw(g, it.x + 11, y + 14, 'TOOL', { size: 's', color: '#f5a3d4', edge: COLORS.edge });
      if (it.plus) { drawBadge(g, 0, it.x + it.w - 22, y + 11); draw(g, it.x + 11, y + 14, it.mine ? 'BETTER' : 'STRONG', { size: 's', color: COLORS.good, edge: COLORS.edge }); }
      if (it.goes) {
        g.rect(it.x + 6, y + 66, it.w - 12, 11, '#1c5a55');
        draw(g, it.x + it.w / 2, y + 69, `+ ${told(it.goes.other).name.toUpperCase()}`, { size: 's', color: '#c4fbe0', align: 'c' });
      }
      const title = wrap(name.toUpperCase(), it.w - 6);
      title.forEach((l, k) => draw(g, it.x + it.w / 2, y + 84 + k * 9, l, { color: hot ? COLORS.hot : COLORS.text, align: 'c' }));
      const from = y + 86 + title.length * 9;
      wrap(about, it.w - 8).slice(0, 4).forEach((l, k) => draw(g, it.x + it.w / 2, from + k * 9, l, { color: hot ? COLORS.text : '#a9c4d4', align: 'c' }));
    });
  }

  // ---------------------------------------------------------------- before a run: cards the game cannot check
  const WARN = { w: 316, h: 186 };
  const warnAt = (i, n) => (s) => ({ x: Math.round(s.W / 2) - 90, y: Math.round(s.H / 2) + WARN.h / 2 - 8 - (n - i) * 13, w: 180, h: 13 });
  /** found: { noAnswer, byHand }, how many cards of each. */
  function drawWarning(g, screen, { items, found, colors, t, age }) {
    tint(g, 0, 0, screen.W, screen.H, colors.edge, 0.8 * clamp(age / 140, 0, 1));
    const cx = Math.round(screen.W / 2);
    const top = Math.round(screen.H / 2) - WARN.h / 2 - (still() ? 0 : Math.round((1 - clamp(age / 200, 0, 1)) ** 2 * 60));
    const x = cx - WARN.w / 2;
    box(g, x, top, WARN.w, WARN.h, colors);
    g.img(pic('bounce/warning'), x + 14, top + 12);
    draw(g, x + 62, top + 15, 'BEFORE YOU START', { color: colors.hot, edge: colors.edge, scale: 2 });
    draw(g, x + 62, top + 35, 'NOT EVERY CARD FITS THIS GAME', { color: colors.dim });
    const rows = [
      [found.byHand, 'HAS TO BE MARKED BY HAND', 'HAVE TO BE MARKED BY HAND'],
      [found.noAnswer, 'HAS NO ANSWER', 'HAVE NO ANSWER'],
    ].filter(([n]) => n);
    let y = top + (rows.length > 1 ? 58 : 66);
    for (const [n, one, many] of rows) {
      draw(g, x + 52, y, String(n), { color: colors.hot, edge: colors.edge, align: 'r', scale: 2 });
      draw(g, x + 62, y + 4, `${n === 1 ? 'CARD' : 'CARDS'} ${n === 1 ? one : many}`, { color: colors.text });
      y += 19;
    }
    wrap(`${found.byHand + found.noAnswer === 1 ? 'It is' : 'They are'} not recommended here: the game cannot check ${found.byHand + found.noAnswer === 1 ? 'it' : 'them'}, so you would be scoring yourself.`.toUpperCase(), WARN.w - 40).forEach((l, i) => draw(g, cx, top + 101 + i * 10, l, { color: '#a9c4d4', align: 'c' }));
    for (const it of items) line(g, it, screen, colors, t, { align: 'c' });
  }

  // ---------------------------------------------------------------- the finished board
  /** What the bulbs mean at the end, on a sign that hangs from the pipe. thing: the painter of a bulb (bounceView). */
  function drawKey(g, at, { tally, thing, age }) {
    const rows = [['card', 'KNOWN', tally.known], ['gold', 'WON BACK', tally.won], ['dead', 'STILL MISSED', tally.again]];
    const gap = 12;
    const w = rows.reduce((n, [, label, v]) => n + 28 + width(label) + width(String(v)), 0) + gap * 2 + 14;
    const y = at.board.y + 21 - (still() ? 0 : Math.round((1 - clamp((age - 420) / 240, 0, 1)) ** 2 * 90));
    const x = Math.round(at.board.x + (BOARD.w - w) / 2);
    for (const cx of [x + 14, x + w - 15]) for (let j = at.board.y + 12; j < y; j += 1) { g.px(cx, j, j % 3 ? '#7496ab' : '#304e67'); g.px(cx + 1, j, COLORS.edge); }
    box(g, x, y, w, 20, COLORS);
    let cx = x + 7;
    for (const [kind, label, n] of rows) {
      thing(g, kind, cx + 9, y + 10, kind !== 'dead');
      const l = draw(g, cx + 23, y + 7, label, { color: COLORS.dim });
      cx += 28 + l + draw(g, cx + 28 + l, y + 7, String(n), { color: COLORS.text }) + gap;
    }
  }

  // ---------------------------------------------------------------- the results
  const PANEL = { w: 208, h: 246 };
  const TALLY_MS = 900;
  const ALL_TIMES = [['ask', 'QUESTIONS', '#45ceb4'], ['place', 'PLACING', '#e06bb4'], ['aim', 'AIMING', '#ffb340'], ['watch', 'WATCHING', '#7ab4d0']];
  const panelAt = (s) => ({ x: Math.round((s.W - 480) / 2) + 14, y: Math.round((s.H - PANEL.h) / 2) });
  const resultAt = (i, n) => (s) => { const p = panelAt(s); return { x: p.x + 14, y: p.y + PANEL.h - 4 - (n - i) * 12, w: PANEL.w - 28, h: 12 }; };
  const clockText = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

  /** r: { title, score, best, isNewBest, tally, bestShot, bestCombo, bosses, beaten, reviews: { saved, failed }, spent }. age: ms since the panel came. */
  function drawResults(g, screen, { items, r, age, t }) {
    const p = panelAt(screen);
    if (age < 0) return; // the city comes first
    const u = still() ? 1 : clamp(age / 260, 0, 1);
    const y = p.y + Math.round((1 - u) ** 2 * 80);
    const cx = p.x + PANEL.w / 2;
    box(g, p.x, y, PANEL.w, PANEL.h, COLORS);
    draw(g, cx, y + 9, r.title, { color: COLORS.hot, edge: COLORS.edge, align: 'c', scale: width(r.title) * 2 > PANEL.w - 12 ? 1 : 2 });
    const counted = still() ? 1 : clamp((age - 260) / TALLY_MS, 0, 1);
    draw(g, cx, y + 30, 'POWER MADE', { size: 's', color: COLORS.dim, align: 'c' });
    if (age > 700 || still()) drawSaved(g, cx, y + 181, r.reviews);
    draw(g, cx, y + 38, score(r.score * counted), { color: COLORS.text, align: 'c', scale: 3 });
    if (counted >= 1) {
      if (r.bare) draw(g, cx, y + 64, 'NO CARDS, NO BEST SCORE', { color: COLORS.dim, align: 'c' });
      else if (!r.isNewBest) draw(g, cx, y + 64, `BEST ${score(r.best)}`, { color: COLORS.dim, align: 'c' });
      else if (still() || Math.floor(t / 260) % 2 === 0) draw(g, cx, y + 64, r.first ? 'FIRST SCORE' : 'NEW BEST!', { color: COLORS.hot, align: 'c' });
    }
    const rows = [...(r.bare ? [['LONGEST CHAIN', `x${r.bestCombo}`]] : [['KNOWN', r.tally.known], ['WON BACK', r.tally.won], ['STILL MISSED', r.tally.again]]), ['BEST SHOT', r.bestShot], [r.bosses ? 'BOSSES BEATEN' : 'LONGEST CHAIN', r.bosses ? `${r.beaten}/${r.bosses}` : `x${r.bestCombo}`]];
    rows.forEach(([label, value], i) => {
      if (age < 420 + i * 110 && !still()) return;
      const ry = y + 78 + i * 11;
      draw(g, p.x + 16, ry, label, { color: COLORS.dim });
      draw(g, p.x + PANEL.w - 16, ry, String(value), { color: COLORS.text, align: 'r' });
      for (let x = p.x + 20 + width(label); x < p.x + PANEL.w - 22 - width(String(value)); x += 4) g.px(x, ry + 6, COLORS.bar);
    });
    if (age > 1000 || still()) drawTimes(g, p.x + 16, y + 137, PANEL.w - 32, r);
    for (const it of items) line(g, it, screen, COLORS, t, { align: 'c' });
  }

  /** What PolyKit has of it: the reviews it has taken in, or nothing, which is how it starts out. */
  function drawSaved(g, x, y, { saved, failed }) {
    if (!saved && !failed) { draw(g, x, y, 'YOUR SCHEDULE STAYS AS IT WAS', { color: COLORS.dim, align: 'c' }); return; }
    const text = failed ? `${saved} SAVED, ${failed} NOT SAVED` : `${saved} ${saved === 1 ? 'REVIEW' : 'REVIEWS'} SAVED`;
    draw(g, x, y, text, { color: failed ? '#ff8470' : COLORS.good, align: 'c' });
  }

  /** Where the time went: one bar in four colours. */
  function drawTimes(g, x, y, w, { spent, bare }) {
    const TIMES = bare ? ALL_TIMES.slice(1) : ALL_TIMES;
    const all = Math.max(1, TIMES.reduce((n, [k]) => n + spent[k], 0));
    draw(g, x, y, 'TIME', { color: COLORS.dim });
    draw(g, x + w, y, clockText(all), { color: COLORS.text, align: 'r' });
    g.rect(x - 1, y + 10, w + 2, 8, COLORS.bar);
    let from = 0;
    TIMES.forEach(([k, , color], i) => {
      const to = i === TIMES.length - 1 ? w : Math.round((TIMES.slice(0, i + 1).reduce((n, [q]) => n + spent[q], 0) / all) * w);
      if (to > from) { g.rect(x + from, y + 11, to - from, 6, color); }
      from = to;
    });
    TIMES.forEach(([k, label, color], i) => {
      const [lx, ly] = [x + (i % 2) * 92, y + 22 + Math.floor(i / 2) * 9];
      g.rect(lx, ly, 5, 5, color);
      draw(g, lx + 8, ly, `${label} ${Math.round((spent[k] / all) * 100)}%`, { size: 's', color: COLORS.text });
    });
      }

  const api = { drawStrip, drawPrompt, drawButton, drawSteps, drawTools, toolAt, drawTip, drawArrival, BOSS_READY_MS, pickAt, drawPick, warnAt, drawWarning, drawKey, resultAt, drawResults, TALLY_MS };
  parts.bounceScenes = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
