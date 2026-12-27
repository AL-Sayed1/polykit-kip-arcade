// Kip Break Arcade: balls that fall, roll and squeeze past each other in a box open at the top. Touching balls are kept
// apart by impulses, solved a few times a step and remembered between steps so that a pile stands still. y points down.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const STEP = 1 / 180;
  const SWEEPS = 8;
  const SLOP = 0.25; // px two balls may overlap before they are pushed apart
  const NEAR = 0.4; // px apart at which they already count as touching
  const TOP_SPEED = 620;
  const STILL = { vx: 0, vy: 0, w: 0, im: 0, ii: 0 };

  /**
   * A box w wide with its floor at y = h. onTouch(a, b) hears of every pair that touches, each step, and returns true when
   * it has dealt with them (they stop being solid to each other); onHit(ball, speed) hears of knocks.
   */
  function createWorld({ w, h, gravity = 800, grip = 0.35, bounce = 0.15, onTouch = () => false, onHit = () => {} }) {
    const bodies = [];
    let kept = new Map();
    let owed = 0;
    let ids = 0;

    /** Big balls weigh more, but less than they would: a heap of small ones has to be able to carry them. */
    function weigh(b) {
      const r = b.size * b.scale;
      b.r = r;
      b.im = 1 / r ** 1.35;
      b.ii = b.im / (0.5 * r * r);
    }

    function add(size, x, y, o = {}) {
      const b = { id: (ids += 1), size, x, y, a: 0, vx: 0, vy: 0, w: 0, scale: 1, calm: 0, gone: false, ...o };
      weigh(b);
      bodies.push(b);
      return b;
    }

    /** Pushes everything near x, y away. */
    function blast(x, y, reach, speed, except = null) {
      for (const b of bodies) {
        if (b === except) continue;
        const dx = b.x - x;
        const dy = b.y - y;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.max(0, 1 - (d - b.r) / reach);
        if (!k) continue;
        b.vx += (dx / d) * speed * k;
        b.vy += (dy / d) * speed * k;
        b.calm = 0;
      }
    }

    // impulse px, py on b and its opposite on a, at the point where they touch
    function push(c, px, py) {
      const { a, b } = c;
      a.vx -= px * a.im; a.vy -= py * a.im; a.w -= (c.ax * py - c.ay * px) * a.ii;
      if (b !== STILL) { b.vx += px * b.im; b.vy += py * b.im; b.w += (c.bx * py - c.by * px) * b.ii; }
    }
    /** How fast b moves away from a along nx, ny at that point. */
    const speed = ({ a, b, ax, ay, bx, by }, nx, ny) => (b.vx - b.w * by - a.vx + a.w * ay) * nx + (b.vy + b.w * bx - a.vy - a.w * ax) * ny;

    function tick(dt) {
      const list = [];
      // n points out of a; the walls and the floor stand in for b
      const note = (a, b, nx, ny, gap, key) => list.push({ a, b, nx, ny, gap, key, ax: nx * a.r, ay: ny * a.r, bx: b === STILL ? 0 : -nx * b.r, by: b === STILL ? 0 : -ny * b.r });
      for (const b of bodies) b.vy += gravity * dt;
      for (let i = 0; i < bodies.length; i += 1) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length && !a.gone; j += 1) {
          const b = bodies[j];
          if (b.gone) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const reach = a.r + b.r + NEAR;
          const q = dx * dx + dy * dy;
          if (q > reach * reach) continue;
          if (onTouch(a, b)) continue;
          const d = Math.sqrt(q) || 0.001;
          note(a, b, q ? dx / d : 1, dy / d, d - a.r - b.r, a.id * 65536 + b.id);
        }
        if (a.gone) continue;
        if (a.y + a.r > h - NEAR) note(a, STILL, 0, 1, h - a.y - a.r, `f${a.id}`);
        if (a.x - a.r < NEAR) note(a, STILL, -1, 0, a.x - a.r, `l${a.id}`);
        if (a.x + a.r > w - NEAR) note(a, STILL, 1, 0, w - a.x - a.r, `r${a.id}`);
      }
      for (let i = bodies.length - 1; i >= 0; i -= 1) if (bodies[i].gone) bodies.splice(i, 1);

      const next = new Map();
      for (const c of list) {
        const { a, b } = c;
        c.mn = 1 / (a.im + b.im);
        c.mt = 1 / (a.im + b.im + a.r * a.r * a.ii + (b === STILL ? 0 : b.r * b.r * b.ii));
        const v = speed(c, c.nx, c.ny);
        // free to close a gap, slowly pushed out of an overlap, thrown back by a knock
        c.want = c.gap > 0 ? -c.gap / dt : Math.min(90, (0.14 / dt) * Math.max(0, -c.gap - SLOP));
        if (v < -60) { c.want = Math.max(c.want, -v * bounce); onHit(a, -v); if (b !== STILL) onHit(b, -v); }
        const was = kept.get(c.key);
        c.pn = was ? was.pn : 0;
        c.pt = was ? was.pt : 0;
        next.set(c.key, c);
        push(c, c.nx * c.pn - c.ny * c.pt, c.ny * c.pn + c.nx * c.pt);
      }
      for (let k = 0; k < SWEEPS; k += 1) {
        for (const c of list) {
          const pn = Math.max(0, c.pn + (c.want - speed(c, c.nx, c.ny)) * c.mn);
          push(c, c.nx * (pn - c.pn), c.ny * (pn - c.pn));
          c.pn = pn;
          const most = grip * c.pn;
          const pt = Math.max(-most, Math.min(most, c.pt - speed(c, -c.ny, c.nx) * c.mt));
          push(c, -c.ny * (pt - c.pt), c.nx * (pt - c.pt));
          c.pt = pt;
        }
      }
      kept = next;
      for (const b of bodies) {
        const v = Math.hypot(b.vx, b.vy);
        if (v > TOP_SPEED) { b.vx *= TOP_SPEED / v; b.vy *= TOP_SPEED / v; }
        b.w = Math.max(-16, Math.min(16, b.w * 0.997));
        // what barely moves comes to rest
        b.calm = v < 7 && Math.abs(b.w) < 0.5 ? b.calm + dt : 0;
        if (b.calm > 0.25) { const f = b.calm > 0.6 ? 0.3 : 0.9; b.vx *= f; b.vy *= f; b.w *= f; }
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.w * dt;
      }
    }

    return {
      bodies,
      add,
      blast,
      /** Grows or shrinks a ball. */
      scale(b, to) { b.scale = to; weigh(b); },
      /** each(dt) runs before every step, for things that change while they fall. */
      update(ms, each = () => {}) {
        owed = Math.min(owed + ms / 1000, 0.1);
        while (owed >= STEP) { each(STEP); tick(STEP); owed -= STEP; }
      },
    };
  }

  const api = { createWorld };
  parts.physics = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
