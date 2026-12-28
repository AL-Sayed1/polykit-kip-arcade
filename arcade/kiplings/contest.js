// Kiplings: shows a contest of the Odd Olympics (olympics.js). Four of them at full size on a stage of their own, what
// their habits make of it with a line below, and one button: calling the player's Kipling by its name, once.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { tint } = parts.fx;
  const { draw, width } = parts.text;
  const { INK, icon, habit, panel, plank, cell, lines } = parts.kiplingPieces;
  const { EVENTS, EVENT_IDS, GOAL, LENGTH, createContest: run } = parts.kiplingOlympics;
  const { drawMini } = parts.miniKip;
  const Letters = parts.kiplingLetters;
  const Life = parts.kiplingLife;

  const INTRO = 2.8;
  const OUTRO = 1.7;
  const LANES = [232, 206, 180, 154]; // the player's own is in front
  const SPOTS = [[92, 236], [190, 214], [292, 236], [392, 214]];
  const TRACK = { from: 44, to: 424 };
  const DARK = { lantern: 0.62, hide: 0 };
  const PICTURES = [...EVENT_IDS.map((id) => `kiplings/ev${id}`), 'kiplings/evfront', 'kiplings/hiding', 'kiplings/turnip', 'kiplings/spoonegg', 'kiplings/coins', 'kiplings/cot'];
  const PROP = { hiding: [46, 40], turnip: [34, 44], spoonegg: [18, 16], coins: [26, 20], cot: [60, 26] };
  const TOLD = { saved: ['Phew!', 'glad'], spoilt: ['Oh. It was just getting good.', 'shrug'], spurred: ['It heard you!', 'glad'], puzzled: ['It looks up. Yes?', 'stand'] };

  const GLOW = 62;
  let ring = null;
  /** The light of one lamp: brightest in the middle, in five steps. */
  function halo() {
    if (ring) return ring;
    ring = canvas(GLOW * 2, GLOW * 2);
    const x = ring.getContext('2d');
    for (let j = 0; j < GLOW * 2; j += 1) for (let i = 0; i < GLOW * 2; i += 1) {
      const v = Math.ceil((1 - Math.hypot(i - GLOW + 0.5, (j - GLOW + 0.5) * 1.15) / GLOW) * 5) / 5;
      if (v > 0) { x.fillStyle = `rgba(0,0,0,${v})`; x.fillRect(i, j, 1, 1); }
    }
    return ring;
  }

  /** o: { kip, setItems, items, hover, onEnd({ place, got, name }) }. */
  function createContest(shared, o) {
    const { screen, keeper, view, sound, fx, figures, spec, arcade } = shared;
    const { s } = keeper;
    const event = s.events[0];
    const { ev, twist } = event;
    const mine = spec(o.kip);
    const four = [{ ...mine, temper: mine.temper.id }, ...Letters.rivals(event).map((k, i) => ({ id: `r${i}`, name: k.name, genes: k.genes, temper: 'cheery', form: { age: 'grown', bulk: 0, shade: 0 }, wear: null }))];
    const c = run({ ev, twist, four, r: Life.dice({ seed: event.seed ^ (s.day * 7919 + s.ids) }) });
    const lanes = EVENTS[ev].kind === 'lanes';
    const showing = four.map(() => ({ x: 0, stride: 0, line: null }));
    let phase = 'intro';
    let t = 0;
    let at = 0; // in this phase
    let caption = null; // { who, text, t, habit, good }
    const waiting = [];
    const veil = canvas(8, 8);
    let called = null;
    let result = null;
    let paused = false;

    const ox = () => Math.round((screen.W - 480) / 2);
    const oy = () => screen.H - 270;
    const prop = (g, name, i, x, y, h = PROP[name][1]) => { const p = pic(`kiplings/${name}`); const [w, tall] = PROP[name]; if (p) g.x.drawImage(p, i * w, 0, w, h, Math.round(x - w / 2), Math.round(y - h), w, h); return tall; };

    function buttons(focus) {
      const at_ = (x, w) => (v) => ({ x, y: v.H - 26, w, h: 19 });
      const ways = [ // out of here at any time: the contest is played to its end at once, and its prize is kept
        ...(phase === 'done' ? [] : [{ id: 'btn-arcade-contest-skip', label: 'Skip', at: at_(6, 50), onClick: () => { arcade.click(); skip(); }, paint: (g, b, hot) => plank(g, b, hot) }]),
        { id: 'btn-arcade-contest-drill', label: 'Drill', at: at_(phase === 'done' ? 6 : 60, 64), onClick: toCards, paint: (g, b, hot) => plank(g, b, hot, { image: 'cards' }) },
      ];
      const list = phase === 'done' ? [{ id: 'btn-arcade-contest-done', label: 'Home', at: (v) => ({ x: v.W / 2 - 50, y: Math.round(v.H / 2) + 62, w: 100, h: 18 }), onClick: () => { arcade.select(); home(); }, paint: (g, b, hot) => plank(g, b, hot, { glad: true, image: 'heart' }) }]
        : [{ id: 'btn-arcade-call', label: c.calls ? `Call ${mine.name}` : 'It Heard You', disabled: !c.calls || phase !== 'run', at: (v) => ({ x: v.W - 122, y: v.H - 26, w: 116, h: 19 }), onClick: call, paint: (g, b, hot) => plank(g, b, hot, { glad: c.calls > 0 && phase === 'run', image: 'heart' }) }];
      o.setItems([...list, ...ways].map((it) => ({ ...it, onHot: o.hover })), focus);
    }
    function home() { arcade.music(null); o.onEnd({ place: result.place, got: result.got, name: mine.name }); }
    /** To the result at once. What would have happened has happened, only nobody watched. */
    function skip() {
      if (phase === 'done') return;
      if (phase !== 'outro') { phase = 'run'; for (let i = 0; i < 4000 && !result; i += 1) { c.step(0.05); if (c.news().some((e) => e.over)) finish(); } }
      waiting.length = 0; caption = null;
      ended();
    }
    /** From here to the cards. The prize comes along. */
    function toCards() { arcade.select(); skip(); home(); o.drill(); }
    function ended() { phase = 'done'; at = 0; buttons('btn-arcade-contest-done'); arcade[result.place === 1 ? 'win' : 'select'](); }
    function call() {
      if (phase !== 'run' || paused) return;
      const how = c.call();
      if (!how) return;
      called = { how, t: 0 };
      sound.sing(shared.keeper.whereIs(o.kip)?.k || shared.keeper.world('nest').kips[0], how === 'spoilt' ? [2, 0] : [0, 3, 5], { vol: 0.12 });
      if (how === 'saved' || how === 'spurred') { const p = place(0); fx.burst(p.x + ox(), p.y + oy() - 30, 10, { colors: ['#ffe6a0', '#ff8a70', '#ffffff'], speed: 70, up: 30, gravity: 60, life: 600 }); }
      screen.announce(TOLD[how][0]);
      buttons(null);
    }

    /** Where one of them is on the stage, in the 480 x 270 of the scene. */
    function place(i) {
      const k = c.all[i];
      if (!lanes) return { x: SPOTS[i][0], y: SPOTS[i][1], up: 0 };
      const u = clamp(k.p / GOAL, 0, 1);
      const y = LANES[i];
      if (ev !== 'jump') return { x: TRACK.from + (TRACK.to - TRACK.from) * u, y, up: 0 };
      // a run, then three bounds that get as far as it goes
      const run_ = clamp(c.t / (LENGTH * 0.4), 0, 1);
      const fly = clamp((c.t - LENGTH * 0.4) / (LENGTH * 0.6), 0, 1);
      const on = (fly * 3) % 1;
      return { x: TRACK.from + run_ * 70 + fly * u * 300, y, up: fly > 0 && fly < 1 && !still() ? Math.round(Math.sin(on * Math.PI) * (16 + u * 26)) : 0, air: fly > 0 && fly < 1 };
    }
    function moodOf(i, at_, dt) {
      const k = c.all[i];
      const v = showing[i];
      const from = v.x || at_.x;
      const speed = Math.abs(at_.x - from) / Math.max(dt, 0.001);
      v.x = at_.x;
      v.stride += (speed * dt) / 13;
      if (phase === 'intro') return { mood: i ? 'stand' : 'wave' };
      if (phase !== 'run') { const n = result ? result.ranks.indexOf(i) : 3; return n === 0 ? { mood: 'glad', side: 1 } : n < 3 ? { mood: 'clap' } : { mood: 'shrug' }; }
      if (i === 0 && called && called.t < 1.1) return { mood: TOLD[called.how][1], side: 1 };
      if (k.out) return { mood: 'shrug' };
      if (k.turn) return { mood: k.turn.habit, side: 1, stride: v.stride };
      if (ev === 'sprint') return { mood: 'run', side: 1, stride: v.stride };
      if (ev === 'spoon' || ev === 'lantern') return { mood: 'hold', side: 1, stride: v.stride };
      if (ev === 'jump') return at_.air ? { mood: 'jump', side: 1 } : { mood: 'run', side: 1, stride: v.stride };
      if (ev === 'hide') return { mood: 'crouch', side: i % 2 ? -1 : 1 };
      if (ev === 'tower') return { mood: 'lift' };
      if (ev === 'nap') return { mood: 'sleep' };
      if (ev === 'treasure') return { mood: 'dig' };
      if (ev === 'tug') return { mood: 'pull' };
      return { mood: ['proud', 'clap', 'wave', 'bow'][Math.floor(t / 2.4 + i) % 4] };
    }

    return {
      start() { arcade.music('kiplings_olympics', 0.6); buttons(null); screen.announce(`${EVENTS[ev].name}. ${EVENTS[ev].about} ${twist.name}: ${twist.about} Space calls ${mine.name}, once.`); },
      hint: `Space calls ${mine.name} by its name, once. The rest is up to its habits.`,
      get running() { return c; }, get phase() { return phase; }, get result() { return result; },
      pause(on) { paused = on; arcade.music('kiplings_olympics', on ? 0.25 : 0.6); if (!on) buttons(phase === 'done' ? 'btn-arcade-contest-done' : null); },
      key(type, code, e) {
        if (type !== 'down' || e.repeat || paused) return false;
        if (code === 'KeyC') { toCards(); return true; }
        if (['btn-arcade-contest-skip', 'btn-arcade-contest-drill'].includes(screen.hot) && !screen.pointer.inside) return false; // chosen with the keys: they press it
        if (phase === 'intro' && ['Space', 'Enter', 'NumpadEnter'].includes(code)) { at = Math.max(at, INTRO - 0.25); return true; }
        if (phase === 'run' && ['Space', 'Enter', 'NumpadEnter'].includes(code)) { call(); return true; }
        return false;
      },
      /** Escape at the result goes home. */
      back() { if (phase !== 'done') return false; arcade.back(); home(); return true; },
      pointer(type) { if (type === 'down' && phase === 'intro') at = Math.max(at, INTRO - 0.25); },
      update(dt) {
        if (paused) return;
        t += dt; at += dt;
        fx.update(dt * 1000);
        if (called) called.t += dt;
        if (phase === 'intro' && at >= INTRO) { phase = 'run'; at = 0; sound.play([{ type: 'whistle', x: 240, y: 100 }], () => true); buttons(null); }
        if (phase === 'run') {
          c.step(dt);
          for (const e of c.news()) {
            if (e.over) { finish(); break; }
            if (e.found) { waiting.push({ who: e.who, text: `Kip has found ${four[e.who].name}.`, t: 0 }); sound.play([{ type: 'squeak', x: 240, y: 200, kip: voice(e.who) }], () => true); } else { waiting.push({ who: e.who, text: e.line, habit: e.habit, good: e.good, t: 0 }); sound.play([{ type: e.good ? 'cheer' : 'whoa', x: 240, y: 200, kip: voice(e.who) }], () => true); }
          }
        }
        if (phase === 'outro' && at >= OUTRO) ended();
        if (caption && (caption.t += dt) > (waiting.length ? 1.9 : 3.6)) caption = null;
        if (!caption && waiting.length) { caption = waiting.shift(); screen.announce(caption.text); }
      },
      draw(g, dt) {
        const [x0, y0] = [ox(), oy()];
        g.rect(0, 0, screen.W, screen.H, INK.edge);
        const [sx, sy] = paused ? [0, 0] : fx.offset();
        g.x.save(); g.x.translate(sx, sy);
        g.img(pic(`kiplings/ev${ev}`), x0 - 80, y0 - 90);
        const lamps = [];
        if (ev === 'hide' && phase !== 'done') drawMini(g, x0 + 240 + Math.round(Math.sin(t * 0.5) * 170), y0 + 172, { look: {}, t: t * 1000, pose: 'run', face: 'open', lean: Math.cos(t * 0.5) > 0 ? 1 : -1 });
        for (const i of [3, 1, 2, 0]) {
          const p = place(i);
          const k = c.all[i];
          const how = moodOf(i, p, dt);
          const [x, y] = [p.x + x0, p.y + y0];
          const u = clamp(k.p / GOAL, 0, 1);
          if (ev === 'nap') prop(g, 'cot', 0, x, y + 5);
          if (ev === 'tug') { const h = Math.round(14 + u * 30); prop(g, 'turnip', 0, x + 30, y + 1, h); }
          const low = ev === 'hide' && !k.out && phase !== 'done' ? Math.round(u * 13) - 4 : 0;
          const m = figures.draw(g, four[i], x, y - (ev === 'nap' ? 9 : 0) + low, t + i, { ...how, up: p.up, shadow: ev !== 'nap', glow: ev === 'lantern' && parts.kiplingGenes.habitsOf(four[i].genes).includes('glower') ? 1 : 0 });
          if (ev === 'hide') { if (!k.out && phase !== 'done') prop(g, 'hiding', i, x, y + 4); else prop(g, 'hiding', i, x + 32, y + 2); }
          if (ev === 'tower') { const n = Math.floor(k.p); for (let b = 0; b < n; b += 1) view.cell(g, 'block', (b + i) % 4, x + 32 + (still() ? 0 : Math.round(Math.sin(t * 2 + i) * b * b * 0.012)), y - b * 14); }
          if (ev === 'treasure') prop(g, 'coins', clamp(Math.floor(u * 5), 0, 4), x + 30, y + 1);
          if (ev === 'spoon') prop(g, 'spoonegg', k.turn && !k.turn.by ? 1 : 0, x + 17, y - m.h * 0.3 + Math.round(Math.sin(t * 9 + i)));
          if (ev === 'lantern') { view.ware(g, { kind: 'lantern', on: true }, x + 17, y - 6); lamps.push([x + 17, y - 16]); }
          if (ev === 'talent' || ev === 'nap') for (let b = 0; b < Math.floor(k.p); b += 1) cell(g, 'pip', 1, x - 24 + (b % 6) * 8, m.top - 12 - Math.floor(b / 6) * 9);
          if (ev === 'nap' && how.mood === 'sleep') draw(g, x + 14, m.top - 2 - ((t * 7 + i * 4) % 9), 'z', { size: 's', color: '#c8d8ff' });
          const w = width(four[i].name, 's') + 6;
          g.rr(x - w / 2, y + 3, w, 9, 2, i ? INK.bar : INK.edge); draw(g, x, y + 5, four[i].name, { size: 's', color: i ? INK.dim : INK.hot, align: 'c' });
          if (k.turn && phase === 'run') { g.circ(x, m.top - 9, 8, INK.edge); habit(g, k.turn.habit, x - 6, m.top - 15); }
          if (i === 0 && called && called.t < 1.6) { const text = called.t < 0.6 ? `${mine.name}!` : TOLD[called.how][0]; const wide = width(text) + 10; g.rr(x - wide / 2, m.top - 32, wide, 13, 3, '#fff3da'); draw(g, x, m.top - 29, text, { color: '#4a2a24', align: 'c' }); }
        }
        crowd(g, x0 - 80, y0 - 90);
        const dark = twist.id === 'dark' ? 0.5 : DARK[ev] || 0;
        if (dark) night(g, dark, lamps.length ? lamps : four.map((_, i) => { const p = place(i); return [p.x + x0, p.y + y0 - 18]; }));
        fx.draw(g, screen.W, screen.H);
        g.x.restore();
        hud(g);
      },
    };

    function voice(i) { return i ? { genes: four[i].genes, size: parts.kiplingGenes.showing(four[i].genes).size, temper: { id: 'cheery', toss: 1 }, h: 30, side: 1 } : keeper.whereIs(o.kip)?.k || { genes: mine.genes, size: 1, temper: { id: 'cheery', toss: 1 }, h: 30, side: 1 }; }
    function finish() {
      phase = 'outro'; at = 0;
      const ranks = c.ranks();
      const place_ = c.place(0);
      const got = Letters.finish(s, o.kip, place_);
      keeper.touch(); keeper.flush();
      result = { ranks, place: place_, got };
      const p = place(ranks[0]);
      fx.burst(p.x + ox(), p.y + oy() - 40, 40, { colors: ['#ffe6a0', '#ff8a70', '#79b4e0', '#8fd07a', '#f0a0c8'], speed: 130, up: 110, gravity: 160, life: 1500, size: 2 });
      sound.play([{ type: 'cheer', x: 240, y: 200, kip: voice(ranks[0]) }], () => true);
      screen.announce(`${four[ranks[0]].name} wins. ${mine.name} comes ${['first', 'second', 'third', 'fourth'][place_ - 1]}.`);
    }
    /** The public along the lower edge: it stands somewhere else at every contest, and half the time the other way round. */
    function crowd(g, x, y) {
      const front = pic('kiplings/evfront');
      if (!front) return;
      const n = EVENT_IDS.indexOf(ev);
      const from = (n * 137) % front.width;
      g.x.save();
      if (n % 2) { g.x.translate(2 * x + front.width, 0); g.x.scale(-1, 1); }
      g.img(front, x - from, y);
      if (from) g.img(front, x - from + front.width, y);
      g.x.restore();
    }
    /** Darkness with a soft hole wherever there is a light, in steps like the rest of the picture. */
    function night(g, by, lamps) {
      const { W, H } = screen;
      if (veil.width !== W || veil.height !== H) { veil.width = W; veil.height = H; }
      const x = veil.getContext('2d');
      x.globalCompositeOperation = 'source-over';
      x.clearRect(0, 0, W, H);
      x.fillStyle = '#070a22';
      x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'destination-out';
      for (const [lx, ly] of lamps) x.drawImage(halo(), Math.round(lx) - GLOW, Math.round(ly) - GLOW);
      g.x.globalAlpha = by;
      g.x.drawImage(veil, 0, 0);
      g.x.globalAlpha = 1;
    }
    function hud(g) {
      const { W, H } = screen;
      const mid = Math.round(W / 2);
      if (phase === 'intro') {
        const u = still() ? 1 : clamp(at * 4, 0, 1) * clamp((INTRO - at) * 5, 0, 1);
        const y = Math.round(oy() + 24 - (1 - u) * 60);
        panel(g, mid - 130, y, 260, 78);
        draw(g, mid, y + 13, EVENTS[ev].name, { color: INK.hot, edge: INK.edge, align: 'c', scale: 2 });
        draw(g, mid, y + 34, EVENTS[ev].about, { color: INK.text, align: 'c' });
        lines(g, mid, y + 48, `Today: ${twist.name}. ${twist.about}`, 230, { color: INK.dim, align: 'c', most: 2 });
      }
      if (phase === 'run') {
        const w = 120;
        g.rr(mid - w / 2 - 2, 6, w + 4, 8, 2, INK.edge); g.rect(mid - w / 2, 8, Math.round(w * clamp(1 - c.t / LENGTH, 0, 1)), 4, INK.hot);
        const rank = c.place(0);
        draw(g, 8, 8, `${EVENTS[ev].name}: ${twist.name}`, { size: 's', color: INK.text, edge: INK.edge });
        draw(g, 8, 17, `${mine.name} is ${['first', 'second', 'third', 'last'][rank - 1]}`, { size: 's', color: rank === 1 ? INK.good : INK.dim, edge: INK.edge });
      }
      if (caption && phase !== 'done') {
        // what the judges say, over the heads of all four
        const all = parts.text.wrap(caption.text, 300);
        const h = 14 + all.length * 10;
        const wide = Math.max(...all.map((l) => width(l))) + 42;
        const x = mid - Math.round(wide / 2);
        const y = oy() + 26 - (still() ? 0 : Math.round((1 - clamp(caption.t * 6, 0, 1)) * 8));
        panel(g, x, y, wide, h);
        if (caption.habit) habit(g, caption.habit, x + 12, y + Math.round((h - 13) / 2)); else icon(g, 'star', x + 12, y + Math.round((h - 13) / 2));
        all.forEach((l, i) => draw(g, x + 30, y + 8 + i * 10, l, { color: caption.who === 0 ? INK.hot : INK.text }));
      }
      if (phase === 'done') {
        tint(g, 0, 0, W, H, INK.edge, 0.45);
        const y = Math.round(H / 2) - 86;
        panel(g, mid - 140, y, 280, 176);
        draw(g, mid, y + 12, result.place === 1 ? `${mine.name} wins!` : `${four[result.ranks[0]].name} wins`, { color: INK.hot, edge: INK.edge, align: 'c', scale: 2 });
        result.ranks.forEach((i, n) => {
          const x = mid - 99 + n * 66;
          const f = figures.draw(g, four[i], x, y + 96 - (n ? 0 : 8), t + i, { mood: n === 0 ? 'glad' : n === 3 ? 'shrug' : 'stand' });
          if (n === 0) cell(g, 'ribbons', EVENT_IDS.indexOf(ev), x + 12, f.top - 6);
          draw(g, x, y + 104, `${n + 1}. ${four[i].name}`, { size: 's', color: i ? INK.dim : INK.hot, align: 'c' });
        });
        icon(g, 'bit', mid - 34 - (result.got.wear ? 30 : 0), y + 118); draw(g, mid - 18 - (result.got.wear ? 30 : 0), y + 121, `+${result.got.bits}`, { color: INK.hot });
        if (result.got.wear) { view.garment(g, result.got.wear, mid + 20, y + 132); draw(g, mid + 34, y + 121, parts.kiplingRooms.WEAR[result.got.wear].name, { color: INK.text }); }
      }
      for (const it of o.items()) if (it.paint && it.w) it.paint(g, it, screen.hot === it.id && !it.disabled);
    }
  }

  const api = { createContest, PICTURES, PROP, LANES, SPOTS, TRACK };
  parts.kiplingContest = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
