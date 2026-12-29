// Kiplings: the drill. The player's own cards on the study sheet, and above it a shelf with the egg and three of them who
// watch. What a card brings is played up there while the next one is already open; nothing up there holds up a key.
// Nothing is lost by leaving halfway, and a miss costs nothing: somebody takes the page, and the card comes back.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width } = parts.text;
  const { INK, icon, cell, sign } = parts.kiplingPieces;
  const Life = parts.kiplingLife;
  const words = parts.kiplingWords;

  const AFTER = 5; // so many others are asked before a missed card comes back
  const TIMES = 2; // how often one card comes back in a drill
  const PLAY = 1.1; // seconds a result plays above the sheet
  const SHELF = 57; // where they stand
  const PICTURES = ['kiplings/drill', 'kiplings/drillfront'];
  // Where the sheet hangs in a drill: under the shelf, and never over it.
  const SHEET = { skin: 'is-kiplings', top: SHELF + 14, least: SHELF + 5, pipe: SHELF + 3, across: 240, anchored: false, missed: 'one of them carries the page for you until you know it' };

  /**
   * o: { cards, sheet, setItems, items, hover, onAnswer(), onEnd({ notes }) }. cards: as studyFeed.readCards gives them, the
   * first one first.
   */
  function createDrill(shared, o) {
    const { screen, keeper, view, sound, fx, figures, spec, arcade } = shared;
    const { s } = keeper;
    const queue = o.cards.map((card) => ({ card, times: 0 }));
    const total = queue.length;
    const before = { day: s.day, ages: new Map(s.kips.map((k) => [k.id, Life.ageOf(s, k)])) };
    const sum = { won: 0, eggs: 0, threads: 0, sparks: 0, mail: false, notes: [] };
    const three = cast();
    const eggs = s.start === 'eggs' ? s.eggs.filter((e) => e.first) : []; // nobody has hatched yet: they watch from inside
    const theirs = s.start !== 'eggs'; // whether there is an egg to warm, or only the straw for it
    const flies = []; // what is on its way from the sheet to the egg
    let t = 0;
    let done = 0; // cards that are finished with
    let now = null; // the entry that is asked
    let play = null; // the result that plays: { t, won, who, day }
    let egg = { shake: 0, glow: 0, warm: s.warmth, out: 0 };
    let little = { t: 6, who: 0, mood: null }; // one of them does something small now and then
    let over = false;
    let paused = false;
    const say = []; // a line under the shelf, for what is new

    function cast() {
      const pair = Life.pairOf(s) || s.kips.slice(0, 2);
      const home = s.kips.find((k) => k.id === s.home && !pair.includes(k));
      const rest = s.kips.filter((k) => !pair.includes(k));
      return [...pair, home || rest[Math.floor(Math.random() * rest.length)]].filter(Boolean).map((k) => k.id);
    }
    const mid = () => Math.round(screen.W / 2);
    const eggAt = () => ({ x: mid() - 150, y: SHELF });
    const spotOf = (i) => mid() - 62 + i * 58;

    // ---------------------------------------------------------------- one card after the other
    async function next() {
      if (over) return;
      now = queue.shift() || null;
      if (!now) { end(); return; }
      const { card } = now;
      let shown = false;
      const result = await o.sheet.ask({ card, number: Math.min(total, done + 1), of: total, back: now.times > 0, notes: card.heavy && !now.times ? [['Worth double', 'is-heavy']] : [], marked: (verdict, r) => { shown = true; answered(card, verdict === 'right', r); } });
      if (over) return;
      if (result.broken) { done += 1; next(); return; }
      if (!shown) answered(card, result.verdict === 'right', result);
      if (result.verdict === 'right') done += 1; else if (now.times < TIMES) { now.times += 1; queue.splice(Math.min(queue.length, AFTER), 0, now); } else done += 1;
      next();
    }
    const NOTES = { order: 'the right steps in the wrong order', scale: 'the right digits, but the wrong size', partly: 'partly right', skipped: '' };
    /** The answer counts the moment it has been marked. */
    function answered(card, won, r = {}) {
      const got = Life.answer(s, { deckId: card.deckId, cardId: card.cardId, front: card.front, back: card.back, name: card.name, heavy: card.heavy, status: card.row?.status || 'due' }, won, Date.now(), { note: NOTES[r?.tag] || '' });
      sum.mail ||= got.mail;
      play = { t: 0, won, who: won ? Math.floor(Math.random() * three.length) : Math.max(0, three.indexOf(got.carried)), got };
      if (won) {
        sum.won += 1;
        const { x, y } = eggAt();
        const from = { x: mid(), y: SHELF + 34 };
        for (let i = 0; i < got.warmth; i += 1) flies.push({ image: 'heart', ...from, to: { x, y: y - 20 }, t: -i * 0.12, len: 0.5, then: warm });
        flies.push({ image: 'bit', ...from, to: { x: mid() + 172, y: 22 }, t: -0.06, len: 0.55, then: () => sound.buy() });
        if (got.thread) { sum.threads += 1; flies.push({ image: 'thread', ...from, to: { x: mid() + 172, y: 38 }, t: -0.3, len: 0.6, then: () => sound.tie() }); tell(tiesNow()); }
        if (got.spark) { sum.sparks += 1; flies.push({ image: 'spark', ...from, to: { x: mid() + 172, y: 54 }, t: -0.3, len: 0.6, then: () => sound.play([{ type: 'star', x: 240, y: 40 }], () => true) }); tell('A spark! It brings something new into an egg.'); }
        if (got.laid) tell(`${Life.find(s, got.laid)?.name || 'Somebody'} can put the page away.`);
        if (got.egg) { sum.eggs += 1; egg.out = 1; flies[0].last = true; tell('The egg is warm! It waits for you at home.'); }
      } else if (three.includes(got.carried)) tell('');
      if (got.day) tell('A day has gone by at home.');
      screen.announce(won ? `${got.warmth} warmth. ${got.egg ? 'The egg is warm.' : `${Math.max(0, Life.WARM - s.warmth)} more.`}${got.thread ? ' A thread.' : ''}${got.spark ? ' A spark.' : ''}` : 'It comes back.');
      o.onAnswer?.();
    }
    const tiesNow = () => { const n = Life.tied(s).length; return n ? `A thread! It ties: ${words.label(s.wishes[n - 1])}.` : 'A thread! It ties what you wish for.'; };
    const tell = (text) => { if (text) { say.push({ text, t: 0 }); if (say.length > 2) say.shift(); } };
    function warm(f) {
      const { x, y } = eggAt();
      egg.shake = 1; egg.glow = 1;
      egg.warm = f.last ? s.warmth : Math.min(Life.WARM, egg.warm + 1);
      sound.play([{ type: 'stow', x: 240, y: 60, n: Math.min(5, egg.warm) }], () => true);
      fx.burst(x, y - 14, 5, { colors: ['#ffe6a0', '#ff8a70'], speed: 44, up: 20, gravity: -10, life: 420 });
      if (f.last) { sound.play([{ type: 'egg', x: 240, y: 60 }], () => true); fx.burst(x, y - 16, 22, { colors: ['#fff3da', '#ffe6a0', '#ffbe55'], speed: 100, up: 40, gravity: 90, life: 800, size: 2 }); }
    }

    function end() {
      if (over) return;
      over = true;
      o.sheet.close();
      arcade.music(null);
      const { notes } = sum;
      if (sum.eggs) notes.push([sum.eggs > 1 ? `${sum.eggs} eggs are ready to open!` : 'An egg is ready to open!', 'egg']);
      const older = s.kips.filter((k) => before.ages.has(k.id) && before.ages.get(k.id) !== Life.ageOf(s, k));
      if (older.length) notes.push([older.length === 1 ? `${older[0].name} is ${{ kid: 'a kid now, and may pick a meal', grown: 'grown up now', elder: 'an elder now, and can teach' }[Life.ageOf(s, older[0])]}.` : `${words.list(older.slice(0, 3).map((k) => k.name))} have grown.`, 'cup']);
      const pages = s.pages.length;
      if (pages) notes.push([pages === 1 ? `${Life.find(s, s.pages[0].by)?.name} carries a page about. Click it to read it.` : `${pages} pages are carried about. Click one to read it.`, 'page']);
      if (sum.mail) notes.push(['The post was here: a new letter is on the board.', 'letter']);
      if (!notes.length) notes.push([theirs ? `${Math.max(1, Life.WARM - s.warmth)} more cards and the next egg is warm.` : 'All that warmth is kept for their first egg.', 'egg']);
      o.onEnd?.(sum);
    }

    return {
      start() { o.setItems([], null); arcade.music('kiplings_drill', 0.72); next(); },
      /** Home, before the last card. What was won stays won. */
      leave: end,
      stop() { if (over) return; over = true; o.sheet.close(); arcade.music(null); },
      skip() { o.sheet.skip(); },
      pause(on) { paused = on; arcade.music('kiplings_drill', on ? 0.3 : 0.72); },
      get card() { return now?.card || null; }, get left() { return queue.length + (now ? 1 : 0); }, get sum() { return sum; },
      hint: 'Leave whenever you like. What you have won stays won.',
      update(dt) {
        if (paused) return;
        t += dt;
        fx.update(dt * 1000);
        if (play && (play.t += dt) > PLAY) play = null;
        egg.shake = Math.max(0, egg.shake - dt * 3); egg.glow = Math.max(0, egg.glow - dt * 1.4);
        for (const f of [...flies]) { f.t += dt; if (f.t >= f.len) { flies.splice(flies.indexOf(f), 1); f.then?.(f); } }
        if (say[0] && (say[0].t += dt) > 3.4) say.shift();
        if ((little.t -= dt) < 0) { const list = ['glad', 'wave', 'stand', 'sleep']; little = little.mood ? { t: 7 + Math.random() * 9, who: 0, mood: null } : { t: 1.1, who: Math.floor(Math.random() * three.length), mood: list[Math.floor(Math.random() * list.length)] }; }
      },
      draw(g) {
        const { W, H } = screen;
        g.rect(0, 0, W, H, INK.edge);
        g.img(pic('kiplings/drill'), mid() - 320, 0);
        // the egg in its straw, and how warm it is
        const at = eggAt();
        if (egg.glow > 0) { g.x.globalAlpha = egg.glow * 0.5; g.circ(at.x, at.y - 13, 15 + Math.round(egg.glow * 3), '#ffbe55'); g.x.globalAlpha = 1; }
        view.cell(g, 'nestlet', 0, at.x, at.y + 1);
        const c = view.shell(s.last?.hue ?? 40, egg.warm >= Life.WARM / 2 ? 1 : 0);
        const wob = still() ? 0 : Math.round(Math.sin(egg.shake * 22) * egg.shake * 3);
        if (c && theirs) g.img(c, at.x - c.width / 2 + wob, at.y - 2 - c.height);
        for (let i = 0; i < Life.WARM; i += 1) cell(g, 'pip', i < egg.warm ? 1 : 0, at.x + 17 + (i % 4) * 8, at.y - 19 + Math.floor(i / 4) * 9);
        eggs.forEach((e, i) => { const x = spotOf(three.length + i); const p = view.shell(e.mark.hue, 2); view.cell(g, 'nestlet', 0, x, SHELF + 1); if (p) g.img(p, x - p.width / 2 + (still() || !play?.won ? 0 : Math.round(Math.sin(play.t * 22) * (PLAY - play.t) * 3)), SHELF - 2 - p.height); });
        // the three of them
        three.forEach((id, i) => {
          const k = spec(id);
          if (!k) return;
          const x = spotOf(i);
          const mine = play && (play.won ? true : i === play.who);
          const age = play ? play.t : 0;
          const mood = mine && play.won ? (i === play.who ? 'glad' : age < 0.6 ? 'clap' : 'stand') : mine ? 'page' : little.mood && little.who === i ? little.mood : 'stand';
          const m = figures.draw(g, k, x, SHELF, t, { mood, to: { x: mid() - x, y: 34 }, side: x < mid() ? 1 : -1 });
          if (mine && !play.won) view.cell(g, 'page', 0, x, m.top + 1 - Math.round(Math.sin(clamp(age * 3, 0, 1) * Math.PI / 2) * 4));
          else if (s.pages.some((p) => p.by === id)) icon(g, 'page', x + 10, m.top - 4);
        });
        // what has come together so far, hung up on the right
        [['bit', s.bits], ['thread', s.threads], ['spark', s.sparks]].forEach(([image, n], i) => { icon(g, image, mid() + 165, 14 + i * 14, { alpha: n || !i ? 1 : 0.4 }); draw(g, mid() + 181, 17 + i * 14, String(n), { color: n ? INK.text : INK.dim, edge: INK.edge }); });
        g.img(pic('kiplings/drillfront'), mid() - 320, SHELF);
        for (const f of flies) if (f.t > 0) { const u = clamp(f.t / f.len, 0, 1); const e = u * u * (3 - 2 * u); icon(g, f.image, f.x + (f.to.x - f.x) * e - 6, f.y + (f.to.y - f.y) * e - Math.sin(u * Math.PI) * 16 - 6); }
        fx.draw(g, W, H);
        if (now?.card) { const d = Life.markOf(now.card.deckId); sign(g, d, at.x + 29, at.y - 31); } // whose mark the egg may get
        const line = say[0];
        if (line) { const w = width(line.text, 's') + 10; const y = 4; g.x.globalAlpha = clamp((3.4 - line.t) * 4, 0, 1); g.rr(mid() - w / 2, y, w, 11, 2, INK.edge); draw(g, mid(), y + 3, line.text, { size: 's', color: INK.hot, align: 'c' }); g.x.globalAlpha = 1; }
      },
    };
  }

  // What Kip says at the board, while the decks for it are chosen.
  const LINES = ['Eight cards you know, and the egg is warm.', 'They all look up when you get one right.', 'Ten cards are a day for them. Yours are longer.', 'A hard card warms twice as much!', 'Which cards does the egg get today?'];

  const api = { createDrill, LINES, PICTURES, SHEET, AFTER, TIMES, SHELF };
  parts.kiplingDrill = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
