// Kiplings: the first afternoon. A new burrow is empty but for two eggs. Kip stands beside them until the player has opened
// both, then he shows who lives here now, whose the next egg is and what keeps it warm. How far they have come is written
// down (s.start in life.js). None of it is in the way: the cards can be reached all the time, and nothing has to be waited for.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still } = parts.kipPixel;
  const { INK, plank } = parts.kiplingPieces;
  const Life = parts.kiplingLife;

  const SAY = {
    two: 'Two eggs, and nobody home yet. Good thing you are here!',
    one: 'It likes you already. One more to go!',
    watch: 'Both of them! Now watch. These two are in a hurry.',
    play: 'All grown up! Poke them, stroke them, lift them. They like it. Mostly.',
    next: 'See the egg in the straw? That one is theirs. It takes after both of them.',
    cards: 'Cards you know keep it warm. {n} more, and you can open it!',
    ready: 'Cards you know keep it warm, and yours did already. It can be opened!',
    bye: 'I will be upstairs. Tell them not to dig there.',
  };
  const WATCH = 2.2; // s between the second one's first steps and both of them being grown
  const COME = 0.55; // s Kip takes to come in or to leave
  const STAY = 3.2; // s he stays to say goodbye
  const SPOT = { x: 58, y: 3 }; // where he stands, from the lower right corner
  // A small arrow that points at what he talks about.
  const ARROW = '...kkkkkkk...\n...kYyyyyk...\n...kYyyyyk...\n...kYyyyyk...\nkkkkYyyyykkkk\nkYYYyyyyyyyyk\n.kyyyyyyyyyk.\n..kyyyyyyyk..\n...kyyyyyk...\n....kyyyk....\n.....kyk.....\n......k......';

  /** c: as base.js has it. o: { actor: Kip, drill(), fx }. */
  function createWelcome(c, { actor, drill, fx }) {
    let here = 0; // 0: he is not there, 1: he stands there
    let watch = 0;
    let leaving = 0;
    let said = null;

    const left = () => c.s.eggs.filter((e) => e.first);
    const on = () => Boolean(c.s.start);
    /** What he is at: a step of the introduction, or null. */
    const step = () => (!on() ? null : c.s.start !== 'eggs' ? c.s.start : { 0: 'watch', 1: 'one' }[left().length] || 'two');
    const more = () => Math.max(0, Life.WARM - c.s.warmth);
    const line = (id) => (id === 'cards' && c.s.eggs.length ? SAY.ready : SAY[id].replace('{n}', more()));

    function say(id) {
      if (said === id) return;
      said = id;
      actor?.hush();
      if (!id) return;
      actor?.say(line(id), Infinity, { hold: true });
      actor?.feel({ two: 'happy', one: 'love', watch: 'cheeky', play: 'star', next: 'happy', cards: 'happy', bye: 'cheeky' }[id], 1600);
      c.screen.announce(line(id));
    }
    function go(to) {
      c.audio.select();
      c.s.start = to;
      c.keeper.touch();
      if (!to) { leaving = STAY; say('bye'); }
      c.refresh();
    }
    /** The board with the cards. Whoever goes there from the last step has seen it all. */
    function play() { c.audio.select(); drill(); }

    const wide = 112;
    const at = (i) => () => ({ x: c.screen.W - SPOT.x - 58 - wide, y: c.screen.H - 65 + i * 21, w: wide, h: 18 });
    const button = (id, label, i, onClick, glad = true) => ({ id: `btn-arcade-welcome-${id}`, label, at: at(i), onClick, paint: (g, b, hot) => plank(g, b, hot, { glad, image: { open: 'egg', cards: 'cards' }[id] || null }) });
    function items() {
      switch (step()) {
        case 'two': case 'one': return [button('open', left().length > 1 ? 'Open an Egg' : 'Open the Other', 1, () => { c.audio.select(); c.open('egg', { id: left()[0].id }); })];
        case 'play': return [button('next', 'Next', 0, () => go('next')), button('skip', 'Skip the Tour', 1, () => go(null), false)];
        case 'next': return [button('next', 'Next', 0, () => go('cards')), button('skip', 'Skip the Tour', 1, () => go(null), false)];
        case 'cards': return c.s.eggs.length ? [button('open', 'Open It', 0, () => { go(null); c.open('egg', { id: c.s.eggs[0].id }); }), button('skip', 'Later', 1, () => go(null), false)] : [button('cards', 'Play My Cards', 0, play), button('skip', 'Later', 1, () => go(null), false)];
        default: return [];
      }
    }
    /** What the arrow points at: { x, y, up }, or nothing. */
    function target() {
      const s = step();
      if (s === 'cards' && !c.s.eggs.length) return { x: 46, y: 31, up: true };
      if (!['two', 'one', 'next', 'cards'].includes(s) || c.room !== 'nest') return null;
      const eggs = c.world_().things.filter((t) => t.kind === 'egg');
      const t = s === 'next' ? eggs.at(-1) : eggs[0];
      return t ? { x: t.x + c.ox, y: t.y + c.oy - 34 } : null;
    }

    return {
      get on() { return on(); },
      /** Nobody lives here yet: there is nothing to turn the dial to. */
      get empty() { return c.s.start === 'eggs'; },
      get step() { return step(); },
      items,
      /** Enter presses the first of his buttons. True when there was one. */
      press() { const it = items()[0]; if (!it) return false; it.onClick(); return true; },
      enter() { said = null; watch = WATCH; leaving = 0; if (on()) actor?.mood('smile'); },
      leave() { actor?.hush(); said = null; leaving = 0; here = 0; },
      update(dt, shown) {
        leaving = Math.max(0, leaving - dt);
        const wants = on() || leaving > COME;
        here = Math.max(0, Math.min(1, here + ((wants ? 1 : -1) * dt) / COME));
        actor?.update(dt * 1000);
        if (!shown) return;
        if (on()) say(here > 0.8 || still() ? step() : null); else if (!leaving) say(null);
        const p = target() || (c.pointer.inside ? c.pointer : null);
        if (p) actor?.lookAt(p.x, p.y);
        if (step() === 'watch' && (watch -= dt) < 0 && Life.settle(c.s)) {
          c.keeper.refreshAll(); c.keeper.touch();
          for (const k of c.world_().kips) { fx.burst(k.x + c.ox, k.y - 12 + c.oy, 26, { colors: ['#fff3da', '#ffe6a0', '#ffbe55'], speed: 90, up: 50, gravity: 90, life: 900, size: 2 }); c.world_().feel(k, 'star'); }
          c.sound.good();
          c.refresh();
        }
      },
      draw(g, bubble = true) {
        if (!here) return;
        const { W, H } = c.screen;
        const u = still() ? 1 : 1 - (1 - here) ** 2;
        const x = Math.round(W - SPOT.x + (1 - u) * 130);
        const y = H - SPOT.y;
        actor?.draw(g, x, y - (here < 1 && !still() ? Math.abs(Math.round(Math.sin(here * Math.PI * 3) * 5)) : 0));
        if (!bubble) return;
        actor?.drawBubble(g, { x: x - 6, y: y - 86 }, W, -1);
        const t = here === 1 ? target() : null;
        if (!t) return;
        const bob = still() ? 0 : Math.round(Math.sin(c.t * 5) * 2);
        const rows = t.up ? ARROW.split('\n').reverse().join('\n') : ARROW;
        g.grid(Math.round(t.x) - 6, Math.round(t.y) + (t.up ? 0 : -11) + bob, rows, { k: INK.edge, y: INK.hot, Y: INK.text });
      },
    };
  }

  const api = { createWelcome, SAY };
  parts.kiplingWelcome = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
