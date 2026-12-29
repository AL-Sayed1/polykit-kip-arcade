// Kip Break Arcade: Kip as an actor. His drawing code is PolyKit's own (arcade/kip/); this gives him a place on the
// arcade's screen, a hop, eyes that follow things and a speech bubble. Without a canvas he keeps quiet and still.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { Kip, SCREEN, FLOOR, W: BOX_W } = parts.kipSprite;
  const { clamp } = parts.kipPixel;
  const { draw, width, wrap } = parts.text;

  // His glass has one channel here, his own face; `static` covers it while he has no signal.
  const CHANNELS = { CHANNELS: { kip: { name: 'KIP', label: 'Kip' } }, drawLabel() {} };
  const BUBBLE = { paper: '#fff6e0', ink: '#2b1712', edge: '#170d0a', shade: '#e6c9a3' };

  class Actor {
    constructor({ look = {}, canDraw = true } = {}) {
      this.kip = canDraw ? new Kip({ channels: CHANNELS }) : null;
      this.dress(look);
      this.lift = 0;
      this.v = 0;
      this.line = null;
      this.x = 0;
      this.y = 0;
      this.part = null; // a role he plays: { rest, paint(g, view), as: { his face: the role's } }
      this.away = false; // true while he stands somewhere else, so a scene behind a menu leaves him out
    }

    /** look: { shell, phosphorTheme, accessories }, as he is in PolyKit. */
    dress(look = {}) {
      this.look = look;
      this.kip?.dress({ shell: look.shell, phosphorTheme: look.phosphorTheme, accessories: look.accessories || {} });
    }

    /** What a scene adds to his own look: headphones when his ears are free, and a nod to the beat. */
    costume({ headphones = false, bop = false }) {
      if (!this.kip) return;
      this.dress(this.look);
      if (headphones && !this.kip.wear.ears) this.kip.wear = { ...this.kip.wear, ears: 'headphones' };
      this.kip.bop = bop;
    }

    /** He plays somebody: another set of faces lies over his own until play(null). act(face, ms) pulls one of them for a moment. */
    play(part) {
      if (part?.rest === this.part?.rest) return;
      this.part = part && { ...part, now: null, ms: 0 };
      if (!this.kip) return;
      this.kip.swap = 160; // a blink between the two
      this.own ||= this.kip.drawFace;
      this.kip.drawFace = part ? () => part.paint(this.kip.glassG, { ...this.kip.faceView(), name: this.part.now || this.part.rest }) : this.own;
    }

    act(face, ms = 1200) { if (this.part) Object.assign(this.part, { now: face, ms }); }

    /** In a role he feels what the role makes of it. */
    feel(face, ms) { if (this.part) this.act(this.part.as[face] || this.part.rest, ms); else this.kip?.feel(face, ms); }

    mood(face) { this.kip?.mood(face); }

    shake(v) { this.kip?.shake(v, v / 2); }

    static(ms) { if (this.kip) this.kip.noise = Math.max(this.kip.noise, ms); }

    /** Turns his eyes to a point on the screen. */
    lookAt(x, y) {
      if (!this.kip) return;
      const cx = this.x - BOX_W / 2 + SCREEN.x + SCREEN.w / 2;
      const cy = this.y - FLOOR + SCREEN.y + SCREEN.h / 2;
      this.kip.lookTo = [clamp((x - cx) / 60, -1, 1), clamp((y - cy) / 45, -1, 1)];
    }

    hop(v = 90) { if (this.lift <= 0) this.v = v; }

    /** hold: nothing else he has to say cuts this short. */
    say(text, ms = 3200, { hold = false } = {}) {
      if (this.line?.hold && !hold) return;
      this.line = { rows: wrap(text, 116), ms, age: 0, text, hold };
    }

    hush() { this.line = null; }

    update(dt) {
      const s = dt / 1000;
      if (this.v || this.lift > 0) {
        this.lift += this.v * s;
        this.v -= 420 * s;
        if (this.lift <= 0) { this.lift = 0; this.v = 0; this.shake(1.6); }
      }
      if (this.line && (this.line.age += dt) > this.line.ms) this.line = null;
      if (this.part?.now && (this.part.ms -= dt) <= 0) this.part.now = null;
      if (!this.kip) return;
      this.kip.talking = Boolean(this.line && this.line.age < Math.min(this.line.ms, this.line.text.length * 55));
      this.kip.update(dt);
    }

    /** x: his middle, y: the ground under his feet. o: { flip, legs, arms, side, dir } as in his own drawBody. */
    draw(g, x, y, o = {}) {
      this.x = x;
      this.y = y - this.lift;
      if (!this.kip || this.away) return;
      const ox = Math.round(x - BOX_W / 2);
      const oy = Math.round(y - FLOOR - this.lift);
      this.kip.drawScreen();
      const by = this.kip.drawBody(g, ox, oy, o);
      this.kip.blitScreen(g, ox, by, o.flip);
    }

    glow() { return this.kip ? this.kip.glow() : '#ffc45c'; }

    /** His words: at = { x, y } is the tail's tip, side 1 opens to the right. Over his head, or level with it (beside). at.from: nothing left of it. */
    drawBubble(g, at, W, side = 1, beside = false) {
      if (!this.line || this.away) return;
      const { rows } = this.line;
      const w = Math.max(...rows.map((r) => width(r))) + 12;
      const h = rows.length * 10 + 7;
      const x = clamp(beside ? (side > 0 ? at.x + 6 : at.x - w - 6) : side > 0 ? at.x - 8 : at.x - w + 8, at.from ?? 3, W - w - 3);
      const y = Math.max(3, beside ? at.y - (h >> 1) : at.y - h - 6);
      g.rr(x - 1, y - 1, w + 2, h + 3, 4, BUBBLE.edge);
      g.rr(x, y, w, h, 3, BUBBLE.paper);
      g.hline(x + 3, y + h - 1, w - 6, BUBBLE.shade);
      if (beside) {
        const root = side > 0 ? x : x + w - 1;
        for (let i = 0; i < 6; i += 1) { g.rect(root - side * i, at.y - (5 - i) / 2 - 1.5, 1, 7 - i, BUBBLE.edge); if (i < 4) g.rect(root - side * i, at.y - (5 - i) / 2 - 0.5, 1, 5 - i, BUBBLE.paper); }
      } else for (let i = 0; i < 6; i += 1) { g.rect(at.x - (5 - i) / 2 - 1.5, y + h - 1 + i, 7 - i, 1, BUBBLE.edge); if (i < 4) g.rect(at.x - (5 - i) / 2 - 0.5, y + h - 1 + i, 5 - i, 1, i ? BUBBLE.paper : BUBBLE.shade); }
      const shown = this.line.age / 24;
      let n = 0;
      rows.forEach((row, j) => {
        const cut = clamp(Math.floor(shown - n), 0, row.length);
        if (cut) draw(g, x + 6, y + 5 + j * 10, row.slice(0, cut), { color: BUBBLE.ink });
        n += row.length;
      });
    }
  }

  const api = { Actor };
  parts.actor = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
