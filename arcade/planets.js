// Kip Break Arcade: the eleven planets of Planet Jam as pictures, with their faces (art: .art/planets.px.js).
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { PLANETS } = parts.catalog;
  const { pic } = parts.images;

  // The sheets hold one picture for every 10 degrees, nine a row; the faces one row a planet, one column a mood.
  const TURNS = 36;
  const FACE = { w: 71, h: 41, x: 35, y: 18 };
  const MOODS = { calm: 0, blink: 1, happy: 2, worry: 3, wow: 4 };

  /** One planet with its middle at x, y. gaze: [x, y] from -1 to 1, where it looks; mood null leaves the face out. */
  function drawPlanet(g, x, y, tier, { angle = 0, scale = 1, mood = 'calm', gaze = [0, 0] } = {}) {
    const p = PLANETS[tier];
    const sheet = pic(p.asset);
    if (!sheet) return;
    const n = sheet.width / 9;
    const f = ((Math.round((angle / (Math.PI * 2)) * TURNS) % TURNS) + TURNS) % TURNS;
    const w = scale === 1 ? n : Math.max(3, Math.round((n * scale) / 2) * 2 + 1);
    g.x.imageSmoothingEnabled = false;
    g.x.drawImage(sheet, (f % 9) * n, Math.floor(f / 9) * n, n, n, Math.round(x) - (w >> 1), Math.round(y) - (w >> 1), w, w);
    if (mood && scale > 0.85) drawFace(g, x, y, tier, mood, gaze);
  }

  function drawFace(g, x, y, tier, mood, [gx, gy] = [0, 0]) {
    const faces = pic('planets/faces');
    if (!faces) return;
    const reach = PLANETS[tier].r * 0.14;
    g.x.drawImage(faces, MOODS[mood] * FACE.w, tier * FACE.h, FACE.w, FACE.h, Math.round(x) - FACE.x + Math.round(gx * reach), Math.round(y) - FACE.y + Math.round(gy * reach * 0.8), FACE.w, FACE.h);
  }

  /** A blink now and then, each planet in its own time. */
  const blinks = (t, seed) => (t + seed * 977) % (2600 + ((seed * 613) % 2400)) < 130;

  const api = { drawPlanet, drawFace, blinks };
  parts.planets = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
