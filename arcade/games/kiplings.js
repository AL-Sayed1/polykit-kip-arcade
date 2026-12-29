// Kiplings: the game. Its parts are in arcade/kiplings/: what is written down (life.js), the rooms they live in (world.js),
// the base with its dial (base.js), the drill (drill.js) and the contests (contest.js). This file opens the burrow, goes
// from the one to the other and has everything saved. The arcade's study controller (study/desk.js) runs it.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { registerGame } = parts.registry;
  const { createFx } = parts.fx;
  const { draw } = parts.text;
  const { strangers } = parts.kiplingGenes;
  const { dice } = parts.kiplingWorld;
  const { createRoomView, PICTURES, INK } = parts.kiplingRoomView;
  const { createRoomSound } = parts.kiplingRoomSound;
  const { createShow } = parts.kiplingRoomShow;
  const { createFigures } = parts.kiplingFigures;
  const { createKeeper } = parts.kiplingKeeper;
  const { createBase } = parts.kiplingBase;
  const { createDrill } = parts.kiplingDrill;
  const { createContest } = parts.kiplingContest;
  const { panel, plank } = parts.kiplingPieces;
  const Life = parts.kiplingLife;

  const COLORS = { text: INK.text, hot: INK.hot, dim: INK.dim, edge: INK.edge, bar: INK.bar };
  const AFTER = 90; // seconds of a drill that are played forward at the base at most

  // Who was in the burrow when it was last open: they look out of the cabinet in the hall.
  let lately = null;

  /**
   * screen, arcade (sounds): as the study controller has them. host: { store (kiplings:* of main.js), setItems(list, focus),
   * items(), hover(), hand(on), point(on), busy(): the mouse is on a button, drill(): opens the board with the decks, openCard(page), kip: { can, changed(state) }:
   * what goes into Kip's own room (app/kipsRoom.js), actor: Kip }.
   */
  function create({ screen, arcade, host }) {
    const view = createRoomView();
    const sound = createRoomSound(arcade);
    const fx = createFx();
    const show = createShow(fx);
    const figures = createFigures();
    let mode = 'load'; // load, base, drill, contest or taken
    let drill = null;
    let contest = null;
    let left = 0; // when the base was left for a drill
    let gone = false;
    let failed = false;
    let waited = 0;

    const keeper = createKeeper({ store: host.store, onMoment: (m) => base?.photo(m), onTaken: () => { if (!gone) taken(); },
      // What was played on another computer comes in while nothing is going on, and shows at once.
      canTake: () => !gone && (mode === 'base' ? base.calm : mode === 'load'),
      onArrived: () => {
        if (gone || mode !== 'base') return;
        base.enter({ view: base.view });
        base.note('What you played on your other computer is here.', 'door');
        if (keeper.s.owe) base.note(`You spent the same bits on both. The next ${keeper.s.owe} go to that.`, 'bit');
        changed();
      } });
    /** One of them as it is drawn outside a room, wherever it lives. */
    function spec(id) {
      const k = Life.find(keeper.s, id);
      if (!k) return null;
      const at = keeper.whereIs(id)?.k;
      return { id: k.id, name: k.name, genes: k.genes, form: Life.formOf(keeper.s, k), wear: at?.wear || k.wear, temper: at?.temper || { id: 'cheery', toss: 0 }, size: at?.size ?? 1 };
    }
    const shared = { screen, arcade, keeper, view, sound, fx, show, figures, spec };
    const base = createBase(shared, {
      setItems: host.setItems, items: host.items, hover: host.hover, hand: host.hand, point: host.point, busy: host.busy, drill: host.drill, openCard: host.openCard, contest: startContest, changed,
      get canVisit() { return Boolean(host.kip?.can); }, actor: host.actor,
      toKip(id) {
        keeper.s.home = id; keeper.touch(); changed();
        base.note(id ? `${Life.find(keeper.s, id).name} sits on Kip's desk on Today now, too.` : 'It is back.', 'heart');
        base.refresh('btn-arcade-close-home');
      },
    });
    function changed() { lately = keeper.s.kips.slice(0, 5).map((k) => k.genes); host.kip?.changed?.(keeper.s); }

    async function load() {
      mode = 'load';
      host.setItems([], null);
      try {
        const { away } = await keeper.load();
        if (gone) return;
        mode = 'base';
        base.enter({ away });
        changed();
      } catch (err) { console.error('[kip arcade] the Kiplings could not be read', err); if (!gone) { failed = true; taken(); } }
    }
    function taken() {
      drill?.stop?.(); contest = null; drill = null;
      if (mode === 'base') base.leave();
      mode = 'taken';
      host.hand(false);
      host.setItems([{ id: 'btn-arcade-kiplings-here', label: failed ? 'Try Again' : 'Bring Them Here', at: (s) => ({ x: s.W / 2 - 60, y: Math.round(s.H / 2) + 18, w: 120, h: 18 }), onHot: host.hover, onClick: () => { failed = false; arcade.select(); load(); }, paint: (g, b, hot) => plank(g, b, hot, { glad: true }) }], 'btn-arcade-kiplings-here');
      screen.announce(message());
    }
    const message = () => (failed ? 'The Kiplings could not be read.' : 'Your Kiplings are in another window.');

    // ---------------------------------------------------------------- the drill
    /** cards: as the study feed gives them. sheet: the study sheet. sent(): PolyKit's review of an answer. */
    function startDrill({ cards, sheet, onEnd }) {
      base.leave();
      fx.clear();
      left = root.performance.now();
      mode = 'drill';
      host.hand(false);
      if (keeper.s.start !== 'eggs') keeper.s.start = null; // they have found the cards: Kip has nothing left to show
      drill = createDrill(shared, { ...host, cards, sheet, onAnswer: () => { keeper.touch(); keeper.flush(); }, onEnd: (sum) => { drill = null; onEnd?.(sum); toBase({ view: 'room', sum }); } });
      drill.start();
    }
    function toBase({ view: to, sum = null } = {}) {
      mode = 'base';
      fx.clear();
      keeper.refreshAll();
      keeper.touch();
      base.enter({ view: to, away: sum ? Math.min(AFTER, Math.max(12, (root.performance.now() - left) / 1000)) : 0 });
      changed();
      if (sum) for (const [text, image] of sum.notes) base.note(text, image);
    }

    // ---------------------------------------------------------------- a contest
    function startContest(id) {
      base.leave();
      fx.clear();
      mode = 'contest';
      host.hand(false);
      contest = createContest(shared, { ...host, kip: id, onEnd: ({ place, got, name }) => {
        contest = null;
        toBase({ view: 'room' });
        const prize = got.wear ? ` There is something to wear, too: ${parts.kiplingRooms.WEAR[got.wear].name}.` : '';
        base.note(`${name}: ${['first', 'second', 'third', 'fourth'][place - 1]}. ${got.bits} bits.${prize}`, place === 1 ? 'ribbon' : 'bit');
      } });
      contest.start();
    }

    // ---------------------------------------------------------------- every frame
    const now = () => ({ base, drill, contest }[mode] || null);
    root.Promise.resolve().then(() => { if (!gone) load(); });
    return {
      update(dtMs) {
        const dt = dtMs / 1000;
        now()?.update(dt);
      },
      draw(g, dtMs) {
        const on = now();
        if (on) { on.draw(g, dtMs / 1000); return; }
        g.rect(0, 0, screen.W, screen.H, INK.edge);
        if (mode === 'load' && (waited += dtMs) > 500) draw(g, screen.W / 2, screen.H / 2 - 4, 'Looking for your Kiplings...', { color: INK.text, align: 'c' });
        if (mode !== 'taken') return;
        const [x, y] = [Math.round(screen.W / 2), Math.round(screen.H / 2)];
        panel(g, x - 130, y - 40, 260, 86);
        draw(g, x, y - 22, message(), { color: INK.hot, align: 'c' });
        draw(g, x, y - 6, failed ? 'Nothing is lost: the file is as it was.' : 'They can only be in one place at a time.', { color: INK.text, align: 'c' });
        for (const it of host.items()) it.paint?.(g, it, screen.hot === it.id);
      },
      get hint() { return mode === 'base' ? base.hint : now()?.hint || ''; },
      colors: COLORS,
      drawHand: (g) => { if (mode === 'base') base.hand(g); },
      pointer: (type, x, y, e) => now()?.pointer?.(type, x, y, e),
      key: (type, code, e) => Boolean(now()?.key?.(type, code, e)),
      wheel: (by) => Boolean(now()?.wheel?.(by)),
      /** One step back inside the game. False: there is none, and the pause screen comes. */
      back: () => Boolean(now()?.back?.()),
      pause(on) { now()?.pause?.(on); },
      startDrill, startContest,
      /** The base goes on after the board with the decks was closed again. */
      resume() { if (mode === 'base') base.enter({ view: base.view }); },
      suspend() { if (mode === 'base') base.leave(); keeper.flush(); },
      get canDrill() { return mode === 'base'; },
      save: () => keeper.written(),
      async load(save) { const ok = await keeper.replace(save); if (ok) { changed(); mode = 'base'; base.enter({ view: 'room' }); } return ok; },
      get ready() { return mode !== 'load'; },
      get mode() { return mode; },
      destroy() { gone = true; if (mode === 'base') base.leave(); drill?.stop?.(); keeper.close(); sound.silence(0.3); view.forget(); figures.forget(); fx.clear(); },
      get base() { return base; }, get keeper() { return keeper; }, get drill() { return drill; }, get contest() { return contest; },
      get world() { return keeper.world(base.room); },
    };
  }

  const pictures = [...new Set([...PICTURES, ...parts.kiplingPieces.PICTURES, ...parts.kiplingCloseView.PICTURES, ...parts.kiplingDrill.PICTURES, ...parts.kiplingContest.PICTURES, 'logo/kiplings', 'cabinet/kiplings'])];
  registerGame({ id: 'kiplings', pictures, create });
  /** The genes of those who live in the burrow, or of whoever could: for the cabinet in the hall. */
  const faces = (n) => (lately?.length ? lately : strangers(dice(20), 5).map((k) => k.genes)).slice(0, n);
  const api = { faces, INK, COLORS };
  parts.kiplingsGame = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
