// The panel a question stands on: steel like the meter, let down on two chains. Its frame, keys and plates are drawn once
// and cut in nine (styles/sheet.css), so they fit any card.
pal(NIGHT);

// ---------------------------------------------------------------- the panel: 48 x 48, corners of 16
scene('bounce_panel', { w: 48, h: 48 }, (c) => {
  rr(c, 0, 0, 48, 48, 5, 'k'); rr(c, 1, 1, 46, 46, 4, 'b'); rr(c, 1, 1, 45, 45, 4, 'c');
  c.hline(5, 1, 38, 'f'); c.hline(3, 2, 42, 'd'); c.vline(1, 5, 38, 'e'); c.vline(2, 3, 42, 'd');
  // the glass, set in a thin copper edge
  rr(c, 8, 8, 32, 32, 2, 'k'); c.box(9, 9, 30, 30, 'l'); c.hline(9, 38, 30, 'n'); c.vline(38, 9, 30, 'm'); c.rect(10, 10, 28, 28, '0'); c.hline(10, 10, 28, 'K'); c.vline(10, 10, 28, 'K');
  for (const [x, y] of [[4, 5], [43, 5], [4, 43], [43, 43]]) { c.circ(x, y, 1, 'g'); c.px(x + 1, y + 1, 'b'); c.px(x, y, 'd'); }
  // rust: a run under two screws, and a corner that has stood in the rain
  for (const [x, y, l] of [[4, 8, 8], [43, 8, 6]]) for (let j = 0; j < l; j += 1) if (j < l - 3 || j % 2) c.px(x + (j > l * 0.6 ? 1 : 0), y + j, 'l');
  c.poly([1, 45, 1, 34, 3, 37, 5, 36, 6, 41, 10, 41, 13, 45], 'j'); c.poly([2, 45, 2, 39, 4, 41, 5, 43, 9, 45], 'l'); c.circ(4, 43, 1, 'm'); c.px(4, 43, 'j');
});

// ---------------------------------------------------------------- a chain: 7 x 10, over and over; and the shackle it ends in
scene('bounce_chain', { w: 7, h: 10 }, (c) => {
  c.rect(1, 0, 5, 6, 'k'); c.rect(2, 0, 3, 5, 'e'); c.rect(3, 1, 1, 3, 'k'); c.vline(2, 0, 5, 'f'); c.px(2, 1, 'g'); c.vline(4, 1, 4, 'd');
  c.rect(2, 5, 3, 5, 'k'); c.vline(3, 4, 6, 'f'); c.px(3, 5, 'g'); c.px(3, 9, 'd');
});
scene('bounce_shackle', { w: 13, h: 9 }, (c) => {
  rr(c, 2, 0, 9, 9, 3, 'k'); rr(c, 3, 1, 7, 8, 2, 'e'); c.rect(5, 3, 3, 4, 'k'); c.vline(3, 2, 5, 'f'); c.hline(4, 1, 4, 'g'); c.vline(9, 3, 4, 'd');
  c.rect(0, 6, 13, 3, 'k'); c.rect(1, 7, 11, 2, 'd'); c.hline(1, 7, 10, 'f'); c.px(2, 8, 'b'); c.px(10, 8, 'b');
});

// ---------------------------------------------------------------- the plate a name is on: 16 x 15, corners of 4
scene('bounce_plate', { w: 16, h: 15 }, (c) => { c.rect(0, 0, 16, 15, 'k'); c.box(1, 1, 14, 13, 'l'); c.hline(1, 13, 14, 'n'); c.rect(2, 2, 12, 11, 'K'); });

// ---------------------------------------------------------------- keys: 20 x 22, cut at 6, 6, 9, 6. Rest, and under a finger or the pointer
const KEYS = { gold: [['q', 'O', 'y', 'Y'], ['o', 'y', 'Y', 'W']], red: [['h', 'R', 'r', 'r'], ['p', 'r', 'X', 'X']], amber: [['p', 'q', 'o', 'n'], ['q', 'o', 'y', 'Y']], green: [['t', 'T', 'u', 'u'], ['t', '5', '7', 'U']], steel: [['1', '3', '5', '6'], ['2', '4', '6', '7']], dark: [['a', '1', '3', '4'], ['0', '2', '5', '6']] };
for (const [name, looks] of Object.entries(KEYS)) looks.forEach(([low, face, edge, shine], hot) => scene(`bounce_key${name}${hot ? 'hot' : ''}`, { w: 20, h: 22 }, (c) => {
  if (hot) { rr(c, 0, 0, 20, 22, 4, 'Y'); rr(c, 1, 1, 18, 20, 3, 'k'); } else rr(c, 0, 0, 20, 22, 4, 'k');
  rr(c, 1 + hot, 1 + hot, 18 - 2 * hot, 20 - 2 * hot, 3, low); rr(c, 1 + hot, 1 + hot, 18 - 2 * hot, 17 - 2 * hot, 3, face);
  c.hline(4, 1 + hot, 12, edge); c.vline(1 + hot, 4, 11, edge); c.hline(4, 1 + hot, 4, shine); c.px(2 + hot, 2 + hot, shine);
}));
// a line to write on: 16 x 18, cut at 4
scene('bounce_field', { w: 16, h: 18 }, (c) => { rr(c, 0, 0, 16, 18, 2, 'k'); c.rect(1, 1, 14, 16, 'd'); c.hline(1, 16, 14, 'f'); c.rect(2, 2, 12, 14, 'k'); c.rect(3, 3, 10, 12, 'K'); });
// the same with a mark that says there is more to pick from: 25 x 18, the last 13 stay as they are
scene('bounce_fieldmore', { w: 25, h: 18 }, (c) => {
  rr(c, 0, 0, 25, 18, 2, 'k'); c.rect(1, 1, 23, 16, 'd'); c.hline(1, 16, 23, 'f'); c.rect(2, 2, 21, 14, 'k'); c.rect(3, 3, 19, 12, 'K');
  c.vline(12, 2, 14, 'd'); c.rect(13, 3, 9, 12, '1'); c.hline(13, 3, 9, '4');
  c.hline(15, 8, 5, 'O'); c.hline(16, 9, 3, 'O'); c.px(17, 10, 'O'); c.hline(15, 7, 5, 'Y');
});
// the same line with the light on: this is where the next word goes
scene('bounce_fieldlit', { w: 16, h: 18 }, (c) => { rr(c, 0, 0, 16, 18, 2, 'k'); c.rect(1, 1, 14, 16, 'o'); c.hline(1, 1, 14, 'O'); c.hline(1, 16, 14, 'y'); c.rect(2, 2, 12, 14, 'k'); c.rect(3, 3, 10, 12, '1'); });
// and marked: right, and what should have been there
for (const [name, edge, low] of [['good', 'T', 'u'], ['bad', 'R', 'r']]) scene(`bounce_field${name}`, { w: 16, h: 18 }, (c) => { rr(c, 0, 0, 16, 18, 2, 'k'); c.rect(1, 1, 14, 16, edge); c.hline(1, 16, 14, low); c.rect(2, 2, 12, 14, 'k'); c.rect(3, 3, 10, 12, 'K'); });
// pins for a picture, 11 x 15 each: put down, right, wrong, and where one belonged
scene('bounce_pins', { w: 44, h: 15 }, (c) => {
  for (const [i, [edge, face, shine]] of [['q', 'O', 'Y'], ['t', 'u', 'U'], ['R', 'r', 'X'], ['j', 'y', 'W']].entries()) {
    const x = i * 11 + 5;
    c.circ(x, 5, 5, 'k'); c.poly([x - 4, 8, x + 4, 8, x, 14], 'k'); c.circ(x, 5, 4, edge); c.poly([x - 2, 8, x + 2, 8, x, 12], edge); c.circ(x, 4, 3, face); c.rect(x - 1, 3, 3, 3, 'k'); c.px(x - 2, 2, shine); c.px(x - 1, 1, shine);
  }
});
// a box to tick, empty and ticked: 11 x 11 each
scene('bounce_ticks', { w: 22, h: 11 }, (c) => {
  for (const x of [0, 11]) { rr(c, x, 0, 11, 11, 1, 'k'); c.rect(x + 1, 1, 9, 9, 'd'); c.hline(x + 1, 9, 9, 'f'); c.rect(x + 2, 2, 7, 7, 'K'); }
  for (const [x, y] of [[3, 5], [4, 6], [5, 5], [6, 4], [7, 3]]) { c.px(11 + x, y, 'Y'); c.px(11 + x, y + 1, 'O'); }
});
// the cap that names a key: 9 x 11, corners of 3
scene('bounce_cap', { w: 9, h: 11 }, (c) => { rr(c, 0, 0, 9, 11, 2, 'k'); rr(c, 1, 1, 7, 9, 1, 'e'); c.rect(1, 1, 7, 7, 'd'); c.rect(2, 2, 5, 5, '1'); c.hline(2, 1, 5, 'f'); });

// ---------------------------------------------------------------- what an answer makes: a burnt bulb, half a light, a bulb that shines. 22 x 22 each
scene('bounce_marks', { w: 66, h: 22 }, (c) => {
  const cap = (x, y) => { c.rect(x - 2, y + 5, 5, 3, 'e'); c.hline(x - 2, y + 5, 5, 'g'); c.hline(x - 2, y + 7, 5, 'd'); };
  const wire = (x, y, col) => { for (const [i, j] of [[-2, 1], [-2, 0], [-1, -1], [0, 0], [1, -1], [2, 0], [2, 1], [-1, 2], [1, 2], [-1, 3], [1, 3]]) c.px(x + i, y + j, col); };
  { const [x, y] = [11, 11]; c.circ(x, y - 1, 6, 'd'); c.circ(x, y - 1, 5, 'c'); c.circ(x + 1, y, 4, 'b'); wire(x, y, 'h'); c.px(x, y, 'c'); c.px(x - 1, y - 1, 'c'); c.line(x + 1, y - 6, x + 2, y - 3, 'g'); c.line(x + 2, y - 3, x, y - 1, 'g'); c.px(x + 3, y - 2, 'g'); c.hline(x - 4, y - 4, 2, 'f'); c.vline(x - 5, y - 3, 2, 'f'); c.rect(x - 3, y + 4, 7, 1, 'c'); cap(x, y); }
  { const [x, y] = [33, 11]; c.circ(x, y - 1, 6, 'd'); c.circ(x, y - 1, 5, 'c'); for (let j = -7; j <= 5; j += 1) for (let i = -6; i <= 0; i += 1) { const d = Math.hypot(i, j + 1); if (d < 6.4) c.px(x + i, y + j, d > 5.2 ? 'o' : d > 4 ? 'O' : 'y'); } wire(x, y, 'q'); c.rect(x - 3, y + 4, 4, 1, 'q'); c.rect(x + 1, y + 4, 3, 1, 'c'); c.hline(x - 4, y - 4, 2, 'W'); c.vline(x - 5, y - 3, 2, 'W'); cap(x, y); }
  { const [x, y] = [55, 11]; c.circ(x, y - 1, 6, 'O'); c.circ(x, y - 1, 5, 'y'); c.circ(x - 1, y - 2, 4, 'Y'); c.circ(x - 1, y - 2, 2, 'W'); c.rect(x - 3, y + 4, 7, 1, 'O'); for (const [i, j] of [[-1, 2], [1, 2], [-1, 3], [1, 3]]) c.px(x + i, y + j, 'O'); cap(x, y); }
  for (const x of [0, 22, 44]) rim(c, x, 0, 22, 22, 'k');
  for (const [i, j, w, h] of [[0, -10, 1, 2], [-9, -2, 2, 1], [8, -2, 2, 1], [-7, -8, 1, 1], [-6, -7, 1, 1], [7, -8, 1, 1], [6, -7, 1, 1]]) c.rect(55 + i, 10 + j, w, h, 'Y');
});
// a sign that says careful: 38 x 34
scene('bounce_warning', { w: 38, h: 34 }, (c) => {
  for (let j = 0; j < 32; j += 1) { const half = Math.round(1.5 + j * 0.53); c.hline(18 - half, 1 + j, half * 2 + 1, 'k'); }
  for (let j = 0; j < 29; j += 1) { const half = Math.round(0.4 + j * 0.53); c.hline(18 - half, 3 + j, half * 2 + 1, 'O'); c.px(18 - half, 3 + j, 'Y'); c.px(18 + half, 3 + j, 'o'); if (half > 1) c.px(18 - half + 1, 3 + j, 'y'); }
  c.hline(4, 31, 29, 'q'); c.hline(3, 30, 31, 'o');
  c.rect(16, 11, 5, 12, 'k'); c.rect(17, 11, 3, 13, 'i'); c.rect(16, 26, 5, 3, 'k'); c.px(16, 22, 'O'); c.px(20, 22, 'O');
  for (const [x, y] of [[18, 6], [6, 28], [30, 28]]) { c.px(x, y, 'q'); c.px(x + 1, y, 'l'); }
  c.poly([24, 26, 28, 24, 31, 29, 26, 29], 'q'); c.px(26, 26, 'l'); c.px(28, 27, 'l');
});
// the wire between a question and its answer: 24 x 6, over and over
scene('bounce_wire', { w: 24, h: 6 }, (c) => { for (let i = 0; i < 24; i += 1) { const y = 2 + Math.round(Math.sin((i / 24) * Math.PI * 2)); c.px(i, y - 1, 'k'); c.px(i, y + 2, 'k'); c.px(i, y, 'o'); c.px(i, y + 1, 'q'); } });
scene('pv_bounce_sheet', { w: 200, h: 60, bg: '2' }, (c) => { ['bounce_panel', 'bounce_plate', 'bounce_cap', 'bounce_chain', 'bounce_shackle'].reduce((x, n) => { c.stamp(n, x, 2); return x + { bounce_panel: 52, bounce_plate: 20, bounce_cap: 13, bounce_chain: 11, bounce_shackle: 16 }[n]; }, 2); Object.keys(KEYS).forEach((k, i) => { c.stamp(`bounce_key${k}`, 60 + i * 24, 34 - 8); }); c.stamp('bounce_marks', 120, 2); c.stamp('bounce_wire', 118, 52); });

// ---------------------------------------------------------------- a picture for two cards of the deck: a volcano, cut open. 168 x 92
scene('bounce_volcano', { w: 168, h: 92, bg: '1' }, (c) => {
  c.rect(0, 0, 168, 14, '0'); for (let x = 0; x < 168; x += 2) c.px(x + 1, 14, '0');
  c.rect(0, 30, 168, 28, '2'); for (let x = 0; x < 168; x += 2) c.px(x, 29, '2');
  for (const [x, y] of [[12, 6], [31, 18], [52, 9], [122, 5], [140, 15], [158, 8], [20, 26]]) c.px(x, y, '7');
  c.poly([0, 58, 0, 46, 16, 40, 30, 47, 44, 58], '3'); c.poly([124, 58, 140, 44, 156, 41, 168, 48, 168, 58], '3');
  // smoke, blown to the right
  for (const [x, y, r] of [[88, 14, 5], [96, 9, 6], [107, 6, 6], [119, 4, 5], [84, 19, 3]]) c.circ(x, y, r, 'e');
  for (const [x, y, r] of [[87, 12, 3], [95, 7, 4], [106, 4, 4], [118, 2, 3]]) c.circ(x, y, r, 'f');
  // the cone: its outside at the back, and the cut with its layers
  c.poly([32, 58, 72, 24, 95, 24, 136, 58], 'k'); c.poly([34, 57, 73, 25, 94, 25, 134, 57], 'j');
  for (const [d, col] of [[5, 'l'], [10, 'j'], [15, 'l'], [20, 'j'], [25, 'l']]) { c.line(36 + d, 57, 73 + Math.round(d * 0.3), 27, col, 2); c.line(131 - d, 57, 94 - Math.round(d * 0.3), 27, col, 2); }
  // the ground in three beds
  c.rect(0, 58, 168, 34, 'b'); c.rect(0, 58, 168, 2, 'd'); c.hline(0, 69, 168, 'a'); c.hline(0, 70, 168, 'c'); c.hline(0, 81, 168, 'a'); c.rect(0, 82, 168, 10, 'a');
  for (const [x, y, w] of [[8, 63, 9], [28, 66, 6], [140, 64, 11], [120, 66, 5], [14, 75, 7], [146, 76, 9], [38, 77, 5], [22, 87, 8], [134, 87, 7]]) c.hline(x, y, w, 'c');
  // the chamber, the vent and a side vent
  c.ellipse(84, 78, 27, 10, 'k'); c.ellipse(84, 78, 26, 9, 'h'); c.ellipse(84, 78, 23, 7, 'o'); c.ellipse(82, 76, 15, 4, 'O'); c.ellipse(80, 75, 8, 2, 'Y');
  c.poly([78, 71, 80, 26, 88, 26, 90, 71], 'k'); c.poly([79, 72, 81, 25, 87, 25, 89, 72], 'o'); c.poly([82, 72, 83, 25, 85, 25, 86, 72], 'O');
  c.line(88, 50, 110, 40, 'k', 4); c.line(88, 50, 109, 41, 'o', 2);
  // the crater and what runs over its edge
  c.poly([72, 25, 76, 22, 92, 22, 96, 25, 88, 28, 80, 28], 'k'); c.poly([75, 25, 78, 23, 90, 23, 93, 25, 87, 27, 81, 27], 'O'); c.hline(80, 24, 8, 'Y');
  c.line(94, 25, 104, 34, 'o', 2); c.line(104, 34, 112, 40, 'q', 2); c.line(94, 25, 101, 31, 'O');
  for (const [x, y] of [[80, 16], [85, 11], [91, 18], [76, 19]]) { c.px(x, y, 'O'); c.px(x, y + 1, 'q'); }
});
