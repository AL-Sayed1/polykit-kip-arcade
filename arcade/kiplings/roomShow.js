// Kiplings: what is seen when something happens in a room, as sparks, dust and crumbs over the picture (arcade/fx.js).
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const EARTH = ['#784a3d', '#5b3634', '#9a6a4e'];
  const DOWN = ['#fff3da', '#ffffff', '#d9c39c'];
  const GOLD = ['#ffe6a0', '#ffbe55', '#ffffff'];
  const LEAF = ['#8fd07a', '#4f9a63', '#c9ec9a'];
  const WATER = ['#c4e8f4', '#79b4e0', '#ffffff'];
  const UP = -Math.PI / 2;

  /** happened(e, x, y): shows one event of world.news() at x, y on the screen. */
  function createShow(fx) {
    const burst = (n, o) => (x, y) => fx.burst(x, y, n, o);
    const SHOW = {
      dirt: (x, y, e) => fx.burst(x, y, e.n || 3, { colors: EARTH, speed: 70, up: 60, gravity: 420, life: 520, spread: 2.4, angle: UP }),
      feathers: (x, y, e) => fx.burst(x, y - 8, e.n || 3, { colors: DOWN, speed: 45, up: 34, gravity: 46, life: 1100, spread: 2.6, angle: UP }),
      open: burst(14, { colors: EARTH, speed: 95, up: 90, gravity: 460, life: 620, spread: 2.6, angle: UP, size: 2 }),
      popout: burst(18, { colors: EARTH, speed: 110, up: 110, gravity: 460, life: 700, spread: 2.4, angle: UP, size: 2 }),
      fill: burst(12, { colors: EARTH, speed: 60, up: 30, gravity: 300, life: 420, size: 2 }),
      land: (x, y, e) => { if (e.power > 0.12) fx.burst(x, y - 1, 2 + Math.round(e.power * 9), { colors: ['#d9c39c', '#a08670'], speed: 30 + e.power * 60, up: 8, gravity: 40, life: 330, spread: Math.PI, angle: UP }); if (e.power > 0.75 && e.kip) fx.shake(1.5); },
      splat: (x, y) => fx.burst(x, y - 14, 7, { colors: ['#ffe6a0', '#ffbe55'], speed: 80, gravity: 40, life: 480 }),
      bonk: (x, y, e) => fx.burst(x, y, 3 + Math.round((e.power || 0.5) * 4), { colors: ['#ffe6a0', '#ffffff'], speed: 70, gravity: 60, life: 300 }),
      ring: (x, y) => fx.burst(x, y - 12, 10, { colors: ['#ffe6a0', '#ffbe55'], speed: 90, gravity: 0, life: 380 }),
      pop: burst(8, { colors: ['#bf8250', '#e6b679', '#ffe6a0'], speed: 70, up: 30, life: 420 }),
      munch: burst(4, { colors: ['#bf8250', '#e6b679'], speed: 34, up: 12, life: 360 }),
      puff: burst(6, { colors: DOWN, speed: 50, up: 14, gravity: 30, life: 620 }),
      rip: (x, y) => fx.burst(x, y - 8, 22, { colors: DOWN, speed: 90, up: 70, gravity: 60, life: 1500, spread: 2.8, angle: UP }),
      crash: (x, y, e) => { fx.burst(x, y - 8, 8 + (e.n || 2) * 3, { colors: ['#ffe6a0', '#ffffff', '#79b4e0', '#ff8a70'], speed: 120, up: 50, life: 620 }); fx.shake(2); },
      stow: (x, y) => fx.burst(x, y - 4, 5, { colors: ['#ffe6a0', '#ffffff'], speed: 40, gravity: 10, life: 420 }),
      find: burst(14, { colors: GOLD, speed: 70, up: 30, gravity: 60, life: 700 }),
      lampOn: (x, y) => fx.burst(x, y - 18, 8, { colors: ['#ffe6a0', '#ffffff'], speed: 60, gravity: 0, life: 300 }),
      deflate: (x, y, e) => fx.burst(x - e.kip.side * 10, y - 10, 10, { colors: ['#ffffff', '#c4e8f4'], speed: 80, gravity: 0, life: 420 }),
      heart: (x, y) => fx.burst(x, y - 4, 6, { colors: ['#ff8a70', '#c94a42', '#f0a0c8'], speed: 36, up: 24, gravity: -10, life: 620 }),
      lift: burst(4, { colors: ['#d9c39c', '#a08670'], speed: 30, up: 4, gravity: 40, life: 260 }),
      cheer: (x, y, e) => fx.burst(x, y - (e.kip?.h || 20), 6, { colors: ['#ffe6a0', '#ff8a70', '#79b4e0'], speed: 60, up: 26, gravity: 90, life: 520 }),
      sprout: burst(6, { colors: LEAF, speed: 40, up: 30, gravity: 90, life: 520 }), grow: burst(3, { colors: LEAF, speed: 26, up: 16, gravity: 40, life: 460 }), ripe: burst(9, { colors: [...LEAF, '#ff8a70'], speed: 50, up: 30, gravity: 60, life: 620 }),
      rustle: burst(4, { colors: LEAF, speed: 40, up: 10, gravity: 70, life: 620 }), ready: burst(8, { colors: DOWN, speed: 26, up: 34, gravity: -20, life: 900, spread: 1.4, angle: UP }),
      tower: burst(8, { colors: GOLD, speed: 60, up: 24, gravity: 60, life: 520 }), summit: (x, y, e) => fx.burst(x, y - (e.kip?.h || 20), 7, { colors: GOLD, speed: 56, up: 30, gravity: 80, life: 560 }),
      swipe: burst(5, { colors: GOLD, speed: 60, gravity: 30, life: 380 }), dress: burst(6, { colors: DOWN, speed: 44, up: 16, gravity: 40, life: 480 }), sneeze: burst(9, { colors: DOWN, speed: 90, up: 8, gravity: 30, life: 520 }),
      splash: (x, y, e) => fx.burst(x, y - 2, 6 + Math.round((e.power || 0.5) * 10), { colors: WATER, speed: 80, up: 70, gravity: 380, life: 520, spread: 2, angle: UP }), pour: burst(9, { colors: WATER, speed: 34, up: 4, gravity: 260, life: 460 }),
      whistle: (x, y) => fx.burst(x + 8, y - 14, 9, { colors: ['#ffffff', '#d9e6ee'], speed: 40, up: 34, gravity: -30, life: 820, spread: 1, angle: UP }), boom: burst(6, { colors: DOWN, speed: 70, up: 16, gravity: 60, life: 360 }),
      egg: burst(12, { colors: ['#fff3da', '#ffe6a0'], speed: 80, up: 50, gravity: 260, life: 620 }), star: burst(20, { colors: GOLD, speed: 90, up: 20, gravity: 40, life: 900 }),
    };
    let notes = 0;
    let trail = 0;
    return {
      happened: (e, x, y) => SHOW[e.type]?.(x, y, e),
      /** What goes on by itself: notes rise from whatever plays, and a thrown one leaves a trail. */
      step(w, dt, ox, oy) {
        const plays = w.things.find((t) => (t.kind === 'radio' || t.kind === 'musicbox') && t.on);
        if (plays && (notes -= dt) < 0) { notes = 0.55; fx.burst(plays.x + ox + 4, plays.y - 24 + oy, 2, { colors: ['#55c7b4', '#ffbe55', '#f0a0c8'], speed: 18, up: 26, gravity: -14, life: 1100, spread: 1.6, angle: UP, size: 2 }); }
        if ((trail -= dt) < 0) { trail = 0.04; for (const k of w.kips) if (k.air && k.thrown && Math.hypot(k.vx, k.vy) > 190) fx.burst(k.x + ox, k.y - k.h / 2 + oy, 1, { colors: ['#ffffff'], speed: 8, gravity: 0, life: 260, size: 2 }); }
      },
    };
  }

  const api = { createShow };
  parts.kiplingRoomShow = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
