// Kiplings: the player's hand. With the mouse: press and pull to lift, let go to drop or toss, tap to poke, stroke by
// moving over a Kipling. With the keys: arrows move the painted hand, Tab hops to the next one, Space lifts and lets go,
// Enter pokes and, held down, strokes. It turns all of that into what world.js understands.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const PULL = 4; // pixels the hand moves before a press becomes a pull
  const LONG = 0.24; // seconds a press lasts before it lifts by itself
  const CALM = 430; // pixels a second: faster than this is waving, not stroking
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], KeyA: [-1, 0], KeyD: [1, 0], KeyW: [0, -1], KeyS: [0, 1] };

  /** say(what): called with whom a key hopped to, for screen readers. */
  function createTouch(w, { say = () => {} } = {}) {
    const at = { x: 240, y: 120, here: false };
    const held = new Set(); // arrow keys that are down
    let press = null; // the button is down: { x, y, t, id }
    let rub = null; // Enter is down: { t, id }
    let keys = false; // the keyboard moves the hand
    let stick = null; // the hand stays with this one until an arrow moves it
    let speed = 0;
    let look = 'open';
    let last = { x: at.x, y: at.y };

    const find = (id) => w.kip(id) || w.thing(id);
    const over = () => w.pick(at.x, at.y);

    function pointer(type, x, y) {
      if (type === 'move' && keys && Math.hypot(x - at.mx, y - at.my) < 3) return; // nobody moved the mouse
      Object.assign(at, { mx: x, my: y });
      if (type === 'leave') { if (!w.hand.holds) at.here = false; return; }
      if (type === 'up') { if (!press && !w.hand.holds) return; const tap = press && !w.hand.holds; if (w.hand.holds) w.release(); else if (tap) w.poke(press.x, press.y); press = null; return; }
      keys = false; stick = null; held.clear();
      Object.assign(at, { x, y, here: true });
      if (type === 'down') { const o = w.pick(x, y); press = { x, y, t: 0, id: o?.id || null }; }
    }

    function hop(way) {
      const list = [...w.kips.filter((k) => !k.inside && !k.held), ...w.things.filter((t) => !t.fixed && !t.by && !t.held)];
      if (!list.length || w.hand.holds) return;
      const i = list.findIndex((o) => o.id === stick);
      const o = list[(i + way + list.length) % list.length] || list[0];
      keys = true; stick = o.id;
      at.here = true;
      say(o);
    }

    /** True when the key was one of its own. */
    function key(type, code, e) {
      if (type === 'up') {
        held.delete(code);
        if (code === 'Enter' || code === 'NumpadEnter') { if (rub && rub.t < 0.28) w.poke(at.x, at.y); rub = null; }
        return Boolean(ARROWS[code]);
      }
      if (ARROWS[code]) { if (!keys) { keys = true; at.here = true; } stick = null; held.add(code); return true; }
      if (code === 'Tab') { hop(e.shiftKey ? -1 : 1); return true; }
      if (code === 'Space') { if (!e.repeat) { keys = true; at.here = true; if (w.hand.holds) w.release(); else if (!w.grab(at.x, at.y, stick)) w.poke(at.x, at.y); stick = null; } return true; }
      if (code === 'Enter' || code === 'NumpadEnter') { if (!e.repeat) { keys = true; at.here = true; rub = { t: 0 }; } return true; }
      return false;
    }

    function step(dt) {
      if (keys) {
        let [dx, dy] = [0, 0];
        for (const code of held) { dx += ARROWS[code][0]; dy += ARROWS[code][1]; }
        const on = dx || dy;
        speed = on ? Math.min(290, speed + (speed < 90 ? 900 : 420) * dt) : 0;
        if (on) { const n = Math.hypot(dx, dy); at.x = clamp(at.x + (dx / n) * speed * dt, 4, 476); at.y = clamp(at.y + (dy / n) * speed * dt, 10, 262); }
        const o = stick && find(stick);
        if (o && !w.hand.holds) { const f = Math.min(1, dt * 16); at.x += (o.x - at.x) * f; at.y += (o.y - o.h * 0.6 - at.y) * f; }
      }
      w.handAt(at.x, at.y, dt, at.here);
      if (press) {
        press.t += dt;
        const far = Math.hypot(at.x - press.x, at.y - press.y);
        if (press.id && !w.hand.holds && (far > PULL || press.t > LONG)) { if (!w.grab(press.x, press.y, press.id)) press.id = null; }
      }
      // stroking
      const moved = Math.hypot(at.x - last.x, at.y - last.y);
      last = { x: at.x, y: at.y };
      const k = w.kip(w.hand.over);
      let far = 0;
      if (rub) { rub.t += dt; if (rub.t > 0.28) far = 70 * dt; } else if (!press && !keys && moved > 0.3 && moved / Math.max(dt, 0.004) < CALM) far = moved;
      if (k && far && !w.hand.holds) w.stroke(k.id, far);
      look = w.hand.holds ? 'press' : press ? 'press' : k && (rub?.t > 0.28 || k.re?.name === 'pet') ? 'stroke' : 'open';
    }

    /** A hand only where there is somebody to stroke or something to lift, and for the keys. What only does something when it is pressed is pointed at. */
    function seen() { const { holds, over: id } = w.hand; return keys || holds ? look : !id ? null : w.thing(id)?.fixed ? 'point' : look; }

    return { pointer, key, step, over, get look() { return at.here ? seen() : null; }, get keys() { return keys; }, drop() { press = null; rub = null; held.clear(); if (w.hand.holds) w.release(0, 0); } };
  }

  const api = { createTouch };
  parts.kiplingTouch = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
