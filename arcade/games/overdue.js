// Kip Break Arcade: Overdue. Library books slide in one after another, Kip on top; what hangs over the edge when one is
// dropped is cut off, a clean drop keeps the whole width, and the returns desk is a hundred books up. The rules
// (createPile) know nothing of the screen.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { GAME_QUIPS, normalizeDifficulty } = parts.catalog;
  const { registerGame } = parts.registry;
  const { clamp, still, rnd, pickOne } = parts.kipPixel;
  const { pic } = parts.images;
  const { drawMini } = parts.miniKip;
  const { draw } = parts.text;
  const { pool } = parts.fx;

  // TUNING. Speeds in px a second; `clean` is how far off, in px, still counts as a clean drop. Past the goal the books get
  // faster without end.
  const PILE_TUNING = Object.freeze({
    WIDTH: 120,
    SWING: 116, // how far a book's middle gets from the pile's, either way
    GROWTH: 6, // px a book gains on a long enough streak
    GOAL: 100,
    easy: Object.freeze({ speed: 88, faster: 1, top: 170, clean: 6, streak: 3 }),
    normal: Object.freeze({ speed: 106, faster: 1.6, top: 225, clean: 4, streak: 4 }),
    hard: Object.freeze({ speed: 130, faster: 2.2, top: 290, clean: 3, streak: 5 }),
  });
  const KINDS = 12; // spines in assets/books/spines.png
  const THICK = 14; // px, one book

  /** The pile: x is the left edge, 0 the middle of the first book. `from` is where on its spine a book's left edge is. */
  function createPile({ difficulty = 'normal', rng = Math.random } = {}) {
    const cfg = PILE_TUNING[difficulty] || PILE_TUNING.normal;
    const { WIDTH, SWING, GROWTH } = PILE_TUNING;
    const books = [{ x: -WIDTH / 2, w: WIDTH, from: 0, kind: 5, cutLeft: false, cutRight: false }];
    let last = 5;
    let streak = 0;
    let best = 0;
    let moving = null;

    function slideIn() {
      const top = books.at(-1);
      let kind = Math.floor(rng() * KINDS);
      if (kind === last) kind = (kind + 1) % KINDS;
      last = kind;
      const dir = books.length % 2 ? 1 : -1;
      moving = { x: top.x - dir * SWING, w: top.w, dir, kind, speed: Math.min(cfg.top, cfg.speed + (books.length - 1) * cfg.faster) + Math.max(0, books.length - 1 - PILE_TUNING.GOAL) * 4, home: top.x };
    }
    slideIn();

    return {
      books,
      get moving() { return moving; },
      get streak() { return streak; },
      get best() { return best; },
      get height() { return books.length - 1; },
      update(dt) {
        if (!moving) return;
        moving.x += moving.dir * moving.speed * (dt / 1000);
        const off = moving.x - moving.home;
        if (Math.abs(off) > SWING) { moving.x = moving.home + Math.sign(off) * (2 * SWING - Math.abs(off)); moving.dir = -Math.sign(off); }
      },
      /** Drops it. { clean, streak, grown, cut: { x, w, side, from, kind } | null, book } or { miss: true, book }. */
      drop() {
        if (!moving) return null;
        const under = books.at(-1);
        const m = moving;
        const off = m.x - under.x;
        const spare = (WIDTH - m.w) / 2;
        const book = { x: m.x, w: m.w, from: spare, kind: m.kind, cutLeft: false, cutRight: false };
        if (Math.abs(off) >= m.w - 1) { moving = null; streak = 0; return { miss: true, book }; }
        let cut = null;
        let grown = 0;
        const clean = Math.abs(off) <= cfg.clean;
        if (clean) {
          streak += 1;
          best = Math.max(best, streak);
          book.x = under.x;
          if (streak >= cfg.streak && book.w < WIDTH) { grown = Math.min(GROWTH, WIDTH - book.w); book.w += grown; book.x -= grown / 2; book.from -= grown / 2; }
        } else {
          streak = 0;
          const over = Math.abs(off);
          book.w -= over;
          if (off > 0) { book.cutRight = true; cut = { x: book.x + book.w, w: over, side: 1, from: spare + book.w, kind: m.kind }; } else { cut = { x: book.x, w: over, side: -1, from: spare, kind: m.kind }; book.x += over; book.from += over; book.cutLeft = true; }
        }
        books.push(book);
        slideIn();
        return { clean, streak, grown, cut, book };
      },
    };
  }

  /** Points for a book: ten, and more for each clean one in a row. */
  const pointsFor = (clean, streak) => 10 + (clean ? 5 + Math.min(10, streak) * 5 : 0);

  // ---------------------------------------------------------------- the game
  const COLORS = { text: '#fff4d8', hot: '#ffd97a', dim: '#a9c2e6', edge: '#07060f', bar: '#7f1f35' };
  const FLOOR = 236; // where the pile stands, on the 480 x 270 view
  const PLACES = [[10, 'THE GALLERY'], [20, 'THROUGH THE ROOF'], [45, 'IN THE CLOUDS'], [65, 'NORTHERN LIGHTS'], [76, 'THE MOON']];
  const PAPER = ['#f3e4c3', '#fff4d8', '#cbb08a'];

  function create({ screen, actor, audio, prefs = {}, fx, look, onScore, onFinish, best = 0, rng = Math.random }) {
    const view = () => ({ x: Math.round((screen.W - 480) / 2), y: screen.H - 270 });
    const pile = createPile({ difficulty: normalizeDifficulty(prefs.difficulty), rng });
    const guide = prefs.edgeLines !== 'off';
    let score = 0;
    let done = false;
    let now = 0;
    let cam = 0;
    let falling = null; // a dropped book on its last few pixels: { t, result }
    let wideRing = null; // the light round a clean drop
    let beaten = false;
    let quietUntil = 0;
    let face = 'open';
    let faceUntil = 0;
    const scraps = []; // pieces that were cut off
    const leaves = []; // loose pages
    const kip = { x: 0, y: 0, hop: 0, from: null, riding: false, off: 0, fall: null };
    const speak = (line, ms = 2600) => { if (now > quietUntil) { actor.say(line, ms); quietUntil = now + ms + 3500; } };
    const pull = (f, ms) => { face = f; faceUntil = now + ms; };
    /** The screen's place for x on the pile and the top of book n. */
    const sx = (x) => view().x + 240 + x;
    const sy = (n) => view().y + FLOOR - 4 - n * THICK + Math.round(cam);

    function page(x, y, vx, vy) { leaves.push({ x, y, vx, vy, t: rnd(0, 6), life: 2600 }); if (leaves.length > 40) leaves.shift(); }

    function drop() {
      if (done || falling || !pile.moving) return;
      falling = { t: 0, x: pile.moving.x, w: pile.moving.w, kind: pile.moving.kind };
      audio.drop();
    }

    function settle() {
      const r = pile.drop();
      const n = pile.height;
      falling = null;
      if (r.miss) {
        done = true;
        scraps.push({ x: r.book.x, y: 0, n: n + 1, w: r.book.w, from: r.book.from, kind: r.book.kind, vx: Math.sign(r.book.x - pile.books.at(-1).x) * 26, vy: 20, a: 0, va: Math.sign(r.book.x - pile.books.at(-1).x) * 1.6, capLeft: true, capRight: true });
        kip.fall = { vx: Math.sign(r.book.x - pile.books.at(-1).x) * 34, vy: -70 };
        audio.lose();
        fx.shake(3);
        pull('hurt', 9000);
        const { height } = pile;
        onFinish(score, { title: height >= PILE_TUNING.GOAL ? 'Returned, and then some' : 'That is a late fee', happy: height >= 20, rows: [['Books stacked', height], ['Best clean streak', pile.best], ['To the returns desk', height >= PILE_TUNING.GOAL ? 'Made it' : `${PILE_TUNING.GOAL - height} to go`]] });
        return;
      }
      const { book } = r;
      const y = sy(n);
      const got = pointsFor(r.clean, r.streak);
      score += got;
      onScore(score);
      if (r.clean) {
        audio.merge(Math.min(12, r.streak));
        wideRing = { age: 0, book, n, color: r.grown ? '#7fe0a0' : '#ffd97a' };
        const wx = actor.line ? sx(book.x + book.w) + 40 : sx(book.x + book.w / 2); // beside the pile while his bubble is over it
        fx.word(wx, y - 34, r.streak > 1 ? `CLEAN X${r.streak}` : 'CLEAN', { color: r.streak > 2 ? '#ffd97a' : '#fff4d8', edge: '#07060f', scale: r.streak > 4 ? 2 : 1 });
        if (r.grown) fx.word(wx, y - 20, 'WIDER!', { color: '#7fe0a0', edge: '#07060f' });
        for (const s of [0, 1]) fx.burst(sx(book.x + s * book.w), y + 7, 5 + Math.min(10, r.streak), { colors: ['#ffd97a', '#fff4d8', '#ff7a5e'], speed: 70, spread: 1.6, angle: s ? 0 : Math.PI, life: 380 });
        pull('happy', 700);
      } else {
        audio.land();
        const c = r.cut;
        scraps.push({ x: c.x, y: 0, n, w: c.w, from: c.from, kind: c.kind, vx: c.side * rnd(24, 44), vy: -20, a: 0, va: c.side * rnd(2, 4), capLeft: c.side < 0, capRight: c.side > 0 });
        const edge = sx(c.side > 0 ? c.x : c.x + c.w);
        fx.burst(edge, y + 6, 10, { colors: PAPER, speed: 60, up: 20, spread: 2.4, angle: c.side > 0 ? 0 : Math.PI });
        for (let i = 0; i < Math.min(4, 1 + c.w / 14); i += 1) page(edge, y + rnd(0, 8), c.side * rnd(10, 40), rnd(-40, -10));
        fx.shake(Math.min(3, 0.6 + c.w / 18));
        pull(c.w > 24 ? 'wow' : 'squeeze', 700);
        if (book.w < 34) speak(pickOne(['That is a bookmark, not a book.', 'I am standing on a pamphlet!', 'Little feet. Little feet.']));
      }
      if (score > best && best > 0 && !beaten) { beaten = true; fx.word(view().x + 240, view().y + 60, 'NEW BEST!', { color: '#ffd97a', edge: '#07060f', scale: 2, life: 1500 }); audio.coin(); }
      const place = PLACES.find(([at]) => at === n);
      if (place) {
        audio.coin();
        fx.word(view().x + 240, view().y + 74, place[1], { color: '#fff4d8', edge: '#07060f', scale: 2, life: 2000, rise: 10 });
        speak(pickOne(GAME_QUIPS.overdue.milestone), 2800);
      }
      if (n === PILE_TUNING.GOAL) {
        score += 1000;
        onScore(score);
        audio.win();
        fx.flash('#fff2c4', 300, 0.7);
        fx.word(view().x + 240, view().y + 70, 'RETURNED!', { color: '#ffd97a', edge: '#7f1f35', scale: 3, life: 2600 });
        speak('Hello! I would like to return... all of these.', 3600);
      }
      // he keeps his feet on what is left
      const edge = Math.min(8, book.w / 3);
      kip.riding = false;
      kip.off = 0;
      kip.goal = clamp(kip.x, book.x + edge, book.x + book.w - edge);
      kip.n = n;
    }

    function moveKip(dt) {
      const s = dt / 1000;
      if (kip.fall) { kip.x += kip.fall.vx * s; kip.fall.vy += 420 * s; kip.y += kip.fall.vy * s; return; }
      kip.hop = Math.max(0, kip.hop - dt);
      const m = falling || pile.moving;
      if (!m) return;
      if (!kip.riding) {
        if (kip.goal !== undefined) kip.x += (kip.goal - kip.x) * Math.min(1, dt / 60);
        // the next book has come under his feet: he steps up
        const [a, b] = [m.x + Math.min(10, m.w / 4), m.x + m.w - Math.min(10, m.w / 4)];
        if (kip.x > a && kip.x < b) { kip.riding = true; kip.hop = 260; kip.off = kip.x - (m.x + m.w / 2); audio.step(0); }
      } else {
        kip.off *= Math.max(0, 1 - dt / 260);
        kip.x = m.x + m.w / 2 + kip.off;
      }
    }

    /** x: its left edge on the screen. */
    function drawBook(g, x, y, b, { capLeft = !b.cutLeft, capRight = !b.cutRight } = {}) {
      const spines = pic('books/spines');
      const w = Math.round(b.w);
      const left = Math.round(x);
      if (!spines || w < 1) return;
      const from = clamp(Math.round(b.from), 0, 120 - w);
      g.x.drawImage(spines, from, b.kind * THICK, w, THICK, left, y, w, THICK);
      if (capLeft) g.x.drawImage(spines, 0, b.kind * THICK, 3, THICK, left, y, 3, THICK);
      else { g.rect(left, y + 1, 1, 11, '#07060f'); g.rect(left + 1, y + 2, 2, 9, '#f3e4c3'); g.rect(left + 1, y + 6, 2, 1, '#cbb08a'); }
      if (capRight) g.x.drawImage(spines, 117, b.kind * THICK, 3, THICK, left + w - 3, y, 3, THICK);
      else { g.rect(left + w - 1, y + 1, 1, 11, '#07060f'); g.rect(left + w - 3, y + 2, 2, 9, '#f3e4c3'); g.rect(left + w - 3, y + 6, 2, 1, '#cbb08a'); }
    }

    return {
      colors: COLORS,
      pile,
      get state() { return { score, height: pile.height, streak: pile.streak, done }; },
      pace: () => 1 + Math.min(0.14, pile.height / 500),
      hudNote: () => `BOOKS ${pile.height}`,
      update(dt, over) {
        now += dt;
        const s = dt / 1000;
        cam += (Math.max(0, pile.height * THICK - 72) - cam) * Math.min(1, dt / 190);
        for (const c of scraps) { c.vy += 420 * s; c.x += c.vx * s; c.y += c.vy * s; c.a += c.va * s; }
        while (scraps.length && scraps[0].y > 420) scraps.shift();
        for (const l of leaves) { l.t += s * 4; l.vy += (22 - l.vy) * Math.min(1, s * 3); l.vx *= 1 - s; l.x += (l.vx + Math.cos(l.t) * 26) * s; l.y += l.vy * s; l.life -= dt; }
        for (let i = leaves.length - 1; i >= 0; i -= 1) if (leaves[i].life < 0) leaves.splice(i, 1);
        if (wideRing && (wideRing.age += dt) > 420) wideRing = null;
        if (over) { moveKip(dt); return; }
        if (falling) { falling.t += dt; if (falling.t >= 70) settle(); } else pile.update(dt);
        moveKip(dt);
      },
      pointer(type, x, y, e) { if (type === 'down' && !e?.button) drop(); },
      key(type, code) {
        if (!['Space', 'ArrowDown', 'Enter', 'KeyS', 'ArrowUp'].includes(code)) return false;
        if (type === 'down') drop();
        return true;
      },
      draw(g) {
        const v = view();
        const wave = still() ? 0 : 1;
        const world = pic('books/world');
        const c = Math.round(cam);
        g.rect(0, 0, screen.W, screen.H, '#07060f');
        const roof = screen.H - 1560 + c; // the top of the painting on the screen
        if (roof > 0) for (let i = 0; i < 70; i += 1) { const y = (i * 71 + c) % screen.H; if (y < roof) g.px((i * 137) % screen.W, y, i % 5 ? '#46609f' : '#e4efff'); }
        g.img(world, v.x - 80, roof);

        // the pile, from a little under the screen's edge up
        const { books, moving } = pile;
        const top = books.length - 1;
        for (let n = Math.max(0, Math.floor((c - 60) / THICK)); n <= top; n += 1) drawBook(g, sx(books[n].x), sy(n), books[n]);
        const last = books[top];
        if (wideRing) {
          const u = wideRing.age / 420;
          const d = Math.round(2 + u * 12);
          const [x, y, w] = [sx(wideRing.book.x) - d, sy(wideRing.n) - d, Math.round(wideRing.book.w) + d * 2];
          g.x.globalAlpha = 1 - u;
          for (const [a, b, e, f] of [[x, y, w, 1], [x, y + THICK + d * 2 - 1, w, 1], [x, y, 1, THICK + d * 2], [x + w - 1, y, 1, THICK + d * 2]]) g.rect(a, b, e, f, wideRing.color);
          g.x.globalAlpha = 1;
        }

        // the next one, and where its edges have to be
        let ride = sy(top);
        const m = falling || moving;
        if (m && !done) {
          const y = sy(top + 1) - (falling ? Math.round(9 * (1 - falling.t / 70)) : 9);
          ride = y;
          if (guide) for (const x of [last.x, last.x + last.w - 1]) for (let q = sy(top) - 2; q > sy(top) - 32; q -= 4) g.rect(sx(x), q, 1, 2, '#6f8cc4');
          g.x.globalAlpha = 0.35;
          g.rect(sx(Math.max(m.x, last.x)), sy(top), Math.max(0, Math.min(m.x + m.w, last.x + last.w) - Math.max(m.x, last.x)), 2, '#07060f');
          g.x.globalAlpha = 1;
          drawBook(g, sx(m.x), y, { ...m, from: (120 - m.w) / 2 });
          if (!falling && wave) for (let i = 0; i < 3; i += 1) g.hline(sx(m.dir > 0 ? m.x - 8 - i * 6 : m.x + m.w + 3 + i * 6), y + 3 + i * 3, 5, '#a9c2e6');
        }
        for (const p of scraps) {
          const [x, y] = [sx(p.x + p.w / 2), sy(p.n) + p.y + 7];
          if (y > screen.H + 60) continue;
          g.x.save();
          g.x.translate(Math.round(x), Math.round(y));
          g.x.rotate(Math.round(p.a / 0.2) * 0.2);
          drawBook(g, -p.w / 2, -7, p, { capLeft: p.capLeft, capRight: p.capRight });
          g.x.restore();
        }

        // Kip
        const stand = kip.riding || kip.fall ? ride : sy(top);
        const jump = kip.hop > 0 ? Math.sin((kip.hop / 260) * Math.PI) * 11 : 0;
        const lean = kip.riding && m && !falling ? -m.dir * 0.7 : 0;
        const thin = last.w < 40 && !done;
        drawMini(g, sx(kip.x) + (thin && wave ? Math.round(Math.sin(now / 70)) : 0), stand - jump + kip.y + 1, { look, t: now, pose: kip.fall ? 'hurt' : jump > 2 ? 'jump' : 'stand', face: now < faceUntil ? face : thin ? 'squeeze' : 'open', lean: lean * wave });

        for (const l of leaves) { const w = 3 + Math.round(Math.abs(Math.cos(l.t)) * 4); g.rect(l.x - 1, l.y - 1, w + 2, 6, '#07060f'); g.rect(l.x, l.y, w, 4, '#f3e4c3'); if (w > 5) g.hline(l.x + 1, l.y + 1, w - 3, '#97655c'); }

        // how far to the Moon
        const [mx, my, tall] = [v.x + 458, v.y + 62, 150];
        const up = clamp(pile.height / PILE_TUNING.GOAL, 0, 1);
        g.rr(mx - 3, my + 8, 7, tall, 3, '#07060f');
        for (let i = 0; i < tall - 2; i += 1) { const q = 1 - i / (tall - 2); g.rect(mx - 2, my + 9 + i, 5, 1, q <= up ? (q > 0.76 ? '#a9c2e6' : q > 0.65 ? '#3aa39a' : q > 0.45 ? '#6f8cc4' : q > 0.2 ? '#46609f' : '#c58f6a') : '#1d2856'); }
        for (const [at] of PLACES) g.hline(mx - 4, my + 8 + Math.round(tall * (1 - at / PILE_TUNING.GOAL)), 9, '#07060f');
        pool(g, mx, my, 12, '#e4efff', 0.12, 2);
        g.circ(mx, my, 8, '#07060f'); g.circ(mx, my, 7, '#a9c2e6'); g.circ(mx - 1, my - 1, 5, '#e4efff'); g.circ(mx + 2, my + 2, 1, '#6f8cc4'); g.circ(mx - 3, my, 1, '#6f8cc4');
        const ky = my + 8 + Math.round(tall * (1 - up));
        g.rr(mx - 8, ky - 5, 17, 11, 3, '#07060f'); g.rr(mx - 7, ky - 4, 15, 9, 2, '#e0693f'); g.rect(mx - 5, ky - 2, 9, 5, '#2b1712'); g.rect(mx - 3, ky - 1, 1, 3, '#ffc45c'); g.rect(mx + 1, ky - 1, 1, 3, '#ffc45c');
        draw(g, mx + 12, my + tall + 14, up < 1 ? `${PILE_TUNING.GOAL - pile.height} TO GO` : 'RETURNED', { size: 's', color: COLORS.dim, edge: COLORS.edge, align: 'r' });

        if (!done && pile.height === 0 && Math.floor(now / 480) % 2) draw(g, v.x + 240, v.y + 100, 'DROP IT WHEN THE EDGES LINE UP', { color: COLORS.hot, edge: COLORS.edge, align: 'c' });
        actor.drawBubble(g, { x: sx(kip.x) - 14, y: stand - 34 }, screen.W, -1);
      },
    };
  }

  registerGame({ id: 'overdue', create, pictures: ['books/world', 'books/spines'] });

  const api = { PILE_TUNING, createPile, pointsForBook: pointsFor };
  parts.overdue = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
