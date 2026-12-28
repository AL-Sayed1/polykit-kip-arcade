// Kip's Break Arcade addon: the demos on its Help pages, registered with api.help.registerShowcase(). The arcade's own code
// draws them: "titles" shows the title screens of its games one after another, with Kip dressed as he is, and "burrow" the
// nest of the Kiplings with five of them in it, who do what they like.
(function attachKipArcadeShowcase(root) {
  'use strict';
  const W = 480;
  const H = 300;
  const SHARP = 3; // drawn this much larger, so the pixels stay square at any width of the page
  const EACH = 4600;
  const SHUT = 260; // two shutters close over a title and open on the next one

  function titles(host, { look }) {
    const parts = root.KipArcadeParts;
    const { G, canvas } = parts.kipPixel;
    const { createTitle, titlePictures } = parts.titles;
    const games = [...parts.catalog.GAMES, ...parts.catalog.STUDY_GAMES].filter((g) => !g.room).map((g) => g.id);
    host.innerHTML = '<canvas class="kip-arcade-demo" width="1440" height="900"></canvas>';
    const out = host.firstElementChild.getContext('2d');
    const buffer = canvas(W, H);
    const g = new G(buffer.getContext('2d'));
    const screen = { W, H, pointer: { x: 300, y: 150 } };
    let title = null;
    let at = 0;

    function frame(t, dt) {
      const n = Math.min(games.length - 1, Math.floor(t / EACH));
      if (title?.id !== games[n]) title = createTitle(games[n], { actor: new parts.actor.Actor({ look: look() }) });
      at = t;
      screen.pointer.x = 240 + Math.sin(t / 900) * 150;
      title.update(dt, screen);
      paint();
    }

    function paint() {
      title.draw(g, screen);
      const into = at % EACH;
      const shut = Math.max(1 - into / SHUT, 1 - (EACH - into) / SHUT, 0);
      const bar = Math.round((H / 2) * shut);
      if (bar > 0) { g.rect(0, 0, W, bar, '#05030f'); g.rect(0, H - bar, W, bar, '#05030f'); }
      out.imageSmoothingEnabled = false;
      out.drawImage(buffer, 0, 0, W * SHARP, H * SHARP);
    }

    // a still page draws one frame, maybe before the pictures are here
    parts.images.want(games.flatMap(titlePictures)).then(() => { if (title) paint(); });
    return { duration: EACH * games.length, poster: 2600, frame, reset: () => { title = null; } };
  }

  const DAY = 28000; // how much of an afternoon the burrow shows before it starts again
  const TICK = 1 / 30;
  const CAST = 37; // these five get up to a lot within that time

  function burrow(host) {
    const parts = root.KipArcadeParts;
    const { G, canvas } = parts.kipPixel;
    const { createWorld, dice } = parts.kiplingWorld;
    const { createRoomView, PICTURES } = parts.kiplingRoomView;
    host.innerHTML = '<canvas class="kip-arcade-demo" width="1440" height="810"></canvas>';
    const out = host.firstElementChild.getContext('2d');
    const screen = { W: 480, H: 270 };
    const buffer = canvas(screen.W, screen.H);
    const g = new G(buffer.getContext('2d'));
    let now = null; // { world, view, fx, show, t }

    function begin() {
      const r = dice(CAST);
      const world = createWorld({ r, kiplings: parts.kiplingGenes.strangers(r, 5) });
      const fx = parts.fx.createFx();
      now = { world, view: createRoomView(), fx, show: parts.kiplingRoomShow.createShow(fx), t: 0 };
    }
    function frame(t) {
      if (!now || t < now.t * 1000 - 100) begin();
      const from = now.t;
      for (; now.t * 1000 < t; now.t += TICK) {
        now.world.step(TICK);
        for (const e of now.world.news()) now.show.happened(e, e.x, e.y);
        now.show.step(now.world, TICK, 0, 0);
        now.fx.update(TICK * 1000);
      }
      paint(now.t - from);
    }
    function paint(dt) {
      g.rect(0, 0, screen.W, screen.H, '#170d0a');
      now.view.paint(g, now.world, screen, { dt, beat: null, fx: now.fx, names: false });
      out.imageSmoothingEnabled = false;
      out.drawImage(buffer, 0, 0, screen.W * SHARP, screen.H * SHARP);
    }

    parts.images.want(PICTURES).then(() => { if (now) paint(0); });
    return { duration: DAY, poster: 9000, frame, reset: () => { now = null; } };
  }

  root.KipArcadeShowcase = { titles, burrow };
})(typeof window !== 'undefined' ? window : globalThis);
