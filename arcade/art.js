// Kip Break Arcade: bundled sprite sheets (Stage K7). Paths are relative to src/renderer/index.html.
// Classic <script>, loaded in order by addon.json; each part also exports itself in Node for the tests.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  // cols/rows describe the grid; w/h are one cell in the art's own world units.
  const ARCADE_ART = Object.freeze({
    kip: { src: 'polykit-addon://kip-arcade/assets/kip/kip_sheet.png', cols: 5, rows: 2, w: 112, h: 100 },
    duck: { src: 'polykit-addon://kip-arcade/assets/kip/kip_duck.png', cols: 5, rows: 3, w: 72, h: 40 },
    screens: { src: 'polykit-addon://kip-arcade/assets/kip/kip_screens.png', cols: 5, rows: 5, w: 43, h: 36 },
    obstacles: { src: 'polykit-addon://kip-arcade/assets/runner/obstacles.png', cols: 6, rows: 1, w: 48, h: 52 },
    skyline: { src: 'polykit-addon://kip-arcade/assets/runner/skyline.png', cols: 1, rows: 1, w: 660, h: 92 },
    cups: { src: 'polykit-addon://kip-arcade/assets/shuffle/cups.png', cols: 4, rows: 1, w: 80, h: 72 },
    notes: { src: 'polykit-addon://kip-arcade/assets/lofi/notes.png', cols: 4, rows: 3, w: 52, h: 52 },
    tiles: { src: 'polykit-addon://kip-arcade/assets/signal/tiles.png', cols: 4, rows: 3, w: 48, h: 48 },
  });

  const images = new Map();

  function getArcadeImage(key) {
    if (typeof Image === 'undefined') return null;
    let img = images.get(key);
    if (!img) {
      img = new Image();
      img.src = ARCADE_ART[key].src;
      images.set(key, img);
    }
    return img;
  }

  function preloadArcadeArt() {
    Object.keys(ARCADE_ART).forEach(getArcadeImage);
  }

  /** Draws cell `index` (row-major) of a sheet into dx/dy/dw/dh. Returns false until the sheet has loaded. */
  function drawArt(ctx, key, index, dx, dy, dw, dh) {
    const img = getArcadeImage(key);
    if (!img || !img.complete || !img.naturalWidth) return false;
    const { cols, rows } = ARCADE_ART[key];
    const sw = img.naturalWidth / cols;
    const sh = img.naturalHeight / rows;
    ctx.drawImage(img, (index % cols) * sw, Math.floor(index / cols) * sh, sw, sh, dx, dy, dw, dh);
    return true;
  }

  preloadArcadeArt();

  const api = { ARCADE_ART, getArcadeImage, preloadArcadeArt, drawArt };
  parts.art = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
