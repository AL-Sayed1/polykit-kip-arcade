// Kiplings: the base, everything between two drills. The dial goes from the Meadow through the hill and a room up to one
// Kipling and its genes; around it are the sign that leads to the cards, what one has, the notice board and the shop.
// The room itself is here, the other views in views.js, what opens over them in panels.js.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp, ICON } = parts.kipPixel;
  const { pic } = parts.images;
  const { tint } = parts.fx;
  const { draw, width } = parts.text;
  const { INK, STOPS, icon, panel, plank, well, fit, cell } = parts.kiplingPieces;
  const { ROOMS, KINDS } = parts.kiplingRooms;
  const { createTouch } = parts.kiplingTouch;
  const { homeView, closeView, genesView, meadowView } = parts.kiplingViews;
  const { EVENTS, suits } = parts.kiplingOlympics;
  const Life = parts.kiplingLife;
  const words = parts.kiplingWords;
  const Panels = parts.kiplingPanels;
  const { createWelcome } = parts.kiplingWelcome;

  const NAMES = { meadow: 'Meadow', home: 'Home', room: 'Room', close: 'Kipling', genes: 'Genes' };
  const LOGO_MS = 3400;
  const NOTE_MS = 5200;
  const ROOM_FOR = { close: 246, genes: 116, home: 430 }; // how wide a note may be, by what else the view shows
  const LONG_AWAY = 600; // s; a photo shows itself only to somebody who was really gone
  const ZOOM_MS = 210;
  const STAR_S = 5; // between two stars for hard cards
  const DOING = { nap: 'asleep', sleepwalk: 'walking in its sleep', dance: 'dancing', dig: 'digging', swell: 'floating', snack: 'eating', collect: 'collecting', guard: 'guarding its pile', perch: 'sitting on somebody', hide: 'hiding', kick: 'playing', follow: 'following somebody', shine: 'glowing', sing: 'singing', plant: 'planting', tend: 'gardening', cook: 'cooking', stack: 'building a tower', clamber: 'climbing', secret: 'dancing in secret' };
  const HINTS = { room: 'Drag to lift and toss, tap to poke, stroke with an open hand. Keys: arrows, Tab, Space to lift, Enter to poke. 1 to 5 turn the dial, C cards, B board, X shop, Q and E other rooms.' };

  /**
   * shared: { screen, arcade, keeper, view, sound, fx, figures, show, spec, find }. host: { setItems(list, focus), hand(on),
   * drill(), contest(kipId), openCard(page), toKip(id or null), canVisit, actor: Kip, who shows a new player around }.
   */
  function createBase(shared, host) {
    const { screen, arcade, keeper, view, sound, fx, show } = shared;
    let name = 'room'; // the view that is shown
    let room = 'nest';
    let panelOf = null; // { id, opts, it }
    let wasAway = 0;
    let zoom = { age: ZOOM_MS, by: 0 };
    let note = null; // { text, image, age }
    const notes = [];
    let touch = null;
    let grip = null;
    let age = 0;
    let stars = 0;
    let wait = null; // the time away is played forward: { go }
    let later = [];
    let items = [];
    let paused = false;

    const c = Object.create(shared, Object.getOwnPropertyDescriptors({
      get s() { return keeper.s; },
      get t() { return age / 1000; },
      get ox() { return Math.round((screen.W - 480) / 2); },
      get oy() { return screen.H - 270; },
      get top() { return screen.H - 270; },
      get mid() { return Math.round(screen.W / 2); },
      get pointer() { return panelOf ? { inside: false, x: 0, y: 0 } : screen.pointer; },
      get items() { return items; },
      get room() { return room; },
      get canVisit() { return host.canVisit; },
      who: null,
      frame: { x: 0, y: 0, w: 0, h: 0 },
      audio: { move: () => arcade.move(), click: () => arcade.click(), select: () => arcade.select(), back: () => arcade.back(), buy: sound.buy, good: sound.good },
      find: (id) => Life.find(keeper.s, id),
      /** One of them as it is in the room it is in, or as it would be. */
      world: (id) => keeper.whereIs(id)?.k || keeper.spec(keeper.s.kips.find((k) => k.id === id) || keeper.s.kips[0]),
      world_: () => keeper.world(room),
      go, open, shut, refresh,
      later: (fn) => later.push(fn),
      note: (text, image = 'heart') => { notes.push({ text, image, age: 0 }); if (notes.length > 3) notes.shift(); screen.announce(text); },
      poor() { sound.poor(); c.note('Not enough bits. Every card you win brings one.', 'bit'); },
      openCard: (p) => host.openCard(p),
      contest(id) { shut({ quiet: true }); host.contest(id); },
      toKip: (id) => host.toKip(id),
      buyRoom(id) {
        if (!Life.buyRoom(keeper.s, id)) { c.poor(); return false; }
        keeper.furnish(id); keeper.touch(); sound.good();
        c.note(`The ${ROOMS[id].name} is open!`, 'door');
        host.changed?.();
        if (name === 'home' && !panelOf) refresh(`btn-arcade-room-${id}`);
        return true;
      },
      putThing(t) {
        if (!keeper.canPut(room)) { sound.poor(); c.note(`The ${ROOMS[room].name} is full. Put something away first.`, 'crate'); return false; }
        const mine = t.own !== undefined;
        if (!mine && !Life.buyThing(keeper.s, t.kind)) { c.poor(); return false; }
        if (mine) Life.take(keeper.s, t.own);
        const w = keeper.world(room);
        const looks = KINDS[t.kind].looks || (t.kind === 'marble' ? 5 : 0);
        w.addThing(t.kind, 90 + Math.random() * 300, 40, { rest: false, ...(looks && { look: Math.floor(Math.random() * looks) }), ...(t.look !== undefined && { look: t.look }) });
        keeper.touch(); sound.buy();
        c.note(`${KINDS[t.kind].name}: it is in the ${ROOMS[room].name}.`, 'shop');
        return true;
      },
      wish(g, focus) {
        const did = Life.wish(keeper.s, g);
        if (did === 'on') { sound.tie(); const n = keeper.s.wishes.length; c.note(n <= Life.tied(keeper.s).length ? `${words.label(g)}: it has a thread and is sure to come true.` : `${words.label(g)}: wished. It needs a thread to be sure.`, 'thread'); } else if (did === 'off') arcade.click(); else { sound.poor(); c.note(did === 'full' ? 'Four wishes are all an egg can hear.' : 'Neither of them has that.', 'thread'); }
        keeper.touch();
        refresh(focus);
      },
      feed(id, m) {
        const k = c.find(id);
        const got = Life.feed(keeper.s, id, m);
        if (!got) return;
        keeper.refresh(id); keeper.touch();
        shut();
        sound.play([{ type: 'munch', x: 240, y: 200, kip: c.world(id) }, { type: 'heart', x: 240, y: 200, kip: c.world(id) }], () => true);
        views.close.eat();
        c.note(got.woke ? `${k.name} wakes up: it ${words.HABITS[got.woke][1]} now. It only carries the ${words.HABITS[got.slept][0].toLowerCase()} from here on.` : `${k.name}: ${Life.MEAL[m].does.toLowerCase()}.`, 'cup');
      },
      toMeadow(id) {
        const k = c.find(id);
        if (!Life.moveOut(keeper.s, id)) return;
        keeper.refreshAll(); keeper.touch(); sound.good();
        host.changed?.();
        c.who = null;
        c.note(`${k.name} lives in the Meadow now.`, 'door');
        go('meadow');
      },
      sendOff(letter, id) {
        const from = parts.kiplingLetters.writer(keeper.s.letters.find((l) => l.id === letter)?.from);
        const got = parts.kiplingLetters.send(keeper.s, letter, id);
        if (!got) return;
        keeper.refreshAll(); keeper.touch(); sound.good();
        host.changed?.();
        const gift = got.guest ? { title: 'A guest!', kip: got.guest.id, text: `${from.who} ${/ and /.test(from.who) ? 'send' : 'sends'} ${got.guest.name} to stay for one egg. It ${words.list(parts.kiplingGenes.habitsOf(got.guest.genes).map((h) => words.HABITS[h][1]))}.` } : got.wear ? { title: 'A parcel', wear: got.wear, text: `${from.who} says thank you, with a present: ${parts.kiplingRooms.WEAR[got.wear].name}.` } : { title: 'Thank you!', bits: got.bits + got.bitsMore, text: `${from.who} says thank you.` };
        c.open('news', { ...gift, text: `${got.who} is on its way to ${got.at}. ${gift.text}`, then: () => { if (got.guest) go('room', { room: 'nest' }); } });
      },
      hatched(kid) { c.who = kid.id; host.changed?.(); },
    }));

    // ---------------------------------------------------------------- the room
    const DEFAULTS = { hint: '', buttons: () => [], draw() {} };
    const roomView = {
      hint: HINTS.room,
      buttons() {
        const own = Object.keys(keeper.s.rooms);
        return own.length < 2 ? [] : [[-1, 'before', 'The room before', 'Q'], [1, 'next', 'The next room', 'E']].map(([by, id, label]) => ({ id: `btn-arcade-room-${id}`, label, at: () => ({ x: c.mid + (by < 0 ? -62 : 45), y: screen.H - 20, w: 17, h: 16 }), onClick: () => step(by), paint: (g, b, hot) => { plank(g, b, hot, { text: '' }); cell(g, 'arrow', (by < 0 ? 2 : 0) + (hot ? 1 : 0), b.x + 4, b.y + 3); } }));
      },
      enter() { newTouch(); },
      leave() { touch?.drop(); if (touch) keeper.world(room).hand.here = false; touch = null; },
      draw(g, dt) {
        const w = keeper.world(room);
        const on = w.things.some((t) => t.kind === 'radio' && t.on);
        const [sx, sy] = paused || panelOf ? [0, 0] : fx.offset();
        g.x.save();
        g.x.translate(sx, sy);
        view.paint(g, w, screen, { dt: paused ? 0 : dt, beat: on ? sound.beat() : null, fx: panelOf ? null : fx, names: !paused && !panelOf });
        g.x.restore();
        const label = ROOMS[room].name;
        const wide = Math.max(82, width(label) + 16);
        g.rr(c.mid - wide / 2, screen.H - 19, wide, 14, 3, INK.edge);
        g.rr(c.mid - wide / 2 + 1, screen.H - 18, wide - 2, 12, 2, INK.bar);
        draw(g, c.mid, screen.H - 16, label, { color: INK.text, align: 'c' });
        // while something is carried by hand, the crate takes it
        const held = w.thing(w.hand.holds);
        if (held && putable(held)) { const b = crate(); const over = inCrate(w.hand); plank(g, { ...b, label: 'Put Away' }, over, { image: 'crate', glad: over }); }
      },
      pointer(type, x, y, e) {
        if (!touch || (type === 'down' && e?.button > 0)) return;
        if (type === 'down') try { screen.view.setPointerCapture?.(e.pointerId); } catch { /* a pointer that is already gone */ }
        const w = keeper.world(room);
        if (type === 'up') { const t = w.thing(w.hand.holds); if (t && putable(t) && inCrate(w.hand)) { w.release(0, 0); putAway(w, t); touch.drop(); return; } }
        const [lx, ly] = [x - c.ox, y - c.oy];
        if (type === 'down') { const k = pageAt(w, lx, ly); if (k) { arcade.select(); open('page', { key: k.page.key }); return; } }
        touch.pointer(type, lx, ly);
      },
      key(type, code, e) {
        if (type === 'down' && !e.repeat) {
          const w = keeper.world(room);
          if (code === 'KeyQ' || code === 'KeyE') { if (Object.keys(keeper.s.rooms).length > 1) step(code === 'KeyQ' ? -1 : 1); return true; }
          if (code === 'KeyR') { const k = w.kip(w.hand.over) || w.kips.find((o) => o.page && Math.hypot(o.x - w.hand.x, o.y - w.hand.y) < 40); if (k?.page) open('page', { key: k.page.key }); return true; }
          if (code === 'KeyF') { const k = w.kip(w.hand.over); if (k) { c.who = k.id; go('close'); } return true; }
          if (code === 'Delete' || code === 'Backspace') { const t = w.thing(w.hand.holds); if (t && putable(t)) { w.release(0, 0); putAway(w, t); } return true; }
        }
        return touch ? touch.key(type, code, e) : false;
      },
    };
    const welcome = createWelcome(c, { actor: host.actor, drill: () => host.drill(), fx });
    const views = { room: roomView, home: homeView(c), close: closeView(c), genes: genesView(c), meadow: meadowView(c) };
    const now = () => ({ ...DEFAULTS, ...views[name] });
    /** What the mouse is here: a hand painted in one of its poses, 'point' where a click does something, or null for the arrow. */
    function aim() {
      const p = screen.pointer;
      const w = name === 'room' && touch ? keeper.world(room) : null;
      grip = null;
      if (paused || wait) grip = null;
      else if (panelOf) grip = panelOf.it.grip?.(p.x - c.frame.x, p.y - c.frame.y) || null;
      else if (w) grip = !w.hand.holds && !touch.keys && pageAt(w, p.x - c.ox, p.y - c.oy) ? 'point' : touch.look;
      else grip = now().grip?.(p.x, p.y) || null;
      if (grip && !touch?.keys && !w?.hand.holds && host.busy()) grip = null; // a button lies over it
      const point = grip === 'point';
      if (point) grip = null;
      host.point(point);
      host.hand(Boolean(grip));
    }
    const newTouch = () => { touch = createTouch(keeper.world(room), { say: tell }); };
    const tell = (o) => screen.announce(o.genes ? `${o.name}${DOING[o.act?.name] ? `, ${DOING[o.act.name]}` : ''}${o.page ? ', with a page. R reads it' : ''}` : KINDS[o.kind].name);
    const crate = () => ({ x: c.mid - 45, y: 32, w: 90, h: 19 });
    const inCrate = (h) => { const b = crate(); const [x, y] = [h.x + c.ox, h.y + c.oy]; return x > b.x - 6 && x < b.x + b.w + 6 && y > b.y - 12 && y < b.y + b.h + 12; };
    const putable = (t) => Boolean(KINDS[t.kind].price) || t.kind === 'hat';
    function putAway(w, t) { if (!Life.stow(keeper.s, t)) return; w.removeThing(t); keeper.touch(); sound.buy(); c.note(t.kind === 'hat' ? `${parts.kiplingRooms.WEAR[t.wear].name}: back in the wardrobe.` : `${KINDS[t.kind].name}: put away. The shop keeps it for you.`, 'crate'); }
    /** Whoever carries a page there. */
    const pageAt = (w, x, y) => w.kips.find((k) => k.page && !k.inside && Math.abs(k.x - x) < 11 && y > k.y - k.h - 20 && y < k.y - k.h + 2);
    function step(by) { const own = parts.kiplingRooms.ROOM_IDS.filter((id) => keeper.s.rooms[id]); go('room', { room: own[(own.indexOf(room) + by + own.length) % own.length], by: 0, focus: null }); }

    // ---------------------------------------------------------------- the dial
    function go(to, { room: other = null, ...opts } = {}) {
      if (welcome.empty && to !== 'room') return;
      const was = STOPS.indexOf(name);
      const same = to === name && (!other || other === room);
      if (panelOf) shut({ quiet: true });
      if (!same || to !== 'room') {
        now().leave?.();
        name = to;
        if (other) room = other;
        if (to === 'close' && !keeper.s.kips.some((k) => k.id === c.who)) c.who = keeper.world(room).kips[0]?.id || keeper.s.kips[0].id;
        zoom = { age: 0, by: Math.sign(STOPS.indexOf(to) - was) };
        fx.clear();
        sound.dial(STOPS.indexOf(to));
        now().enter?.(opts);
      }
      if (!panelOf) refresh(null);
      if (to !== 'close') screen.announce(to === 'room' ? ROOMS[room].name : `${NAMES[to]}. ${now().hint}`);
    }
    function turn(by) { const i = clamp(STOPS.indexOf(name) + by, 0, STOPS.length - 1); if (STOPS[i] !== name) { go(STOPS[i]); return true; } return false; }

    // ---------------------------------------------------------------- panels
    function place(w, h) { Object.assign(c.frame, { x: Math.round((screen.W - w) / 2), y: Math.max(28, Math.round((screen.H - h) / 2) + 6), w, h }); }
    const at = (x, y, w, h) => () => ({ x: c.frame.x + x, y: c.frame.y + y, w, h });
    function open(id, opts = {}, focus = null) {
      if (!panelOf) { touch?.drop(); host.hand(false); }
      panelOf = { id, opts, it: Panels[id](c, opts) };
      refresh(focus);
      if (!focus) screen.announce(panelOf.it.title || panelOf.it.name || '');
    }
    /** Closes the panel. One that was opened from another goes back there. */
    function shut({ quiet = false } = {}) {
      const was = panelOf;
      panelOf = null;
      if (quiet) return;
      if (was?.opts.back) { open(...was.opts.back); return; }
      refresh({ board: 'btn-arcade-board', shop: 'btn-arcade-shop' }[was?.id] || null);
    }

    // ---------------------------------------------------------------- the buttons
    const HUD = () => (welcome.empty ? ALL_HUD().slice(0, 1) : ALL_HUD());
    const ALL_HUD = () => [
      { id: 'btn-arcade-drill', label: 'Drill: play with your cards', at: () => ({ x: 6, y: 5, w: 92, h: 22 }), onClick: () => { arcade.select(); host.drill(); }, paint: drawDrill },
      ...STOPS.map((id, i) => ({ id: `btn-arcade-dial-${id}`, label: `${NAMES[id]}${id === name ? ', shown now' : ''}`, at: () => ({ x: dialAt().x + 5 + i * 25, y: 3, w: 24, h: 25 }), onClick: () => go(id), paint: () => {} })),
      { id: 'btn-arcade-board', label: 'Notice board', at: (s) => ({ x: s.W - 68, y: 5, w: 20, h: 19 }), onClick: () => { arcade.select(); open('board'); }, paint: (g, b, hot) => { plank(g, b, hot, { text: '' }); icon(g, 'board', b.x + 3, b.y + 3); if (news()) { g.circ(b.x + 18, b.y + 2, 3, INK.edge); g.circ(b.x + 18, b.y + 2, 2, '#ff8a70'); } } },
      { id: 'btn-arcade-shop', label: 'Shop', at: (s) => ({ x: s.W - 46, y: 5, w: 20, h: 19 }), onClick: () => { arcade.select(); open('shop'); }, paint: (g, b, hot) => { plank(g, b, hot, { text: '' }); icon(g, 'shop', b.x + 3, b.y + 3); } },
    ];
    const dialAt = () => ({ x: Math.round((192 + screen.W - 74) / 2 - 66), y: 1 });
    /** Whether there is something new on the board: somebody fits a letter, a contest can be entered, a card came. */
    const news = () => { const { s } = keeper; return s.ticket > 0 || s.posts.some((p) => !p.read) || s.letters.some((l) => parts.kiplingLetters.ready(s, l).length > 0); };
    function refresh(focus = null) {
      const dim = Boolean(panelOf);
      const list = dim ? [] : [...HUD(), ...eggSign(), ...now().buttons(), ...(name === 'room' ? welcome.items() : [])];
      if (dim) {
        place(panelOf.it.w, panelOf.it.h);
        const sheet = [];
        sheet.push(...panelOf.it.items(at), { id: 'btn-arcade-panel-close', label: 'Close', at: at(panelOf.it.w - 22, 6, 16, 16), onClick: () => { arcade.back(); closePanel(); }, paint: (g, b, hot) => { plank(g, b, hot, { text: '' }); g.grid(b.x + 5, b.y + 5, ICON.close, { W: hot ? INK.hot : INK.text }); } });
        list.push(...sheet, HUD()[0]); // the cards can be reached from every panel, too
      }
      items = list.map((it) => ({ ...it, onHot: () => { it.onHot?.(); if (age > 200) host.hover(); } }));
      const first = panelOf ? panelOf.it.focus || items.find((it) => !it.disabled)?.id : null;
      host.setItems(items, focus && items.some((it) => it.id === focus && !it.disabled) ? focus : first);
      aim();
      items = host.items();
    }
    /** An egg that can be opened has its own sign, whatever view is shown. */
    const eggSign = () => { const { s } = keeper; return s.eggs.length && !welcome.empty ? [{ id: 'btn-arcade-egg-ready', label: s.eggs.length > 1 ? `${s.eggs.length} Eggs Are Ready` : 'An Egg Is Ready', at: () => ({ x: 6, y: 30, w: 122, h: 19 }), onClick: () => { arcade.select(); open('egg', { id: s.eggs[0].id }); }, paint: (g, b, hot) => plank(g, b, hot, { image: 'egg', glad: true }) }] : []; };
    function closePanel() { const { then } = panelOf.opts; shut(); then?.(); }

    // ---------------------------------------------------------------- painting
    function drawDrill(g, b, hot) {
      const { s } = keeper;
      plank(g, b, hot, { text: '' });
      icon(g, 'cards', b.x + 4, b.y + 4);
      draw(g, b.x + 20, b.y + 8, 'Drill', { color: hot ? INK.hot : INK.text, edge: INK.edge });
      for (let i = 0; i < Life.WARM; i += 1) cell(g, 'pip', i < s.warmth ? 1 : 0, b.x + 54 + (i % 4) * 8, b.y + 3 + Math.floor(i / 4) * 8);
    }
    function drawHud(g) {
      const { s } = keeper;
      if (screen.hot === 'btn-arcade-drill') tip(g, 66, 30, welcome.empty ? 'Your cards. The eggs can wait' : s.warmth ? `${Math.max(1, Life.WARM - s.warmth)} more cards and the egg is warm` : 'Your cards warm the next egg', true);
      if (welcome.empty) return; // one thing after the other
      let x = 103;
      const purse = [['bit', s.bits], ['thread', s.threads], ['spark', s.sparks]];
      well(g, x - 3, 6, purse.reduce((w, [, n]) => w + 19 + Math.max(7, width(String(n))), 2), 18);
      for (const [image, n] of purse) {
        icon(g, image, x, 8, { alpha: n || image === 'bit' ? 1 : 0.45 });
        draw(g, x + 14, 12, String(n), { color: n ? INK.text : INK.dim, edge: INK.edge });
        x += 19 + Math.max(7, width(String(n)));
      }
      const d = dialAt();
      g.img(pic('kiplings/dial'), d.x, d.y);
      const k = STOPS.indexOf(name);
      const u = clamp(zoom.age / ZOOM_MS, 0, 1);
      const kx = d.x + 5 + (k - zoom.by * (1 - u) * (still() ? 0 : 1)) * 25;
      cell(g, 'knob', 0, kx, d.y + 2);
      STOPS.forEach((id, i) => {
        const hot = screen.hot === `btn-arcade-dial-${id}`;
        cell(g, 'stops', i, d.x + 9 + i * 25, d.y + 6, { alpha: i === k || hot ? 1 : 0.62 });
        if (hot && !panelOf) tip(g, d.x + 17 + i * 25, 30, `${i + 1} ${NAMES[id]}`);
      });
      for (const [id, text] of [['btn-arcade-board', 'Notice board'], ['btn-arcade-shop', 'Shop']]) if (screen.hot === id) { const b = screen.button(id); if (b) tip(g, b.x + b.w / 2, 27, text); }
    }
    function tip(g, x, y, text, left = false) { const w = width(text, 's') + 8; const px = clamp(Math.round(left ? x - 60 : x - w / 2), 4, screen.W - w - 4); g.rr(px, y, w, 11, 2, INK.edge); draw(g, px + 4, y + 3, text, { size: 's', color: INK.hot }); }
    function drawNote(g, dt) {
      if (!note && notes.length) note = notes.shift();
      if (!note) return;
      note.age += dt * 1000;
      const u = clamp(note.age / 180, 0, 1) * clamp((NOTE_MS - note.age) / 180, 0, 1);
      const low = !panelOf && name !== 'close' && name !== 'genes'; // at the bottom, but where buttons are there: then under the dial
      const max = !panelOf && ROOM_FOR[name] ? ROOM_FOR[name] + Math.round((screen.W - 480) / 2) : Math.min(300, screen.W - 20 - (panelOf ? 96 : 0));
      const all = parts.text.wrap(note.text, max - 32);
      const w = Math.max(...all.map((l) => width(l))) + 32;
      const h = 9 + all.length * 10;
      const y = low ? Math.round(screen.H - (name === 'room' ? 26 : 6) - h + (1 - u) * 30) : panelOf ? Math.round(7 - (1 - u) * 34) : keeper.s.eggs.length ? 55 : 36;
      const left = panelOf ? 102 : 6; // beside the button that leads to the cards
      panel(g, left, y - 3, w + 8, h + 8);
      icon(g, note.image, left + 11, y + Math.round((h - 13) / 2) + 1);
      all.forEach((l, i) => draw(g, left + 29, y + 6 + i * 10, l, { color: INK.text }));
      if (note.age > NOTE_MS || (notes.length && note.age > 1800)) note = null;
    }
    function paintItems(g) { for (const it of items) if (it.paint && it.w) it.paint(g, it, screen.hot === it.id && !it.disabled); }

    return {
      /** Opens the base. away: seconds that went by unseen. */
      enter({ away = 0, view: to = 'room' } = {}) {
        name = to; panelOf = null;
        if (!keeper.s.rooms[room]) room = 'nest';
        stars = STAR_S * 0.4;
        c.who = c.who && c.find(c.who) ? c.who : keeper.s.kips[0]?.id || null;
        now().enter?.({});
        welcome.enter();
        refresh(null);
        wasAway = away;
        if (away > 1) wait = { go: keeper.away(away) };
      },
      leave() { now().leave?.(); welcome.leave(); panelOf = null; screen.pointer.inside = false; },
      go, open, shut, refresh, note: c.note,
      /** Nothing is held, open or being looked at closely: the burrow could be read again. */
      get calm() { return !panelOf && !wait && !keeper.world(room)?.hand.holds; },
      get view() { return name; }, get room() { return room; }, get panel() { return panelOf?.id || null; }, get c() { return c; },
      get hint() { return now().hint; },
      get touch() { return touch; }, get welcome() { return welcome; },
      update(dt) {
        for (const fn of later.splice(0)) fn();
        if (paused) { sound.follow(keeper.world(room), { menu: true }); return; }
        age += dt * 1000;
        zoom.age += dt * 1000;
        const w = keeper.world(room);
        if (wait) {
          if (!wait.go.run(7)) { const best = wait.go.best(); wait = null; keeper.refreshAll(); if (best) { Life.remember(keeper.s, best); keeper.touch(); if (wasAway > LONG_AWAY && !panelOf) open('photo', { i: 0, fresh: true }); else c.note(`While you were away: ${best.title}. It hangs on the wall.`, 'photo'); } }
        } else {
          if (touch && !panelOf) touch.step(dt);
          aim();
          const events = keeper.step(dt, room);
          keeper.wander(dt, Math.random);
          if (name === 'room' && !panelOf) {
            const h = w.hand;
            const near = (e) => (h.here && (e.kip ? e.kip.id === h.over || e.kip.held || e.kip.thrown > 0 : false)) || (h.here && Math.hypot(e.x - h.x, e.y - h.y) < 60);
            sound.play(events, near);
            for (const e of events) show.happened(e, e.x + c.ox, e.y + c.oy);
            show.step(w, dt, c.ox, c.oy);
            grand(w, dt);
            for (const e of events) if (e.type === 'egg' && !panelOf) touched(e.egg);
          }
          welcome.update(dt, name === 'room' && !panelOf);
          // the first one that came of their own cards: now it is worth knowing what else there is
          if (name === 'room' && !panelOf && !welcome.on && !keeper.s.seen.more && keeper.s.kips.some((k) => k.gen > 0)) { keeper.s.seen.more = true; keeper.touch(); open('more'); }
        }
        fx.update(dt * 1000);
        sound.follow(w, { menu: Boolean(panelOf) });
      },
      draw(g, dt) {
        now().draw(g, paused ? 0 : dt);
        if (name !== 'room' || panelOf) { if (!panelOf) fx.draw(g, screen.W, screen.H); }
        if (name === 'room' && !paused) welcome.draw(g, !panelOf);
        const logo = pic('logo/kiplings');
        if (logo && age < LOGO_MS && name === 'room' && !panelOf && !paused) {
          const into = clamp(age / 420, 0, 1); const out = clamp((age - (LOGO_MS - 380)) / 380, 0, 1);
          const y = still() ? 32 : Math.round(32 - (1 - into) ** 2 * 130 + Math.sin(into * Math.PI) * 7 - out * out * 130);
          g.img(logo, Math.round((screen.W - logo.width) / 2), y);
        }
        const u = zoom.age / ZOOM_MS;
        if (u < 1 && !still()) tint(g, 0, 0, screen.W, screen.H, INK.edge, (1 - u) * 0.9);
        if (paused) return;
        if (!panelOf) { drawHud(g); paintItems(g); drawNote(g, dt); } else {
          tint(g, 0, 0, screen.W, screen.H, INK.edge, 0.62);
          const { it } = panelOf;
          place(it.w, it.h);
          const { x, y, w, h } = c.frame;
          panel(g, x - 3, y - 3, w + 6, h + 6);
          if (it.title) draw(g, x + w / 2, y + 11, fit(it.title, w - 52), { color: INK.hot, edge: INK.edge, align: 'c' });
          it.draw(g, x, y, dt);
          paintItems(g);
          fx.draw(g, screen.W, screen.H);
          drawNote(g, dt);
        }
        if (wait) tip(g, c.mid, 34, 'Seeing what they were up to...');
      },
      hand(g) {
        if (!grip) return;
        if (name === 'room') view.hand(g, keeper.world(room), screen, grip); else view.grip(g, screen.pointer.x, screen.pointer.y, grip);
      },
      pointer(type, x, y, e) {
        if (paused || wait) return;
        if (panelOf) { panelOf.it.pointer?.(type, x - c.frame.x, y - c.frame.y); return; }
        views[name].pointer?.(type, x, y, e);
      },
      wheel(by) { if (paused || panelOf || wait || welcome.empty) return false; return turn(by); },
      key(type, code, e) {
        if (paused) return false;
        const down = type === 'down' && !e.repeat;
        if (down && code === 'KeyC' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target?.classList?.contains('kip-arcade-field')) { host.drill(); return true; }
        if (wait) return false;
        if (panelOf) {
          if (down && (code === 'Enter' || code === 'NumpadEnter') && panelOf.it.done && root.document.activeElement?.classList?.contains('kip-arcade-field')) { panelOf.it.done(); return true; }
          return false;
        }
        if (down && ['Enter', 'NumpadEnter'].includes(code) && name === 'room' && (welcome.empty || !(touch?.keys && keeper.world(room).hand.over)) && welcome.press()) return true;
        if (down && !e.ctrlKey && !e.metaKey && !e.altKey && !welcome.empty) {
          const n = Number(/^(?:Digit|Numpad)([1-5])$/.exec(code)?.[1]);
          if (n) { go(STOPS[n - 1]); return true; }
          if (code === 'PageUp' || code === 'PageDown') { turn(code === 'PageUp' ? -1 : 1); return true; }
          if (code === 'KeyB') { open('board'); return true; }
          if (code === 'KeyX') { open('shop'); return true; }
        }
        if (views[name].key?.(type, code, e)) return true;
        return false;
      },
      /** Escape: out of a panel, or back to the room. True when there was something to leave. */
      back() { if (panelOf) { arcade.back(); closePanel(); return true; } if (name !== 'room') { go('room'); return true; } return false; },
      pause(on) { paused = on; if (on) touch?.drop(); else refresh(null); },
      photo(m) { Life.remember(keeper.s, m); keeper.touch(); c.note(`${m.title}! The photo is on the board.`, 'photo'); arcade.select(); },
      suits: () => keeper.s.events.map((e) => [EVENTS[e.ev].name, keeper.s.kips.filter((k) => suits(k.genes, e.ev, e.twist) > 0).map((k) => k.name)]),
    };

    /** An egg in the straw was tapped: it opens, or it says what it still needs. */
    function touched(id) {
      const { s } = keeper;
      if (s.eggs.some((e) => e.id === id)) { open('egg', { id }); return; }
      const n = Math.max(1, Life.WARM - s.warmth);
      c.note(`${n} more ${n === 1 ? 'card' : 'cards'} you know, and it can be opened.`, 'egg');
    }
    /** For every hard card that was won a star comes down in the room, and whoever is there makes of it what it will. */
    function grand(w, dt) {
      if (!(keeper.s.grand > 0) || (stars -= dt) > 0) return;
      stars = STAR_S;
      keeper.s.grand -= 1;
      const x = 80 + Math.random() * 320;
      if (w.things.filter((t) => t.kind === 'find').length < 9) w.addThing('find', x, 30, { look: 3, rest: false, vy: 60 });
      const e = { type: 'star', x, y: 40 };
      sound.play([e], () => true);
      show.happened(e, x + c.ox, 40 + c.oy);
      for (const k of w.kips) if (!k.asleep && !k.held) w.feel(k, 'star');
      keeper.touch();
    }
  }

  const api = { createBase, NAMES, HINTS, LOGO_MS };
  parts.kiplingBase = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
