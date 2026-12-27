// Untangle Kip's Signal: a storm over the hill where old televisions go. Kip is somewhere in the middle of it.
pal({
  k: '#030909', K: '#061412', j: '#0a221e', b: '#10362f', c: '#195246', d: '#2a7a64', D: '#4fbf95',
  0: '#041210', 1: '#07201c', 2: '#0a322b', 3: '#0f4a3f', 4: '#176a58', 5: '#239276', 6: '#43c898', 7: '#8df0b8', 8: '#d2ffdf', W: '#f7fff4',
  h: '#ff6a5a', H: '#8f2a33', r: '#c98a3a', q: '#6d4a22', n: '#2a2430', o: '#40374a',
});
ramps('kKjbcdD', '012345678W');

scene('title_signal_sky', { ...SCENE }, layer('all', VIEW, (c) => {
  c.grad(-80, -90, 640, 296, '0001122233445', 'v', 0.95);
  const r2 = c.rng(23);
  // the storm: heavy banks above, lit from below
  const roof = (list, body, lit) => { for (const [x, y, r] of list) c.circ(x, y, r, lit); for (const [x, y, r] of list) { c.circ(x, y - 2, r, body); c.rect(x - r, -90, r * 2 + 1, Math.max(0, y + 88), body); } };
  roof(puffs(r2, -90, 580, 44, [13, 25], -12), '2', '4');
  roof(puffs(r2, -90, 580, 22, [14, 27], -10), '1', '3');
  roof(puffs(r2, -90, 580, -8, [16, 30], -8), '0', '2');
  bank(c, puffs(r2, -90, 580, 160, [9, 18], 9), 206, '6', '4');
  bank(c, puffs(r2, -90, 580, 178, [10, 20], 7), 206, '5', '3');
  // far masts with red lamps; the game makes them blink
  const mast = (x, y, h, w, col) => { for (let j = 0; j < h; j += 1) { const half = Math.round((j / h) * w); c.px(x - half, y + j, col); c.px(x + half, y + j, col); if (j % 7 === 0) c.hline(x - half, y + j, half * 2, col); } for (let j = 7; j < h; j += 7) { const a = Math.round(((j - 7) / h) * w); const b = Math.round((j / h) * w); c.line(x - a, y + j - 7, x + b, y + j, col); } c.vline(x, y - 9, 9, col); };
  mast(96, 96, 106, 13, '2'); mast(262, 112, 90, 11, '3'); mast(142, 128, 74, 8, '3');
  c.poly([-80, 200, -20, 190, 40, 194, 110, 188, 180, 196, 250, 188, 330, 196, 560, 190, 560, 206, -80, 206], '2');
  // a flooded field
  c.grad(-80, 200, 640, 72, '4432211000', 'v', 0.8);
  c.hline(-80, 200, 640, '6');
  shimmer(c, -80, 201, 640, 58, '3344', 3, 0.8);
  shimmer(c, 120, 201, 190, 44, '4567', 8, 0.9);
}));

// Three of it: only the snow on the live screens differs, and the game flicks between them.
for (const take of [1, 2, 3]) scene(`title_signal_heap${take}`, { w: 330, h: 360 }, layer('all', { x: 0, y: 90 }, (c) => {
  const rng = c.rng(9 * take);
  c.poly([30, 270, 70, 238, 98, 216, 124, 196, 146, 184, 330, 172, 330, 270], 'K');
  c.line(70, 238, 98, 216, 'c'); c.line(98, 216, 124, 196, 'c'); c.line(124, 196, 146, 184, 'd');
  /** One dead set. on: 0 dark, 1 dim, 2 bright. The bright ones are flickered by the game. */
  const tv = (x, y, w, h, on, { knobs = 1, tone = 0 } = {}) => {
    const [body, dark, lit] = [['b', 'j', 'd'], ['c', 'b', 'D'], ['n', 'k', 'o'], ['q', 'j', 'r']][tone];
    rr(c, x - 1, y - 1, w + 2, h + 2, 3, 'k'); rr(c, x, y, w, h, 2, body); c.rect(x + 2, y + h - 3, w - 3, 2, dark); c.hline(x + 2, y, w - 4, lit); c.vline(x, y + 2, h - 5, lit);
    const sw = w - (knobs ? Math.round(w * 0.34) : 6); const sh = h - 7;
    rr(c, x + 2, y + 3, sw, sh, 2, 'k'); rr(c, x + 3, y + 4, sw - 2, sh - 2, 2, on === 2 ? '6' : on ? '3' : 'K');
    if (on === 2) { rr(c, x + 5, y + 5, sw - 6, sh - 5, 1, '7'); for (let j = 0; j < sh - 3; j += 2) c.hline(x + 3, y + 4 + j, sw - 2, '5'); for (let i = 0; i < sw * sh * 0.12; i += 1) c.px(Math.round(x + 4 + rng() * (sw - 5)), Math.round(y + 5 + rng() * (sh - 5)), rng() < 0.5 ? '8' : '3'); }
    else { c.hline(x + 5, y + 5, 3, on ? '5' : 'b'); c.px(x + 5, y + 6, on ? '5' : 'b'); }
    if (knobs) { const kx = x + w - Math.round(w * 0.16); c.circ(kx, y + 6, 1, 'r'); if (h > 17) c.circ(kx, y + 11, 1, dark); for (let j = y + h - 8; j < y + h - 3; j += 2) c.hline(kx - 2, j, 4, dark); }
  };
  const ears = (x, y, a = 10, b = 10) => { c.line(x, y, x - a, y - 14, 'd'); c.line(x, y, x + b, y - 12, 'c'); c.px(x - a, y - 15, '7'); c.px(x + b, y - 13, '7'); };
  // from the back of the heap to the front. The hole in the middle is Kip's
  ears(246, 40, 12, 14); tv(230, 40, 34, 26, 0, { tone: 2 });
  tv(196, 54, 36, 28, 1); tv(262, 50, 42, 32, 2, { tone: 1 }); ears(284, 50, 7, 13);
  tv(172, 72, 30, 24, 2, { tone: 3 }); ears(186, 72, 11, 4); tv(300, 74, 38, 30, 0, { tone: 2 });
  tv(222, 62, 40, 24, 0, { tone: 0 });
  tv(150, 92, 34, 27, 0, { tone: 2 }); tv(306, 98, 36, 30, 1, { tone: 1 });
  tv(136, 116, 40, 32, 1, { tone: 0 }); ears(158, 92, 9, 7); tv(300, 122, 44, 34, 2, { tone: 2 });
  tv(118, 146, 36, 30, 2, { tone: 1 }); tv(152, 142, 30, 26, 0, { tone: 3 }); tv(294, 150, 40, 30, 0, { tone: 3 });
  tv(102, 172, 32, 24, 0, { tone: 2 }); tv(136, 168, 44, 32, 0, { tone: 2 }); tv(312, 168, 34, 30, 2, { tone: 0 });
  // Kip's hollow
  c.poly([176, 180, 176, 96, 184, 86, 296, 84, 306, 94, 306, 180], 'k'); c.poly([180, 178, 180, 100, 188, 90, 292, 88, 302, 98, 302, 178], 'K');
  for (const [x, y] of [[190, 100], [214, 94], [262, 93], [290, 101]]) { c.vline(x, 88, y - 78, 'j'); }
  tv(176, 170, 38, 30, 1, { tone: 0 }); tv(214, 176, 46, 32, 2, { tone: 1 }); tv(258, 172, 40, 32, 0, { tone: 2 }); tv(292, 184, 40, 32, 1, { tone: 0 });
  tv(118, 192, 40, 30, 1, { tone: 0 }); tv(156, 196, 36, 28, 0, { tone: 3 }); tv(190, 200, 34, 28, 0, { tone: 2 }); tv(240, 204, 44, 32, 0, { tone: 0 }); tv(284, 212, 44, 34, 2, { tone: 3 });
  tv(92, 214, 38, 30, 0, { tone: 0 }); tv(130, 220, 44, 34, 2, { tone: 2 }); tv(174, 224, 42, 32, 1, { tone: 1 }); tv(216, 232, 40, 34, 0, { tone: 2 }); tv(256, 238, 46, 36, 1, { tone: 0 }); tv(300, 244, 44, 34, 0, { tone: 2 });
  tv(66, 240, 40, 32, 1, { tone: 3 }); tv(106, 250, 46, 34, 0, { tone: 0 }); tv(154, 254, 44, 34, 0, { tone: 2 });
  // the dish on top, and wires over everything
  c.line(247, 40, 247, 22, 'k', 4); c.line(247, 40, 247, 22, 'c', 2); c.ellipse(240, 16, 13, 9, 'k'); c.ellipse(240, 16, 12, 8, 'c'); c.ellipse(238, 15, 10, 6, 'b'); c.ellipse(237, 14, 7, 4, 'j'); c.line(238, 15, 227, 7, 'D'); c.circ(226, 6, 1, 'h'); c.line(229, 11, 240, 7, 'd');
  c.wire(262, 62, 330, 60, 24, 'k'); c.wire(150, 96, 226, 66, 20, 'k'); c.wire(118, 152, 178, 120, 26, 'k'); c.wire(120, 160, 300, 168, 34, 'k'); c.wire(300, 130, 214, 206, 18, 'k'); c.wire(92, 220, 190, 206, 26, 'k'); c.wire(214, 236, 330, 214, 28, 'k');
}));

scene('title_signal_near', { w: 360, h: 360 }, layer('all', { x: 80, y: 90 }, (c) => {
  const rng = c.rng(4);
  c.poly([-80, 200, 0, 203, 70, 207, 130, 212, 176, 222, 206, 238, 236, 256, 250, 270, -80, 270], 'k');
  c.line(0, 203, 70, 207, 'c'); c.line(70, 207, 130, 212, 'd'); c.line(130, 212, 176, 222, 'd'); c.line(176, 222, 206, 238, 'c');
  for (let i = 0; i < 120; i += 1) { const x = Math.round(-78 + rng() * 270); const y = x < 130 ? 201 + (x + 80) * 0.052 : 212 + (x - 130) * 0.22; const h = 2 + Math.floor(rng() * 8); c.line(x, Math.round(y) + 1, x + Math.round((rng() - 0.3) * 5), Math.round(y) - h, rng() < 0.25 ? 'j' : 'k'); }
  // a pylon at the edge: its crossarms carry the wires the game sends sparks along
  c.line(-6, 270, 14, -20, 'k', 5); c.line(52, 270, 26, -20, 'k', 5); for (let y = 250, i = 0; y > -10; y -= 24, i += 1) { const u = (270 - y) / 290; const l = -6 + u * 20; const r = 52 - u * 26; c.line(l, y, r, y - 24, 'k', 3); c.line(r, y, l, y - 24, 'k', 3); c.hline(Math.round(l), y, Math.round(r - l), 'k'); }
  for (let y = 270; y > -20; y -= 1) if (y % 5) c.px(Math.round(52 - ((270 - y) / 290) * 26) + 2, y, y % 11 < 6 ? 'd' : 'c');
  for (const [y, reach] of [[18, 66], [58, 82]]) { c.poly([-80, y - 1, 20, y - 9, reach + 6, y, reach + 6, y + 4, 20, y + 3, -80, y + 5], 'k'); c.line(22, y - 9, reach + 6, y - 1, 'c'); for (const x of [reach, reach - 26, -20]) { c.vline(x, y + 3, 11, 'k'); for (const q of [5, 8, 11]) c.hline(x - 2, y + q, 5, q === 8 ? 'c' : 'k'); c.px(x, y + 14, 'D'); } }
}));
scene('pv_signal', { w: 480, h: 270 }, stamp('title_signal_sky', -80, -90), stamp('title_signal_heap1', 150, -90), stamp('title_signal_near', -80, -90));

// UNTANGLE KIP'S / SIGNAL: the picture has slipped in two places, and the cable it needs is plugged in behind it
scene('logo_signal', { w: 256, h: 82 }, (c) => {
  const px = wordPixels(c, 'SIGNAL', { W: 32, H: 42, T: 10, gap: 9 });
  const slip = (j) => (j > 9 && j < 13 ? 3 : j > 29 && j < 32 ? -3 : 0);
  const moved = { on: px.on.map(([i, j]) => [i + slip(j), j]), h: px.h, w: px.w }; const set = new Set(moved.on.map(([i, j]) => i * 1000 + j)); moved.has = (i, j) => set.has(i * 1000 + j);
  const x = 22; const y = 24;
  const wire = [[-22, 52], [14, 52], [20, 46], [58, 46], [64, 53], [128, 53], [134, 46], [176, 46], [184, 52], [234, 52]];
  for (const [w, col, dy] of [[5, 'k', 0], [3, 'q', 0], [1, 'r', -1]]) for (let q = 0; q < wire.length - 1; q += 1) c.line(x + wire[q][0], y + wire[q][1] + dy, x + wire[q + 1][0], y + wire[q + 1][1] + dy, col, w);
  for (const [i, j] of moved.on) if (!moved.has(i - 1, j)) c.rect(x + i - 3, y + j, 2, 1, 'h');
  paintWord(c, moved, x, y, { bands: 'WW887766', lit: 'W', low: '5', block: ['1', '4'], deep: 5 });
  for (const [i, j] of moved.on) if (j % 4 === 3) c.px(x + i, y + j, j < 14 ? '8' : j < 28 ? '7' : '5');
  // the dot of the I is a warning lamp
  const ix = x + 32 + 9; c.rect(ix - 1, y - 1, 12, 13, 'k'); c.rect(ix, y, 10, 9, 'H'); c.rect(ix + 1, y + 1, 8, 7, 'h'); c.rect(ix + 2, y + 2, 3, 2, 'W');
  kicker(c, "UNTANGLE KIP'S", 128, 4, { face: '7', lit: 'W', bar: '5', reach: 108 });
});
