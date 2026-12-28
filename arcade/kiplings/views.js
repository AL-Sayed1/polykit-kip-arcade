// Kiplings: the views of the dial besides the room itself. The Meadow with everybody who moved out, the hill cut open with
// all rooms at once, one Kipling from close by, and the table where the genes of two of them lie side by side.
// Every view is made by a function of c, what base.js shares: { buttons(), draw(g, dt), enter?, pointer?, key?, hint }.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp, canvas } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width } = parts.text;
  const { tint } = parts.fx;
  const { INK, icon, habit, panel, well, plank, fit, lines, sign, gene, cell } = parts.kiplingPieces;
  const { SLOTS, showing, habitsOf, special, chances } = parts.kiplingGenes;
  const { ROOMS, ROOM_IDS } = parts.kiplingRooms;
  const words = parts.kiplingWords;
  const Life = parts.kiplingLife;
  const { createCloseView } = parts.kiplingCloseView;
  const { TABLE } = parts.kiplingOlympics;

  const SCALE = 157 / 480;
  const HALL = { w: 157, h: 62 }; // one room in the hill
  const PLACE = { attic: [70, 44], stage: [239, 44], nest: [70, 118], kitchen: [239, 118], workshop: [70, 192], pond: [239, 192] };
  const GLASS = { attic: [78, 19, 10], nest: [80, 20, 11], kitchen: [78, 17, 10], workshop: [30, 24, 8], pond: [98, 14, 9] }; // the round window of a small room: its middle and how far the glass goes
  const DAYS = (n) => `${n} ${n === 1 ? 'day' : 'days'} old`;
  const AGE = { baby: 'Baby', kid: 'Kid', grown: 'Grown', elder: 'Elder' };
  const backdrop = (g, c, name, color = '#1a1018') => { g.rect(0, 0, c.screen.W, c.screen.H, color); g.img(pic(`kiplings/${name}`), c.ox - 80, c.oy - 90); };
  /** A picture as it looks in the dark, by: 0 to 1. Only what is painted gets darker, so it still lies over others. */
  const darker = new Map();
  function dimmed(name, by) {
    const image = pic(`kiplings/${name}`);
    const step = Math.round(by * 20) / 20;
    if (!image || !step) return image;
    const had = darker.get(name);
    if (had?.step === step && had.image === image) return had.c;
    const c = had?.c || canvas(image.width, image.height);
    const x = c.getContext('2d');
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.clearRect(0, 0, c.width, c.height);
    x.drawImage(image, 0, 0);
    x.globalCompositeOperation = 'source-atop'; x.globalAlpha = step; x.fillStyle = '#101640';
    x.fillRect(0, 0, c.width, c.height);
    darker.set(name, { step, image, c });
    return c;
  }
  const title = (g, c, text, y = 32) => draw(g, c.mid, c.top + y, text, { color: INK.hot, edge: INK.edge, align: 'c', scale: 2 });

  // ---------------------------------------------------------------- the hill, cut open
  function homeView(c) {
    let held = null; // { id, x, y, from, moved }
    const slot = (id) => ({ x: c.ox + PLACE[id][0], y: c.oy + PLACE[id][1] });
    const inRoom = (x, y) => ROOM_IDS.find((id) => { const s = slot(id); return x >= s.x && x < s.x + HALL.w && y >= s.y && y < s.y + HALL.h; }) || null;
    const spot = (id, o) => { const s = slot(id); return { x: s.x + clamp(o.x, 14, 466) * SCALE, y: s.y + 57 + (Math.min(o.y, 202) - 202) * 0.29 }; };
    function near(x, y) {
      let best = null;
      for (const [id, { w }] of c.keeper.rooms) for (const k of w.kips) { const p = spot(id, k); const d = Math.hypot(p.x - x, p.y - 8 - y); if (d < 12 && (!best || d < best.d)) best = { d, id: k.id, room: id }; }
      return best;
    }
    return {
      hint: 'Click a room to go in. Pull a Kipling into another room to move it there.',
      enter() { held = null; },
      grip: (x, y) => (held ? 'press' : !c.pointer.inside ? null : near(x, y) ? 'open' : c.s.rooms[inRoom(x, y)] ? 'point' : null),
      buttons: () => ROOM_IDS.map((id) => {
        const own = c.s.rooms[id];
        const price = ROOMS[id].price;
        const at = () => { const s = slot(id); return own ? { x: s.x + 3, y: s.y + 2, w: Math.max(38, width(ROOMS[id].name, 's') + 12), h: 10 } : { x: s.x + 22, y: s.y + 21, w: 113, h: 21 }; };
        return own
          ? { id: `btn-arcade-room-${id}`, label: `Go into the ${ROOMS[id].name}`, at, onClick: () => c.go('room', { room: id }), paint: (g, it, hot) => { g.rr(it.x, it.y, it.w, it.h, 2, INK.edge); draw(g, it.x + it.w / 2, it.y + 3, ROOMS[id].name, { size: 's', color: hot ? INK.hot : INK.text, align: 'c' }); } }
          : { id: `btn-arcade-buy-${id}`, label: `Open the ${ROOMS[id].name} for ${price} bits. ${ROOMS[id].about}`, disabled: false, at, onClick: () => c.buyRoom(id), paint: (g, it, hot) => plank(g, it, hot, { text: ROOMS[id].name, image: c.s.bits >= price ? 'door' : 'lock', note: String(price), align: 'l' }) };
      }),
      pointer(type, x, y) {
        if (type === 'down') { const n = near(x, y); held = n ? { ...n, x, y, moved: 0, sx: x, sy: y } : null; if (!n) { const id = inRoom(x, y); if (id && c.s.rooms[id]) c.go('room', { room: id }); } return; }
        if (type === 'move') { if (held) { held.moved = Math.max(held.moved, Math.hypot(x - held.sx, y - held.sy)); Object.assign(held, { x, y }); } return; }
        if (type === 'up' && held) {
          const { id, room, moved } = held;
          held = null;
          if (moved < 5) { c.who = id; c.go('close'); return; }
          const to = inRoom(x, y);
          if (to && to !== room && c.s.rooms[to]) { c.keeper.move(id, to, { x: clamp((x - slot(to).x) / SCALE, 40, 440), dropped: true }); c.sound.play([{ type: 'thud', x: 240, y: 200 }], () => true); c.note(`${c.find(id).name} lives in the ${ROOMS[to].name} now.`, 'door'); } else if (to && !c.s.rooms[to]) c.note(`The ${ROOMS[to].name} is still boarded up.`, 'lock');
        }
      },
      draw(g, dt) {
        const { t } = c;
        const late = (1 - c.keeper.world('nest').sky()) * 0.62; // the hill lies in the same evening as its rooms
        g.rect(0, 0, c.screen.W, c.screen.H, INK.edge);
        g.img(dimmed('hill', late), c.ox - 80, c.oy - 90);
        for (const id of ROOM_IDS) {
          const s = slot(id);
          const room = c.keeper.rooms.get(id);
          if (!room) { g.img(pic('kiplings/miniboards'), s.x, s.y); continue; }
          const { w } = room;
          g.img(pic(`kiplings/mini${id}`), s.x, s.y);
          const night = (1 - w.sky()) * 0.78; // a lamp lights the room, not the sky behind its window
          if (GLASS[id] && night > 0.03) { const [x, y, far] = GLASS[id]; for (let i = -far; i <= far; i += 1) { const half = Math.floor(Math.sqrt((far + 0.5) ** 2 - i * i)); tint(g, s.x + x - half, s.y + y + i, half * 2 + 1, 1, '#0b1238', night); } }
          const lamps = w.things.some((o) => o.does === 'light' && o.on);
          const dark = (1 - w.sky()) * (lamps ? 0.18 : 0.5);
          if (dark > 0.03) tint(g, s.x, s.y, HALL.w, HALL.h, '#0b1030', dark);
          for (const o of w.things) if (o.kind === 'egg') { const p = spot(id, o); g.img(c.view.shell(o.shell.hue, o.shell.state, 'miniegg'), p.x - 6, p.y - 13); }
          const to = held && held.moved > 4 && inRoom(held.x, held.y) === id;
          if (to) { g.x.globalAlpha = 0.5 + Math.sin(t * 6) * 0.2; g.hline(s.x - 1, s.y - 1, HALL.w + 2, INK.hot); g.hline(s.x - 1, s.y + HALL.h, HALL.w + 2, INK.hot); g.vline(s.x - 1, s.y, HALL.h, INK.hot); g.vline(s.x + HALL.w, s.y, HALL.h, INK.hot); g.x.globalAlpha = 1; }
          for (const k of [...w.kips].sort((a, b) => a.z - b.z)) {
            if (k.inside || (held?.id === k.id && held.moved > 4)) continue;
            const p = spot(id, k);
            const m = c.view.motion.pose(k, w, dt, { calm: still() });
            const up = c.figures.draw(g, k, p.x, p.y, t, { small: true, pose: m.pose, lift: m.lift, shadow: k.y > 190 });
            if (k.page) cell(g, 'icons', parts.kiplingPieces.ICONS.indexOf('page'), p.x - 6, up.top - 13);
            else if (k.asleep && (t * 0.5 + k.z) % 1 < 0.7) draw(g, p.x + 5, up.top - 4 - ((t * 5) % 4), 'z', { size: 's', color: '#c8d8ff' });
          }
        }
        g.img(dimmed('hillfront', late * 0.7), c.ox - 80, c.oy - 90);
        if (held && held.moved > 4) { const k = c.spec(held.id); if (k) c.figures.draw(g, k, held.x, held.y + 14, t, { small: true, mood: 'glad', shadow: false }); } else if (!held && c.pointer.inside) {
          const n = near(c.pointer.x, c.pointer.y);
          const k = n && c.find(n.id);
          if (k) { const p = spot(n.room, c.keeper.world(n.room).kip(n.id)); const wide = width(k.name) + 10; g.rr(p.x - wide / 2, p.y + 3, wide, 12, 3, INK.edge); draw(g, p.x, p.y + 5, k.name, { color: INK.hot, align: 'c' }); }
        }
      },
    };
  }

  // ---------------------------------------------------------------- one of them, from close by
  function closeView(c) {
    const close = createCloseView();
    let glad = 0;
    let tickle = 0;
    let eat = 0;
    let face = { x: 0, y: 0 };
    let last = null;
    let rub = 0;
    const list = () => c.s.kips.map((k) => k.id);
    const me = () => c.find(c.who) || c.s.kips[0];
    const stand = () => ({ x: c.ox + 150, y: c.oy + 226 });
    const onIt = (x, y) => { const p = stand(); return Math.abs(x - p.x) < 56 && y > p.y - 118 && y < p.y + 4; };
    function step(by) { const all = list(); const i = all.indexOf(me().id); c.who = all[(i + by + all.length) % all.length]; glad = 0; c.audio.move(); c.refresh(by < 0 ? 'btn-arcade-close-before' : 'btn-arcade-close-next'); say(); }
    function say() { const k = me(); c.screen.announce(`${k.name}. ${AGE[Life.ageOf(c.s, k)]}, ${DAYS(Life.daysOf(c.s, k))}. ${habitsOf(k.genes).map((h) => words.HABITS[h][2]).join(' ')}`); }
    function poke() { const w = c.world(me().id); tickle = 1; glad = Math.min(1, glad + 0.25); c.sound.play([{ type: Math.random() < 0.5 ? 'giggle' : 'squeak', x: 240, y: 180, kip: w }], () => true); c.fx.burst(face.x, face.y - 20, 5, { colors: ['#ffe6a0', '#ffffff'], speed: 70, gravity: 60, life: 360 }); w.joy = Math.min(1, w.joy + 0.1); }
    const age = () => Life.ageOf(c.s, me());
    const right = (i, n = 1, of = 1) => (s) => { const w = 166; const one = Math.floor((w - (of - 1) * 4) / of); return { x: c.ox + 264 + n * (one + 4) - (one + 4), y: s.H - 22 - i * 19, w: one, h: 17 }; };
    return {
      hint: 'Stroke it with the open hand, tap it to tickle it.',
      enter() { glad = 0.3; if (!c.find(c.who) || !c.s.kips.some((k) => k.id === c.who)) c.who = c.s.kips[0].id; say(); },
      eat() { eat = 1.6; glad = 1; },
      buttons() {
        const k = me();
        const { s } = c;
        const n = Life.hungry(s, k);
        const pupils = Life.pupils(s, k);
        const home = s.home === k.id;
        const list = [
          { id: 'btn-arcade-close-before', label: 'The one before', at: () => ({ x: c.ox + 24, y: c.oy + 140, w: 17, h: 24 }), onClick: () => step(-1), arrow: 1 },
          { id: 'btn-arcade-close-next', label: 'The next one', at: () => ({ x: c.ox + 242, y: c.oy + 140, w: 17, h: 24 }), onClick: () => step(1), arrow: 0 },
          ...(n ? [{ id: 'btn-arcade-close-feed', label: n > 1 ? `Feed It (${n})` : 'Feed It', image: 'cup', onClick: () => c.open('meal', { id: k.id }) }] : []),
          ...(pupils.length ? [{ id: 'btn-arcade-close-teach', label: 'Teach a Habit', image: 'book', onClick: () => c.open('teach', { id: k.id }) }] : []),
          { id: 'btn-arcade-close-dress', label: 'Dress', image: 'shirt', half: true, onClick: () => c.open('dress', { id: k.id }) },
          { id: 'btn-arcade-close-name', label: 'Rename', image: 'page', half: true, onClick: () => c.open('rename', { id: k.id }) },
          { id: 'btn-arcade-close-pair', label: s.pair?.includes(k.id) ? 'In the Pair' : 'Pair', image: 'pair', half: true, disabled: !Life.canPair(s, k), onClick: () => { c.go('genes', { with: k.id }); } },
          { id: 'btn-arcade-close-meadow', label: 'To the Meadow', image: 'door', half: true, disabled: Boolean(k.guest) || !Life.canGo(s, k), onClick: () => c.toMeadow(k.id) },
          ...(c.canVisit ? [{ id: 'btn-arcade-close-home', label: home ? 'Bring Back From Kip' : 'Send to Kip\'s Desk', image: 'heart', onClick: () => c.toKip(home ? null : k.id) }] : []),
        ];
        const rows = [];
        for (const it of list.slice(2)) { const lastRow = rows[rows.length - 1]; if (it.half && lastRow?.length === 1 && lastRow[0].half) lastRow.push(it); else rows.push([it]); }
        rows.forEach((row, i) => row.forEach((it, j) => { it.at = right(rows.length - 1 - i, j + 1, row.length); }));
        return list.map((it) => ({ ...it, paint: it.arrow !== undefined ? (g, b, hot) => { plank(g, b, hot, { text: '' }); cell(g, 'arrow', it.arrow * 2 + (hot ? 1 : 0), b.x + 4, b.y + 6); } : (g, b, hot) => plank(g, b, hot, { image: it.image, size: it.half ? 's' : 'm' }) }));
      },
      grip: (x, y) => (c.pointer.inside && onIt(x, y) ? (rub > 0 && glad > 0.05 ? 'stroke' : 'open') : null),
      pointer(type, x, y) {
        const on = onIt(x, y);
        if (type === 'down' && on) poke();
        if (type === 'move') { const far = last ? Math.hypot(x - last.x, y - last.y) : 0; last = { x, y }; if (on && far > 0.3 && far < 26) { rub += far; if (rub > 26) { rub = 0; glad = Math.min(1, glad + 0.12); const w = c.world(me().id); c.sound.play([{ type: 'purr', x: 240, y: 180, kip: w }], () => true); if (Math.random() < 0.35) c.fx.burst(face.x + (Math.random() - 0.5) * 40, face.y - 40, 2, { colors: ['#ff8a70', '#f0a0c8'], speed: 26, up: 26, gravity: -12, life: 800, size: 2 }); w.fond = Math.min(1, (w.fond || 0) + 0.02); } } }
      },
      key(type, code, e) { if (type === 'down' && code === 'KeyT') { if (!e.repeat) poke(); return true; } return false; },
      wheelInside: false,
      draw(g, dt) {
        const k = c.spec(me().id);
        const m = me();
        const { s, t } = c;
        backdrop(g, c, 'closeup');
        glad = Math.max(0, glad - dt * 0.16); tickle = Math.max(0, tickle - dt * 2.2); eat = Math.max(0, eat - dt);
        const { x, y } = stand();
        const p = c.pointer;
        face = close.draw(g, k, x, y, t, { glad, tickle, eat, to: p.inside ? { x: p.x - face.x, y: p.y - face.y } : null });
        // its card
        const [px, py, pw] = [c.ox + 262, c.top + 28, 170];
        const buttons = c.items.filter((it) => it.at && it.x > px - 4 && it.y > py + 60);
        const low = Math.min(...buttons.map((it) => it.y)) - 6;
        panel(g, px, py, pw, low - py);
        const rare = special(m.genes)[0];
        draw(g, px + pw / 2, py + 11, m.name, { color: rare ? INK.hot : INK.text, edge: INK.edge, align: 'c', scale: 2 });
        if (m.mark) sign(g, m.mark, px + 13, py + 13);
        if (rare) icon(g, 'star', px + pw - 25, py + 11);
        const a = age();
        const more = a === 'elder' || !k ? '' : `, ${Life.AGES.find(([id, from]) => from > Life.daysOf(s, m) && id)?.[0] || ''} in ${Math.max(0, (Life.AGES.find(([, from]) => from > Life.daysOf(s, m)) || [0, 0])[1] - Life.daysOf(s, m))}`;
        draw(g, px + pw / 2, py + 31, `${m.guest ? 'Guest' : AGE[a]}${more ? `${more} days` : ''}`, { size: 's', color: INK.dim, align: 'c' });
        let ly = py + 42;
        const shown = [...habitsOf(m.genes).slice(0, a === 'baby' ? 0 : a === 'kid' ? 1 : 2), ...(m.learned && a !== 'baby' ? [m.learned] : [])];
        for (const h of shown) { habit(g, h, px + 11, ly); draw(g, px + 28, ly + 3, words.HABITS[h][0], { color: INK.text }); ly += 15; if (low - ly > 58) { lines(g, px + 28, ly - 1, words.HABITS[h][2], pw - 40, { size: 's', step: 7, color: INK.dim, most: 2 }); ly += 14; } }
        if (a === 'baby' || a === 'kid') { icon(g, 'moon', px + 11, ly, { alpha: 0.7 }); draw(g, px + 28, ly + 4, a === 'baby' ? 'Its habits wake when it grows' : 'Another habit still sleeps', { size: 's', color: INK.dim }); ly += 14; }
        const things = special(m.genes).slice(0, 2).map((o) => words.label({ k: o.slot, v: m.genes.looks[SLOTS.indexOf(o.slot)][0] }));
        const rest = [things.length ? things.join(', ') : '', m.parents?.length ? `Child of ${m.parents.join(' and ')}` : m.came ? `Sent by ${parts.kiplingLetters.writer(m.came).who}` : 'Came from outside', m.ribbons?.length ? `${m.ribbons.length} ${m.ribbons.length === 1 ? 'ribbon' : 'ribbons'}` : ''].filter(Boolean);
        for (const line of rest) if (ly < low - 13) { draw(g, px + 12, ly + 1, fit(line, pw - 24, 's'), { size: 's', color: line === rest[0] && things.length ? INK.hot : INK.dim }); ly += 8; }
      },
    };
  }

  // ---------------------------------------------------------------- the table with the genes
  /**
   * From the top: the two parents, with what each has of the part that is looked at; between them the parts, and the wishes
   * for the next egg; below what the child could get, how likely that is, and a button to wish for it.
   */
  function genesView(c) {
    let at = 'habit'; // the part that is looked at
    const PARTS = ['habit', ...SLOTS];
    const pair = () => Life.pairOf(c.s);
    const name = (k) => (k === 'habit' ? 'Habits' : words.SLOT[k]);
    const percent = (p) => (p > 0.995 ? '100%' : p < 0.01 ? 'Under 1%' : `${Math.round(p * 100)}%`);
    const wished = (g) => c.s.wishes.findIndex((o) => o.k === g.k && o.v === g.v);
    const sure = (n) => n >= 0 && n < Life.tied(c.s).length;
    const side = (n) => (n ? c.ox + 356 : c.ox + 8); // the left edge of a parent's column
    /** Everything the two could show there, with its chance if the wishes that have a thread come true. */
    const outcomes = () => { const p = pair(); return p ? chances(p[0].genes, p[1].genes, at, Life.tied(c.s)).slice(0, 6) : []; };
    return {
      hint: 'What the next egg could be. Choose the parents and a part, then wish for what you want.',
      enter(o = {}) { if (o.with) c.open('partner', { id: o.with }); },
      buttons() {
        const p = pair();
        const pick = [0, 1].map((n) => ({ id: `btn-arcade-parent-${n + 1}`, label: p ? `Parent ${n + 1}: ${p[n].name}. Change` : 'Choose', at: () => ({ x: side(n), y: c.top + 98, w: 116, h: 17 }), onClick: () => c.open('partner', { side: n }), paint: (g, it, hot) => plank(g, it, hot, { text: p ? p[n].name : 'Choose', image: 'pair', align: p ? 'l' : 'c', note: p ? 'Change' : '' }) }));
        if (!p) return pick;
        const tiles = PARTS.map((k, i) => ({ id: `btn-arcade-slot-${k}`, label: `${name(k)}${at === k ? ', shown below' : ''}`, at: () => (i ? { x: c.ox + 139 + ((i - 1) % 3) * 68, y: c.top + 62 + Math.floor((i - 1) / 3) * 16, w: 66, h: 15 } : { x: c.ox + 139, y: c.top + 46, w: 202, h: 15 }),
          onClick: () => { at = k; c.audio.click(); c.refresh(`btn-arcade-slot-${k}`); },
          paint: (g, it, hot) => { plank(g, it, hot || at === k, { text: name(k), size: 's' }); if (at === k) g.rect(it.x + 5, it.y + it.h - 3, it.w - 10, 1, INK.hot); if (c.s.wishes.some((o) => o.k === k)) g.circ(it.x + it.w - 7, it.y + 7, 2, INK.hot); } }));
        const out = outcomes();
        const wide = Math.min(78, Math.floor(464 / Math.max(1, out.length)));
        const x0 = () => c.mid - Math.round((out.length * wide - 3) / 2);
        const cards = out.map((g, i) => ({ id: `btn-arcade-gene-${at}-${i}`, label: `${words.label(g)}, ${percent(g.p)}. ${wished(g) >= 0 ? 'Take the wish back' : 'Wish for it'}`, at: () => ({ x: x0() + i * wide, y: c.top + 184, w: wide - 3, h: 82 }), onClick: () => c.wish(g, `btn-arcade-gene-${at}-${i}`), paint: (gx, it, hot) => card(gx, it, hot, g) }));
        return [...pick, ...tiles, ...cards];
      },
      draw(g) {
        backdrop(g, c, 'table');
        const p = pair();
        if (!p) { draw(g, c.mid, c.oy + 120, 'Two grown Kiplings are needed for an egg.', { color: INK.text, edge: INK.edge, align: 'c' }); return; }
        p.forEach((k, n) => {
          c.figures.draw(g, c.spec(k.id), side(n) + 58, c.top + 94, c.t, { side: n ? -1 : 1, mood: 'stand' });
          has(g, k, side(n), c.top + 118);
        });
        panel(g, c.ox + 130, c.top + 28, 220, 138);
        draw(g, c.ox + 240, c.top + 35, 'What will the child be like?', { color: INK.hot, edge: INK.edge, align: 'c' });
        wishes(g, c.ox + 139, c.top + 130);
        draw(g, c.mid, c.top + 172, at === 'habit' ? 'Habits the child could get, two of these' : `${name(at)}: what the child could get`, { color: INK.text, edge: INK.edge, align: 'c' });
      },
    };
    /** What a parent has of the part: what can be seen, and what is hidden in it and can still come out in a child. */
    function has(g, k, x, y) {
      const own = at === 'habit' ? k.genes.habits.map((v) => ({ k: at, v })) : k.genes.looks[SLOTS.indexOf(at)].map((v) => ({ k: at, v }));
      const h = own.length > 2 ? 16 : 24;
      own.forEach((one, i) => {
        const hidden = i === own.length - 1;
        const top = y + i * (h + 1);
        well(g, x, top, 116, h, false);
        gene(g, one, x + 3, top + 1, 22, h - 2);
        const text = { size: 's', color: hidden ? INK.dim : INK.text };
        if (h > 20) { draw(g, x + 30, top + 5, fit(words.label(one), 82, 's'), text); draw(g, x + 30, top + 14, hidden ? 'hidden in it' : 'you can see it', { size: 's', color: INK.faint }); } else { draw(g, x + 30, top + 6, fit(words.label(one), hidden ? 54 : 82, 's'), text); if (hidden) draw(g, x + 112, top + 6, 'hidden', { size: 's', color: INK.faint, align: 'r' }); }
      });
    }
    /** The wishes for the next egg. The first ones have a thread, and are sure to come true. */
    function wishes(g, x, y) {
      const all = c.s.wishes;
      if (!all.length) { lines(g, x + 101, y + 3, 'No wishes yet. Click something below. A wish with a thread is sure to come true.', 196, { size: 's', step: 9, color: INK.dim, align: 'c', most: 3 }); return; }
      [0, 1, 2, 3].forEach((i) => {
        const w = all[i];
        const [wx, wy] = [x + (i % 2) * 102, y + Math.floor(i / 2) * 16];
        well(g, wx, wy, 100, 15, sure(w ? i : -1));
        if (!w) { draw(g, wx + 6, wy + 5, 'Room for a wish', { size: 's', color: INK.faint }); return; }
        icon(g, 'thread', wx + 1, wy + 1, { alpha: sure(i) ? 1 : 0.3 });
        draw(g, wx + 16, wy + 5, fit(words.label(w), 50, 's'), { size: 's', color: sure(i) ? INK.hot : INK.text });
        draw(g, wx + 96, wy + 5, sure(i) ? 'sure' : 'hoped', { size: 's', color: sure(i) ? INK.good : INK.faint, align: 'r' });
      });
    }
    /** Something the child could get. */
    function card(g, it, hot, one) {
      const n = wished(one);
      const mid = it.x + it.w / 2;
      well(g, it.x, it.y, it.w, it.h, hot || n >= 0);
      gene(g, one, mid - 12, it.y + 5, 24, 21);
      const label = words.label(one);
      const [a, b] = parts.text.width(label, 's') > it.w - 6 ? split(label) : [label, ''];
      draw(g, mid, it.y + (b ? 29 : 32), fit(a, it.w - 5, 's'), { size: 's', color: hot ? INK.hot : INK.text, align: 'c' });
      if (b) draw(g, mid, it.y + 36, fit(b, it.w - 5, 's'), { size: 's', color: hot ? INK.hot : INK.text, align: 'c' });
      const long = percent(one.p).length > 4;
      draw(g, mid, it.y + (long ? 46 : 45), percent(one.p), { size: long ? 's' : 'm', color: one.p > 0.995 ? INK.good : INK.cool, align: 'c' });
      g.rect(it.x + 8, it.y + 56, it.w - 16, 3, INK.edge);
      g.rect(it.x + 8, it.y + 56, Math.max(1, Math.round((it.w - 16) * one.p)), 3, one.p > 0.995 ? INK.good : INK.cool);
      plank(g, { x: it.x + 4, y: it.y + 63, w: it.w - 8, h: 15 }, hot, { text: n >= 0 ? 'Wished' : 'Wish', size: 's', image: n >= 0 ? 'thread' : null, glad: n >= 0 });
      asked(one).forEach((image, i) => icon(g, image, i ? it.x + it.w - 14 : it.x + 1, it.y + 1));
    }
    /** What else it would be good for: a letter that asks for it, a contest it does well in. */
    function asked(one) {
      const by = c.s.letters.some((l) => l.wants.some((w) => w.k === one.k && w.v === one.v)) ? ['letter'] : [];
      if (one.k === 'habit' && c.s.events.some((e) => TABLE[e.ev]?.[one.v] > 0)) by.push('ribbon');
      return by;
    }
    function split(text) { const w = text.split(' '); const half = Math.ceil(w.length / 2); return [w.slice(0, half).join(' '), w.slice(half).join(' ')]; }
  }

  // ---------------------------------------------------------------- the Meadow
  function meadowView(c) {
    const PAGE = 9;
    const SPOTS = [[62, 238], [112, 216], [158, 244], [206, 220], [250, 246], [296, 218], [344, 242], [388, 216], [416, 250]];
    let page = 0;
    const out = () => c.s.meadow.filter((k) => !k.place); // who answered a letter lives with whoever wrote it
    const pages = () => Math.max(1, Math.ceil(out().length / PAGE));
    const shown = () => out().slice(page * PAGE, page * PAGE + PAGE);
    return {
      hint: 'Kiplings you moved out. Click one to bring it home.',
      enter() { page = Math.min(page, pages() - 1); },
      buttons: () => [
        ...shown().map((k, i) => ({ id: `btn-arcade-away-${k.id}`, label: k.name, at: () => ({ x: c.ox + SPOTS[i][0] - 18, y: c.oy + SPOTS[i][1] - 38, w: 36, h: 42 }), onClick: () => c.open('away', { id: k.id }) })),
        ...(pages() > 1 ? [-1, 1].map((by) => ({ id: `btn-arcade-meadow-${by < 0 ? 'before' : 'next'}`, label: by < 0 ? 'Those before' : 'More of them', at: () => ({ x: by < 0 ? c.ox + 8 : c.ox + 424, y: c.oy + 160, w: 17, h: 24 }), onClick: () => { page = (page + by + pages()) % pages(); c.audio.move(); c.refresh(`btn-arcade-meadow-${by < 0 ? 'before' : 'next'}`); }, paint: (g, b, hot) => { plank(g, b, hot, { text: '' }); cell(g, 'arrow', (by < 0 ? 2 : 0) + (hot ? 1 : 0), b.x + 4, b.y + 6); } })) : []),
      ],
      draw(g) {
        backdrop(g, c, 'meadow', '#6fb6da');
        const { t } = c;
        const sky = c.keeper.world('nest').sky();
        const all = shown().map((k, i) => ({ k, i, x: c.ox + SPOTS[i][0], y: c.oy + SPOTS[i][1] })).sort((a, b) => a.y - b.y);
        for (const { k, i, x, y } of all) {
          const n = Math.floor(t / 7 + i * 1.7) % 7;
          const hot = c.screen.hot === `btn-arcade-away-${k.id}`;
          const mood = hot ? 'wave' : n === 2 ? 'sleep' : n === 4 ? habitsOf(k.genes)[0] : n === 6 ? 'glad' : 'stand';
          c.figures.draw(g, { ...k, form: { age: Life.ageOf(c.s, k), bulk: k.bulk, shade: k.shade } }, x, y, t, { mood, side: i % 2 ? -1 : 1 });
          if (hot) { const w = width(k.name) + 10; g.rr(x - w / 2, y + 4, w, 12, 3, INK.edge); draw(g, x, y + 6, k.name, { color: INK.hot, align: 'c' }); }
        }
        if (sky < 0.9) tint(g, 0, 0, c.screen.W, c.screen.H, '#141a4a', (1 - sky) * 0.45);
        title(g, c, 'The Meadow', 30);
        if (out().length) draw(g, c.mid, 52, 'Kiplings you moved out. Click one to bring it home.', { color: INK.text, edge: INK.edge, align: 'c' });
        if (!out().length) { const y = c.oy + 205; panel(g, c.mid - 122, y - 14, 244, 52); lines(g, c.mid, y, 'Nobody is out here yet. A Kipling you move out lives here, and can come home whenever you like.', 210, { align: 'c' }); }
      },
    };
  }

  const api = { homeView, closeView, genesView, meadowView, AGE, DAYS, PLACE, HALL, showing };
  parts.kiplingViews = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
