// Kiplings: its cabinet in the study hall. A burrow that somebody built an arcade machine into: earth held by timber, a
// round door instead of a coin slot, a mushroom for a joystick. Its name stands on top of it (logo_kiplings).
pal(NEST);
scene('cabinet_kiplings', { w: 136, h: 144 }, (c) => {
  const PANEL = 88; // where the board with the buttons begins
  const BASE = 102;
  const top = (x) => 5 + Math.round(((x - 68) / 68) ** 4 * 12 + Math.sin(x / 9) * 0.8);
  const inside = (x, y) => {
    if (y >= BASE) return x >= 2 && x <= 133 && y <= 141;
    if (y < top(x)) return false;
    return x >= 5 && x <= 130;
  };
  // the heap, with its outline
  for (let y = 0; y < 144; y += 1) for (let x = 0; x < 136; x += 1) if (!inside(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => inside(x + i, y + j))) c.px(x, y, 'k');
  earth(c, 0, 0, 136, BASE, inside, ['u', 't', 't', 's', 's', 's'], 5);
  earth(c, 0, BASE, 136, 42, inside, ['t', 's', 's', 'r'], 8);
  for (let y = 0; y < 142; y += 1) { const l = [...Array(136).keys()].find((x) => inside(x, y)); if (l === undefined) continue; c.px(l, y, 'u'); c.px(135 - l, y, 'q'); c.px(134 - l, y, 'r'); }
  for (const [x, y, rx, ry] of [[10, 40, 3, 3], [126, 60, 3, 2], [11, 74, 3, 2], [125, 30, 3, 3]]) stone(c, x, y, rx, ry);

  // the screen: two posts and two beams tied together, round the glass
  c.rect(14, 13, 108, 74, 'k'); c.rect(18, 17, 100, 66, '0');
  board(c, 13, 14, 110, 6, 21); board(c, 13, 80, 110, 6, 22);
  post(c, 14, 12, 6, 76); post(c, 116, 12, 6, 76);
  for (const [x, y] of [[13, 13], [115, 13], [13, 79], [115, 79]]) { c.rect(x - 1, y, 10, 8, 'k'); c.rect(x, y + 1, 8, 6, 'z'); for (let i = 1; i < 8; i += 2) c.vline(x + i, y + 1, 6, 'Z'); c.hline(x, y + 1, 8, 'w'); }
  c.rect(20, 21, 96, 58, 'k'); c.rect(21, 22, 94, 56, '_');
  for (const [x, y, i, j] of [[21, 22, 1, 1], [114, 22, -1, 1], [21, 77, 1, -1], [114, 77, -1, -1]]) { c.hline(i > 0 ? x : x - 2, y, 3, 'k'); c.vline(x, j > 0 ? y : y - 2, 3, 'k'); c.px(x + i, y + j, 'k'); }

  // the board one plays on, a plank with a mushroom to hold and three marbles to press
  c.poly([4, PANEL, 131, PANEL, 135, BASE + 1, 0, BASE + 1], 'k');
  c.poly([6, PANEL + 1, 129, PANEL + 1, 133, BASE, 2, BASE], 'l');
  c.hline(6, PANEL + 1, 124, 'n'); c.hline(5, PANEL + 2, 126, 'm'); c.hline(2, BASE - 2, 132, 'j'); c.hline(2, BASE - 1, 132, 'i');
  for (const [x, y, w] of [[12, 92, 13], [48, 95, 19], [58, 91, 11], [108, 92, 14], [20, 97, 10], [112, 97, 9]]) c.hline(x, y, w, 'j');
  c.ellipse(37, 96, 8, 3, 'i'); c.rect(35, 86, 5, 11, 'k'); c.rect(36, 86, 3, 10, 'w'); c.vline(38, 86, 10, 'z');
  c.ellipse(37, 83, 9, 5, 'k'); c.rect(28, 83, 19, 4, 'k'); c.ellipse(37, 83, 8, 4, 'x'); c.rect(29, 83, 17, 2, 'x'); c.hline(30, 85, 15, 'R'); c.hline(33, 80, 7, 'X'); c.rect(32, 82, 2, 2, 'W'); c.rect(38, 81, 3, 2, 'W'); c.px(43, 84, 'W');
  for (const [x, y, d, m, l] of [[78, 95, 'a', 'A', 'C'], [90, 93, 'o', 'O', 'Y'], [102, 95, 'e', 'E', 'w']]) { c.ellipse(x, y + 2, 5, 2, 'i'); c.circ(x, y, 4, 'k'); c.circ(x, y, 3, m); c.hline(x - 1, y + 2, 4, d); c.px(x + 2, y + 1, d); c.rect(x - 2, y - 2, 2, 1, l); c.px(x - 2, y - 1, 'W'); }

  // below: the way in, and who is at home
  const [dx, dy] = [68, 124];
  for (let i = 0; i < 13; i += 1) { const a = Math.PI + (i / 12) * Math.PI; const [x, y] = [dx + Math.cos(a) * 17, dy + Math.sin(a) * 16]; c.circ(Math.round(x), Math.round(y), 4, 'k'); }
  for (let i = 0; i < 13; i += 1) { const a = Math.PI + (i / 12) * Math.PI; const [x, y] = [Math.round(dx + Math.cos(a) * 17), Math.round(dy + Math.sin(a) * 16)]; c.circ(x, y, 3, i % 2 ? 'D' : 'd'); c.hline(x - 1, y - 2, 2, 'f'); }
  c.circ(dx, dy + 1, 14, 'k'); c.rect(dx - 14, dy + 1, 29, 17, 'k');
  for (let y = -13; y <= 16; y += 1) for (let x = -13; x <= 13; x += 1) if (y > 0 || Math.hypot(x, y - 1) <= 13) c.px(dx + x, dy + y, (x + 13) % 7 === 0 ? 'R' : x < -9 ? 'X' : 'x');
  for (const y of [-5, 9]) { c.rect(dx - 13, dy + y, 20, 3, 'k'); c.hline(dx - 13, dy + y + 1, 19, 'D'); }
  c.circ(dx, dy + 3, 5, 'k'); c.circ(dx, dy + 3, 4, 'O'); c.circ(dx, dy + 3, 3, 'b'); c.rect(dx - 2, dy + 1, 2, 2, 'c'); c.vline(dx, dy, 7, 'O'); c.hline(dx - 3, dy + 3, 7, 'O'); // its window
  c.circ(dx + 9, dy + 6, 2, 'k'); c.circ(dx + 9, dy + 6, 1, 'O'); c.px(dx + 8, dy + 5, 'W');
  for (const [x, y, rx, ry, eyes] of [[25, 121, 15, 10, [[20, 120], [28, 120]]], [111, 119, 14, 9, [[108, 117], [115, 117]]]]) {
    c.ellipse(x, y, rx + 1, ry + 1, 'q'); c.ellipse(x, y, rx, ry, 'k'); c.ellipse(x, y + 1, rx - 1, ry - 1, 'K');
    c.line(x - rx + 3, y - ry + 4, x + 3, y - ry, 'u'); // the lit rim
    for (const [ex, ey] of eyes) { c.rect(ex, ey, 4, 5, 'Y'); c.rect(ex + 1, ey + 1, 2, 4, 'k'); c.px(ex + 1, ey + 1, 'W'); }
  }
  c.hline(110, 124, 4, 'X'); c.px(109, 123, 'X'); c.px(114, 123, 'X'); // that one smiles
  root(c, 48, BASE + 1, -5, 22, 4, 3, 2, 2); root(c, 92, BASE + 1, 6, 17, 4, 3, 6, 2);
  stone(c, 45, 134, 5, 3); stone(c, 97, 135, 6, 4); stone(c, 126, 135, 4, 3); stone(c, 9, 134, 4, 3);
  c.rect(1, 141, 134, 3, 'k');

  // grass on top, and a little along the board and the ground
  moss(c, 6, 130, top, 9, 5);
  for (const [x0, x1, y, seed] of [[3, 48, 139, 4], [88, 133, 139, 7]]) for (let x = x0; x < x1; x += 1) { const h = 1 + Math.round(Math.abs(Math.sin(x / 4 + seed)) * 2); c.vline(x, y - h + 2, h, 'g'); if (h > 2) c.px(x, y - h + 2, 'G'); }
  c.circ(112, 137, 3, 'k'); c.circ(112, 137, 2, 'A'); c.px(113, 138, 'a'); c.px(111, 136, 'W'); // a marble somebody lost in the grass
  for (const [x, y, r] of [[15, 0, 4], [122, 2, 3]]) { c.rect(x - 1, y + 5, 3, 6, 'k'); c.rect(x, y + 5, 2, 5, 'w'); c.ellipse(x, y + 5, r + 1, 3, 'k'); c.ellipse(x, y + 5, r, 2, 'o'); c.px(x - 2, y + 4, 'Y'); c.px(x + 1, y + 5, 'w'); }
});

// The board that hangs from the ceiling between the two halls: the words and the arrow on it are painted by the menus.
scene('title_sign', { w: 116, h: 54 }, (c) => {
  // two hooks in the wall, and a short chain on each
  for (const x of [18, 96]) { c.rect(x - 2, 0, 6, 4, 'k'); c.rect(x - 1, 1, 4, 2, 'f'); for (let y = 4; y < 14; y += 5) { c.rect(x - 1, y, 4, 5, 'k'); c.vline(x, y, 4, 'f'); c.vline(x + 1, y, 4, 'D'); c.px(x + 1, y + 1, 'k'); } }
  c.rect(1, 13, 114, 40, 'k'); c.rect(0, 15, 116, 36, 'k');
  c.rect(2, 14, 112, 38, '#30246a'); c.hline(2, 14, 112, '#7b58c9'); c.hline(2, 51, 112, '#1f184c'); c.vline(2, 14, 38, '#4b3694');
  c.rect(5, 17, 106, 32, 'k'); c.rect(6, 18, 104, 30, '#0b0920');
  for (let y = 20; y < 48; y += 4) c.hline(6, y, 104, '#100d2c');
  for (const [x, y] of [[3, 15], [112, 15], [3, 50], [112, 50]]) c.px(x, y, '#ffb45c');
});

// The shelf over the cabinet, on two ropes: the letters of its name stand on it.
scene('title_shelf', { w: 236, h: 178 }, (c) => {
  for (const x of [20, 212]) {
    c.rect(x - 2, 0, 7, 166, 'k'); // twisted like the ropes of the study sheet (kiplingsPlaces.px.js)
    for (let y = 0; y < 166; y += 1) for (let i = 1; i < 6; i += 1) { const s = (y + i) % 5; c.px(x - 2 + i, y, s === 0 ? 'j' : s < 3 ? (i < 3 ? 'n' : 'm') : 'l'); }
  }
  board(c, 2, 169, 232, 7, 31);
  for (const x of [17, 209]) { c.rect(x, 167, 9, 11, 'k'); c.rect(x + 1, 168, 7, 9, 'z'); for (let i = 1; i < 8; i += 2) c.vline(x + i, 168, 9, 'Z'); }
});
