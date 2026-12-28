// Bounce Back: what moves in its title (arcade/titles.js). A city without power, a tower of junk on the right, Kip on the
// roof on the left. Now and then the launcher drops a spark down the tower; what it touches works for a moment, and the
// city comes on block by block.
(function (root) {
  'use strict';
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { pool } = parts.fx;
  const { createSkyline } = parts.skyline;
  const { drawLarge } = parts.bounceView;

  const CITY_Y = 98; // the skyline stands lower here than in the game
  // The appliances in the tower from back to front, as the corner of their picture in the 480 x 270 view
  const TOWER = [['lava', 432, 122], ['speaker', 389, 88], ['mattress', 389, 30], ['toaster', 340, 84], ['record', 293, 120], ['kettle', 248, 144]];
  // Where the spark goes: what it touches, and the city block that comes on with it
  const WAY = [{ x: 411, y: 46 }, { x: 424, y: 56, on: 'mattress', block: 4, up: 18 }, { x: 372, y: 100, on: 'toaster', block: 3, up: 34 }, { x: 322, y: 138, on: 'record', block: 2, up: 26 }, { x: 279, y: 148, on: 'kettle', block: 1, up: 22 }, { x: 188, y: 179, on: 'box', block: 0, up: 30 }];
  const RIGHT = 150; // where the right layer starts in that view
  const HOP_MS = 430;
  const WORKS_MS = 900;
  const LIT_MS = 7600;

  const spot = (o, p) => [p.on === 'box' ? p.x : o.rx + p.x - RIGHT, o.y + p.y];

  parts.titles.addScene('bounce_back', {
    colors: { text: '#fff3c4', hot: '#ffb340', dim: '#7496ab', edge: '#040811', bar: '#304e67' },
    logo: { dx: -100, y: 4 },
    setup() {
      this.kip = { x: 112, y: 206, arms: 'hang' };
      this.skyline = createSkyline();
      this.works = new Map(); // appliance -> ms it still works
      this.spark = null; // { leg, age, trail }
      this.wait = 1700; // until the next spark, or until the city goes dark again
      this.lit = false;
      this.beat = null;
    },
    place(o) {
      const { leg, age } = this.spark;
      const [a, b] = [WAY[leg], WAY[leg + 1]];
      const [[x0, y0], [x1, y1]] = [spot(o, a), spot(o, b)];
      const u = clamp(age / HOP_MS, 0, 1);
      return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u * u - Math.sin(u * Math.PI) * b.up * (leg ? 1 : 0)];
    },
    /** He follows the spark on its way down. */
    watch(o) { if (!this.spark) return null; const [x, y] = this.place(o); return { x, y }; },
    touch(o, { actor, fx }) {
      const p = WAY[this.spark.leg + 1];
      const [x, y] = spot(o, p);
      this.works.set(p.on, WORKS_MS);
      this.skyline.power(p.block, 1);
      this.skyline.signs(p.block);
      fx.burst(x, y, 12, { colors: ['#fff3c4', '#ffb340', '#ee8130'], speed: 80, up: 30, gravity: 220, life: 460 });
      if (this.spark.leg < WAY.length - 2) { this.spark.leg += 1; this.spark.age = 0; return; }
      this.spark = null;
      this.lit = true;
      this.wait = LIT_MS;
      actor.feel('star', 1800);
      actor.hop(105);
    },
    update(dt, o, scene) {
      const { actor, audio } = scene;
      this.beat = audio?.beat?.() ?? null;
      for (const [id, left] of this.works) if (left - dt > 0) this.works.set(id, left - dt); else this.works.delete(id);
      if (this.spark) {
        this.spark.age += dt;
        this.spark.trail.push(this.place(o));
        if (this.spark.trail.length > 11) this.spark.trail.shift();
        if (this.spark.age >= HOP_MS) this.touch(o, scene);
      } else {
        this.wait -= dt;
        if (this.wait <= 0) {
          if (this.lit) { this.lit = false; this.wait = 2600; for (let i = 0; i < 5; i += 1) this.skyline.goDark(i); actor.feel('gasp', 900); } else { this.spark = { leg: 0, age: 0, trail: [] }; actor.feel('wow', 1500); }
        }
      }
      this.kip.arms = this.lit && this.works.has('box') ? 'up' : 'hang';
      this.skyline.update(dt);
    },
    sky(g, o) { this.skyline.draw(g, o.sx - 80, o.y + CITY_Y); },
    right(g, o, t) {
      const thump = this.lit && !still() && this.beat !== null && this.beat % 1 < 0.35;
      for (const [id, x, y] of TOWER) {
        const working = this.works.has(id) || (this.lit && (id === 'lava' || (id === 'speaker' && thump)));
        const [px, py] = [o.rx + x - RIGHT, o.y + y];
        if (working) pool(g, px + 32, py + 34, 42, id === 'lava' ? '#e06bb4' : '#ffd970', 0.07, 3);
        drawLarge(g, id, px, py, working);
      }
      g.img(pic('title/bounce_wires'), o.rx, o.y - 90);
      const [hx, hy] = [o.rx + 374 - RIGHT, o.y + 6];
      g.img(pic('title/bounce_horn'), hx, hy);
      if (!this.spark && !this.lit && this.wait < 700) { pool(g, hx + 38, hy + 41, still() ? 9 : 7 + (Math.floor(t / 60) % 3) * 2, '#ffb340', 0.2, 3); g.circ(hx + 37, hy + 40, 2, '#fff3c4'); }
    },
    near(g, o, t) {
      if (this.works.has('box')) pool(g, 188, o.y + 192, 22, '#ffd970', 0.12, 3);
      if (!this.spark) return;
      this.spark.trail.forEach(([x, y], i) => g.circ(x, y, i > 7 ? 2 : 1, i > 8 ? '#ffd970' : i > 4 ? '#ffb340' : '#ee8130'));
      const [x, y] = this.place(o);
      pool(g, x, y, 15, '#ffb340', 0.14, 3);
      const img = pic('bounce/spark');
      if (img) g.x.drawImage(img, (Math.floor(t / 40) % 4) * 19, 0, 19, 19, Math.round(x) - 9, Math.round(y) - 9, 19, 19);
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
