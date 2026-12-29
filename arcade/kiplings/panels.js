// Kiplings: everything that opens over a view. The notice board, the shop, an egg, a meal, the wardrobe and the small ones
// to choose, to read or to name. Each is made by a function of c (base.js) and what it was opened with, and is
// { w, h, title, items(at), draw(g, x, y, dt), pointer?, close? }; at(x, y, w, h) places a button inside the panel.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width, wrap } = parts.text;
  const { INK, icon, habit, well, paper, plank, fit, lines, gene, cell, sign } = parts.kiplingPieces;
  const { KINDS, WARES, WEAR, CLOTHES, ROOMS, ROOM_IDS, PAPERS, FLOORS } = parts.kiplingRooms;
  const { SLOTS, shows, habitsOf, special } = parts.kiplingGenes;
  const { EVENTS, EVENT_IDS, suits } = parts.kiplingOlympics;
  const Letters = parts.kiplingLetters;
  const Life = parts.kiplingLife;
  const words = parts.kiplingWords;

  const PEN = '#4a2a24'; // ink on paper
  const PALE = '#8a6248';
  const MORE = 'btn-arcade-panel-more';
  const plain = (o) => (g, it, hot) => plank(g, it, hot, o);
  const tabs = (at, list, now, go, wide = 64) => list.map(([id, label], i) => ({ id: `btn-arcade-tab-${id}`, label, at: at(9 + i * (wide + 2), 8, wide, 15), onClick: () => go(id), data: { on: String(id === now) }, paint: plain({ size: 's', glad: id === now }) }));
  /** The cross on a letter: a mark of the pen, red under the hand. */
  function cross(g, it, hot) {
    const [x, y] = [it.x + 3, it.y + 3];
    if (hot) g.rr(it.x, it.y, it.w, it.h, 2, '#e2c48e');
    for (let i = 0; i < 7; i += 1) for (const at of [i, 6 - i]) g.rect(x + at - (at > 3 ? 1 : 0), y + i, 2, 1, hot ? '#b8402f' : PALE);
  }
  /** Before and next, for whatever has more than fits. */
  const pager = (at, page, pages, go, y) => (pages < 2 ? [] : [[-1, 'before', 'Before', 9], [1, 'more', 'More', 285]].map(([by, id, label, x]) => ({ id: by > 0 ? MORE : 'btn-arcade-panel-before', label, at: at(x, y, 46, 15), onClick: () => go((page + by + pages) % pages, by > 0 ? MORE : 'btn-arcade-panel-before'), paint: plain({ size: 's' }), key: id })));

  // ---------------------------------------------------------------- the notice board
  function board(c, { tab = 'letters', page = 0 } = {}) {
    const { s } = c;
    const go = (id) => c.open('board', { tab: id }, `btn-arcade-tab-${id}`);
    const turn = (p, focus) => c.open('board', { tab, page: p }, focus);
    const grown = () => s.kips.filter((k) => Life.canPair(s, k));
    const base = { w: 340, h: 204, title: '', name: 'Notice board' };
    const top = (at) => tabs(at, [['letters', 'Letters'], ['contests', 'Contests'], ['photos', 'Photos'], ['posts', 'Postcards']], tab, go);
    if (tab === 'letters') {
      const X = (i) => 10 + i * 108;
      const pins = Letters.pins(s);
      const after = (did, focus) => { if (!did) return; c.keeper.touch(); c.audio.click(); c.open('board', { tab }, focus); };
      return {
        ...base,
        items: (at) => [...top(at), ...pins.flatMap(({ letter: l, gap }, i) => {
          if (gap) return gap.was ? [{ id: `btn-arcade-letter-back-${i}`, label: 'Put It Back', at: at(X(i), 173, 104, 17), onClick: () => after(Letters.putBack(s, i), `btn-arcade-letter-away-${i}`), paint: plain({ size: 's' }) }] : [];
          if (!l) return [];
          const who = Letters.ready(s, l);
          const stays = !who.length && s.kips.some((k) => Letters.fits(s, k, l)); // it would fit, but two grown ones always stay
          return [
            { id: `btn-arcade-letter-${i}`, label: who.length === 1 ? `Send ${who[0].name}` : who.length ? 'Send Somebody' : stays ? 'Two Must Stay' : 'Nobody Fits Yet', disabled: !who.length, at: at(X(i), 173, 104, 17), onClick: () => (who.length > 1 ? c.open('choose', { title: `Who goes to ${Letters.writer(l.from).at}?`, list: who, pick: (id) => c.sendOff(l.id, id), back: ['board', { tab }] }) : c.sendOff(l.id, who[0].id)), paint: plain({ glad: who.length > 0, image: who.length ? 'letter' : null }) },
            { id: `btn-arcade-letter-away-${i}`, label: `Take down the letter from ${Letters.writer(l.from).who}`, at: at(X(i) + 88, 41, 13, 13), onClick: () => after(Letters.dismiss(s, l.id), `btn-arcade-letter-back-${i}`), paint: (g, it, hot) => cross(g, it, hot) },
          ];
        })],
        draw(g, x, y) {
          draw(g, x + 170, y + 28, 'Breed a Kipling that fits, send it, get the present.', { color: INK.text, align: 'c' });
          pins.forEach(({ letter: l, gap, left }, i) => {
            const [px, py] = [x + X(i), y + 38];
            if (gap) {
              well(g, px, py, 104, 133);
              icon(g, 'letter', px + 46, py + 40, { alpha: 0.5 });
              lines(g, px + 52, py + 62, `The post brings a new letter after ${left === 1 ? 'one more card' : `${left} more cards`}.`, 88, { align: 'c', color: INK.dim });
              return;
            }
            if (!l) return;
            const w = Letters.writer(l.from);
            paper(g, px, py, 104, 133);
            draw(g, px + 47, py + 6, fit(w.who.replace(/^The /, ''), 86), { color: PEN, align: 'c' });
            let ly = py + 17 + lines(g, px + 6, py + 17, w.why, 92, { size: 's', step: 7, color: PALE, most: 5 });
            ly += 3 + lines(g, px + 6, ly + 3, Letters.ask(l), 92, { size: 's', step: 7, color: PEN, most: 6 });
            const n = l.wants.length;
            const step = Math.min(26, 94 / n);
            l.wants.forEach((one, j) => {
              const gx = Math.round(px + 52 - (n * step) / 2 + j * step);
              const has = grown().some((k) => shows(k.genes, one));
              gene(g, one, gx, py + 96, step, 21);
              if (has) cell(g, 'pip', 1, gx + step - 9, py + 94);
            });
            const { gift } = l;
            const what = gift.guest ? 'a guest for one egg' : gift.wear ? WEAR[gift.wear].name : `${gift.bits} bits`;
            icon(g, gift.guest ? 'pair' : gift.wear ? 'shirt' : 'bit', px + 5, py + 117);
            draw(g, px + 21, py + 121, fit(what, 78, 's'), { size: 's', color: PEN });
          });
        },
      };
    }
    if (tab === 'contests') {
      return {
        ...base,
        items: (at) => [...top(at), { id: 'btn-arcade-contest', label: s.ticket ? 'Enter' : 'Not Yet', disabled: !s.ticket, at: at(257, 58, 66, 17), onClick: () => { const e = s.events[0]; c.open('choose', { title: `Who enters the ${EVENTS[e.ev].name.toLowerCase()}?`, about: `${e.twist.name}: ${e.twist.about}`, list: s.kips.filter((k) => Life.ageOf(s, k) !== 'baby'), mark: (k) => suits(k.genes, e.ev, e.twist), pick: (id) => c.contest(id), back: ['board', { tab }] }); }, paint: plain({ glad: true }) }],
        draw(g, x, y) {
          s.events.forEach((e, i) => {
            const ev = EVENTS[e.ev];
            const [px, py] = [x + 10, y + 29 + i * 53];
            paper(g, px, py, 320, 50);
            cell(g, 'ribbons', EVENT_IDS.indexOf(e.ev), px + 8, py + 13);
            draw(g, px + 30, py + 7, i ? `${ev.name}` : `Next: ${ev.name}`, { color: PEN });
            draw(g, px + 30, py + 18, ev.about, { size: 's', color: PALE });
            draw(g, px + 30, py + 28, `Today: ${e.twist.name}. ${e.twist.about}`, { size: 's', color: PEN });
            const good = s.kips.filter((k) => Life.ageOf(s, k) !== 'baby' && suits(k.genes, e.ev, e.twist) > 0);
            const won = s.ribbons[e.ev] || 0;
            draw(g, px + 30, py + 38, good.length ? fit(`Made for ${words.list(good.slice(0, 3).map((k) => k.name))}`, 200, 's') : 'Nobody here is made for this', { size: 's', color: good.length ? '#4f7a2c' : PALE });
            if (won) draw(g, px + 312, py + 38, `${won} won`, { size: 's', color: '#a66a1c', align: 'r' });
          });
          if (!s.ticket) draw(g, x + 323, y + 50, `in ${Life.DAY - s.cards} cards`, { size: 's', color: PALE, align: 'r' });
          else if (s.ticket > 1) draw(g, x + 323, y + 50, `${s.ticket} starts left`, { size: 's', color: PALE, align: 'r' });
        },
      };
    }
    if (tab === 'photos') {
      const of = Math.max(1, Math.ceil(s.moments.length / 6));
      const list = s.moments.slice(page * 6, page * 6 + 6);
      return {
        ...base,
        items: (at) => [...top(at), ...list.map((m, i) => ({ id: `btn-arcade-photo-${i}`, label: m.title, at: at(12 + (i % 3) * 107, 28 + Math.floor(i / 3) * 79, 102, 75), onClick: () => c.open('photo', { i: page * 6 + i }), paint: (g, it, hot) => { paper(g, it.x, it.y, it.w, it.h); const p = c.view.photo(m.shot); if (p) g.x.drawImage(p, Math.round((p.width - 94) / 2), Math.round((p.height - 56) / 2) + 6, 94, 56, it.x + 4, it.y + 4, 94, 56); draw(g, it.x + 51, it.y + 65, fit(m.title, 94, 's'), { size: 's', color: hot ? '#c04f2e' : PEN, align: 'c' }); } })), ...pager(at, page, of, turn, 186)],
        draw(g, x, y) { if (!list.length) lines(g, x + 170, y + 90, 'No photos yet. When one thing leads to the next, and that to another, there is one.', 230, { align: 'c' }); },
      };
    }
    const of = Math.max(1, Math.ceil(s.posts.length / 3));
    const list = s.posts.slice(page * 3, page * 3 + 3);
    return {
      ...base,
      items: (at) => [...top(at), ...pager(at, page, of, turn, 186)],
      draw(g, x, y) {
        if (!list.length) lines(g, x + 170, y + 90, 'No postcards yet. Whoever you send off with a letter writes home.', 230, { align: 'c' });
        list.forEach((p, i) => {
          const [px, py] = [x + 10, y + 28 + i * 52];
          paper(g, px, py, 320, 49);
          const k = Life.find(s, p.who);
          if (k) c.figures.draw(g, c.spec(k.id), px + 28, py + 43, c.t, { small: true, shadow: false, mood: p.read ? 'stand' : 'wave' });
          draw(g, px + 54, py + 7, p.name, { color: PEN });
          draw(g, px + 312, py + 9, `From ${Letters.writer(p.from).at}`, { size: 's', color: PALE, align: 'r' });
          lines(g, px + 54, py + 19, p.text, 256, { color: PEN, most: 3, step: 9 });
          if (!p.read) { p.read = true; c.keeper.touch(); }
        });
      },
    };
  }

  // ---------------------------------------------------------------- the shop
  // A corner of each room's wall with nothing in front of it, in its picture.
  const BARE = { nest: [398, 196], kitchen: [176, 230], pond: [286, 160], workshop: [330, 256], attic: [356, 196], stage: [174, 110] };
  function shop(c, { tab = 'things', page = 0 } = {}) {
    const { s } = c;
    const go = (id) => c.open('shop', { tab: id }, `btn-arcade-tab-${id}`);
    const again = (focus) => c.open('shop', { tab, page }, focus);
    const turn = (p, focus) => c.open('shop', { tab, page: p }, focus);
    const base = { w: 340, h: 204, title: '', name: 'Shop' };
    const top = (at) => tabs(at, [['things', 'Things'], ['clothes', 'Clothes'], ['rooms', 'Rooms'], ['paint', 'Paint']], tab, go, 54); // what is left of the row says how many bits there are
    const PER = 21;
    const spot = (at, i) => at(9 + (i % 7) * 46, 27 + Math.floor(i / 7) * 52, 45, 50);
    let hint = '';
    const tile = (price, paint, { own = false } = {}) => (g, it, hot) => {
      well(g, it.x, it.y, it.w, it.h, hot);
      g.x.save(); g.x.beginPath(); g.x.rect(it.x + 2, it.y + 2, it.w - 4, 36); g.x.clip();
      paint(g, it.x + it.w / 2, it.y + 37);
      g.x.restore();
      if (own) draw(g, it.x + it.w / 2, it.y + 42, 'yours', { size: 's', color: INK.good, align: 'c' });
      else { const w = width(String(price), 's'); const x = Math.round(it.x + it.w / 2 - (w + 8) / 2); g.circ(x + 2, it.y + 43, 2, s.bits >= price ? '#ffbe55' : INK.faint); draw(g, x + 8, it.y + 41, String(price), { size: 's', color: s.bits >= price ? INK.text : INK.faint }); }
      if (hot) hint = it.label;
    };
    const info = (g, x, y, or) => { icon(g, 'bit', x + 236, y + 9); draw(g, x + 252, y + 12, String(s.bits), { color: INK.hot, edge: INK.edge }); draw(g, x + 170, y + 192, fit(hint || or, 220, 's'), { size: 's', color: INK.dim, align: 'c' }); hint = ''; };
    if (tab === 'things') {
      const all = [...s.stored.map((t, i) => ({ own: i, ...t })), ...WARES.map((kind) => ({ kind }))];
      const of = Math.ceil(all.length / PER);
      return {
        ...base,
        items: (at) => [...top(at), ...all.slice(page * PER, page * PER + PER).map((t, i) => { const k = KINDS[t.kind]; const mine = t.own !== undefined; return { id: `btn-arcade-ware-${i}`, label: mine ? `${k.name}, take it out` : `${k.name}, ${k.price} bits`, at: spot(at, i), onClick: () => { if (c.putThing(t)) again(`btn-arcade-ware-${i}`); }, paint: tile(k.price, (g, x, y) => c.view.ware(g, t, x, y), { own: mine }) }; }), ...pager(at, page, of, turn, 185)],
        draw(g, x, y) { info(g, x, y, `It falls into the room you were in: ${ROOMS[c.room].name}`); },
      };
    }
    if (tab === 'clothes') {
      return {
        ...base,
        items: (at) => [...top(at), ...CLOTHES.map((id, i) => ({ id: `btn-arcade-ware-${i}`, label: `${WEAR[id].name}, ${WEAR[id].price} bits`, at: spot(at, i), onClick: () => { if (Life.buyWear(s, id)) { c.audio.buy(); c.keeper.touch(); c.note(`${WEAR[id].name}: it hangs in the wardrobe now.`, 'shirt'); again(`btn-arcade-ware-${i}`); } else c.poor(); }, paint: tile(WEAR[id].price, (g, x, y) => c.view.garment(g, id, x, y - 9)) }))],
        draw(g, x, y) { info(g, x, y, `In the wardrobe: ${s.closet.length}. Put it on from close by.`); },
      };
    }
    if (tab === 'rooms') {
      const list = ROOM_IDS.filter((id) => id !== 'nest');
      return {
        ...base,
        items: (at) => [...top(at), ...list.map((id, i) => ({ id: `btn-arcade-buy-${id}`, label: s.rooms[id] ? `Go In: ${ROOMS[id].name}` : `Open the ${ROOMS[id].name} for ${ROOMS[id].price} bits`, at: at(256, 34 + i * 31, 72, 17), onClick: () => (s.rooms[id] ? c.go('room', { room: id }) : c.buyRoom(id) && again(`btn-arcade-buy-${id}`)), paint: plain(s.rooms[id] ? { text: 'Go In', image: 'door' } : { text: String(ROOMS[id].price), image: s.bits >= ROOMS[id].price ? 'bit' : 'lock' }) }))],
        draw(g, x, y) {
          list.forEach((id, i) => { const ry = y + 28 + i * 31; well(g, x + 9, ry, 322, 29); const m = pic(`kiplings/${s.rooms[id] ? `mini${id}` : 'miniboards'}`); if (m) g.x.drawImage(m, 48, 30, 56, 25, x + 11, ry + 2, 56, 25); draw(g, x + 74, ry + 6, ROOMS[id].name, { color: INK.text }); draw(g, x + 74, ry + 18, ROOMS[id].about, { size: 's', color: INK.dim }); });
          info(g, x, y, 'Everybody may go wherever there is a room.');
        },
      };
    }
    const own = s.rooms[c.room];
    const swatch = (what, n, name, i, y, paint) => ({ id: `btn-arcade-paint-${what}-${n}`, label: `${name}${own[what] === n ? ', as it is now' : n ? `, ${Life.PAPER} bits` : ', free'}`, on: own[what] === n, at: (at) => at(9 + i * 46, y, 45, 50), onClick: () => { if (own[what] === n) return; if (Life.paint(s, c.room, what, n)) { c.world_()[what] = n; c.view.forget(); c.keeper.touch(); c.audio.buy(); again(`btn-arcade-paint-${what}-${n}`); } else c.poor(); }, paint: tile(n ? Life.PAPER : 0, paint, { own: own[what] === n }) });
    const all = [
      ...PAPERS.map((p, n) => swatch('wall', n, p.name, n, 38, (g, x, y) => { const w = c.view.wall({ room: c.room, wall: n }); if (w) g.x.drawImage(w, ...BARE[c.room], 41, 36, Math.round(x - 20), y - 35, 41, 36); })),
      ...FLOORS.map((f, n) => swatch('floor', n, f.name, n, 114, (g, x, y) => { const p = pic(`kiplings/${f.picture}`); if (p) g.x.drawImage(p, 80 + 20, 0, 41, 36, Math.round(x - 20), y - 35, 41, 36); })),
    ];
    return {
      ...base,
      items: (at) => [...top(at), ...all.map((it) => ({ ...it, at: it.at(at) }))],
      draw(g, x, y) { draw(g, x + 12, y + 29, `The wall of the ${ROOMS[c.room].name}`, { size: 's', color: INK.dim }); draw(g, x + 12, y + 105, 'And its floor', { size: 's', color: INK.dim }); info(g, x, y, 'Eight bits each. How it was is always free.'); },
    };
  }

  // ---------------------------------------------------------------- an egg
  const EGG = { w: 64, h: 78 };
  /** Where a trait of a child comes from, for the few that are worth a line. */
  function heritage(kid, egg) {
    const out = [];
    const from = (g) => { const [a, b] = [egg.a, egg.b]; for (const [p, n] of [[a, 0], [b, 1]]) if (shows(p, g)) return `like ${egg.names[n]}`; for (const [p, n] of [[a, 0], [b, 1]]) if (parts.kiplingGenes.has(p, g)) return `${egg.names[n]} carried it`; return 'from the spark'; };
    const tied = (g) => egg.ties.some((o) => o.k === g.k && o.v === g.v);
    const all = SLOTS.map((k, i) => ({ k, v: kid.looks[i][0] }));
    const rank = (g) => (tied(g) ? 9 : 0) + { x: 8, r: 6, u: 3 }[parts.kiplingGenes.tierOf(g.k, g.v)] || (from(g).includes('carried') ? 2 : ['body', 'colour', 'ears', 'tail'].includes(g.k) ? 1 : 0);
    for (const g of all.filter((o) => parts.kiplingGenes.tierOf(o.k, o.v) !== 'n' && o.k !== 'size' && o.k !== 'second').sort((a, b) => rank(b) - rank(a)).slice(0, 4)) out.push({ gene: g, text: words.label(g), how: tied(g) ? 'a wish, tied' : from(g) });
    return out;
  }
  /** The first two come from nowhere: what is worth a line about them is what they love and how rare they look. */
  const firstly = (kid) => [{ gene: { k: 'habit', v: kid.habits[0] }, text: words.HABITS[kid.habits[0]][0], how: words.HABITS[kid.habits[0]][1] }, ...heritage(kid, { a: kid, b: kid, names: ['', ''], ties: [] }).slice(0, 3).map((h) => ({ ...h, how: words.rarity(h.gene) || 'can be passed on' }))];
  function egg(c, { id }) {
    const { s } = c;
    const it = s.eggs.find((e) => e.id === id) || s.eggs[0];
    const choices = it ? Life.sparksFor(s, it) : [];
    let spark = null;
    let taps = 0;
    let shake = 0;
    let kid = null;
    let born = 0;
    let close = null;
    const full = Life.isFull(s);
    const which = it?.first && (s.eggs.filter((e) => e.first).length > 1 ? 'Your first egg' : 'Your second egg');
    const about = () => (it.first ? firstly(kid.genes) : heritage(kid.genes, it));
    const ready = () => !choices.length || spark;
    function tap() {
      if (kid || full || !ready()) return;
      taps += 1; shake = 1;
      c.sound.play([{ type: taps < 3 ? 'bonk' : 'egg', x: 240, y: 150, power: 0.4 + taps * 0.2 }], () => true);
      const { x, y } = c.frame;
      c.fx.burst(x + 120, y + 90, 4 + taps * 3, { colors: ['#fff3da', `hsl(${it.mark.hue} 72% 62%)`], speed: 60 + taps * 30, up: 40, gravity: 320, life: 520 });
      if (taps < 3) { c.refresh('btn-arcade-egg'); return; }
      kid = Life.open(s, it.id, spark);
      if (!kid) return;
      close = parts.kiplingCloseView.createCloseView();
      c.fx.burst(x + 120, y + 90, 34, { colors: ['#fff3da', '#ffe6a0', `hsl(${it.mark.hue} 72% 62%)`], speed: 150, up: 90, gravity: 260, life: 900, size: 2 });
      c.fx.shake(3);
      c.keeper.refreshAll(); c.keeper.touch();
      c.hatched(kid);
      c.refresh('btn-arcade-egg-done');
      c.screen.announce(`${kid.name} has hatched. ${about().map((h) => `${h.text}, ${h.how}`).join('. ')}`);
    }
    return {
      w: 240, h: 196, title: '', name: kid ? kid.name : 'An egg is ready',
      items: (at) => (kid ? [
        { id: 'btn-arcade-egg-name', label: 'Another Name', at: at(12, 172, 100, 17), onClick: () => c.open('rename', { id: kid.id }), paint: plain({ image: 'page' }) },
        { id: 'btn-arcade-egg-done', label: 'Welcome Home', at: at(118, 172, 110, 17), onClick: () => { c.go('room', { room: 'nest' }); }, paint: plain({ image: 'heart', glad: true }) },
      ] : [
        ...choices.map((o, i) => ({ id: `btn-arcade-spark-${i}`, label: it.first ? `It ${words.say(o)}` : `Put in ${words.say(o)}`, disabled: full, at: at(12 + i * 73, 126, 70, 42), onClick: () => { spark = o; c.audio.click(); c.sound.play([{ type: 'star', x: 240, y: 100 }], () => true); c.refresh('btn-arcade-egg'); }, paint: (g, b, hot) => { well(g, b.x, b.y, b.w, b.h, hot || spark === o); if (it.first) { gene(g, o, b.x + 24, b.y, 22, 21); draw(g, b.x + 35, b.y + 20, words.label(o), { size: 's', color: spark === o ? INK.hot : INK.text, align: 'c' }); lines(g, b.x + 35, b.y + 28, words.say(o), 62, { size: 's', step: 6, color: INK.dim, align: 'c' }); return; } gene(g, o, b.x + 24, b.y + 3, 22, 21); draw(g, b.x + 35, b.y + 27, fit(words.label(o), 66, 's'), { size: 's', color: spark === o ? INK.hot : INK.text, align: 'c' }); draw(g, b.x + 35, b.y + 34, words.rarity(o) || (o.k === 'habit' ? 'a new habit' : 'from outside'), { size: 's', color: INK.dim, align: 'c' }); } })),
        { id: 'btn-arcade-egg', label: full ? 'Home Is Full' : !ready() ? (it.first ? 'Pick One' : 'Pick a Spark') : ['Tap the Egg', 'Again', 'Once More'][taps], disabled: full || !ready(), at: at(60, 172, 120, 17), onClick: tap, paint: plain({ glad: true, image: 'egg' }) },
      ]),
      grip: (x, y) => (Math.abs(x - 120) < 40 && y > 20 && y < 120 && (kid || (ready() && !full)) ? 'point' : null),
      pointer(type, x, y) { if (type === 'down' && Math.abs(x - 120) < 40 && y > 20 && y < 120) { if (kid) c.sound.play([{ type: 'giggle', x: 240, y: 150, kip: c.world(kid.id) }], () => true); else tap(); } },
      draw(g, x, y, dt) {
        shake = Math.max(0, shake - dt * 3);
        if (kid) {
          born += dt;
          const k = c.spec(kid.id);
          if (!k) return;
          close.draw(g, k, x + 66, y + 158, c.t, { glad: 0.6, tickle: Math.max(0, 1 - born * 2) });
          draw(g, x + 170, y + 14, kid.name, { color: INK.hot, edge: INK.edge, align: 'c', scale: 2 });
          sign(g, kid.mark, x + 126, y + 17);
          about().forEach((h, i) => { gene(g, h.gene, x + 124, y + 38 + i * 27, 22, 21); const wide = width(h.text) > 84; draw(g, x + 150, y + 43 + (wide ? 1 : 0) + i * 27, wide ? fit(h.text, 84, 's') : h.text, { size: wide ? 's' : 'm', color: INK.text }); draw(g, x + 150, y + 53 + i * 27, h.how, { size: 's', color: h.how.startsWith('a wish') ? INK.good : INK.dim }); });
          if (it.first) return;
          draw(g, x + 178, y + 150, 'What it does shows', { size: 's', color: INK.dim, align: 'c' });
          draw(g, x + 178, y + 157, 'when it is a kid.', { size: 's', color: INK.dim, align: 'c' });
          return;
        }
        draw(g, x + 120, y + 10, which || `From ${it.names.join(' and ')}`, { color: INK.text, align: 'c' });
        const p = c.view.shell(it.mark.hue, taps ? 1 + taps : 1, 'eggbig');
        const straw = pic('kiplings/straw');
        const wob = still() ? 0 : Math.round(Math.sin(shake * 30) * shake * 5 + (c.t % 3 < 0.4 && !taps ? Math.sin(c.t * 40) : 0));
        g.img(straw, x + 120 - (straw?.width || 0) / 2, y + 100);
        g.img(p, x + 120 - EGG.w / 2 + wob, y + 26);
        sign(g, it.mark, x + 160, y + 30);
        if (full) lines(g, x + 120, y + 128, 'Twelve live here already. When one moves out, there is room for this one. The egg can wait.', 200, { align: 'c', color: INK.dim });
        else if (choices.length) draw(g, x + 120, y + 117, it.first ? (spark ? words.HABITS[spark.v][2] : 'What will it love most?') : spark ? 'In it goes. It is carried, and may show in its children.' : 'A spark: one gene from outside, to carry', { size: 's', color: INK.hot, align: 'c' });
        else if (it.ties.length) draw(g, x + 120, y + 132, `Tied: ${it.ties.map(words.label).join(', ')}`, { size: 's', color: INK.good, align: 'c' });
      },
    };
  }

  // ---------------------------------------------------------------- where Kiplings come from
  const WAYS = [
    ['egg', 'Warm an egg', 'Eight cards you know, in a drill. Long cards count double.'],
    ['pair', 'Pick the parents', 'Any two grown ones, on the Genes page. It takes after both.'],
    ['thread', 'Tie a wish', 'Every third due card makes one wish sure to show.'],
    ['spark', 'Bring in something new', 'Every third new card brings a look or habit nobody has.'],
    ['letter', 'Invite a guest', 'Answer a letter on the board, and a guest may come.'],
  ];
  /** Opens by itself once, after the first egg of their own (base.js), and from the pause menu. */
  function more(c) {
    return {
      w: 288, h: 194, title: 'How to get more Kiplings',
      items: (at) => [{ id: 'btn-arcade-more-done', label: 'Got It', at: at(94, 170, 100, 17), onClick: () => { c.audio.select(); c.shut(); }, paint: plain({ glad: true }) }],
      draw(g, x, y) { WAYS.forEach(([image, name, text], i) => { const top = y + 29 + i * 28; well(g, x + 9, top, 270, 26); icon(g, image, x + 17, top + 7); draw(g, x + 38, top + 5, name, { color: INK.hot }); draw(g, x + 38, top + 16, text, { size: 's', color: INK.text }); }); },
    };
  }

  // ---------------------------------------------------------------- a meal, a lesson, a name
  const MEALS = Object.keys(Life.MEAL);
  function meal(c, { id }) {
    const { s } = c;
    const k = Life.find(s, id);
    const list = Life.tray(s, k);
    return {
      w: 246, h: 122, title: `What does ${k.name} get?`,
      items: (at) => list.map((m, i) => ({ id: `btn-arcade-meal-${m}`, label: `${Life.MEAL[m].name}. ${Life.MEAL[m].does}${m === 'pepper' ? `: ${words.HABITS[k.genes.habits[2]][0]}` : ''}`, at: at(10 + i * 77, 28, 73, 82), onClick: () => c.feed(id, m), paint: (g, b, hot) => { well(g, b.x, b.y, b.w, b.h, hot); cell(g, 'meals', MEALS.indexOf(m), b.x + 24, b.y + 8 - (hot && !still() ? 2 : 0)); draw(g, b.x + 36, b.y + 38, fit(Life.MEAL[m].name, 68), { color: hot ? INK.hot : INK.text, align: 'c' }); lines(g, b.x + 36, b.y + 51, m === 'pepper' ? `Wakes what it carries: ${words.HABITS[k.genes.habits[2]][0]}` : Life.MEAL[m].does, 66, { size: 's', step: 7, color: INK.dim, align: 'c', most: 4 }); } })),
      draw() {},
    };
  }
  function teach(c, { id }) {
    const { s } = c;
    const k = Life.find(s, id);
    const list = Life.pupils(s, k).flatMap((o) => habitsOf(k.genes).filter((h) => !habitsOf(o.genes).includes(h)).map((h) => ({ o, h }))).slice(0, 7);
    return {
      w: 236, h: 48 + list.length * 20, title: `${k.name} can teach once`,
      items: (at) => list.map(({ o, h }, i) => ({ id: `btn-arcade-teach-${i}`, label: `${o.name}: ${words.HABITS[h][0]}`, at: at(12, 36 + i * 20, 212, 17), onClick: () => { if (Life.teach(s, id, o.id, h)) { c.keeper.refresh(o.id); c.keeper.refresh(id); c.keeper.touch(); c.audio.good(); c.shut(); c.note(`${o.name} has learned it: it ${words.HABITS[h][1]} now.`, 'book'); } }, paint: plain({ align: 'l', image: (g, x, y) => habit(g, h, x, y) }) })),
      draw(g, x, y) { draw(g, x + 118, y + 25, 'Who learns what?', { size: 's', color: INK.dim, align: 'c' }); },
    };
  }
  function rename(c, { id }) {
    const k = Life.find(c.s, id);
    let name = k.name;
    const done = () => { if (Life.rename(c.s, id, name)) { c.keeper.refresh(id); c.keeper.touch(); c.audio.good(); c.shut(); c.note(`Hello, ${k.name}!`, 'page'); } };
    return {
      w: 200, h: 84, title: 'What is it called?', done,
      items: (at) => [
        { id: 'kip-arcade-kipling-name', label: 'Name', at: at(20, 30, 160, 18), field: { value: name, holder: 'A name', onInput: (v) => { name = v.slice(0, 12); } } },
        { id: 'btn-arcade-name-done', label: 'That Is It', at: at(50, 57, 100, 17), onClick: done, paint: plain({ glad: true }) },
      ],
      focus: 'kip-arcade-kipling-name',
      draw(g, x, y) { well(g, x + 18, y + 28, 164, 22, true); },
    };
  }

  // ---------------------------------------------------------------- the wardrobe
  function dress(c, { id, page = 0 }) {
    const { s } = c;
    const k = Life.find(s, id);
    const PER = 15;
    const kinds = [...new Set(s.closet)].map((w) => ({ w, n: s.closet.filter((o) => o === w).length }));
    const of = Math.max(1, Math.ceil(kinds.length / PER));
    const put = (spot, what, focus) => { const at = c.keeper.whereIs(id); if (at) k.wear = { ...at.k.wear }; if (Life.dress(s, id, spot, what)) { if (at) at.k.wear = { ...k.wear }; c.keeper.touch(); c.sound.play([{ type: 'dress', x: 240, y: 150 }], () => true); c.open('dress', { id, page }, focus); } };
    return {
      w: 316, h: 190, title: `${k.name} gets dressed`,
      items: (at) => [
        ...['head', 'neck'].map((spot, i) => { const what = (c.world(id).wear || k.wear)[spot]; return { id: `btn-arcade-off-${spot}`, label: what ? `Take off the ${WEAR[what].name}` : spot === 'head' ? 'Nothing on its head' : 'Nothing round its neck', disabled: !what, at: at(14, 132 + i * 19, 78, 17), onClick: () => put(spot, null, `btn-arcade-off-${spot}`), paint: plain({ size: 's', text: what ? `Off: ${WEAR[what].name}` : 'Bare' }) }; }),
        ...kinds.slice(page * PER, page * PER + PER).map(({ w, n }, i) => ({ id: `btn-arcade-wear-${w}`, label: `Put on the ${WEAR[w].name}`, at: at(104 + (i % 5) * 40, 28 + Math.floor(i / 5) * 44, 38, 42), onClick: () => put(WEAR[w].at, w, `btn-arcade-wear-${w}`), paint: (g, b, hot) => { well(g, b.x, b.y, b.w, b.h, hot); c.view.garment(g, w, b.x + 19, b.y + 29); if (n > 1) draw(g, b.x + 34, b.y + 34, `x${n}`, { size: 's', color: INK.dim, align: 'r' }); } })),
        ...pager(at, page, of, (p, focus) => c.open('dress', { id, page: p }, focus), 168).map((it, i) => ({ ...it, at: at(i ? 256 : 104, 168, 46, 15) })),
      ],
      draw(g, x, y) {
        c.figures.draw(g, { ...c.spec(id), wear: c.world(id).wear || k.wear }, x + 53, y + 116, c.t, { mood: 'proud' });
        if (!kinds.length) lines(g, x + 204, y + 74, 'The wardrobe is empty. The shop has hats, and some letters bring one.', 170, { align: 'c', color: INK.dim });
      },
    };
  }

  // ---------------------------------------------------------------- choosing one of them
  /** list: Kiplings. mark(k): 1 when it would be good at it, -1 when not. pick(id). back: the panel it came from. */
  function choose(c, { title, about = '', list, mark = null, pick, taken = [] }) {
    const PER = 14;
    const all = list.slice(0, PER);
    const cols = Math.min(7, Math.max(4, all.length > 7 ? Math.ceil(all.length / 2) : all.length));
    const rows = Math.ceil(all.length / cols);
    const w = Math.max(200, cols * 46 + 20);
    const x0 = Math.round((w - Math.min(cols, all.length) * 46) / 2);
    return {
      w, h: 36 + (about ? 10 : 0) + rows * 70, title,
      items: (at) => all.map((k, i) => ({
        id: `btn-arcade-pick-${k.id}`, label: `${k.name}${mark ? { 1: ', made for this', 0: '', '-1': ', not made for this' }[mark(k)] : ''}`, disabled: taken.includes(k.id), at: at(x0 + (i % cols) * 46, 28 + (about ? 10 : 0) + Math.floor(i / cols) * 70, 45, 67), onClick: () => pick(k.id),
        paint: (g, b, hot) => {
          well(g, b.x, b.y, b.w, b.h, hot);
          const m = mark ? mark(k) : 0;
          c.figures.draw(g, c.spec(k.id), b.x + 22, b.y + 50, c.t, { mood: hot ? 'glad' : 'stand' });
          draw(g, b.x + 22, b.y + 55, fit(k.name, 42, 's'), { size: 's', color: b.disabled ? INK.faint : hot ? INK.hot : INK.text, align: 'c' });
          if (m) { icon(g, m > 0 ? 'star' : 'moon', b.x + 31, b.y + 1, { alpha: m > 0 ? 1 : 0.55 }); }
        },
      })),
      draw(g, x, y) { if (about) draw(g, x + w / 2, y + 24, about, { size: 's', color: INK.dim, align: 'c' }); },
    };
  }
  /** Who is in the pair. side: which one is changed; id: one that should be in it. */
  function partner(c, { side = null, id = null }) {
    const { s } = c;
    const p = Life.pairOf(s);
    const keep = id || (p && side !== null ? p[side ? 0 : 1].id : null);
    const list = s.kips.filter((k) => Life.canPair(s, k) && k.id !== keep);
    const who = Life.find(s, keep);
    return choose(c, { title: who ? `${who.name} and who?` : 'Who is it?', about: 'What each one does and carries is on the table then.', list, pick: (other) => { const [a, b] = side === 0 ? [other, keep] : [keep, other]; if (Life.setPair(s, a, b)) { c.keeper.touch(); c.audio.good(); c.shut(); c.go('genes'); c.note(`${Life.find(s, a).name} and ${Life.find(s, b).name} are the pair for the next egg.`, 'pair'); } } });
  }

  // ---------------------------------------------------------------- one who lives in the Meadow
  function away(c, { id }) {
    const { s } = c;
    const k = Life.find(s, id);
    const post = s.posts.find((p) => p.who === id);
    return {
      w: 250, h: 150, title: '', name: k.name,
      items: (at) => [{ id: 'btn-arcade-invite', label: Life.isFull(s) ? 'Home Is Full' : 'Invite Back', disabled: Life.isFull(s), at: at(130, 124, 108, 17), onClick: () => { if (Life.moveIn(s, id)) { c.keeper.refreshAll(); c.keeper.touch(); c.audio.good(); c.who = id; c.shut(); c.go('close'); c.note(`${k.name} is back!`, 'door'); } }, paint: plain({ image: 'door' }) }],
      draw(g, x, y) {
        c.figures.draw(g, c.spec(id), x + 60, y + 108, c.t, { mood: 'wave' });
        draw(g, x + 60, y + 118, k.name, { color: INK.hot, align: 'c' });
        habitsOf(k.genes).forEach((h, i) => { habit(g, h, x + 124, y + 14 + i * 15); draw(g, x + 141, y + 17 + i * 15, words.HABITS[h][0], { color: INK.text }); });
        lines(g, x + 124, y + 50, 'Lives out here now, and is fine.', 114, { size: 's', step: 7, color: INK.dim, most: 3 });
        if (post) lines(g, x + 124, y + 70, `"${post.text}"`, 114, { size: 's', step: 7, color: INK.text, most: 7 });
        const rare = special(k.genes)[0];
        if (rare) draw(g, x + 60, y + 130, fit(words.label({ k: rare.slot, v: k.genes.looks[SLOTS.indexOf(rare.slot)][0] }), 100, 's'), { size: 's', color: INK.dim, align: 'c' });
      },
    };
  }

  // ---------------------------------------------------------------- reading: a photo, a page, news
  function photo(c, { i, fresh = false }) {
    const { s } = c;
    const m = s.moments[i];
    const n = s.moments.length;
    return {
      w: 236, h: 194, title: '', name: m.title,
      items: (at) => [
        ...(n > 1 && !fresh ? [-1, 1].map((by) => ({ id: by < 0 ? 'btn-arcade-photo-before' : 'btn-arcade-photo-next', label: by < 0 ? 'Before' : 'Next', at: at(by < 0 ? 12 : 170, 172, 54, 15), onClick: () => c.open('photo', { i: (i + by + n) % n }, by < 0 ? 'btn-arcade-photo-before' : 'btn-arcade-photo-next'), paint: plain({ size: 's' }) })) : []),
        { id: 'btn-arcade-photo-done', label: 'Back on the Wall', at: at(70, 172, 96, 15), onClick: () => (fresh ? c.shut() : c.open('board', { tab: 'photos', page: Math.floor(i / 6) }, `btn-arcade-photo-${i % 6}`)), paint: plain({ size: 's' }) },
      ],
      draw(g, x, y) {
        paper(g, x + 12, y + 8, 212, 160);
        const p = c.view.photo(m.shot);
        if (p) g.img(p, x + 18, y + 14);
        draw(g, x + 118, y + 131, fit(m.title, 200), { color: PEN, align: 'c' });
        lines(g, x + 118, y + 143, m.text, 198, { size: 's', step: 7, color: PALE, align: 'c', most: 3 });
      },
    };
  }
  /** The page of a card that was missed, as a Kipling carries it about. */
  function page(c, { key }) {
    const { s } = c;
    const p = s.pages.find((o) => o.key === key);
    const who = Life.find(s, p.by);
    return {
      w: 270, h: 184, title: '', name: 'A page from your cards',
      items: (at) => [
        { id: 'btn-arcade-page-open', label: 'Read the Card', at: at(14, 160, 118, 17), onClick: () => c.openCard(p), paint: plain({ image: 'page' }) },
        { id: 'btn-arcade-page-done', label: 'Put It Away', at: at(138, 160, 118, 17), onClick: () => { Life.putAway(c.s, key); c.keeper.refreshAll(); c.keeper.touch(); c.shut(); }, paint: plain({ image: 'tray', glad: true }) },
      ],
      draw(g, x, y) {
        paper(g, x + 12, y + 10, 246, 128);
        let ly = y + 18 + lines(g, x + 22, y + 18, p.front, 226, { color: PEN, most: 4 }) + 4;
        g.rect(x + 22, ly, 226, 1, '#d9c39c'); ly += 5;
        ly += lines(g, x + 22, ly, p.back, 226, { color: '#3d6b2a', most: 4 }) + 3;
        if (p.note && ly < y + 122) lines(g, x + 22, ly, `You said: ${p.note}`, 226, { size: 's', step: 7, color: PALE, most: 2 });
        draw(g, x + 135, y + 145, fit(`${who.name} carries it about until you have won it.`, 240, 's'), { size: 's', color: INK.dim, align: 'c' });
      },
    };
  }
  /** Something has come: { title, text, kip (id), wear, bits, button }. */
  function news(c, { title, text, kip = null, wear = null, bits = 0, button = 'Lovely', then = null }) {
    const many = wrap(text, 206).length;
    return {
      w: 230, h: 104 + many * 10 + (kip ? 18 : 0), title, close: then,
      items: (at) => [{ id: 'btn-arcade-news-done', label: button, at: at(60, 80 + many * 10 + (kip ? 18 : 0), 110, 17), onClick: () => { c.shut(); then?.(); }, paint: plain({ glad: true }) }],
      draw(g, x, y) {
        const foot = y + 72 + (kip ? 16 : 0);
        if (kip) c.figures.draw(g, c.spec(kip), x + 115, foot, c.t, { mood: 'glad' });
        else if (wear) { well(g, x + 92, y + 30, 46, 40); c.view.garment(g, wear, x + 115, y + 58); } else if (bits) { well(g, x + 92, y + 30, 46, 40); icon(g, 'bit', x + 108, y + 36); draw(g, x + 115, y + 55, `+${bits}`, { color: INK.hot, align: 'c' }); }
        lines(g, x + 115, foot + 6, text, 206, { align: 'c', color: INK.text });
      },
    };
  }

  const api = { more, WAYS, board, shop, egg, meal, teach, rename, dress, choose, partner, away, photo, page, news, heritage, EGG, PEN, PALE, clamp };
  parts.kiplingPanels = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
