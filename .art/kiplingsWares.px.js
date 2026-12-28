// Kiplings: what stands in the other rooms, what the shop sells, what they make, grow and hatch from. Every strip has its
// states side by side; how large a cell is stands in arcade/kiplings/roomView.js, how high a thing can be stood on (top) in
// rooms.js. Coordinates are those of the field inside the line, two smaller than the cell; its last row is the ground.
pal(NEST);
(() => {
const { egg, bare, ball, tube, pipe, inOval, inBox, inShape, form, oval, turned, field, limb, rows, cells, puffs, M } = KT;

// ---------------------------------------------------------------- the kitchen
cells('stove', 2, 62, 58, (c, on) => {
  const [I0, I1, I2, I3, I4] = M.iron;
  // bowed feet, the body, its foot rail
  for (const side of [0, 1]) for (const [y, x, w] of [[50, 4, 8], [51, 4, 7], [52, 4, 5], [53, 3, 4], [54, 2, 5], [55, 2, 6]]) { const X = side ? 60 - x - w : x; c.rect(X, y, w, 1, y < 52 ? I1 : I2); c.px(X, y, I3); if (y === 55) c.hline(X, y, w, I1); }
  c.rect(3, 9, 54, 41, I2); c.vline(3, 9, 37, I3); c.rect(55, 9, 2, 37, I1); c.rect(2, 46, 56, 4, I2); c.hline(2, 46, 56, I4); c.hline(2, 47, 56, I3); c.hline(2, 49, 56, I0);
  // the plate, and two rings on it
  c.rect(0, 4, 60, 5, I2); c.hline(0, 4, 60, I4); c.hline(0, 5, 60, I3); c.hline(0, 8, 60, I0); c.rect(3, 9, 54, 1, I0);
  for (const [x, hot] of [[7, on], [34, 0]]) { c.hline(x + 1, 2, 17, hot ? 'O' : 'D'); c.hline(x, 3, 19, hot ? 'x' : 'd'); if (hot) c.hline(x + 5, 2, 9, 'Y'); }
  // knobs, and a dial that says how hot it is
  for (const x of [8, 15, 22, 29]) { oval(c, x + 0.5, 12.5, 2.2, 2.2, M.gold, I0); c.vline(x + 1, 11, 2, M.gold[0]); }
  oval(c, 47.5, 13, 3.2, 3.2, (x, y) => (Math.hypot(x - 47.5, y - 13) > 2.6 ? 'o' : 'w'), I0); c.line(47, 13, on ? 49 : 46, 12, 'x');
  // the oven: a door with a window and a brass rail, a cloth over the rail
  form(c, [5, 18, 36, 44], inBox(5, 18, 32, 27, 2), (x, y) => (y === 18 || x === 5 ? I4 : y > 42 || x > 34 ? I1 : I3), I0);
  c.rect(8, 25, 20, 16, I0); c.rect(9, 26, 18, 14, on ? '#5e1d2c' : '#15111a');
  if (on) {
    const fire = (k, lift) => form(c, [9, 26, 26, 39], (x, y) => x > 8 && x < 27 && y < 40 && y >= 39 - (5.5 + 4.2 * Math.sin((x - 8) * 0.72 + 0.5) * (0.6 + 0.4 * Math.sin(x * 0.31))) * lift, k);
    c.rect(9, 30, 18, 10, '#8f2f36'); fire('o', 1.12); fire('O', 0.74); fire('Y', 0.36);
    c.hline(9, 39, 18, 'O'); c.vline(8, 25, 16, '#8f2f36'); c.hline(8, 25, 20, '#8f2f36');
  } else { for (const [a, b] of [[12, 9], [17, 9]]) for (let i = 0; i < 9; i += 1) { const x = a + b - i; if (x > 8 && x < 27) { c.px(x, 27 + i, I1); if (a === 12) c.px(x + 1, 27 + i, I1); } } c.hline(9, 36, 18, I2); }
  c.hline(8, 21, 27, 'Y'); c.hline(8, 22, 27, 'o'); for (const x of [7, 35]) { c.rect(x - 1, 20, 3, 4, 'O'); c.vline(x + 1, 20, 4, 'o'); c.px(x - 1, 20, 'Y'); }
  c.rect(28, 20, 7, 14, I0); c.rect(28, 20, 6, 13, 'w'); c.vline(33, 21, 12, 'z'); c.vline(30, 23, 10, '#eaddbd'); c.hline(28, 29, 6, 'x'); c.hline(28, 31, 6, 'x');
  // the fire: a hatch with slits, a drawer for the ash
  form(c, [40, 18, 54, 31], inBox(40, 18, 15, 14, 2), (x, y) => (y === 18 || x === 40 ? I4 : y > 30 || x > 53 ? I1 : I3), I0);
  for (const y of [21, 24, 27]) { c.rect(43, y, 8, 2, on ? 'O' : I0); if (on) { c.hline(43, y + 1, 8, 'o'); c.hline(45, y, 3, 'Y'); } } c.rect(52, 23, 2, 4, 'O'); c.vline(53, 23, 4, 'o');
  form(c, [40, 35, 54, 43], inBox(40, 35, 15, 9, 1), (x, y) => (y === 35 || x === 40 ? I4 : y > 42 || x > 53 ? I1 : I3), I0); c.rect(44, 38, 7, 3, I0); c.rect(44, 38, 7, 2, 'O'); c.hline(44, 38, 7, 'Y');
});
cells('kettle', 2, 24, 22, (c, on) => {
  const up = on ? 2 : 0;
  for (let a = 0; a <= 40; a += 1) { const t = (a / 40) * Math.PI; const [x, y] = [9.5 + Math.cos(t) * 7.5, 9 - Math.sin(t) * 9]; c.px(Math.round(x), Math.round(y), t > 1.9 ? 'f' : 'D'); } c.rect(6, 0, 8, 2, 'l'); c.hline(6, 0, 8, 'n'); c.px(6, 1, 'm');
  form(c, [14, 6, 21, 17], inShape([14, 11, 18, 6, 21.6, 6, 21.6, 8, 18, 17, 14, 17]), (x, y) => (x + (y - 6) * 0.45 < 18.2 ? M.red[3] : x + (y - 6) * 0.45 < 20 ? M.red[2] : M.red[1])); c.hline(18, 6, 4, 'O'); c.px(18, 6, 'Y');
  form(c, [1, 7, 18, 18], (x, y) => y <= 18 && inOval(9.5, 13.5, 8.9, 6.6)(x, y), ball(9.5, 13, 9.4, 7.4, M.red)); c.hline(3, 18, 14, M.red[0]); c.hline(3, 17, 14, M.red[1]);
  if (on) c.rect(5, 6, 10, 2, 'k'); c.rect(6, 6 - up, 8, 1, M.red[4]); c.rect(5, 7 - up, 10, 1, M.red[2]); c.hline(5, 7 - up, 4, M.red[3]); if (!on) c.hline(5, 8, 10, M.red[0]);
  c.rect(9, 4 - up, 2, 2, 'O'); c.px(9, 4 - up, 'Y');
}, (c, on) => { if (on) { puffs(c, [[19.5, 3.5, 1.3], [21, 0.5, 1.8]], ['C', '#ffffff', 'W']); } }, 1);
cells('pot', 2, 30, 24, (c, on) => {
  const T = M.teal; const y0 = on ? 1 : 3;
  for (const x of [0, 23]) { form(c, [x, 9, x + 4, 14], (i, j) => inBox(x, 9, 5, 6, 2)(i, j) && !(j > 10 && j < 13 && (x ? i < x + 3 : i > x + 1)), (i, j) => (j === 9 ? T[4] : j > 12 ? T[1] : T[3])); }
  form(c, [4, 7, 23, 21], (x, y) => inBox(4, 0, 20, 22, 4)(x, y) && y >= 7, tube(4, 23, T)); c.hline(6, 21, 16, T[0]); c.hline(5, 20, 18, T[1]);
  for (const y of [15, 17]) form(c, [4, y, 23, y], (x, j) => j === y, (x) => (x > 18 ? 'z' : 'w'));
  if (on) { c.rect(4, 3, 20, 3, 'o'); c.hline(4, 3, 20, '#5a2a1c'); c.hline(4, 4, 20, 'O'); for (const x of [6, 11, 15, 21]) { c.rect(x, 3, 2, 2, 'Y'); c.px(x + 1, 4, 'O'); } }
  c.rect(3, 6, 22, 2, T[2]); c.hline(3, 6, 22, T[4]); c.hline(19, 6, 6, T[3]); c.hline(3, 8, 22, T[0]); c.px(3, 8, '.');
  c.rect(12, y0 - 2 < 0 ? 0 : y0 - 2, 4, 2, 'O'); c.hline(12, Math.max(0, y0 - 2), 3, 'Y'); c.rect(6, y0, 16, 1, T[4]); c.rect(4, y0 + 1, 20, 1, T[3]); c.hline(17, y0 + 1, 7, T[2]); if (!on) { c.hline(4, 5, 20, T[1]); }
  if (on) for (const [x, l] of [[7, 7], [19, 5]]) { c.rect(x, 5, 3, l, 'o'); c.vline(x, 5, l, 'O'); c.px(x + 1, 5 + l, 'o'); }
});
cells('pumpkin', 5, 24, 21, (c, n) => {
  const P = M.pumpkin;
  if (n === 4) { // what is left: half of the rind, hollow, with a few pips in it, and the stalk
    const at = (x, y) => Math.abs((x - 10.5) / 10.8) ** 2.3 + Math.abs((y - 11) / 7.7) ** 2.6; const edge = (y) => 11.4 - Math.abs(((y + 1) % 5) - 2) * 0.8 + (y > 14 || y < 6 ? 1.6 : 0);
    form(c, [0, 3, 21, 18], (x, y) => at(x, y) <= 1 && x <= edge(y) && !(y < 5 && Math.abs(x - 10.5) < 5 - y), (x, y) => { const e = at(x, y); return e > 0.6 ? KT.tone(P, 0.78 - y * 0.032 + (x < 3 ? 0.06 : -0.02)) : e > 0.4 ? (y > 12 ? 'w' : 'Y') : e > 0.3 ? '#a8522c' : '#6e2f24'; });
    for (const [x, y] of [[6, 12], [9, 13], [8, 10]]) { c.px(x, y, 'w'); c.px(x, y + 1, 'z'); }
    rows(c, 9, 0, ['..gV', '.gVv', '.gVv', '.gVv', 'gVVv.']); limb(c, (t) => [8.5 - t * 5, 3 - Math.sin(t * 5) * 1.3], () => 1, ['V', 'g', 'g'], 14); return;
  }
  const bites = [[21, 6, 5.2], [20, 15.6, 5.6], [13.5, 11, 5]].slice(0, n); if (n > 1) bites.push([20, 10.8, 3.6]);
  const out = (x, y) => Math.min(...bites.map(([a, b, r]) => Math.hypot(x - a, y - b) - r - Math.sin(Math.atan2(y - b, x - a) * 5) * 0.3), 9);
  form(c, [0, 3, 21, 18], (x, y) => { const a = (x - 10.5) / 10.8; const b = (y - 11) / 7.7; return Math.abs(a) ** 2.3 + Math.abs(b) ** 2.6 <= 1 && !(y < 5 && Math.abs(x - 10.5) < 5 - y) && out(x, y) > 0; }, (x, y) => {
    const o = out(x, y); if (o < 1.1) return 'w'; if (o < 2.4) return 'Y';
    const b = (y - 11) / 7.7; const s = (x - 10.5) / 10.8 / Math.sqrt(Math.max(0.12, 1 - b * b * 0.8)); const at = [-1.05, -0.66, -0.24, 0.24, 0.66, 1.05]; const i = Math.max(0, at.findIndex((e) => s < e) - 1); const l = ((s - at[i]) / (at[i + 1] - at[i])) * 2 - 1;
    const v = 0.56 - s * 0.24 - b * 0.34 - l * 0.13 - Math.max(0, Math.abs(l) - 0.55) * 0.75; return KT.tone(P, v);
  });
  rows(c, 9, 0, ['..gV', '.gVv', '.gVv', '.gVv', 'gVVVv']); limb(c, (t) => [8.5 - t * 5, 3 - Math.sin(t * 5) * 1.3], () => 1, ['V', 'g', 'g'], 14);
});
cells('jam', 3, 14, 17, (c, n) => {
  const J = [M.red[0], M.red[1], '#b83a3c', 'x', 'X']; const glass = ['#33565e', '#3f6b72', '#4c7f85', '#7fb4b6', 'C'];
  form(c, [1, 3, 10, 14], (x, y) => y >= 3 && inBox(1, 0, 10, 15, 2)(x, y), (x, y) => (y >= [4, 10, 99][n] ? tube(1, 10, J)(x) : tube(1, 10, glass)(x)));
  if (n === 1) { c.hline(2, 10, 8, 'X'); c.vline(8, 6, 4, 'x'); c.px(7, 7, 'x'); } if (n < 2) c.hline(2, 14, 8, J[0]); else c.hline(2, 14, 8, glass[4]);
  c.rect(3, 7, 6, 5, 'w'); c.vline(8, 7, 5, 'z'); c.hline(3, 11, 6, 'z'); rows(c, 4, 7, ['.gg.', 'xXxx', '.xx.', '..x.']);
  if (!n) { for (let x = 0; x < 12; x += 1) for (let y = 0; y < 3; y += 1) if (y || (x > 1 && x < 10)) c.px(x, y, ((x >> 1) + (y > 1 ? 1 : 0)) % 2 ? 'w' : x > 8 ? M.red[1] : 'x'); c.hline(1, 3, 10, 'O'); for (const x of [0, 3, 6, 9, 11]) c.px(x, 4, x % 2 ? 'x' : 'w'); } else { c.hline(1, 2, 10, 'C'); c.hline(1, 3, 10, glass[1]); c.px(2, 2, 'W'); }
});
cells('spoon', 1, 20, 9, (c) => rows(c, 0, 0, [
  '..fffff...........',
  '.fdddDDf..........',
  'fddDDDffD.........',
  'fdDDffffWffffffWWf',
  'fDDfffWfDDDDDDfffD',
  '.DfffWfD......DDD.',
  '..DDDDD...........',
]));
cells('sack', 2, 32, 27, (c, n) => {
  const L = M.linen; const half = n ? (y) => (y < 9 ? 0 : y < 13 ? 8 + (y - 9) * 1.7 : 14.8 - ((y - 18) / 6) ** 2 * 1.3) : (y) => (y < 6 ? 0 : y < 11 ? 5.5 + Math.sqrt(y - 5.5) * 3.2 : 13.6 - ((y - 18) / 7) ** 2 * 1.3);
  const top = n ? 9 : 6;
  form(c, [0, top, 29, 24], (x, y) => y <= 24 && Math.abs(x - 14.5) <= half(y), (x, y) => { const a = (x - 14.5) / half(y); const b = (y - 15) / 10; return y > 23 ? L[1] : KT.tone(L, 0.66 - a * 0.36 - b * 0.28 - (a > 0.8 ? 0.15 : 0)); });
  // folds that run together at the string
  for (const [x, dx, l] of n ? [[8, -4, 5], [20, 4, 6], [13, -1, 3]] : [[10, -4, 7], [18, 4, 8], [14, 0, 4]]) for (let i = 0; i < l; i += 1) c.px(Math.round(x + dx * Math.sqrt(i / l)), top + 1 + i, x > 15 ? L[1] : L[2]);
  if (!n) { form(c, [6, 0, 23, 4], (x, y) => y >= 0 && y < 4 && Math.abs(x - 14.5) <= 8.5 - y * 1.3 && !(y === 0 && [9, 14, 20].includes(x)), (x, y) => (x % 5 === 1 + (y >> 1) ? L[1] : x < 14 ? L[4] : L[3])); c.rect(9, 4, 12, 2, 'x'); c.hline(9, 4, 6, 'X'); c.hline(17, 5, 4, M.red[1]); c.rect(20, 5, 2, 4, 'x'); c.px(21, 8, M.red[1]); } else { form(c, [5, 6, 24, 9], (x, y) => y >= 6 && y < 10 && Math.abs(x - 14.5) <= 9.5 - Math.abs(y - 8), (x, y) => (y < 8 ? L[4] : L[2])); c.hline(7, 8, 16, 'W'); }
  // an ear of wheat, stamped on it
  rows(c, 11, n ? 13 : 11, ['...l...', '.l.l.l.', '.ll.ll.', '..lll..', '.l.l.l.', '.ll.ll.', '..lll..', '...l...', '...l...', '...l...'].slice(0, n ? 9 : 10));
}, (c, n) => { if (n) puffs(c, [[4, 7, 2.6], [8.5, 4, 3.6], [15, 3, 3.4], [21, 4.5, 3.3], [25.5, 7.5, 2.4], [11.5, 7, 3], [17.5, 7, 3]], ['z', 'w', 'W']); });

// ---------------------------------------------------------------- the pond
cells('duck', 2, 20, 18, (c, n) => {
  const Y = M.yellow;
  form(c, [0, 5, 16, 15], (x, y) => y <= 15 && (inOval(8, 11.4 + n * 0.4, 7.7 + n * 0.3, 5 - n * 0.4)(x, y) || inShape([0, 5 + n, 3, 7 + n, 6, 9, 3, 13, 0, 9])(x, y)), ball(7.5, 10.5, 9, 6.6, Y)); c.hline(4, 15, 8, Y[0]);
  form(c, [6, 0, 16, 9], inOval(11, 4.6 + n, 4.4, 4.4), ball(11, 4.6 + n, 4.6, 4.8, Y)); c.hline(8, 9 + n, 5, Y[2]);
  // its wing, the bill, the eye
  form(c, [2, 8, 9, 13], inOval(5.8, 10.8 + n * 0.5, 3.7, 2.4), (x, y) => (y > 11 + n ? Y[1] : x + y < 15 + n ? Y[4] : Y[3])); c.px(2, 9 + n, Y[1]); c.px(3, 12 + n, Y[1]);
  if (n) { c.rect(15, 4, 3, 1, 'o'); c.px(17, 3, 'o'); c.rect(14, 5, 3, 2, M.red[0]); c.rect(15, 7, 3, 1, Y[0]); c.hline(11, 4, 3, 'k'); c.px(12, 5, 'k'); } else { c.rect(15, 4, 3, 1, 'o'); c.rect(14, 5, 4, 1, '#c4562c'); c.px(17, 4, 'o'); c.rect(12, 3, 2, 2, 'k'); c.px(12, 3, 'W'); }
});
cells('lily', 2, 34, 12, (c, n) => {
  rows(c, 0, 5 + n, ['.......GGGGGGGGGGGGGGGGGG.......', '..GGGGgggggVggggVgggggggggGGGG..', 'GGgggVVVVggggVggVgggVVVVVggggggG', '.gVVggggggggggVVVVVgggggggggVVV.', '...vvVVVVVVVVVVVVVVVVVVVVVvvv...'].slice(0, n ? 4 : 5));
  rows(c, 3, n, ['....EE.....', '.E.EwEw.E..', 'EwEEwEEEwE.', 'eEwEwEEwEe.', '.eEEOOEEe..', '..eeeeee...']);
}, (c, n) => { if (n) for (const [x, w] of [[0, 4], [28, 4]]) c.px(x, 9, 'C'), c.px(x + w - 1, 9, 'C'), c.px(x + 1, 9, 'c'), c.px(x + 2, 9, 'c'); });
{ // the watering can, asked for a colour at every place, so that it can be tipped
  const T = M.teal; const body = tube(8, 21, T);
  const at = (x, y) => {
    if (x >= 7.5 && x < 21.5 && y >= 4.5 && y < 17.5) { if (y < 5.5) return x < 17 ? T[4] : T[3]; if (y < 6.5) return T[1]; if ((y >= 8.5 && y < 9.5) || (y >= 14.5 && y < 15.5)) return x < 13 ? T[4] : T[3]; if (y >= 16.5) return T[0]; return body(x); }
    if (x >= -0.5 && x < 3.5 && y >= 0.5 && y < 6.5 && Math.abs(x - 1.2 + (y - 3.5) * 0.5) < 1.3) return x + y < 4 ? 'W' : 'f'; // the rose
    { const t = (x - 1.5) / 6.5; const m = 4.5 + t * 8.5; if (t > 0 && t < 1.05 && Math.abs(y - m) < 1.3 + t * 0.9) return y < m - 0.5 ? T[3] : y < m + 0.8 ? T[2] : T[1]; }
    { const q = Math.hypot((x - 14.5) / 6, (y - 5) / 5); if (y < 4.5 && q < 1.02 && q > 0.7) return x < 14 ? T[4] : T[2]; }
    { const q = Math.hypot((x - 21) / 4.6, (y - 10) / 4.6); if (x >= 21.5 && q < 1.05 && q > 0.62) return y < 9 ? T[3] : T[1]; }
    return null;
  };
  cells('can', 2, 28, 20, (c, n) => field(c, 26, 18, n ? turned(16, 8.4, -0.34, at) : at), (c, n) => { if (n) for (const [x, y, l] of [[0, 12, 4], [2, 14, 4], [4, 11, 3], [5, 15, 2]]) for (let j = 0; j < l; j += 1) c.px(x, y + j, j === l - 1 ? 'C' : 'c'); });
}
cells('shell', 1, 15, 12, (c) => rows(c, 0, 0, [
  '....wwEww....',
  '..wwEwwEwEE..',
  '.wEwwEwwEwEe.',
  'wwEwwEwEEwEEe',
  'wwwEwEwEwEEee',
  'eEwEwEwEwEEee',
  '.eEwEEEwEEee.',
  '..eEwEEEEee..',
  '...wEEEEee...',
  '..EEwEEeeee..',
], { E: '#f0a0c8' }));
cells('wheel', 4, 20, 32, (c, i) => {
  c.rect(8, 9, 2, 19, 'm'); c.vline(8, 9, 19, 'n'); c.vline(9, 12, 16, 'l'); form(c, [4, 26, 13, 29], (x, y) => y <= 29 && inOval(8.5, 30, 5.5, 4)(x, y), (x, y) => (x + y < 34 ? 'm' : y > 28 ? 'i' : 'l'));
  const [ox, oy] = [8.5, 8.5];
  for (let n = 0; n < 4; n += 1) { const a = ((n + i / 4) * Math.PI) / 2 - 1.1; const p = (r, b) => [ox + Math.cos(a + b) * r, oy + Math.sin(a + b) * r]; const [lo, mid, hi] = n % 2 ? [M.gold[1], 'O', 'Y'] : [M.red[1], 'x', 'X'];
    form(c, [0, 0, 17, 17], inShape([ox, oy, ...p(9.2, 0), ...p(7.4, 0.95)]), (x, y) => ((x - ox) * 0.5 + (y - oy) < 1 ? mid : lo)); form(c, [0, 0, 17, 17], inShape([ox, oy, ...p(9.2, 0), ...p(4.6, 0.55)]), hi); }
  c.rect(8, 8, 2, 2, 'w'); c.px(9, 9, 'z');
});
cells('pot_plant', 1, 18, 17, (c) => {
  const T = M.clay;
  form(c, [2, 6, 13, 14], (x, y) => y > 5 && y < 15 && Math.abs(x - 7.5) <= 6.3 - (y - 6) * 0.25, tube(1, 14, T)); c.hline(2, 6, 12, T[0]); c.hline(4, 14, 8, T[0]);
  for (let x = 3; x < 13; x += 1) c.px(x, 9 + (((x + 1) >> 1) % 2), x > 10 ? 'z' : 'w');
  oval(c, 7.5, 1.6, 6.4, 1.9, (x, y) => (y < 1 ? 'u' : y < 2 ? 't' : 's')); form(c, [0, 2, 15, 5], (x, y) => y > 1 && y < 6 && inBox(0, -3, 16, 9, 1)(x, y), tube(0, 15, T)); c.hline(1, 2, 14, T[4]); c.hline(11, 2, 4, T[3]); c.hline(2, 2, 12, 's'); c.hline(3, 2, 6, 't');
});

// ---------------------------------------------------------------- the workshop
const SIGNS = [
  ['.##..##.', '########', '########', '########', '.######.', '..####..', '...##...'],
  ['..###...', '.###....', '###.....', '###.....', '###...#.', '.######.', '..####..'],
  ['...##...', '...##...', '########', '.######.', '..####..', '.######.', '.##..##.'],
  ['...##...', '..####..', '.######.', '########', '.######.', '...##...', '...##...'],
];
cells('block', 4, 18, 18, (c, i) => {
  const [d, m, l] = [[M.red[1], 'x', 'X'], ['b', 'B', 'c'], ['#b8682c', 'O', 'Y'], ['V', 'g', 'G']][i];
  c.rect(0, 0, 16, 16, m); c.hline(0, 0, 16, l); c.vline(0, 0, 16, l); c.hline(1, 15, 15, d); c.vline(15, 1, 15, d); c.px(0, 15, m); c.px(15, 0, m);
  c.rect(2, 2, 12, 12, d); c.rect(3, 3, 10, 10, 'n'); c.hline(3, 3, 10, '#f7d9a8'); c.vline(3, 3, 10, '#f7d9a8'); c.hline(2, 13, 12, l); c.vline(13, 2, 12, l); c.hline(4, 12, 9, 'm');
  const at = (x, y) => SIGNS[i][y - 5]?.[x - 4] === '#';
  form(c, [4, 5, 11, 11], at, (x, y) => (!at(x, y - 1) || !at(x - 1, y) ? d : m)); for (let y = 5; y < 13; y += 1) for (let x = 4; x < 13; x += 1) if (!at(x, y) && at(x - 1, y - 1) && !at(x, y - 1) && !at(x - 1, y)) c.px(x, y, '#f7d9a8');
});
cells('robot', 3, 22, 27, (c, i) => {
  const S = M.steel; const T = M.teal; const [a, b] = [[0, 0], [2, 0], [0, 2]][i];
  // the feet, one of them in the air; the arms swing against them
  for (const [x, up] of [[4, a], [10, b]]) { c.rect(x + 1, 19, 3, 4 - up, S[1]); c.vline(x + 1, 19, 4 - up, S[2]); form(c, [x, 22 - up, x + 4, 24 - up], inBox(x, 22 - up, 5, 3, 1), (p, q) => (q === 22 - up ? 'X' : q === 24 - up ? M.red[1] : 'x')); }
  for (const [x, up] of [[1, b], [16, a]]) { c.rect(x, 12 - (up >> 1), 2, 5, x < 5 ? S[3] : S[1]); c.rect(x, 17 - (up >> 1), 2, 2, 'x'); c.px(x, 17 - (up >> 1), 'X'); }
  // its key goes round as it walks
  c.px(18, 15, 'o'); if (i === 1) { c.rect(18, 13, 1, 5, 'O'); c.px(18, 13, 'Y'); } else { c.rect(18, 13, 2, 2, 'O'); c.rect(18, 16, 2, 2, 'o'); c.px(18, 13, 'Y'); }
  form(c, [4, 11, 14, 19], inBox(4, 11, 11, 9, 1), tube(4, 14, S.slice(0, 4))); c.hline(5, 19, 9, S[0]); c.hline(5, 11, 9, S[4]);
  oval(c, 9, 15, 2.4, 2.4, (x, y) => (Math.hypot(x - 9, y - 15) > 1.7 ? 'O' : 'w')); c.px(9, 14, 'x'); c.px(9, 15, 'x'); c.px(5, 18, S[4]); c.px(13, 18, S[1]);
  c.rect(7, 10, 5, 1, S[1]);
  // its head: a window with two lamps in it
  c.vline(9, 1, 2, S[2]); c.rect(8, 0, 3, 1, 'x'); c.px(8, 0, 'X'); form(c, [2, 2, 16, 9], inBox(2, 2, 15, 8, 2), (x, y) => (y < 3 ? T[4] : y > 8 ? T[1] : tube(2, 16, T)(x))); c.rect(1, 5, 1, 3, S[3]); c.rect(17, 5, 1, 3, S[1]);
  form(c, [4, 4, 14, 7], inBox(4, 4, 11, 4, 1), '#15242c'); for (const x of [5, 11]) { c.rect(x, 5, 3, 2, 'O'); c.hline(x, 5, 2, 'Y'); c.px(x, 5, 'W'); }
});
cells('gear', 2, 18, 18, (c, i) => {
  const G = M.brass; const [o, r] = [7.5, 5.6];
  form(c, [0, 0, 15, 15], (x, y) => { const d = Math.hypot(x - o, y - o); if (d < 1.9) return false; if (d < r) return true; const f = Math.abs((((Math.atan2(y - o, x - o) / TAU) * 8 + i * 0.5 + 8.25) % 1) - 0.5); return d < 8.1 && f < 0.27 - (d - r) * 0.02; }, (x, y) => {
    const [dx, dy] = [x - o, y - o]; const d = Math.hypot(dx, dy); const l = -(dx * 0.6 + dy * 0.8) / d; if (d < 3) return l > 0 ? G[1] : G[3]; if (d > 3.4 && d < 4.4) return l > 0.2 ? G[1] : G[2]; return KT.tone(G, 0.5 + l * 0.42);
  });
});
cells('lantern', 2, 16, 25, (c, on) => {
  const B = M.brass; for (let a = 0; a <= 30; a += 1) { const t = (a / 30) * Math.PI; c.px(Math.round(6.5 + Math.cos(t) * 3.5), Math.round(4 - Math.sin(t) * 4), t > 1.8 ? 'Y' : 'o'); }
  form(c, [2, 4, 11, 8], (x, y) => y >= 4 && y <= 8 && Math.abs(x - 6.5) <= 2.5 + (y - 4) * 0.9, (x, y) => (y === 8 ? B[0] : x < 5 ? B[4] : x < 8 ? B[3] : B[1])); c.rect(0, 8, 14, 2, B[2]); c.hline(0, 8, 9, B[4]); c.hline(9, 8, 5, B[3]); c.hline(0, 9, 14, B[1]);
  c.rect(1, 10, 12, 9, on ? 'O' : '#28505c'); if (on) { form(c, [2, 10, 11, 18], inOval(6.5, 14.5, 4.2, 5), 'Y'); form(c, [4, 10, 9, 18], inOval(6.5, 14.5, 2, 3.7), 'W'); c.vline(6, 16, 3, 'O'); } else { c.vline(3, 11, 6, '#6ea8ae'); c.vline(4, 11, 3, '#6ea8ae'); c.rect(6, 14, 2, 5, 'z'); c.vline(7, 14, 5, 'Z'); c.px(6, 13, 'k'); }
  for (const x of [1, 12]) { c.vline(x, 10, 9, x < 5 ? B[3] : B[1]); } c.rect(0, 19, 14, 4, B[2]); c.hline(0, 19, 14, B[3]); c.hline(0, 19, 6, B[4]); c.hline(0, 21, 14, B[1]); c.hline(1, 22, 12, B[0]); c.px(6, 20, B[4]); c.px(7, 20, B[4]);
});
cells('spring', 2, 34, 18, (c, i) => {
  const y = i ? 9 : 5;
  // the coil, ring over ring, each a little beside the last
  c.rect(10, y + 3, 12, 10 - y, '#241d2c'); for (let q = y + 3, t = 0; q < 13; q += 2, t += 1) { const X = 9 + (t % 2); c.hline(X, q, 13, 'D'); c.hline(X, q, 9, 'f'); c.hline(X + 1, q, 3, 'W'); }
  form(c, [1, 13, 30, 15], inBox(1, 13, 30, 3, 1), (x, q) => (q === 13 ? 'n' : q === 14 ? 'l' : 'j')); for (const x of [5, 26]) c.px(x, 14, 'k');
  form(c, [0, y, 31, y + 2], inBox(0, y, 32, 3, 1), (x, q) => { const band = Math.floor((x + 4) / 8) % 2; return q === y ? (band ? 'X' : 'W') : q === y + 1 ? (band ? 'x' : 'w') : band ? M.red[1] : 'z'; });
});
cells('horn', 2, 24, 18, (c, i) => {
  const G = M.brass; const open = i ? 0.7 : 0;
  oval(c, 3.9, 8.5, i ? 3.3 : 4.3, i ? 5.2 : 4.6, M.rubber); if (i) { c.px(6, 8, M.rubber[0]); c.px(1, 8, M.rubber[0]); c.px(2, 8, M.rubber[0]); }
  form(c, [8, 1, 18, 16], (x, y) => x >= 8 && x < 18.5 && Math.abs(y - 8.5) <= 1.6 + Math.max(0, (x - 10) / 8.5) ** 2.2 * (5 + open), (x, y) => { const h = 1.6 + Math.max(0, (x - 10) / 8.5) ** 2.2 * 5; return KT.tone(G, 0.55 - ((y - 8.5) / h) * 0.46); });
  oval(c, 18.5, 8.5, 1.9, 7 + open, (x, y) => (x < 18 ? G[3] : G[4])); oval(c, 18.8, 8.5, 1, 5.4 + open, G[0]); c.vline(19, 5, 7, G[1]);
  c.rect(7, 6, 2, 5, G[3]); c.vline(7, 6, 5, G[1]); c.px(8, 6, G[4]);
});
{ // the alarm clock shakes about its feet when it rings
  const R = M.red; const face = (x, y, knock) => {
    for (const s of [-1, 1]) { const [bx, by] = [8.5 + s * 5, 3.6]; const [u, v] = [(x - bx) * 0.87 + (y - by) * 0.5 * s, -(x - bx) * 0.5 * s + (y - by) * 0.87]; if (Math.hypot(u, v) < 3.7 && v < 0.9) return v > -0.2 ? M.gold[1] : ball(bx - 0.6, by - 0.4, 4, 4, M.gold)(x, y); }
    if (Math.hypot(x - 8.5 - knock * 1.6, y - 1) < 1.3) return 'D'; if (Math.abs(x - 8.5 - knock * 0.8) < 0.7 && y > 0 && y < 5) return 'd';
    const d = Math.hypot(x - 8.5, y - 12); if (d < 7.7) { if (d > 5.7) return ball(8.5, 12, 7.9, 7.9, R)(x, y); if (d > 5) return R[0]; if (Math.abs(x - 8.5) < 0.6 && y > 8 && y < 12.6) return 'k'; if (Math.abs(y - 12) < 0.6 && x > 8 && x < 11.6) return 'k'; if (d > 3.7 && (Math.abs(x - 8.5) < 0.6 || Math.abs(y - 12) < 0.6)) return R[2]; return x + y > 23 ? 'z' : 'w'; }
    for (const s of [-1, 1]) if (y > 17 && y < 20.6 && Math.abs(x - 8.5 - s * (4.6 + (y - 18) * 0.7)) < 1.2) return s < 0 ? 'f' : 'D';
    return null;
  };
  cells('clock', 3, 20, 23, (c, i) => field(c, 18, 21, i ? turned(8.5, 20, i === 1 ? -0.13 : 0.13, (x, y) => face(x, y, i === 1 ? -1 : 1)) : (x, y) => face(x, y, 0)));
}

// ---------------------------------------------------------------- the attic
cells('trunk', 2, 54, 36, (c, i) => {
  const W5 = ['h', 'i', 'j', '#7d4a36', 'l', 'm']; const top = i ? 0 : 5;
  // the chest: three boards, brass corners, two straps
  c.rect(1, 15, 50, 19, 'j'); for (const y of [15, 21, 27]) { c.rect(1, y, 50, 6, '#7d4a36'); c.hline(1, y, 50, 'l'); c.hline(1, y + 5, 50, 'i'); } c.rect(1, 33, 50, 1, 'i'); c.vline(50, 15, 19, 'i'); c.vline(49, 15, 18, 'j'); for (const [x, y, l] of [[14, 18, 7], [33, 24, 9], [13, 30, 6], [35, 17, 6], [17, 24, 6]]) c.hline(x, y, l, 'j');
  if (i) { c.rect(2, 9, 48, 6, 'k'); c.rect(3, 10, 46, 5, '#1a1019'); for (const x of [12, 17]) rows(c, x, 10, ['.W.', 'WkW', 'WkW', '.w.']); }
  // the lid, vaulted
  form(c, [1, top, 50, top + 9], (x, y) => y >= top && y < top + 10 && x >= 1 && x <= 50 && !(y === top && (x < 4 || x > 47)) && !(y === top + 1 && (x < 2 || x > 49)), (x, y) => { const v = y - top; return v === 0 ? 'm' : v === 9 ? 'i' : v === 4 || v === 8 ? 'j' : v < 4 ? 'l' : x > 47 ? 'j' : '#7d4a36'; }); if (!i) c.hline(1, 15, 50, 'h');
  for (const x of [7, 41]) for (const [y, h] of [[top, 10], [15, 19]]) { c.rect(x - 1, y, 6, h, 'h'); c.rect(x, y, 4, h, 'O'); c.vline(x, y, h, 'Y'); c.vline(x + 3, y, h, 'o'); c.hline(x, y + h - 1, 4, M.gold[0]); for (let q = y + 2; q < y + h - 1; q += 6) { c.px(x + 1, q, 'Y'); c.px(x + 2, q + 1, M.gold[0]); } }
  for (const x of [1, 47]) { c.rect(x, 30, 4, 4, 'o'); c.hline(x, 30, 4, 'O'); c.px(x, 30, 'Y'); c.hline(x, 33, 4, M.gold[0]); }
  // the lock: its plate stays on the chest, the hasp goes up with the lid
  c.rect(20, 15, 12, 11, 'h'); c.rect(21, 15, 10, 10, 'O'); c.vline(21, 15, 10, 'Y'); c.vline(30, 15, 10, 'o'); c.hline(21, 24, 10, M.gold[0]); c.rect(25, 18, 2, 2, 'k'); c.vline(25, 20, 2, 'k'); c.vline(26, 20, 2, 'k'); c.rect(23, top + 7, 6, 3, 'o'); c.hline(23, top + 7, 6, 'Y'); if (!i) c.hline(21, 15, 10, 'o');
});
cells('sofa', 1, 72, 36, (c) => {
  const P = M.plum;
  // the back: two humps, buttons drawn into it
  const back = (x, y) => y < 22 && x > 5 && x < 64 && y >= 1.2 + ((Math.abs(x - 34.5) - 14) / 15) ** 4 * 1.5 + Math.max(0, 1.6 - Math.abs(x - 34.5) * 0.5);
  form(c, [6, 0, 63, 21], back, (x, y) => (!back(x, y - 1) ? P[4] : !back(x, y - 2) ? P[3] : y > 16 ? P[1] : x > 58 ? P[1] : P[2]));
  for (const [x, y] of [[15, 7], [26, 7], [43, 7], [54, 7], [20, 13], [49, 13]]) { for (const [a, b] of [[-1, 1], [-2, 2], [1, 1], [2, 2], [-1, -1], [1, -1], [-2, -2], [2, -2]]) c.px(x + a, y + b, P[1]); c.px(x, y, 'O'); c.px(x - 1, y, P[3]); c.px(x + 1, y + 1, P[0]); } c.vline(34, 3, 16, P[1]); c.vline(35, 3, 16, P[0]); c.px(34, 13, P[1]); c.line(32, 12, 34, 14, P[1]);
  // two cushions with a dip where everybody sits, the front below them
  c.rect(8, 18, 54, 1, P[0]); for (const x of [10, 35]) { form(c, [x, 19, x + 24, 25], (i, j) => inBox(x, 19, 25, 7, 2)(i, j), (i, j) => (j === 19 ? P[4] : j === 20 ? (Math.abs(i - x - 12) < 7 ? P[4] : P[3]) : j > 23 ? P[1] : i > x + 21 ? P[1] : j === 21 ? P[3] : P[2])); } c.vline(35, 20, 6, P[0]);
  c.rect(8, 26, 54, 5, P[1]); c.hline(8, 26, 54, P[0]); c.hline(8, 27, 54, P[2]); c.hline(8, 30, 54, P[0]);
  // the arms, rolled
  for (const x of [0, 58]) { form(c, [x, 9, x + 11, 30], (i, j) => (inOval(x + 5.5, 13.5, 6, 5)(i, j) || (j > 13 && j < 31 && i >= x + 1 && i <= x + 10)), (i, j) => (inOval(x + 5.5, 13.5, 6, 5)(i, j) ? ball(x + 5, 13, 7, 6, P)(i, j) : i < x + 3 ? P[3] : i > x + 8 ? P[0] : j > 28 ? P[1] : P[2])); oval(c, x + 5.5, 13.5, 2.4, 2, P[1]); c.px(x + 5, 13, P[3]); }
  // a patch, sewn on with blue thread; feet
  c.rect(43, 26, 9, 5, 'O'); c.hline(43, 26, 9, 'Y'); c.vline(51, 27, 4, 'o'); for (const x of [44, 47, 50]) { c.px(x, 26, 'b'); c.px(x, 30, 'b'); } c.px(43, 28, 'b'); c.px(51, 28, 'b');
  for (const x of [3, 62]) { c.rect(x, 31, 5, 3, 'l'); c.hline(x, 31, 5, 'j'); c.vline(x, 32, 2, 'm'); c.vline(x + 4, 32, 2, 'j'); }
});
cells('moon', 2, 22, 22, (c, on) => {
  const S = on ? ['o', 'O', '#ffd98a', '#fff0c0', 'W'] : ['#766553', 'Z', '#bba68a', '#dccbab', 'w'];
  oval(c, 9.5, 9.5, 9.9, 9.9, on ? (x, y) => { const d = Math.hypot(x - 8.6, y - 8.6); return d > 9.6 ? S[1] : d > 7.2 ? S[2] : S[3]; } : S);
  for (const [x, y, rx, ry] of [[6, 6, 2.6, 2.2], [13, 11, 3.2, 2.7], [6.5, 14, 1.7, 1.4], [13.5, 4.4, 1.3, 1.1]]) { oval(c, x, y, rx, ry, on ? '#ffc766' : S[1]); form(c, [x - 4, y - 4, x + 4, y + 4], (i, j) => inOval(x, y, rx, ry)(i, j) && !inOval(x - 0.9, y - 0.9, rx, ry)(i, j), on ? 'W' : S[4]); form(c, [x - 4, y - 4, x + 4, y + 4], (i, j) => inOval(x, y, rx, ry)(i, j) && !inOval(x + 0.8, y + 0.8, rx, ry)(i, j), on ? 'O' : S[0]); }
});
cells('teddy', 2, 20, 23, (c, n) => {
  const F = M.fur;
  for (const [x, y] of [[3, 2.4], [14, 2.4]]) { oval(c, x, y + n, 2.6, 2.4, F); c.rect(x < 9 ? 3 : 13, 2 + n, 2, 2, 'n'); }
  oval(c, 8.5, 14.5, 5.6 + n * 0.5, 5.8, F); oval(c, 8.5, 15.5, 3.3, 3.4, (x, y) => (y > 17 ? 'm' : 'n'));
  for (const x of [3.6, 13.4]) { oval(c, x, 18, 2.9, 2.6, F); oval(c, x, 18.4, 1.3, 1.2, 'n'); }
  if (n) { for (const s of [-1, 1]) limb(c, (t) => [8.5 + s * (6.4 - t * 4.6), 11.5 + Math.sin(t * 2.4) * 2.6], () => 3.2, [F[0], F[2], F[3]], 20); rows(c, 6, 13, ['xXx', 'xXx', '.x.']); } else for (const s of [-1, 1]) limb(c, (t) => [8.5 + s * (5 + t * 1.4), 11.5 + t * 4.2], () => 3, [F[0], F[2], F[3]], 16);
  oval(c, 8.5, 6.6 + n, 6, 5, ['#744630', '#98623c', 'm', '#d29a63', 'n']); oval(c, 8.5, 8.4 + n, 2.9, 2, (x, y) => (y > 9 + n ? 'm' : 'n')); c.rect(8, 7 + n, 2, 1, 'k'); c.px(8, 9 + n, F[0]); c.px(9, 9 + n, F[0]);
  if (n) { for (const x of [4, 11]) { c.hline(x, 6 + n, 3, 'k'); c.px(x, 7 + n, 'k'); c.px(x + 2, 7 + n, 'k'); } } else { c.rect(5, 5, 2, 2, 'k'); c.rect(11, 5, 2, 2, 'k'); c.px(5, 4, F[1]); c.px(12, 4, F[1]); }
  // the patch it got on its ear, the ribbon at its neck
  if (!n) { rows(c, 5, 11, ['xx...xx', 'XxxXxxR', 'x..x..R']); }
});
cells('quilt', 1, 44, 13, (c) => {
  // two rows of patches over three soft humps, a pale hem; the cream ones carry a flower
  const top = (x) => 4 + Math.round(1.1 * Math.cos((x - 8) / 5.6) + 0.7 * Math.cos(x / 11)); const P = { r: ['x', 'X', M.red[1]], b: ['B', 'c', '#3a5591'], y: ['O', 'Y', '#e89a3c'], g: ['g', 'G', 'V'], p: ['e', 'E', M.plum[1]], w: ['w', 'W', 'z'] }; const ROWS = ['wrbywpg', 'bywgrwyp'];
  form(c, [0, 0, 41, 10], (x, y) => x >= 0 && x < 42 && y >= top(x) + (x < 1 || x > 40 ? 2 : x < 2 || x > 39 ? 1 : 0) && y <= 10, (x, y) => { if (y === 10) return x % 6 < 4 ? 'z' : 'Z'; const t = top(x); const lower = y >= 7; const p = P[ROWS[lower ? 1 : 0][Math.floor((x + (lower ? 3 : 0)) / 6)]]; const falls = top(x + 2) - top(x - 2); return y === t ? p[1] : falls > 0 ? p[2] : p[0]; });
  for (const [x, y] of [[3, 5], [27, 5], [12, 8]]) { c.px(x, y, 'x'); c.px(x - 1, y, 'X'); c.px(x + 1, y, 'X'); }
});
cells('globe', 4, 22, 29, (c, i) => {
  const [ox, oy, r] = [9.5, 9.5, 8]; const LAND = [[10, 28, 26, 20], [32, 6, 16, 14], [26, -34, 15, 20], [82, 44, 20, 12], [88, -14, 17, 12]];
  // the brass arm that holds it, from pole to pole behind it
  for (let a = 0; a <= 80; a += 1) { const t = -1.95 + (a / 80) * 3.7; const [x, y] = [ox + Math.cos(t + Math.PI) * 9.6, oy - Math.sin(t + Math.PI) * 9.6]; c.px(Math.round(x), Math.round(y), a < 40 ? 'O' : 'Y'); }
  oval(c, ox, oy, r + 0.4, r + 0.4, (x, y) => {
    // the axis leans; where on the earth is this pixel
    const [a, b] = [(x - ox) / (r + 0.5), (y - oy) / (r + 0.5)]; const z = Math.sqrt(Math.max(0, 1 - a * a - b * b)); const [p, q] = [a * Math.cos(0.4) + b * Math.sin(0.4), -a * Math.sin(0.4) + b * Math.cos(0.4)];
    const lat = -Math.asin(Math.max(-1, Math.min(1, q))) * 57.3; const lon = Math.atan2(p, z) * 57.3 + 60 - i * 30; const v = (-0.5 * a - 0.68 * b + 0.54 * z + 0.45) / 1.45;
    const land = LAND.some(([o, l, w, h]) => { let d = ((lon - o) % 120 + 120) % 120; if (d > 60) d -= 120; return (d / w) ** 2 + ((lat - l) / h) ** 2 < 1; });
    return KT.tone(land ? ['v', 'V', 'g', 'G', 'y'] : M.blue.slice(1).concat('C'), v * 0.96);
  });
  c.rect(9, 19, 2, 4, 'O'); c.vline(10, 19, 4, 'o'); c.rect(7, 22, 6, 1, 'o'); c.hline(7, 22, 3, 'O'); form(c, [3, 23, 16, 26], (x, y) => y >= 23 && y < 27 && Math.abs(x - 9.5) <= 5 + (y - 23) * 0.7, (x, y) => (y === 23 ? 'n' : y === 26 ? 'j' : x < 6 ? 'm' : 'l'));
});
cells('musicbox', 3, 24, 26, (c, i) => {
  const B = ['#2c1f4a', '#43306c', '#5d4591', '#8468b8', '#b9a0dd'];
  if (i) { // the lid stands up behind, quilted; the dancer turns on her spring
    form(c, [1, 0, 20, 12], inBox(1, 0, 20, 20, 3), (x, y) => (x < 2 || y < 1 ? B[4] : x > 19 ? B[1] : B[2])); form(c, [3, 2, 18, 12], inBox(3, 2, 16, 20, 2), (x, y) => (y < 3 || x < 4 ? '#8a3560' : '#a94872')); c.rect(3, 11, 16, 2, '#5a2145');
    const s = i === 1 ? 0 : 1; const flip = (x, w = 1) => (s ? 21 - x - w + 1 : x);
    c.vline(10 + s, 11, 2, 'D'); rows(c, 7, 2, (s ? ['.....w..', '.w.jjw..', '.w.ww...', '..wCC...', '...cC...', '.wWWWWw.', 'wCWWWWCw', '...ww...', '...w.ww.'] : ['..w.....', '..wjj.w.', '...ww.w.', '...CCw..', '...Cc...', '.wWWWWw.', 'wCWWWWCw', '...ww...', '.ww.w...']), { C: 'C', c: 'c' });
  } else { form(c, [0, 6, 21, 12], (x, y) => y >= 6 && y < 13 && inBox(0, 6, 22, 14, 3)(x, y), (x, y) => (y < 7 ? B[4] : y < 9 ? (x > 17 ? B[2] : B[3]) : x > 18 ? B[1] : B[2])); rows(c, 8, 7, ['..OO..', '.OYYO.', '..Oo..']); }
  form(c, [1, 13, 20, 21], inBox(1, 12, 20, 10, 1), (x, y) => (x > 18 ? B[0] : x < 3 ? B[3] : y > 19 ? B[1] : B[2])); c.hline(0, 13, 22, 'O'); c.hline(0, 13, 9, 'Y'); c.hline(16, 13, 6, 'o'); c.hline(1, 21, 20, 'o'); c.hline(1, 21, 8, 'O');
  for (const x of [4, 15]) rows(c, x, 16, ['.Y.', 'YOo', '.o.']); c.rect(9, 14, 4, 4, 'O'); c.vline(9, 14, 4, 'Y'); c.hline(9, 17, 4, 'o'); c.px(10, 15, 'k'); c.px(11, 15, 'k'); c.px(10, 16, 'k'); c.px(11, 16, 'k');
  for (const x of [2, 17]) { c.rect(x, 22, 3, 2, 'O'); c.px(x + 2, 23, 'o'); }
});

// ---------------------------------------------------------------- the stage
cells('drum', 2, 32, 24, (c, n) => {
  const R = M.red; const curve = (x) => Math.round(Math.sqrt(Math.max(0, 1 - ((x - 14.5) / 15) ** 2)) * 2.6);
  form(c, [0, 4, 29, 21], (x, y) => x >= 1 && x <= 28 && y >= 5 && y <= 17 + curve(x), tube(1, 28, R));
  // the cords, from hoop to hoop
  for (let i = 0; i < 6; i += 1) for (let t = 0; t < 5; t += 1) { const x = i * 5 + t; const y = curve(x) + (i % 2 ? 15 - t * 2 : 7 + t * 2); c.vline(x, y, 2, x > 21 ? 'z' : 'w'); }
  for (let x = 0; x < 30; x += 1) { const g = tube(0, 29, M.brass)(x); c.vline(x, 16 + curve(x), 2, g); c.px(x, 18 + curve(x), x > 20 ? M.brass[0] : M.brass[1]); c.vline(x, 4 + curve(x), 2, g); c.px(x, 6 + curve(x), x > 20 ? M.brass[0] : M.brass[1]); }
  oval(c, 14.5, 4.2, 14.6, 2.7, 'Y'); oval(c, 14.5, 4.2, 13.4, 2.1, (x, y) => (x + y * 3 < 32 ? 'w' : '#f0dfba')); c.hline(6, 6, 17, 'z');
  if (n) { c.hline(9, 3, 12, 'z'); for (const x of [6, 21]) c.hline(x, 4, 3, 'z'); c.hline(9, 5, 12, 'Z'); c.hline(12, 4, 6, 'Z'); }
});
cells('trumpet', 2, 28, 15, (c, n) => {
  // the mouthpiece, the long tube and the bell; under it the loop; three valves through both
  rows(c, 0, 0, [
    '.......................YO.', '......................YYO.', '.....................YYOO.', 'Y..................YYYOOo.', 'YYYYYYYYYYYYYYYYYYYYOOOOo.', 'OOOOOOOOOOOOOOOOOOOOOOOooq',
    'o..YO............oo...oooq', '...YO.............oo...oo.', '...Oo.............oo....o.', '...Ooo...........ooq....q.', '....OOOOOOOOOOOOOooq......', '.....oooooooooooooq.......'], { q: M.brass[1] });
  for (const [i, x] of [7, 10, 13].entries()) { const y = n && i !== 1 ? 1 : 0; c.rect(x, 3, 2, 6, 'O'); c.vline(x, 3, 6, 'Y'); c.vline(x + 1, 4, 5, 'o'); c.vline(x, y + 1, 2 - y, 'f'); c.hline(x, y, 2, 'w'); }
}, null, 1);
cells('spotlight', 2, 26, 40, (c, on) => {
  const I = M.iron;
  // three legs, tied together half way; a fork on top of them
  for (const x of [2, 17.5]) limb(c, (t) => [9.7 + (x - 9.7) * t, 21 + 15 * t], () => 2, [I[1], I[2], I[4]], 60); c.rect(9, 21, 2, 15, I[2]); c.vline(9, 21, 15, I[3]); c.hline(6, 29, 8, I[3]); for (const x of [1, 9, 16]) { c.rect(x, 36, 3, 2, '#2a2430'); c.hline(x, 36, 2, '#6f6478'); }
  c.rect(7, 18, 6, 4, I[2]); c.hline(7, 18, 6, I[4]); c.rect(8, 20, 4, 2, 'o'); c.hline(8, 20, 4, 'O');
  // the lamp: a round back, slits for the heat, a hood, the glass
  form(c, [0, 4, 14, 17], (x, y) => y >= 4 && y < 18 && x < 15 && inBox(0, 4, 24, 14, 4)(x, y), pipe(4, 17, I)); for (const x of [4, 6, 8]) c.vline(x, 6, 4, I[0]); c.rect(5, 2, 6, 2, I[2]); c.hline(5, 2, 6, I[4]);
  oval(c, 7, 13.6, 2, 2, M.brass); form(c, [14, 1, 18, 20], (x, y) => x > 13 && x < 19 && y >= 3 - (x > 15 ? 1 : 0) && y <= 18 + (x > 15 ? 1 : 0), pipe(2, 19, I)); c.vline(14, 3, 16, I[1]);
  form(c, [19, 3, 21, 18], inOval(18.5, 10.5, 3.2, 8.2), on ? (x, y) => (Math.abs(y - 10.5) < 5 ? 'W' : 'Y') : (x, y) => (y < 7 ? 'c' : y < 13 ? '#3b5a86' : 'b')); form(c, [14, 1, 18, 20], (x, y) => x > 16 && x < 19 && y >= 2 && y < 20, pipe(2, 19, I));
});
cells('stool', 1, 22, 21, (c) => {
  for (const [a, b] of [[4.5, 2], [15.5, 18]]) limb(c, (t) => [a + (b - a) * t, 6 + t * 12.5], () => 2.4, ['j', 'l', 'n'], 40); c.rect(4, 12, 12, 2, 'l'); c.hline(4, 12, 12, 'm'); c.vline(9, 6, 12, 'j'); c.vline(10, 6, 12, 'l'); c.rect(9, 17, 2, 2, 'j');
  form(c, [0, 1, 19, 5], inBox(0, 1, 20, 5, 2), (x, y) => (y === 1 ? 'X' : y === 2 ? (x < 13 ? M.red[3] : 'x') : y === 5 ? M.red[0] : x > 15 ? M.red[1] : 'x')); c.hline(1, 5, 18, 'o'); c.hline(1, 5, 9, 'O'); c.rect(2, 6, 16, 1, 'j');
});
cells('mirrorball', 3, 20, 20, (c, i) => {
  const r = 8.9; const TILE = ['#33406a', '#4d659a', '#7499c6', '#a6cfe9', '#e4f5fb']; const HOT = [['e', 'E', '#ffd3e4'], ['o', 'O', 'Y'], ['a', 'A', '#a8efe0']];
  const at = (x, y) => { const [a, b] = [(x - 8.5) / r, (y - 8.5) / r]; const z = Math.sqrt(Math.max(0, 1 - a * a - b * b)); return [Math.floor((y + 1) / 3), Math.floor((Math.atan2(a, z) * 57.3 + 96 + i * 11) / 33), (-0.5 * a - 0.68 * b + 0.54 * z + 0.45) / 1.45]; };
  oval(c, 8.5, 8.5, r, r, (x, y) => { const [p, q, v] = at(x, y); const [p1] = at(x, y + 1); const [, q1] = at(x + 1, y); const seam = p1 !== p || q1 !== q; const n = (p * 5 + q * 7) % 11; if (n < 3) return seam ? HOT[n][0] : HOT[n][v > 0.6 ? 2 : 1]; return KT.tone(TILE, v - (seam ? 0.3 : 0)); });
}, (c, i) => { for (const [x, y, l] of [[[5, 4, 2], [12, 12, 1]], [[9, 3, 2], [4, 11, 1]], [[12, 5, 2], [7, 13, 1]]][i]) { c.px(x, y, 'W'); for (let j = 1; j <= l; j += 1) for (const [a, b] of [[j, 0], [-j, 0], [0, j], [0, -j]]) c.px(x + a, y + b, 'W'); } });
// ---------------------------------------------------------------- what they make, bring and pick
cells('soup', 3, 18, 14, (c, n) => {
  const B = M.blue; const y0 = 4;
  form(c, [0, y0, 15, 11], (x, y) => y >= y0 + 1 && y <= 11 && (y > 10 ? x > 3 && x < 12 : inOval(7.5, y0 + 0.6, 8, 6.6)(x, y)), (x, y) => (y > 10 ? B[1] : tube(0, 15, B)(x))); form(c, [0, 7, 15, 8], (x, y) => y === 7 && x > 0 && x < 15, (x) => (x > 11 ? 'z' : 'w'));
  oval(c, 7.5, y0 + 0.6, 8, 1.7, 'c'); oval(c, 7.5, y0 + 0.7, 6.6, 1.1, n === 0 ? 'o' : n === 1 ? '#a8482c' : B[1]); if (n === 0) { c.hline(3, y0, 7, 'O'); for (const [x, y, k] of [[4, 4, 'g'], [8, 5, 'G'], [11, 4, 'g'], [6, 5, 'Y']]) c.px(x, y, k); } if (n === 1) c.hline(4, y0 + 1, 7, 'o'); if (n === 2) c.hline(4, y0 + 1, 7, B[2]);
}, (c, n) => { if (n) return; for (const [x, y, k] of [[4, 2, 'w'], [4, 1, 'w'], [5, 0, 'W'], [5, -1, 'W'], [8, 2, 'w'], [9, 1, 'W'], [9, 0, 'W'], [8, -1, 'W'], [12, 2, 'w'], [12, 1, 'W'], [13, 0, 'W']]) c.px(x, y, k); });
cells('berry', 2, 11, 12, (c, n) => {
  form(c, [0, 2, 8, 9], (x, y) => inOval(4, 5.6, 4.4, 4.3)(x, y) && y > 1 && !(n && Math.hypot(x - 8.6, y - 5.4) < 3.4), (x, y) => (n && Math.hypot(x - 8.6, y - 5.4) < 4.6 ? 'w' : ball(4, 5.6, 4.6, 4.5, M.cap)(x, y))); for (const [x, y] of [[2, 6], [5, 7], [4, 4]]) c.px(x, y, 'Y');
  rows(c, 1, 0, ['..g....', '.gGg.g.', 'VgVgV..']);
});
cells('page', 1, 14, 15, (c) => {
  form(c, [0, 0, 11, 12], (x, y) => x >= 0 && y >= 0 && x < 12 && y < 13 && x + 11 - 11 - y < 9, (x, y) => (x > 10 || y > 11 ? 'z' : 'w')); c.rect(8, 0, 1, 4, 'Z'); c.hline(8, 3, 4, 'Z'); rows(c, 9, 0, ['z..', 'zz.', 'zzz']);
  c.hline(2, 2, 5, 'x'); for (const [y, w] of [[5, 8], [7, 7], [9, 8]]) c.hline(2, y, w, 'B');
});

// ---------------------------------------------------------------- what grows in the pots: seed, sprout, bud, flower, gone to seed.
// The earth is the last two rows; every plant keeps its stem from one picture to the next.
const mound = (c, wide = 6) => form(c, [1, 26, 16, 29], (x, y) => y <= 29 && inOval(8.5, 30, wide, 3.2)(x, y), (x, y) => (y < 28 ? (x < 9 ? 'u' : 't') : x + y > 38 ? 'r' : 's'));
/** A leaf from a stem: it rises, then its tip hangs. */
const blade = (c, x, y, dx, dy, w, [low, mid, lit]) => limb(c, (t) => [x + dx * t, y + dy * Math.sin(t * 2.1) * 1.15], (t) => Math.max(1, w * Math.sin(Math.min(1, t * 0.86 + 0.2) * Math.PI)), [low, mid, lit], 24);
const GREEN = ['V', 'g', 'G']; const DRY = ['j', '#a5763f', '#cfa35c'];
function seed(c) { mound(c); c.rect(8, 25, 2, 2, 'z'); c.px(8, 25, 'w'); c.px(9, 26, 'Z'); }
function sprout(c, tint = GREEN) { mound(c); limb(c, (t) => [9 + Math.sin(t * 3) * 0.4, 27 - t * 6], () => 1.4, tint, 14); blade(c, 9, 21.5, -5, -2.4, 2.8, tint); blade(c, 9, 21.5, 4.6, -3, 2.8, tint); }
cells('plant0', 5, 20, 32, (c, n) => { // a bell flower
  if (n === 0) { seed(c); return; } if (n === 1) { sprout(c); return; }
  const G = n === 4 ? ['v', '#5f7a3c', '#9aa553'] : GREEN; mound(c); const high = [0, 0, 14, 22, 22][n]; const at = (t) => [8.5 + Math.sin(t * 2.6) * 1.2, 27 - t * high];
  limb(c, at, () => 1.6, G, 50); blade(c, 8, 26, -6.5, -4, 3, G); blade(c, 9, 26, 7, -3.4, 3, G); blade(c, 9.4, 20, 5, -3.4, 2.4, G); if (n > 2) blade(c, 9.2, 16, -5, -3, 2.4, G);
  const bell = (x, y) => (n === 4 ? rows(c, x - 2, y, ['.oj.', 'mooj', 'mojj', '.jj.'], { o: '#a5763f' }) : rows(c, x - 3, y, ['..VV..', '.cBBb.', '.cBBb.', 'CcBBBb', 'cBcBbB', '..YY..']));
  if (n === 2) { rows(c, 7, 9, ['.cB.', 'cBBb', 'cBBb', 'VBbV', '.VV.']); return; }
  limb(c, (t) => [9 + t * 5, 6.5 - Math.sin(t * 2.6) * 3], () => 1, G, 20); limb(c, (t) => [9 - t * 5, 10 - Math.sin(t * 2.6) * 2.4], () => 1, G, 20); limb(c, (t) => [9.4 - t * 2, 5 - Math.sin(t * 2.4) * 4], () => 1, G, 20);
  bell(14, 5); bell(4, 10); if (n === 3) bell(6, 2);
});
cells('plant1', 5, 20, 32, (c, n) => { // a daisy
  if (n === 0) { seed(c); return; } if (n === 1) { sprout(c); return; }
  const G = n === 4 ? ['v', '#5f7a3c', '#9aa553'] : GREEN; mound(c); const high = [0, 0, 13, 17, 17][n];
  limb(c, (t) => [8.8 + Math.sin(t * 3) * 0.7, 27 - t * high], () => 1.7, G, 40); blade(c, 8.5, 26, -7, -3, 3.4, G); blade(c, 9, 26, 7, -3.6, 3.4, G); if (n > 2) { blade(c, 9.4, 19, 5.4, -2.6, 2.4, G); }
  if (n === 2) { oval(c, 8.5, 12.5, 2.9, 3, G); rows(c, 6, 8, ['.wWw..', 'wWwzw.', '.wwz..']); return; }
  if (n === 4) { // a clock of down, some of it already gone
    const gone = (x, y) => x > 9 && y < 8 && x - 9 > (y - 2) * 0.35 && 8 - y > (x - 9) * 0.45;
    form(c, [2, 2, 15, 15], (x, y) => { const d = Math.hypot(x - 8.5, y - 8.5); const a = Math.round(((Math.atan2(y - 8.5, x - 8.5) / TAU) + 1) * 18); return !gone(x, y) && d < (a % 2 ? 6.3 : 5.5); }, (x, y) => (x + y > 20 ? 'w' : 'W'));
    for (let i = 0; i < 10; i += 1) { const a = (i / 10) * TAU - 1.6; for (let r = 2; r < 4.4; r += 0.4) { const [x, y] = [Math.round(8.5 + Math.cos(a) * r), Math.round(8.5 + Math.sin(a) * r)]; if (!gone(x, y)) c.px(x, y, i < 6 && i > 2 ? 'Z' : 'z'); } } oval(c, 8.5, 8.5, 1.7, 1.7, ['j', '#a5763f', '#cfa35c']);
    rows(c, 14, 2, ['W.W', '.w.', '.Z.']); return; }
  const [ox, oy] = [8.5, 8]; for (let i = 0; i < 9; i += 1) { const a = (i / 9) * TAU - 1.4; const [x, y] = [ox + Math.cos(a) * 4.8, oy + Math.sin(a) * 4.6]; form(c, [0, 0, 17, 16], (p, q) => { const [dx, dy] = [p - x, q - y]; const u = dx * Math.cos(a) + dy * Math.sin(a); const v = -dx * Math.sin(a) + dy * Math.cos(a); return (u / 3.4) ** 2 + (v / 1.75) ** 2 <= 1; }, i > 3 && i < 6 ? 'z' : i > 2 && i < 7 ? '#f0dfba' : 'W'); }
  for (let i = 0; i < 9; i += 1) { const a = ((i + 0.5) / 9) * TAU - 1.4; c.line(Math.round(ox + Math.cos(a) * 3), Math.round(oy + Math.sin(a) * 3), Math.round(ox + Math.cos(a) * 4.6), Math.round(oy + Math.sin(a) * 4.6), 'Z'); } oval(c, ox, oy, 2.7, 2.7, M.gold);
});
cells('plant2', 5, 20, 32, (c, n) => { // a berry bush
  if (n === 0) { seed(c); return; } if (n === 1) { sprout(c); return; }
  mound(c); const G = M.leaf; const lumps = n === 2 ? [[5.5, 21, 3.8], [12, 21, 3.8], [8.6, 17.5, 4.2]] : [[4.2, 21, 4.2], [13, 21, 4.2], [8.6, 21.5, 4.6], [4.8, 15, 4.3], [12.6, 15, 4.3], [8.6, 11.5, 4.6]];
  limb(c, (t) => [8.8, 28 - t * 6], () => 2.2, ['i', 'j', 'l'], 10);
  form(c, [0, 6, 17, 27], (x, y) => y < 27 && lumps.some(([a, b, r]) => Math.hypot(x - a, y - b) <= r), (x, y) => { let best = null; for (const [a, b, r] of lumps) if (Math.hypot(x - a, y - b) <= r) best = [a, b, r]; return ball(...best, best[2] + 0.4, n === 4 ? ['v', '#3e5a34', '#6d8a3e', '#9aa553', '#c6bf6a'] : G)(x, y); });
  // leaves that catch the light, one at a time
  for (const [x, y] of n === 2 ? [[7, 15], [4, 19], [12, 19]] : [[7, 9], [3, 13], [12, 13], [2, 19], [9, 18], [14, 19]]) { c.hline(x, y, 2, n === 4 ? '#c6bf6a' : 'y'); c.px(x + 2, y + 1, n === 4 ? '#9aa553' : 'G'); }
  if (n === 2) for (const [x, y] of [[9, 18], [5, 22], [13, 22]]) { c.rect(x, y, 2, 2, 'E'); c.px(x, y, 'w'); }
  if (n === 3) for (const [x, y] of [[8, 11], [4, 16], [13, 16], [8, 20], [3, 22], [13, 22]]) rows(c, x - 1, y - 1, ['.W.', 'WOw', '.w.']);
  if (n === 4) for (const [x, y] of [[8, 11], [4, 16], [13, 16], [9, 20], [3, 22], [14, 23]]) rows(c, x - 1, y - 1, ['Xx.', 'xxR', '.RR']);
});
cells('plant3', 5, 20, 32, (c, n) => { // a mushroom
  if (n === 0) { mound(c); rows(c, 7, 25, ['.ww.', 'wzzZ']); return; }
  mound(c); const [stem, w, h] = [0, [6, 3.4, 3.4], [10, 5, 5.4], [13, 8.4, 7], [13, 8.6, 4.4]][n]; const y0 = 27 - stem; const K = n === 4 ? ['#4d2b20', '#7d4a36', '#a8603f', '#c78a5a', '#dfb07c'] : M.cap; const L = M.cream;
  form(c, [5, y0, 12, 27], (x, y) => y >= y0 - 1 && y <= 27 && Math.abs(x - 8.5) <= 1.7 + n * 0.25 + Math.max(0, (y - 24) * 0.4), (x) => (x < 8 ? L[4] : x < 10 ? L[3] : L[1]));
  if (n > 2) { rows(c, 5, y0 + 4, n === 3 ? ['wwwwwwwz', '.w.zw.z.'] : ['.w..zz..']); oval(c, 8.5, y0, w - 0.6, 2.3, (x, y) => (y > y0 + 1 ? L[1] : x % 2 ? L[0] : L[2])); }
  form(c, [0, y0 - h, 17, y0], (x, y) => y <= y0 && inOval(8.5, y0, w, h)(x, y), ball(8.5, y0 - 0.5, w, h + 0.6, K)); 
  const dots = [[], [[8, -2]], [[6, -3], [10, -2]], [[4, -3], [8, -5], [12, -3], [8, -1]], [[4, -1], [9, -3], [13, -1]]][n]; for (const [x, y] of dots) { c.rect(x, y0 + y, 2, 2, n === 4 ? '#dfb07c' : 'w'); c.px(x + 1, y0 + y + 1, n === 4 ? '#a8603f' : 'z'); }
  if (n === 4) for (const [x, s] of [[2, 3], [15, 4]]) { c.rect(x, 28 - s, 2, s, 'w'); c.vline(x + 1, 28 - s, s, 'z'); rows(c, x - 1, 26 - s, ['.Xx.', 'XxxR']); }
});

// ---------------------------------------------------------------- an egg in its nest. The speckles lie apart: the game tints them in the colour of a deck
cells('egg', 4, 24, 30, (c, i) => egg(c, 22, 28, i, { rx: 9.6, ry: 12.6 }));
bare('eggspots', 4, 24, 30, (c, i) => egg(c, 22, 28, i, { rx: 9.6, ry: 12.6, spots: true }));
cells('nestlet', 1, 34, 12, (c) => {
  const S = ['#6e4a2c', '#a5763f', '#cfa35c', '#ecc983']; const lip = (x) => 3.4 - Math.abs((x - 15.5) / 15.5) ** 2 * 1.6;
  form(c, [0, 1, 31, 9], (x, y) => y >= lip(x) && y <= 9 && Math.abs(x - 15.5) <= 15.6 - Math.max(0, y - 5) ** 1.6 * 0.42, (x, y) => S[y > 7 ? 0 : 1]);
  // straws laid round it, course over course, each bright where it bends towards us
  for (const [x, y, l] of [[1, 3, 9], [12, 4, 11], [23, 3, 8], [0, 5, 7], [6, 6, 10], [17, 6, 9], [25, 5, 6], [3, 7, 8], [12, 8, 9], [22, 7, 7], [7, 9, 6], [18, 9, 6]]) for (let i = 0; i < l; i += 1) { const X = x + i; const Y = Math.round(y + Math.sin((i / l) * Math.PI) * 0.7); if (c.is(X, Y, '*')) c.px(X, Y, i < l * 0.3 || i > l * 0.8 ? S[2] : S[3]); }
  for (const [x, y, a, b] of [[2, 3, -2, -2], [5, 2, 3, -2], [28, 3, 3, -2], [26, 2, -2, -2]]) c.line(x, y, x + a, y + b, S[2]);
});
})();
