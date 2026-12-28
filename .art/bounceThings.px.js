// What is on the board and beside it: pegs, the appliances, the launcher, the meter with its fuses, the roof.
pal(NIGHT);
// ---------------------------------------------------------------- pegs: 20 x 20 each, middle at 10, 10. Rest on top, hit below
const PEG = 20;
/** Calls paint(dx, dy, distance) for every pixel of a shape given as a test. */
const plot = (c, cx, cy, r, test) => { for (let j = -r; j <= r; j += 1) for (let i = -r; i <= r; i += 1) { const col = test(i, j, Math.hypot(i, j)); if (col) c.px(cx + i, cy + j, col); } };
/** An outline in `col` round whatever has been drawn in a cell. */
const rim = (c, x, y, w, h, col) => { const edge = []; for (let j = y; j < y + h; j += 1) for (let i = x; i < x + w; i += 1) if (c.is(i, j, '.') && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => i + a >= x && j + b >= y && i + a < x + w && j + b < y + h && c.is(i + a, j + b, '*'))) edge.push([i, j]); for (const [i, j] of edge) c.px(i, j, col); };
const PEGS = [
  /** plain: a hexagonal bolt */
  (c, x, y, hit) => {
    const [dark, face, lit, top] = hit ? ['d', 'f', 'g', 'W'] : ['c', 'd', 'e', 'f'];
    const hex = (i, j, r) => Math.abs(j) <= r * 0.87 && Math.abs(i) * 0.87 + Math.abs(j) * 0.5 <= r * 0.87;
    plot(c, x, y, 7, (i, j) => (!hex(i, j, 6.6) ? null : !hex(i + 0.6, j + 0.8, 5.8) && i + j > 0 ? dark : !hex(i - 0.7, j - 0.7, 5.6) && i + j < 0 ? top : i + j > 4 ? dark : face));
    c.circ(x, y, 3, dark); c.circ(x, y, 2, hit ? 'W' : 'b'); c.hline(x - 2, y, 5, hit ? 'g' : 'a'); c.px(x - 2, y - 2, lit); c.px(x - 1, y - 3, lit); c.px(x, y - 3, lit);
  },
  /** card: a light bulb, on */
  (c, x, y, hit) => {
    c.circ(x, y - 1, 6, hit ? 'y' : 'o'); c.circ(x, y - 1, 5, hit ? 'Y' : 'O'); c.circ(x - 1, y - 2, 4, hit ? 'W' : 'y');
    c.rect(x - 3, y + 4, 7, 1, hit ? 'O' : 'q'); c.rect(x - 2, y + 5, 5, 3, 'e'); c.hline(x - 2, y + 5, 5, 'g'); c.hline(x - 2, y + 7, 5, 'd');
    if (!hit) { for (const [i, j] of [[-2, 1], [-2, 0], [-1, -1], [0, 0], [1, -1], [2, 0], [2, 1], [-1, 2], [1, 2], [-1, 3], [1, 3]]) c.px(x + i, y + j, 'q'); c.hline(x - 4, y - 4, 2, 'W'); c.vline(x - 5, y - 3, 2, 'W'); } else for (const [i, j] of [[-1, 2], [1, 2], [-1, 3], [1, 3]]) c.px(x + i, y + j, 'O');
  },
  /** gold: an eight-pointed star */
  (c, x, y, hit) => {
    plot(c, x, y, 9, (i, j, d) => { const a = Math.atan2(j, i); const p = 5.4 + 3.6 * Math.abs(Math.cos(a * 4 + 0)) ** 2.4; const q = 5.4 + 2.2 * Math.abs(Math.cos(a * 4)) ** 2.4; const r = Math.abs(Math.sin(a * 2)) < 0.72 ? p : q; if (d > r) return null; if (d > r - 1.4) return i + j < 0 ? (hit ? 'W' : 'Y') : hit ? 'y' : 'q'; return i + j < 1 ? (hit ? 'W' : 'y') : hit ? 'Y' : 'O'; });
    c.circ(x, y, 3, hit ? 'O' : 'q'); c.circ(x, y, 2, hit ? 'W' : 'Y'); c.px(x + 1, y + 1, hit ? 'Y' : 'y');
  },
  /** dead: a burnt plate, square, crossed out */
  (c, x, y, hit) => {
    const [dark, face, lit, mark] = hit ? ['R', 'j', 'm', 'r'] : ['h', 'i', 'l', 'q'];
    c.rect(x - 6, y - 6, 13, 13, face); c.hline(x - 6, y - 6, 12, lit); c.vline(x - 6, y - 6, 12, lit); c.hline(x - 5, y + 6, 12, dark); c.vline(x + 6, y - 5, 12, dark);
    for (const [i, j] of [[-6, -6], [6, 6], [-6, 6], [6, -6], [5, 6], [6, 5]]) c.px(x + i, y + j, '_');
    for (let i = -3; i <= 3; i += 1) for (const s of [1, -1]) { c.px(x + i, y + i * s, mark); c.px(x + i + 1, y + i * s, mark); c.px(x + i, y + i * s + 1, dark); }
    c.px(x + 4, y - 5, 'k'); c.px(x + 5, y - 4, 'k'); c.px(x - 5, y + 4, 'k');
  },
];
// The bolts that fairy lights hang on: a small bulb in one of three colours, off the middle, on a bolt that stays one.
for (const [low, dark, face, pale] of [['v', 'V', 'x', 'X'], ['p', 'q', 'O', 'Y'], ['t', 'T', 'u', 'U']]) PEGS.push((c, x, y, hit) => {
  c.hline(x - 8, y - 7, 5, 's'); c.hline(x + 4, y - 7, 4, 's'); c.px(x - 8, y - 6, 'S'); c.px(x - 4, y - 7, 'S'); c.px(x + 7, y - 6, 'S'); c.rect(x - 2, y - 8, 5, 3, 'c'); c.hline(x - 2, y - 8, 4, 'f'); c.hline(x - 2, y - 6, 3, 'e'); // its wire and socket
  plot(c, x, y, 7, (i, j, d) => { const v = i + j * 0.9; if (d > 5.8) return null; if (d > 4.7) return hit ? face : v < -1 ? dark : low; return hit ? (d < 3 ? 'W' : pale) : v < -4 ? pale : v < 1.5 ? face : v < 5 ? dark : low; });
  c.rect(x - 3, y - 3, 2, 2, 'W'); c.px(x + 2, y + 3, hit ? 'W' : face); if (hit) for (const [i, j] of [[-8, 2], [8, 2], [0, 8], [-6, 7], [6, 7]]) c.px(x + i, y + j, pale);
});
scene('bounce_pegs', { w: PEG * PEGS.length, h: PEG * 2 }, (c) => PEGS.forEach((peg, i) => { for (const f of [0, 1]) { peg(c, i * PEG + 10, f * PEG + 10, f); rim(c, i * PEG, f * PEG, PEG, PEG, 'k'); } }));

// Two paints of their own: a green kitchen of long ago, and pink china.
const KITCHEN = { deep: '#3a4a28', dark: '#5a6e34', face: '#8b9f4b', lit: '#b9c66f', edge: '#e2e6a6' };
const CHINA = { deep: '#5a2440', dark: '#984761', mid: '#cf6f7d', face: '#ee9a97', lit: '#ffcabb', edge: '#fff0e2' };
/** Fills every pixel of a rectangle that `tone` has a colour for, from its place inside. */
const paint = (c, x, y, w, h, tone) => { for (let j = 0; j < h; j += 1) for (let i = 0; i < w; i += 1) { const t = tone(i, j); if (t) c.px(x + i, y + j, t); } };
/** A round thing lit from the upper left, in tones from dark to light. squash: height for width. */
const ball = (c, x, y, r, tones, squash = 1) => { for (let j = -Math.ceil(r * squash); j <= Math.ceil(r * squash); j += 1) for (let i = -Math.ceil(r); i <= Math.ceil(r); i += 1) { const [u, v] = [i / (r + 0.3), j / (r * squash + 0.3)]; if (u * u + v * v > 1) continue; const light = Math.sqrt(Math.max(0, 1 - u * u - v * v)) * 0.55 - u * 0.5 - v * 0.62; c.px(x + i, y + j, tones[Math.max(0, Math.min(tones.length - 1, Math.floor(((light + 0.5) / 1.42) * tones.length)))]); } };
/** A small coloured lamp on a wire: its cap, the glass, a shine. */
const lampOn = (c, x, y, r, [dark, face, pale], on) => {
  c.rect(x - 1, y - r - 2, 3, 2, 'c'); c.hline(x - 1, y - r - 2, 2, 'f');
  c.circ(x, y, r, on ? face : dark); c.px(x, y + r + 1, on ? face : dark); if (r > 2) c.hline(x - 1, y + r + 1, 3, on ? face : dark);
  c.circ(x, y, r - 1, on ? pale : face); if (r > 2) c.circ(x - 1, y - 1, Math.max(0, r - 3), on ? 'W' : pale); c.px(x - 1, y - 1, 'W'); if (on) c.px(x, y, 'W');
};
const FAIRY_LAMPS = [['R', 'r', 'X'], ['q', 'O', 'Y'], ['T', 'u', 'U'], ['V', 'x', 'X']];

// ---------------------------------------------------------------- appliances: 28 x 28 each, middle at 14, 14. Rest on top, working below
const GAD = 28;
const APPLIANCES = [
  /** toaster */
  (c, x, y, on) => {
    const b = on ? 1 : 0;
    rr(c, x - 10, y - 4 + b, 20, 13 - b, 4, 'R'); rr(c, x - 10, y - 4 + b, 20, 11 - b, 4, 'r'); c.hline(x - 7, y - 4 + b, 14, 'g'); c.hline(x - 8, y - 3 + b, 16, 'k'); if (on) c.hline(x - 7, y - 3 + b, 14, 'O');
    // the bread stands in the slot, behind the lip of the metal top
    for (const dx of [-7, 0]) { const top = on ? y - 14 : y - 10; const h = on ? 9 : 8; rr(c, x + dx, top, 7, h, 2, 'm'); rr(c, x + dx + 1, top + 1, 5, h - (on ? 2 : 1), 1, 'n'); c.hline(x + dx + 1, top, 5, 'l'); c.px(x + dx + 2, top + 3, 'w'); c.px(x + dx + 4, top + 5, 'm'); if (!on) c.hline(x + dx, y - 3, 7, 'l'); }
    c.hline(x - 9, y - 2 + b, 18, on ? 'Y' : 'g'); c.hline(x - 9, y - 1 + b, 18, 'f'); c.hline(x - 6, y + b, 12, 'X'); c.vline(x - 9, y + 1 + b, 4, 'X');
    c.rect(x - 4, y + 3, 6, 3, 'R'); c.hline(x - 4, y + 3, 6, on ? 'Y' : 'k'); c.vline(x + 7, y + 1, 5, 'k'); c.rect(x + 8, y + (on ? 4 : 0), 4, 3, 'd'); c.hline(x + 8, y + (on ? 4 : 0), 4, 'g');
    c.rect(x - 8, y + 9, 4, 2, 'c'); c.rect(x + 4, y + 9, 4, 2, 'c');
  },
  /** lava lamp */
  (c, x, y, on) => {
    c.poly([x - 3, y - 9, x + 4, y - 9, x + 6, y + 5, x - 5, y + 5], on ? 'x' : 'V'); c.poly([x + 1, y - 9, x + 4, y - 9, x + 6, y + 5, x + 3, y + 5], on ? 'V' : 'v'); c.line(x - 2, y - 7, x - 4, y + 3, on ? 'X' : 'x');
    if (on) { c.circ(x - 1, y - 5, 2, 'y'); c.circ(x + 2, y + 1, 2, 'y'); c.px(x - 2, y - 6, 'W'); c.px(x + 1, y, 'W'); c.circ(x - 1, y + 4, 1, 'O'); } else { c.circ(x, y + 3, 2, 'O'); c.circ(x + 1, y - 3, 1, 'O'); c.hline(x - 3, y + 5, 7, 'o'); c.px(x - 1, y + 2, 'y'); }
    c.poly([x - 2, y - 12, x + 3, y - 12, x + 4, y - 8, x - 3, y - 8], 'e'); c.hline(x - 2, y - 12, 5, 'g'); c.vline(x + 3, y - 11, 3, 'd');
    c.poly([x - 6, y + 5, x + 7, y + 5, x + 4, y + 8, x + 8, y + 12, x - 7, y + 12, x - 3, y + 8], 'e'); c.poly([x + 2, y + 5, x + 7, y + 5, x + 4, y + 8, x + 8, y + 12, x + 3, y + 12], 'd'); c.hline(x - 6, y + 5, 12, 'g'); c.line(x - 3, y + 8, x - 6, y + 11, 'g');
  },
  /** kettle */
  (c, x, y, on) => {
    const lid = on ? -3 : 0;
    for (const [i, j] of [[-6, -6], [-6, -8], [-5, -10], [-3, -11], [-1, -12], [1, -12], [3, -11], [5, -10], [6, -8], [6, -6]]) c.rect(x + i - 1, y + j, 2, 2, i < 0 ? 'e' : 'd');
    c.poly([x + 6, y + 3, x + 12, y - 5, x + 13, y - 3, x + 9, y + 7], 'T'); c.line(x + 7, y + 2, x + 12, y - 5, 'u'); c.hline(x + 11, y - 6, 3, 'g');
    c.poly([x - 7, y - 4, x + 7, y - 4, x + 10, y + 5, x + 8, y + 10, x - 8, y + 10, x - 10, y + 5], 'T'); c.poly([x - 7, y - 4, x + 3, y - 4, x + 5, y + 5, x + 3, y + 8, x - 7, y + 8, x - 10, y + 5], 'u'); c.poly([x - 7, y - 4, x - 3, y - 4, x - 5, y + 6, x - 9, y + 5], 'U'); c.hline(x - 7, y + 10, 15, 't');
    c.rect(x - 5, y - 6 + lid, 11, 2, 'e'); c.hline(x - 5, y - 6 + lid, 9, 'g'); c.rect(x - 1, y - 8 + lid, 3, 2, 'k'); c.px(x - 1, y - 8 + lid, 'r'); c.px(x, y - 8 + lid, 'r'); if (on) c.hline(x - 5, y - 4, 11, 'Y');
    if (on) { for (const [i, j, r] of [[12, -9, 1], [10, -12, 1], [-8, -9, 1]]) c.circ(x + i, y + j, r, 'W'); c.px(x + 13, y - 11, '7'); }
  },
  /** extension cord */
  (c, x, y, on) => {
    const wire = on ? 'y' : 'o'; const low = on ? 'O' : 'q';
    for (const [dx, dy] of [[0, 1], [0, 0]]) { c.line(x - 10, y + 2 + dy, x - 12, y + 6 + dy, dy ? low : wire, 2); c.line(x - 12, y + 6 + dy, x - 8, y + 10 + dy, dy ? low : wire, 2); c.line(x - 8, y + 10 + dy, x + 3, y + 8 + dy, dy ? low : wire, 2); }
    c.rect(x + 4, y + 6, 6, 6, 'd'); c.hline(x + 4, y + 6, 6, 'f'); c.rect(x + 10, y + 7, 3, 1, 'g'); c.rect(x + 10, y + 10, 3, 1, 'g');
    rr(c, x - 12, y - 8, 24, 12, 3, 'z'); rr(c, x - 12, y - 8, 24, 10, 3, 'w'); c.hline(x - 9, y - 8, 18, 'W');
    for (const dx of [-8, 0, 8]) { c.circ(x + dx, y - 3, 3, on ? 'O' : 'd'); c.circ(x + dx, y - 3, 2, on ? 'Y' : 'b'); c.px(x + dx - 1, y - 3, 'k'); c.px(x + dx + 1, y - 3, 'k'); }
    if (on) for (const [i, j] of [[-8, -10], [0, -11], [8, -10]]) { c.px(x + i, y + j, 'Y'); c.px(x + i + 1, y + j - 1, 'y'); c.px(x + i - 1, y + j - 2, 'y'); }
  },
  /** speaker */
  (c, x, y, on) => {
    c.rect(x - 8, y - 11, 16, 23, 'l'); c.rect(x + 4, y - 11, 4, 23, 'j'); c.hline(x - 8, y - 11, 16, 'n'); c.vline(x - 8, y - 11, 23, 'm'); c.rect(x - 6, y - 9, 12, 19, 'h');
    const cone = (cy, r) => { c.circ(x, cy, r, on ? 'g' : 'e'); c.circ(x, cy, r - 1, 'b'); c.circ(x, cy, Math.max(1, r - 3 + (on ? 1 : 0)), on ? 'f' : 'd'); c.circ(x, cy, r > 4 ? 1 : 0, on ? 'W' : 'a'); };
    cone(y - 5, 3); cone(y + 4, 5);
    if (on) for (const s of [-1, 1]) for (const [i, l] of [[10, 3], [12, 5]]) for (let j = -l; j <= l; j += 1) c.px(x + s * (i - (Math.abs(j) > l - 2 ? 1 : 0)), y + 4 + j, i === 10 ? 'u' : 'T');
  },
  /** mattress */
  (c, x, y, on) => {
    const t = on ? y - 9 : y - 5; const b = y + 9;
    for (const dx of [-9, -4, 1, 6]) { const n = b - t - 8; for (let j = 0; j < n; j += 1) { const q = Math.floor((j * 4) / n) % 2 ? j % Math.max(1, Math.round(n / 4)) : 3 - (j % Math.max(1, Math.round(n / 4))); c.px(x + dx + Math.max(0, Math.min(3, q)), t + 8 + j, 'f'); c.px(x + dx + Math.max(0, Math.min(3, q)) + 1, t + 8 + j, 'd'); } }
    rr(c, x - 12, t, 24, 8, 3, '4'); rr(c, x - 12, t, 24, 7, 3, 'w'); for (let i = -10; i < 11; i += 4) { c.vline(x + i, t + 1, 6, '5'); c.vline(x + i + 1, t + 1, 6, '4'); } c.hline(x - 9, t, 18, 'W'); if (on) { c.px(x - 12, t - 2, 'Y'); c.px(x + 11, t - 2, 'Y'); c.vline(x, t - 4, 3, 'Y'); }
    c.rect(x - 11, b, 22, 3, 'l'); c.hline(x - 11, b, 22, 'n'); c.rect(x - 10, b + 3, 2, 1, 'j'); c.rect(x + 8, b + 3, 2, 1, 'j');
  },
  /** record player */
  (c, x, y, on) => {
    rr(c, x - 12, y - 10, 24, 21, 2, 'j'); rr(c, x - 12, y - 10, 24, 19, 2, 'l'); c.hline(x - 10, y - 10, 20, 'n'); c.vline(x - 12, y - 8, 15, 'm');
    c.circ(x - 2, y - 1, 8, 'k'); c.ring(x - 2, y - 1, 7, on ? 'd' : 'b'); c.ring(x - 2, y - 1, 5, on ? 'c' : 'b');
    for (let j = -7; j <= 7; j += 1) for (let i = -7; i <= 7; i += 1) { const d = Math.hypot(i, j); if (d > 3.4 && d < 7.4 && Math.cos(2 * (Math.atan2(j, i) + (on ? 1.5 : 0.7))) > 0.88) c.px(x - 2 + i, y - 1 + j, on ? 'g' : 'd'); }
    c.circ(x - 2, y - 1, 3, on ? 'O' : 'r'); c.circ(x - 2, y - 1, 2, on ? 'Y' : 'r'); c.px(x - 2, y - 1, 'k');
    c.circ(x + 9, y - 7, 1, 'g'); if (on) { c.line(x + 9, y - 6, x + 7, y + 1, 'W'); c.line(x + 7, y + 1, x + 4, y + 3, 'W'); } else { c.line(x + 9, y - 6, x + 9, y + 4, 'f'); c.px(x + 8, y + 5, 'g'); }
    c.px(x + 9, y + 7, on ? 'S' : 'k'); c.px(x + 7, y + 7, 'k'); c.rect(x - 10, y + 11, 3, 1, 'h'); c.rect(x + 7, y + 11, 3, 1, 'h');
  },
  /** surge protector */
  (c, x, y, on) => {
    c.rect(x - 5, y - 13, 2, 4, 'g'); c.rect(x + 3, y - 13, 2, 4, 'g');
    const shield = (g, col, shade) => { c.poly([x - 10 + g, y - 10 + g, x + 10 - g, y - 10 + g, x + 10 - g, y + 2, x + 6 - g * 0.5, y + 8 - g, x, y + 12 - g, x - 6 + g * 0.5, y + 8 - g, x - 10 + g, y + 2], col); if (shade) c.poly([x, y - 10 + g, x + 10 - g, y - 10 + g, x + 10 - g, y + 2, x + 6 - g * 0.5, y + 8 - g, x, y + 12 - g], shade); };
    shield(0, on ? 'U' : 'w', on ? 'u' : 'z'); shield(2, on ? 'u' : 's', on ? 'T' : 't');
    c.poly([x + 2, y - 7, x - 5, y + 2, x - 1, y + 2, x - 3, y + 8, x + 5, y - 2, x + 1, y - 2, x + 4, y - 7], on ? 'W' : 'y'); if (!on) c.line(x + 1, y - 7, x - 4, y + 1, 'Y');
  },
  /** fan */
  (c, x, y, on) => {
    c.rect(x - 1, y + 5, 3, 5, 'e'); c.vline(x - 1, y + 5, 5, 'g'); rr(c, x - 7, y + 9, 15, 4, 2, 'T'); c.hline(x - 5, y + 9, 11, 'u');
    c.circ(x, y - 3, 10, on ? 'g' : 'e'); c.circ(x, y - 3, 9, 'a');
    for (let j = -8; j <= 8; j += 1) for (let i = -8; i <= 8; i += 1) { const d = Math.hypot(i, j); if (d > 8.4 || d < 2) continue; const t = Math.atan2(j, i) * 3 + d * (on ? 0.5 : 0.18) + (on ? 1.2 : 0); const v = Math.cos(t); if (on ? v > -0.35 : v > 0.25) c.px(x + i, y - 3 + j, on ? (v > 0.55 ? 'U' : 'u') : v > 0.8 ? 'u' : 'T'); }
    for (const k of [0, 1, 2, 3]) { const t = (k / 4) * Math.PI + 0.4; c.line(Math.round(x + Math.cos(t) * 8), Math.round(y - 3 + Math.sin(t) * 8), Math.round(x - Math.cos(t) * 8), Math.round(y - 3 - Math.sin(t) * 8), on ? 'c' : 'd'); }
    c.ring(x, y - 3, 10, on ? 'W' : 'f'); c.circ(x, y - 3, 2, 'R'); c.circ(x, y - 3, 1, 'r'); c.px(x - 1, y - 4, 'X');
    if (on) for (const [i, l] of [[-8, 2], [-3, 3], [3, 3], [8, 2]]) c.vline(x + i, y - 13, l - 1, '7');
  },
  /** night light: a moon on a plug */
  (c, x, y, on) => {
    c.rect(x - 4, y + 6, 9, 5, 'z'); c.rect(x - 4, y + 6, 8, 4, 'w'); c.rect(x - 2, y + 11, 1, 2, 'g'); c.rect(x + 2, y + 11, 1, 2, 'g');
    plot(c, x, y - 2, 10, (i, j, d) => { if (d > 9.6 || Math.hypot(i - 4.6, j + 2.6) < 7.4) return null; return on ? (i + j < -4 ? 'W' : i + j < 5 ? 'Y' : 'y') : i + j < -6 ? 'Y' : i + j < 4 ? 'y' : 'O'; });
    c.px(x - 6, y - 1, on ? 'O' : 'q'); c.px(x - 5, y - 1, on ? 'O' : 'q'); c.px(x - 3, y + 3, on ? 'O' : 'q'); c.px(x - 2, y + 3, on ? 'O' : 'q');
    for (const [i, j, r] of [[5, -7, 1], [8, 0, 0], [3, -1, 0]]) { c.px(x + i, y + j, on ? 'W' : 'O'); if (r) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.px(x + i + a, y + j + b, on ? 'y' : 'q'); }
  },
  /** battery: what is in it is drawn by the game, in the window */
  (c, x, y, on) => {
    c.rect(x - 3, y - 13, 7, 3, 'f'); c.hline(x - 3, y - 13, 6, 'W');
    rr(c, x - 8, y - 11, 17, 24, 2, 'j'); rr(c, x - 8, y - 11, 15, 23, 2, on ? 'O' : 'q'); c.vline(x - 7, y - 9, 19, on ? 'Y' : 'o'); c.rect(x - 8, y - 11, 17, 5, on ? 'g' : 'd'); c.hline(x - 7, y - 11, 14, on ? 'W' : 'f'); c.hline(x - 8, y - 6, 17, 'k');
    c.rect(x - 4, y - 4, 9, 14, 'k'); c.rect(x - 3, y - 3, 7, 12, on ? 'Y' : 'K');
    c.poly([x + 1, y - 2, x - 3, y + 4, x, y + 4, x - 1, y + 9, x + 4, y + 2, x + 1, y + 2, x + 2, y - 2], on ? 'W' : 'd');
  },
  /** doorbell */
  (c, x, y, on) => {
    const s = on ? 1 : 0;
    c.rect(x - 1 + s, y - 13, 3, 3, 'e'); c.px(x - 1 + s, y - 13, 'g');
    plot(c, x + s, y, 11, (i, j) => { const half = j < -9 ? 0 : j < 0 ? 4 + Math.sqrt(Math.max(0, 1 - ((j) / 10) ** 2)) * 3.4 : 7.4 + (j > 4 ? (j - 4) * 1.1 : 0); if (j < -10 || j > 7 || Math.abs(i) > half) return null; const v = i / half; return on ? (v < -0.35 ? 'W' : v < 0.35 ? 'Y' : 'y') : v < -0.5 ? 'Y' : v < 0.1 ? 'y' : v < 0.6 ? 'O' : 'o'; });
    c.rect(x - 11 + s, y + 7, 23, 2, on ? 'y' : 'O'); c.hline(x - 11 + s, y + 7, 14, on ? 'W' : 'y'); c.hline(x - 10 + s, y + 9, 21, 'q');
    c.circ(x - (on ? 3 : 0), y + 11, 2, 'e'); c.px(x - 1 - (on ? 3 : 0), y + 10, 'g');
    if (on) for (const d of [-1, 1]) for (const [i, l] of [[12, 2], [13, 0]]) c.vline(x + d * i, y - 5 - (i === 12 ? l : -1), i === 12 ? 6 : 2, i === 12 ? 'O' : 'y');
  },
  /** washing machine */
  (c, x, y, on) => {
    rr(c, x - 10, y - 12, 21, 24, 2, 'm'); rr(c, x - 10, y - 12, 20, 23, 2, 'z'); rr(c, x - 10, y - 12, 18, 23, 2, 'w'); c.hline(x - 8, y - 12, 16, 'W'); c.vline(x - 10, y - 10, 19, 'W');
    c.rect(x - 9, y - 10, 17, 5, 'T'); c.hline(x - 9, y - 10, 17, 'u'); c.hline(x - 9, y - 6, 17, 't'); c.rect(x + 8, y - 10, 2, 5, 't');
    c.rect(x - 8, y - 9, 6, 2, 'w'); c.hline(x - 8, y - 8, 6, 'z'); c.rect(x + 1, y - 9, 2, 2, on ? 'S' : 'k'); c.rect(x + 5, y - 9, 2, 2, 'w'); c.px(x + (on ? 6 : 5), y - (on ? 8 : 9), 'r');
    c.hline(x - 10, y - 5, 20, 'z');
    plot(c, x - 1, y + 3, 8, (i, j, d) => (d > 7.6 ? null : d > 5.4 ? (i + j < -5 ? 'W' : i + j < 1 ? 'g' : i + j < 6 ? 'f' : 'd') : d > 4.7 ? 'k' : on ? (Math.cos(Math.atan2(j, i) * 2 - d * 1.1) > 0.35 ? 'U' : Math.cos(Math.atan2(j, i) * 2 - d * 1.1) > -0.35 ? 'u' : 'T') : j > 1 ? (i < -1 ? 'x' : i < 2 ? 'r' : 'V') : j === 1 && i % 3 ? '4' : '1'));
    if (on) { c.px(x - 1, y + 3, 'W'); c.circ(x + 11, y - 9, 1, '7'); c.px(x + 12, y - 12, 'W'); c.px(x - 12, y - 8, '7'); } else { c.px(x - 4, y + 1, '7'); c.px(x - 3, y, '7'); c.px(x - 2, y - 1, '5'); }
    c.rect(x + 6, y + 2, 2, 4, 'd'); c.px(x + 6, y + 2, 'g');
    c.hline(x - 8, y + 10, 15, 'z'); c.px(x - 9, y + 9, 'm'); c.px(x - 9, y + 10, 'm'); c.rect(x - 9, y + 12, 4, 1, 'c'); c.rect(x + 5, y + 12, 4, 1, 'c');
  },
  /** coffee maker */
  (c, x, y, on) => {
    const G = KITCHEN;
    c.rect(x + 4, y - 5, 8, 15, G.dark); c.rect(x + 4, y - 5, 5, 15, G.face); c.vline(x + 4, y - 4, 13, G.deep); c.vline(x + 5, y - 4, 13, G.lit); c.rect(x + 7, y - 1, 2, 8, '2'); c.rect(x + 7, y + (on ? 4 : 1), 2, on ? 3 : 6, '5'); // what water is left
    rr(c, x - 11, y - 13, 23, 10, 3, G.deep); rr(c, x - 11, y - 13, 23, 9, 3, G.dark); rr(c, x - 11, y - 13, 20, 8, 3, G.face); c.hline(x - 8, y - 13, 16, G.edge); c.hline(x - 9, y - 12, 15, G.lit); c.vline(x - 11, y - 10, 4, G.lit);
    c.rect(x - 7, y - 10, 7, 3, 'k'); c.hline(x - 6, y - 9, 5, on ? 'u' : 't'); c.rect(x + 4, y - 10, 3, 3, 'k'); c.rect(x + 4, y - 10, 2, 2, on ? 'O' : 'r');
    c.rect(x - 7, y - 3, 7, 1, 'c'); c.rect(x - 5, y - 2, 3, 1, 'd'); if (on) c.vline(x - 4, y - 1, 5, 'm');
    rr(c, x - 12, y + 9, 24, 4, 1, 'b'); c.hline(x - 11, y + 9, 22, 'e'); c.hline(x - 9, y + 9, 11, on ? 'O' : 'l');
    c.vline(x - 12, y + 2, 5, 'k'); c.rect(x - 11, y + 1, 2, 1, 'k'); c.rect(x - 11, y + 6, 2, 1, 'k');
    paint(c, x - 10, y - 1, 13, 10, (i, j) => { const l = j < 5 ? 1 : 0; const w = j < 1 ? 11 : 12; if (i < l || i > w - l + (j < 1 ? 0 : 0)) return null; if (j === 0) return i < 9 ? 'e' : 'c'; const edge = i === l || i === w - l || j === 9; const top = on ? 3 : 6; return edge ? (i < 6 ? '7' : '5') : j === top ? 'm' : j > top ? (i > 8 ? 'i' : 'j') : i > 8 ? '1' : '2'; });
    c.vline(x - 7, y + 1, 5, '7'); c.px(x - 6, y + 1, 'W');
    if (on) for (const [i, j] of [[-10, -1], [-11, -3], [1, -2], [2, -1]]) c.px(x + i, y + j, '7');
  },
  /** fairy lights, on a rail */
  (c, x, y, on) => {
    c.rect(x - 13, y - 12, 26, 4, 'j'); c.rect(x - 13, y - 12, 26, 3, 'l'); c.hline(x - 13, y - 12, 26, 'n'); for (const dx of [-9, 1, 8]) c.hline(x + dx, y - 11, 3, 'm');
    const swag = (x0, x1, y0, deep) => { for (let i = x0; i <= x1; i += 1) { const u = (i - x0) / (x1 - x0); const j = Math.round(4 * u * (1 - u) * deep); c.px(x + i, y + y0 + j, i % 4 < 2 ? 'S' : 's'); c.px(x + i, y + y0 + j + 1, 't'); } };
    swag(-12, 12, -8, 12); swag(-12, 0, -8, 5); swag(0, 12, -8, 5);
    for (const [i, j, k] of [[-9, 4, 1], [-3, 9, 2], [4, 9, 0], [10, 4, 1], [-6, -1, 3], [0, -4, 0], [6, -1, 2]]) lampOn(c, x + i, y + j - 1, 2, FAIRY_LAMPS[k], on);
  },
  /** piggy bank */
  (c, x, y, on) => {
    const C = CHINA; const j = on ? -1 : 0;
    for (const [dx, a, b] of [[-7, C.mid, C.dark], [-2, C.dark, C.deep], [3, C.mid, C.dark], [8, C.dark, C.deep]]) { c.rect(x + dx, y + 6 + j, 4, 6 - j, b); c.rect(x + dx, y + 6 + j, 2, 5 - j, a); }
    c.line(x + 12, y - 1 + j, x + 13, y - 3 + j, C.mid); c.px(x + 12, y - 4 + j, C.face); c.px(x + 11, y - 3 + j, C.mid);
    ball(c, x + 1, y + 1 + j, 11, [C.deep, C.dark, C.mid, C.mid, C.face, C.face, C.lit, C.edge], 0.74);
    c.poly([x - 6, y - 5 + j, x - 7, y - 11 + j, x - 1, y - 7 + j], C.mid); c.line(x - 7, y - 10 + j, x - 6, y - 6 + j, C.lit); c.px(x - 4, y - 7 + j, C.dark);
    rr(c, x - 13, y - 1 + j, 6, 7, 2, C.dark); rr(c, x - 13, y - 1 + j, 5, 6, 2, C.face); c.vline(x - 13, y + 1 + j, 2, C.edge); c.hline(x - 12, y - 1 + j, 3, C.edge); c.vline(x - 12, y + 1 + j, 2, C.deep); c.vline(x - 10, y + 1 + j, 2, C.deep);
    if (on) { c.px(x - 7, y - 2 + j, 'k'); c.hline(x - 6, y - 3 + j, 2, 'k'); c.px(x - 4, y - 2 + j, 'k'); } else { c.rect(x - 6, y - 3 + j, 2, 3, 'k'); c.px(x - 6, y - 3 + j, 'W'); }
    c.px(x - 5, y + 2 + j, 'r'); c.px(x - 4, y + 2 + j, 'r');
    for (const [a, b] of [[5, 1], [4, 2], [6, 2], [5, 3]]) c.px(x + a, y + b + j, 'W'); c.px(x + 5, y + 2 + j, 'O'); // a painted flower
    c.hline(x - 1, y - 7 + j, 7, C.deep); if (on) { c.rect(x - 1, y - 13, 6, 4, 'q'); c.rect(x, y - 14, 4, 6, 'q'); c.rect(x, y - 13, 4, 4, 'O'); c.vline(x, y - 13, 3, 'Y'); c.hline(x + 1, y - 13, 2, 'Y'); c.vline(x + 2, y - 12, 2, 'q'); } else { c.rect(x - 1, y - 10, 6, 3, 'q'); c.rect(x, y - 11, 4, 4, 'O'); c.vline(x, y - 10, 3, 'Y'); c.hline(x + 1, y - 11, 2, 'Y'); c.vline(x + 2, y - 9, 2, 'q'); }
  },
];
scene('bounce_gadgets', { w: GAD * APPLIANCES.length, h: GAD * 2 }, ...APPLIANCES.flatMap((thing, i) => [0, 1].map((f) => clip([i * GAD, f * GAD, GAD, GAD], (c) => { thing(c, i * GAD + 14, f * GAD + 14, f); rim(c, i * GAD, f * GAD, GAD, GAD, 'k'); }))));

// ---------------------------------------------------------------- the launcher: 25 turns from -1.2 to 1.2, 52 x 34 each, pivot at 26, 8
const LAUNCH = { w: 52, h: 34, x: 26, y: 8, n: 25 };
scene('bounce_launcher', { w: LAUNCH.w * 5, h: LAUNCH.h * 5 }, (c) => {
  for (let f = 0; f < LAUNCH.n; f += 1) {
    const a = -1.2 + f * 0.1; const X = (f % 5) * LAUNCH.w; const Y = Math.floor(f / 5) * LAUNCH.h; const [cx, cy] = [X + LAUNCH.x, Y + LAUNCH.y];
    const at = (along, aside) => [cx + Math.sin(a) * along + Math.cos(a) * aside, cy + Math.cos(a) * along - Math.sin(a) * aside];
    // every pixel is asked where it is along the barrel, so its shading turns with it
    for (let j = 0; j < LAUNCH.h; j += 1) for (let i = 0; i < LAUNCH.w; i += 1) {
      const [dx, dy] = [X + i - cx, Y + j - cy]; const along = dx * Math.sin(a) + dy * Math.cos(a); const aside = dx * Math.cos(a) - dy * Math.sin(a); const d = Math.hypot(dx, dy);
      let col = null;
      if (along > 2 && along < 20) { const half = along > 16 ? 6.4 : along > 13 ? 4 : 5; if (Math.abs(aside) <= half) { const v = aside / half; const lit = -v * Math.sign(Math.cos(a)); col = along > 16 ? (along > 18.4 ? 'n' : lit > 0.35 ? 'f' : lit < -0.45 ? 'c' : 'e') : along > 12.6 ? 'b' : Math.floor(along) % 3 === 0 ? 'j' : lit > 0.4 ? 'n' : lit < -0.4 ? 'l' : 'm'; } }
      if (d <= 7.2) col = d > 6 ? (dx + dy < 0 ? 'f' : 'c') : dx + dy < -4 ? 'g' : dx + dy < 2 ? 'e' : 'd';
      if (d <= 3.4) col = d > 2.4 ? 'k' : dx + dy < 0 ? 'U' : 'u';
      if (col) c.px(X + i, Y + j, col);
    }
    rim(c, X, Y, LAUNCH.w, LAUNCH.h, 'k'); at(0, 0);
  }
});

// ---------------------------------------------------------------- the meter on the left: 74 x 198. The game fills in tube, numbers and fuses
scene('bounce_meter', { w: 74, h: 198 }, (c) => {
  // two legs and a cable in the back
  c.rect(8, 186, 8, 12, 'k'); c.rect(9, 186, 6, 12, 'c'); c.rect(58, 186, 8, 12, 'k'); c.rect(59, 186, 6, 12, 'b');
  rr(c, 0, 0, 73, 190, 5, 'k'); rr(c, 1, 1, 71, 188, 4, 'b'); rr(c, 1, 1, 69, 186, 4, 'c'); c.hline(5, 1, 62, 'f'); c.hline(3, 2, 66, 'd'); c.vline(1, 5, 180, 'e'); c.vline(2, 4, 182, 'd');
  for (const [x, y] of [[4, 5], [67, 5], [4, 183], [67, 183], [4, 118], [67, 118]]) { c.circ(x, y, 1, 'g'); c.px(x + 1, y + 1, 'b'); c.px(x, y, 'd'); }
  // paint that has come off, along the bottom and under the screws
  for (const [x, y, l] of [[4, 8, 9], [67, 9, 6], [4, 121, 7], [67, 121, 12], [11, 176, 10], [50, 172, 14]]) for (let j = 0; j < l; j += 1) if (j < l - 3 || j % 2) c.px(x + (j > l * 0.6 ? 1 : 0), y + j, 'l');
  c.poly([1, 186, 1, 174, 6, 178, 12, 176, 18, 183, 30, 182, 36, 187, 1, 187], 'j'); c.poly([2, 186, 2, 178, 6, 181, 12, 180, 18, 186], 'l');
  const glass = (x, y, w, h) => { c.rect(x - 2, y - 2, w + 4, h + 4, 'k'); c.box(x - 1, y - 1, w + 2, h + 2, 'l'); c.hline(x - 1, y + h, w + 2, 'n'); c.rect(x, y, w, h, 'K'); };
  glass(9, 10, 55, 11); // the block's name
  // the tube
  rr(c, 7, 27, 16, 73, 6, 'k'); rr(c, 8, 28, 14, 71, 5, 'd'); c.vline(9, 33, 61, 'g'); rr(c, 10, 30, 10, 67, 4, 'k'); rr(c, 11, 31, 8, 65, 3, 'K');
  for (let i = 0; i <= 8; i += 1) c.hline(24, 32 + i * 8, i % 4 ? 2 : 4, i % 4 ? 'd' : 'f');
  glass(31, 45, 34, 13); // still to go
  glass(31, 73, 34, 22); // the combo
  // five sockets for the blocks of the night
  for (let i = 0; i < 5; i += 1) { const x = 9 + i * 11; c.rect(x, 103, 11, 13, 'k'); c.rect(x + 1, 104, 9, 11, 'a'); c.hline(x + 1, 115, 9, 'e'); }
  c.hline(9, 119, 55, 'b'); c.hline(9, 120, 55, 'e');
  // the fuse box
  c.rect(8, 126, 57, 52, 'k'); c.rect(9, 127, 55, 50, 'a'); c.box(9, 127, 55, 50, 'l'); c.hline(9, 176, 55, 'n');
  for (const x of [23, 50]) for (const y of [131, 169]) { c.rect(x - 7, y, 15, 5, 'k'); c.rect(x - 6, y + 1, 13, 3, 'm'); c.hline(x - 6, y + 1, 13, 'n'); }
});
// A fuse: whole, then blown. 18 x 40
scene('bounce_fuse', { w: 36, h: 40 }, (c) => {
  for (const f of [0, 1]) {
    const x = f * 18;
    rr(c, x + 2, 0, 14, 40, 3, 'k');
    c.rect(x + 4, 8, 10, 24, f ? 'i' : 'q'); if (!f) { c.rect(x + 5, 8, 8, 24, 'o'); c.rect(x + 6, 9, 6, 22, 'O'); }
    if (f) { c.rect(x + 5, 9, 8, 22, 'h'); for (const [i, j] of [[6, 12], [7, 13], [11, 15], [10, 22], [6, 24], [8, 27], [12, 26], [7, 19]]) c.px(x + i, j, 'k'); c.vline(x + 9, 8, 6, 'e'); c.px(x + 8, 14, 'g'); c.vline(x + 8, 27, 5, 'e'); c.px(x + 9, 26, 'g'); c.line(x + 5, 16, x + 9, 20, 'j'); c.line(x + 9, 20, x + 7, 24, 'j'); } else { for (let j = 8; j < 32; j += 1) c.px(x + 8 + [0, 1, 2, 1][Math.floor(j / 2) % 4], j, 'W'); c.vline(x + 6, 10, 16, 'Y'); }
    if (!f) c.vline(x + 12, 11, 18, 'o'); else c.vline(x + 5, 10, 8, 'j');
    for (const y of [1, 31]) { c.rect(x + 3, y, 12, 8, 'd'); c.rect(x + 4, y, 10, 8, 'e'); c.vline(x + 5, y, 8, 'g'); c.vline(x + 6, y, 8, 'f'); c.hline(x + 3, y + (y === 1 ? 6 : 1), 12, 'c'); }
  }
});

// ---------------------------------------------------------------- the roof they stand on: 640 x 40 along the bottom
scene('bounce_roof', { w: 640, h: 60 }, layer('all', { x: 80, y: 0 }, (c) => {
  const top = 44;
  // a low wall behind, then the tarred floor
  for (const [x0, x1] of [[-80, 74], [390, 560]]) {
    c.rect(x0, top - 10, x1 - x0, 11, 'k'); c.rect(x0, top - 9, x1 - x0, 9, 'i'); c.rect(x0, top - 9, x1 - x0, 2, 'j'); c.hline(x0, top - 9, x1 - x0, 'l'); for (let i = 0; i < (x1 - x0) / 10; i += 1) { c.vline(x0 + i * 10, top - 6, 3, 'h'); c.vline(x0 + 5 + i * 10, top - 3, 3, 'h'); } c.hline(x0, top - 3, x1 - x0, 'h');
    c.rect(x0, top, x1 - x0, 16, 'k'); c.rect(x0, top + 1, x1 - x0, 15, 'a'); c.hline(x0, top + 1, x1 - x0, 'c'); for (const q of [top + 5, top + 10]) c.hline(x0, q, x1 - x0, 'K');
  }
  c.ellipse(434, top + 9, 34, 2, 'K'); c.ellipse(520, top + 10, 18, 2, '2'); c.hline(510, top + 10, 14, '4'); c.ellipse(-44, top + 11, 14, 2, '2'); c.hline(-52, top + 11, 9, '4');
  // past the edges: a deck chair, a crate with a plant, a coil of cable
  c.line(500, top + 2, 522, top - 22, 'k', 3); c.line(500, top + 2, 522, top - 22, 'l'); c.line(524, top + 2, 508, top - 12, 'k', 3); c.line(524, top + 2, 508, top - 12, 'l'); c.poly([505, top - 6, 522, top - 24, 525, top - 21, 509, top - 4], 'k'); c.poly([507, top - 6, 522, top - 22, 523, top - 21, 509, top - 6], 'r'); c.line(510, top - 7, 520, top - 17, 'w');
  JUNK.crate(c, -66, top - 16, 26, 17, ['i', 'j', 'l']); for (const [dx, dy] of [[-8, -12], [-3, -17], [4, -16], [9, -10], [0, -9]]) { c.line(-53, top - 16, -53 + dx, top - 16 + dy, 'k', 3); c.line(-53, top - 16, -53 + dx, top - 16 + dy, 's'); c.px(-53 + dx, top - 16 + dy, 'S'); }
  for (const r of [9, 6]) { c.ellipse(-22, top + 2, r + 1, 4, 'k'); c.ellipse(-22, top + 2, r, 3, 'q', true); c.ellipse(-22, top + 1, r, 3, 'o', true); }
}));
// A block of the night, 9 x 11 each: dark, being worked on, lit, lost. Then the marks of a windy night and a dead row, 7 x 5
scene('bounce_houses', { w: 54, h: 11 }, (c) => {
  [['b', 'd', '0', '1'], ['d', 'f', 'q', 'O'], ['l', 'n', 'O', 'Y'], ['h', 'j', 'k', 'R']].forEach(([wall, edge, pane, glow], i) => {
    const x = i * 9; c.poly([x + 1, 3, x + 4.5, 0, x + 8, 3], edge); c.hline(x + 1, 3, 7, edge); c.rect(x + 1, 4, 7, 7, wall); c.vline(x + 1, 4, 7, edge); for (const [a, b] of [[3, 5], [5, 5], [3, 8], [5, 8]]) c.rect(x + a, b, 1, 2, (a + b) % 3 ? glow : pane);
    if (i === 3) { c.line(x + 1, 3, x + 7, 10, 'r'); c.line(x + 7, 3, x + 1, 10, 'r'); }
  });
  c.hline(36, 1, 5, '7'); c.px(41, 0, '7'); c.hline(37, 3, 6, '7'); c.px(43, 4, '7'); c.hline(36, 5, 3, '7');
  for (let i = 0; i < 9; i += 1) c.vline(45 + i, 1, 5, Math.floor(i / 2) % 2 ? 'k' : 'O'); c.hline(45, 1, 9, 'y');
});
// The spark: four flickers of 19 x 19, middle at 9, 9
scene('bounce_spark', { w: 76, h: 19 }, (c) => {
  for (let f = 0; f < 4; f += 1) {
    const [x, y] = [f * 19 + 9, 9];
    const ray = (dx, dy, l, cols) => { for (let i = 0; i < l; i += 1) c.px(x + dx * (4 + i), y + dy * (4 + i), cols[Math.min(cols.length - 1, i >> 1)]); };
    const [a, b] = [[5, 2], [3, 4], [4, 3], [2, 5]][f];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ray(dx, dy, a, ['Y', 'O', 'o']);
    for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) ray(dx, dy, Math.max(1, b - 1), ['y', 'o']);
    c.circ(x, y, 5, 'O'); c.circ(x, y, 4, 'y'); c.circ(x, y, 3, 'Y'); c.circ(x - (f % 2), y - (f >> 1), 2, 'W');
    for (const k of [0, 1, 2]) { const t = f * 1.7 + k * 2.1; c.px(Math.round(x + Math.cos(t) * 5), Math.round(y + Math.sin(t) * 5), 'W'); }
  }
});
// Tape for the row that is out of order, 300 x 9, and the mattress along the bottom, 300 x 9
scene('bounce_tape', { w: 300, h: 9 }, (c) => {
  c.rect(0, 0, 300, 9, 'k'); for (let j = 1; j < 8; j += 1) for (let i = 0; i < 300; i += 1) c.px(i, j, (i + j) % 12 < 6 ? 'q' : 'h'); c.hline(0, 1, 300, 'o');
  for (const x of [56, 206]) { c.rect(x - 28, 1, 57, 7, 'h'); c.text(x, 2, 'OUT OF ORDER', 'o', { align: 'c' }); }
});
scene('bounce_mat', { w: 300, h: 9 }, (c) => { rr(c, 0, 0, 300, 9, 3, 'k'); rr(c, 1, 1, 298, 7, 2, 'w'); for (let i = 4; i < 296; i += 6) { c.vline(i, 1, 6, '5'); c.vline(i + 1, 1, 6, '4'); } c.hline(3, 1, 294, 'W'); c.hline(3, 7, 294, 'z'); });

scene('pv_bounce_things', { w: 240, h: 200, bg: '#10202f' }, stamp('bounce_pegs', 4, 4), stamp('bounce_gadgets', 8, 50), stamp('bounce_fuse', 100, 4), stamp('bounce_launcher', 0, 112), stamp('bounce_spark', 150, 4), stamp('bounce_houses', 150, 28));
scene('pv_bounce_launch', { w: 270, h: 180, bg: '#1d4269' }, stamp('bounce_launcher', 4, 4));
scene('pv_bounce_side', { w: 480, h: 270, bg: '#1d4269' }, stamp('bounce_sky', -80, 0), stamp('bounce_city', -80, 0), stamp('bounce_roof', -80, 210), stamp('bounce_wall', 74, 0), stamp('bounce_meter', 1, 72), stamp('bounce_fuse', 15, 204));
