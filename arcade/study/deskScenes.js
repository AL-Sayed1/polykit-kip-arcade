// The study games: how their menus look. The study hall with its cabinet, the blackboard where cards are chosen, how to
// play, and the question before an open night is given up. What the arcade's menus already paint comes from menus.js.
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
  const { box, line, blink, score } = parts.menus;
  const { BOSSES, GADGET_IDS, TOOL_IDS, isTool, told } = parts.bounceRules;
  const { drawThing, drawTool, drawBadge, drawBoss, COLORS } = parts.bounceView;
  const { BOSS_ORDER } = parts.bounceScenes;

  /** The longest start of a text that fits, with dots when something is missing. */
  function fitted(text, room, size) {
    if (width(text, size) <= room) return text;
    let cut = text;
    while (cut && width(`${cut}...`, size) > room) cut = cut.slice(0, -1);
    return `${cut.trimEnd()}...`;
  }

  // ---------------------------------------------------------------- the study hall
  const HALL = { text: '#d6fffa', hot: '#ffb45c', dim: '#7b58c9', edge: '#05040f', bar: '#30246a' };
  const CHALK = { text: '#dfeedd', hot: '#ffd970', dim: '#7fa595', good: '#8fe0b8', bad: '#ff9c8c' };
  const cabinetAt = (s) => ({ x: Math.round(s.W / 2) - 40, y: s.H - 192, w: 80, h: 152 });
  const SCREEN_HOLE = { x: 12, y: 29, w: 56, h: 44 };

  const FOR_FUN = 'These games are for fun: extra practice for when you want a game and not drills. Do not rely on them to study.';
  /** walker: the small Kip. */
  function drawHall(g, screen, { item, corner, meta, best, walker, look, t }) {
    const { W, H } = screen;
    g.rect(0, 0, W, H, HALL.edge);
    const [ox, oy] = [Math.round((W - 640) / 2), H - 360];
    g.img(pic('title/study'), ox, oy);
    draw(g, W / 2, H - 250, 'STUDY GAMES', { color: HALL.text, edge: HALL.edge, align: 'c', scale: 3 });
    draw(g, W / 2, H - 222, 'YOUR OWN CARDS, AND SOMETHING THAT LIGHTS UP', { color: HALL.hot, edge: HALL.edge, align: 'c' });
    // the blackboard says what these games are, and what they are not
    const [bx, by] = [ox + 181, oy + 188];
    g.img(pic('title/forfun'), bx - 62, by + 3);
    draw(g, bx + 10, by + 5, 'FOR FUN!', { color: CHALK.hot, align: 'c', scale: 2 });
    ['EXTRA PRACTICE FOR WHEN', 'YOU WANT A GAME'].forEach((l, i) => draw(g, bx, by + 27 + i * 10, l, { color: CHALK.text, align: 'c' }));
    ['DO NOT RELY ON IT', 'TO ACTUALLY STUDY'].forEach((l, i) => draw(g, bx, by + 53 + i * 10, l, { color: CHALK.bad, align: 'c' }));
    const hot = screen.hot === item.id;
    const y = item.y - (hot ? 3 : 0);
    if (hot) pool(g, item.x + 40, y + 50, 58, '#7b58c9', 0.1, 4);
    const hole = SCREEN_HOLE;
    g.rect(item.x + hole.x, y + hole.y, hole.w, hole.h, '#05040f');
    const small = smallTitle(meta.id, hole.w, hole.h);
    if (small) {
      g.img(small, item.x + hole.x, y + hole.y);
      if (!hot) tint(g, item.x + hole.x, y + hole.y, hole.w, hole.h, '#05040f', 0.35);
      else if (blink(t, 480)) draw(g, item.x + 40, y + hole.y + 33, 'PLAY', { color: '#ffffff', edge: '#05040f', align: 'c' });
    }
    g.img(pic('cabinet/bounce'), item.x, y);
    if (hot) for (const [dx, dy] of [[2, 1], [76, 1]]) g.rect(item.x + dx, y + dy, 2, 22, '#ffffff');
    drawMini(g, walker.x, H - 34, { look, t, pose: walker.moving ? 'run' : 'stand', face: walker.moving ? 'open' : 'happy', lean: walker.moving ? walker.facing : 0 });
    draw(g, W / 2, H - 24, meta.tagline, { color: HALL.text, edge: HALL.edge, align: 'c' });
    draw(g, W / 2, H - 13, best > 0 ? `BEST ${score(best)}` : 'NO SCORE YET', { color: HALL.hot, edge: HALL.edge, align: 'c' });
    for (const it of corner) draw(g, it.x + it.w - 2, it.y + 4, it.label.toUpperCase(), { size: 's', color: screen.hot === it.id ? HALL.hot : HALL.text, edge: HALL.edge, align: 'r' });
  }

  // ---------------------------------------------------------------- the blackboard: which cards tonight
  const ROWS = 6; // decks that fit on it at once
  const ROW = 13;
  const boardAt = (s) => ({ x: Math.round(s.W / 2) - 240, y: s.H - 270 }); // the middle 480 of the picture
  const deckRow = (i) => (s) => { const b = boardAt(s); return { x: b.x + 18, y: b.y + 46 + i * ROW, w: 300, h: ROW }; };
  const optRow = (i) => (s) => { const b = boardAt(s); return { x: b.x + 18, y: b.y + 143 + i * ROW, w: 310, h: ROW }; };
  const startAt = (s) => { const b = boardAt(s); return { x: b.x + 118, y: b.y + 207, w: 110, h: 16 }; };
  const backAt = (s) => { const b = boardAt(s); return { x: b.x + 18, y: b.y + 207, w: 70, h: 16 }; };
  const scrollAt = (way) => (s) => { const b = boardAt(s); return { x: b.x + 320, y: b.y + (way < 0 ? 46 : 46 + ROW * (ROWS - 1)), w: 12, h: ROW }; };
  const COLUMNS = { due: 228, new: 262, all: 298 }; // where their numbers end, in a row
  const VALUE = { from: 112, to: 306 };
  const kipAt = (s) => { const b = boardAt(s); return { x: b.x + 414, y: b.y + 214 }; };
  /** A click on the left half of a value steps back, anywhere else forward. */
  const stepAt = (xInside) => (xInside !== null && xInside > VALUE.from && xInside < (VALUE.from + VALUE.to) / 2 ? -1 : 1);

  function tick(g, x, y, on, color) {
    g.rect(x, y, 9, 9, color); g.rect(x + 1, y + 1, 7, 7, '#1a3530');
    if (on) for (const [dx, dy] of [[2, 4], [3, 5], [4, 6], [5, 5], [6, 3], [7, 1], [8, -1]]) g.rect(x + dx, y + dy, 1, 2, CHALK.hot);
  }

  /**
   * rows: the deck buttons on it now, each { deck } or { all: true } with `on`. options: { label, value }. summary: lines of
   * chalk about tonight's cards. saves: whether answers count as reviews. more: whether decks are hidden above and below.
   */
  function drawDecks(g, screen, { rows, options, start, back, scroll, summary, saves, actor, t, empty }) {
    const { W, H } = screen;
    const b = boardAt(screen);
    g.rect(0, 0, W, H, '#05060f');
    g.img(pic('title/decks'), b.x - 80, b.y - 90);
    const at = (x, y, text, o) => draw(g, b.x + x, b.y + y, text, { color: CHALK.text, ...o });
    at(22, 20, "TONIGHT'S CARDS", { scale: 2 });
    const head = (x, text) => at(18 + x, 36, text, { size: 's', color: CHALK.dim, align: 'r' });
    if (!empty) { head(COLUMNS.due, 'DUE'); head(COLUMNS.new, 'NEW'); head(COLUMNS.all, 'ALL'); }
    if (empty) wrap(empty, 280).forEach((l, i) => at(173, 70 + i * 12, l, { align: 'c' }));
    for (const it of rows) {
      const hot = screen.hot === it.id;
      const color = hot ? CHALK.hot : it.on ? CHALK.text : CHALK.dim;
      if (hot) g.rect(it.x - 3, it.y, it.w + 4, it.h, '#24483f');
      tick(g, it.x + 2, it.y + 2, it.on, color);
      draw(g, it.x + 18, it.y + 3, fitted(it.title.toUpperCase(), 180 - (it.paused ? 40 : 0)), { color });
      if (it.paused) draw(g, it.x + 196, it.y + 4, 'PAUSED', { size: 's', color: CHALK.dim, align: 'r' });
      for (const k of ['due', 'new', 'all']) draw(g, it.x + COLUMNS[k], it.y + 3, String(it.counts[k]), { color: it.counts[k] ? color : CHALK.dim, align: 'r' });
    }
    for (const it of scroll) draw(g, it.x + 3, it.y + 3, it.way < 0 ? '^' : 'v', { color: screen.hot === it.id ? CHALK.hot : CHALK.text });
    for (let x = 20; x < 326; x += 3) for (const y of [139, 183]) if ((x * 7) % 11) g.rect(b.x + x, b.y + y + ((x * 5) % 13 === 0 ? 1 : 0), 2, 1, CHALK.dim);
    for (const it of options) {
      const hot = screen.hot === it.id;
      if (hot) g.rect(it.x - 3, it.y, it.w + 4, it.h, '#24483f');
      draw(g, it.x + 2, it.y + 3, it.row.label.toUpperCase(), { color: hot ? CHALK.text : CHALK.dim });
      draw(g, it.x + (VALUE.from + VALUE.to) / 2, it.y + 3, it.row.value.toUpperCase(), { color: hot ? CHALK.hot : CHALK.text, align: 'c' });
      for (const [x, sign] of [[VALUE.from, '<'], [VALUE.to - 6, '>']]) draw(g, it.x + x, it.y + 3, sign, { color: hot && blink(t, 300) ? CHALK.hot : CHALK.dim });
    }
    draw(g, b.x + 173, b.y + 187, summary.text.toUpperCase(), { color: summary.bad ? CHALK.bad : CHALK.good, align: 'c' });
    if (!empty) draw(g, b.x + 173, b.y + 198, saves ? 'EVERY ANSWER IS SAVED AS A REVIEW IN POLYKIT' : 'JUST FOR FUN: YOUR POLYKIT SCHEDULE STAYS AS IT IS', { size: 's', color: CHALK.dim, align: 'c' });
    if (start) {
      const hot = screen.hot === start.id && !start.disabled;
      const ink = start.disabled ? CHALK.dim : hot ? '#1a3530' : CHALK.hot;
      if (hot) g.rect(start.x, start.y, start.w, start.h, CHALK.hot);
      for (const [x, y, w, h] of [[0, 0, start.w, 1], [0, start.h - 1, start.w, 1], [0, 0, 1, start.h], [start.w - 1, 0, 1, start.h]]) g.rect(start.x + x, start.y + y, w, h, start.disabled ? CHALK.dim : CHALK.hot);
      draw(g, start.x + start.w / 2, start.y + 5, start.label.toUpperCase(), { color: ink, align: 'c' });
    }
    draw(g, back.x + 2, back.y + 5, '< BACK', { color: screen.hot === back.id ? CHALK.hot : CHALK.text });
    const k = kipAt(screen);
    g.x.globalAlpha = 0.5; g.ell(k.x, k.y, 30, 2, '#05060f'); g.x.globalAlpha = 1;
    actor.draw(g, k.x, k.y, { arms: 'hang' });
  }

  // ---------------------------------------------------------------- how to play
  const HOW = { w: 420, h: 226 };
  const howAt = (s) => ({ x: Math.round((s.W - HOW.w) / 2), y: Math.round((s.H - HOW.h) / 2) + 4 });
  const howButton = (i) => (s) => { const p = howAt(s); return { x: p.x + [12, 160, 308][i], y: p.y + HOW.h - 20, w: 100, h: 14 }; };
  const PAGES = [
    { title: 'One turn', rows: [
      ['1', 'Answer a card', 'One of your own Study Hub cards. The game marks it for you.'],
      ['card', 'Hang a bulb', 'Known? A new bulb is yours. Hang it anywhere on the wall.'],
      ['spark', 'Fire a spark', 'Aim and let go. It bounces around, and every bulb it hits makes power.'],
    ] },
    { title: 'What is on the wall', rows: [
      ['card', 'Bulb: 10', 'A card you knew. The first hit of a shot also raises the combo by one.'],
      ['gold', 'Gold bulb: 30', 'A card you missed first and knew later.'],
      ['dead', 'Broken bulb', 'A card you missed. It halves the combo until you win the card back.'],
      ['plain', 'Bolt: 1', 'Always there. Good for bouncing.'],
    ] },
    { title: 'The night', rows: [
      ['tube', 'Power', 'Points times combo. Fill the tube and the block has light.'],
      ['lamps', 'Five cards a block', 'Each lamp is a card. When they are used up, the block has to be lit.'],
      ['fuse', 'Two fuses', 'A block that stays dark blows one. Without fuses the night is over.'],
      ['gift', 'One of three', 'After each block you pick an appliance for the wall, or a tool that works all night.'],
    ] },
    { title: 'Bosses', rows: BOSS_ORDER.map((id) => [id, BOSSES[id].name, `${BOSSES[id].trick}. ${BOSSES[id].hit}.`]) },
    { title: 'Keys', rows: [
      ['mouse', 'Mouse', 'Click a spot to hang something, move to aim, click to fire. Rest on a bulb to see its card.'],
      ['keys', 'Keyboard', 'Arrows and Enter hang things. Left and right aim, Shift for small steps, Space fires.'],
      ['esc', 'Pause', 'Esc or P. Close the arcade whenever you like: the night waits where you left it.'],
    ] },
    { title: 'Good to know', rows: [
      ['fun', 'For fun', 'Extra practice for when you want a game and not drills. Do not rely on it to study.'],
      ['calm', 'Your schedule', 'Playing does not change when PolyKit asks a card. Options has a switch to save reviews.'],
      ['deck', 'Which cards', 'Cards you have not had here lately come first, so a whole deck comes by in a few nights.'],
    ] },
    { title: 'Appliances', things: GADGET_IDS.slice(0, 8) },
    { title: 'More appliances', things: GADGET_IDS.slice(8) },
    { title: 'Tools', things: TOOL_IDS },
  ];

  function sign(g, kind, x, y, t) {
    if (['card', 'gold', 'dead', 'plain'].includes(kind)) { if (kind === 'card' || kind === 'gold') pool(g, x, y, 15, '#ee8130', 0.1, 3); drawThing(g, kind, x, y, kind !== 'dead' && kind !== 'plain' && blink(t, 900)); return; }
    if (BOSS_ORDER.includes(kind)) { drawBoss(g, kind, x, y, blink(t, 700) ? 0 : 2); return; }
    if (kind === 'spark') { const img = pic('bounce/spark'); pool(g, x, y, 14, '#ffb340', 0.14, 3); if (img) g.x.drawImage(img, (still() ? 0 : Math.floor(t / 40) % 4) * 19, 0, 19, 19, x - 9, y - 9, 19, 19); return; }
    if (kind === 'fuse') { const img = pic('bounce/fuse'); if (img) g.x.drawImage(img, 0, 0, 18, 40, x - 9, y - 20, 18, 40); return; }
    if (kind === 'gift') { drawThing(g, 'toaster', x - 6, y, false); drawBadge(g, 0, x + 5, y - 14); return; }
    if (kind === 'tube') { g.rr(x - 6, y - 14, 13, 29, 4, COLORS.edge); g.rect(x - 3, y - 11, 7, 23, '#1f364c'); const h = still() ? 14 : Math.round(4 + (t / 60) % 20); g.rect(x - 3, y + 12 - h, 7, h, '#ee8130'); g.rect(x - 2, y + 12 - h, 2, h, '#ffb340'); return; }
    if (kind === 'lamps') { for (let i = 0; i < 5; i += 1) { g.rect(x - 18 + i * 8, y - 3, 6, 6, COLORS.edge); g.rect(x - 17 + i * 8, y - 2, 4, 4, i < 2 ? '#4c2b2a' : i === 2 && blink(t, 400) ? '#ffffff' : '#ffb340'); } return; }
    if (kind === 'fun') { g.img(pic('title/forfun'), x - 9, y - 8); return; }
    if (kind === 'deck') { for (const [dx, dy, ink] of [[4, -4, '#7ab4d0'], [1, -1, '#bfe4ef'], [-2, 2, '#fff3c4']]) { g.rr(x - 9 + dx, y - 10 + dy, 18, 14, 2, COLORS.edge); g.rr(x - 8 + dx, y - 9 + dy, 16, 12, 2, ink); } g.hline(x - 7, y + 1, 10, '#a84f28'); g.hline(x - 7, y + 4, 7, '#a84f28'); return; }
    if (kind === 'calm') { g.rr(x - 11, y - 11, 23, 23, 3, COLORS.edge); g.rr(x - 10, y - 10, 21, 21, 2, '#fff3c4'); g.rect(x - 10, y - 10, 21, 6, '#d9483c'); for (let i = 0; i < 6; i += 1) g.rect(x - 7 + (i % 3) * 6, y - 1 + Math.floor(i / 3) * 6, 3, 3, i === 4 ? '#45ceb4' : '#c9ae86'); return; }
    const text = { 1: '?', mouse: 'CLICK', keys: '< >', esc: 'ESC' }[kind];
    const w = Math.max(18, width(text) + 9);
    g.rr(x - w / 2 - 1, y - 9, w + 2, 20, 4, COLORS.edge); g.rr(x - w / 2, y - 8, w, 16, 3, '#fff3c4'); g.hline(x - w / 2 + 2, y + 7, w - 4, '#a84f28');
    draw(g, x, y - 3, text, { color: COLORS.edge, align: 'c' });
  }

  function drawHow(g, screen, { items, page, t, age }) {
    tint(g, 0, 0, screen.W, screen.H, COLORS.edge, 0.86 * clamp(age / 140, 0, 1));
    const p = howAt(screen);
    box(g, p.x, p.y, HOW.w, HOW.h, COLORS);
    const { title, rows, things } = PAGES[page];
    draw(g, p.x + HOW.w / 2, p.y + 9, title.toUpperCase(), { color: COLORS.hot, edge: COLORS.edge, align: 'c', scale: 2 });
    PAGES.forEach((_, i) => g.rect(p.x + HOW.w / 2 - PAGES.length * 4 + i * 8, p.y + 28, 5, 3, i === page ? COLORS.hot : COLORS.bar));
    if (things) {
      const tall = Math.floor(164 / Math.ceil(things.length / 2));
      things.forEach((id, i) => {
        const [x, y] = [p.x + 12 + (i % 2) * 202, p.y + 37 + Math.floor(i / 2) * tall];
        if (isTool(id)) drawTool(g, id, x + 5, y + Math.round(tall / 2) - 9); else drawThing(g, id, x + 14, y + Math.round(tall / 2), !still() && Math.floor(t / 700) % things.length === i);
        const lines = wrap(told(id).about, 158);
        const top = y + Math.round((tall - 9 - lines.length * 9) / 2);
        draw(g, x + 34, top, told(id).name.toUpperCase(), { color: COLORS.hot });
        lines.forEach((l, k) => draw(g, x + 34, top + 10 + k * 9, l, { color: COLORS.text }));
      });
    }
    else {
      const tall = Math.floor(162 / rows.length);
      rows.forEach(([kind, name, about], i) => {
        const y = p.y + 38 + i * tall;
        const lines = wrap(about, HOW.w - 96);
        const top = y + Math.round((tall - 12 - lines.length * 10) / 2);
        sign(g, kind, p.x + 40, y + Math.round(tall / 2), t);
        draw(g, p.x + 78, top, name.toUpperCase(), { color: COLORS.hot });
        lines.forEach((l, k) => draw(g, p.x + 78, top + 12 + k * 10, l, { color: COLORS.text }));
      });
    }
    for (const it of items) line(g, it, screen, COLORS, t, { align: 'c' });
  }

  // ---------------------------------------------------------------- a question before something is lost
  const ASK = { w: 280, h: 112 };
  const askAt = (i, n) => (s) => ({ x: Math.round(s.W / 2) - 90, y: Math.round(s.H / 2) + ASK.h / 2 - 8 - (n - i) * 13, w: 180, h: 13 });
  function drawAsk(g, screen, { items, title, text, colors, t }) {
    tint(g, 0, 0, screen.W, screen.H, colors.edge, 0.8);
    const [x, y] = [Math.round(screen.W / 2) - ASK.w / 2, Math.round(screen.H / 2) - ASK.h / 2];
    box(g, x, y, ASK.w, ASK.h, colors);
    draw(g, x + ASK.w / 2, y + 11, title.toUpperCase(), { color: colors.hot, edge: colors.edge, align: 'c', scale: width(title.toUpperCase()) * 2 > ASK.w - 16 ? 1 : 2 });
    wrap(text, ASK.w - 30).forEach((l, i) => draw(g, x + ASK.w / 2, y + 34 + i * 10, l, { color: colors.text, align: 'c' }));
    for (const it of items) line(g, it, screen, colors, t, { align: 'c' });
  }

  /** While PolyKit is asked for the cards. */
  function drawWaiting(g, screen, text, t, colors) {
    const dots = '.'.repeat(1 + (Math.floor(t / 300) % 3));
    const w = width(text.toUpperCase()) + 34;
    box(g, Math.round(screen.W / 2 - w / 2), Math.round(screen.H / 2) - 11, w, 22, colors);
    draw(g, Math.round(screen.W / 2 - w / 2) + 12, Math.round(screen.H / 2) - 4, `${text.toUpperCase()}${dots}`, { color: colors.text });
  }

  const api = { FOR_FUN, drawHall, cabinetAt, ROWS, deckRow, optRow, startAt, backAt, scrollAt, stepAt, kipAt, drawDecks, PAGES, howButton, drawHow, askAt, drawAsk, drawWaiting, HALL };
  parts.deskScenes = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
