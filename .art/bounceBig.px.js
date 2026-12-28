// The appliances seen from close by, 64 x 64 each: resting above, working below. The choice between blocks shows
// them, and the tower on the title is built out of them. Each is drawn round its middle x and up from the ground y.
pal(NIGHT);
/** A casing: rounded, dark on the right and below, lit along the top left. */
const casing = (c, x, y, w, h, r, [dark, face, lit]) => { rr(c, x, y, w, h, r, dark); rr(c, x, y, w - 3, h - 3, r, face); c.hline(x + r, y, w - r * 2, lit); c.vline(x, y + r, h - r * 2 - 2, lit); };
const LARGE = {
  toaster(c, x, y, on) {
    rr(c, x - 23, y - 30, 46, 28, 8, 'R'); rr(c, x - 23, y - 30, 44, 24, 8, 'r');
    // the metal top, seen a little from above: its back edge, the slot, and a lip in front of the bread
    rr(c, x - 20, y - 31, 38, 9, 3, 'd'); rr(c, x - 20, y - 31, 38, 8, 3, 'e'); c.hline(x - 17, y - 31, 32, 'g'); c.hline(x - 18, y - 30, 34, 'f'); rr(c, x - 17, y - 29, 32, 5, 1, 'k'); if (on) c.rect(x - 16, y - 27, 30, 2, 'O');
    for (const dx of [-15, 0]) { const [tx, top, h] = [x + dx, on ? y - 60 : y - 41, on ? 22 : 16]; rr(c, tx, top, 13, h + (on ? 0 : 3), 4, 'l'); rr(c, tx, top, 12, h + (on ? -1 : 3), 4, 'm'); rr(c, tx + 2, top + 2, 8, on ? 17 : 17, 2, 'n'); c.hline(tx + 3, top, 7, 'n'); c.px(tx + 4, top + 6, 'w'); c.px(tx + 7, top + 9, 'm'); c.px(tx + 7, top + 4, 'w'); if (on) { c.px(tx + 4, top + 13, 'm'); c.px(tx + 8, top + 14, 'w'); } else c.hline(tx, y - 25, 13, 'j'); }
    if (!on) c.rect(x - 18, y - 24, 34, 4, 'e'); c.rect(x - 18, y - 24, 34, 2, 'e'); c.hline(x - 17, y - 24, 32, on ? 'Y' : 'g'); c.hline(x - 18, y - 23, 34, 'f'); c.rect(x - 19, y - 22, 36, 1, 'd'); c.rect(x - 21, y - 21, 40, 1, 'r');
    c.vline(x - 20, y - 20, 9, 'X'); c.px(x - 19, y - 21, 'X'); c.hline(x - 14, y - 21, 24, 'X');
    c.rect(x - 13, y - 14, 15, 5, 'R'); c.rect(x - 12, y - 13, 13, 3, 'k'); c.hline(x - 11, y - 12, on ? 11 : 4, on ? 'Y' : 'q');
    c.circ(x + 10, y - 12, 4, 'k'); c.circ(x + 10, y - 12, 3, 'e'); c.circ(x + 9, y - 13, 1, 'g'); c.line(x + 10, y - 12, x + (on ? 12 : 8), y - 14, 'k');
    c.vline(x + 20, y - 23, 14, 'k'); c.rect(x + 20, y - (on ? 13 : 23), 7, 4, 'c'); c.hline(x + 20, y - (on ? 13 : 23), 7, 'f');
    for (const dx of [-17, 11]) { c.rect(x + dx, y - 3, 7, 3, 'b'); c.hline(x + dx, y - 3, 7, 'd'); }
  },
  lava(c, x, y, on) {
    c.poly([x - 7, y - 50, x + 7, y - 50, x + 11, y - 18, x - 11, y - 18], on ? 'x' : 'V'); c.poly([x + 2, y - 50, x + 7, y - 50, x + 11, y - 18, x + 5, y - 18], on ? 'V' : 'v'); c.line(x - 6, y - 47, x - 9, y - 22, on ? 'X' : 'x'); c.line(x - 5, y - 47, x - 7, y - 30, on ? 'X' : 'V');
    const blob = (dx, dy, r) => { c.circ(x + dx, y + dy, r, on ? 'O' : 'q'); c.circ(x + dx, y + dy, r - 1, on ? 'y' : 'o'); c.circ(x + dx - 1, y + dy - 1, Math.max(0, r - 3), on ? 'Y' : 'O'); if (on) c.px(x + dx - 1, y + dy - 2, 'W'); };
    if (on) { blob(-1, -44, 3); blob(3, -36, 4); blob(-4, -28, 4); blob(4, -22, 3); c.rect(x - 9, y - 21, 19, 3, 'O'); } else { blob(0, -23, 5); blob(2, -33, 3); blob(-2, -41, 1); c.rect(x - 9, y - 21, 19, 3, 'o'); }
    c.poly([x - 5, y - 60, x + 5, y - 60, x + 8, y - 49, x - 8, y - 49], 'e'); c.poly([x + 1, y - 60, x + 5, y - 60, x + 8, y - 49, x + 3, y - 49], 'd'); c.hline(x - 5, y - 60, 10, 'g'); c.line(x - 5, y - 58, x - 7, y - 50, 'g'); c.hline(x - 8, y - 50, 17, 'c');
    c.poly([x - 12, y - 18, x + 13, y - 18, x + 7, y - 10, x + 14, y, x - 13, y, x - 6, y - 10], 'e'); c.poly([x + 3, y - 18, x + 13, y - 18, x + 7, y - 10, x + 14, y, x + 6, y], 'd'); c.hline(x - 12, y - 18, 25, 'g'); c.line(x - 6, y - 9, x - 12, y - 1, 'g'); c.hline(x - 6, y - 10, 13, 'c'); c.circ(x + 1, y - 4, 1, on ? 'S' : 'k');
  },
  kettle(c, x, y, on) {
    const up = on ? 6 : 0;
    for (let a = 0; a <= 30; a += 1) { const t = Math.PI * (1.06 + (a / 30) * 0.88); const [px, py] = [x - 1 + Math.cos(t) * 17, y - 33 + Math.sin(t) * 19]; c.rect(Math.round(px) - 1, Math.round(py), 4, 3, px < x - 6 ? 'e' : 'd'); if (a > 3 && a < 20) c.px(Math.round(px), Math.round(py), 'g'); }
    rr(c, x - 9, y - 54, 17, 5, 2, 'j'); c.hline(x - 7, y - 54, 12, 'm');
    c.poly([x + 13, y - 12, x + 24, y - 32, x + 29, y - 30, x + 20, y - 6], 'T'); c.line(x + 14, y - 14, x + 24, y - 32, 'u', 2); c.rect(x + 22, y - 34, 8, 3, 'e'); c.hline(x + 22, y - 34, 8, 'g');
    c.poly([x - 14, y - 31, x + 13, y - 31, x + 20, y - 14, x + 19, y - 6, x + 14, y - 1, x - 15, y - 1, x - 20, y - 6, x - 21, y - 14], 'T'); c.poly([x - 14, y - 31, x + 8, y - 31, x + 14, y - 14, x + 12, y - 5, x - 15, y - 4, x - 20, y - 7, x - 21, y - 14], 'u'); c.poly([x - 13, y - 30, x - 5, y - 30, x - 9, y - 9, x - 16, y - 9, x - 18, y - 14], 'U'); c.poly([x - 9, y - 29, x - 7, y - 29, x - 11, y - 11, x - 13, y - 11], 'W');
    c.hline(x - 15, y - 1, 30, 't'); c.hline(x - 13, y, 26, 'c');
    c.rect(x - 11, y - 33 - up, 22, 3, 'e'); c.hline(x - 11, y - 33 - up, 20, 'g'); c.rect(x - 7, y - 35 - up, 14, 2, 'd'); c.hline(x - 6, y - 35 - up, 10, 'f'); c.circ(x, y - 38 - up, 2, 'k'); c.circ(x, y - 38 - up, 1, 'r'); if (on) c.rect(x - 9, y - 32, 18, 2, 'Y');
    if (on) for (const [i, j, r] of [[28, -40, 2], [25, -47, 3], [30, -54, 2], [-16, -42, 2], [17, -43, 1]]) { c.circ(x + i, y + j, r, '7'); c.circ(x + i - 1, y + j - 1, r - 1, 'W'); }
  },
  cord(c, x, y, on) {
    const loop = (rx, ry, dy, col, low) => { c.ellipse(x - 2, y - 9 + dy, rx, ry, 'k'); c.ellipse(x - 2, y - 9 + dy, rx - 1, ry - 1, low); c.ellipse(x - 2, y - 10 + dy, rx - 1, ry - 1, col); c.ellipse(x - 2, y - 9 + dy, rx - 5, ry - 4, 'k'); };
    loop(22, 9, 0, on ? 'y' : 'o', on ? 'O' : 'q'); loop(16, 6, -4, on ? 'Y' : 'O', on ? 'O' : 'q');
    c.line(x + 16, y - 9, x + 21, y - 14, 'k', 5); c.line(x + 16, y - 9, x + 21, y - 14, on ? 'y' : 'o', 3); rr(c, x + 17, y - 26, 11, 12, 2, 'c'); rr(c, x + 17, y - 26, 9, 11, 2, 'd'); c.hline(x + 19, y - 26, 6, 'f'); c.rect(x + 19, y - 32, 2, 6, 'g'); c.rect(x + 24, y - 32, 2, 6, 'f');
    c.poly([x - 29, y - 45, x + 14, y - 49, x + 17, y - 32, x - 26, y - 26], 'z'); c.poly([x - 29, y - 45, x + 14, y - 49, x + 16, y - 36, x - 27, y - 30], 'w'); c.line(x - 28, y - 45, x + 13, y - 49, 'W');
    [[-19, -37], [-6, -39], [7, -41]].forEach(([i, j]) => { c.circ(x + i, y + j, 5, on ? 'o' : 'c'); c.circ(x + i, y + j, 4, on ? 'Y' : 'b'); c.rect(x + i - 2, y + j - 1, 1, 3, 'k'); c.rect(x + i + 2, y + j - 1, 1, 3, 'k'); if (on) { c.line(x + i, y + j - 8, x + i + 2, y + j - 11, 'Y'); c.line(x + i + 2, y + j - 11, x + i - 1, y + j - 13, 'y'); c.line(x + i - 1, y + j - 13, x + i + 1, y + j - 17, 'O'); } });
    c.rect(x + 13, y - 40, 2, 3, on ? 'S' : 'r');
  },
  speaker(c, x, y, on) {
    casing(c, x - 19, y - 58, 38, 57, 3, ['j', 'l', 'n']); c.rect(x + 14, y - 55, 5, 52, 'j'); for (const j of [-46, -30, -14]) c.line(x - 17, y + j, x + 12, y + j - 3, 'm');
    rr(c, x - 15, y - 54, 28, 49, 2, 'k'); rr(c, x - 14, y - 53, 26, 47, 2, 'h');
    const cone = (cy, r, push) => { c.circ(x - 1, cy, r + 1, 'k'); c.circ(x - 1, cy, r, on ? 'g' : 'e'); c.circ(x - 1, cy, r - 1, 'c'); c.circ(x - 1, cy, r - 2, 'b'); c.ring(x - 1, cy, r - 3, 'c'); c.circ(x - 1, cy, Math.round(r * 0.42) + push, 'k'); c.circ(x - 1, cy, Math.round(r * 0.42) + push - 1, on ? 'f' : 'd'); c.circ(x - 2, cy - 1, Math.max(0, Math.round(r * 0.42) - 3 + push), on ? 'W' : 'f'); };
    cone(y - 42, 7, on ? 1 : 0); cone(y - 20, 11, on ? 2 : 0); for (const [i, j] of [[-12, -51], [9, -51], [-12, -8], [9, -8]]) c.px(x + i, y + j, 'e');
    if (on) for (const s of [-1, 1]) for (const [r, col] of [[24, 'u'], [28, 'T']]) for (let a = -0.5; a <= 0.5; a += 0.04) c.px(Math.round(x - 1 + s * Math.cos(a) * r), Math.round(y - 20 + Math.sin(a) * r), col);
  },
  mattress(c, x, y, on) {
    const t = on ? y - 44 : y - 30; const deep = y - 4;
    for (let k = 0; k < 6; k += 1) { const sx = x - 23 + k * 8; const h = deep - (t + 15); const n = 5; for (let j = 0; j < h; j += 1) { const v = (j * n) / h; const q = v % 1; const dx = Math.round(Math.floor(v) % 2 ? 5 - q * 5 : q * 5); c.rect(sx + dx, t + 15 + j, 2, 1, Math.floor(v) % 2 ? 'd' : 'f'); } }
    rr(c, x - 28, t, 56, 17, 5, 'z'); rr(c, x - 28, t, 55, 14, 5, 'w'); for (let i = -25; i < 26; i += 7) { c.rect(x + i, t + 1, 3, 14, '4'); c.vline(x + i, t + 1, 14, '5'); } c.hline(x - 23, t, 45, 'W'); c.hline(x - 27, t + 8, 54, 'z'); for (let i = -21; i < 24; i += 14) c.px(x + i, t + 7, 'k');
    c.rect(x - 28, y - 5, 56, 4, 'l'); c.hline(x - 28, y - 5, 56, 'n'); c.hline(x - 28, y - 2, 56, 'j'); for (const dx of [-26, 23]) c.rect(x + dx, y - 1, 3, 2, 'j');
    if (on) for (const dx of [-14, 0, 14]) { c.vline(x + dx, t - 10, 7, 'Y'); c.line(x + dx, t - 10, x + dx - 2, t - 8, 'Y'); c.line(x + dx, t - 10, x + dx + 2, t - 8, 'Y'); }
  },
  record(c, x, y, on) {
    casing(c, x - 28, y - 17, 56, 16, 2, ['j', 'l', 'n']); c.rect(x - 18, y - 11, 18, 5, 'h'); for (let i = 0; i < 6; i += 1) c.vline(x - 17 + i * 3, y - 10, 3, 'j'); for (const dx of [8, 16]) { c.circ(x + dx, y - 9, 3, 'k'); c.circ(x + dx, y - 9, 2, 'n'); c.px(x + dx, y - 10, 'w'); } c.px(x + 23, y - 9, on ? 'S' : 'k');
    c.poly([x - 25, y - 38, x + 25, y - 38, x + 28, y - 17, x - 28, y - 17], 'm'); c.hline(x - 25, y - 38, 50, 'n'); c.line(x - 25, y - 38, x - 28, y - 17, 'n'); c.line(x + 25, y - 38, x + 28, y - 17, 'l');
    c.ellipse(x - 4, y - 28, 21, 9, 'k'); for (const [rx, ry] of [[18, 7], [14, 5.6]]) c.ellipse(x - 4, y - 28, rx, ry, on ? 'c' : 'b', true); for (const s of [1, -1]) { c.line(x - 4 + s * 9, y - 28 - s * 2, x - 4 + s * 18, y - 28 - s * 5, on ? 'g' : 'd'); c.line(x - 4 + s * 9, y - 28 - s * 3, x - 4 + s * 16, y - 28 - s * 6, on ? 'e' : 'c'); }
    c.ellipse(x - 4, y - 28, 7, 3, on ? 'O' : 'R'); c.ellipse(x - 5, y - 28, 5, 2, on ? 'Y' : 'r'); c.px(x - 4, y - 28, 'k');
    c.circ(x + 21, y - 34, 2, 'k'); c.circ(x + 21, y - 34, 1, 'g'); if (on) { c.line(x + 21, y - 33, x + 14, y - 26, 'W'); c.line(x + 14, y - 26, x + 8, y - 25, 'W'); c.rect(x + 7, y - 26, 3, 2, 'g'); } else { c.line(x + 21, y - 33, x + 23, y - 22, 'f'); c.rect(x + 22, y - 22, 3, 2, 'g'); }
    if (on) for (const [i, j, k] of [[-22, -48, 'Y'], [-2, -56, 'O'], [14, -50, 'y']]) { c.circ(x + i, y + j, 2, k); c.vline(x + i + 2, y + j - 8, 8, k); c.line(x + i + 2, y + j - 8, x + i + 5, y + j - 6, k); }
    for (const dx of [-24, 18]) c.rect(x + dx, y - 1, 6, 1, 'h');
  },
  surge(c, x, y, on) {
    for (const dx of [-10, 6]) { c.rect(x + dx, y - 61, 4, 10, 'f'); c.vline(x + dx, y - 61, 10, 'g'); c.vline(x + dx + 3, y - 61, 10, 'd'); }
    const shield = (g, col, shade) => { const p = [x - 22 + g, y - 52 + g, x + 22 - g, y - 52 + g, x + 22 - g, y - 24, x + 14 - g * 0.6, y - 10 - g * 0.5, x, y - g * 1.2, x - 14 + g * 0.6, y - 10 - g * 0.5, x - 22 + g, y - 24]; c.poly(p, col); c.poly([x, y - 52 + g, x + 22 - g, y - 52 + g, x + 22 - g, y - 24, x + 14 - g * 0.6, y - 10 - g * 0.5, x, y - g * 1.2], shade); };
    shield(0, on ? 'U' : 'w', on ? 'u' : 'z'); shield(4, 'k', 'k'); shield(5, on ? 'u' : 's', on ? 'T' : 't'); c.hline(x - 20, y - 52, 38, 'W'); c.vline(x - 15, y - 45, 17, on ? 'U' : 'S');
    const bolt = [x + 5, y - 46, x - 11, y - 24, x - 2, y - 24, x - 7, y - 9, x + 11, y - 32, x + 2, y - 32, x + 9, y - 46]; c.poly(bolt.map((v, i) => v + (i % 2 ? 1 : 1)), on ? 'T' : 'k'); c.poly(bolt, on ? 'W' : 'O'); if (!on) { c.poly([x + 5, y - 46, x - 11, y - 24, x - 7, y - 24, x + 6, y - 45], 'Y'); }
    for (const [i, j] of [[-19, -49], [18, -49], [0, -4]]) { c.circ(x + i, y + j, 1, 'e'); c.px(x + i, y + j, 'g'); }
  },
  fan(c, x, y, on) {
    rr(c, x - 15, y - 6, 31, 6, 3, 't'); rr(c, x - 15, y - 6, 29, 5, 3, 'T'); c.hline(x - 12, y - 6, 22, 'u'); c.rect(x - 2, y - 15, 5, 10, 'd'); c.vline(x - 1, y - 15, 9, 'g'); c.circ(x + 8, y - 4, 1, on ? 'S' : 'r');
    const cy = y - 36; c.circ(x, cy, 23, 'd'); c.circ(x, cy, 22, 'e'); c.circ(x, cy, 21, 'a');
    for (let j = -20; j <= 20; j += 1) for (let i = -20; i <= 20; i += 1) { const d = Math.hypot(i, j); if (d > 19.6 || d < 4) continue; const v = Math.cos(Math.atan2(j, i) * 3 + d * (on ? 0.24 : 0.1) + (on ? 1.4 : 0.2)); if (on ? v > -0.4 : v > 0.15) c.px(x + i, cy + j, on ? (v > 0.7 ? 'W' : v > 0.2 ? 'U' : 'u') : v > 0.86 ? 'U' : v > 0.55 ? 'u' : 'T'); }
    for (let k = 0; k < 6; k += 1) { const t = (k / 6) * Math.PI + 0.26; const [a, b] = [Math.cos(t) * 20, Math.sin(t) * 20]; c.line(Math.round(x + a), Math.round(cy + b), Math.round(x - a), Math.round(cy - b), on ? 'c' : 'd'); }
    for (const r of [9, 15]) c.ring(x, cy, r, on ? 'd' : 'e'); c.ring(x, cy, 21, 'f'); c.ring(x, cy, 22, on ? 'g' : 'f'); c.circ(x, cy, 5, 'k'); c.circ(x, cy, 4, 'R'); c.circ(x - 1, cy - 1, 3, 'r'); c.px(x - 2, cy - 2, 'X');
    if (on) for (const [i, j, l] of [[-24, -52, 5], [-16, -61, 5], [16, -61, 5], [24, -52, 5]]) c.vline(x + i, y + j, l, '7');
  },
  night(c, x, y, on) {
    c.rect(x - 10, y - 14, 21, 11, 'z'); c.rect(x - 10, y - 14, 19, 9, 'w'); c.hline(x - 9, y - 14, 16, 'W'); c.rect(x - 6, y - 3, 3, 3, 'g'); c.rect(x + 4, y - 3, 3, 3, 'f');
    plot(c, x, y - 35, 23, (i, j, d) => { if (d > 22.4 || Math.hypot(i - 11, j + 6) < 17.4) return null; const v = i + j; return on ? (v < -14 ? 'W' : v < 10 ? 'Y' : 'y') : v < -20 ? 'Y' : v < -2 ? 'y' : v < 14 ? 'O' : 'o'; });
    for (const [i, j] of [[-14, -4], [-9, 10]]) c.circ(x + i, y - 35 + j, 2, on ? 'y' : 'O'); // craters
    c.hline(x - 15, y - 37, 5, on ? 'q' : 'p'); c.px(x - 16, y - 38, on ? 'q' : 'p'); c.px(x - 10, y - 38, on ? 'q' : 'p'); c.hline(x - 10, y - 29, 4, on ? 'q' : 'p'); c.px(x - 6, y - 30, on ? 'q' : 'p');
    for (const [i, j, r] of [[12, -50, 3], [21, -33, 2], [8, -36, 2]]) { const [px, py] = [x + i, y + j]; c.vline(px, py - r, r * 2 + 1, on ? 'W' : 'O'); c.hline(px - r, py, r * 2 + 1, on ? 'W' : 'O'); c.circ(px, py, 1, on ? 'W' : 'y'); }
  },
  battery(c, x, y, on) {
    c.rect(x - 7, y - 61, 15, 6, 'd'); c.rect(x - 7, y - 61, 13, 5, 'f'); c.hline(x - 7, y - 61, 13, 'W');
    rr(c, x - 18, y - 56, 37, 55, 4, 'j'); rr(c, x - 18, y - 56, 34, 53, 4, on ? 'O' : 'q'); c.rect(x - 16, y - 46, 3, 38, on ? 'Y' : 'o'); rr(c, x - 18, y - 56, 37, 12, 4, 'c'); rr(c, x - 18, y - 56, 34, 11, 4, on ? 'g' : 'e'); c.hline(x - 15, y - 56, 28, on ? 'W' : 'g'); c.hline(x - 18, y - 44, 37, 'k');
    c.rect(x - 10, y - 40, 20, 32, 'k'); c.rect(x - 9, y - 39, 18, 30, 'K'); for (let k = 0; k < 4; k += 1) { const full = on || k > 2; c.rect(x - 8, y - 38 + k * 7, 16, 6, full ? (on ? 'Y' : 'O') : 'b'); if (full) c.hline(x - 8, y - 38 + k * 7, 16, on ? 'W' : 'y'); }
    const bolt = [x + 3, y - 38, x - 8, y - 23, x - 1, y - 23, x - 4, y - 11, x + 8, y - 27, x + 1, y - 27, x + 6, y - 38]; c.poly(bolt.map((v) => v + 1), 'k'); c.poly(bolt, on ? 'W' : 'Y');
    if (on) for (const [i, j, a, b] of [[-22, -50, -26, -55], [23, -50, 27, -55], [-23, -28, -29, -28], [24, -28, 30, -28]]) c.line(x + i, y + j, x + a, y + b, 'Y');
  },
  bell(c, x, y, on) {
    const s = on ? 2 : 0; c.circ(x + s, y - 58, 3, 'd'); c.circ(x + s, y - 58, 2, 'g'); c.circ(x + s, y - 58, 1, 'k');
    plot(c, x + s, y - 30, 28, (i, j) => { if (j < -25 || j > 17) return null; const half = j < -4 ? Math.sqrt(Math.max(0, 1 - ((j + 4) / 21.5) ** 2)) * 15 : j < 6 ? 15 + (j + 4) * 0.2 : 17 + (j - 6) * 0.75; if (Math.abs(i) > half) return null; const v = i / half; return on ? (v < -0.45 ? 'W' : v < 0.25 ? 'Y' : v < 0.7 ? 'y' : 'O') : v < -0.72 ? 'y' : v < -0.4 ? 'Y' : v < 0.1 ? 'y' : v < 0.6 ? 'O' : 'o'; });
    c.hline(x - 13 + s, y - 34, 27, on ? 'O' : 'q'); c.hline(x - 13 + s, y - 33, 27, on ? 'Y' : 'o');
    rr(c, x - 27 + s, y - 13, 55, 5, 2, on ? 'y' : 'O'); c.hline(x - 25 + s, y - 13, 40, on ? 'W' : 'Y'); c.hline(x - 25 + s, y - 9, 51, 'q');
    const d = on ? -7 : 0; c.circ(x + d, y - 4, 4, 'k'); c.circ(x + d, y - 4, 3, 'e'); c.circ(x + d - 1, y - 5, 1, 'g');
    if (on) for (const w of [-1, 1]) for (const [r, col] of [[24, 'O'], [28, 'q']]) for (let a = -0.45; a <= 0.45; a += 0.05) c.px(Math.round(x + w * Math.cos(a) * r), Math.round(y - 36 + Math.sin(a) * r), col);
  },
  washer(c, x, y, on) {
    rr(c, x - 25, y - 60, 51, 58, 4, 'm'); rr(c, x - 25, y - 60, 49, 57, 4, 'z'); rr(c, x - 25, y - 60, 45, 56, 4, 'w'); c.hline(x - 21, y - 60, 39, 'W'); c.vline(x - 25, y - 56, 48, 'W');
    c.rect(x - 23, y - 56, 43, 12, 'T'); c.hline(x - 23, y - 56, 43, 'u'); c.hline(x - 23, y - 45, 43, 't'); c.rect(x + 20, y - 56, 4, 12, 't');
    rr(c, x - 21, y - 54, 16, 7, 1, 'z'); rr(c, x - 21, y - 54, 16, 6, 1, 'w'); c.hline(x - 17, y - 50, 8, 'k'); c.hline(x - 17, y - 49, 8, 'z');
    c.circ(x + 13, y - 51, 4, 't'); c.circ(x + 13, y - 51, 3, 'w'); c.px(x + 12, y - 53, 'W'); c.line(x + 13, y - 51, on ? x + 15 : x + 11, y - 52, 'r'); for (const [i, k] of [[-1, on ? 'S' : 'k'], [3, on ? 'O' : 'k']]) { c.rect(x + i, y - 53, 3, 3, 't'); c.rect(x + i, y - 53, 2, 2, k); } c.hline(x - 1, y - 48, 7, 'u');
    c.hline(x - 25, y - 43, 49, 'm'); c.hline(x - 25, y - 42, 45, 'W');
    const cy = y - 23; const [px, py] = [x - 2, cy];
    c.circ(px + 1, py + 1, 18, 'z');
    plot(c, px, py, 18, (i, j, d) => (d > 17.6 ? null : d > 13.4 ? (d > 16.4 ? (i + j < 0 ? 'f' : 'c') : i + j < -14 ? 'W' : i + j < -4 ? 'g' : i + j < 8 ? 'f' : i + j < 17 ? 'e' : 'd') : d > 12.4 ? 'k' : null));
    if (on) plot(c, px, py, 13, (i, j, d) => { if (d > 12.4) return null; const v = Math.cos(Math.atan2(j, i) * 3 - d * 0.6); return d < 2 ? 'W' : v > 0.75 ? 'W' : v > 0.35 ? 'U' : v > -0.2 ? 'u' : v > -0.7 ? 'T' : 't'; });
    else {
      plot(c, px, py, 13, (i, j, d) => (d > 12.4 ? null : j < 1 ? (d > 10 ? '0' : '1') : '2')); // an empty drum, with holes in its back
      for (const [i, j] of [[-6, -6], [0, -8], [6, -6], [-2, -3], [4, -2], [-8, -1], [9, -1]]) c.px(px + i, py + j, 'K');
      const inDrum = (i, j, tone) => { if (Math.hypot(i, j) < 12.4) c.px(px + i, py + j, tone); };
      for (let i = -12; i <= 12; i += 1) { const top = Math.round(3 + Math.sin(i * 0.55) * 1.6 + Math.abs(i) * 0.12); for (let j = top; j < 13; j += 1) inDrum(i, j, i < -4 ? (j === top ? 'X' : (i + j) % 4 ? 'x' : 'V') : i < 4 ? (j === top ? 'W' : j % 4 < 2 ? 'r' : 'w') : j === top ? 'U' : i > 8 ? 't' : 'T'); }
    }
    for (let a = 3.45; a < 4.45; a += 0.05) c.px(Math.round(px + Math.cos(a) * 10), Math.round(py + Math.sin(a) * 10), on ? 'W' : '6'); for (let a = 3.6; a < 3.95; a += 0.05) c.px(Math.round(px + Math.cos(a) * 8), Math.round(py + Math.sin(a) * 8), on ? 'W' : '5');
    rr(c, px + 13, py - 5, 6, 11, 2, 'c'); rr(c, px + 13, py - 5, 5, 10, 2, 'e'); c.vline(px + 14, py - 4, 7, 'g'); for (const j of [-7, 5]) c.rect(px - 19, py + j, 4, 3, 'e');
    c.hline(x - 22, y - 4, 41, 'z'); for (const [i, j, l] of [[-24, -9, 5], [-23, -6, 2], [18, -8, 4], [-20, -43, 3]]) c.vline(x + i, y + j, l, 'n'); c.px(x - 24, y - 5, 'l');
    for (const dx of [-21, 14]) { c.rect(x + dx, y - 2, 7, 3, 'b'); c.hline(x + dx, y - 2, 7, 'd'); }
    if (on) { for (const [i, j, r] of [[-28, -46, 2], [-26, -53, 1], [27, -34, 2], [28, -42, 1], [24, -61, 1]]) { c.circ(x + i, y + j, r, '7'); c.px(x + i - (r > 1 ? 1 : 0), y + j - (r > 1 ? 1 : 0), 'W'); } }
  },
  coffee(c, x, y, on) {
    const G = KITCHEN;
    // the tank behind, with a glass that shows the water
    rr(c, x + 7, y - 46, 19, 41, 2, G.deep); c.rect(x + 7, y - 46, 17, 40, G.dark); c.rect(x + 8, y - 46, 11, 40, G.face); c.vline(x + 8, y - 44, 37, G.lit); c.vline(x + 7, y - 44, 37, G.deep);
    c.rect(x + 12, y - 35, 5, 24, 'k'); c.rect(x + 13, y - 34, 3, 22, '1'); c.rect(x + 13, y - (on ? 18 : 30), 3, on ? 6 : 18, '4'); c.hline(x + 13, y - (on ? 18 : 30), 3, '7'); for (let k = 0; k < 4; k += 1) c.px(x + 18, y - 31 + k * 5, G.edge);
    // the head
    rr(c, x - 25, y - 61, 51, 21, 6, G.deep); rr(c, x - 25, y - 61, 51, 19, 6, G.dark); rr(c, x - 25, y - 61, 46, 17, 6, G.face); c.rect(x - 21, y - 60, 38, 2, G.lit); c.hline(x - 19, y - 61, 38, G.edge); c.vline(x - 25, y - 55, 9, G.lit); c.vline(x - 24, y - 56, 5, G.lit);
    c.hline(x - 22, y - 46, 43, G.dark); rr(c, x - 19, y - 56, 19, 8, 1, G.deep); c.rect(x - 18, y - 55, 17, 6, 'k'); for (const [i, on_] of [[-16, 1], [-12, 1], [-7, 1], [-4, 1]]) c.vline(x + i, y - 54, 4, on_ && on ? 'U' : 't'); c.px(x - 10, y - 53, on ? 'U' : 't'); c.px(x - 10, y - 51, on ? 'U' : 't');
    c.circ(x + 9, y - 52, 4, G.deep); c.circ(x + 9, y - 52, 3, 'w'); c.px(x + 8, y - 54, 'W'); c.line(x + 9, y - 52, x + (on ? 11 : 9), y - (on ? 53 : 54), 'k'); c.circ(x + 17, y - 52, 2, 'k'); c.circ(x + 17, y - 52, 1, on ? 'O' : 'R'); if (on) c.px(x + 16, y - 53, 'Y');
    // the filter under it
    c.poly([x - 17, y - 41, x + 1, y - 41, x - 3, y - 35, x - 13, y - 35], 'c'); c.hline(x - 17, y - 41, 18, 'e'); c.line(x - 16, y - 40, x - 13, y - 36, 'e'); if (on) { c.vline(x - 8, y - 35, 16, 'm'); c.vline(x - 7, y - 35, 16, 'j'); }
    // the plate it keeps warm on
    rr(c, x - 27, y - 7, 54, 8, 2, 'a'); rr(c, x - 27, y - 7, 53, 6, 2, 'c'); c.hline(x - 25, y - 7, 49, 'f'); c.rect(x - 20, y - 9, 27, 2, on ? 'o' : 'j'); c.hline(x - 20, y - 9, 27, on ? 'y' : 'l'); c.hline(x - 10, y - 4, 12, 'n'); c.px(x + 20, y - 4, on ? 'S' : 'k');
    // the pot
    const half = (j) => (j < 7 ? 7 + j * 0.72 : 12 - Math.max(0, j - 15) * 0.8); const mid = x - 7;
    for (let j = 0; j < 20; j += 1) { const w = Math.round(half(j)); const yy = y - 29 + j; const level = on ? 5 : 12; for (let i = -w; i <= w; i += 1) { const edge = i === -w || i === w || j === 19; c.px(mid + i, yy, edge ? (i < 0 ? '7' : '5') : j === level ? (i < 5 ? 'm' : 'l') : j > level ? (i < -w + 4 ? 'l' : i > w - 4 ? 'h' : 'i') : i > w - 4 ? '1' : '2'); } }
    for (let j = 3; j < 14; j += 1) { const w = Math.round(half(j)); c.px(mid - w + 3, y - 29 + j, 'W'); if (j < 10) c.px(mid - w + 4, y - 29 + j, '7'); } for (const j of [8, 11, 14]) c.hline(mid + 4, y - 29 + j, 3, '6');
    c.rect(mid - 9, y - 32, 18, 3, 'k'); c.hline(mid - 8, y - 32, 15, 'e'); c.rect(mid - 2, y - 34, 4, 2, 'k'); c.poly([mid + 8, y - 31, mid + 12, y - 31, mid + 8, y - 28], 'k');
    c.line(mid - 9, y - 30, mid - 16, y - 27, 'k', 3); c.line(mid - 16, y - 27, mid - 16, y - 16, 'k', 3); c.line(mid - 16, y - 16, mid - 12, y - 14, 'k', 3); c.vline(mid - 17, y - 26, 9, 'd'); c.line(mid - 14, y - 29, mid - 10, y - 31, 'd');
    if (on) for (const [i, j, r] of [[-22, -36, 1], [-25, -41, 2], [-28, -48, 1], [4, -36, 1]]) { c.circ(x + i, y + j, r, '7'); c.px(x + i - (r > 1 ? 1 : 0), y + j - (r > 1 ? 1 : 0), 'W'); }
  },
  string(c, x, y, on) {
    // the rail, with two hooks
    c.rect(x - 30, y - 60, 60, 8, 'j'); c.rect(x - 30, y - 60, 60, 6, 'l'); c.hline(x - 30, y - 60, 60, 'n'); c.hline(x - 30, y - 59, 58, 'm'); for (const [i, l] of [[-24, 9], [-6, 14], [16, 8], [-14, 5], [6, 6]]) c.hline(x + i, y - 57 + (l % 2), l, 'j'); for (const dx of [-27, 26]) { c.circ(x + dx, y - 56, 2, 'k'); c.circ(x + dx, y - 56, 1, 'g'); }
    const at = (x0, x1, y0, deep, i) => { const u = (i - x0) / (x1 - x0); return Math.round(y0 + 4 * u * (1 - u) * deep); };
    const swag = (x0, x1, y0, deep) => { for (let i = x0; i <= x1; i += 1) { const j = at(x0, x1, y0, deep, i); c.rect(x + i, y + j, 1, 3, 'k'); c.px(x + i, y + j, i % 6 < 3 ? 'S' : 's'); c.px(x + i, y + j + 1, i % 6 < 3 ? 's' : 't'); } };
    const lamp = (x0, x1, y0, deep, i, k, r) => { const j = at(x0, x1, y0, deep, i) + r + 4; const [bx, by] = [x + i, y + j]; const [dark, face, pale] = FAIRY_LAMPS[k]; if (on) { c.ring(bx, by, r + 2, dark); }
      c.rect(bx - 2, by - r - 3, 5, 4, 'c'); c.hline(bx - 2, by - r - 3, 4, 'f'); c.hline(bx - 2, by - r - 1, 4, 'e');
      for (let b = -r; b <= r + 3; b += 1) { const w = b <= 1 ? Math.sqrt(Math.max(0, r * r - b * b)) : r * (1 - ((b - 1) / (r + 2.4)) ** 1.6); const e = Math.round(w); for (let a = -e; a <= e; a += 1) { const v = a + b * 0.8; c.px(bx + a, by + b, on ? (Math.abs(a) >= e ? face : v < 1 ? 'W' : pale) : Math.abs(a) >= e && e ? dark : v < -r * 0.75 ? pale : v < r * 0.45 ? face : dark); } } c.px(bx - Math.round(r * 0.4), by - Math.round(r * 0.45), 'W'); };
    const [A, B, D] = [[-28, 28, -53, 36], [-28, 1, -53, 13], [1, 28, -53, 13]];
    swag(...A); [[-13, 2], [0, 0], [13, 3]].forEach(([i, k]) => lamp(...A, i, k, 4));
    swag(...B); swag(...D); lamp(...B, -22, 1, 4); lamp(...B, -6, 3, 4); lamp(...D, 8, 2, 4); lamp(...D, 23, 1, 4);
  },
  pig(c, x, y, on) {
    const C = CHINA; const h = on ? -3 : 0;
    for (const [dx, a, b, d] of [[-9, C.dark, C.deep, 0], [12, C.dark, C.deep, 0], [-17, C.face, C.mid, 1], [4, C.face, C.mid, 1]]) { rr(c, x + dx, y - 14 + h, 9, 14 - h * d, 2, b); c.rect(x + dx, y - 14 + h, 5, 12 - h * d, a); if (d) { c.vline(x + dx + 1, y - 12 + h, 9, C.lit); c.rect(x + dx, y - 2, 8, 2, C.deep); } }
    for (let a = 0; a < 9; a += 0.12) c.rect(Math.round(x + 25 + Math.cos(a) * (3.4 - a * 0.16) + a * 0.28), Math.round(y - 32 + h + Math.sin(a) * (3.4 - a * 0.16)), 2, 1, a < 5 ? C.mid : C.face);
    ball(c, x + 2, y - 26 + h, 24, [C.deep, C.dark, C.dark, C.mid, C.mid, C.face, C.face, C.face, C.lit, C.lit, C.edge], 0.75);
    c.poly([x + 1, y - 40 + h, x + 3, y - 51 + h, x - 7, y - 42 + h], C.dark);
    c.poly([x - 16, y - 36 + h, x - 18, y - 53 + h, x - 4, y - 42 + h], C.mid); c.poly([x - 16, y - 40 + h, x - 17, y - 52 + h, x - 11, y - 45 + h], C.lit); c.poly([x - 13, y - 41 + h, x - 14, y - 46 + h, x - 8, y - 41 + h], C.dark);
    rr(c, x - 29, y - 32 + h, 13, 15, 4, C.dark); rr(c, x - 29, y - 32 + h, 12, 13, 4, C.face); c.hline(x - 26, y - 32 + h, 6, C.edge); c.vline(x - 29, y - 28 + h, 5, C.edge); c.vline(x - 28, y - 30 + h, 8, C.lit); for (const dx of [-26, -21]) { c.rect(x + dx, y - 28 + h, 2, 5, C.deep); c.px(x + dx, y - 28 + h, 'k'); }
    if (on) { c.line(x - 14, y - 31 + h, x - 11, y - 34 + h, 'k', 2); c.line(x - 11, y - 34 + h, x - 8, y - 31 + h, 'k', 2); } else { rr(c, x - 13, y - 35 + h, 5, 7, 2, 'k'); c.rect(x - 12, y - 34 + h, 2, 2, 'W'); }
    c.ellipse(x - 11, y - 24 + h, 3, 2, 'r'); c.hline(x - 13, y - 25 + h, 3, C.lit); c.line(x - 17, y - 19 + h, x - 13, y - 17 + h, C.deep);
    for (const [fx, fy, r] of [[9, -27, 2], [18, -20, 1]]) { for (const [i, j] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) c.circ(x + fx + i * r * 1.5, y + fy + h + j * r * 1.5, r - 1 + (r > 1 ? 0 : 0), 'W'); c.circ(x + fx, y + fy + h, r - 1, 'O'); } c.line(x + 11, y - 22 + h, x + 13, y - 18 + h, 's'); // painted flowers
    c.ellipse(x + 5, y - 42 + h, 9, 2, C.deep); c.hline(x - 1, y - 42 + h, 13, 'k'); // the slot
    const coin = (cx, cy, r, cut) => { for (let j = -r; j <= cut; j += 1) for (let i = -r; i <= r; i += 1) { const d = Math.hypot(i, j); if (d > r + 0.3) continue; c.px(cx + i, cy + j, d > r - 0.8 ? (i + j < 0 ? 'y' : 'q') : d > r - 1.8 ? 'o' : i + j < -2 ? 'Y' : i + j < 3 ? 'y' : 'O'); } c.vline(cx, cy - 2, Math.min(5, cut + 3), 'q'); };
    if (on) { coin(x + 5, y - 55, 6, 6); coin(x + 20, y - 50, 4, 4); } else coin(x + 5, y - 45, 7, 2);
  },
};
const BIG = 64;
scene('bounce_large', { w: BIG * Object.keys(LARGE).length, h: BIG * 2 }, ...Object.keys(LARGE).flatMap((id, i) => [0, 1].map((f) => clip([i * BIG, f * BIG, BIG, BIG], (c) => { LARGE[id](c, i * BIG + 32, f * BIG + 62, f); rim(c, i * BIG, f * BIG, BIG, BIG, 'k'); }))));

// ---------------------------------------------------------------- the tools: large on the cards to pick from (64 x 64, foot at 32, 62), and small in the toolbox (16 x 16)
const flare = (c, x, y, r, tip = 'Y') => { c.hline(x - r, y, r * 2 + 1, tip); c.vline(x, y - r, r * 2 + 1, tip); if (r > 2) { c.circ(x, y, 1, 'W'); for (const [i, j] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) c.px(x + i * 2, y + j * 2, 'O'); } c.px(x, y, 'W'); };
const TOOLBOX = {
  filament: [(c, x, y, on) => {
    plot(c, x, y - 39, 21, (i, j, d) => { if (d > 20.7) return null; const v = i + j; if (d > 19.4) return on ? (v < 4 ? 'W' : 'y') : v < -12 ? 'W' : v < 6 ? '7' : '6'; const near = Math.hypot(i, (j + 1) * 1.25); return on ? (near < 9 ? 'Y' : near < 13 ? 'y' : near < 18 ? 'O' : 'o') : near < 7 ? 'q' : near < 10 ? 'p' : v > 17 ? '4' : v > 8 ? '3' : '2'; });
    c.poly([x - 13, y - 23, x + 13, y - 23, x + 9, y - 16, x - 9, y - 16], on ? 'o' : '3'); c.line(x - 13, y - 23, x - 9, y - 16, on ? 'W' : '7'); c.line(x + 13, y - 23, x + 9, y - 16, on ? 'y' : '6');
    for (let a = 3.5; a < 4.55; a += 0.03) c.rect(Math.round(x + Math.cos(a) * 15), Math.round(y - 39 + Math.sin(a) * 15), 2, 2, 'W'); c.rect(x - 15, y - 33, 2, 4, on ? 'W' : '7');
    c.vline(x - 3, y - 27, 11, 'g'); c.vline(x + 3, y - 27, 11, 'f'); c.rect(x - 3, y - 27, 7, 2, 'e'); c.line(x - 3, y - 27, x - 11, y - 39, 'g'); c.line(x + 3, y - 27, x + 11, y - 39, 'g');
    for (let i = -11; i <= 11; i += 1) { const j = Math.abs(((i + 44) % 6) - 3) * 3 - 5; c.rect(x + i, y - 40 + j, 2, 4, on ? 'y' : 'o'); } for (let i = -11; i <= 11; i += 1) { const j = Math.abs(((i + 44) % 6) - 3) * 3 - 5; c.rect(x + i, y - 40 + j, 1, 3, on ? 'W' : 'Y'); }
    rr(c, x - 10, y - 17, 21, 3, 1, 'j'); c.hline(x - 9, y - 17, 17, 'm');
    for (let k = 0; k < 3; k += 1) { const yy = y - 14 + k * 4; rr(c, x - 9, yy, 19, 4, 1, 'j'); c.rect(x - 9, yy, 16, 3, 'l'); c.rect(x - 8, yy, 11, 2, 'm'); c.hline(x - 7, yy, 7, 'n'); c.px(x - 6, yy, 'w'); }
    c.poly([x - 6, y - 2, x + 6, y - 2, x + 3, y, x - 3, y], 'b'); c.hline(x - 5, y - 2, 8, 'd');
    if (on) for (const [i, j, p, q] of [[-24, -44, -29, -46], [24, -44, 29, -46], [-19, -56, -23, -60], [19, -56, 23, -60]]) c.line(x + i, y + j, x + p, y + q, 'O');
  }, (c, x, y) => { plot(c, x, y - 2, 6, (i, j, d) => (d > 5.6 ? null : d > 4.5 ? (i + j < 0 ? '7' : '5') : d < 3 ? 'q' : '2')); for (let i = -3; i <= 3; i += 1) c.rect(x + i, y - 4 + (Math.abs(i) % 2 ? 1 : -1), 1, 3, 'Y'); c.px(x - 3, y - 5, 'W'); c.rect(x - 2, y + 3, 5, 4, 'l'); c.hline(x - 2, y + 3, 4, 'n'); c.hline(x - 2, y + 5, 4, 'm'); }],
  polish: [(c, x, y, on) => {
    // a cloth, thrown down
    c.poly([x - 6, y - 5, x + 6, y - 13, x + 26, y - 12, x + 30, y - 3, x + 22, y, x - 2, y], 'R'); c.poly([x - 4, y - 5, x + 7, y - 12, x + 25, y - 11, x + 28, y - 4, x + 20, y - 2, x, y - 2], 'r'); for (const [p, q, u, v] of [[0, -4, 9, -11], [20, -3, 17, -11], [26, -4, 22, -10]]) c.line(x + p, y + q, x + u, y + v, 'R'); c.line(x + 2, y - 4, x + 10, y - 10, 'X');
    // the tin
    const tones = (i) => (i < 2 ? '4' : i < 4 ? '6' : i < 7 ? '5' : i < 19 ? '4' : i < 25 ? '3' : '2');
    for (let i = 0; i < 31; i += 1) { const dip = Math.round(Math.sqrt(Math.max(0, 1 - ((i - 15) / 15.5) ** 2)) * 5); c.vline(x - 29 + i, y - 29 + dip, 24, tones(i)); c.px(x - 29 + i, y - 27 + dip, i < 20 ? 'g' : 'e'); c.px(x - 29 + i, y - 6 + dip, i < 20 ? 'f' : 'd'); if (i > 4 && i < 26) { c.vline(x - 29 + i, y - 22 + dip, 12, i < 20 ? 'w' : 'z'); c.px(x - 29 + i, y - 22 + dip, i < 20 ? 'W' : 'w'); c.px(x - 29 + i, y - 11 + dip, 'z'); } }
    c.poly([x - 14, y - 16, x - 12, y - 12, x - 8, y - 12, x - 11, y - 9, x - 10, y - 5, x - 14, y - 7, x - 18, y - 5, x - 17, y - 9, x - 20, y - 12, x - 16, y - 12], 'o'); c.px(x - 14, y - 14, 'O'); c.hline(x - 16, y - 11, 4, 'O');
    c.ellipse(x - 14, y - 29, 15, 5, 'd'); c.ellipse(x - 14, y - 30, 15, 5, 'g'); c.ellipse(x - 14, y - 30, 13, 4, 'e'); c.ellipse(x - 14, y - 29, 12, 3, 'z'); c.ellipse(x - 15, y - 30, 9, 2, 'w'); c.hline(x - 21, y - 31, 7, 'W'); c.hline(x - 28, y - 31, 3, 'W');
    // the bolt that has had its turn
    c.ellipse(x + 15, y - 9, 11, 3, 'R'); ball(c, x + 15, y - 20, 11, ['b', 'c', 'd', 'e', 'f', 'g', '7', 'W']); c.line(x + 11, y - 15, x + 20, y - 24, 'b', 3); c.line(x + 11, y - 16, x + 19, y - 24, 'k'); c.px(x + 20, y - 23, 'g');
    flare(c, x + 8, y - 30, on ? 8 : 5); flare(c, x + 26, y - 38, on ? 5 : 3); flare(c, x - 6, y - 48, on ? 6 : 4); flare(c, x - 24, y - 43, on ? 3 : 2); if (on) flare(c, x + 13, y - 54, 3);
  }, (c, x, y) => { c.rect(x - 7, y - 1, 10, 8, '3'); c.rect(x - 7, y - 1, 7, 8, '4'); c.vline(x - 6, y - 1, 8, '6'); c.rect(x - 5, y + 2, 6, 3, 'w'); c.px(x - 2, y + 3, 'o'); c.rect(x - 7, y - 2, 10, 2, 'e'); c.hline(x - 6, y - 2, 7, 'g'); ball(c, x + 4, y + 3, 3, ['d', 'e', 'f', 'g', 'W']); c.hline(x + 1, y - 5, 5, 'Y'); c.vline(x + 3, y - 7, 5, 'Y'); c.px(x + 3, y - 5, 'W'); }],
  leaf: [(c, x, y, on) => {
    const [L, D] = on ? [['W', 'Y', 'y', 'O'], ['Y', 'y', 'O', 'o']] : [['Y', 'y', 'O', 'o'], ['y', 'O', 'o', 'q']];
    for (let j = 0; j <= 48; j += 1) { const u = j / 48; const cx = x + 9 - u * 19; const w = Math.sin(Math.PI * Math.min(1, u * 1.02) ** 0.82) * 19 + ((j * 1.0) % 7 < 3 && u > 0.08 && u < 0.9 ? 2.4 : 0); const n = Math.round(w); for (let i = -n; i <= n; i += 1) { const phase = (j + Math.abs(i) * 0.62) % 8; const T = i < 0 ? L : D; const edge = Math.abs(i) > n - 1.5; c.px(Math.round(cx + i), y - 59 + j, edge ? T[3] : phase < 1 ? 'q' : phase < 3 ? T[0] : phase < 6 ? T[1] : T[2]); } }
    for (let j = -1; j <= 59; j += 1) { const u = j / 48; const cx = Math.round(x + 9 - u * 19); c.px(cx, y - 59 + j, 'p'); c.px(cx - 1, y - 59 + j, j > 48 ? 'q' : 'O'); if (j > 44) c.px(cx + 1, y - 59 + j, 'p'); }
    flare(c, x + 24, y - 50, on ? 6 : 4); flare(c, x - 25, y - 30, on ? 4 : 2); flare(c, x + 20, y - 12, on ? 5 : 3); if (on) flare(c, x - 17, y - 54, 3);
  }, (c, x, y) => { c.poly([x + 5, y - 8, x + 6, y - 1, x + 2, y + 4, x - 4, y + 4, x - 5, y - 2, x, y - 6], 'q'); c.poly([x + 5, y - 7, x + 5, y - 1, x + 1, y + 3, x - 3, y + 3, x - 4, y - 2, x, y - 6], 'O'); c.poly([x + 5, y - 7, x + 1, y - 2, x - 3, y + 2, x - 4, y - 2, x, y - 6], 'y'); c.line(x - 1, y - 4, x - 3, y - 1, 'Y'); c.line(x + 4, y - 6, x - 6, y + 7, 'p'); c.line(x, y - 1, x + 3, y, 'q'); }],
  button: [(c, x, y, on) => {
    c.poly([x - 29, y - 13, x - 20, y - 27, x + 20, y - 27, x + 29, y - 13], 'o'); c.poly([x - 29, y - 13, x - 20, y - 27, x + 8, y - 27, x + 10, y - 13], 'O'); c.line(x - 28, y - 14, x - 20, y - 27, 'Y'); c.hline(x - 20, y - 27, 38, 'y');
    c.rect(x - 29, y - 13, 59, 12, 'k'); for (let i = 0; i < 59; i += 1) for (let j = 0; j < 10; j += 1) if ((i + j) % 12 < 6) c.px(x - 29 + i, y - 12 + j, i < 40 ? (j < 2 ? 'y' : 'O') : j < 2 ? 'O' : 'o'); c.hline(x - 29, y - 13, 58, 'Y'); c.hline(x - 29, y - 2, 59, 'q'); for (const dx of [-23, 22]) { c.circ(x + dx, y - 17, 1, 'e'); c.px(x + dx, y - 18, 'g'); }
    const d = on ? 6 : 0;
    c.ellipse(x, y - 21, 20, 6, 'q'); c.ellipse(x, y - 23, 19, 6, 'c'); c.ellipse(x, y - 24, 19, 6, 'e'); c.ellipse(x - 1, y - 25, 18, 5, 'g'); c.ellipse(x, y - 24, 16, 4, 'b');
    for (let i = -15; i <= 15; i += 1) { const dip = Math.round(Math.sqrt(1 - (i / 15.5) ** 2) * 4); c.vline(x + i, y - 39 + d, 15 - d + dip, i < -12 ? 'R' : i < -8 ? '#f07a66' : i < 5 ? 'r' : i < 10 ? '#a83239' : 'R'); }
    ball(c, x, y - 41 + d, 16, ['R', '#a83239', '#a83239', 'r', 'r', 'r', '#f07a66', '#f07a66', 'X'], 0.58); c.ellipse(x - 5, y - 46 + d, 4, 1, 'W');
    if (on) for (const [i, j, p, q] of [[-21, -44, -28, -49], [21, -44, 28, -49], [0, -49, 0, -58], [-12, -47, -16, -56], [12, -47, 16, -56]]) { c.line(x + i, y + j, x + p, y + q, 'O', 2); c.line(x + i, y + j, x + p, y + q, 'Y'); }
  }, (c, x, y) => { c.rect(x - 7, y + 2, 15, 5, 'k'); for (let i = 0; i < 15; i += 1) for (let j = 0; j < 5; j += 1) if ((i + j) % 5 < 3) c.px(x - 7 + i, y + 2 + j, i < 10 ? 'O' : 'o'); c.hline(x - 7, y + 1, 15, 'Y'); c.hline(x - 5, y, 11, 'e'); c.hline(x - 5, y, 6, 'g'); c.rect(x - 4, y - 4, 9, 4, 'R'); c.rect(x - 4, y - 4, 6, 4, 'r'); c.ellipse(x, y - 4, 4, 2, 'r'); c.hline(x - 2, y - 6, 4, '#f07a66'); c.px(x - 2, y - 5, 'W'); }],
  streak: [(c, x, y, on) => {
    const f = on ? -1 : 1; const up = -7; const tongue = (list, col) => c.poly(list.map((v, i) => (i % 2 ? y + up + Math.round(v * (on ? 0.99 : 0.92)) : x + v * f)), col);
    tongue([0, -54, 6, -45, 7, -38, 12, -45, 15, -36, 21, -30, 24, -19, 21, -8, 13, 0, -14, 0, -22, -8, -23, -20, -18, -29, -20, -39, -13, -33, -9, -41, -4, -46], 'R');
    tongue([0, -51, 5, -43, 6, -35, 12, -41, 14, -34, 19, -28, 22, -18, 19, -8, 12, -1, -13, -1, -20, -9, -21, -19, -16, -28, -18, -35, -13, -31, -8, -39, -3, -44], 'r');
    tongue([0, -43, 3, -33, 7, -29, 11, -34, 15, -25, 18, -17, 15, -7, 9, -1, -10, -1, -15, -8, -16, -17, -11, -25, -8, -25, -4, -35], 'o');
    tongue([1, -33, 4, -23, 10, -23, 13, -15, 10, -6, 5, -1, -6, -1, -11, -7, -11, -14, -6, -20, -4, -19, -1, -26], 'O');
    tongue([1, -22, 5, -14, 7, -8, 3, -1, -4, -1, -7, -7, -6, -12, -2, -13], 'y'); tongue([0, -13, 3, -7, 1, -1, -2, -1, -4, -6], 'W');
    for (const [i, j, k] of [[-21, -53, 1], [16, -56, 2], [24, -45, 1], [-14, -59, 1], [5, -62, 1]]) { c.rect(x + i * f, y + j, k, k, 'O'); if (on) c.px(x + i * f, y + j - 3, 'y'); }
    const log = (x0, y0, x1, y1) => { c.line(x0, y0, x1, y1, 'i', 8); c.line(x0, y0 - 1, x1, y1 - 1, 'l', 5); c.line(x0, y0 - 2, x1, y1 - 2, 'm', 1); };
    log(x - 20, y - 4, x + 19, y - 9); log(x + 20, y - 4, x - 19, y - 9); for (const s of [-1, 1]) { c.circ(x + s * 22, y - 4, 4, 'i'); c.circ(x + s * 22, y - 4, 3, 'n'); c.circ(x + s * 22, y - 4, 1, 'm'); } c.hline(x - 7, y - 9, 14, 'O'); c.hline(x - 4, y - 7, 9, 'o');
  }, (c, x, y) => { c.poly([x, y - 8, x + 3, y - 3, x + 5, y - 5, x + 6, y + 1, x + 4, y + 5, x - 4, y + 5, x - 6, y + 1, x - 5, y - 3, x - 2, y - 2], 'R'); c.poly([x, y - 6, x + 3, y - 1, x + 5, y + 1, x + 3, y + 5, x - 3, y + 5, x - 5, y + 1, x - 2, y - 1], 'r'); c.poly([x, y - 3, x + 3, y + 1, x + 2, y + 5, x - 2, y + 5, x - 3, y + 1], 'o'); c.poly([x, y, x + 2, y + 3, x + 1, y + 5, x - 1, y + 5, x - 2, y + 3], 'Y'); c.hline(x - 6, y + 6, 13, 'l'); c.hline(x - 5, y + 7, 11, 'i'); c.px(x - 6, y + 6, 'n'); c.px(x + 6, y + 6, 'n'); }],
  pair: [(c, x, y, on) => {
    for (const [s, dark, face, lit] of [[-1, 'T', 'u', 'U'], [1, 'V', 'x', 'X']]) {
      const cx = x + s * 14;
      for (let k = 0; k <= 24; k += 1) { const u = k / 24; const px = Math.round(cx - s * 14 * u ** 1.8); c.rect(px - 2, y - 29 + k, 5, 1, 'k'); c.rect(px - 1, y - 29 + k, 3, 1, 'q'); c.px(px - 1, y - 29 + k, k % 4 < 2 ? 'O' : 'o'); }
      for (const dx of [-6, 3]) { c.rect(cx + dx, y - 61, 4, 14, 'd'); c.rect(cx + dx, y - 61, 3, 14, 'f'); c.vline(cx + dx, y - 60, 12, 'W'); c.rect(cx + dx + 1, y - 57, 1, 3, 'k'); }
      rr(c, cx - 12, y - 49, 24, 5, 2, dark); rr(c, cx - 12, y - 49, 21, 4, 2, lit); rr(c, cx - 11, y - 45, 22, 14, 3, dark); rr(c, cx - 11, y - 45, 17, 13, 3, face); c.vline(cx - 10, y - 43, 8, lit); c.vline(cx - 9, y - 43, 5, lit); for (const j of [-41, -38, -35]) c.hline(cx - 5, y + j, 9, dark);
      rr(c, cx - 5, y - 32, 11, 7, 2, dark); c.rect(cx - 5, y - 32, 7, 5, face); for (const j of [-31, -29]) c.hline(cx - 5, y + j, 10, dark);
    }
    rr(c, x - 9, y - 12, 19, 13, 2, 'a'); rr(c, x - 9, y - 12, 18, 11, 2, 'c'); rr(c, x - 9, y - 12, 15, 10, 2, 'd'); c.hline(x - 7, y - 12, 12, 'g'); c.circ(x, y - 7, 2, 'k'); c.circ(x, y - 7, 1, on ? 'S' : 'r'); c.px(x - 1, y - 8, 'W');
    if (on) for (const s of [-1, 1]) for (const [p, q, u, v] of [[-9, -57, -14, -61], [9, -57, 14, -61], [0, -53, 0, -61]]) c.line(x + s * 14 + p, y + q, x + s * 14 + u, y + v, 'Y');
  }, (c, x, y) => { for (const [s, dark, face, lit] of [[-1, 'T', 'u', 'U'], [1, 'V', 'x', 'X']]) { const cx = x + s * 4; c.vline(cx - 1, y - 7, 3, 'g'); c.vline(cx + 1, y - 7, 3, 'e'); c.rect(cx - 2, y - 4, 5, 6, dark); c.rect(cx - 2, y - 4, 4, 5, face); c.hline(cx - 2, y - 4, 4, lit); c.line(cx, y + 2, x, y + 5, 'o'); } c.rect(x - 2, y + 4, 5, 4, 'c'); c.hline(x - 2, y + 4, 4, 'f'); c.px(x, y + 6, 'S'); }],
  cable: [(c, x, y, on) => {
    const cy = y - 30;
    c.line(x - 12, y - 14, x - 20, y - 4, 'k', 5); c.line(x - 12, y - 14, x - 20, y - 4, 'o', 3); c.line(x - 20, y - 4, x - 25, y - 3, 'o', 3); rr(c, x - 31, y - 7, 8, 8, 1, 'c'); c.rect(x - 31, y - 7, 7, 3, 'e');
    c.ellipse(x - 13, cy, 9, 28, 'i'); c.ellipse(x - 14, cy, 8, 27, 'l'); c.ellipse(x - 15, cy, 7, 26, 'm'); c.ellipse(x - 13, cy, 7, 25, 'j');
    for (let i = -14; i <= 13; i += 1) for (let j = -20; j <= 20; j += 1) { const bow = Math.sqrt(Math.max(0, 1 - (j / 20.5) ** 2)) * 6; const v = (j + 20) / 40; const wrap_ = (i + 28) % 4; const tone = v < 0.08 ? 'q' : v < 0.2 ? 'O' : v < 0.34 ? 'y' : v < 0.5 ? 'O' : v < 0.72 ? 'o' : 'q'; c.px(Math.round(x + i - bow * 0.9 + 3), cy + j, wrap_ === 0 ? (v < 0.6 ? 'q' : 'p') : on && v > 0.18 && v < 0.38 ? (wrap_ === 1 ? 'W' : 'Y') : tone); }
    c.ellipse(x + 16, cy, 13, 29, 'i'); c.ellipse(x + 14, cy, 13, 29, 'j'); c.ellipse(x + 13, cy, 12, 28, 'n'); c.ellipse(x + 13, cy, 11, 27, 'm');
    for (const [dx, from, to] of [[-6, -22, 22], [0, -27, 27], [6, -22, 22]]) { c.vline(x + 13 + dx, cy + from, to - from, 'l'); c.vline(x + 14 + dx, cy + from + 2, to - from - 4, 'n'); }
    for (const [i, j, l] of [[4, -14, 6], [10, 8, 9], [16, -10, 7], [21, 4, 6]]) c.vline(x + i, cy + j, l, 'l');
    c.ellipse(x + 13, cy, 5, 11, 'j'); c.ellipse(x + 13, cy, 4, 10, 'l'); c.ellipse(x + 13, cy, 2, 6, 'k'); for (const [i, j] of [[-7, -11], [7, -11], [-7, 11], [7, 11], [0, -20], [0, 20]]) { c.circ(x + 13 + i, cy + j, 1, 'd'); c.px(x + 12 + i, cy + j - 1, 'g'); }
    if (on) { flare(c, x - 6, cy - 14, 4); flare(c, x - 26, y - 15, 3); }
  }, (c, x, y) => { c.ellipse(x - 5, y, 2, 7, 'l'); c.vline(x - 6, y - 4, 9, 'm'); for (let j = -5; j <= 5; j += 1) for (let i = -4; i <= 2; i += 1) c.px(x + i, y + j, (i + 8) % 3 === 0 ? 'q' : j < -2 ? 'y' : j < 2 ? 'O' : 'o'); c.ellipse(x + 4, y, 3, 7, 'j'); c.ellipse(x + 4, y, 2, 6, 'm'); c.vline(x + 3, y - 4, 8, 'n'); c.rect(x + 4, y - 1, 1, 3, 'k'); }],
  level: [(c, x, y, on) => {
    const at = (i) => y - 28 - Math.round(i * 0.18);
    for (let i = -30; i <= 29; i += 1) { const cap = i < -26 || i > 25; for (let j = 0; j < 20; j += 1) c.px(x + i, at(i) + j, j === 0 ? (cap ? 'X' : 'W') : cap ? (j < 11 ? 'r' : 'R') : j < 3 ? 'Y' : j < 6 ? 'y' : j < 14 ? 'O' : j < 17 ? 'o' : 'q'); }
    for (let i = -12; i <= 12; i += 1) for (let j = 4; j < 15; j += 1) { const edge = i === -12 || i === 12 || j === 4 || j === 14; c.px(x + i, at(i) + j, edge ? 'k' : j < 7 ? (on ? 'W' : 'U') : j < 11 ? (on ? 'U' : 'S') : on ? 'u' : 's'); }
    for (const i of [-5, 5]) for (let j = 5; j < 14; j += 1) c.px(x + i, at(i) + j, 'k'); const bx = on ? 0 : 6; for (let i = -4; i <= 4; i += 1) for (let j = 6; j < 12; j += 1) if (Math.hypot(i / 4.4, (j - 8.5) / 3) <= 1) c.px(x + bx + i, at(bx + i) + j, j < 8 ? 'W' : j < 10 ? '7' : '6');
    for (const i of [-19, 19]) { const my = at(i) + 9; c.circ(x + i, my, 5, 'q'); c.circ(x + i, my, 4, 'k'); c.circ(x + i, my, 3, on ? 'u' : 's'); c.hline(x + i - 2, my - 1, 4, on ? 'U' : 'S'); c.px(x + i - 1, my - 2, 'W'); }
    // the way of a spark over it
    const way = [[-25, -38], [-19, -46], [-12, -52], [-4, -55], [4, -55], [11, -52], [17, -47]]; way.forEach(([i, j], k) => { c.circ(x + i, y + j, k ? 1 : 3, k ? 'q' : 'o'); c.rect(x + i - (k ? 0 : 1), y + j - 1, k ? 2 : 3, k ? 2 : 3, on ? 'W' : k ? 'O' : 'Y'); }); c.ring(x + 23, y - 41, 4, on ? 'W' : 'g'); c.px(x + 23, y - 41, on ? 'Y' : 'r');
  }, (c, x, y) => { for (let i = -7; i <= 7; i += 1) { const t = y - Math.round(i * 0.2); c.vline(x + i, t, 7, 'O'); c.px(x + i, t, 'Y'); c.px(x + i, t + 5, 'o'); c.px(x + i, t + 6, 'q'); if (Math.abs(i) < 4) { c.vline(x + i, t + 2, 3, Math.abs(i) < 2 ? 'W' : 'S'); } } for (const [i, j] of [[-6, -3], [-3, -6], [1, -7], [5, -5]]) c.rect(x + i, y + j, 2, 1, 'y'); }],
  hammer: [(c, x, y, on) => {
    // the handle, thicker where a hand goes
    for (let j = 0; j < 46; j += 1) { const w = 4 + (j > 22 ? Math.min(2, (j - 22) / 7) : 0) - (j > 43 ? 1 : 0); const grip = j > 22; const n = Math.round(w); for (let i = -n; i <= n; i += 1) { const v = (i + n) / (n * 2); c.px(x + 1 + i, y - 45 + j, grip ? (j === 23 ? 'k' : j % 5 === 3 ? 'R' : v < 0.2 ? 'X' : v < 0.68 ? 'r' : 'R') : v < 0.15 ? 'n' : v < 0.55 ? 'm' : v < 0.85 ? 'l' : 'j'); } }
    c.vline(x, y - 42, 9, 'n'); c.vline(x + 3, y - 40, 14, 'j');
    // the head: a face to hit with, a neck, the eye, and a claw that bends down
    const col = (i, top, h) => { for (let j = 0; j < h; j += 1) { const v = j / h; c.px(x + i, y - 60 + top + j, v < 0.09 ? 'W' : v < 0.28 ? 'g' : v < 0.52 ? 'f' : v < 0.78 ? 'e' : v < 0.93 ? 'd' : 'c'); } };
    for (let i = -27; i <= -18; i += 1) col(i, i < -26 ? 2 : 1, i < -26 ? 16 : 18); c.vline(x - 27, y - 57, 14, 'W'); c.vline(x - 18, y - 58, 16, 'c'); for (let i = -17; i <= -9; i += 1) col(i, 4, 12); for (let i = -8; i <= 9; i += 1) col(i, i < -6 || i > 7 ? 2 : 1, i < -6 || i > 7 ? 16 : 19);
    for (let i = 10; i <= 29; i += 1) { const k = i - 10; const top = Math.round(2 + k * k * 0.042); const h = Math.max(2, Math.round(13 - k * 0.52)); col(i, top, h); } for (let k = 6; k < 19; k += 1) { const top = Math.round(2 + k * k * 0.042); const h = Math.max(2, Math.round(13 - k * 0.52)); c.px(x + 10 + k, y - 60 + top + Math.round(h * 0.55), 'k'); }
    c.rect(x - 2, y - 60, 7, 2, 'n'); c.hline(x - 1, y - 60, 5, 'm'); c.vline(x + 9, y - 58, 15, 'd');
    if (on) { for (const [p, q, u, v] of [[-29, -62, -32, -62], [-29, -41, -32, -37], [-22, -39, -24, -33], [-14, -41, -12, -36]]) c.line(x + p, y + q, x + u, y + v, 'Y', 2); c.vline(x - 29, y - 57, 13, 'Y'); c.vline(x - 30, y - 55, 9, 'O'); }
  }, (c, x, y) => { c.line(x + 1, y - 2, x + 1, y + 7, 'm', 3); c.vline(x, y - 1, 5, 'n'); c.rect(x, y + 4, 3, 4, 'r'); c.vline(x + 2, y + 4, 4, 'R'); c.rect(x - 7, y - 7, 4, 6, 'e'); c.vline(x - 7, y - 6, 4, 'W'); c.hline(x - 6, y - 7, 3, 'g'); c.rect(x - 3, y - 6, 7, 4, 'e'); c.hline(x - 3, y - 6, 7, 'g'); c.hline(x - 3, y - 3, 7, 'd'); c.line(x + 4, y - 6, x + 7, y - 2, 'f', 2); c.px(x + 4, y - 6, 'g'); }],
  fuse: [(c, x, y, on) => {
    const glass = (i) => (i < 2 ? 'y' : i < 5 ? 'Y' : i < 14 ? 'O' : i < 18 ? 'o' : 'q'); c.rect(x - 12, y - 47, 25, 33, 'k'); for (let i = 0; i < 23; i += 1) c.vline(x - 11 + i, y - 47, 33, on ? (i < 7 ? 'W' : i < 15 ? 'Y' : i < 19 ? 'y' : 'O') : glass(i));
    for (let j = 0; j < 33; j += 1) { const s = [0, 1, 2, 3, 3, 2, 1, 0, -1, -2, -2, -1][Math.floor(j / 1.5) % 12]; c.rect(x - 1 + s, y - 47 + j, 5, 1, on ? 'y' : 'q'); c.rect(x + s, y - 47 + j, 3, 1, 'W'); }
    c.vline(x - 8, y - 44, 24, 'W'); c.rect(x - 7, y - 44, 1, 9, 'W');
    for (const [t, lip] of [[y - 61, 12], [y - 16, 1]]) { rr(c, x - 15, t, 31, 17, 3, 'b'); for (let i = 0; i < 29; i += 1) c.vline(x - 14 + i, t + 1, 15, i < 2 ? 'e' : i < 5 ? 'g' : i < 7 ? 'W' : i < 10 ? 'g' : i < 17 ? 'f' : i < 23 ? 'e' : i < 27 ? 'd' : 'c'); c.hline(x - 14, t + lip, 29, 'c'); c.hline(x - 14, t + lip + 1, 24, 'g'); c.hline(x - 12, t, 24, 'f'); }
    rr(c, x + 1, y - 38, 17, 13, 1, 'k'); c.rect(x + 2, y - 37, 15, 11, 'w'); c.hline(x + 2, y - 37, 15, 'W'); c.hline(x + 2, y - 27, 15, 'z'); c.rect(x + 8, y - 35, 3, 7, 'r'); c.rect(x + 6, y - 33, 7, 3, 'r'); // one more
    if (on) for (const d of [-1, 1]) for (const [j, k] of [[-46, -51], [-32, -32], [-18, -13]]) if (d < 0 || j !== -32) c.line(x + d * 20, y + j, x + d * 27, y + k, 'O', 2);
  }, (c, x, y) => { c.rect(x - 4, y - 4, 9, 9, 'O'); c.vline(x - 3, y - 4, 9, 'Y'); c.vline(x + 4, y - 4, 9, 'q'); for (let j = -4; j <= 4; j += 1) c.px(x + (j % 2 ? 1 : 0), y + j, 'W'); for (const t of [y - 7, y + 4]) { c.rect(x - 5, t, 11, 4, 'd'); c.rect(x - 5, t, 8, 4, 'e'); c.vline(x - 4, t, 4, 'g'); c.hline(x - 5, t, 9, 'f'); } }],
};
const TOOL_CELL = 16;
scene('bounce_tools', { w: BIG * 10, h: BIG * 2 }, ...Object.values(TOOLBOX).flatMap(([large], i) => [0, 1].map((f) => clip([i * BIG, f * BIG, BIG, BIG], (c) => { large(c, i * BIG + 32, f * BIG + 62, f); rim(c, i * BIG, f * BIG, BIG, BIG, 'k'); }))));
scene('bounce_toolbox', { w: (TOOL_CELL + 2) * 10, h: TOOL_CELL + 2 }, (c) => Object.values(TOOLBOX).forEach(([, small], i) => { small(c, i * 18 + 8, 8); rim(c, i * 18, 0, 18, 18, 'k'); }));
