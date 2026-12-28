// Kiplings: its name, in which every letter is one of them; and the heap of earth beside a hole.
pal(NEST);
scene('logo_kiplings', { w: 236, h: 84 }, (c) => {
  const [W, H, T, gap] = [28, 40, 11, 3];
  const [x0, y0] = [6, 30];
  // a letter: its five tones from light to dark, what grows on it, and where its eyes are
  const FUR = {
    apricot: ['#ffe6bf', '#f9bd74', '#e98f49', '#b3582f', '#703026'], leaf: ['#e0f3a4', '#a2d568', '#5fac4f', '#357a4a', '#1f4a3e'], sky: ['#d3f2ff', '#8ccdf2', '#4f97d4', '#35639f', '#263f6c'],
    rose: ['#ffdbe2', '#fc9db4', '#e4648c', '#a83f6e', '#662852'], butter: ['#fff8d0', '#ffdc7b', '#efb23f', '#b5772c', '#734423'], plum: ['#efc6ee', '#c689d0', '#93509f', '#65357c', '#40234f'],
    teal: ['#c5f5df', '#76d2bb', '#38a096', '#2a6d73', '#1f454f'], coral: ['#ffd9c2', '#ff9d81', '#e4614f', '#a53a45', '#64263a'],
  };
  const WORD = [['K', 'apricot', [5, 12]], ['I', 'leaf', [5, 13]], ['P', 'sky', [5, 25]], ['L', 'rose', [5, 14]], ['I', 'butter', [5, 13]], ['N', 'plum', [8, 13]], ['G', 'teal', [14, 7]], ['S', 'coral', [14, 7]]];
  /** The tone between two: the shade that rounds a letter off. */
  const mix = (a, b) => `#${[1, 3, 5].map((n) => Math.round((parseInt(a.slice(n, n + 2), 16) * 3 + parseInt(b.slice(n, n + 2), 16) * 2) / 5).toString(16).padStart(2, '0')).join('')}`;
  const px = wordPixels(c, 'KIPLINGS', { W, H, T, gap, cuts: false });
  let x = x0;
  const spots = WORD.map(([ch, fur, eyes]) => { const w = glyphWidth(ch, W, T); const s = { ch, x, w, fur: FUR[fur], eyes }; x += w + gap; return s; });
  const mine = (i) => spots.find((s) => x0 + i >= s.x - 1 && x0 + i < s.x + s.w + 1) || spots.at(-1);
  // what grows out of the letters is behind them: ears, horns, a leaf, feelers, a tail
  const ear = (cx, y, dx, h, s) => { c.poly([cx - 5, y, cx - 1 + dx, y - h - 1, cx + 6, y], 'k'); c.poly([cx - 3, y, cx - 1 + dx, y - h + 1, cx + 4, y], s.fur[2]); c.poly([cx - 1, y, cx - 1 + dx, y - h + 4, cx + 2, y], s.fur[0]); };
  const [K, I1, P, L, I2, N, G, S] = spots;
  ear(K.x + 4, y0 + 1, -2, 9, K); ear(K.x + 24, y0 + 1, 3, 9, K);
  for (const [cx, dx] of [[I1.x + 2, -1], [I1.x + 8, 2]]) { for (let j = 0; j < 17; j += 1) { const q = cx + Math.round((dx * j * j) / 200); const r = j > 13 ? 1 : 2; c.rect(q - r - 1, y0 - j, r * 2 + 3, 2, 'k'); } for (let j = 0; j < 15; j += 1) { const q = cx + Math.round((dx * j * j) / 200); c.rect(q - 1, y0 - j, 3, 1, I1.fur[2]); if (j > 2 && j < 13) c.px(q, y0 - j, '#ffc0c0'); } }
  for (const way of [-1, 1]) { const cx = P.x + 12 + way * 7; for (let j = 0; j < 9; j += 1) { const q = cx + way * Math.round((j * j) / 22); c.rect(q - 2, y0 - j, 5, 2, 'k'); } for (let j = 0; j < 8; j += 1) { const q = cx + way * Math.round((j * j) / 22); c.rect(q - 1, y0 - j, j > 5 ? 2 : 3, 1, j % 3 === 2 ? '#c9a06a' : '#fff3da'); } }
  c.line(L.x + 5, y0, L.x + 5, y0 - 6, 'k', 3); c.vline(L.x + 5, y0 - 6, 7, '#4c9150'); for (const way of [-1, 1]) { c.ellipse(L.x + 5 + way * 6, y0 - 8, 6, 3, 'k'); c.ellipse(L.x + 5 + way * 6, y0 - 8, 5, 2, '#82bf5a'); c.hline(L.x + 5 + way * 6 - 3, y0 - 9, 5, '#c6e27c'); }
  for (const way of [-1, 1]) { const [ax, ay] = [I2.x + 5 + way * 6, y0 - 10]; c.line(I2.x + 5 + way * 2, y0, ax, ay, 'k', 3); c.line(I2.x + 5 + way * 2, y0, ax, ay, '#b5772c'); c.circ(ax, ay, 4, 'k'); c.circ(ax, ay, 3, '#ffbe55'); c.circ(ax - 1, ay - 1, 1, '#ffffff'); }
  for (const cx of [N.x + 7, N.x + 21]) { c.circ(cx, y0 - 1, 6, 'k'); c.circ(cx, y0 - 1, 5, N.fur[2]); c.circ(cx, y0, 2, N.fur[0]); }
  for (let j = 0; j < 5; j += 1) { const [q, h] = [G.x + 5 + j * 5, [5, 8, 10, 8, 5][j]]; for (let i = 0; i <= h; i += 1) { const r = Math.round((i / h) * 1.8); c.rect(q - r - 1, y0 - h + i - 1, r * 2 + 3, 2, 'k'); } for (let i = 1; i <= h + 1; i += 1) { const r = Math.round((i / h) * 1.8); c.hline(q - r, y0 - h + i - 1, r * 2 + 1, G.fur[2]); c.hline(q - r, y0 - h + i - 1, r + 1, G.fur[1]); } }
  c.rect(S.x + 12, y0 - 6, 5, 7, 'k'); c.rect(S.x + 13, y0 - 5, 3, 7, '#fff3da'); c.poly([S.x + 14, y0 - 18, S.x + 19, y0 - 9, S.x + 14, y0 - 5, S.x + 9, y0 - 9], 'k'); c.poly([S.x + 14, y0 - 16, S.x + 17, y0 - 9, S.x + 14, y0 - 6, S.x + 11, y0 - 9], '#e07a36'); c.poly([S.x + 14, y0 - 12, S.x + 16, y0 - 8, S.x + 14, y0 - 6, S.x + 12, y0 - 8], '#ffe6a0');
  // feet
  for (const s of spots) for (const f of s.w < 14 ? [0, 6] : [2, s.w - 8]) { if (s.ch === 'P' && f > 4) continue; const wide = s.w < 14 ? 5 : 6; c.rect(s.x + f - 1, y0 + H + 4, wide + 2, 5, 'k'); c.rect(s.x + f, y0 + H + 4, wide, 4, s.fur[2]); }
  // the block behind, then the letters, each round like a cushion
  for (let d = 5; d >= 1; d -= 1) for (const [i, j] of px.on) for (const [ox, oy] of [[0, 0], [1, 0], [-1, 0], [0, 1]]) c.px(x0 + i + ox, y0 + j + d + oy, 'k');
  for (let d = 4; d >= 1; d -= 1) for (const [i, j] of px.on) c.px(x0 + i, y0 + j + d, mine(i).fur[4]);
  for (const [i, j] of px.on) for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!px.has(i + ox, j + oy)) c.px(x0 + i + ox, y0 + j + oy, 'k');
  for (const [i, j] of px.on) {
    const f = mine(i).fur;
    const lit = !px.has(i, j - 1) || !px.has(i - 1, j); const low = !px.has(i, j + 1) || !px.has(i + 1, j);
    const lit2 = !px.has(i, j - 3) || !px.has(i - 3, j); const low2 = !px.has(i, j + 3) || !px.has(i + 2, j);
    c.px(x0 + i, y0 + j, lit && !low ? f[0] : low ? f[3] : lit2 && !low2 ? f[1] : low2 ? mix(f[2], f[3]) : f[2]);
  }
  // faces
  for (const [n, s] of spots.entries()) {
    const [ex, ey] = [s.x + s.eyes[0], y0 + s.eyes[1]];
    const g = s.w < 14 || s.ch === 'P' ? 2 : 3;
    const shut = n === 3 || n === 7;
    for (const way of [-1, 1]) { const q = ex + way * g; if (shut) { c.px(q - 1, ey + 1, 'k'); c.px(q, ey, 'k'); c.px(q + 1, ey + 1, 'k'); } else { c.rect(q - (way < 0 ? 1 : 0), ey - 1, 2, 4, 'k'); c.px(q - (way < 0 ? 1 : 0), ey - 1, 'W'); } }
    if (s.ch !== 'S' && s.ch !== 'G') { c.hline(ex - 1, ey + 5, 3, 'k'); if (n % 2 === 0) c.px(ex, ey + 6, '#ff7f8c'); }
  }
});
// beside a hole: loose earth, thrown up by whoever dug it
sprite('kiplings_mound', { w: 22, h: 9 }, (c) => {
  for (let x = 0; x < 20; x += 1) { const h = Math.round(Math.sin(((x + 0.5) / 20) * Math.PI) ** 0.7 * 6 + (x % 5 === 2 ? 1 : 0)); c.vline(x + 1, 8 - h, h, 's'); c.px(x + 1, 8 - h, x < 11 ? 'u' : 't'); if (x > 11) c.vline(x + 1, 9 - h, h - 1, 'r'); c.px(x + 1, 7 - h, 'k'); }
  c.px(0, 7, 'k'); c.px(21, 7, 'k'); c.hline(0, 8, 22, 'k'); for (const [x, y] of [[5, 5], [9, 4], [13, 6]]) { c.px(x, y, 'u'); c.px(x + 1, y + 1, 'q'); }
});
