// Kip Break Arcade: the title screens. Each game has a painted scene in three layers (the far one in the middle, the
// place it is about on the right edge, the ground Kip stands on at the left edge), and what moves in it is drawn here.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still, rnd, clamp } = parts.kipPixel;
  const { TITLE, pic } = parts.images;
  const { pool, createFx } = parts.fx;
  const { drawFace, blinks } = parts.planets;
  // who is in Planet Jam's jar: [planet, x, y] on the right layer, as PACKED in .art/planets.px.js
  const IN_THE_JAR = [[8, 152, 203], [10, 237, 187], [9, 170, 130], [7, 255, 113], [6, 214, 82], [5, 270, 67], [4, 135, 80], [3, 166, 74], [1, 286, 152], [2, 188, 57], [0, 190, 228], [1, 126, 160]];

  const TAU = Math.PI * 2;
  const SKY = { w: 640, x: 80, y: 90 }; // the far layer, and where 0,0 of the 480 x 270 view is in it
  const RIGHT_W = 330;

  /** Where the layers sit on this screen: add sx, rx or nx to a layer's own x and y to its y. */
  function anchors({ W, H }, skyRight = false) {
    return { sx: skyRight ? W - 480 : Math.round((W - 480) / 2), rx: W - RIGHT_W, nx: 0, y: H - 270, W, H };
  }

  function star(g, x, y, r, color) {
    g.hline(x - r, y, r * 2 + 1, color);
    g.vline(x, y - r, r * 2 + 1, color);
  }

  // ---------------------------------------------------------------- what moves in each scene
  const SCENES = {
    planet_jam: {
      colors: { text: '#fff3d8', hot: '#ffd35c', dim: '#9a83c4', edge: '#05030f', bar: '#542380' },
      logo: { dx: -75, y: 6 },
      kip: { x: 130, y: 204, arms: 'hang', floats: true },
      setup() {
        this.comets = [];
        this.wait = 900;
      },
      update(dt, o) {
        this.wait -= dt;
        if (this.wait < 0) { this.wait = rnd(1400, 4200); this.comets.push({ x: rnd(120, o.W + 60), y: rnd(-10, 40), v: rnd(120, 210), age: 0 }); }
        for (const c of this.comets) { c.age += dt; c.x -= c.v * (dt / 1000); c.y += c.v * 0.42 * (dt / 1000); }
        this.comets = this.comets.filter((c) => c.age < 900);
      },
      sky(g, o, t) {
        for (const c of this.comets) for (let i = 0; i < 16; i += 1) if (i < 9 || i % 2) g.px(c.x + i * 1.6, c.y - i * 0.67, i < 2 ? '#ffffff' : i < 6 ? '#ffe2b0' : i < 11 ? '#ea6d86' : '#80308f');
        for (const [i, [x, y]] of [[22, 34], [66, 118], [300, 116], [180, 150], [470, 96]].entries()) if ((Math.floor(t / 240) + i * 5) % 14 === 0) star(g, o.sx + x, o.y + y, 4, '#ffffff');
      },
      right(g, o, t, actor) {
        // everybody in the jar blinks in their own time and looks at the pointer, or at Kip
        const eye = this.eye || { x: actor.x, y: actor.y - 40 };
        const [x, y] = [o.rx, o.y];
        pool(g, x + 237, y + 187, 60 + Math.sin(t / 900) * 3, '#ffd35c', 0.045, 3);
        for (const [i, [tier, px, py]] of IN_THE_JAR.entries()) {
          const gaze = [clamp((eye.x - x - px) / 90, -1, 1), clamp((eye.y - y - py) / 70, -1, 1)];
          const joy = (t + i * 1310) % 9400 < 1100;
          drawFace(g, x + px, y + py, tier, joy ? 'happy' : blinks(t, i + 1) ? 'blink' : 'calm', gaze);
        }
      },
      /** The saucer, first whole and behind him, then its near side over his feet. */
      vessel(g, at, t, front) {
        const ship = pic('title/planets_saucer');
        if (!ship) return;
        const [x, y] = [at.x - 66, at.y - 21];
        if (!front) {
          // its beam finds the ground
          for (let i = 0; i < 26; i += 1) { g.x.globalAlpha = 0.16 * (1 - i / 34); g.hline(at.x - 11 - i * 0.8, y + 42 + i, 23 + i * 1.6, '#7fe0d8'); }
          g.x.globalAlpha = 1;
        }
        g.x.drawImage(ship, front ? 134 : 0, 0, 133, 46, x, y, 133, 46);
        if (front) for (let i = 0; i < 11; i += 1) if ((i + Math.floor(t / 160)) % 4 === 0) { const dx = [-52, -41, -30, -20, -10, 0, 10, 20, 30, 41, 52][i]; g.circ(at.x + dx, y + 30 - Math.round((dx / 52) ** 2 * 8), 2, '#ffd35c'); g.px(at.x + dx - 1, y + 29 - Math.round((dx / 52) ** 2 * 8), '#ffffff'); }
      },
    },

    overdue: {
      colors: { text: '#fff4d8', hot: '#ffd97a', dim: '#a9c2e6', edge: '#07060f', bar: '#7f1f35' },
      logo: { dx: -95, y: 10 },
      kip: { x: 130, y: 200, arms: 'up' },
      setup() { this.pages = []; this.wait = 0; },
      update(dt, o) {
        this.wait -= dt;
        if (this.wait < 0) { this.wait = rnd(500, 1500); this.pages.push({ x: rnd(120, o.W - 20), y: -8, t: rnd(0, TAU), v: rnd(14, 26) }); }
        for (const p of this.pages) { p.t += dt / 420; p.y += p.v * (dt / 1000); p.x += Math.cos(p.t) * 0.5 - 0.1; }
        this.pages = this.pages.filter((p) => p.y < o.H);
      },
      sky(g, o, t) {
        pool(g, o.sx + 330, o.y + 40, 60 + Math.sin(t / 1100) * 4, '#a9c2e6', 0.05, 3);
        for (const [i, [x, y]] of [[30, 20], [150, 122], [214, -30], [286, 60], [470, 30]].entries()) if ((Math.floor(t / 260) + i * 5) % 13 === 0) star(g, o.sx + x, o.y + y, 4, '#ffffff');
      },
      near(g, o, t) {
        for (const p of this.pages) { const w = 3 + Math.round(Math.abs(Math.cos(p.t)) * 6); g.rect(p.x - 1, p.y - 1, w + 2, 8, '#07060f'); g.rect(p.x, p.y, w, 6, Math.cos(p.t) > 0 ? '#f3e4c3' : '#cbb08a'); if (w > 6) { g.hline(p.x + 2, p.y + 1, w - 4, '#8f7560'); g.hline(p.x + 2, p.y + 3, w - 5, '#8f7560'); } }
        // a moth that has found the lamp
        const a = t / 310;
        const [x, y] = [18 + Math.cos(a) * 22 + Math.cos(a * 2.3) * 7, o.y + 178 + Math.sin(a * 1.4) * 8];
        g.px(x, y, '#fff4d8'); g.px(x + (Math.floor(t / 60) % 2 ? 1 : -1), y - 1, '#c58f6a'); g.px(x + 1, y, '#97655c');
        if (t % 6100 < 90 || (t % 6100 > 160 && t % 6100 < 220)) g.rect(-6, o.y + 168, 48, 3, '#c58f6a');
      },
    },

    signal_untangle: {
      colors: { text: '#d2ffdf', hot: '#8df0b8', dim: '#4fbf95', edge: '#030909', bar: '#176a58' },
      logo: { dx: -38, y: 14, glitch: true },
      kip: { right: 241, y: 178, arms: null, ownLight: true },
      rightFrames: 3,
      setup() { this.bolt = null; this.next = 1400; this.static = 0; },
      update(dt, o, { actor, audio, fx }) {
        this.next -= dt;
        if (this.next < 0) {
          this.next = rnd(3200, 7000);
          const pts = [[rnd(110, o.W - 230), 0]];
          while (pts.at(-1)[1] < o.y + 188) pts.push([pts.at(-1)[0] + rnd(-15, 15), pts.at(-1)[1] + rnd(9, 22)]);
          this.bolt = { pts, fork: Math.floor(pts.length * 0.45), age: 0 };
          fx.flash('#d2ffdf', 220, 0.3);
          audio?.thunder();
          actor.static(520);
        }
        if (this.bolt && (this.bolt.age += dt) > 260) this.bolt = null;
      },
      sky(g, o, t) {
        for (const [mx, my, k] of [[96, 86, 0], [262, 102, 1], [142, 118, 2]]) if (Math.floor(t / 600 + k) % 3 === 0) { g.rect(o.sx + mx - 1, o.y + my, 3, 3, '#ff6a5a'); pool(g, o.sx + mx, o.y + my + 1, 7, '#ff6a5a', 0.16, 2); }
        if (this.bolt && (this.bolt.age < 90 || this.bolt.age > 140)) {
          const { pts, fork } = this.bolt;
          for (const [w, col] of [[5, '#239276'], [3, '#8df0b8'], [1, '#f7fff4']]) {
            for (let i = 0; i < pts.length - 1; i += 1) g.line(...pts[i], ...pts[i + 1], col, w);
            if (w < 5) g.line(...pts[fork], pts[fork][0] + 34, pts[fork][1] + 40, col, w === 3 ? 2 : 1);
          }
        }
      },
      behindKip(g, o, t, actor) { pool(g, o.rx + 238, o.y + 146, 58 + Math.sin(t / 300) * 2, actor.glow(), 0.07, 5); },
      right(g, o, t) {
        // the lines from the pylon to the dish, and what runs along them
        const lines = [[[66, 32], [o.rx + 248, 34], 26], [[82, 72], [o.rx + 176, 76], 22]];
        lines.forEach(([[ax, ay], [bx, by], sag], n) => {
          const at = (u) => [ax + (bx - ax) * u, o.y + ay + (by - ay) * u + Math.sin(u * Math.PI) * sag];
          for (let u = 0; u < 1; u += 0.02) g.line(...at(u), ...at(u + 0.02), '#030909');
          for (let q = 0; q < 2; q += 1) {
            const [x, y] = at((t / 2600 + q / 2 + n * 0.3) % 1);
            g.rect(x - 2, y - 1, 5, 3, '#43c898');
            g.rect(x - 1, y - 1, 3, 2, '#f7fff4');
          }
        });
      },
    },

    late_lecture: {
      colors: { text: '#ffe7a6', hot: '#ffc06a', dim: '#c98aa0', edge: '#0a0716', bar: '#872f93' },
      logo: { dx: -48, y: 14 },
      kip: { x: 128, y: 202, legs: 'walk' },
      setup() { this.papers = []; this.birds = [{ x: -20, y: 70 }, { x: -36, y: 78 }, { x: -44, y: 66 }]; this.fall = null; this.wait = 900; },
      update(dt, o) {
        const s = dt / 1000;
        if (Math.random() < dt / 620) this.papers.push({ x: o.rx + rnd(200, 330), y: o.y + rnd(110, 200), v: rnd(34, 70), k: rnd(0, TAU), age: 0 });
        for (const p of this.papers) { p.age += dt; p.x -= p.v * s; p.y += Math.sin(p.age / 380 + p.k) * 0.5 - 0.06; }
        this.papers = this.papers.filter((p) => p.x > -10);
        for (const b of this.birds) { b.x += 13 * s; if (b.x > o.W + 40) b.x = -30; }
        this.wait -= dt;
        if (this.wait < 0) { this.wait = rnd(2600, 6500); this.fall = { x: rnd(160, o.W), y: rnd(0, 40), age: 0 }; }
        if (this.fall && (this.fall.age += dt) > 700) this.fall = null;
      },
      sky(g, o, t) {
        if (this.fall) { const u = this.fall.age / 700; for (let i = 0; i < 16; i += 1) if (i / 16 > u - 0.4) g.px(this.fall.x - u * 90 + i * 2, this.fall.y + u * 45 - i, i < 4 ? '#fff6e0' : i < 9 ? '#ec5f72' : '#872f93'); }
        for (const [i, b] of this.birds.entries()) { const up = Math.floor(t / 170 + i) % 2; const [x, y] = [Math.round(b.x), Math.round(o.y + b.y)]; g.rect(x - 3, y - up, 3, 1, '#33206a'); g.rect(x + 1, y - up, 3, 1, '#33206a'); g.px(x, y, '#33206a'); }
      },
      right(g, o, t) {
        // one minute to nine, and the second hand is not waiting
        const [cx, cy] = [o.rx + 246, o.y + 84];
        const hand = (turn, len, w, col) => g.line(cx, cy, cx + Math.sin(turn * TAU) * len, cy - Math.cos(turn * TAU) * len, col, w);
        const sec = Math.floor(t / 1000) % 60;
        hand(8.98 / 12, 8, 2, '#2a1b50');
        hand(59 / 60, 12, 2, '#2a1b50');
        hand(sec / 60 + Math.max(0, 1 - (t % 1000) / 80) * 0.008, 13, 1, '#ec5f72');
        g.rect(cx - 1, cy - 1, 3, 3, '#140e27');
        for (const [i, [x, y]] of [[176, 183], [262, 198], [160, 216], [288, 230], [200, 236]].entries()) pool(g, o.rx + x, o.y + y - 2, 9 + Math.round(Math.sin(t / 240 + i * 2)), '#ffd36b', 0.13, 3);
      },
      near(g, o, t) {
        for (const p of this.papers) { const turn = Math.floor(p.age / 110) % 4; const [x, y] = [Math.round(p.x), Math.round(p.y)]; if (turn === 1) g.line(x, y, x + 6, y + 2, '#fff6e0', 2); else if (turn === 3) g.line(x, y + 2, x + 6, y, '#ffe7a6', 2); else { g.rect(x, y, 6, 7, '#fff6e0'); g.hline(x + 1, y + 2, 4, '#c98aa0'); g.hline(x + 1, y + 4, 3, '#c98aa0'); } }
      },
    },

    lofi_tapper: {
      colors: { text: '#bffdf4', hot: '#ff74a8', dim: '#9a63e0', edge: '#06051a', bar: '#5c2a97' },
      logo: { dx: -40, y: 14, neon: true },
      kip: { x: 112, y: 223, legs: 'hang', headphones: true, bop: true },
      setup() { this.notes = []; },
      beat: 60000 / 76,
      update(dt, o, { actor, t }) {
        if (Math.floor((t - dt) / this.beat) !== Math.floor(t / this.beat)) { this.notes.push({ x: 150 + rnd(-6, 10), y: o.y + 150, age: 0, k: rnd(0, TAU), two: Math.random() < 0.5 }); actor.shake(0.7); }
        for (const n of this.notes) { n.age += dt; n.y -= dt * 0.02; n.x += Math.sin(n.age / 300 + n.k) * 0.4 + 0.12; }
        this.notes = this.notes.filter((n) => n.age < 2600);
      },
      sky(g, o, t) {
        const [cx, cy] = [o.sx + 200, o.y + 104];
        const turn = t / 1800;
        for (const side of [0, Math.PI]) for (let q = -3; q <= 3; q += 1) { const a = turn + side + q * 0.05; g.x.globalAlpha = 0.24 - Math.abs(q) * 0.05; g.line(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, cx + Math.cos(a) * 49, cy + Math.sin(a) * 49, '#bffdf4'); }
        g.x.globalAlpha = 1;
        g.rect(cx + Math.cos(turn) * 13 - 1, cy + Math.sin(turn) * 13 - 1, 3, 3, '#8b2f7a');
        // the skyline is the equalizer
        const kick = Math.max(0, 1 - (t % this.beat) / 420);
        for (let i = 0; i < 28; i += 1) {
          const h = 34 + ((i * 37) % 47);
          const rows = Math.floor((h - 7) / 5);
          const v = clamp(0.2 + 0.32 * Math.sin(t / 310 + i * 1.7) ** 2 + 0.3 * Math.sin(t / 190 + i * 0.6) ** 2 + kick * 0.34, 0, 1);
          const lit = Math.round(v * rows);
          for (let r = 0; r < rows; r += 1) {
            if (r < rows - lit) continue;
            const y = o.y + 208 - h + 5 + r * 5;
            const f = 1 - r / rows;
            const col = f > 0.72 ? '#ff74a8' : f > 0.45 ? '#c94bb0' : '#3fe0e0';
            for (let q = 0; q < 4; q += 1) if ((i * 5 + r * 3 + q) % 7) g.rect(o.sx - 77 + i * 23 + q * 4, y, 3, 2, col);
          }
        }
      },
      right(g, o, t) {
        const kick = Math.max(0, 1 - (t % this.beat) / 380);
        const [x, y] = [o.rx, o.y];
        const r = Math.round(kick * 3);
        g.circ(x + 214, y + 116, 22 + r, '#352678');
        g.circ(x + 215, y + 117, 20 + r, '#231a58');
        g.circ(x + 214, y + 116, 11 + Math.min(2, r), '#06051a');
        g.circ(x + 214, y + 116, 9 + Math.min(2, r), '#5a3ea6');
        g.circ(x + 213, y + 115, 4, '#9a63e0');
        if (kick > 0.25) { g.x.globalAlpha = kick * 0.5; for (const q of [34, 35, 38]) ringAt(g, x + 214, y + 116, q + Math.round((1 - kick) * 7), '#ff5fb0'); g.x.globalAlpha = 1; }
        const tick = Math.max(0, 1 - ((t + this.beat / 2) % this.beat) / 200);
        for (const cx of [190, 238]) { g.circ(x + cx, y + 62, 4 + Math.round(tick * 2), '#5a3ea6'); g.circ(x + cx - 1, y + 61, 2, '#9a63e0'); }
        for (const [cx, s] of [[198, 1], [230, 1]]) for (let q = 0; q < 3; q += 1) { const a = (t / 900) * s + (q / 3) * TAU; g.line(x + cx + Math.cos(a) * 3, y + 177 + Math.sin(a) * 3, x + cx + Math.cos(a) * 7, y + 177 + Math.sin(a) * 7, '#ff5fb0', 2); }
        if (Math.floor(t / 700) % 2) pool(g, x + 214, y + 3, 8, '#ff5fb0', 0.2, 3);
      },
      near(g) {
        for (const n of this.notes) { if (n.age > 2100 && Math.floor(n.age / 60) % 2) continue; const [x, y] = [Math.round(n.x), Math.round(n.y)]; const col = n.two ? '#3fe0e0' : '#ff74a8'; g.rect(x, y + 5, 3, 2, col); g.vline(x + 2, y, 6, col); if (n.two) { g.rect(x + 5, y + 5, 3, 2, col); g.vline(x + 7, y, 6, col); g.rect(x + 2, y, 6, 2, col); } else g.rect(x + 3, y, 2, 2, col); }
      },
    },
  };

  /** A scene that comes with its game (study/bounceTitle.js). */
  function addScene(id, scene) { SCENES[id] = scene; }

  function ringAt(g, cx, cy, r, color) {
    const n = Math.round(r * 5);
    for (let i = 0; i < n; i += 1) g.px(cx + Math.cos((i / n) * TAU) * r, cy + Math.sin((i / n) * TAU) * r, color);
  }

  // ---------------------------------------------------------------- the logo
  const LOGO_IN = 620;
  let sheenBuffer = null;
  /** The logo with a light passing over it. */
  function polished(img, t) {
    sheenBuffer ||= canvas(1, 1);
    if (sheenBuffer.width !== img.width || sheenBuffer.height !== img.height) { sheenBuffer.width = img.width; sheenBuffer.height = img.height; }
    const x = sheenBuffer.getContext('2d');
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, img.width, img.height);
    x.drawImage(img, 0, 0);
    const at = ((t % 5200) / 900) * (img.width + 90) - 60;
    if (at < img.width + 60) {
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = 'rgba(255,255,255,.42)';
      for (let j = 0; j < img.height; j += 1) { x.fillRect(Math.round(at - j * 0.6), j, 9, 1); x.fillRect(Math.round(at - j * 0.6) + 13, j, 3, 1); }
    }
    return sheenBuffer;
  }

  function drawLogo(g, img, x, y, t, spec) {
    if (!img) return;
    const u = still() ? 1 : clamp(t / LOGO_IN, 0, 1);
    // falls in, and bounces once
    const drop = u < 0.6 ? (1 - (u / 0.6) ** 2) * -120 : Math.sin(((u - 0.6) / 0.4) * Math.PI) * -9;
    if (spec.neon && !still() && t < 1500 && t > LOGO_IN && Math.floor(t / 55) % 3 === 0) g.x.globalAlpha = 0.45;
    const from = still() ? img : polished(img, t - LOGO_IN - 500 > 0 ? t - LOGO_IN - 500 : 5000);
    const slip = spec.glitch && !still() && t % 4300 < 240;
    if (!slip) g.x.drawImage(from, Math.round(x), Math.round(y + drop));
    else for (let j = 0; j < img.height; j += 6) g.x.drawImage(from, 0, j, img.width, 6, Math.round(x + (Math.random() < 0.45 ? rnd(-9, 9) : 0)), Math.round(y + drop + j), img.width, 6);
    g.x.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- a title on the screen
  /** id: the game. actor: Kip. audio: the sounds, or null to keep it silent. */
  function createTitle(id, { actor, audio = null }) {
    const def = Object.create(SCENES[id]);
    const names = TITLE[id];
    const fx = createFx();
    let t = 0;
    let cue = 0; // when the logo starts to fall; Infinity keeps it out
    def.setup();
    actor.costume({ headphones: Boolean(def.kip.headphones), bop: Boolean(def.kip.bop) });

    const kipAt = (o) => ({ x: def.kip.right ? o.rx + def.kip.right : def.kip.x, y: o.y + def.kip.y + (def.kip.floats && !still() ? Math.round(Math.sin(t / 760) * 2.4) : 0) });

    return {
      id,
      colors: def.colors,
      fx,
      get age() { return t; },
      /** The logo falls in now, stays away until then, or has been there all along. */
      logo(when) { cue = when === 'wait' ? Infinity : when === 'settled' ? t - LOGO_IN - 1600 : t; },
      actor,
      update(dt, screen) {
        t += dt;
        const o = anchors(screen, def.skyRight);
        def.update(still() ? 0 : dt, o, { actor, audio, fx, t });
        if (Math.floor((t - dt) / 9000) !== Math.floor(t / 9000)) actor.feel(['smile', 'wink', 'star', 'cheeky', 'happy'][Math.floor(rnd(0, 5))], 1800);
        def.eye = def.watch?.(o) || screen.pointer; // what he follows: something in the scene, or the pointer
        actor.lookAt(def.eye.x, def.eye.y);
        actor.update(dt);
        fx.update(dt);
      },
      draw(g, screen) {
        const o = anchors(screen, def.skyRight);
        const [sky, right, near] = names;
        g.rect(0, 0, o.W, o.H, def.fill || def.colors.edge);
        g.img(pic(sky), o.sx - SKY.x, o.y - SKY.y);
        def.sky?.(g, o, t);
        const frame = def.rightFrames ? 1 + (still() ? 0 : Math.floor(t / 80) % def.rightFrames) : '';
        g.img(pic(`${right}${frame}`), o.rx, o.y - SKY.y);
        def.right?.(g, o, t, actor);
        const at = kipAt(o);
        const inFront = !def.kip.right;
        if (!inFront) { def.behindKip?.(g, o, t, actor); actor.draw(g, at.x, at.y, def.kip); }
        g.img(pic(near), -SKY.x, o.y - SKY.y);
        const mark = pic(names.at(-1));
        if (mark && t >= cue) drawLogo(g, mark, o.W / 2 + def.logo.dx - mark.width / 2, def.logo.y + Math.round((o.H - 270) * 0.3), t - cue, def.logo);
        if (def.vessel) { def.vessel(g, at, t, false); actor.draw(g, at.x, at.y, def.kip); def.vessel(g, at, t, true); } else if (inFront) { g.x.globalAlpha = 0.5; g.ell(at.x, at.y, 34, 2, def.colors.edge); g.x.globalAlpha = 1; actor.draw(g, at.x, at.y, def.kip); }
        def.near?.(g, o, t);
        fx.draw(g, o.W, o.H);
      },
      /** True when x, y is on Kip. */
      onKip(x, y, screen) { const at = kipAt(anchors(screen, def.skyRight)); return Math.abs(x - at.x) < 44 && y < at.y + 2 && y > at.y - 74; },
      leave() { actor.costume({}); },
    };
  }

  // ---------------------------------------------------------------- a small still of a title, for the cabinets
  const stills = new Map();
  function smallTitle(id, w, h) {
    const names = TITLE[id];
    const key = `${id}|${w}`;
    if (stills.has(key)) return stills.get(key);
    const [sky, right, near] = names.map((n, i) => pic(i === 1 && SCENES[id].rightFrames ? `${n}1` : n));
    if (!sky || !right || !near) return null;
    const c = canvas(w, h);
    const x = c.getContext('2d');
    const k = h / 270;
    x.imageSmoothingEnabled = true;
    x.imageSmoothingQuality = 'high';
    x.setTransform(k, 0, 0, k, Math.round((w - 480 * k) / 2) - 480 * k * 0.06, 0);
    x.drawImage(sky, -SKY.x, -SKY.y);
    x.drawImage(right, 150, -SKY.y);
    x.drawImage(near, -SKY.x, -SKY.y);
    stills.set(key, c);
    return c;
  }

  const wanted = (id) => (SCENES[id]?.rightFrames ? TITLE[id].flatMap((n, i) => (i === 1 ? [1, 2, 3].map((q) => n + q) : [n])) : TITLE[id] || []);
  const api = { createTitle, addScene, smallTitle, titlePictures: wanted, titleColors: (id) => SCENES[id].colors };
  parts.titles = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
