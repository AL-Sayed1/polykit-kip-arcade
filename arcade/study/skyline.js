// Bounce Back: the skyline. Five blocks whose windows come on one after another, their signs, and what a block does
// when it loses its power. The two pictures are the same city dark and lit; cityLights.js says where each window is.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { CITY_LIGHTS } = parts.cityLights;

  const GLINT = 110; // ms a window flashes white as it comes on
  const FLICKER = 700; // ms a block fights before it goes dark
  const WAVE = 520; // ms a wave of light takes over a block

  /** onLight(block, n): n windows have just come on, for the sound. */
  function createSkyline({ onLight = null } = {}) {
    let city = null; // the skyline as it is lit now
    let clock = 0;
    const lit = CITY_LIGHTS.map(() => ({ on: 0, want: 0, flicker: 0, wave: 0 }));
    const glints = []; // windows that came on just now: { box, age }

    function cityCanvas() {
      const [dark, bright] = [pic('bounce/city'), pic('bounce/citylit')];
      if (!city && dark && bright) { city = canvas(640, 360); city.getContext('2d').drawImage(dark, 0, 0); }
      return city;
    }
    function patch(name, [x, y, w, h]) {
      const c = cityCanvas()?.getContext('2d');
      if (!c) return;
      c.clearRect(x, y, w, h);
      c.drawImage(pic(name), x, y, w, h, x, y, w, h);
    }

    /** How much of a block has its power, from 0 to 1. */
    function power(block, share) { lit[block].want = Math.round(clamp(share, 0, 1) * CITY_LIGHTS[block].windows.length); }
    function signs(block, on = true) { for (const box of CITY_LIGHTS[block].signs) patch(on ? 'bounce/citylit' : 'bounce/city', box); }
    /** The block has its power for good: light runs up its walls once more. */
    function wave(block) { lit[block].wave = still() ? 0 : WAVE; }
    function goDark(block) { if (lit[block].on) lit[block].flicker = still() ? 1 : FLICKER; signs(block, false); }

    function update(dt) {
      clock += dt;
      if (!cityCanvas()) return;
      lit.forEach((b, i) => {
        const list = CITY_LIGHTS[i].windows;
        if (b.flicker > 0) {
          b.flicker -= dt;
          const dark = b.flicker <= 0 || Math.floor(b.flicker / 70) % 2 === 0;
          for (let k = 0; k < b.on; k += 1) patch(dark ? 'bounce/city' : 'bounce/citylit', list[k]);
          if (b.flicker <= 0) { b.on = 0; b.want = 0; }
          return;
        }
        if (b.wave > 0) {
          const from = 200 * (b.wave / WAVE);
          b.wave = Math.max(0, b.wave - dt);
          const to = 200 * (b.wave / WAVE);
          for (const box of list) if (box[1] < from && box[1] >= to) glints.push({ box, age: 0 });
        }
        if (b.on >= b.want) return;
        const step = Math.max(1, Math.ceil((b.want - b.on) * Math.min(1, dt / 130)));
        for (let k = 0; k < step && b.on < b.want; k += 1) { patch('bounce/citylit', list[b.on]); glints.push({ box: list[b.on], age: 0 }); b.on += 1; }
        onLight?.(i, step);
      });
      for (const s of glints) s.age += dt;
      while (glints.length && (glints[0].age > GLINT || glints.length > 700)) glints.shift();
    }

    /** x, y: where the picture's corner goes. */
    function draw(g, x, y) {
      const c = cityCanvas();
      if (c) g.img(c, x, y);
      for (const { box: [a, b, w, h] } of glints) g.rect(x + a, y + b, w, h, '#ffffff');
    }

    function reset() { city = null; glints.length = 0; for (const b of lit) Object.assign(b, { on: 0, want: 0, flicker: 0, wave: 0 }); }

    return { power, signs, wave, goDark, update, draw, reset, get clock() { return clock; } };
  }

  const api = { createSkyline };
  parts.skyline = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
