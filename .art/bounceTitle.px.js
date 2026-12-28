// Bounce Back's title: the same city as in the game, further down; a tower of junk on the right that a spark tumbles
// down; and the roof Kip stands on. x and y as in the 480 x 270 view.
pal(NIGHT);
scene('title_bounce_sky', { w: 640, h: 360 }, layer('all', VIEW, (c) => {
  c.grad(-80, -90, 640, 270, 'kkK0011223', 'v', 0.95); c.rect(-80, 180, 640, 90, '3');
  const rng = c.rng(23);
  for (let i = 0; i < 520; i += 1) { const y = Math.round(-90 + rng() ** 1.2 * 236); const v = rng(); c.px(Math.round(-80 + rng() * 640), y, y > 80 ? (v < 0.6 ? '4' : '5') : v < 0.42 ? '3' : v < 0.7 ? '4' : v < 0.88 ? '5' : '7'); }
  for (let i = 0; i < 2600; i += 1) { const u = rng(); const x = -80 + u * 640; const y = 150 - u * 190 + (rng() + rng() + rng() - 1.5) * 40; if (y > -90 && y < 150) c.px(Math.round(x), Math.round(y), rng() < 0.55 ? '2' : rng() < 0.7 ? '3' : '4'); }
  for (const [x, y, r] of [[286, 30, 3], [22, 112, 2], [330, 70, 2], [270, 104, 2], [462, 20, 3], [-30, 20, 3], [180, -40, 3], [402, -50, 2], [520, 70, 2]]) { c.hline(x - r, y, r * 2 + 1, '5'); c.vline(x, y - r, r * 2 + 1, '5'); c.px(x, y, 'W'); }
  for (const [seed, base, tall, key, edge] of [[5, 262, 126, '2', '3'], [9, 270, 112, '1', '2']]) {
    const r2 = c.rng(seed);
    for (let x = -84; x < 562;) { const w = 9 + Math.floor(r2() * 17); const h = Math.round(tall * (0.62 + r2() * 0.42)); const top = base - h; c.rect(x, top, w, 360 - top, key); c.vline(x, top, 360 - top, edge); c.hline(x, top, w, edge); const v = r2(); if (v < 0.22) c.vline(x + (w >> 1), top - 9, 9, key); else if (v < 0.36) c.poly([x, top, x + w / 2, top - 7, x + w, top], key); x += w + (r2() < 0.2 ? 3 : 0); }
  }
}));

// The junk of the wall out in the moonlight: the same drawings in lighter paint
const MOONLIT = { A: 'b', B: 'c', C: 'c', D: 'd', E: 'f', F: 'h', G: 'i', H: 'j', I: 'l', J: 'm', L: 't', M: 'T', N: 'u', P: 'K', Q: 'v', S: 'V', Z: 'd', 8: 'e', 9: 'f' };
scene('_tower_junk', { w: 330, h: 270 }, layer('all', { x: -150, y: 0 }, (c) => {
  JUNK.tyres(c, 442, 182, 44, 4); JUNK.vending(c, 390, 150, 52, 90); JUNK.fridge(c, 350, 146, 40, 94, TEAL); JUNK.washer(c, 299, 182, 51, 58); JUNK.crate(c, 262, 206, 38, 34);
  JUNK.cases(c, 353, 80, 38, [[18, 2, -4, PLUM], [17, -2, 4, RUST]]);
}));
scene('title_bounce_tower', { w: 330, h: 360 }, layer('all', { x: -150, y: 90 }, (c) => {
  // the roof it stands on
  c.rect(244, 239, 240, 40, 'k'); c.rect(246, 240, 240, 30, 'a'); c.hline(246, 240, 240, 'd'); c.hline(246, 241, 240, 'b'); c.rect(244, 246, 240, 3, 'K'); for (let i = 0; i < 24; i += 1) { c.vline(250 + i * 10, 250, 7, 'K'); c.vline(255 + i * 10, 259, 7, 'K'); } c.hline(246, 257, 240, 'K');
  // the mast: a drain pipe tied to the back of it all
  c.rect(394, 26, 7, 214, 'k'); c.rect(395, 27, 5, 214, 'd'); c.vline(396, 27, 214, 'f'); c.vline(399, 27, 214, 'b'); for (const y of [52, 110]) { c.rect(392, y, 11, 6, 'k'); c.rect(393, y + 1, 9, 4, 'l'); c.hline(393, y + 1, 9, 'n'); }
}), stamp('_tower_junk', 0, 90, { swap: MOONLIT }));
// Cables that hold it together. The appliances stand between the two pictures and are drawn by the game (arcade/title.js: TOWER).
scene('title_bounce_wires', { w: 330, h: 360 }, layer('all', { x: -150, y: 90 }, (c) => {
  for (const [a, b, d, e, sag, col] of [[299, 200, 350, 170, 14, 'q'], [350, 200, 442, 190, 20, 'r'], [390, 128, 354, 108, 10, 'q'], [442, 160, 480, 210, 12, 'q']]) { c.wire(a, b + 1, d, e + 1, sag, 'k'); c.wire(a, b, d, e, sag, col); }
}));
// what the mast carries: the launcher of the game, seen from close by
scene('title_bounce_horn', { w: 46, h: 44 }, (c) => {
  c.rect(0, 14, 24, 7, 'k'); c.rect(1, 15, 22, 5, 'd'); c.hline(1, 15, 22, 'f');
  const at = (a, r) => [23 + Math.cos(a) * r, 18 + Math.sin(a) * r]; const a = 0.95;
  const quad = (r0, r1, h0, h1, col) => { const n = [-Math.sin(a), Math.cos(a)]; const [p, q] = [at(a, r0), at(a, r1)]; c.poly([p[0] + n[0] * h0, p[1] + n[1] * h0, q[0] + n[0] * h1, q[1] + n[1] * h1, q[0] - n[0] * h1, q[1] - n[1] * h1, p[0] - n[0] * h0, p[1] - n[1] * h0], col); };
  quad(4, 21, 8.4, 8.4, 'm'); quad(4, 21, 3, 3, 'n'); quad(9, 11, 8.6, 8.6, 'j'); quad(14, 16, 8.6, 8.6, 'j'); quad(20, 26, 10.5, 11.5, 'e'); quad(24, 26, 11.5, 11.5, 'g');
  c.circ(23, 17, 11, 'e'); c.circ(21, 15, 8, 'f'); c.circ(23, 17, 6, 'k'); c.circ(23, 17, 5, 'u'); c.circ(22, 16, 3, 'U'); for (let i = 0; i < 6; i += 1) { const [x, y] = [23 + Math.cos(i * 1.05) * 8.6, 17 + Math.sin(i * 1.05) * 8.6]; c.px(Math.round(x), Math.round(y), 'c'); }
  rim(c, 0, 0, 46, 44, 'k');
});

scene('title_bounce_near', { w: 360, h: 360 }, layer('all', VIEW, (c) => {
  const top = 204;
  // the house front under the roof: brick in the dark, the menu stands on it
  c.rect(-80, top, 290, 70, 'k'); c.rect(-80, top + 8, 284, 60, 'K'); for (let j = 0; j < 9; j += 1) for (let i = 0; i < 25; i += 1) { const x = -78 + i * 12 + (j % 2) * 6; if (x < 194) { c.hline(x, top + 14 + j * 7, 8, '0'); } }
  c.rect(-80, top - 1, 292, 9, 'k'); c.rect(-80, top, 290, 7, 'j'); c.hline(-80, top, 290, 'm'); c.hline(-80, top + 1, 290, 'l'); c.hline(-80, top + 6, 290, 'i'); for (let x = -70; x < 206; x += 22) c.vline(x, top + 2, 5, 'i');
  // a rug, because the evening may be long
  c.poly([62, top - 3, 164, top - 3, 172, top + 4, 54, top + 4], 'k'); c.poly([64, top - 2, 162, top - 2, 169, top + 3, 57, top + 3], 'R'); c.hline(62, top, 102, 'r'); for (let x = 66; x < 164; x += 8) { c.rect(x, top - 1, 4, 1, 'O'); c.rect(x + 3, top + 2, 4, 1, 'O'); } for (const x of [54, 170]) for (let i = -2; i < 5; i += 2) c.px(x, top + i, 'w');
  // the lunchbox on a trivet
  c.rect(176, top - 4, 24, 4, 'k'); c.hline(177, top - 3, 22, 'f'); for (const x of [178, 187, 196]) c.vline(x, top - 2, 3, 'd'); rr(c, 177, top - 19, 22, 16, 3, 'k'); rr(c, 178, top - 18, 20, 14, 2, 'T'); c.rect(178, top - 13, 20, 2, 't'); c.hline(180, top - 18, 16, 'U'); c.vline(178, top - 16, 10, 'u'); c.rect(186, top - 14, 4, 4, 'k'); c.rect(187, top - 13, 2, 2, 'n'); c.rect(183, top - 23, 10, 5, 'k'); c.rect(184, top - 22, 8, 2, 'm'); c.rect(185, top - 21, 6, 3, '_'); c.circ(193, top - 8, 2, 'O'); c.px(193, top - 8, 'r');
  // a chimney with two pots
  c.rect(3, top - 34, 34, 34, 'k'); c.rect(4, top - 33, 32, 33, 'j'); c.vline(4, top - 33, 33, 'l'); for (let j = 0; j < 5; j += 1) { c.hline(4, top - 27 + j * 6, 32, 'i'); for (let x = 9 + (j % 2) * 5; x < 35; x += 10) c.vline(x, top - 32 + j * 6, 5, 'i'); } c.rect(0, top - 39, 40, 7, 'k'); c.rect(1, top - 38, 38, 5, 'l'); c.hline(1, top - 38, 38, 'm'); c.hline(1, top - 34, 38, 'j');
  for (const x of [6, 23]) { c.rect(x, top - 52, 11, 14, 'k'); c.rect(x + 1, top - 51, 9, 13, 'l'); c.vline(x + 1, top - 51, 13, 'n'); c.vline(x + 9, top - 51, 13, 'j'); c.rect(x - 1, top - 53, 13, 4, 'k'); c.hline(x, top - 52, 11, 'm'); c.hline(x, top - 51, 11, 'l'); }
}));

scene('logo_bounce', { w: 256, h: 104 }, (c) => {
  const top = wordPixels(c, 'BOUNCE', { W: 34, H: 38, T: 11, gap: 4 }); const low = wordPixels(c, 'BACK', { W: 34, H: 38, T: 11, gap: 4 });
  const [tx, ty, bx, by] = [4, 14, 86, 58];
  paintWord(c, low, bx, by, { bands: ['U', 'u', 'u', 'T', 'T'], lit: 'W', low: 't', block: ['a', 't'], deep: 5 });
  paintWord(c, top, tx, ty, { bands: ['Y', 'y', 'O', 'O', 'o'], lit: 'W', low: 'q', block: ['i', 'q'], deep: 5 });
  // the spark that has just been over the letters
  const hops = [[21, 13], [59, 13], [97, 13], [135, 13], [173, 13], [211, 13]]; hops.forEach(([x], i) => { if (i === hops.length - 1) return; for (let u = 0.08; u < 0.95; u += 0.13) { const [px, py] = [Math.round(x + u * 38), Math.round(12 - Math.sin(u * Math.PI) * (4 + i * 1.5))]; c.rect(px - 1, py - 1, 3, 3, 'k'); c.px(px, py, i < 2 ? 'q' : i < 4 ? 'o' : 'O'); } });
  const [x, y] = [226, 9]; for (const [dx, dy, l] of [[1, 0, 8], [-1, 0, 8], [0, 1, 7], [0, -1, 7], [1, 1, 5], [-1, -1, 5], [1, -1, 5], [-1, 1, 5]]) c.line(x, y, x + dx * l, y + dy * l, 'o'); c.circ(x, y, 6, 'k'); c.circ(x, y, 5, 'O'); c.circ(x, y, 4, 'y'); c.circ(x, y, 3, 'Y'); c.circ(x - 1, y - 1, 2, 'W');
});

// Its name in the study hall: the letters of the logo, small, on a frame like the signs on the roofs of the city.
scene('title_beacon', { w: 112, h: 60 }, (c) => {
  const opts = { W: 15, H: 19, T: 5, gap: 2, cuts: false };
  const top = wordPixels(c, 'BOUNCE', opts); const low = wordPixels(c, 'BACK', opts);
  // the frame behind them, down to the top of the cabinet
  for (const x of [24, 86]) { c.rect(x - 1, 20, 5, 40, 'k'); c.vline(x, 20, 40, 'f'); c.vline(x + 1, 20, 40, 'd'); c.vline(x + 2, 20, 40, 'd'); }
  for (const y of [46, 56]) { c.rect(24, y - 1, 64, 4, 'k'); c.hline(24, y, 64, 'f'); c.hline(24, y + 1, 64, 'd'); }
  paintWord(c, low, 37, 32, { bands: ['U', 'u', 'u', 'T'], lit: 'W', low: 't', block: ['a', 't'], deep: 3 });
  paintWord(c, top, 3, 9, { bands: ['Y', 'y', 'O', 'o'], lit: 'W', low: 'q', block: ['i', 'q'], deep: 3 });
});
