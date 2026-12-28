// Kip's Break Arcade addon: the "titles" Help demo, registered with api.help.registerShowcase(). The arcade's own code
// draws the title screens of its games one after another, with Kip dressed as he is.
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
    const games = [...parts.catalog.GAMES, ...parts.catalog.STUDY_GAMES].map((g) => g.id);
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

  root.KipArcadeShowcase = { titles };
})(typeof window !== 'undefined' ? window : globalThis);
