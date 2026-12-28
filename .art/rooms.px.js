// The two places outside the games: Kip's desk at night, where the arcade begins inside his glass, and the arcade hall.
pal({
  k: '#0c0708', K: '#170e10', j: '#231518', b: '#33201f', c: '#4a2e27', d: '#6b4233', D: '#94603f', e: '#c08a55', E: '#e8b878',
  0: '#0b1230', 1: '#151f49', 2: '#26346c', 3: '#4a5a9a', W: '#fff6e0', y: '#ffc45c', Y: '#ffe9ae', o: '#e08a3c', r: '#c04f2e', R: '#8f3820', g: '#2f5a44', G: '#4f9a63', z: '#285f68', Z: '#58b2ba', p: '#5b3566', P: '#a35c9a',
});
ramps('kKjbcdDeE', '0123W', 'RroyYW');

scene('title_desk', { ...SCENE }, layer('all', VIEW, (c) => {
  c.rect(-80, -90, 640, 360, 'j');
  c.grad(-80, -90, 640, 300, 'KKjjbb', 'v', 0.9);
  for (let x = -76; x < 560; x += 26) c.vline(x, -90, 300, 'K');
  // the window
  c.rect(330, 6, 116, 104, 'k'); c.rect(332, 8, 112, 100, 'd'); c.hline(332, 8, 112, 'D'); c.rect(338, 14, 100, 88, '0'); c.grad(338, 14, 100, 88, '00112', 'v', 0.9);
  const rng = c.rng(8); for (let i = 0; i < 34; i += 1) c.px(Math.round(340 + rng() * 96), Math.round(16 + rng() * 60), rng() < 0.3 ? 'W' : '3');
  c.circ(414, 36, 11, 'Y'); c.circ(409, 33, 10, '1');
  for (const [x, h, w] of [[338, 20, 14], [352, 32, 11], [363, 16, 16], [379, 38, 12], [391, 22, 18], [409, 30, 12], [421, 18, 17]]) { c.rect(x, 102 - h, w, h, 'k'); for (let q = 0; q < 5; q += 1) c.px(x + 2 + Math.floor(rng() * (w - 4)), 104 - h + Math.floor(rng() * (h - 4)), 'y'); }
  c.vline(387, 14, 88, 'd'); c.vline(388, 14, 88, 'c'); c.hline(338, 57, 100, 'd'); c.hline(338, 58, 100, 'c'); c.rect(324, 108, 128, 7, 'k'); c.rect(325, 109, 126, 5, 'd'); c.hline(325, 109, 126, 'e');
  // fairy lights
  c.wire(-60, 8, 330, 2, 16, 'k'); c.wire(330, 2, 560, 10, 14, 'k');
  for (let i = 0; i < 26; i += 1) { const x = -52 + i * 24; const u = x < 330 ? (x + 60) / 390 : (x - 330) / 230; const y = Math.round((x < 330 ? 8 - 6 * u : 2 + 8 * u) + Math.sin(u * Math.PI) * 15); const col = ['y', 'P', 'Z', 'o'][i % 4]; c.rect(x - 1, y + 1, 3, 4, 'k'); c.rect(x, y + 1, 1, 3, col); c.px(x, y + 2, 'W'); }
  // a poster and notes
  c.rect(86, 22, 56, 74, 'k'); c.rect(88, 24, 52, 70, 'z'); c.rect(88, 24, 52, 26, 'p'); c.circ(114, 61, 16, 'y'); c.circ(114, 61, 12, 'o'); for (const y of [61, 66, 71]) c.hline(97, y, 34, 'z'); c.text(114, 82, 'PLAY', 'W', { align: 'c' }); c.text(114, 29, 'INSERT', 'Y', { align: 'c' }); c.text(114, 36, 'BREAK', 'Y', { align: 'c' });
  for (const [x, y, col] of [[158, 50, 'y'], [170, 64, 'Z']]) { c.rect(x, y, 14, 14, col); c.rect(x + 9, y + 9, 5, 5, 'K'); c.hline(x + 3, y + 4, 8, 'k'); c.hline(x + 3, y + 7, 6, 'k'); }
  // the desk
  c.rect(-80, 206, 640, 64, 'k'); c.rect(-80, 208, 640, 14, 'd'); c.hline(-80, 208, 640, 'e'); c.hline(-80, 209, 640, 'D'); for (let i = 0; i < 40; i += 1) c.hline(Math.round(-80 + rng() * 620), Math.round(211 + rng() * 9), Math.round(6 + rng() * 24), rng() < 0.5 ? 'c' : 'D');
  c.rect(-80, 222, 640, 48, 'b'); c.hline(-80, 222, 640, 'K'); c.hline(-80, 223, 640, 'c');
  // a lamp on the left, its light on the wall
  c.poly([128, 118, 170, 118, 214, 208, 70, 208], 'b'); c.dither(70, 118, 1, 1, 'b', 'c', 0.5);
  c.light([[134, 118, 164, 118, 196, 208, 92, 208]][0], 1, 0.55); c.light([140, 118, 158, 118, 180, 208, 108, 208], 1, 0.5);
  c.rect(132, 201, 34, 7, 'k'); c.rect(133, 202, 32, 5, 'r'); c.hline(135, 202, 26, 'o'); c.line(149, 201, 122, 156, 'k', 5); c.line(149, 201, 122, 156, 'r', 3); c.line(122, 156, 146, 116, 'k', 5); c.line(122, 156, 146, 116, 'r', 3); c.circ(122, 156, 4, 'k'); c.circ(122, 156, 3, 'y');
  c.poly([134, 104, 160, 98, 178, 124, 128, 130], 'k'); c.poly([136, 105, 159, 100, 175, 122, 131, 128], 'r'); c.line(136, 105, 159, 100, 'o'); c.poly([134, 124, 173, 119, 175, 122, 131, 128], 'Y');
  // a mug, books, a joystick, a plant
  c.rect(300, 188, 22, 20, 'k'); c.rect(301, 189, 20, 18, 'E'); c.rect(314, 189, 7, 18, 'e'); c.rect(301, 195, 20, 4, 'r'); c.rect(321, 192, 7, 11, 'k'); c.rect(321, 195, 4, 5, 'b'); c.hline(303, 189, 16, 'd');
  for (const [x, y, w, col, lit] of [[346, 200, 62, 'z', 'Z'], [350, 192, 54, 'R', 'o'], [344, 184, 58, 'g', 'G']]) { c.rect(x - 1, y - 1, w + 2, 9, 'k'); c.rect(x, y, w, 7, col); c.hline(x, y, w, lit); c.rect(x + w - 12, y + 1, 8, 5, 'E'); }
  c.poly([414, 208, 418, 190, 440, 190, 444, 208], 'k'); c.poly([416, 207, 420, 191, 438, 191, 442, 207], 'r'); c.hline(419, 191, 20, 'o'); for (const [dx, dy] of [[-16, -14], [-9, -24], [0, -28], [9, -23], [17, -13], [-20, -4]]) { c.line(429, 190, 429 + dx, 190 + dy, 'k', 5); c.line(429, 190, 429 + dx, 190 + dy, 'g', 3); c.px(429 + dx, 190 + dy, 'G'); }
}));

// ---------------------------------------------------------------- the hall
pal({
  k: '#05040f', K: '#0b0920', j: '#141036', b: '#1f184c', c: '#30246a', d: '#4b3694', D: '#7b58c9',
  p: '#ff5fb0', P: '#ffc0e6', q: '#8b2f7a', x: '#0c4a66', y: '#1590a8', Y: '#3fe0e0', X: '#d6fffa', W: '#ffffff', o: '#ffb45c', O: '#e0693f', G: '#8df0b8', g: '#239276', h: '#ff6a5a',
});
ramps('kKjbcdD', 'qpP', 'xyYX');
scene('title_hall', { ...SCENE }, layer('all', VIEW, (c) => {
  c.grad(-80, -90, 640, 300, 'kkKKjjb', 'v', 0.9);
  for (let x = -80; x < 560; x += 32) { c.vline(x, -90, 296, 'K'); c.vline(x + 1, -90, 296, 'b'); }
  // two neon tubes along the wall
  for (const [y, a, b2, d2] of [[58, 'p', 'P', 'q'], [66, 'y', 'Y', 'x']]) { c.rect(-80, y - 2, 640, 6, d2); c.rect(-80, y - 1, 640, 4, a); c.rect(-80, y, 640, 2, b2); }
  c.dither(-80, 44, 640, 12, 'j', 'q', 0.25); c.dither(-80, 70, 640, 14, 'j', 'x', 0.3);
  c.rect(-80, 198, 640, 8, 'c'); c.hline(-80, 198, 640, 'D'); c.hline(-80, 205, 640, 'k');
  // the carpet
  c.rect(-80, 206, 640, 64, 'j'); c.grad(-80, 206, 640, 64, 'bjjK', 'v', 0.9);
  const rng = c.rng(77);
  for (let i = 0; i < 74; i += 1) { const y = 210 + rng() ** 1.2 * 58; const z = (y - 196) / 40; const x = Math.round(-80 + rng() * 640); const col = ['q', 'x', 'c', 'q', 'y', 'c'][i % 6]; const w = Math.round(3 + z * 5); if (i % 3 === 0) { c.line(x, y, x + w, y + z * 3, col); c.line(x + w, y + z * 3, x + w * 2, y, col); c.line(x + w * 2, y, x + w * 3, y + z * 3, col); } else if (i % 3 === 1) c.ellipse(x, y, w, Math.max(1, Math.round(w * 0.4)), col, true); else c.poly([x, y, x + w, y + z * 4, x - w, y + z * 4], col); }
}));
const CABINETS = { planets: ['PLANET JAM', '#3f5bd0', '#ffd35c', '#1b1f5e'], books: ['OVERDUE', '#a32746', '#ffd97a', '#3d0f22'], signal: ['SIGNAL', 'g', 'G', '#0f4a3f'], lecture: ['LATE TO LECTURE', '#9a479b', '#ffc06a', '#33206a'], lofi: ['LO-FI TAPPER', 'q', 'Y', '#231a58'], bounce: ['YOUR CARDS', '#1f8f86', '#ffd35c', '#0d3f49'] };
for (const [id, [name, main, lit, deep]] of Object.entries(CABINETS)) {
  scene(`cabinet_${id}`, { w: 80, h: 152 }, (c) => {
    // sides
    c.poly([3, 0, 77, 0, 77, 24, 74, 30, 74, 78, 79, 92, 79, 150, 1, 150, 1, 92, 6, 78, 6, 30, 3, 24], 'k');
    c.poly([4, 1, 76, 1, 76, 24, 73, 30, 73, 78, 78, 92, 78, 149, 2, 149, 2, 92, 7, 78, 7, 30, 4, 24], main);
    c.vline(4, 2, 22, lit); c.vline(2, 93, 56, lit);
    // marquee
    c.rect(6, 3, 68, 19, 'k'); c.rect(7, 4, 66, 17, lit); c.rect(7, 4, 66, 2, 'W'); c.rect(9, 7, 62, 12, deep); c.text(40, 10, name, 'W', { align: 'c' });
    // screen: the game's own title shows through
    c.rect(8, 25, 64, 52, 'k'); c.rect(9, 26, 62, 50, 'K'); c.hline(9, 26, 62, 'c'); c.rect(12, 29, 56, 44, '_');
    // panel
    c.poly([5, 78, 75, 78, 79, 93, 1, 93], 'k'); c.poly([7, 79, 73, 79, 77, 92, 3, 92], 'c'); c.line(7, 79, 72, 79, 'D'); c.rect(3, 90, 74, 2, 'b');
    c.rect(20, 85, 9, 3, 'k'); c.vline(24, 77, 9, 'k'); c.vline(23, 77, 9, 'D'); c.circ(24, 75, 3, 'k'); c.circ(24, 75, 2, 'h'); c.px(23, 74, 'W');
    for (const [x, y, col] of [[44, 84, 'o'], [53, 82, 'Y'], [62, 84, 'p']]) { c.ellipse(x, y + 1, 3, 2, 'k'); c.ellipse(x, y, 3, 2, col); c.px(x - 1, y - 1, 'W'); }
    // body, stripes and coin door
    c.rect(5, 95, 70, 54, 'k'); c.rect(6, 96, 68, 52, deep); for (let i = -2; i < 6; i += 1) c.poly([6 + i * 14, 148, 14 + i * 14, 148, 38 + i * 14, 96, 30 + i * 14, 96], main);
    c.rect(0, 96, 6, 54, main); c.rect(74, 96, 5, 54, main); c.rect(5, 95, 1, 54, 'k'); c.rect(74, 95, 1, 54, 'k'); c.vline(2, 93, 56, lit); c.rect(0, 93, 2, 57, '_'); c.vline(1, 93, 57, 'k'); c.vline(78, 93, 57, 'k'); c.rect(79, 93, 1, 57, '_');
    c.rect(25, 104, 30, 34, 'k'); c.rect(26, 105, 28, 32, 'j'); c.hline(26, 105, 28, 'd'); for (const x of [30, 43]) { c.rect(x, 110, 7, 10, 'k'); c.rect(x + 1, 111, 5, 8, 'O'); c.rect(x + 3, 112, 1, 5, 'k'); c.hline(x + 1, 111, 5, 'o'); } c.rect(34, 126, 12, 8, 'k'); c.hline(35, 127, 10, 'c');
    c.rect(1, 149, 78, 3, 'k');
  });
}
// The quiet end of the hall, for the study games: a blackboard under a brass light with today's cards, a cabinet, and shelves.
// What stands on the board is written by arcade/menus.js (drawStudyHall).
scene('title_study', { ...SCENE }, layer('all', VIEW, (c) => {
  const rng = c.rng(41);
  c.grad(-80, -90, 640, 300, 'kkKKjjb', 'v', 0.9);
  for (let x = -80; x < 560; x += 32) { c.vline(x, -90, 296, 'K'); c.vline(x + 1, -90, 296, 'b'); }
  // one neon tube still on, the other switched off
  c.rect(-80, 56, 640, 6, 'x'); c.rect(-80, 57, 640, 4, 'y'); c.rect(-80, 58, 640, 2, 'Y');
  c.rect(-80, 64, 640, 6, 'k'); c.rect(-80, 65, 640, 4, 'c'); c.hline(-80, 65, 640, 'd');
  c.dither(-80, 44, 640, 12, 'j', 'x', 0.25); c.dither(-80, 70, 640, 10, 'j', 'x', 0.2);
  // the wainscot
  c.rect(-80, 198, 640, 8, 'c'); c.hline(-80, 198, 640, 'D'); c.hline(-80, 205, 640, 'k');
  // the light of the sign on the roof of the second cabinet, on a wall that is left free for it
  halo(c, 420, 74, 96, ['b', 'c', 'x'], 0.62, (x, y) => y < 198);
  // the carpet, calmer here than at the front, with the lamp's pool on it
  c.rect(-80, 206, 640, 64, 'j'); c.grad(-80, 206, 640, 64, 'bjjK', 'v', 0.9);
  for (let i = 0; i < 34; i += 1) { const y = 212 + rng() ** 1.2 * 54; const z = (y - 196) / 40; const x = Math.round(-80 + rng() * 640); const w = Math.round(3 + z * 5); c.ellipse(x, y, w, Math.max(1, Math.round(w * 0.4)), ['x', 'c', 'q'][i % 3], true); }
  for (const [rx, ry, col, dense] of [[118, 20, 'c', 0.45], [92, 14, 'c', 0.8], [66, 9, 'd', 0.7]]) for (let j = -ry; j <= ry; j += 1) for (let i = -rx; i <= rx; i += 1) if ((i / rx) ** 2 + (j / ry) ** 2 < 1 && (BAYER[j & 3][i & 3] + 0.5) / 16 < dense) c.px(240 + i, 230 + j, col);
}), layer('board', { x: VIEW.x - 12, y: VIEW.y }, (c) => {
  // the picture light over the board, on the wall around it
  halo(c, 90, 118, 104, ['b', 'b', 'c'], 0.7, (x, y) => y > 72 && y < 198);
  // the blackboard: a frame of wood, chalk dust and a ledge
  c.rect(22, 90, 158, 90, 'k'); c.rect(23, 91, 156, 88, '#8a4f2c'); c.hline(23, 91, 156, '#c98650'); c.vline(23, 91, 88, '#c98650'); c.hline(23, 178, 156, '#5a3020'); c.vline(178, 91, 88, '#5a3020');
  for (const [x, y] of [[23, 91], [174, 91], [23, 174], [174, 174]]) { c.rect(x, y, 5, 5, '#5a3020'); c.px(x + 2, y + 2, 'o'); }
  c.rect(27, 95, 148, 80, 'k'); c.rect(28, 96, 146, 78, '#16352f'); c.rect(28, 96, 146, 2, '#0e231f'); c.rect(28, 96, 2, 78, '#0e231f');
  for (const [x, y, w] of [[118, 100, 46], [112, 102, 54], [120, 104, 40], [36, 164, 52], [40, 166, 58], [48, 168, 36]]) c.hline(x, y, w, '#1c4139'); // where it was wiped
  c.rect(30, 180, 142, 5, 'k'); c.rect(31, 180, 140, 3, '#a86338'); c.hline(31, 180, 140, '#d99a62');
  for (const [x, w, col] of [[40, 9, 'W'], [54, 6, 'P'], [64, 8, 'Y']]) { c.rect(x, 177, w, 3, 'k'); c.hline(x, 178, w - 1, col); }
  c.rect(136, 174, 20, 7, 'k'); c.rect(137, 175, 18, 3, '#d8c6a4'); c.rect(137, 178, 18, 2, '#6b4233');
  // the brass light on its two arms
  for (const x of [66, 101]) { c.rect(x - 1, 82, 4, 9, 'k'); c.rect(x, 83, 2, 8, '#a86338'); }
  c.rect(53, 78, 64, 7, 'k'); c.rect(54, 79, 62, 4, '#c98650'); c.hline(54, 79, 62, '#f0c078'); c.rect(56, 83, 58, 2, 'W'); c.poly([56, 96, 114, 96, 128, 112, 42, 112], '#1c4139');
}));
scene('logo_arcade', { w: 236, h: 70 }, (c) => {
  const px = wordPixels(c, 'ARCADE', { W: 30, H: 34, T: 10, gap: 4, cuts: false });
  const x = 20; const y = 24;
  paintWord(c, px, x, y, { bands: 'jjjj', lit: null, low: null, block: ['k', 'b'], deep: 5 });
  for (const [i, j] of px.on) { let far = 9; for (let a = -3; a <= 3; a += 1) for (let b = -3; b <= 3; b += 1) if (!px.has(i + a, j + b)) far = Math.min(far, Math.max(Math.abs(a), Math.abs(b))); c.px(x + i, y + j, far === 1 ? 'O' : far === 2 ? 'o' : far === 3 ? 'W' : j < 17 ? 'q' : 'c'); }
  kicker(c, "KIP'S BREAK", 116, 4, { face: 'Y', lit: 'X', bar: 'p', reach: 92 });
});
scene('pv_desk', { w: 480, h: 270 }, stamp('title_desk', -80, -90));
scene('pv_hall', { w: 480, h: 270 }, stamp('title_hall', -80, -90), stamp('logo_arcade', 122, 2), stamp('cabinet_planets', 20, 78), stamp('cabinet_books', 108, 78), stamp('cabinet_signal', 196, 78), stamp('cabinet_lecture', 284, 78), stamp('cabinet_lofi', 372, 78));
scene('pv_study', { w: 480, h: 270 }, stamp('title_study', -80, -90), stamp('title_shelf', 122, -90), stamp('logo_kiplings', 122, 0), stamp('cabinet_kiplings', 172, 86), stamp('title_beacon', 364, 21), stamp('cabinet_bounce', 380, 78));
