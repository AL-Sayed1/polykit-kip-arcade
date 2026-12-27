// Kip Break Arcade: effects the games share. Sparks and floating words, a shake, a flash, dithered shade and wipes.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still, rnd } = parts.kipPixel;
  const { draw } = parts.text;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const tiles = new Map();
  /** Covers a rectangle with `color`, level of 16 pixels at a time in an even pattern. */
  function shade(g, x, y, w, h, color, level) {
    const n = Math.max(0, Math.min(16, Math.round(level)));
    if (!n) return;
    if (n === 16) { g.rect(x, y, w, h, color); return; }
    const key = `${color}|${n}`;
    let tile = tiles.get(key);
    if (!tile) {
      tile = canvas(4, 4);
      const c = tile.getContext('2d');
      c.fillStyle = color;
      BAYER.forEach((v, i) => { if (v < n) c.fillRect(i % 4, Math.floor(i / 4), 1, 1); });
      tiles.set(key, tile);
    }
    g.x.fillStyle = g.x.createPattern(tile, 'repeat');
    g.x.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  /** Colours a rectangle through, evenly: for anything that must stay readable underneath. */
  function tint(g, x, y, w, h, color, amount) {
    g.x.globalAlpha = amount;
    g.rect(x, y, w, h, color);
    g.x.globalAlpha = 1;
  }

  /** A soft pool of light: rings of `color`, denser towards the middle. */
  function pool(g, cx, cy, r, color, strength = 0.12, rings = 4) {
    g.x.globalAlpha = strength;
    for (let i = 0; i < rings; i += 1) g.circ(cx, cy, Math.round(r * (1 - i / (rings + 0.6))), color);
    g.x.globalAlpha = 1;
  }

  /** A thin circle, one pixel wide. */
  function ring(g, cx, cy, r, color) {
    let [x, y, e] = [Math.round(r), 0, 1 - Math.round(r)];
    while (x >= y) {
      for (const [a, b] of [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]]) g.px(cx + a, cy + b, color);
      y += 1;
      if (e < 0) e += 2 * y + 1;
      else { x -= 1; e += 2 * (y - x) + 1; }
    }
  }

  function createFx() {
    const bits = [];
    const words = [];
    let shake = 0;
    let flash = null;
    return {
      /** n sparks from x, y. o: { colors, speed, up, gravity, life, size, spread } */
      burst(x, y, n, { colors = ['#fff6e0'], speed = 60, up = 0, gravity = 160, life = 500, size = 1, spread = Math.PI * 2, angle = 0 } = {}) {
        const count = still() ? Math.ceil(n / 3) : n;
        for (let i = 0; i < count; i += 1) {
          const a = angle + (Math.random() - 0.5) * spread;
          const v = speed * rnd(0.4, 1);
          bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, gravity, life: life * rnd(0.6, 1), age: 0, size: Math.random() < 0.3 ? size + 1 : size, color: colors[i % colors.length] });
        }
        if (bits.length > 400) bits.splice(0, bits.length - 400);
      },
      word(x, y, text, { color = '#fff6e0', edge = '#170d0a', life = 900, size = 'm', scale = 1, rise = 18 } = {}) {
        words.push({ x, y, text, color, edge, life, size, scale, rise, age: 0 });
        if (words.length > 24) words.shift();
      },
      shake(amount) { if (!still()) shake = Math.max(shake, amount); },
      flash(color, ms = 120, amount = 0.5) { flash = { color, ms, age: 0, amount: still() ? amount / 3 : amount }; },
      update(dt) {
        const s = dt / 1000;
        for (const b of bits) { b.age += dt; b.vy += b.gravity * s; b.x += b.vx * s; b.y += b.vy * s; }
        for (let i = bits.length - 1; i >= 0; i -= 1) if (bits[i].age >= bits[i].life) bits.splice(i, 1);
        for (const w of words) w.age += dt;
        for (let i = words.length - 1; i >= 0; i -= 1) if (words[i].age >= words[i].life) words.splice(i, 1);
        shake = Math.max(0, shake - dt * 0.02);
        if (flash && (flash.age += dt) >= flash.ms) flash = null;
      },
      offset: () => (shake > 0.3 ? [Math.round((Math.random() - 0.5) * 2 * shake), Math.round((Math.random() - 0.5) * 2 * shake)] : [0, 0]),
      draw(g, W, H) {
        for (const b of bits) if (b.life - b.age > 120 || Math.floor(b.age / 40) % 2) g.rect(b.x, b.y, b.size, b.size, b.color);
        for (const w of words) {
          const u = w.age / w.life;
          if (u > 0.75 && Math.floor(w.age / 50) % 2) continue;
          draw(g, Math.round(w.x), Math.round(w.y - w.rise * (1 - (1 - u) ** 3)), w.text, { color: w.color, edge: w.edge, align: 'c', size: w.size, scale: w.scale });
        }
        if (flash) tint(g, 0, 0, W, H, flash.color, flash.amount * (1 - flash.age / flash.ms));
      },
      clear() { bits.length = 0; words.length = 0; shake = 0; flash = null; },
    };
  }

  const api = { shade, tint, pool, ring, createFx };
  parts.fx = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
