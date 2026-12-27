// Kip Break Arcade: the way in. Kip sits on his desk at night with the game's title already on his glass, and the
// picture dives into it until the glass is the whole screen.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { G, canvas, clamp } = parts.kipPixel;
  const { SCREEN, FLOOR, W: BOX_W, H: BOX_H } = parts.kipSprite;
  const { pic } = parts.images;

  const HOLD_MS = 520;
  const DIVE_MS = 1050;
  const ROOM = 40; // around his box, for a tall hat

  function createIntro({ actor }) {
    let age = 0;
    const under = canvas(1, 1); // the title, painted at full size and shown on his glass
    const kip = canvas(BOX_W + ROOM * 2, BOX_H + ROOM * 2);
    const kipG = new G(kip.getContext('2d'));
    let underG = null;
    return {
      get done() { return age >= HOLD_MS + DIVE_MS; },
      update(dt) { age += dt; actor.update(dt); },
      /** paint(g) draws the title that waits on the other side. */
      draw(g, { W, H }, paint) {
        if (under.width !== W || under.height !== H) { under.width = W; under.height = H; underG = new G(under.getContext('2d')); }
        paint(underG);
        const u = clamp((age - HOLD_MS) / DIVE_MS, 0, 1);
        const ease = u * u * (3 - 2 * u);
        const last = Math.max(W / SCREEN.w, H / SCREEN.h) * 1.02;
        const z = last ** ease;
        // the middle of his glass, and where it is on the screen now
        const kx = Math.round(W / 2);
        const ky = H - 270 + 212;
        const gx = kx - BOX_W / 2 + SCREEN.x + SCREEN.w / 2;
        const gy = ky - FLOOR + SCREEN.y + SCREEN.h / 2;
        const x = g.x;
        x.save();
        x.imageSmoothingEnabled = false;
        x.translate(gx + (W / 2 - gx) * ease, gy + (H / 2 - gy) * ease);
        x.scale(z, z);
        x.translate(-gx, -gy);
        g.rect(0, 0, W, H, '#170e10');
        const desk = pic('title/desk');
        if (desk) x.drawImage(desk, Math.round((W - 640) / 2), H - 360);
        kipG.x.clearRect(0, 0, kip.width, kip.height);
        actor.draw(kipG, ROOM + BOX_W / 2, ROOM + FLOOR);
        x.drawImage(kip, kx - BOX_W / 2 - ROOM, ky - FLOOR - ROOM);
        // the title on his glass: it fills the glass first and ends exactly as large as the screen
        const from = Math.max(SCREEN.w / W, SCREEN.h / H);
        const k = from + (1 / last - from) * ease;
        x.beginPath();
        x.rect(gx - SCREEN.w / 2 + 1, gy - SCREEN.h / 2 + 1, SCREEN.w - 2, SCREEN.h - 2);
        x.clip();
        x.imageSmoothingEnabled = k * z < 0.7;
        if (age > 180) x.drawImage(under, gx - (W * k) / 2, gy - (H * k) / 2, W * k, H * k);
        x.restore();
      },
    };
  }

  const api = { createIntro, INTRO_MS: HOLD_MS + DIVE_MS };
  parts.intro = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
