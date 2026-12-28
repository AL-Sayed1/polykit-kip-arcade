// Kiplings: shows a room (world.js). Its painted wall, the sky behind its window, what stands in it, the earth with its
// tunnels, the light, and the player's hand. Kiplings are drawn from their genes and a pose (body.js, motion.js); the same
// pose is drawn once and kept.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still, clamp, G } = parts.kipPixel;
  const { pic } = parts.images;
  const { draw, width } = parts.text;
  const { pixels, SIZE, FOOT } = parts.kiplingBody;
  const { createMotion, poseKey } = parts.kiplingMotion;
  const { special, showing, LOOKS } = parts.kiplingGenes;
  const { FLOOR, DEEP } = parts.kiplingWorld;
  const { KINDS, ROOMS, ROOM_IDS, PAPERS, FLOORS, WEAR, WEAR_IDS } = parts.kiplingRooms;
  const { PARTS } = parts.kiplingParts;
  const LOOSE = ['scarf', 'cape']; // what looks different lying about than round a neck (parts.js, Loose)

  // How wide and high one state of each thing is in its strip (.art/kiplingsThings.px.js, .art/kiplingsWares.px.js)
  const CELL = {
    lamp: [22, 32], bell: [20, 20], shiny: [11, 11], cushion: [36, 18], radio: [32, 25], ball: [18, 18], tin: [24, 25], biscuit: [12, 11], box: [42, 34], curtains: [114, 98], feelings: [11, 11], hand: [15, 15],
    stove: [62, 58], kettle: [24, 22], pot: [30, 24], pumpkin: [24, 21], jam: [14, 17], spoon: [20, 9], sack: [32, 27],
    duck: [20, 18], lily: [34, 12], can: [28, 20], shell: [15, 12], wheel: [20, 32], pot_plant: [18, 17],
    block: [18, 18], robot: [22, 27], gear: [18, 18], lantern: [16, 25], spring: [34, 18], horn: [24, 18], clock: [20, 23],
    trunk: [54, 36], sofa: [72, 36], moon: [22, 22], teddy: [20, 23], quilt: [44, 13], globe: [22, 29], musicbox: [24, 26],
    drum: [32, 24], trumpet: [28, 15], spotlight: [26, 40], stool: [22, 21], mirrorball: [20, 20],
    soup: [18, 14], berry: [11, 12], plant: [20, 32], page: [14, 15], egg: [24, 30], nestlet: [34, 12],
  };
  const PLANTS = 4;
  const wallOf = (room) => (room === 'nest' ? 'wall' : `wall${room}`);
  const strips = (list) => list.map((n) => `kiplings/${n}`);
  const PICTURES = strips([...ROOM_IDS.map(wallOf), ...ROOM_IDS.map((id) => `paper${id}`), ...FLOORS.map((f) => f.picture), 'pool', 'dug', 'mound', 'skyday', 'skydusk', 'skynight', 'beam', ...Object.keys(CELL).filter((n) => n !== 'plant'), 'eggspots', ...Array.from({ length: PLANTS }, (_, i) => `plant${i}`)]);
  const FEELINGS = ['heart', 'bang', 'quest', 'sleep', 'note', 'sweat', 'cross', 'star', 'dots', 'food', 'shine'];
  const INK = { text: '#fff3da', hot: '#ffbe55', dim: '#d9c39c', edge: '#120b12', bar: '#45272a' };
  const DAY = [255, 255, 255];
  const DUSK = [226, 184, 190];
  const NIGHT = [110, 122, 186];
  const PANE = [[238, 240, 255]]; // the sky has its own light
  const SHUT = [124, 104, 138]; // the curtains are drawn by day
  const TUNNEL = [196, 178, 200];
  const LAMP = [[150, 120, 120], [206, 164, 130], [255, 226, 176]];
  const MOON = [[126, 132, 176], [176, 186, 224], [226, 232, 255]];
  const GLOW = [[150, 120, 110], [220, 176, 120], [255, 236, 180]];
  const CANDLE = LOOKS.top.indexOf('candle');
  const FLAME = LOOKS.tail.indexOf('flame');
  const KEEP = 420; // poses kept ready
  const PHOTO = { w: 200, h: 112 };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const css = (c) => `rgb(${c.map(Math.round).join()})`;
  const blend = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

  function createRoomView() {
    const motion = createMotion();
    const kept = new Map(); // a Kipling in one pose -> its picture
    const lamps = new Map(); // a pool of light -> its picture
    const ground = canvas(640, 70);
    const dark = canvas(8, 8);
    const walls = new Map(); // a room's wall in the colour it was given
    const seen = canvas(76, 76); // the piece of sky behind a window
    let shut = 0; // the curtains, 0 open to 1 closed
    const nearHand = { id: null, age: 0 };
    const shown = { room: null };

    /** A Kipling in one pose, as a picture. */
    function sprite(k, pose, glow) {
      const key = `${k.id}|${k.form ? `${k.form.age}${k.form.bulk}${k.form.shade}` : ''}|${k.wear?.head || ''}|${k.wear?.neck || ''}|${glow}|${poseKey(pose)}`;
      let had = kept.get(key);
      if (had) { kept.delete(key); kept.set(key, had); return had; }
      had = canvas(SIZE, SIZE);
      const x = had.getContext('2d');
      const image = x.createImageData(SIZE, SIZE);
      pixels(k.genes, pose, { glow, form: { ...k.form, wear: k.wear }, into: image.data });
      x.putImageData(image, 0, 0);
      kept.set(key, had);
      if (kept.size > KEEP) kept.delete(kept.keys().next().value);
      return had;
    }

    /** One state of a strip with its foot in the middle of the bottom at x, y. squash: 0 to 1, how hard it was just hit. */
    function cell(g, name, i, x, y, { squash = 0, lift = 0 } = {}) {
      const p = pic(`kiplings/${name}`);
      if (!p) return;
      const [w, h] = CELL[name];
      const by = squash > 0 && !still() ? Math.sin(squash * 9) * squash * 0.22 : 0;
      const [W, H] = [Math.round(w * (1 + by * 0.7)), Math.round(h * (1 - by))];
      g.x.drawImage(p, i * w, 0, w, h, Math.round(x - W / 2), Math.round(y + 1 - H - lift), W, H);
    }

    const SLEEPERS = (w, t) => w.kips.some((k) => !k.air && !k.held && Math.abs(k.x - t.x) < t.w / 2 && k.y < t.y - 2 && k.y > t.y - 14);
    const quarter = (turn) => ((Math.round(turn / (Math.PI / 4)) % 4) + 4) % 4;
    const beats = (w, a, n) => Math.floor(w.t * a) % n;
    // Which picture of its strip a thing shows just now: { i, name, up (lifted), down (lowered) }
    const SHOWS = {
      marble: (w, t) => ({ name: 'shiny', i: t.look }), find: (w, t) => ({ name: 'shiny', i: t.look }),
      lamp: (w, t) => ({ i: t.on ? 1 : 0 }), stove: (w, t) => ({ i: t.on ? 1 : 0 }), lantern: (w, t) => ({ i: t.on ? 1 : 0 }), moon: (w, t) => ({ i: t.on ? 1 : 0 }), spotlight: (w, t) => ({ i: t.on ? 1 : 0 }),
      bell: (w, t) => ({ i: t.busy > 0 ? 1 + (Math.floor(t.busy * 9) % 2) : 0 }), clock: (w, t) => ({ i: t.busy > 0 ? 1 + (Math.floor(t.busy * 14) % 2) : 0 }),
      cushion: (w, t) => ({ i: t.look === 2 ? 2 : SLEEPERS(w, t) ? 1 : 0 }),
      radio: (w, t) => ({ i: t.on ? 1 + beats(w, 4, 2) : 0, up: t.on && !still() && beats(w, 4, 2) ? 1 : 0 }),
      musicbox: (w, t) => ({ i: t.on ? 1 + beats(w, 3, 2) : 0 }),
      ball: (w, t) => ({ i: quarter(t.turn), down: 1 }), gear: (w, t) => ({ i: quarter(t.turn) % 2 }), mirrorball: (w, t) => ({ i: quarter(t.turn) % 3 }),
      tin: (w, t) => ({ i: t.busy > 0 ? 1 : 0 }), pot: (w, t) => ({ i: t.busy > 0 ? 1 : 0 }), biscuit: (w, t) => ({ i: Math.min(2, t.look), down: 1 }),
      wheel: (w, t) => ({ i: t.busy > 0 && !still() ? Math.floor(w.t * (3 + t.busy * 4)) % 4 : 0 }), globe: (w, t) => ({ i: t.busy > 0 && !still() ? Math.floor(w.t * (2 + t.busy * 3)) % 4 : 0 }),
      robot: (w, t) => ({ i: t.busy > 0 && !t.held ? 1 + beats(w, 5, 2) : 0 }),
      plant: (w, t) => ({ name: `plant${(t.sort || 0) % PLANTS}`, i: t.look, down: 1 }),
      nestlet: () => ({ i: 0 }),
    };
    /** Clothes that lie about are painted from the same rows as those that are worn. */
    function garment(g, id, x, y) {
      const spot = WEAR[id].at;
      const list = WEAR_IDS.filter((o) => WEAR[o].at === spot);
      const rows = PARTS.Loose[LOOSE.indexOf(id)] || (spot === 'head' ? PARTS.Hat : PARTS.Neck)?.[list.indexOf(id)];
      if (!rows) return;
      const key = `wear|${id}`;
      let c = lamps.get(key);
      if (!c) {
        const wide = Math.max(...rows.map((q) => q.length));
        c = canvas(wide + 2, rows.length + 2);
        const pen = c.getContext('2d');
        const at = (i, j) => { const q = rows[j]?.[i]; return q && q !== '.' && q !== ' ' ? q : null; };
        for (let j = -1; j <= rows.length; j += 1) for (let i = -1; i <= wide; i += 1) { const q = at(i, j); const col = q ? parts.kiplingBody.FIXED[q] || INK.edge : at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1) ? INK.edge : null; if (col) { pen.fillStyle = col; pen.fillRect(i + 1, j + 1, 1, 1); } }
        lamps.set(key, c);
      }
      g.img(c, Math.round(x - c.width / 2), Math.round(y - c.height + 1));
    }
    function thing(g, w, t, x, y) {
      const o = { squash: t.squash };
      if (t.kind === 'bed') return; // it is part of the wall
      if (t.kind === 'hat') { garment(g, t.wear, x, y); return; }
      if (t.kind === 'egg') { egg(g, w, t, x, y); return; }
      if (t.hides) { const who = w.kips.find((k) => k.inside === t); const walks = who && w.t - (t.walks || -9) < 0.1; cell(g, t.kind, who ? 1 : 0, x + (who && !walks && Math.sin(w.t * 3) > 0.94 ? 1 : 0), y, { squash: t.squash, lift: walks ? Math.round(Math.abs(Math.sin(w.t * 11)) * 3) : 0 }); return; }
      const how = SHOWS[t.kind]?.(w, t) || (t.bites || t.looks ? { i: t.look } : { i: t.busy > 0 || t.squash > 0.5 ? 1 : 0 });
      const float = t.floats && t.rest && w.inWater(t.x) && t.y > FLOOR - 6 && !t.held ? 5 + (still() ? 0 : Math.round(Math.sin(w.t * 1.7 + t.z))) : 0;
      cell(g, how.name || t.kind, Math.min(how.i, (t.states || 9) - 1), x, y + (how.down || 0) + float, { squash: t.squash, lift: how.up || 0 });
    }

    /** An egg in its straw. t.shell: { hue, state }: its speckles have the colour of the deck that laid it. */
    function egg(g, w, t, x, y) {
      cell(g, 'nestlet', 0, x, y + 2);
      const { hue, state } = t.shell || { hue: 40, state: 0 };
      const stirs = state === 1 && !still() && w.t % 2.4 < 0.5 ? Math.round(Math.sin(w.t * 40)) : 0;
      const c = shell(hue, state);
      if (c) g.img(c, Math.round(x - c.width / 2) + stirs, Math.round(y - 2 - c.height));
    }
    /** One state of an egg, speckled in one colour. */
    function shell(hue, state, name = 'egg') {
      const key = `${name}|${hue}|${state}`;
      if (lamps.has(key)) return lamps.get(key);
      const p = pic(`kiplings/${name}`);
      const spots = pic(`kiplings/${name}spots`);
      if (!p || !spots) return null;
      const wide = p.width / 4;
      const [c, d] = [canvas(wide, p.height), canvas(wide, p.height)];
      const [x, q] = [c.getContext('2d'), d.getContext('2d')];
      x.drawImage(p, -state * wide, 0);
      q.drawImage(spots, -state * wide, 0);
      q.globalCompositeOperation = 'source-atop';
      q.globalAlpha = 0.82;
      q.fillStyle = `hsl(${hue} 72% 52%)`;
      q.fillRect(0, 0, wide, p.height);
      x.drawImage(d, 0, 0);
      lamps.set(key, c);
      return c;
    }
    /** Where the hand can see it: the shadow of whatever is off the ground. */
    function shadow(g, w, o, half, ox, oy) {
      if (o.climbs || o.inside || o.rides || o.by || o.pile) return;
      const y = o.held || o.air || o.rest === false ? w.under(o, o.x, o.y).y : o.y;
      const far = clamp(1 - (y - o.y) / 130, 0.35, 1);
      g.x.globalAlpha = 0.34 * far;
      g.ell(o.x + ox, y + oy, Math.round(half * far), 1, INK.edge);
      g.x.globalAlpha = 1;
    }

    function kip(g, w, k, view) {
      if (k.inside) return;
      const { pose, lift, shift, glow } = view.get(k.id);
      k.lift = lift;
      // whoever hangs from the hand turns about the place it is held by
      const swing = k.held ? pose.turn : 0;
      const dx = Math.round(Math.sin(swing) * -k.h * 0.4) + shift;
      g.x.drawImage(sprite(k, pose, glow), Math.round(k.x) - FOOT.x + dx + view.ox, Math.round(k.y) - FOOT.y - 1 - lift + view.oy);
      // a card nobody won yet is held up over the head, until it is won
      if (k.page && !k.asleep) cell(g, 'page', 0, Math.round(k.x) + dx + view.ox, Math.round(k.y) - Math.round(k.h) - lift + view.oy + (still() ? 0 : Math.round(Math.sin(w.t * 1.7 + k.z) * 0.8)));
    }

    // ---------------------------------------------------------------- the earth
    function earth(g, w, view) {
      const [ox, oy] = [view.ox - 80, view.oy + 200];
      const whole = pic(`kiplings/${FLOORS[w.floor || 0].picture}`) || pic('kiplings/ground');
      if (!whole) return;
      if (!w.tunnels.length) { g.img(whole, ox, oy); return; }
      const x = ground.getContext('2d');
      x.globalCompositeOperation = 'source-over';
      x.clearRect(0, 0, 640, 70);
      x.drawImage(whole, 0, 0);
      x.globalCompositeOperation = 'destination-out';
      for (const s of w.tunnels) for (let i = Math.round(s.x0); i < s.x1; i += 1) { const [top, end] = roof(s, i); if (end > top) x.fillRect(80 + i, top, 1, end - top); }
      for (const h of w.holes) { const deep = Math.round(42 * h.open); for (let j = 0; j < deep; j += 1) { const half = Math.round((14 + Math.sin(j / 3 + h.x)) * Math.min(1, h.open * 1.3)); x.fillRect(Math.round(80 + h.x - half), j, half * 2, 1); } }
      x.globalCompositeOperation = 'source-over';
      g.img(ground, ox, oy);
      const heap = pic('kiplings/mound');
      if (heap) for (const h of w.holes) if (h.open > 0.5) for (const way of [-1, 1]) g.img(heap, view.ox + h.x + way * 22 - 11, view.oy + 194 + Math.round((1 - h.open) * 6));
    }
    /** Where a tunnel begins and ends at x, in the ground's picture. */
    function roof(s, i) {
      const round = Math.max(0, 9 - Math.min(i - s.x0, s.x1 - i));
      const low = s.closing * 32;
      return [22 + Math.round(Math.sin(i / 4) * 1.2 + round + low), 54 + Math.round(Math.sin(i / 6) - round * 0.6)];
    }

    // ---------------------------------------------------------------- light
    /** A round pool of light in steps, their edges broken up. */
    function pool(r, colours, id) {
      const key = `${id}|${r}`;
      let c = lamps.get(key);
      if (c) return c;
      c = canvas(r * 2, r * 2);
      const x = c.getContext('2d');
      for (let j = 0; j < r * 2; j += 1) for (let i = 0; i < r * 2; i += 1) {
        const v = (1 - Math.hypot(i - r + 0.5, j - r + 0.5) / r) * colours.length;
        if (v <= 0) continue;
        const n = Math.min(colours.length, Math.floor(v + (BAYER[(j & 3) * 4 + (i & 3)] / 16) * 0.5 + 0.3));
        if (!n) continue;
        x.fillStyle = css(colours[n - 1]);
        x.fillRect(i, j, 1, 1);
      }
      if (lamps.size > 60) lamps.delete(lamps.keys().next().value);
      lamps.set(key, c);
      return c;
    }
    function light(g, w, view, { W, H }) {
      const sky = w.sky();
      const day = sky > 0.5 ? blend(DUSK, DAY, (sky - 0.5) * 2) : blend(NIGHT, DUSK, sky * 2);
      const out = blend(NIGHT, day, 1 - (1 - ROOMS[w.room].dim) * 0.5); // a dark room stays a little dark at noon
      const all = blend(out, SHUT.map((v, i) => Math.min(v, out[i])), shut);
      if (Math.min(...all) > 250 && !w.tunnels.length) return;
      if (dark.width !== W || dark.height !== H) { dark.width = W; dark.height = H; }
      const x = dark.getContext('2d');
      x.globalCompositeOperation = 'source-over';
      x.fillStyle = css(all);
      x.fillRect(0, 0, W, H);
      const { ox, oy } = view;
      x.fillStyle = css(TUNNEL.map((v, i) => Math.min(v, all[i])));
      for (const s of w.tunnels) for (let i = Math.round(s.x0); i < s.x1; i += 1) { const [top, end] = roof(s, i); if (end > top) x.fillRect(ox + i, oy + 200 + top, 1, end - top); }
      x.globalCompositeOperation = 'lighten';
      const put = (px, py, r, colours, id) => x.drawImage(pool(r, colours, id), Math.round(px - r + ox), Math.round(py - r + oy));
      if (shut < 0.5) put(w.WINDOW.x, w.WINDOW.y, w.WINDOW.r, PANE, 'pane');
      const flick = still() ? 0 : Math.round(Math.sin(w.t * 9) + Math.sin(w.t * 5.3)) * 2;
      for (const t of w.things) {
        if (t.does === 'light' && t.on && !t.gone) put(t.x, t.y - Math.min(18, t.h * 0.6), t.kind === 'spotlight' ? 112 : t.kind === 'stove' ? 74 : t.kind === 'lantern' ? 70 : 92, t.kind === 'moon' ? MOON : LAMP, t.kind === 'moon' ? 'moon' : 'lamp');
        if (t.kind === 'radio' && t.on) put(t.x + 7, t.y - 13, 24, LAMP.slice(0, 2), 'dial');
        if (t.kind === 'mirrorball' && !still()) for (let i = 0; i < 6; i += 1) { const a = w.t * 0.5 + (i * Math.PI) / 3; put(t.x + Math.cos(a) * 90, t.y - 40 + Math.sin(a) * 34, 6, LAMP.slice(1), 'fleck'); }
      }
      for (const k of w.kips) {
        if (k.inside) continue;
        if (k.glow > 0.15) put(k.x, k.y - k.h / 2, 20 + Math.round(k.glow * 11) * 4, GLOW, 'glow');
        const s = showing(k.genes);
        if (s.top === CANDLE) put(k.x, k.y - k.h - 8, 30 + flick, GLOW, 'candle');
        if (s.tail === FLAME) put(k.x - k.side * k.w * 0.6, k.y - 10, 24 + flick, GLOW, 'candle');
      }
      g.x.globalCompositeOperation = 'multiply';
      g.x.drawImage(dark, 0, 0);
      g.x.globalCompositeOperation = 'source-over';
    }

    /** The sky, painted round the nest's window: behind any other one the same piece of it is shown. */
    function sky(g, w, view) {
      const v = w.sky();
      const { x: wx, y: wy } = w.WINDOW;
      const home = w.room === 'nest';
      const to = home ? g.x : seen.getContext('2d');
      const [dx, dy] = home ? [view.ox - 80, view.oy - 90] : [-(80 + 240 - 38), -(90 + 84 - 38)];
      const at = (name, a) => { const p = pic(`kiplings/${name}`); if (!p || a <= 0) return; to.globalAlpha = Math.min(1, a); to.drawImage(p, dx, dy); to.globalAlpha = 1; };
      at('skynight', v < 0.5 ? 1 : 0);
      at('skydusk', v < 0.5 ? v * 2 : 1);
      at('skyday', v > 0.5 ? (v - 0.5) * 2 : 0);
      const [px, py] = [view.ox + wx, view.oy + wy];
      if (!home) g.img(seen, px - 38, py - 38);
      // a few stars go on and off, and now and then one falls
      if (v < 0.35 && !still()) {
        for (const [i, [x, y]] of [[-18, -18], [11, -26], [22, -4], [-12, 4]].entries()) if ((Math.floor(w.t * 3) + i * 5) % 13 === 0) { g.hline(px + x - 1, py + y, 3, '#ffffff'); g.vline(px + x, py + y - 1, 3, '#ffffff'); }
        const u = (w.t % 23) / 0.7;
        if (u < 1) for (let i = 0; i < 8; i += 1) g.px(px + 28 - u * 60 + i * 1.5, py - 28 + u * 26 - i * 0.65, i < 2 ? '#ffffff' : '#a8b8f0');
      }
    }

    /** The painted wall, in the colour the player chose: the colour goes over it, its light and dark stay. */
    function wall(w) {
      const plain = pic(`kiplings/${wallOf(w.room)}`);
      const hue = PAPERS[w.wall || 0]?.color;
      const mask = hue && pic(`kiplings/paper${w.room}`);
      if (!plain || !mask) return plain;
      const key = `${w.room}|${w.wall}`;
      let c = walls.get(key);
      if (c) return c;
      c = canvas(plain.width, plain.height);
      const x = c.getContext('2d');
      x.drawImage(plain, 0, 0);
      const cover = canvas(plain.width, plain.height);
      const y = cover.getContext('2d');
      y.drawImage(plain, 0, 0);
      y.globalCompositeOperation = 'color';
      y.fillStyle = hue;
      y.fillRect(0, 0, plain.width, plain.height);
      y.globalCompositeOperation = 'screen'; // the walls are dark by nature: a little of the paint's own light, or all of them look alike
      y.globalAlpha = 0.2;
      y.fillRect(0, 0, plain.width, plain.height);
      y.globalAlpha = 1;
      y.globalCompositeOperation = 'destination-in';
      y.drawImage(mask, 0, 0);
      x.globalAlpha = 0.86;
      x.drawImage(cover, 0, 0);
      if (walls.size > 5) walls.delete(walls.keys().next().value);
      walls.set(key, c);
      return c;
    }

    // ---------------------------------------------------------------- the pond's water
    const POOL = { x: 256, y: 194, w: 174, h: 46 };
    const FALL = { x0: 405, x1: 421, y0: 36, y1: 200 };
    /** The water lies over whoever wades in it, and lights run across it. */
    function water(g, w, view) {
      if (!w.water) return;
      const { ox, oy } = view;
      const t = still() ? 0 : w.t;
      const { x0, x1 } = w.water;
      g.x.globalAlpha = 0.62;
      g.rect(ox + x0 + 3, oy + 203, x1 - x0 - 6, 5, '#2f7f9c');
      g.x.globalAlpha = 1;
      for (let i = 0; i < 9; i += 1) { const u = (i * 37 + t * (5 + (i % 3) * 2)) % (x1 - x0 - 30); const long = 5 + (i * 5) % 9; g.hline(ox + x0 + 12 + u, oy + 203 + (i * 3) % 6, long, i % 3 ? '#6fc3d0' : '#c8f0ec'); }
      // what falls into it at the far end
      for (let i = 0; i < 26; i += 1) { const x = FALL.x0 + 1 + (i * 7) % (FALL.x1 - FALL.x0 - 2); const y = FALL.y0 + ((i * 53 + t * 105) % (FALL.y1 - FALL.y0)); g.vline(ox + x, oy + y, 3 + (i % 4), i % 3 ? '#a6e2ea' : '#eefcfa'); }
      for (let i = 0; i < 7; i += 1) { const u = still() ? i % 2 : Math.floor(t * 7 + i * 1.7) % 3; g.rect(ox + FALL.x0 - 3 + i * 3, oy + FALL.y1 - u, 3, 2, i % 2 ? '#eefcfa' : '#bfe9ea'); }
    }

    // ---------------------------------------------------------------- over their heads
    function feelings(g, w, view) {
      const p = pic('kiplings/feelings');
      if (!p) return;
      const icon = (name, x, y) => g.x.drawImage(p, FEELINGS.indexOf(name) * 11, 0, 11, 11, Math.round(x - 5), Math.round(y), 11, 11);
      for (const k of w.kips) {
        const q = view.get(k.id);
        const top = view.oy + k.y - k.h * (1 + k.puff * 0.3) - (k.inside ? 6 : 17) - (q?.lift || 0);
        const x = view.ox + k.x;
        if (k.feel) { const u = k.feel.t / k.feel.len; const pop = still() ? 0 : Math.round(Math.max(0, 1 - u * 7) * -4 + Math.sin(u * Math.PI) * 3); if (u < 0.86 || Math.floor(k.feel.t * 16) % 2) icon(k.feel.icon, x, top - pop); } else if (k.asleep && !k.held) { const u = (w.t * 0.5 + k.z) % 1; if (u < 0.75) icon('sleep', x + 8 + Math.round(u * 5), top + 6 - Math.round(u * 9)); }
      }
    }

    /** The name of whoever the hand is over, with a star when something about it is rare. */
    function nameTag(g, w, view, dt, screen) {
      const k = w.kip(w.hand.over);
      if (!k || k.inside) { nearHand.id = null; nearHand.age = 0; return; }
      if (nearHand.id !== k.id) { nearHand.id = k.id; nearHand.age = 0; }
      nearHand.age += dt;
      if (nearHand.age < 0.35) return;
      const rare = special(k.genes)[0];
      const label = k.name.toUpperCase();
      const wide = width(label) + (rare ? 11 : 0);
      const x = clamp(Math.round(view.ox + k.x - wide / 2), 6, screen.W - wide - 6);
      const y = Math.min(screen.H - 12, Math.round(view.oy + k.y + 6));
      g.rr(x - 5, y - 3, wide + 10, 13, 3, INK.edge);
      g.rr(x - 4, y - 2, wide + 8, 11, 2, INK.bar);
      if (rare) { const c = rare.tier === 'x' ? '#ffffff' : INK.hot; g.grid(x, y - 1, '...#...\n..###..\n#######\n.#####.\n.##.##.\n.#...#.', { '#': c }); }
      draw(g, x + (rare ? 11 : 0), y, label, { color: rare ? INK.hot : INK.text });
    }

    /** The hand outside of a room, with its fingers at x, y of the screen. */
    function grip(g, x, y, pose) {
      const p = pic('kiplings/hand');
      if (p) g.x.drawImage(p, pose === 'press' ? 30 : 0, 0, 15, 15, Math.round(x - 6), Math.round(y - 4), 15, 15);
    }

    /** pose: how it looks ('open', 'press' or 'stroke'), or null for none. */
    function hand(g, w, screen, pose) {
      const p = pic('kiplings/hand');
      const h = w.hand;
      if (!p || !h.here || !pose) return;
      const view = { ox: Math.round((screen.W - 480) / 2), oy: screen.H - 270 };
      const i = h.holds ? 2 : pose === 'stroke' ? 1 : pose === 'press' ? 2 : 0;
      const nudge = pose === 'stroke' && !still() ? Math.round(Math.sin(w.t * 14)) : 0;
      g.x.drawImage(p, i * 15, 0, 15, 15, Math.round(view.ox + h.x - 6) + nudge, Math.round(view.oy + h.y - (h.holds ? 8 : 4)), 15, 15);
    }

    /** Draws everything but the hand. dt in seconds. beat: the tune's, while the radio plays. */
    function paint(g, w, screen, { dt, beat = null, fx = null, names = true }) {
      const { W, H } = screen;
      shown.room !== w.room && Object.assign(shown, { room: w.room }) && (shut = w.curtain ? 1 : 0);
      const view = new Map(w.kips.map((k) => [k.id, motion.pose(k, w, dt, { beat, calm: still() })]));
      Object.assign(view, { ox: Math.round((W - 480) / 2), oy: H - 270 });
      const { ox, oy } = view;
      shut += clamp((w.curtain ? 1 : 0) - shut, -dt * 4, dt * 4);
      g.rect(0, 0, W, H, INK.edge);
      sky(g, w, view);
      g.img(wall(w), ox - 80, oy - 90);
      const { WINDOW } = w;
      const beam = (0.05 + w.sky() * 0.15) * (1 - shut);
      if (beam > 0.02) { g.x.globalAlpha = beam; g.img(pic('kiplings/beam'), ox + WINDOW.x - 44, oy + WINDOW.y); g.x.globalAlpha = 1; }
      const cloth = WINDOW.curtains && pic('kiplings/curtains');
      if (cloth) g.x.drawImage(cloth, Math.round(shut * 2) * 114, 0, 114, 98, ox + WINDOW.x - 57, oy + WINDOW.y - 49, 114, 98);

      // what is underground is behind the earth, which is cut open where it was dug
      const low = (o) => o.y > FLOOR + 3 && !o.held;
      const things = (list) => { for (const t of list) thing(g, w, t, t.x + ox, t.y + oy); };
      const byDepth = (a, b) => a.z - b.z;
      const free = w.things.filter((t) => !t.by && !t.held);
      const kips = w.kips.filter((k) => !k.held).sort((a, b) => a.z - b.z);
      const carried = (k) => { const t = w.thing(k.carries); if (t && t.by === k.id) thing(g, w, t, t.x + ox, t.y - (view.get(k.id)?.lift || 0) + oy); };
      if (w.tunnels.length) {
        g.img(pic('kiplings/dug'), ox - 80, oy + 200);
        things(free.filter(low));
        for (const k of kips.filter(low)) { kip(g, w, k, view); carried(k); }
      }
      earth(g, w, view);
      if (w.water) g.img(pic('kiplings/pool'), ox + POOL.x, oy + POOL.y);
      for (const t of free) if (!low(t) && t.kind !== 'bed' && !(w.inWater(t.x) && t.y > FLOOR - 4)) shadow(g, w, t, t.w * 0.45, ox, oy);
      for (const k of kips) if (!low(k)) shadow(g, w, k, k.w * 0.42, ox, oy);
      things(free.filter((t) => !low(t)).sort((a, b) => byDepth(a, b) || a.y - b.y));
      // whoever wades stands lower, and the water comes up to its middle
      const all = kips.filter((o) => !low(o)).sort((a, b) => (a.rides ? 1 : 0) - (b.rides ? 1 : 0) || byDepth(a, b));
      const wet = (k) => w.inWater(k.x) && k.y > FLOOR - 1 && !k.air && !k.rides;
      for (const k of all.filter(wet)) { kip(g, w, k, { ...view, get: (id) => { const v = view.get(id); return { ...v, lift: v.lift - 6 }; }, ox, oy }); carried(k); }
      water(g, w, view);
      for (const k of all.filter((o) => !wet(o))) { kip(g, w, k, view); carried(k); }
      const grabbed = w.kip(w.hand.holds) || w.thing(w.hand.holds);
      if (grabbed) {
        shadow(g, w, { ...grabbed, air: true, held: false }, grabbed.w * 0.42, ox, oy);
        if (grabbed.genes) { kip(g, w, grabbed, view); carried(grabbed); } else thing(g, w, grabbed, grabbed.x + ox, grabbed.y + oy);
      }
      light(g, w, view, screen);
      fx?.draw(g, W, H);
      feelings(g, w, view);
      if (names) nameTag(g, w, view, dt, screen);
    }

    /** One thing by itself, with its foot at x, y: for the shop and wherever else it is only shown. */
    const NOBODY = { t: 0, kips: [], hand: {}, inWater: () => false };
    const ware = (g, t, x, y) => thing(g, NOBODY, { look: 0, busy: 0, squash: 0, turn: 0, z: 0, x: 0, y: FLOOR, ...KINDS[t.kind], ...t }, x, y);

    /** The photo of a moment (moments.js, snap), painted again from who and what was there. Always the same picture. */
    const album = new WeakMap();
    let dark2 = null; // a view of its own, so that nobody who is on a photo is moved by it
    function photo(shot) {
      let c = album.get(shot);
      if (c) return c;
      c = canvas(PHOTO.w, PHOTO.h);
      album.set(shot, c);
      const w = parts.kiplingWorld.createWorld({ r: parts.kiplingWorld.dice(1), kiplings: [], clock: shot.clock, room: shot.room, things: [] });
      Object.assign(w, { t: shot.t, curtain: shot.curtain, wall: shot.wall, floor: shot.floor });
      w.holes = shot.holes.map((h) => ({ ...h })); w.tunnels = shot.tunnels.map((o) => ({ ...o }));
      const ids = new Map();
      for (const t of shot.things) { const o = w.addThing(t.kind, t.x, t.y, { ...t }); ids.set(t.id, o); Object.assign(o, t, { rest: true, squash: 0 }); }
      for (const k of shot.kips) { const o = w.addKip(k, k.x, k.y); Object.assign(o, { ...k, act: k.act || null, inside: ids.get(k.inside) || null }); }
      dark2 ||= createRoomView();
      const all = canvas(480, 270);
      dark2.paint(new G(all.getContext('2d')), w, { W: 480, H: 270 }, { dt: 0, names: false });
      dark2.forget();
      c.getContext('2d').drawImage(all, -clamp(Math.round(shot.x - PHOTO.w / 2), 0, 480 - PHOTO.w), -clamp(Math.round(shot.y - PHOTO.h * 0.55), 0, 270 - PHOTO.h));
      return c;
    }

    return { paint, hand, grip, sprite, cell, wall, garment, shell, ware, photo, motion, forget: () => { kept.clear(); motion.forget(); } };
  }

  // ---------------------------------------------------------------- the cabinet's screen in the hall
  const SMALL_MS = 3400; // how long each one takes to walk across it
  let small = null;
  function smallRoom(w, h, t) {
    const wall = pic('kiplings/wall');
    const ground = pic('kiplings/ground');
    if (!wall || !ground) return null;
    small ||= { c: canvas(w, h), dab: canvas(SIZE, SIZE), cast: parts.kiplingGenes.strangers(parts.kiplingWorld.dice(20), 6), at: -1 };
    const at = Math.floor(t / 90);
    if (small.at === at) return small.c;
    small.at = at;
    const x = small.c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.fillStyle = '#79b4e0';
    x.fillRect(0, 0, w, h);
    x.drawImage(wall, 80 + 118, 90 + 202 - (h - 8), w, h, 0, 0, w, h);
    x.drawImage(ground, 80 + 118, 0, w, 14, 0, h - 9, w, 14);
    // two of them come by, one after the other
    for (const [late, last] of [[0, 0], [0.5, 3]]) {
      const n = Math.floor(t / SMALL_MS + late);
      const u = (t / SMALL_MS + late) % 1;
      const step = still() ? 0 : t / 130 + last;
      const up = Math.abs(Math.sin(step));
      const x0 = still() ? w * (0.3 + late * 0.8) : u * (w + 60) - 30;
      dab(x, small.dab, small.cast[(n + last) % small.cast.length].genes, { squash: 0.92 + up * 0.14, side: 1, face: 2, tail: Math.round(Math.sin(step)), ears: [-1, -1].map((v) => v + Math.round(1 - up)), t: t / 1000 }, x0, h - 8 - Math.round(up * 4));
    }
    return small.c;
  }
  /** One Kipling, painted with its feet at x, y. */
  function dab(ctx, spare, genes, pose, x, y) {
    const d = spare.getContext('2d');
    const image = d.createImageData(SIZE, SIZE);
    pixels(genes, { feet: [[0, 0], [0, 0]], hands: [[0, 0], [0, 0]], ...pose }, { into: image.data });
    d.putImageData(image, 0, 0);
    ctx.drawImage(spare, Math.round(x) - FOOT.x, Math.round(y) - FOOT.y);
  }

  /**
   * Some of them standing about in a menu: list is [{ genes, x, y }]. They breathe, blink and look at `to` ({ x, y }); with
   * glad they hop up and down for joy.
   */
  let spare = null;
  function standing(g, list, t, { to = null, glad = false } = {}) {
    spare ||= canvas(SIZE, SIZE);
    list.forEach(({ genes, x, y }, i) => {
      const s = t / 1000 + i * 1.7;
      const hop = glad && !still() ? Math.abs(Math.sin(s * 6.5)) : 0;
      const look = to ? Math.max(-3, Math.min(3, Math.round((to.x - x) / 30))) : 0;
      const calm = still() ? 0 : Math.sin(s * 2.4);
      g.x.globalAlpha = 0.45; g.ell(x, y, 11 - Math.round(hop * 3), 2, '#05040f'); g.x.globalAlpha = 1;
      dab(g.x, spare, genes, { squash: glad ? 0.9 + hop * 0.16 : 1 + Math.round(calm) * 0.03, side: look < 0 ? -1 : 1, face: look, nod: to && to.y < y - 60 ? -1 : 0, tail: Math.round(calm), eyes: glad ? 'glad' : s % 4.3 < 0.14 ? 'shut' : 'own', hands: glad ? [[-1, -Math.round(hop * 7)], [1, -Math.round(hop * 7)]] : [[0, 0], [0, 0]], t: Math.floor(s * 8) / 8 }, x, y - Math.round(hop * 6));
    });
  }

  const api = { createRoomView, smallRoom, standing, PICTURES, CELL, PHOTO, INK, DEEP };
  parts.kiplingRoomView = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
