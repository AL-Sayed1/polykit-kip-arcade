// The study games: how their menus look. The study hall with its cabinet, the blackboard where cards are chosen, how to
// play, and the question before an open night is given up. What the arcade's menus already paint comes from menus.js.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { G, canvas, still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width, wrap } = parts.text;
  const { tint, pool } = parts.fx;
  const { drawMini } = parts.miniKip;
  const menus = parts.menus;
  const { box, line, blink, score } = menus;
  const { standing } = parts.kiplingRoomView;
  const { BOSSES, BOSS_IDS, FIRST_BOSSES, FINAL_BOSSES, GADGET_IDS, TOOL_IDS, PAIRS, PAIR_IDS, isTool, isPair, told } = parts.bounceRules;
  const { drawThing, drawTool, drawBadge, drawBoss, COLORS } = parts.bounceView;

  // ---------------------------------------------------------------- the screen of Bounce Back's cabinet, which plays by itself
  const APART = 32; // from one bulb to the next: twenty of them along the 640 pixels of the city
  const hang = (n) => 29 + ((n * 7) % 3) * 3;
  let tiny = null;
  /** The city goes by while a spark hops from bulb to bulb; behind it the windows are lit. */
  function smallCity(w, h, t) {
    const [sky, dark, lit] = ['bounce/sky', 'bounce/city', 'bounce/citylit'].map(pic);
    if (!sky || !dark || !lit) return null;
    const run = still() ? 236 : (Math.floor(t / 44) * 2) % 640;
    tiny ||= { c: canvas(w, h), run: -1 };
    if (tiny.run === run) return tiny.c;
    tiny.run = run;
    const g = new G(tiny.c.getContext('2d'));
    const at = 36; // where the spark is on the screen
    const strip = (img, from, x0, x1, top) => { for (let x = x0; x < x1;) { const sx = (((from + x) % 640) + 640) % 640; const n = Math.min(x1 - x, 640 - sx); g.x.drawImage(img, sx, top, n, h, x, 0, n, h); x += n; } };
    strip(sky, Math.round(run * 0.4), 0, w, 26);
    strip(dark, run - at, at, w, 34);
    strip(lit, run - at, 0, at, 34);
    const height = (d) => { const n = Math.floor((run - d) / APART); const u = (run - d) / APART - n; return hang(n + 20) * (1 - u) + hang(n + 21) * u - 9 - Math.sin(u * Math.PI) * 11; };
    const first = Math.floor((run - at) / APART);
    for (let n = first; n <= first + 3; n += 1) { const x = n * APART - run + at; drawThing(g, 'card', x, hang(n + 20), x <= at); }
    if (!still()) for (let d = 22; d > 0; d -= 3) g.circ(at - d, Math.round(height(d)), d > 12 ? 0 : 1, d > 12 ? '#a84f28' : '#ffb340');
    const img = pic('bounce/spark');
    if (img) g.x.drawImage(img, (run >> 1) % 4 * 19, 0, 19, 19, at - 9, Math.round(height(0)) - 9, 19, 19);
    return tiny.c;
  }

  /** Its name over the cabinet, in its own light; a spark hops along the letters and back again. */
  function drawBeacon(g, x, y, t, hot) {
    pool(g, x + 56, y + 32, hot ? 86 : 74, '#ffb340', hot ? 0.09 : 0.06, 4);
    g.img(pic('title/beacon'), x, y);
    const n = still() ? 5 : (t / 420) % 10; // five hops there, five back
    const u = n < 5 ? n : 10 - n;
    const sx = Math.round(x + 11 + u * 17);
    const sy = Math.round(y + 4 - Math.sin((u % 1) * Math.PI) * 6);
    pool(g, sx, sy, 15, '#ffb340', 0.14, 3);
    const img = pic('bounce/spark');
    if (img) g.x.drawImage(img, (still() ? 0 : Math.floor(t / 40) % 4) * 19, 0, 19, 19, sx - 9, sy - 9, 19, 19);
  }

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
  // The Kiplings have the middle and the largest cabinet; Bounce Back has a sign with its own light. x, y: the cabinet, from
  // the middle and the bottom; name: the letters over it, which can be clicked too; hole: where its screen is; stand: where
  // Kip waits.
  const CABINETS = {
    kiplings: { pic: 'cabinet/kiplings', x: -68, y: -184, w: 136, name: { x: -118, w: 236 }, hole: { x: 21, y: 22, w: 94, h: 56 }, play: 5, stand: 104 },
    bounce_back: { pic: 'cabinet/bounce', x: 140, y: -192, w: 80, name: { x: 124, w: 112 }, hole: { x: 12, y: 29, w: 56, h: 44 }, play: 4, stand: 180 },
  };
  const TOP = 250; // where the names begin, from the bottom
  const cabinetAt = (id) => (s) => ({ x: Math.round(s.W / 2) + CABINETS[id].name.x, y: s.H - TOP, w: CABINETS[id].name.w, h: TOP - 40 });
  const standAt = (id) => (s) => Math.round(s.W / 2) + CABINETS[id].stand;
  const CROWD = [[-93, -35], [-139, -31], [-186, -36]]; // where three of them stand, from the middle and the bottom

  const FOR_FUN = 'These games are for fun: extra practice for when you want a game and not drills. Do not rely on them to study.';
  /** cabinets: their buttons, each with `game` (from the catalogue) and `note`, its best score or what else there is to say. shown: the one the texts are about. sign: the button of the board to the break games, if there is one. crowd: the genes of three Kiplings. walker: the small Kip. */
  function drawHall(g, screen, { cabinets, shown, sign, corner, crowd, walker, look, t }) {
    const { W, H } = screen;
    g.rect(0, 0, W, H, HALL.edge);
    const [ox, oy] = [Math.round((W - 640) / 2), H - 360];
    g.img(pic('title/study'), ox, oy);
    draw(g, W / 2, H - 266, 'STUDY GAMES', { color: HALL.text, edge: HALL.edge, align: 'c' });
    const left = Math.round(W / 2) - 118;
    pool(g, W / 2, H - 218, 132, '#7b58c9', 0.07, 5);
    g.img(pic('title/shelf'), left, H - 360);
    g.img(pic('logo/kiplings'), left, H - 270);
    // the blackboard says what these games are, and what they are not
    const [bx, by] = [ox + 169, oy + 188];
    g.img(pic('title/forfun'), bx - 62, by + 3);
    draw(g, bx + 10, by + 5, 'FOR FUN!', { color: CHALK.hot, align: 'c', scale: 2 });
    ['EXTRA PRACTICE FOR WHEN', 'YOU WANT A GAME'].forEach((l, i) => draw(g, bx, by + 27 + i * 10, l, { color: CHALK.text, align: 'c' }));
    ['DO NOT RELY ON IT', 'TO ACTUALLY STUDY'].forEach((l, i) => draw(g, bx, by + 53 + i * 10, l, { color: CHALK.bad, align: 'c' }));
    for (const item of cabinets) {
      const it = CABINETS[item.game.id];
      const { hole, play, pic: picture } = it;
      const x = Math.round(W / 2) + it.x;
      const mid = x + it.w / 2;
      const hot = screen.hot === item.id;
      const y = H + it.y - (hot ? 3 : 0);
      if (!item.game.room) drawBeacon(g, mid - 56, y - 57, t, hot);
      if (hot) pool(g, mid, y + 50, it.w * 0.54, '#7b58c9', 0.1, 4);
      g.rect(x + hole.x, y + hole.y, hole.w, hole.h, '#05040f');
      const small = item.game.room ? parts.kiplingRoomView.smallRoom(hole.w, hole.h, t) : smallCity(hole.w, hole.h, t);
      if (small) {
        g.img(small, x + hole.x, y + hole.y);
        if (hot && blink(t, 480)) draw(g, mid, y + hole.y + play, 'PLAY', { color: '#ffffff', edge: '#05040f', align: 'c' });
      }
      g.img(pic(picture), x, y);
      if (hot && !item.game.room) for (const [dx, dy] of [[2, 1], [76, 1]]) g.rect(x + dx, y + dy, 2, 22, '#ffffff');
    }
    if (sign) menus.drawSign(g, screen, sign, { title: 'BREAKS', about: 'FIVE GAMES', way: -1, t, who: (x, y) => drawMini(g, x, y, { look, t, pose: 'stand', face: screen.hot === sign.id ? 'happy' : 'open' }) });
    const pets = cabinets.find((it) => it.game.room);
    standing(g, crowd.map((genes, i) => ({ genes, x: Math.round(W / 2) + CROWD[i][0], y: H + CROWD[i][1] })), t, { to: { x: walker.x, y: H - 60 }, glad: screen.hot === pets.id });
    drawMini(g, walker.x, H - 34, { look, t, pose: walker.moving ? 'run' : 'stand', face: walker.moving ? 'open' : 'happy', lean: walker.moving ? walker.facing : 0 });
    draw(g, W / 2, H - 24, shown.game.tagline, { color: HALL.text, edge: HALL.edge, align: 'c' });
    draw(g, W / 2, H - 13, shown.note, { color: HALL.hot, edge: HALL.edge, align: 'c' });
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
  const findAt = (s) => { const b = boardAt(s); return { x: b.x + 214, y: b.y + 20, w: 92, h: 13 }; };
  const clearAt = (s) => { const b = boardAt(s); return { x: b.x + 306, y: b.y + 20, w: 13, h: 13 }; };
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
   * chalk about tonight's cards. find: the text field, and clear: the cross that empties it. saves: whether answers count as reviews. more: whether decks are hidden above and below.
   */
  function drawDecks(g, screen, { title = "TONIGHT'S CARDS", rows, options, start, back, scroll, find, clear, none, summary, saves, off = false, actor, t, empty }) {
    const { W, H } = screen;
    const b = boardAt(screen);
    g.rect(0, 0, W, H, '#05060f');
    g.img(pic('title/decks'), b.x - 80, b.y - 90);
    const at = (x, y, text, o) => draw(g, b.x + x, b.y + y, text, { color: CHALK.text, ...o });
    at(22, 20, title, { scale: 2 });
    const head = (x, text) => at(18 + x, 36, text, { size: 's', color: CHALK.dim, align: 'r' });
    if (!empty) { head(COLUMNS.due, 'DUE'); head(COLUMNS.new, 'NEW'); head(COLUMNS.all, 'ALL'); }
    if (find) {
      // a chalk line under what is typed, and a magnifying glass
      const color = screen.hot === find.id ? CHALK.hot : CHALK.dim;
      const [x, y] = [find.x - 14, find.y];
      for (let i = 0; i < find.w + 27; i += 1) if ((i * 7) % 13) g.rect(x + i, y + 13 + ((i * 5) % 17 === 0 ? 1 : 0), 1, 1, color);
      g.grid(x + 1, y + 4, '.ccc...\nc...c..\nc...c..\nc...c..\n.ccc...\n....cc.\n.....cc', { c: color });
      // under a panel the field itself is away, and its words are painted
      if (!find.el.isConnected) draw(g, find.x, find.y + 4, fitted(find.field.value || find.field.holder, find.w), { color: CHALK.dim });
      if (clear) draw(g, clear.x + 4, clear.y + 4, 'x', { color: screen.hot === clear.id ? CHALK.hot : CHALK.text });
    }
    if (none) none.forEach((l, i) => at(173, 74 + i * 13, l, { color: i ? CHALK.dim : CHALK.text, align: 'c' }));
    if (empty) wrap(empty, 280).forEach((l, i) => at(173, 70 + i * 12, l, { align: 'c' }));
    for (const it of rows) {
      const hot = screen.hot === it.id;
      const color = off ? CHALK.dim : hot ? CHALK.hot : it.on ? CHALK.text : CHALK.dim; // tonight without cards: no deck matters
      if (hot) g.rect(it.x - 3, it.y, it.w + 4, it.h, '#24483f');
      tick(g, it.x + 2, it.y + 2, it.on && !off, color);
      draw(g, it.x + 18, it.y + 3, fitted(it.title.toUpperCase(), 180 - (it.paused ? 40 : it.code ? width(it.code, 's') + 10 : 0)), { color });
      if (it.paused || it.code) draw(g, it.x + 196, it.y + 4, it.paused ? 'PAUSED' : it.code, { size: 's', color: CHALK.dim, align: 'r' });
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
      ['tube', 'Power', 'Points times combo, and some for every card you knew. Fill the tube and the block has light.'],
      ['lamps', 'Five cards a block', 'Each lamp is a card. When they are used up, the block has to be lit.'],
      ['fuse', 'Two fuses', 'A block that stays dark blows one, and without fuses the night is over. Against a last boss, a whole one buys one more spark.'],
      ['gift', 'Two finds', 'After each block you pick two things: appliances for the wall, or tools for the whole night.'],
    ] },
    { title: 'Bosses halfway', rows: FIRST_BOSSES.map((id) => [id, BOSSES[id].name, `${BOSSES[id].trick}. ${BOSSES[id].hit}.`]) },
    { title: 'Last bosses', rows: FINAL_BOSSES.map((id) => [id, BOSSES[id].name, `${BOSSES[id].trick}. ${BOSSES[id].hit}. ${BOSSES[id].gift}.`]) },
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
    { title: 'Good pairs', things: PAIR_IDS.slice(0, 7) },
    { title: 'More good pairs', things: PAIR_IDS.slice(7) },
  ];

  // What nobody has met yet is not given away: a dark shape where that says nothing, and only a question mark for the last bosses.
  const SECRET = [...BOSS_IDS, ...GADGET_IDS, ...TOOL_IDS, ...PAIR_IDS];
  /** A row of the book as this player may read it: { id, name, about, known }. met(id): whether it has turned up in a night. */
  function entry(id, name, about, met) {
    if (!SECRET.includes(id) || met(id)) return { id, name, about, known: true };
    return { id, name: '???', about: BOSS_IDS.includes(id) ? 'You have not met this one yet.' : 'Not found yet.', known: false };
  }
  /** One page: its title and its entries. */
  function pageOf(page, met = () => true) {
    const { title, rows, things } = PAGES[page];
    return { title, things: Boolean(things), entries: things ? things.map((id) => entry(id, told(id).name, told(id).about, met)) : rows.map(([id, name, about]) => entry(id, name, about, met)) };
  }
  const DARK = { fill: '#16283c', edge: '#2f4d6b' };
  const shapes = new Map();
  /** The shape of a thing without anything that is in it. */
  function shape(g, id, x, y, paint) {
    let c = shapes.get(id);
    if (!c) {
      c = canvas(80, 80);
      const q = c.getContext('2d');
      paint(new G(q), 40, 40);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = DARK.fill;
      q.fillRect(0, 0, 80, 80);
      shapes.set(id, c);
    }
    g.img(c, x - 40, y - 40);
  }
  function unmet(g, id, x, y, big) {
    if (FINAL_BOSSES.includes(id)) { g.rr(x - 19, y - 19, 39, 39, 6, DARK.edge); g.rr(x - 18, y - 18, 37, 37, 5, DARK.fill); draw(g, x + 1, y - 10, '?', { color: DARK.edge, align: 'c', scale: 3 }); return; }
    shape(g, id, x, y, big ? (q, a, b) => drawBoss(q, id, a, b, 0) : isTool(id) ? (q, a, b) => drawTool(q, id, a - 9, b - 9) : (q, a, b) => drawThing(q, id, a, b, false));
  }

  function sign(g, kind, x, y, t, look) {
    if (['card', 'gold', 'dead', 'plain'].includes(kind)) { if (kind === 'card' || kind === 'gold') pool(g, x, y, 15, '#ee8130', 0.1, 3); drawThing(g, kind, x, y, kind !== 'dead' && kind !== 'plain' && blink(t, 900)); return; }
    if (kind === 'kip') { drawMini(g, x, y + 18, { look, t, face: 'tough' }); return; }
    if (BOSS_IDS.includes(kind)) { drawBoss(g, kind, x, y + ({ moon: -5, sheep: 6 }[kind] || 0), blink(t, 700) ? 0 : 2); return; }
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

  /** The two things of a pair, side by side. Before it was found there is only a sign that something is missing here. */
  function twoOf(g, id, x, y, known) {
    if (!known) { for (const dx of [-10, 11]) { g.rr(x + dx - 9, y - 9, 19, 19, 4, DARK.edge); g.rr(x + dx - 8, y - 8, 17, 17, 3, DARK.fill); draw(g, x + dx + 1, y - 3, '?', { color: DARK.edge, align: 'c' }); } return; }
    PAIRS[id].of.forEach((one, i) => { const cx = x + (i ? 11 : -10); if (isTool(one)) drawTool(g, one, cx - 9, y - 9); else drawThing(g, one, cx, y, false); });
  }

  function drawHow(g, screen, { items, page, t, age, look = {}, met }) {
    tint(g, 0, 0, screen.W, screen.H, COLORS.edge, 0.86 * clamp(age / 140, 0, 1));
    const p = howAt(screen);
    box(g, p.x, p.y, HOW.w, HOW.h, COLORS);
    const { title, things, entries } = pageOf(page, met);
    draw(g, p.x + HOW.w / 2, p.y + 9, title.toUpperCase(), { color: COLORS.hot, edge: COLORS.edge, align: 'c', scale: 2 });
    PAGES.forEach((_, i) => g.rect(p.x + HOW.w / 2 - PAGES.length * 4 + i * 8, p.y + 28, 5, 3, i === page ? COLORS.hot : COLORS.bar));
    if (things) {
      const tall = Math.floor(164 / Math.ceil(entries.length / 2));
      entries.forEach(({ id, name, about, known }, i) => {
        const [x, y] = [p.x + 12 + (i % 2) * 202, p.y + 37 + Math.floor(i / 2) * tall];
        const wide = isPair(id) ? 12 : 0;
        if (wide) twoOf(g, id, x + 20, y + Math.round(tall / 2), known); else if (!known) unmet(g, id, x + 14, y + Math.round(tall / 2), false); else if (isTool(id)) drawTool(g, id, x + 5, y + Math.round(tall / 2) - 9); else drawThing(g, id, x + 14, y + Math.round(tall / 2), !still() && Math.floor(t / 700) % entries.length === i);
        const lines = wrap(about, 158 - wide);
        const top = y + Math.round((tall - 9 - lines.length * 9) / 2);
        draw(g, x + 34 + wide, top, name.toUpperCase(), { color: known ? COLORS.hot : COLORS.dim });
        lines.forEach((l, k) => draw(g, x + 34 + wide, top + 10 + k * 9, l, { color: known ? COLORS.text : COLORS.dim }));
      });
    }
    else {
      const tall = Math.floor(162 / entries.length);
      entries.forEach(({ id: kind, name, about, known }, i) => {
        const y = p.y + 38 + i * tall;
        const lines = wrap(about, HOW.w - 96);
        const top = y + Math.round((tall - 12 - lines.length * 10) / 2);
        if (known) sign(g, kind, p.x + 40, y + Math.round(tall / 2), t, look); else unmet(g, kind, p.x + 40, y + Math.round(tall / 2), true);
        draw(g, p.x + 78, top, name.toUpperCase(), { color: known ? COLORS.hot : COLORS.dim });
        lines.forEach((l, k) => draw(g, p.x + 78, top + 12 + k * 10, l, { color: known ? COLORS.text : COLORS.dim }));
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

  const api = { FOR_FUN, drawHall, cabinetAt, standAt, ROWS, findAt, clearAt, deckRow, optRow, startAt, backAt, scrollAt, stepAt, kipAt, drawDecks, PAGES, pageOf, howButton, drawHow, askAt, drawAsk, drawWaiting, HALL };
  parts.deskScenes = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
