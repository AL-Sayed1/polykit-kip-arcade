// Lo-Fi Beat Tapper, the game: coloured records that drop onto four turntables, a boombox whose tape is the song's
// clock, and the roof they all stand on.
pal({
  k: '#06051a', K: '#0d0a2a', j: '#17123f', b: '#231a58', c: '#352678', d: '#5a3ea6', D: '#9a63e0', W: '#ffffff', w: '#ffe6dc',
  p: '#ff5fb0', P: '#ffc0e6', q: '#8b2f7a', Q: '#4d1a4f', y: '#3fe0e0', Y: '#c9fff6', x: '#167d92', X: '#0c4152', o: '#ffc06a', O: '#fff0c0', r: '#b8662f', R: '#5c2d22',
  g: '#8fe66a', G: '#e4ffc4', h: '#3f9150', H: '#17472f', s: '#8f86c4', S: '#564c94', a: '#ffd84a', A: '#fff8c8', e: '#c8892a', E: '#6b4115',
});
const REC = 30;
const LANES = [['p', 'P', 'q', 'Q'], ['y', 'Y', 'x', 'X'], ['o', 'O', 'r', 'R'], ['g', 'G', 'h', 'H'], ['a', 'A', 'e', 'E']];
// Four records and the golden one, each in two turns so the light on the grooves goes round
scene('lofi_records', { w: REC * 5, h: REC * 2 }, (c) => {
  for (let f = 0; f < 2; f += 1) LANES.forEach(([main, lit, dark, deep], i) => {
    const [cx, cy] = [i * REC + 15, f * REC + 15];
    c.circ(cx, cy, 14, 'k'); c.circ(cx, cy, 13, main);
    for (const r of [11, 9, 7]) c.ring(cx, cy, r, dark);
    // light across the grooves, from two sides
    for (let y = -12; y <= 12; y += 1) for (let x = -12; x <= 12; x += 1) { const d = Math.hypot(x, y); if (d < 6 || d > 12.6) continue; const t = Math.atan2(y, x) + (f ? 0.8 : 0); const s = Math.cos(2 * t + 1.6); if (s > 0.86) c.px(cx + x, cy + y, lit); else if (s < -0.82 && Math.round(d) % 2) c.px(cx + x, cy + y, dark); }
    c.ring(cx, cy, 13, main); c.circ(cx, cy, 6, deep); c.circ(cx, cy, 5, 'w'); c.circ(cx, cy, 5, lit); c.px(cx + (f ? 3 : -3), cy - 2, main); c.px(cx + (f ? 2 : -2), cy - 3, main); c.px(cx + (f ? -3 : 3), cy + 2, main); c.circ(cx, cy, 1, 'k');
    c.hline(cx - 4, cy - 13, 8, lit); c.px(cx - 6, cy - 12, lit); c.px(cx - 7, cy - 11, lit);
  });
});
// The turntables: resting on top, pressed below
const DECK = 40;
scene('lofi_decks', { w: DECK * 4, h: DECK * 2 }, (c) => {
  for (let f = 0; f < 2; f += 1) for (let i = 0; i < 4; i += 1) {
    const [main, lit, dark, deep] = LANES[i]; const [X, Y] = [i * DECK, f * DECK];
    rr(c, X + 1, Y + 1, 38, 38, 4, 'k'); rr(c, X + 2, Y + 2, 36, 36, 3, f ? dark : 'c'); rr(c, X + 2, Y + 4, 36, 34, 3, f ? deep : 'b'); c.hline(X + 5, Y + 2, 30, f ? lit : 'D'); c.vline(X + 2, Y + 5, 28, f ? main : 'd');
    const [cx, cy] = [X + 19, Y + 21];
    c.circ(cx, cy, 16, 'k'); c.circ(cx, cy, 15, f ? lit : main); c.circ(cx, cy, 13, 'k'); c.circ(cx, cy, 12, f ? dark : 'K'); for (const r of [10, 8]) c.ring(cx, cy, r, f ? main : 'j');
    for (let q = 0; q < 16; q += 1) { const a = (q / 16) * TAU; c.px(Math.round(cx + Math.cos(a) * 14.5), Math.round(cy + Math.sin(a) * 14.5), f ? 'W' : dark); }
    // the arm, parked
    c.rect(X + 32, Y + 4, 5, 5, 'k'); c.rect(X + 33, Y + 5, 3, 3, 's'); c.line(X + 34, Y + 9, X + 35, Y + 24, 'k', 3); c.line(X + 34, Y + 8, X + 35, Y + 23, 's'); c.rect(X + 33, Y + 24, 4, 5, 'k'); c.rect(X + 34, Y + 25, 2, 3, f ? 'W' : 'P');
    c.circ(X + 6, Y + 35, 1, f ? 'W' : main);
  }
});
// The boombox. Its cones and reels move in the game
scene('lofi_box', { w: 144, h: 84 }, (c) => {
  c.line(20, 16, 24, 4, 'k', 5); c.line(123, 16, 119, 4, 'k', 5); c.rect(22, 1, 100, 6, 'k'); c.rect(23, 2, 98, 4, 'S'); c.hline(24, 2, 96, 's'); c.line(21, 15, 25, 4, 'S', 2); c.line(122, 15, 118, 4, 'S', 2);
  c.line(112, 14, 136, 0, 'k', 3); c.line(112, 14, 136, 0, 's'); c.px(136, 0, 'P');
  rr(c, 1, 12, 142, 70, 6, 'k'); rr(c, 2, 13, 140, 68, 5, 'q'); rr(c, 2, 13, 140, 65, 5, 'p'); c.rect(3, 74, 138, 4, 'q'); c.hline(7, 13, 130, 'P'); c.vline(2, 18, 54, 'P');
  c.rect(6, 17, 132, 9, 'k'); c.rect(7, 18, 130, 7, 'K'); // the display
  rr(c, 5, 29, 134, 46, 4, 'Q'); rr(c, 6, 30, 132, 44, 3, 'b'); c.rect(6, 68, 132, 5, 'j');
  for (const x of [28, 115]) { c.circ(x, 51, 21, 'k'); c.circ(x, 51, 20, 'y'); c.circ(x, 51, 18, 'k'); }
  c.rect(51, 31, 42, 29, 'k'); c.rect(52, 32, 40, 27, 'x'); c.rect(53, 33, 38, 25, 'K'); c.hline(53, 33, 38, 'X'); // the window
  rr(c, 55, 35, 34, 21, 2, 'w'); c.rect(57, 37, 30, 4, 'o'); c.hline(58, 38, 20, 'r'); c.rect(57, 42, 30, 9, 'Q'); c.poly([62, 56, 65, 52, 79, 52, 82, 56], 's');
  for (let i = 0; i < 5; i += 1) { c.rect(53 + i * 8, 63, 6, 6, 'k'); c.rect(53 + i * 8, 62, 6, 5, i === 1 ? 'g' : 's'); c.hline(53 + i * 8, 62, 6, i === 1 ? 'G' : 'w'); }
  for (const x of [8, 134]) for (const y of [32, 70]) c.px(x, y, 'D');
  c.rect(12, 81, 14, 3, 'k'); c.rect(118, 81, 14, 3, 'k');
});
// The city round a bigger moon, moved over to leave room for the lanes
scene('lofi_sky', { ...SCENE }, layer('all', VIEW, (c) => { lofiSky(c, [108, 94], 54, 23); }));
// The roof in front, with the amplifier Kip stands on
scene('lofi_roof', { w: 640, h: 80 }, (c) => {
  const [L, R] = [80, 560]; const top = 38;
  c.rect(0, top, 640, 42, 'k'); c.rect(0, top, 640, 6, 'K'); c.hline(0, top, 640, 'D'); c.hline(0, top + 1, 640, 'c'); for (let y = top + 14, i = 0; y < 80; y += 8, i += 1) { c.hline(0, y, 640, 'j'); for (let x = (i % 2) * 9; x < 640; x += 18) c.vline(x, y - 7, 7, 'j'); }
  const ax = L + 358; rr(c, ax - 1, 27, 110, 13, 2, 'k'); rr(c, ax, 28, 108, 11, 2, 'c'); c.hline(ax + 2, 28, 104, 'D'); c.rect(ax + 4, 31, 74, 6, 'k'); for (let x = ax + 5; x < ax + 78; x += 2) c.vline(x, 31, 6, 'b'); for (const [i, col] of ['p', 'y', 'o', 'g'].entries()) { c.circ(ax + 84 + i * 6, 34, 2, 'k'); c.px(ax + 84 + i * 6, 33, col); }
  c.wire(ax - 60, 70, ax, 36, 8, 'k'); c.wire(ax - 60, 69, ax, 35, 8, 'S');
  // a crate and a plant past the edges, seen on wide windows
  for (const [x, w] of [[14, 40], [R + 22, 44]]) { c.rect(x, 16, w, 22, 'k'); c.hline(x, 16, w, 'd'); for (const y of [22, 29]) c.hline(x + 1, y, w - 2, 'j'); for (let i = 0; i < w - 6; i += 4) { const col = ['p', 'y', 'o', 'D', 'g'][(i / 4) % 5]; c.rect(x + 2 + i, 8, 3, 9, 'k'); c.vline(x + 3 + i, 9, 7, col); } }
});
scene('pv_deck', { w: 480, h: 270 }, (c) => { c.rect(0, 0, 480, 270, 'k'); }, stamp('lofi_sky', -80, -90), stamp('lofi_box', 32, 149), stamp('lofi_roof', -80, 190), (c) => { c.rect(178, 0, 168, 270, 'p'); c.rect(180, 0, 164, 270, 'K'); }, stamp('lofi_decks', 182, 206), stamp('lofi_records', 182, 60));
