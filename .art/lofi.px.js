// Lo-Fi Beat Tapper: a record for a moon, a city built of speakers, and a rooftop to listen from.
pal({
  k: '#06051a', K: '#0d0a2a', j: '#17123f', b: '#231a58', c: '#352678', d: '#5a3ea6', D: '#9a63e0',
  0: '#0a0826', 1: '#130e3c', 2: '#211657', 3: '#391f7a', 4: '#5c2a97', 5: '#8d37ab', 6: '#c94bb0', 7: '#ff74a8', 8: '#ffb0b8', 9: '#ffe6dc',
  x: '#0c4a66', y: '#1590a8', Y: '#3fe0e0', X: '#bffdf4', p: '#ff5fb0', P: '#ffc0e6', W: '#ffffff', o: '#ffc06a', q: '#8b2f7a',
});
ramps('kKjbcdD', '0123456789');

/** The city, and a record for a moon: M its middle, big its radius, label that of the paper in the middle. */
function lofiSky(c, M, big, label) {
  c.grad(-80, -90, 640, 300, '000112233445567', 'v', 0.95);
  const rng = c.rng(5);
  for (let i = 0; i < 220; i += 1) { const y = Math.round(-88 + rng() ** 1.4 * 180); c.px(Math.round(-80 + rng() * 640), y, rng() < 0.16 ? 'X' : y > 20 ? '5' : '3'); }
  // the record. The game turns the light on its grooves
  c.circ(...M, big + 3, '3'); c.circ(...M, big, 'k'); for (let r = big - 2; r > label + 1; r -= 3) c.ring(...M, r, r % 2 ? 'j' : 'b');
  c.ring(...M, big, 'd'); c.circ(...M, label, 'k'); c.circ(...M, label - 1, 'p'); c.circ(...M, label - 5, 'P'); if (label < 20) { c.ring(...M, 9, 'p'); c.circ(...M, 3, 'k'); c.circ(...M, 1, '4'); }
  // far towers, two depths. Windows on the front ones belong to the game's equalizer
  let x = -84; const r2 = c.rng(31);
  while (x < 560) { const w = 12 + Math.floor(r2() * 18); const h = 26 + Math.floor(r2() * 44); c.rect(x, 200 - h, w, h, '4'); c.vline(x, 200 - h, h, '5'); if (r2() < 0.4) c.vline(x + (w >> 1), 200 - h - 9, 9, '4'); for (let q = 0; q < 6; q += 1) c.px(x + 2 + Math.floor(r2() * (w - 3)), 200 - h + 4 + Math.floor(r2() * (h - 8)), '7'); x += w + Math.floor(r2() * 3); }
  x = -80;
  for (let i = 0; i < 28; i += 1) { const w = 21; const h = 34 + ((i * 37) % 47); c.rect(x, 208 - h, w, h, '2'); c.vline(x, 208 - h, h, '4'); c.hline(x, 208 - h, w, '4'); if (i % 4 === 1) { c.rect(x + 5, 200 - h, 9, 8, '2'); c.hline(x + 5, 200 - h, 9, '4'); } if (i % 5 === 2) c.vline(x + 15, 194 - h, 14, '3'); for (let y = 208 - h + 5; y < 206; y += 5) for (let q = 0; q < 4; q += 1) c.rect(x + 3 + q * 4, y, 3, 2, '1'); x += 23; }
  c.rect(-80, 206, 640, 64, '1'); c.grad(-80, 206, 640, 40, '3210', 'v', 0.8);
}
scene('title_lofi_sky', { ...SCENE }, layer('all', VIEW, (c) => { lofiSky(c, [200, 104], 52, 18); }));
scene('title_lofi_tower', { w: 330, h: 360 }, layer('all', { x: 0, y: 90 }, (c) => {
  const block = (x, y, w, lit = 'd') => { c.rect(x - 1, y - 1, w + 2, 280, 'k'); c.rect(x, y, w, 270, 'b'); c.rect(x + Math.ceil(w * 0.66), y, Math.floor(w * 0.34), 270, 'j'); c.vline(x, y, 270, lit); c.hline(x, y, w, lit); };
  const cone = (cx, cy, r, ring) => { c.circ(cx, cy, r + 3, 'k'); c.circ(cx, cy, r + 2, ring); c.circ(cx, cy, r, 'k'); c.circ(cx, cy, r - 2, 'j'); c.circ(cx, cy, Math.round(r * 0.72), 'c'); c.circ(cx + 1, cy + 1, Math.round(r * 0.66), 'b'); c.circ(cx, cy, Math.round(r * 0.36), 'k'); c.circ(cx, cy, Math.round(r * 0.28), 'd'); c.circ(cx - 1, cy - 1, Math.max(1, Math.round(r * 0.12)), 'D'); for (let i = 0; i < 8; i += 1) { const a = (i / 8) * TAU + 0.4; c.px(Math.round(cx + Math.cos(a) * (r + 1)), Math.round(cy + Math.sin(a) * (r + 1)), 'k'); } };
  const windows = (x, y, cols, rows, seed, on = 0.4) => { const g = c.rng(seed); for (let j = 0; j < rows; j += 1) for (let i = 0; i < cols; i += 1) { const v = g(); c.rect(x + i * 6, y + j * 8, 4, 5, v < on * 0.5 ? 'o' : v < on ? 'P' : v < on + 0.1 ? 'Y' : 'K'); if (v < on + 0.1) c.hline(x + i * 6, y + j * 8 + 4, 4, v < on * 0.5 ? 'p' : v < on ? 'p' : 'y'); } };
  // towers beside it
  block(270, 92, 60); windows(275, 100, 9, 12, 3, 0.3); c.rect(284, 76, 26, 16, 'k'); c.rect(285, 77, 24, 15, 'c'); c.hline(285, 77, 24, 'D'); c.vline(297, 52, 24, 'c'); c.px(297, 51, 'p');
  block(112, 128, 46); windows(117, 137, 6, 9, 8, 0.34); c.poly([112, 128, 135, 112, 158, 128], 'c'); c.line(112, 127, 135, 111, 'D');
  // the sound system: a tower of cones
  block(168, 40, 92, 'D'); c.rect(166, 34, 96, 7, 'k'); c.rect(167, 35, 94, 5, 'c'); c.hline(167, 35, 94, 'D');
  c.vline(214, 4, 30, 'd'); c.vline(213, 14, 20, 'c'); for (const y of [12, 20, 27]) c.hline(208, y, 13, 'c'); c.circ(214, 3, 2, 'p'); c.px(214, 3, 'W');
  cone(190, 62, 13, 'y'); cone(238, 62, 13, 'y'); cone(214, 116, 31, 'p'); for (const x of [207, 214, 221]) { c.circ(x, 58, 2, 'k'); c.px(x, 58, x === 214 ? 'p' : 'Y'); } c.rect(205, 66, 19, 5, 'k'); c.hline(206, 68, 17, 'x');
  for (const [x, y] of [[172, 44], [255, 44], [172, 156], [255, 156], [172, 86], [255, 86]]) { c.px(x, y, 'D'); c.px(x + 1, y + 1, 'k'); }
  // a neon frame, a door and a slot of glowing tape under the big cone
  c.box(176, 160, 76, 34, 'k'); c.rect(177, 161, 74, 32, 'K'); c.box(178, 162, 72, 30, 'p'); c.circ(198, 177, 9, 'k'); c.ring(198, 177, 9, 'P'); c.circ(230, 177, 9, 'k'); c.ring(230, 177, 9, 'P'); c.rect(208, 172, 12, 10, 'q'); c.hline(208, 172, 12, 'p');
  windows(176, 202, 13, 9, 14, 0.4);
  // low roofs in front
  c.poly([70, 270, 70, 232, 96, 232, 96, 216, 158, 216, 158, 240, 262, 240, 262, 226, 330, 226, 330, 270], 'k');
  for (const [x, y, w] of [[70, 232, 26], [96, 216, 62], [158, 240, 104], [262, 226, 68]]) { c.hline(x, y, w, 'd'); c.rect(x, y + 1, w, 2, 'j'); }
  for (const [x, y] of [[104, 222], [118, 222], [132, 230], [146, 222], [276, 236], [290, 236], [312, 244]]) { c.rect(x, y, 6, 6, 'o'); c.rect(x, y + 4, 6, 2, 'p'); }
  c.rect(180, 228, 18, 12, 'k'); c.rect(181, 229, 16, 11, 'j'); c.hline(181, 229, 16, 'c'); for (let i = 0; i < 4; i += 1) c.hline(183, 232 + i * 2, 12, 'k');
}));
scene('title_lofi_near', { w: 360, h: 360 }, layer('all', { x: 80, y: 90 }, (c) => {
  // the parapet Kip sits on
  c.rect(-80, 206, 288, 64, 'k'); c.rect(-80, 206, 292, 6, 'K'); c.hline(-80, 206, 292, 'D'); c.hline(-80, 207, 292, 'c'); c.vline(211, 206, 7, 'd'); c.vline(207, 213, 57, 'c');
  for (let y = 220, i = 0; y < 270; y += 8, i += 1) { c.hline(-80, y, 287, 'K'); for (let x = -78 + (i % 2) * 9; x < 206; x += 18) c.vline(x, y - 7, 7, 'K'); }
  // a water tower against the sky
  for (const [x0, x1] of [[-34, -26], [14, 6], [-10, -10]]) c.line(x0, 206, x1, 92, 'k', 4); for (const y of [120, 150, 180]) c.hline(-34, y, 48, 'k'); c.line(-30, 150, 10, 120, 'k', 2); c.line(10, 150, -30, 120, 'k', 2); c.line(-32, 180, 11, 150, 'k', 2); c.line(12, 180, -30, 150, 'k', 2); c.line(16, 206, 9, 92, 'd');
  c.rect(-42, 30, 64, 64, 'k'); c.rect(-46, 90, 72, 5, 'k'); c.hline(-10, 90, 36, 'd'); for (const y of [40, 60, 80]) c.hline(-42, y, 64, 'j'); for (let x = -38; x < 20; x += 8) c.vline(x, 31, 58, 'K'); c.vline(21, 30, 60, 'D'); c.vline(20, 30, 60, 'd'); c.poly([-50, 30, -10, 4, 30, 30], 'k'); c.line(-10, 4, 30, 29, 'D'); c.vline(-10, -8, 12, 'k');
  // washing-line lights, a plant and a crate of records
  c.wire(18, 40, 280, -30, 34, 'k'); c.wire(20, 41, 281, -29, 34, 'K');
  c.rect(168, 188, 30, 18, 'k'); c.hline(168, 188, 30, 'd'); c.vline(197, 188, 18, 'd'); for (const [x, col] of [[171, 'p'], [175, 'y'], [178, 'o'], [182, 'D'], [186, 'p'], [190, 'Y']]) { c.rect(x, 181, 3, 8, 'k'); c.vline(x + 1, 182, 6, col); } for (const y of [194, 200]) c.hline(169, y, 28, 'j');
  c.rect(30, 194, 13, 12, 'k'); c.vline(42, 194, 12, 'd'); for (const [dx, dy] of [[-9, -10], [-4, -17], [3, -19], [9, -13], [13, -6], [-12, -3]]) { c.line(36, 194, 36 + dx, 194 + dy, 'k', 3); c.px(36 + dx + 1, 194 + dy, 'd'); }
}));
scene('pv_lofi', { w: 480, h: 270 }, stamp('title_lofi_sky', -80, -90), stamp('title_lofi_tower', 150, -90), stamp('title_lofi_near', -80, -90));

// LO-FI BEAT / TAPPER: neon tube on a dark sign
scene('logo_lofi', { w: 236, h: 78 }, (c) => {
  const px = wordPixels(c, 'TAPPER', { W: 32, H: 40, T: 11, gap: 4, cuts: false });
  const x = 14; const y = 24;
  paintWord(c, px, x, y, { bands: '2222', lit: null, low: null, block: ['0', '1'], deep: 5 });
  for (const [i, j] of px.on) { let far = 9; for (let a = -4; a <= 4; a += 1) for (let b = -4; b <= 4; b += 1) if (!px.has(i + a, j + b)) far = Math.min(far, Math.max(Math.abs(a), Math.abs(b))); const pink = j < 22; c.px(x + i, y + j, far === 1 ? (pink ? 'q' : 'x') : far === 2 ? (pink ? 'p' : 'y') : far === 3 ? (pink ? 'P' : 'Y') : far === 4 ? (pink ? 'p' : 'y') : (pink ? '4' : '3')); }
  kicker(c, 'LO-FI BEAT', 116, 4, { face: 'Y', lit: 'X', bar: 'p', reach: 96 });
});
// all five together, to compare them
