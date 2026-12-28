// Kiplings: one of them from close by. Its body is the one of the rooms, worked out again at three times the size with
// smooth edges, light from the window and a thin line around it; its eyes and mouth are painted large for this view.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { canvas, still, clamp } = parts.kipPixel;
  const { pic } = parts.images;
  const { shape, ink, bytes, SIZE, FOOT, REST } = parts.kiplingBody;
  const { tidy, poseKey } = parts.kiplingMotion;
  const { showing } = parts.kiplingGenes;

  const BY = 3;
  const N = SIZE * BY;
  const EYE = [27, 27]; // a cell of bigeyes: a row for each kind of eye, a column for each look
  const MOUTH = [36, 20];
  const LOOKS = ['own', 'shut', 'glad', 'wide'];
  const SAYS = ['own', 'open', 'tiny'];
  const CYCLOPS = 10;
  const THREE = 11;
  const PICTURES = ['kiplings/bigeyes', 'kiplings/bigmouths', 'kiplings/closeup'];

  /** Every pixel becomes three by three, and steps in an edge are rounded off (Scale3x). */
  function thrice(px, w) {
    const out = new Array(w * w * 9).fill('');
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= w ? '' : px[y * w + x]);
    for (let y = 0; y < w; y += 1) for (let x = 0; x < w; x += 1) {
      const [a, b, c, d, e, f, g, h, i] = [at(x - 1, y - 1), at(x, y - 1), at(x + 1, y - 1), at(x - 1, y), at(x, y), at(x + 1, y), at(x - 1, y + 1), at(x, y + 1), at(x + 1, y + 1)];
      if (!e && !b && !d && !f && !h) continue;
      const n = [e, e, e, e, e, e, e, e, e];
      if (d === b && b !== f && d !== h) n[0] = d;
      if ((d === b && b !== f && d !== h && e !== c) || (b === f && b !== d && f !== h && e !== a)) n[1] = b;
      if (b === f && b !== d && f !== h) n[2] = f;
      if ((d === b && b !== f && d !== h && e !== g) || (d === h && d !== b && h !== f && e !== a)) n[3] = d;
      if ((b === f && b !== d && f !== h && e !== i) || (h === f && d !== h && b !== f && e !== c)) n[5] = f;
      if (d === h && d !== b && h !== f) n[6] = d;
      if ((d === h && d !== b && h !== f && e !== i) || (h === f && d !== h && b !== f && e !== g)) n[7] = h;
      if (h === f && d !== h && b !== f) n[8] = f;
      n.forEach((k, j) => { out[(y * 3 + Math.floor(j / 3)) * w * 3 + x * 3 + (j % 3)] = k; });
    }
    return out;
  }
  const LIGHTER = { 1: '2', 2: '3', 3: '4', 4: '5', a: 'b', b: 'c', c: 'd', d: 'A' };
  const DARKER = { 2: '1', 3: '2', 4: '3', 5: '4', b: 'a', c: 'b', d: 'c', A: 'd' };

  function createCloseView() {
    const kept = new Map();
    /** Its body, large. The light comes from the upper left: a bright rim there, a dark one on the other side. */
    function body(k, pose) {
      const key = `${k.id}|${k.form ? `${k.form.age}${k.form.bulk}${k.form.shade}` : ''}|${k.wear?.head || ''}|${k.wear?.neck || ''}|${poseKey(pose)}`;
      let had = kept.get(key);
      if (had) { kept.delete(key); kept.set(key, had); return had; }
      const got = shape(k.genes, pose, { ...k.form, wear: k.wear, bare: true });
      const px = thrice(got.px, SIZE);
      const at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? '' : px[y * N + x]);
      const out = px.slice();
      for (let y = 0; y < N; y += 1) for (let x = 0; x < N; x += 1) {
        const c = px[y * N + x];
        if (!c) { for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, -2]]) if (at(x + i, y + j)) { out[y * N + x] = 'k'; break; } continue; }
        if (!at(x - 2, y - 1) || !at(x - 1, y - 2)) out[y * N + x] = LIGHTER[c] || c;
        else if (!at(x + 3, y + 1) || !at(x + 1, y + 4)) out[y * N + x] = DARKER[c] || c;
      }
      const s = showing(k.genes);
      const c = canvas(N, N);
      const g = c.getContext('2d');
      const image = g.createImageData(N, N);
      bytes(out, ink(s.colour, s.second, s.skin, k.form), image.data);
      g.putImageData(image, 0, 0);
      had = { c, face: got.face };
      kept.set(key, had);
      if (kept.size > 60) kept.delete(kept.keys().next().value);
      return had;
    }

    /**
     * Draws it with its feet at x, y. how: { to: where it looks, from its face; glad, shut, shock: 0 to 1; tickle: 0 to 1, how
     * hard it was just poked; hold: what its hands do }. Gives back where its face is.
     */
    function draw(g, k, x, y, t, how = {}) {
      const calm = still();
      const p = { ...REST, feet: [[0, 0], [0, 0]], hands: [[0, 0], [0, 0]], side: 1 };
      const { to, glad = 0, tickle = 0, asleep = false, eat = 0 } = how;
      p.squash = 1 + (calm ? 0 : Math.sin(t * 2.4) * 0.02) - tickle * 0.16 * Math.cos((1 - tickle) * 16);
      p.tail = calm ? 0 : Math.sin(t * (glad > 0.4 ? 13 : 2.2)) * (glad > 0.4 ? 3 : 1);
      p.ears = [Math.round(Math.sin(t * 1.4)), Math.round(Math.sin(t * 1.4))];
      if (tickle > 0.1) p.hands = [[3, -3], [-3, -3]];
      if (glad > 0.5) p.hands = [[-1, -3], [1, -3]];
      if (to && !asleep) { p.face = clamp(to.x / 22, -3, 3); p.nod = clamp(to.y / 30, -2, 2); }
      p.t = t;
      const pose = tidy(p);
      const { c, face } = body(k, pose);
      const [cx, cy] = [Math.round(x) - FOOT.x * BY, Math.round(y) - (FOOT.y + 1) * BY];
      g.x.globalAlpha = 0.4; g.ell(Math.round(x), Math.round(y), 44, 5, '#120b12'); g.x.globalAlpha = 1;
      g.img(c, cx, cy);
      const s = showing(k.genes);
      const [eyes, mouths] = [pic('kiplings/bigeyes'), pic('kiplings/bigmouths')];
      const [fx, fy] = [cx + face.x * BY + 1, cy + face.y * BY + 2];
      const one = s.eyes === CYCLOPS;
      const blink = !calm && (t * 0.9) % 3.7 < 0.13;
      const look = asleep || blink ? 1 : tickle > 0.35 || glad > 0.5 ? 2 : how.shock > 0.3 ? 3 : 0;
      const eye = (ex, ey, flip) => {
        if (!eyes) return;
        g.x.save();
        g.x.translate(Math.round(ex), Math.round(ey));
        if (flip) g.x.scale(-1, 1);
        g.x.drawImage(eyes, look * EYE[0], s.eyes * EYE[1], EYE[0], EYE[1], -Math.floor(EYE[0] / 2), -Math.floor(EYE[1] / 2), EYE[0], EYE[1]);
        g.x.restore();
      };
      const gap = face.gap * BY;
      if (glad > 0.2 || tickle > 0.2) for (const way of [-1, 1]) { g.x.globalAlpha = 0.55; g.ell(Math.round(fx + way * (gap + 11)), Math.round(fy + 12), 6, 3, '#ff8f86'); g.x.globalAlpha = 1; }
      if (one) eye(fx, fy - 2, false); else { eye(fx - gap, fy, false); eye(fx + gap, fy, true); }
      if (s.eyes === THREE) eye(fx, fy - 17, false);
      const say = eat > 0 ? (Math.floor(t * 9) % 2 ? 1 : 2) : tickle > 0.35 || glad > 0.75 ? 1 : asleep ? 2 : 0;
      if (mouths) g.x.drawImage(mouths, say * MOUTH[0], s.mouth * MOUTH[1], MOUTH[0], MOUTH[1], Math.round(fx - MOUTH[0] / 2), Math.round(fy + (one ? 14 : 9)), MOUTH[0], MOUTH[1]);
      return { x: fx, y: fy, top: cy + 20 };
    }
    return { draw, forget: () => kept.clear() };
  }

  const api = { createCloseView, thrice, PICTURES, EYE, MOUTH, LOOKS, SAYS };
  parts.kiplingCloseView = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
