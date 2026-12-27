// Planet Jam: the eleven bodies. Each is a ball lit from the top left whose surface turns under the light, painted once
// for every 10 degrees; the faces are a sheet of their own, so they stay upright and sharp while a planet rolls.
const BODY_R = [7, 9, 11, 14, 17, 20, 24, 28, 34, 41, 49]; // the same radii as PLANETS in arcade/catalog.js
const ICON = 29; // cells of the small pictures for the order ring
const ICON_R = [3, 4, 4, 5, 6, 7, 8, 9, 9, 12, 13];
const TURNS = 36;
const PER_ROW = 9;
const wob = (u, v, a, b, p) => Math.sin(u * a + p) * Math.cos(v * b - p * 1.7);
const near = (u, v, x, y, r) => (u - x) ** 2 + (v - y) ** 2 < r * r;
/** Craters [x, y, r]: 1 inside, 2 on the lit lip. */
const pits = (u, v, list) => { for (const [x, y, r] of list) { const d = Math.hypot(u - x, v - y); if (d < r) return 1; if (d < r * 1.45 && u - x + (v - y) > r * 0.7) return 2; } return 0; };

/**
 * mats: ramps of five keys, dark to light. skin(u, v) gives the ramp to use where the surface is at u, v (-1 to 1).
 * ring(c, cx, cy, a, front) draws what goes round it, first behind and then in front.
 */
function body(tier, name, colors, mats, skin, { half = BODY_R[tier], edge = 'k', ring = null, wave = null } = {}) {
  pal(colors);
  const r = BODY_R[tier];
  const n = half * 2 + 1;
  const ball = (c, cx, cy, q, a) => {
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    for (let y = -q - 2; y <= q + 2; y += 1) for (let x = -q - 2; x <= q + 2; x += 1) {
      const d = Math.hypot(x, y);
      const reach = q + 0.35 + (wave ? wave(Math.atan2(y, x) - a) * (q / r) : 0);
      if (d > reach) continue;
      if (d > reach - 1.05) { c.px(cx + x, cy + y, edge); continue; }
      const [nx, ny] = [x / q, y / q];
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const lit = -0.46 * nx - 0.56 * ny + 0.69 * nz + ((BAYER[(cy + y) & 3][(cx + x) & 3] - 7.5) / 16) * (q > 12 ? 0.13 : 0.02);
      const step = lit > 0.965 ? 4 : lit > 0.8 ? 3 : lit > 0.4 ? 2 : lit > 0.06 ? 1 : 0;
      c.px(cx + x, cy + y, mats[skin(nx * ca + ny * sa, -nx * sa + ny * ca)][step]);
    }
  };
  scene(`planets_${name}`, { w: n * PER_ROW, h: n * (TURNS / PER_ROW) }, (c) => {
    for (let f = 0; f < TURNS; f += 1) {
      const a = (f / TURNS) * TAU;
      const [cx, cy] = [(f % PER_ROW) * n + half, Math.floor(f / PER_ROW) * n + half];
      ring?.(c, cx, cy, a, false);
      ball(c, cx, cy, r, a);
      ring?.(c, cx, cy, a, true);
    }
  });
  scene(`_icon_${name}`, { w: ICON, h: ICON }, (c) => {
    const [m, q] = [ICON >> 1, ICON_R[tier]];
    if (tier === 8) c.ellipse(m, m, q + 5, 3, 'k');
    ball(c, m, m, q, 0);
    if (tier === 8) for (let x = -q - 4; x <= q + 4; x += 1) { const y = Math.round(Math.sqrt(Math.max(0, 1 - (x / (q + 4.5)) ** 2)) * 2.4); c.px(m + x, m + y, 'y'); c.px(m + x, m + y + 1, 'k'); }
  });
}

body(0, 'pluto', { k: '#3d1f2e', a: '#7d4248', b: '#b06c5c', c: '#dd9f7c', d: '#f3c49c', e: '#ffe3c2', f: '#b98a8c', g: '#e8c6b8', h: '#fff4e6', i: '#ffffff', j: '#5f2f3c', l: '#8a4c4a', m: '#a8645a' }, ['abcde', 'fghii', 'jlmmc'],
  (u, v) => { const [x, y] = [(u - 0.12) / 0.62, (v - 0.12) / 0.62]; const q = x * x + y * y - 0.42; return q * q * q + x * x * y * y * y * 1.1 < 0 ? 1 : v > 0.1 && u < -0.4 ? 2 : 0; });
body(1, 'moon', { k: '#3a3552', a: '#7d7796', b: '#aaa5bb', c: '#dcd8dc', d: '#f4f0e6', e: '#ffffff', f: '#686285', g: '#8d88a6', h: '#b5b1c4', i: '#cfccd4', j: '#e4e1e2' }, ['abcde', 'fghij', 'bcdee'],
  (u, v) => pits(u, v, [[-0.4, -0.45, 0.25], [0.5, -0.1, 0.2], [0.05, 0.62, 0.22], [-0.62, 0.25, 0.15], [0.3, -0.7, 0.14]]));
body(2, 'mercury', { k: '#161c33', a: '#323c5e', b: '#4b5880', c: '#6d7ca6', d: '#94a3c6', e: '#c6d2e6', f: '#28314f', g: '#3b466b', h: '#54628c', i: '#7484ac', j: '#95a4c6' }, ['abcde', 'fghij', 'bcdee'],
  (u, v) => { const p = pits(u, v, [[-0.45, 0.42, 0.24], [0.5, 0.4, 0.17], [0.1, -0.62, 0.22], [-0.6, -0.3, 0.14], [0.62, -0.28, 0.14], [0, 0.72, 0.12]]); return p; });
body(3, 'mars', { k: '#3d0f1c', a: '#7d1f28', b: '#b4352c', c: '#e2583a', d: '#f78552', e: '#ffc089', f: '#5f1826', g: '#8c2829', h: '#b84231', i: '#d0603f', j: '#e98a5a', l: '#b9a7b8', m: '#e6dade', n: '#ffffff' }, ['abcde', 'fghij', 'lmnnn'],
  (u, v) => (v < -0.74 + Math.sin(u * 9) * 0.05 || v > 0.9 ? 2 : wob(u, v, 4.2, 5.4, 0.7) + wob(u, v, 9, 7, 2) * 0.35 > 0.46 || Math.abs(v - 0.3 - u * 0.2 + Math.sin(u * 7) * 0.04) < 0.045 ? 1 : 0));
body(4, 'venus', { k: '#5a2a12', a: '#b05a1f', b: '#e08a2c', c: '#ffc04a', d: '#ffdb7a', e: '#fff3c0', f: '#c9782f', g: '#f0a742', h: '#ffd878', i: '#ffeaa8', j: '#fffbe0' }, ['abcde', 'fghij'],
  (u, v) => (Math.sin(v * 9 + Math.sin(u * 3.1 + 0.6) * 1.8 + u * 1.6) > 0.35 ? 1 : 0));
body(5, 'earth', { k: '#0c1c4a', a: '#153a86', b: '#1f62c0', c: '#3295ee', d: '#6bc0fb', e: '#c4ecff', f: '#14533f', g: '#23803f', h: '#4bb64c', i: '#8ddb63', j: '#d6f79a', l: '#8fa8d6', m: '#cfe0f5', n: '#ffffff' }, ['abcde', 'fghij', 'lmnnn'],
  (u, v) => {
    if (v < -0.84 || v > 0.88) return 2;
    const cloud = Math.abs(v + 0.62 - Math.sin(u * 4 + 1) * 0.07) < 0.07 && u > -0.05 && u < 0.6; const cloud2 = Math.abs(v - 0.62 - Math.sin(u * 5) * 0.05) < 0.07 && u > -0.6 && u < 0.1;
    if (cloud || cloud2) return 2;
    const land = near(u, v, -0.62, -0.42, 0.34) || near(u, v, -0.34, -0.7, 0.24) || near(u, v, -0.76, -0.1, 0.17) || near(u, v, -0.5, 0.58, 0.2) || near(u, v, -0.66, 0.4, 0.15) || near(u, v, 0.74, 0.05, 0.27) || near(u, v, 0.66, 0.4, 0.26) || near(u, v, 0.38, 0.72, 0.17) || near(u, v, 0.62, -0.42, 0.13);
    return land && wob(u, v, 11, 9, 1) < 0.62 ? 1 : 0;
  });
body(6, 'neptune', { k: '#120f45', a: '#23218a', b: '#3438c2', c: '#4f62f0', d: '#7f97ff', e: '#c3d2ff', f: '#1a1a72', g: '#282ba4', h: '#3d4bd6', i: '#6379f2', j: '#94a9ff', l: '#7f97ff', m: '#c3d2ff', n: '#ffffff' }, ['abcde', 'fghij', 'lmnnn'],
  (u, v) => { const s = Math.sin(v * 8.4 + Math.sin(u * 2.4) * 0.5); if (((u + 0.34) / 0.3) ** 2 + ((v - 0.34) / 0.17) ** 2 < 1) return 1; if (Math.abs(v - 0.66 - Math.sin(u * 4) * 0.05) < 0.04 && u < 0.3 && u > -0.4) return 2; if (Math.abs(v + 0.62 + Math.sin(u * 3) * 0.06) < 0.045 && u > -0.1 && u < 0.6) return 2; return s > 0.62 ? 1 : 0; });
const hoop = (rx, ry, tilt, w) => (c, cx, cy, a, front, cols) => {
  // a flat ring seen from the side, turned by a + tilt: its near half in front
  const t = a + tilt; const [ct, st] = [Math.cos(t), Math.sin(t)]; const R = Math.ceil(rx);
  for (let y = -R; y <= R; y += 1) for (let x = -R; x <= R; x += 1) {
    const [u, v] = [x * ct + y * st, -x * st + y * ct]; const q = Math.hypot(u / rx, v / ry);
    if (q > 1 || q < 1 - w || (v > 0) !== front) continue;
    const e = (q - (1 - w)) / w; const col = cols(e, u / rx, v); if (col) c.px(cx + x, cy + y, col);
  }
};
const thin = hoop(33, 6.5, -1.15, 0.09);
body(7, 'uranus', { k: '#17465a', a: '#2f7f92', b: '#4fb3bb', c: '#83e0dc', d: '#b6f5ea', e: '#f0fffa', f: '#3a94a2', g: '#64c6c8', h: '#9aebe2', i: '#c9faf0', j: '#f7fffc', y: '#dff7ff', Y: '#6fa9bd' }, ['abcde', 'fghij'],
  (u, v) => (Math.sin(v * 7 + 0.8) > 0.55 ? 1 : 0), { half: 33, ring: (c, cx, cy, a, front) => thin(c, cx, cy, a, front, (e) => (front ? 'y' : 'Y')) });
const rings = hoop(46, 12.5, -0.3, 0.34);
body(8, 'saturn', { k: '#4d2417', a: '#96522b', b: '#c98545', c: '#f0b96c', d: '#ffd998', e: '#fff3cf', f: '#a9653a', g: '#dba05a', h: '#ffd08a', i: '#ffe6b4', j: '#fffae4', y: '#fff0d2', Y: '#e0b184', z: '#b57a5a', Z: '#7a4638' }, ['abcde', 'fghij'],
  (u, v) => (Math.sin(v * 13 + 0.4) > 0.3 ? 1 : 0), { half: 46, ring: (c, cx, cy, a, front) => rings(c, cx, cy, a, front, (e) => (e < 0.1 || e > 0.93 ? 'k' : e > 0.58 && e < 0.7 ? 'Z' : e < 0.34 ? (front ? 'z' : 'Z') : e < 0.58 ? (front ? 'Y' : 'z') : front ? 'y' : 'Y')) });
body(9, 'jupiter', { k: '#42190f', a: '#8f4a30', b: '#c97f50', c: '#f0b583', d: '#ffd9ad', e: '#fff4dc', f: '#6e2c1c', g: '#9c4a2a', h: '#c86e3e', i: '#e2935a', j: '#f8bd86', l: '#a8745c', m: '#ddb090', n: '#ffe8cc', o: '#fff8ea', p: '#ffffff', q: '#7a1a1a', r: '#ab2a22', s: '#dd4a34', t: '#f47a54', u: '#ffb48c' }, ['abcde', 'fghij', 'lmnop', 'qrstu'],
  (u, v) => {
    const spot = ((u - 0.4) / 0.25) ** 2 + ((v - 0.36) / 0.145) ** 2; if (spot < 0.75) return 3; if (spot < 1.35) return 2;
    const y = v + Math.sin(u * 11) * 0.018 + Math.sin(u * 5 + 1) * 0.022;
    for (const [a, b, m] of [[-1.1, -0.82, 1], [-0.7, -0.62, 1], [-0.46, -0.2, 1], [-0.2, 0.08, 2], [0.12, 0.34, 1], [0.44, 0.52, 2], [0.6, 0.7, 1], [0.86, 1.1, 1]]) if (y > a && y < b) return m;
    return 0;
  });
// Fourteen tongues of fire, all leaning the same way
const flame = (t) => { const q = (((t / TAU) * 14) % 1 + 1) % 1; const up = q < 0.68 ? q / 0.68 : (1 - q) / 0.32; return -4.4 + up ** 1.4 * 7.2; };
body(10, 'sun', { k: '#9c2f12', a: '#ee7414', b: '#ff9a1f', c: '#ffbf33', d: '#ffdc5c', e: '#fff3a3', f: '#dd5c10', g: '#f7851a', h: '#ffa626', i: '#ffc742', j: '#ffe57a' }, ['bcdde', 'ghijj', 'ffaab'],
  (u, v) => { const q = Math.hypot(u, v); return q > 0.875 ? 2 : q > 0.8 || (wob(u, v, 15, 16, 0.3) > 0.8 && q < 0.72) ? 1 : 0; }, { half: 52, wave: flame });

// ---------------------------------------------------------------- the faces
// One row a planet, one column a mood. Cells are FACE.w x FACE.h with the middle of the planet at FACE.x, FACE.y.
pal({ k: '#24102b', K: '#4a2a4f', W: '#ffffff', w: '#e9e2ff', r: '#ff6f7d', R: '#c93a56', o: '#ff9d8a', t: '#ff5d73', s: '#1b1030', S: '#4a3a7a', Z: '#8a78d0', c: '#7fd7ff', l: '#7a2a2a' });
const FACE = { w: 71, h: 41, x: 35, y: 18 };
const MOODS = ['calm', 'blink', 'happy', 'worry', 'wow'];
// [half the distance between the eyes, eye width, eye height, eyes' y, mouth's y, half the mouth's width]
const FACES = [[2, 1, 2, -1, 2, 1], [3, 2, 2, -1, 2, 1], [4, 2, 3, -2, 3, 1], [5, 2, 3, -2, 3, 1], [6, 3, 4, -3, 4, 2], [7, 3, 4, -3, 4, 2], [8, 4, 5, -3, 5, 2], [10, 4, 5, -4, 5, 3], [11, 4, 6, -5, 4, 3], [14, 5, 7, -5, 7, 4], [16, 5, 7, -6, 8, 6]];
function faceOf(c, x, y, tier, mood) {
  const [ex, w, h, ey, my, mw] = FACES[tier];
  const small = tier < 2;
  const shades = tier === 10;
  const eye = (s) => {
    const cx = x + s * ex; const x0 = cx - (w >> 1) + (s > 0 && w % 2 === 0 ? 1 : 0);
    if (mood === 'blink') { c.hline(x0 - (w > 2 ? 1 : 0), y + ey + (h >> 1), w + (w > 2 ? 2 : 0), 'k'); return; }
    if (mood === 'happy') { const t = y + ey + (h >> 1) - 1; if (w < 3) { c.px(x0 - 1, t + 1, 'k'); c.hline(x0, t, w, 'k'); c.px(x0 + w, t + 1, 'k'); } else { c.hline(x0, t - 1, w, 'k'); c.rect(x0 - 1, t, 2, 1, 'k'); c.rect(x0 + w - 1, t, 2, 1, 'k'); c.px(x0 - 1, t + 1, 'k'); c.px(x0 + w, t + 1, 'k'); } return; }
    if (mood === 'wow' && !small) { c.ellipse(x0 + (w - 1) / 2, y + ey + (h - 1) / 2, Math.ceil(w / 2) + 1, Math.ceil(h / 2) + 1, 'k'); c.ellipse(x0 + (w - 1) / 2, y + ey + (h - 1) / 2, Math.ceil(w / 2), Math.ceil(h / 2), 'W'); c.rect(Math.round(x0 + (w - 1) / 2), y + ey + (h >> 1), tier > 5 ? 2 : 1, tier > 5 ? 2 : 1, 'k'); return; }
    if (w > 3) { c.rect(x0 + 1, y + ey, w - 2, h, 'k'); c.rect(x0, y + ey + 1, w, h - 2, 'k'); } else c.rect(x0, y + ey, w, h, 'k');
    if (!small) { c.rect(x0 + (w > 3 ? 1 : 0), y + ey + (w > 3 ? 1 : 0), w > 3 ? 2 : 1, h > 5 ? 2 : 1, 'W'); if (w > 3) c.px(x0 + w - 2, y + ey + h - 2, 'S'); }
    if (mood === 'worry' && !small) { const b = y + ey - 2 - (tier > 5 ? 1 : 0); for (let i = 0; i <= w; i += 1) c.px(x0 + (s < 0 ? w - i : i) - (s > 0 ? 1 : 0), b - (i < w / 2 ? 1 : 0) + 0, 'k'); }
  };
  if (!small) for (const s of [-1, 1]) { const cw = tier > 7 ? 5 : tier > 4 ? 3 : 2; c.rect(x + s * (ex + w - 1 + (tier > 5 ? 2 : 0)) - (s < 0 ? cw - 1 : 0), y + ey + h, cw, tier > 6 ? 2 : 1, 'r'); }
  if (shades && mood !== 'wow') {
    // sunglasses
    for (const s of [-1, 1]) { const l = x + s * 13; c.rect(l - 11, y - 9, 23, 3, 's'); c.rect(l - 11, y - 6, 23, 7, 's'); c.rect(l - 9, y + 1, 19, 2, 's'); c.rect(l - 7, y + 3, 14, 1, 's'); c.rect(l - 9, y - 7, 18, 3, 'S'); for (let i = 0; i < 6; i += 1) { c.hline(l - 6 - i + 3, y - 6 + i, 3, 'Z'); } }
    c.rect(x - 3, y - 8, 7, 3, 's'); c.hline(x - 26, y - 8, 4, 's'); c.hline(x + 23, y - 8, 4, 's');
  } else { eye(-1); eye(1); }
  // mouth
  const m = y + my;
  if (mood === 'calm' || mood === 'blink') { if (mw < 2) { if (small && tier === 0) c.hline(x, m, 1, 'k'); else { c.px(x - 1, m, 'k'); c.px(x, m + 1, 'k'); c.px(x + 1, m, 'k'); } } else { c.px(x - mw, m, 'k'); c.px(x + mw, m, 'k'); c.hline(x - mw + 1, m + 1, mw * 2 - 1, 'k'); if (mw > 3) { c.rect(x - mw - 1, m - 1, 2, 2, 'k'); c.rect(x + mw, m - 1, 2, 2, 'k'); c.hline(x - mw + 2, m + 2, mw * 2 - 3, 'k'); } } }
  if (mood === 'happy') { if (mw < 2) { c.hline(x - 1, m, 3, 'k'); if (tier) c.px(x, m + 1, 'R'); } else { c.hline(x - mw, m - 1, mw * 2 + 1, 'k'); c.rect(x - mw, m, mw * 2 + 1, mw - 1, 'l'); c.hline(x - mw + 1, m + mw - 1, mw * 2 - 1, 'k'); c.vline(x - mw, m, mw - 1, 'k'); c.vline(x + mw, m, mw - 1, 'k'); c.hline(x - mw + 1, m, mw * 2 - 1, mw > 2 ? 'W' : 'l'); c.hline(x - 1, m + mw - 2, 3, 't'); } }
  if (mood === 'worry') { if (mw < 2) c.hline(x - (tier ? 1 : 0), m, tier ? 3 : 1, 'k'); else for (let i = -mw; i <= mw; i += 1) c.rect(x + i, m + (Math.abs(i) % 4 < 2 ? 0 : 1), 1, tier > 7 ? 2 : 1, 'k'); if (tier > 4) { const dx = x + ex + w + 3; c.px(dx, y + ey - 4, 'c'); c.rect(dx - 1, y + ey - 3, 3, 2, 'c'); c.px(dx - 1, y + ey - 3, 'W'); } }
  if (mood === 'wow') { if (mw < 2) c.rect(x, m, 1, tier ? 2 : 1, 'k'); else { c.ellipse(x, m + 1, Math.max(1, mw - 1), mw, 'k'); if (mw > 2) c.ellipse(x, m + 2, mw - 2, Math.max(1, mw - 2), 'l'); } }
  // what makes each of them who they are
  if (mood === 'wow') return;
  if (tier === 3) for (const s of [-1, 1]) { c.px(x + s * (ex + 1), y + ey - 3, 'k'); c.hline(x + s * (ex - 1) - (s < 0 ? 0 : 1), y + ey - 2, 2, 'k'); }
  if (tier === 4) for (const s of [-1, 1]) { c.px(x + s * (ex + 2), y + ey - 1, 'k'); c.px(x + s * (ex + 3), y + ey, 'k'); c.px(x + s * (ex + 3), y + ey - 2, 'k'); }
  if (tier === 8 && mood === 'calm') for (const s of [-1, 1]) { c.hline(x + s * ex - 2 + (s > 0 ? 1 : 0), y + ey, 4, 'k'); c.rect(x + s * ex - 3 + (s > 0 ? 1 : 0), y + ey - 1, 6, 1, 'k'); }
  if (tier === 9) for (const s of [-1, 1]) c.poly([x + (s < 0 ? 1 : 0), y + my - 3, x + s * 7 + (s < 0 ? 1 : 0), y + my - 2, x + s * 12 + (s < 0 ? 1 : 0), y + my - 5, x + s * 9 + (s < 0 ? 1 : 0), y + my + 1, x + s * 3 + (s < 0 ? 1 : 0), y + my + 1], 'l');
}
scene('planets_faces', { w: FACE.w * MOODS.length, h: FACE.h * FACES.length }, (c) => {
  FACES.forEach((_, i) => MOODS.forEach((mood, k) => c.clip([k * FACE.w, i * FACE.h, FACE.w, FACE.h], () => faceOf(c, k * FACE.w + FACE.x, i * FACE.h + FACE.y, i, mood))));
});

scene('planets_icons', { w: ICON * 11, h: ICON }, (c) => NAMES.forEach((name, i) => c.stamp(`_icon_${name}`, i * ICON, 0)));

const NAMES = ['pluto', 'moon', 'mercury', 'mars', 'venus', 'earth', 'neptune', 'uranus', 'saturn', 'jupiter', 'sun'];
const HALVES = BODY_R.map((r, i) => ({ 7: 33, 8: 46, 10: 52 }[i] || r));
/** One planet with its face, for contact sheets and scenes: x, y is its middle. */
const planetAt = (tier, x, y, mood = 'calm', turn = 0) => (c) => {
  const n = HALVES[tier] * 2 + 1;
  c.clip([x - HALVES[tier], y - HALVES[tier], n, n], () => c.stamp(`planets_${NAMES[tier]}`, x - HALVES[tier] - (turn % PER_ROW) * n, y - HALVES[tier] - Math.floor(turn / PER_ROW) * n));
  if (mood) c.clip([x - FACE.x, y - FACE.y, FACE.w, FACE.h], () => c.stamp('planets_faces', x - FACE.x - MOODS.indexOf(mood) * FACE.w, y - FACE.y - tier * FACE.h));
};

// ---------------------------------------------------------------- the title screen
const UNDER = { 1: '0', 2: '01', 3: '012', 4: '0123', 5: '01234', 6: '012345' }; // a cloud only ever brightens what is there
const COSMOS = {
  k: '#05030f', K: '#0b0720', 0: '#0a0720', 1: '#130c33', 2: '#20134c', 3: '#341a68', 4: '#542380', 5: '#80308f', 6: '#b64791', 7: '#ea6d86', 8: '#ffa680', 9: '#ffe2b0', W: '#ffffff',
  a: '#120d2c', b: '#1d1642', c: '#2d235c', d: '#46377c', e: '#6a55a0', f: '#9a83c4', g: '#cdbbe6',
  x: '#0d2a4a', y: '#17557a', z: '#2f97ab', Z: '#7fe0d8', X: '#d8fff4', o: '#ff9a3c', O: '#ffd35c', r: '#e2425a', R: '#8f1f42', q: '#ffb0a8', w: '#fff3d8',
};
pal(COSMOS);
scene('title_planets_sky', { ...SCENE }, layer('all', VIEW, (c) => {
  c.grad(-80, -90, 640, 330, '000111223345', 'v', 0.95);
  const rng = c.rng(31);
  // the milky way, from the bottom left to the top right
  const way = (t) => [-90 + t * 640, 178 - t * 232 + Math.sin(t * 7) * 12];
  for (const [n, spread, size, cols] of [[150, 58, 17, '2'], [130, 42, 13, '3'], [90, 27, 10, '4'], [56, 15, 7, '5'], [26, 8, 5, '6']]) for (let i = 0; i < n; i += 1) { const [x, y] = way(rng()); const a = (rng() + rng() - 1) * spread; const r = Math.round(size * (0.5 + rng() * 0.7)); halo(c, Math.round(x + a * 0.4), Math.round(y + a), r, [cols], 0.72); }
  // stars: dust, then bright ones, then a few that shine
  for (let i = 0; i < 420; i += 1) { const [x, y] = way(rng()); const a = (rng() + rng() - 1) * 60; c.px(Math.round(x + a * 0.4), Math.round(y + a), ['5', '6', '7', '9'][Math.floor(rng() ** 1.8 * 4)]); }
  for (let i = 0; i < 230; i += 1) c.px(Math.round(-80 + rng() * 640), Math.round(-88 + rng() * 280), ['3', '4', '5', 'g', '9'][Math.floor(rng() ** 1.5 * 5)]);
  for (const [x, y, r, col] of [[22, 34, 3, 'g'], [66, 118, 2, '9'], [250, -30, 3, '9'], [300, 116, 2, 'g'], [352, 22, 2, '9'], [470, 96, 3, 'g'], [-40, -20, 3, '9'], [510, -40, 4, '9'], [180, 150, 2, 'q']]) { c.hline(x - r, y, r * 2 + 1, col); c.vline(x, y - r, r * 2 + 1, col); c.px(x, y, 'W'); }
  // a far galaxy
  for (let i = 0; i < 900; i += 1) { const t = rng() * 9; const arm = i % 2 ? Math.PI : 0; const r = 1.5 + t * 3.4; const a = t * 0.72 + arm + (rng() - 0.5) * 0.5; const x = Math.cos(a) * r; const y = Math.sin(a) * r * 0.42; c.px(Math.round(-34 + x - y * 0.5), Math.round(66 + y + x * 0.28), t < 2 ? '9' : t < 4 ? '7' : t < 6.5 ? '6' : '5'); } c.ellipse(-34, 66, 4, 2, '9'); c.hline(-36, 66, 5, 'W');
  // the ground: one small round world
  const top = (x) => 206 + ((x - 250) / 300) ** 2 * 26;
  for (let x = -80; x < 560; x += 1) { const y = Math.round(top(x)); c.vline(x, y, 200, 'c'); c.px(x, y, 'e'); c.px(x, y + 1, 'd'); for (let j = 0; j < 66; j += 1) { const k = (j / 66) * 3; const key = 'cbaK'[Math.floor(k + (BAYER[(y + j) & 3][x & 3] / 16))] || 'K'; if (j > 1) c.px(x, y + j, key); } }
  for (const [x, y, w, h] of [[40, 222, 16, 3], [104, 214, 9, 2], [168, 232, 26, 5], [232, 216, 10, 2], [300, 246, 34, 6], [20, 250, 30, 6], [440, 220, 14, 3], [500, 240, 24, 5], [110, 254, 18, 3], [392, 230, 12, 2]]) { c.ellipse(x, y, w, h, 'a'); c.ellipse(x, y + 1, w - 1, h - 1, 'b'); for (let i = -w; i <= w; i += 1) { const e = Math.round(h * Math.sqrt(1 - (i / (w + 0.5)) ** 2)); c.px(x + i, y + e + 1, 'e'); } }
}));

// Everybody in the jar: [planet, x, y, turned by]. Their faces are drawn by the game, so they can blink and look about.
const PACKED = [[8, 152, 203, 34], [10, 237, 187, 2], [9, 170, 130, 35], [7, 255, 113, 2], [6, 214, 82, 3], [5, 270, 67, 1], [4, 135, 80, 33], [3, 166, 74, 2], [1, 286, 152, 0], [2, 188, 57, 0], [0, 190, 228, 0], [1, 126, 160, 4]];
/** A jar of glass around what is painted by inside(): mouth from x0 to x1 at y, body out to bx0 and bx1, floor at y1. */
scene('title_planets_jar', { w: 330, h: 360 }, layer('all', { x: 0, y: 90 }, (c) => {
  const J = { l: 116, r: 296, t: 34, b: 238, n: 26 };
  const mid = (J.l + J.r) / 2;
  const half = (y) => { const w = (J.r - J.l) / 2; if (y < J.t + 26) { const q = Math.min(1, Math.max(0, (y - J.t - 8) / 18)); return w - 14 * (1 - Math.sin((q * Math.PI) / 2)); } if (y > J.b - J.n) return w - (J.n - Math.sqrt(J.n * J.n - (y - J.b + J.n) ** 2)) * 0.62; return w; };
  // light on the ground, and round the jar
  halo(c, mid, 176, 150, ['3', '4', '5'], 0.55, (x, y) => y < 206 + ((x + 150 - 250) / 300) ** 2 * 26);
  for (let j = 0; j < 34; j += 1) { const w = 128 - Math.abs(j - 12) * 4.4; for (let i = -w; i <= w; i += 1) { const q = 1 - Math.hypot(i / w, (j - 12) / 24); if (q > 0 && (BAYER[j & 3][(i + 200) & 3] + 0.5) / 16 < q * 1.5) c.px(Math.round(mid + i), J.b - 14 + j, q > 0.62 ? '8' : q > 0.36 ? '7' : '5'); } }
  c.ellipse(mid, J.b + 2, 88, 6, 'k');
  // inside: night, warmed from the middle
  for (let y = J.t; y <= J.b; y += 1) { const w = Math.floor(half(y)); c.rect(mid - w, y, w * 2 + 1, 1, 'K'); }
  const within = (x, y) => y >= J.t && y <= J.b - 2 && Math.abs(x - mid) < half(y) - 2;
  halo(c, mid + 2, 176, 116, ['1', '2', '3', '4', '5', '6', '7', '8'], 1, within);
  const rng = c.rng(9); for (let i = 0; i < 60; i += 1) { const x = Math.round(J.l + rng() * 180); const y = Math.round(J.t + rng() * 100); if (within(x, y)) c.px(x, y, rng() < 0.3 ? '9' : '6'); }
  c.clip(within, () => {
    for (const [tier, x, y, turn] of PACKED) planetAt(tier, x, y, null, turn)(c);
  });
  // the glass
  for (let y = J.t; y <= J.b; y += 1) { const w = Math.floor(half(y)); for (const s of [-1, 1]) { c.px(mid + s * (w + 1), y, 'k'); c.px(mid + s * w, y, y % 7 < 5 ? 'Z' : 'z'); c.px(mid + s * (w - 1), y, 'z'); c.px(mid + s * (w - 2), y, (y & 1) ? 'y' : 'z'); } }
  const f = Math.floor(half(J.b)); c.rect(mid - f, J.b - 3, f * 2 + 1, 2, 'z'); c.hline(mid - f + 4, J.b - 1, f * 2 - 8, 'Z'); c.hline(mid - f, J.b, f * 2 + 1, 'z'); c.hline(mid - f - 1, J.b + 1, f * 2 + 3, 'k');
  for (const [dx, y0, h, w, col] of [[10, 74, 76, 3, 'X'], [10, 156, 14, 3, 'X'], [15, 80, 48, 1, 'Z'], [-9, 70, 42, 1, 'Z'], [-9, 118, 80, 1, 'z'], [-13, 176, 22, 2, 'Z']]) { const x = dx > 0 ? J.l + dx : J.r + dx; c.rect(x, y0, w, h, col); }
  // threads and the mouth
  for (const [y, w, h] of [[J.t - 12, 82, 9], [J.t - 2, 79, 5], [J.t + 5, 79, 4]]) { rr(c, mid - w - 1, y - 1, w * 2 + 3, h + 2, 2, 'k'); rr(c, mid - w, y, w * 2 + 1, h, 2, 'z'); c.hline(mid - w + 2, y, w * 2 - 3, 'X'); c.hline(mid - w + 1, y + 1, w * 2 - 1, 'Z'); c.hline(mid - w + 1, y + h - 1, w * 2 - 1, 'y'); for (const [dx, l] of [[-60, 18], [-36, 6], [44, 12]]) c.rect(mid + dx, y + 1, l, Math.max(1, h - 3), 'X'); }
  c.ellipse(mid, J.t - 13, 82, 6, 'k'); c.ellipse(mid, J.t - 13, 81, 5, 'Z'); c.ellipse(mid, J.t - 12, 77, 4, 'y'); c.ellipse(mid, J.t - 11, 75, 3, '1'); c.hline(mid - 56, J.t - 18, 60, 'X');
  // a label on a string
  c.line(284, 44, 300, 58, 'w'); c.line(284, 44, 292, 60, 'w'); c.poly([286, 57, 326, 53, 329, 80, 290, 85], 'k'); c.poly([288, 59, 324, 55, 327, 78, 292, 83], 'w'); c.line(292, 82, 326, 77, '8'); c.circ(296, 61, 2, 'k'); c.text(309, 63, 'JAM', 'R', { align: 'c', scale: 2 }); c.hline(299, 77, 20, 'r');
  // the lid, checked like a tablecloth, leaning on the jar
  c.ellipse(302, 208, 23, 25, 'k'); c.ellipse(302, 208, 22, 24, 'r');
  for (let y = -24; y <= 24; y += 1) for (let x = -22; x <= 22; x += 1) if ((x / 22) ** 2 + (y / 24) ** 2 < 0.96) { const [a, b] = [Math.floor((x + 60) / 5) & 1, Math.floor((y + 60) / 5) & 1]; c.px(302 + x, 208 + y, a && b ? 'w' : a || b ? 'q' : 'r'); }
  for (let i = 0; i < 44; i += 1) { const a = (i / 44) * TAU; c.px(Math.round(302 + Math.cos(a) * 22), Math.round(208 + Math.sin(a) * 24), i % 2 ? 'R' : 'q'); } halo(c, 316, 226, 26, ['R'], 0.5, (x, y) => ((x - 302) / 21) ** 2 + ((y - 208) / 23) ** 2 < 1);
}));

scene('title_planets_near', { w: 360, h: 360 }, layer('all', { x: 80, y: 90 }, (c) => {
  // the dark rim of a crater, with somebody's pantry on it
  c.poly([-80, 214, -20, 218, 30, 230, 84, 236, 140, 248, 200, 254, 280, 270, -80, 270], 'k');
  for (const [x0, y0, x1, y1] of [[-80, 214, -20, 218], [-20, 218, 30, 230], [30, 230, 84, 236], [84, 236, 140, 248], [140, 248, 200, 254], [200, 254, 280, 270]]) { c.line(x0, y0, x1, y1, 'd'); c.line(x0, y0 + 1, x1, y1 + 1, 'b'); }
  // two small jars that are already done, each with a light of its own
  const jar = (x, y, w, cols, tier) => { const h = w * 2 + 4; rr(c, x - w - 1, y - h - 1, w * 2 + 3, h + 2, 4, 'k'); rr(c, x - w, y - h, w * 2 + 1, h, 3, cols[0]); halo(c, x, y - (h >> 1), w + 3, [cols[1], cols[2]], 1, (i, j) => Math.abs(i - x) < w && j < y - 1 && j > y - h); planetAt(tier, x, y - BODY_R[tier] - 2, 'calm', 2)(c); c.vline(x - w + 2, y - h + 3, w, 'X'); c.rect(x - w, y - h - 5, w * 2 + 1, 5, 'k'); c.rect(x - w + 1, y - h - 4, w * 2 - 1, 3, 'R'); c.hline(x - w + 1, y - h - 4, w * 2 - 1, 'r'); };
  jar(190, 254, 11, ['3', '5', '7'], 0); jar(219, 262, 14, ['x', 'y', 'z'], 1);
  // a spoon as tall as a tower
  c.line(38, 238, 20, 96, 'k', 9); c.line(35, 236, 17, 98, 'c'); c.line(36, 236, 18, 98, 'd'); c.ellipse(16, 74, 17, 26, 'k'); for (let i = -1.2; i < 1.4; i += 0.02) c.px(Math.round(16 + Math.cos(i + Math.PI) * 16), Math.round(74 + Math.sin(i + Math.PI) * 25), i > -0.7 ? 'e' : 'c'); c.ellipse(18, 76, 11, 19, 'a'); for (let i = 0.2; i < 1.9; i += 0.02) c.px(Math.round(18 + Math.cos(i) * 11), Math.round(76 + Math.sin(i) * 19), 'd');
}));
/** The saucer Kip flies: all of it, and beside that only what is in front of him. Its rim lights are lit by the game. */
function saucer(c, x0, w, top, deep, lamps) {
  const cx = x0 + (w >> 1); const rx = (w >> 1) - 1; const ry = Math.round(rx * 0.2);
  c.ellipse(cx, top + 1, rx + 1, ry + 1, 'k'); c.ellipse(cx, top, rx, ry, 'e'); c.ellipse(cx, top - 1, rx - 2, ry - 1, 'f'); c.ellipse(cx, top, Math.round(rx * 0.86), ry - 2, 'k'); c.ellipse(cx, top + 1, Math.round(rx * 0.83), Math.max(1, ry - 3), 'b');
  for (let y = top; y < top + deep; y += 1) { const q = (y - top) / deep; const h = Math.round(rx * Math.sqrt(1 - q ** 1.7)); const from = y - top <= ry - 2 ? Math.round(Math.sqrt(Math.max(0, 1 - ((y - top) / (ry - 1.5)) ** 2)) * rx * 0.86) : 0; for (let x = -h - 1; x <= h + 1; x += 1) { if (Math.abs(x) < from) continue; const u = x / h; c.px(cx + x, y, Math.abs(x) > h ? 'k' : q < 0.16 && u < 0.5 ? 'f' : u > 0.5 ? (q < 0.2 ? 'd' : q < 0.5 ? 'c' : 'b') : q < 0.3 ? 'e' : q < 0.62 ? 'd' : 'c'); } }
  for (const [i, x, y] of lamps) { c.circ(cx + x, top + y, i, 'k'); c.circ(cx + x, top + y, i - 1, 'y'); }
}
const front = (c, x0, w, top, ry) => { const rx = (w >> 1) - 1; const cx = x0 + (w >> 1); c.rect(x0, 0, w, top, '_'); for (let y = top; y < top + ry; y += 1) { const h = Math.round(Math.sqrt(Math.max(0, 1 - ((y - top) / (ry - 1)) ** 2)) * rx * 0.86); if (h > 0) c.rect(cx - h, y, h * 2 + 1, 1, '_'); } };
const LAMPS = [-52, -41, -30, -20, -10, 0, 10, 20, 30, 41, 52].map((x) => [3, x, 16 - Math.round((x / 52) ** 2 * 8)]);
scene('title_planets_saucer', { w: 268, h: 46 }, (c) => { for (const x of [0, 134]) { saucer(c, x, 133, 14, 28, LAMPS); c.rect(x + 54, 39, 25, 6, 'k'); c.rect(x + 55, 39, 23, 4, 'z'); c.hline(x + 55, 39, 23, 'Z'); } front(c, 134, 133, 14, 13); });
const SMALL_LAMPS = [-23, -15, -8, 0, 8, 15, 23].map((x) => [2, x, 8 - Math.round((x / 23) ** 2 * 4)]);
scene('planets_saucer', { w: 126, h: 22 }, (c) => { for (const x of [0, 63]) { saucer(c, x, 61, 7, 13, SMALL_LAMPS); c.rect(x + 24, 18, 13, 4, 'k'); c.rect(x + 25, 18, 11, 2, 'z'); c.hline(x + 25, 18, 11, 'Z'); } front(c, 63, 61, 7, 6); });

// ---------------------------------------------------------------- where it is played
// The jar's inside is 168 x 176 with its top left at 156, 80 of the view; the picture of the glass starts 9 left and 24 up.
const IN = { x: 156, y: 80, w: 168, h: 176 };
scene('planets_room', { ...SCENE }, layer('all', VIEW, (c) => {
  c.grad(-80, -90, 640, 356, '00001112223', 'v', 0.95);
  const rng = c.rng(12);
  const way = (t) => [-90 + t * 640, 40 + t * 120 + Math.sin(t * 6) * 16];
  for (const [n, spread, size, cols] of [[120, 60, 18, '1'], [90, 40, 13, '2'], [40, 22, 9, '3']]) for (let i = 0; i < n; i += 1) { const [x, y] = way(rng()); const a = (rng() + rng() - 1) * spread; halo(c, Math.round(x + a * 0.4), Math.round(y + a), Math.round(size * (0.5 + rng() * 0.7)), [cols], 0.6, (i2, j2) => c.is(i2, j2, UNDER[cols])); }
  for (let i = 0; i < 300; i += 1) c.px(Math.round(-80 + rng() * 640), Math.round(-88 + rng() * 310), ['3', '3', '4', 'e', 'g'][Math.floor(rng() ** 1.7 * 5)]);
  for (const [x, y, r] of [[34, 60, 2], [120, -40, 3], [452, 44, 2], [350, -20, 2], [-40, 120, 3], [520, 110, 3], [128, 170, 1], [344, 214, 1]]) { c.hline(x - r, y, r * 2 + 1, 'f'); c.vline(x, y - r, r * 2 + 1, 'f'); c.px(x, y, 'W'); }
  // the small world the jar stands on
  const top = (x) => 238 + ((x - 240) / 320) ** 2 * 20;
  for (let x = -80; x < 560; x += 1) { const y = Math.round(top(x)); c.px(x, y, 'e'); c.px(x, y + 1, 'd'); for (let j = 2; j < 50; j += 1) c.px(x, y + j, 'cbaK'[Math.floor((j / 40) * 3 + BAYER[(y + j) & 3][x & 3] / 16)] || 'K'); }
  for (const [x, y, w, h] of [[-30, 262, 20, 3], [118, 250, 12, 2], [352, 262, 16, 3], [404, 250, 10, 2], [500, 264, 22, 3], [30, 264, 12, 2]]) { c.ellipse(x, y, w, h, 'a'); for (let i = -w; i <= w; i += 1) c.px(x + i, y + 1 + Math.round(h * Math.sqrt(1 - (i / (w + 0.5)) ** 2)), 'd'); }
  // a crate with a radio on it
  c.ellipse(66, 257, 44, 4, 'K'); c.rect(33, 226, 66, 31, 'k'); c.rect(34, 227, 64, 29, '#4a2b3f'); for (const y of [227, 237, 247]) { c.rect(34, y, 64, 8, '#6e4050'); c.hline(34, y, 64, '#96596a'); c.hline(34, y + 7, 64, '#4a2b3f'); } for (const x of [34, 91]) { c.rect(x, 227, 7, 29, '#7d4a59'); c.vline(x, 227, 29, '#a96c78'); c.px(x + 3, 230, 'k'); c.px(x + 3, 252, 'k'); } c.text(66, 239, 'JAM', '#d9a4a0', { align: 'c' });
  c.line(82, 208, 94, 184, 'k', 3); c.line(82, 208, 94, 184, 'f'); c.circ(94, 183, 2, 'k'); c.circ(94, 183, 1, 'O'); c.vline(53, 203, 4, 'k'); c.vline(79, 203, 4, 'k'); c.hline(53, 202, 27, 'k'); c.hline(54, 203, 25, 'e'); rr(c, 44, 206, 45, 21, 4, 'k'); rr(c, 45, 207, 43, 19, 3, 'z'); c.hline(48, 207, 37, 'Z'); c.rect(46, 222, 41, 3, 'y'); c.circ(56, 216, 6, 'k'); c.circ(56, 216, 5, 'x'); for (let i = -4; i <= 4; i += 2) c.hline(56 - Math.round(Math.sqrt(20 - i * i)), 216 + i, Math.round(Math.sqrt(20 - i * i)) * 2 + 1, 'y'); c.rect(67, 211, 17, 6, 'k'); c.rect(68, 212, 15, 4, '1'); c.vline(77, 212, 4, 'r'); for (const x of [70, 76, 82]) { c.circ(x, 221, 1, 'O'); }
  // the lid, leaning on the jar, and a spoon
  c.ellipse(350, 257, 30, 4, 'K'); c.ellipse(348, 235, 19, 22, 'k'); for (let y = -21; y <= 21; y += 1) for (let x = -18; x <= 18; x += 1) if ((x / 18) ** 2 + (y / 21) ** 2 < 1) { const [a, b] = [Math.floor((x + 60) / 4) & 1, Math.floor((y + 60) / 4) & 1]; const d = x * 0.6 + y > 10; c.px(348 + x, 235 + y, d ? (a && b ? 'q' : a || b ? 'r' : 'R') : a && b ? 'w' : a || b ? 'q' : 'r'); }
  // inside the jar: the deep of space
  c.ellipse(240, 262, 100, 4, 'K'); c.rect(IN.x - 4, IN.y - 14, IN.w + 8, IN.h + 16, 'k'); c.grad(IN.x - 2, IN.y - 14, IN.w + 4, IN.h + 14, '000011', 'v', 0.9);
  for (let i = 0; i < 70; i += 1) c.px(Math.round(IN.x + rng() * IN.w), Math.round(IN.y - 6 + rng() * IN.h), rng() < 0.2 ? '4' : '2');
  c.ellipse(240, 66, 92, 5, 'y'); c.ellipse(240, 67, 90, 4, '0'); c.hline(176, 61, 128, 'Z');
}));
/** The glass, drawn over what is in it. */
scene('planets_jar', { w: IN.w + 18, h: IN.h + 34 }, layer('all', { x: 9, y: 24 }, (c) => {
  const [w, h] = [IN.w, IN.h];
  for (let y = -12; y < h + 4; y += 1) { const q = Math.max(0, y - (h - 2)); const e = Math.round(q * q * 0.35); for (const [x, d] of [[-1 + e, -1], [w - e, 1]]) { c.px(x, y, 'z'); c.px(x + d, y, y % 9 < 6 ? 'Z' : 'z'); c.px(x + d * 2, y, 'z'); c.px(x + d * 3, y, 'k'); } }
  c.rect(0, h, w, 3, 'z'); c.hline(3, h + 1, w - 6, 'Z'); c.hline(2, h + 3, w - 4, 'y'); c.hline(1, h + 4, w - 2, 'k');
  for (const [x, y, l, n, col] of [[4, 18, 62, 2, 'X'], [4, 86, 10, 2, 'X'], [8, 24, 40, 1, 'Z'], [w - 6, 12, 30, 1, 'Z'], [w - 6, 50, 74, 1, 'z'], [w - 9, 132, 20, 2, 'Z']]) c.rect(x, y, n, l, col);
  // the thread and the lip
  for (const [y, n, t] of [[-20, 6, 8], [-10, 4, 5]]) { rr(c, -n - 2, y - 1, w + n * 2 + 4, t + 2, 3, 'k'); rr(c, -n - 1, y, w + n * 2 + 2, t, 2, 'z'); c.hline(-n + 1, y, w + n * 2 - 2, 'X'); c.hline(-n, y + 1, w + n * 2, 'Z'); c.hline(-n, y + t - 1, w + n * 2, 'y'); for (const [x, l] of [[12, 22], [40, 6], [w - 30, 12]]) c.rect(x, y + 1, l, Math.max(1, t - 4), 'X'); }
}));

// PLANET over JAM: cream letters in orbit, and jam made of the night sky, still dripping
GLYPHS.J = (g, W, H, T, q) => { g.oct(0, 0, W, H, [0, 0, q, q]); g.hole(T, -1, W - 2 * T, H - T + 1, [0, 0, q >> 1, q >> 1]); g.hole(-1, -1, T + 2, Math.round(H * 0.52)); g.cut(W, H, W - T, H - T); g.cut(0, H, T, H - T); };
GLYPHS.M = (g, W, H, T) => { g.bar(0, 0, T, H); g.bar(W - T, 0, T, H); g.poly([0, 0, T, 0, W / 2, H * 0.42, W / 2, H * 0.78, T * 0.6, T]); g.poly([W, 0, W - T, 0, W / 2, H * 0.42, W / 2, H * 0.78, W - T * 0.6, T]); g.cut(T, Math.round(T * 0.9), T, H); g.cut(W - T - 1, Math.round(T * 0.9), W - T - 1, H); };
pal({ k: '#05030f', 1: '#2a1150', 2: '#4a1a72', 3: '#7a2690', 4: '#b83a96', 5: '#ee5d8a', 6: '#ff9a84', 7: '#ffd29a', 8: '#fff3d8', W: '#ffffff', o: '#ffb347', O: '#ffd86b', c: '#c06a2c', d: '#6e2f38', e: '#3a1838', Z: '#7fe0d8' });
scene('logo_planets', { w: 226, h: 128 }, (c) => {
  const jam = wordPixels(c, 'JAM', { W: 48, H: 48, T: 16, gap: 6 });
  const [x, y] = [34, 50];
  const drips = [[8, 12, 5], [40, 7, 4], [60, 17, 5], [94, 9, 4], [113, 14, 5], [146, 8, 4]];
  for (const [i, len, w] of drips) { c.rect(x + i - 1, y + 44, w + 2, len + 6, 'k'); c.rect(x + i, y + 44, w, len + 6, 'k'); }
  paintWord(c, jam, x, y, { bands: '87665544332', lit: 'W', low: '2', block: ['1', '2'], deep: 6 });
  for (const [i, len, w] of drips) { c.rect(x + i, y + 45, w, len + 3, '3'); c.vline(x + i, y + 45, len + 2, '4'); c.rect(x + i, y + 47 + len, w, 2, '4'); c.px(x + i + 1, y + 47 + len, '7'); c.hline(x + i + 1, y + 50 + len, w - 2, 'k'); }
  const rng = c.rng(4); for (let i = 0; i < 46; i += 1) { const [a, b] = jam.on[Math.floor(rng() * jam.on.length)]; if (b > 12) c.px(x + a, y + b, rng() < 0.35 ? 'W' : '7'); } for (const [a, b] of [[14, 38], [70, 30], [124, 14], [150, 34]]) if (jam.has(a, b)) { c.hline(x + a - 1, y + b, 3, 'W'); c.vline(x + a, y + b - 1, 3, 'W'); }
  // PLANET, with a ring round its A
  const pre = wordPixelsAt(c, 'PLANET', { W: 27, H: 32, T: 9, gap: 4 });
  const [px, py] = [18, 7]; const [rx, ry] = [px + 31 * 2 + 13, py + 11];
  const orbit = (front) => { for (let a = 0; a < 360; a += 1) { const t = (a / 360) * TAU; if ((Math.sin(t) > 0) !== front) continue; for (const [w, col] of [[0, 'O'], [1, 'o'], [2, 'c']]) { const u = Math.cos(t) * (25 - w); const v = Math.sin(t) * (6 - w * 0.6); c.px(Math.round(rx + u + v * 0.35), Math.round(ry + v - u * 0.3), col); } } };
  const under = (front) => { for (let a = 0; a < 720; a += 1) { const t = (a / 720) * TAU; if ((Math.sin(t) > 0) !== front) continue; const u = Math.cos(t) * 25; const v = Math.sin(t) * 6; const [i, j] = [Math.round(rx + u + v * 0.35), Math.round(ry + v - u * 0.3)]; c.rect(i - 1, j - 1, 3, 4, 'k'); } };
  under(false); orbit(false);
  paintWord(c, pre, px, py, { bands: '8877oocc', lit: 'W', low: 'c', block: ['e', 'd'], deep: 4 });
  under(true); orbit(true);
});

scene('pv_planets', { w: 470, h: 210, bg: '#120c2b' }, (c) => {
  let x = 8; NAMES.forEach((_, i) => { if (i > 8) return; const h = HALVES[i]; planetAt(i, x + h, 95 - BODY_R[i], 'calm', 0)(c); x += h * 2 + 9; });
  planetAt(9, 52, 154, 'happy')(c); planetAt(10, 160, 154, 'calm')(c); planetAt(8, 270, 154, 'happy', 5)(c); planetAt(5, 340, 154, 'worry', 9)(c); planetAt(6, 395, 154, 'wow', 18)(c);
});
scene('pv_title_planets', { w: 480, h: 270 }, stamp('title_planets_sky', -80, -90), stamp('title_planets_jar', 150, -90), stamp('title_planets_near', -80, -90), stamp('logo_planets', 52, 6));
scene('pv_planets_room', { w: 480, h: 270 }, stamp('planets_room', -80, -90), stamp('planets_saucer', 210, 26), stamp('planets_jar', 147, 56), stamp('planets_icons', 80, 4));
