// Kip Break Arcade: how the menus look. Each menu is a list of buttons for the screen and a function that paints them:
// the arcade hall, a game's title and options, the pause and result screens, Kip's call when the break is over, and
// the score line every game shares.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width, wrap } = parts.text;
  const { tint, pool } = parts.fx;
  const { smallTitle } = parts.titles;
  const { drawMini } = parts.miniKip;

  const LINE = 12;
  const score = (n) => String(Math.max(0, Math.round(n || 0)));
  const blink = (t, ms = 420) => still() || Math.floor(t / ms) % 2 === 0;

  /** A dark box with a lit rim, corners cut like the logos'. */
  function box(g, x, y, w, h, colors) {
    g.rr(x - 2, y - 2, w + 4, h + 5, 5, colors.edge);
    g.rr(x - 1, y - 1, w + 2, h + 2, 4, colors.bar);
    g.rr(x, y, w, h, 3, colors.edge);
    g.hline(x + 3, y + 1, w - 6, colors.dim);
  }

  /** One line of a menu. The one in use steps to the right behind an arrow. */
  function line(g, it, screen, colors, t, { align = 'l', text = it.label.toUpperCase() } = {}) {
    const hot = screen.hot === it.id;
    const nudge = hot && !still() ? Math.round(Math.sin(t / 130)) : 0;
    if (align === 'c') {
      const x = Math.round(it.x + it.w / 2);
      const w = width(text);
      draw(g, x, it.y + 3, text, { color: hot ? colors.hot : colors.text, edge: colors.edge, align: 'c' });
      if (hot) { draw(g, x - (w >> 1) - 11 + nudge, it.y + 3, '>', { color: colors.hot, edge: colors.edge }); draw(g, x + (w >> 1) + 7 - nudge, it.y + 3, '<', { color: colors.hot, edge: colors.edge }); }
      return;
    }
    if (hot) draw(g, it.x + 2 + nudge, it.y + 3, '>', { color: colors.hot, edge: colors.edge });
    draw(g, it.x + (hot ? 12 : 8), it.y + 3, text, { color: hot ? colors.hot : colors.text, edge: colors.edge });
  }

  /** Everything behind a menu steps back. */
  const dim = (g, screen, color, amount) => tint(g, 0, 0, screen.W, screen.H, color, amount);

  // ---------------------------------------------------------------- the title
  /** Places n lines at the bottom left. */
  const titleLine = (i, n) => (s) => ({ x: 10, y: s.H - 9 - (n - i) * LINE, w: 130, h: LINE });

  /** under: the note goes below the two lines and not over them, where a game has something painted there. */
  function drawTitle(g, screen, { items, colors, t, best, difficulty, note, under = false }) {
    for (const it of items) line(g, it, screen, colors, t);
    const x = screen.W - 10;
    const y = screen.H - (under ? 8 : 0);
    draw(g, x, under ? y - 2 : y - 36, note, { size: 's', color: colors.dim, edge: colors.edge, align: 'r' });
    draw(g, x, y - 26, best > 0 ? `BEST ${score(best)}` : 'NO SCORE YET', { color: colors.text, edge: colors.edge, align: 'r' });
    draw(g, x, y - 14, difficulty, { color: colors.hot, edge: colors.edge, align: 'r' });
  }

  // ---------------------------------------------------------------- options
  const ROW = 15;
  const optionRow = (i, n) => (s) => ({ x: Math.round(s.W / 2) - 150, y: Math.round(s.H / 2) - Math.round((n * ROW) / 2) + 2 + i * ROW, w: 300, h: ROW });
  const VALUE_X = 128; // where the values' column starts in a row
  const optionBack = (n) => (s) => ({ x: Math.round(s.W / 2) - 60, y: Math.round(s.H / 2) - Math.round((n * ROW) / 2) + n * ROW + 34, w: 120, h: LINE });

  /** A click on the left half of a value steps back, anywhere else forward. */
  const optionStep = (xInside) => (xInside !== null && xInside > VALUE_X && xInside < VALUE_X + (300 - VALUE_X) / 2 ? -1 : 1);

  function drawOptions(g, screen, { items, rows, colors, t, about }) {
    dim(g, screen, colors.edge, 0.8);
    const first = items[0];
    const n = rows.length;
    draw(g, screen.W / 2, first.y - 30, 'OPTIONS', { color: colors.hot, edge: colors.edge, align: 'c', scale: 2 });
    box(g, first.x - 6, first.y - 5, 312, n * ROW + 10, colors);
    rows.forEach((row, i) => {
      const it = items[i];
      const hot = screen.hot === it.id;
      if (hot) g.rect(it.x - 3, it.y + 1, it.w + 6, ROW - 2, colors.bar);
      draw(g, it.x + 6, it.y + 4, row.label.toUpperCase(), { color: hot ? colors.text : colors.dim, edge: hot ? null : colors.edge });
      const mid = it.x + VALUE_X + (it.w - VALUE_X) / 2;
      draw(g, mid, it.y + 4, row.value.toUpperCase(), { color: row.locked ? colors.dim : hot ? colors.hot : colors.text, align: 'c' });
      if (!row.locked) { draw(g, it.x + VALUE_X + 2, it.y + 4, '<', { color: hot && blink(t, 300) ? colors.hot : colors.dim }); draw(g, it.x + it.w - 8, it.y + 4, '>', { color: hot && blink(t, 300) ? colors.hot : colors.dim }); }
    });
    wrap(about, 300).slice(0, 2).forEach((l, i) => draw(g, screen.W / 2, first.y + n * ROW + 12 + i * 10, l, { color: colors.text, edge: colors.edge, align: 'c' }));
    line(g, items.at(-1), screen, colors, t, { align: 'c' });
  }

  // ---------------------------------------------------------------- pause
  const pauseLine = (i, n) => (s) => ({ x: Math.round(s.W / 2) - 70, y: Math.round(s.H / 2) - Math.round((n * 14) / 2) + 10 + i * 14, w: 140, h: 14 });

  function drawPause(g, screen, { items, colors, t, hint }) {
    dim(g, screen, colors.edge, 0.66);
    const top = items[0].y;
    const h = items.length * 14;
    const hints = wrap(hint, 250);
    box(g, Math.round(screen.W / 2) - 92, top - 36, 184, h + 46, colors);
    draw(g, screen.W / 2, top - 26, 'PAUSED', { color: colors.hot, edge: colors.edge, align: 'c', scale: 2 });
    for (const it of items) line(g, it, screen, colors, t, { align: 'c' });
    hints.forEach((l, i) => draw(g, screen.W / 2, top + h + 22 + i * 10, l, { color: colors.text, edge: colors.edge, align: 'c' }));
  }

  function drawCountdown(g, screen, n, age, colors) {
    dim(g, screen, colors.edge, 0.35);
    const u = clamp(age / 180, 0, 1);
    draw(g, screen.W / 2, screen.H / 2 - 24 - (still() ? 0 : Math.round((1 - u) * 10)), String(n), { color: colors.hot, edge: colors.edge, align: 'c', scale: 6 });
    draw(g, screen.W / 2, screen.H / 2 + 28, 'GET READY', { color: colors.text, edge: colors.edge, align: 'c' });
  }

  // ---------------------------------------------------------------- results
  const TALLY_MS = 900;
  const resultsX = (s) => Math.round(s.W / 2) + 46;
  const resultLine = (i, n) => (s) => ({ x: resultsX(s) - 90, y: Math.round(s.H / 2) + 104 - (n - i) * LINE, w: 180, h: LINE });

  /** r: { title, score, best, isNewBest, rows: [[label, value]], reward, actor }. age: ms since it opened. */
  function drawResults(g, screen, { items, r, colors, age, t }) {
    dim(g, screen, colors.edge, 0.74);
    const u = still() ? 1 : clamp(age / 260, 0, 1);
    const cx = resultsX(screen);
    const slide = Math.round((1 - u) ** 2 * 60);
    const top = Math.round(screen.H / 2) - 112 + slide;
    box(g, cx - 104, top, 208, 222, colors);
    draw(g, cx, top + 10, r.title.toUpperCase(), { color: colors.hot, edge: colors.edge, align: 'c', scale: width(r.title) * 2 > 196 ? 1 : 2 });
    const counted = still() ? 1 : clamp((age - 260) / TALLY_MS, 0, 1);
    draw(g, cx, top + 36, 'SCORE', { size: 's', color: colors.dim, align: 'c' });
    draw(g, cx, top + 45, score(r.score * counted), { color: colors.text, align: 'c', scale: 3 });
    if (counted >= 1) {
      if (r.isNewBest) { if (blink(t, 260)) draw(g, cx, top + 72, 'NEW BEST!', { color: colors.hot, align: 'c' }); } else draw(g, cx, top + 72, `BEST ${score(r.best)}`, { color: colors.dim, align: 'c' });
    }
    r.rows.forEach(([label, value], i) => {
      if (age < 500 + i * 160 && !still()) return;
      const y = top + 88 + i * 12;
      draw(g, cx - 88, y, label.toUpperCase(), { color: colors.dim });
      draw(g, cx + 88, y, String(value).toUpperCase(), { color: colors.text, align: 'r' });
      const from = cx - 88 + width(label.toUpperCase()) + 4;
      for (let x = from; x < cx + 84 - width(String(value).toUpperCase()); x += 4) g.px(x, y + 6, colors.bar);
    });
    if (counted >= 1) draw(g, cx, top + 90 + r.rows.length * 12, r.reward, { color: colors.hot, align: 'c' });
    for (const it of items) line(g, it, screen, colors, t, { align: 'c' });
    const kx = cx - 164;
    const ky = Math.round(screen.H / 2) + 84;
    pool(g, kx, ky - 34, 62, r.actor.glow(), 0.05, 5);
    g.ell(kx, ky, 38, 3, colors.edge);
    r.actor.draw(g, kx, ky, { arms: r.happy ? 'up' : 'hang' });
    r.actor.drawBubble(g, { x: kx, y: ky - 84 }, screen.W, -1);
  }

  // ---------------------------------------------------------------- the arcade hall
  const STEP = 88;
  const hallX = (s) => Math.round((s.W - STEP * 5 + 8) / 2);
  const cabinetAt = (i) => (s) => ({ x: hallX(s) + i * STEP, y: s.H - 192, w: 80, h: 152 });
  const SCREEN_HOLE = { x: 12, y: 29, w: 56, h: 44 };
  const ART = { planet_jam: 'planets', overdue: 'books', signal_untangle: 'signal', late_lecture: 'lecture', lofi_tapper: 'lofi' };
  let genes = null; // of the Kipling on the board to the study games
  const HALL = { text: '#d6fffa', hot: '#ffb45c', dim: '#7b58c9', edge: '#05040f', bar: '#30246a' };

  // A lit board on two chains that leads to the other hall. way: 1 to the right, -1 to the left.
  const signAt = (way) => (s) => ({ x: Math.round(s.W / 2) + (way > 0 ? 121 : -237), y: s.H - 243, w: 116, h: 40 });
  /** who(x, y): paints somebody who stands on it, with the feet there. */
  function drawSign(g, screen, it, { title, about, way, t, who }) {
    const hot = screen.hot === it.id;
    const { x, y } = it;
    if (hot) pool(g, x + 58, y + 20, 74, '#ff5fb0', 0.1, 4);
    g.img(pic('title/sign'), x, y - 13);
    const glow = hot ? '#ffc0e6' : '#ff5fb0';
    for (const [rx, ry, rw, rh] of [[5, 5, 106, 1], [5, 34, 106, 1], [5, 5, 1, 30], [110, 5, 1, 30]]) g.rect(x + rx, y + ry, rw, rh, glow);
    who(x + (way > 0 ? 22 : 96), y + 34);
    const tx = x + (way > 0 ? 45 : 73);
    const align = way > 0 ? 'l' : 'r';
    draw(g, tx, y + 11, title, { color: hot ? '#ffffff' : HALL.text, edge: HALL.edge, align });
    draw(g, tx, y + 23, about, { size: 's', color: HALL.hot, edge: HALL.edge, align });
    const step = hot && !still() ? Math.round(Math.sin(t / 130)) : 0;
    for (const i of [0, 1, 2]) if (!hot || still() || Math.floor(t / 160) % 4 !== i) g.grid(x + (way > 0 ? 90 + i * 5 + step : 22 - i * 5 - step), y + 23, way > 0 ? 'a..\n.a.\n..a\n.a.\na..' : '..a\n.a.\na..\n.a.\n..a', { a: glow });
  }

  /** games: [{ meta, item, locked, level, best }]; sign: the button of the board to the study games, if there is one; walker: { x, facing, moving } is the small Kip. */
  function drawHall(g, screen, { games, corner, sign, walker, look, t, header, note }) {
    const { W, H } = screen;
    g.rect(0, 0, W, H, HALL.edge);
    g.img(pic('title/hall'), Math.round((W - 640) / 2), H - 360);
    const logo = pic('logo/arcade');
    if (logo) g.img(logo, (W - logo.width) / 2, H - 268);
    if (sign) {
      const { standing } = parts.kiplingRoomView;
      genes ||= parts.kiplingGenes.strangers(parts.kiplingWorld.dice(20), 1)[0].genes;
      drawSign(g, screen, sign, { title: 'STUDY', about: 'KIPLINGS!', way: 1, t, who: (x, y) => standing(g, [{ genes, x, y }], t, { glad: screen.hot === sign.id }) });
    }
    let about = null;
    for (const { meta, item, locked, level, best } of games) {
      const hot = screen.hot === item.id;
      const y = item.y - (hot && !locked ? 3 : 0);
      if (hot && !locked) { pool(g, item.x + 40, y + 50, 58, '#7b58c9', 0.1, 4); about = { meta, best }; }
      if (hot && locked) about = { locked: level };
      const small = smallTitle(meta.id, SCREEN_HOLE.w, SCREEN_HOLE.h);
      g.rect(item.x + SCREEN_HOLE.x, y + SCREEN_HOLE.y, SCREEN_HOLE.w, SCREEN_HOLE.h, '#05040f');
      if (small && !locked) {
        g.img(small, item.x + SCREEN_HOLE.x, y + SCREEN_HOLE.y);
        if (!hot) tint(g, item.x + SCREEN_HOLE.x, y + SCREEN_HOLE.y, SCREEN_HOLE.w, SCREEN_HOLE.h, '#05040f', 0.35);
        else if (blink(t, 480)) draw(g, item.x + 40, y + SCREEN_HOLE.y + 33, 'PLAY', { color: '#ffffff', edge: '#05040f', align: 'c' });
      }
      g.img(pic(`cabinet/${ART[meta.id]}`), item.x, y);
      if (locked) {
        tint(g, item.x + 1, y, 78, 152, '#0b0820', 0.72);
        g.grid(item.x + 33, y + 40, '....kkkkkk....\n...kDDDDDDk...\n..kDDkkkkDDk..\n..kDDk..kDDk..\n..kDDk..kDDk..\n.kkkkkkkkkkkk.\nkoooooooooooyk\nkoooookkooooyk\nkoooookkooooyk\nkooooookoooook\nkooooooooooook\n.kkkkkkkkkkkk.', { D: '#9a9ab8', o: '#ffb45c', y: '#ffe0a0', k: '#05040f' });
        draw(g, item.x + 40, y + 58, `LV ${level}`, { color: '#ffb45c', edge: '#05040f', align: 'c' });
      }
      if (hot) for (const [dx, dy] of [[2, 1], [76, 1]]) g.rect(item.x + dx, y + dy, 2, 22, '#ffffff');
    }
    drawMini(g, walker.x, H - 34, { look, t, pose: walker.moving ? 'run' : 'stand', face: walker.moving ? 'open' : 'happy', lean: walker.moving ? walker.facing : 0 });
    const lineY = H - 24;
    if (about?.locked) draw(g, W / 2, lineY, `UNLOCKS AT KIP LV ${about.locked}`, { color: HALL.hot, edge: HALL.edge, align: 'c' });
    else if (about) {
      draw(g, W / 2, lineY, about.meta.tagline, { color: HALL.text, edge: HALL.edge, align: 'c' });
      draw(g, W / 2, lineY + 11, about.best > 0 ? `BEST ${score(about.best)}` : 'NO SCORE YET', { color: HALL.hot, edge: HALL.edge, align: 'c' });
    } else if (sign && screen.hot === sign.id) {
      draw(g, W / 2, lineY, 'The study games: Kiplings, Bounce Back.'.toUpperCase(), { color: HALL.text, edge: HALL.edge, align: 'c' });
      draw(g, W / 2, lineY + 11, 'THIS WAY', { color: HALL.hot, edge: HALL.edge, align: 'c' });
    } else draw(g, W / 2, lineY, note, { color: HALL.text, edge: HALL.edge, align: 'c' });
    draw(g, 6, 6, header, { size: 's', color: HALL.hot, edge: HALL.edge });
    for (const it of corner) draw(g, it.x + it.w - 2, it.y + 4, it.label.toUpperCase(), { size: 's', color: screen.hot === it.id ? HALL.hot : HALL.text, edge: HALL.edge, align: 'r' });
  }

  // ---------------------------------------------------------------- in a game
  /** The score at the top left, the best beside the pause button at the top right. pause: that button. */
  function drawHud(g, screen, { score: now, best, colors, pause, paused = false, extra = null }) {
    draw(g, 8, 6, 'SCORE', { size: 's', color: colors.dim, edge: colors.edge });
    draw(g, 8, 14, score(now), { color: colors.text, edge: colors.edge, scale: 2 });
    if (extra) draw(g, 8, 33, extra, { size: 's', color: colors.hot, edge: colors.edge });
    const right = pause ? pause.x - 6 : screen.W - 8;
    draw(g, right, 6, 'BEST', { size: 's', color: colors.dim, edge: colors.edge, align: 'r' });
    draw(g, right, 14, score(Math.max(best, now)), { color: now > best && best > 0 ? colors.hot : colors.text, edge: colors.edge, align: 'r' });
    if (pause) drawPauseButton(g, screen, { pause, colors, paused });
  }
  function drawPauseButton(g, screen, { pause, colors, paused = false }) {
    const hot = screen.hot === pause.id;
    g.rr(pause.x, pause.y, pause.w, pause.h, 3, colors.edge);
    g.rr(pause.x + 1, pause.y + 1, pause.w - 2, pause.h - 2, 2, hot ? colors.hot : colors.bar);
    const ink = hot ? colors.edge : colors.text;
    if (paused) for (let i = 0; i < 4; i += 1) g.vline(pause.x + 6 + i, pause.y + 4 + i, 8 - i * 2, ink);
    else { g.rect(pause.x + 5, pause.y + 4, 2, 8, ink); g.rect(pause.x + 9, pause.y + 4, 2, 8, ink); }
  }
  const pauseButton = (s) => ({ x: s.W - 22, y: 6, w: 16, h: 16 });

  // ---------------------------------------------------------------- the break is over
  const CALL = { w: 100, h: 48 };
  const CALL_COLORS = { text: '#fff6e0', hot: '#ffc45c', dim: '#e5a23c', edge: '#170d0a', bar: '#8f3820' };
  // Clear of the logo on a title, of the score in a game, and of Kip's bubble next to the results.
  const callAt = (s, where) => (where === 'title' ? { x: Math.round((s.W - CALL.w) / 2), y: s.H - CALL.h - 5 } : { x: 6, y: where === 'results' ? 6 : 42 });
  const callLine = (i, where) => (s) => { const at = callAt(s, where()); return { x: at.x + 4, y: at.y + 18 + i * LINE, w: CALL.w - 8, h: LINE }; };

  /** What to do now that the break is over. The words are Kip's, wherever he is in the game (core.js: tellBreak). */
  function drawCall(g, screen, { items, where, t }) {
    const { x, y } = callAt(screen, where);
    box(g, x, y, CALL.w, CALL.h, CALL_COLORS);
    draw(g, x + CALL.w / 2, y + 7, 'BREAK IS OVER', { color: CALL_COLORS.hot, align: 'c' });
    for (const it of items) line(g, it, screen, CALL_COLORS, t);
  }

  const api = { LINE, score, dim, blink, box, line, titleLine, drawTitle, optionRow, optionBack, optionStep, drawOptions, pauseLine, drawPause, drawCountdown, resultLine, TALLY_MS, drawResults, cabinetAt, drawHall, signAt, drawSign, drawHud, drawPauseButton, pauseButton, callLine, drawCall, HALL };
  parts.menus = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
