// The room where a night is set up: a blackboard as wide as the wall, a lamp over it, and on the right the desk with the
// boxes the cards live in. Kip stands on the desk. What is written on the board comes from arcade/study/deskScenes.js.
scene('title_decks', { ...SCENE }, layer('all', VIEW, (c) => {
  const rng = c.rng(29);
  // the same wall as in the quiet end of the hall
  c.grad(-80, -90, 640, 330, 'kkKKjjb', 'v', 0.9);
  for (let x = -80; x < 560; x += 32) { c.vline(x, -90, 330, 'K'); c.vline(x + 1, -90, 330, 'b'); }
  halo(c, 170, 60, 200, ['b', 'b', 'c'], 0.6, (x, y) => y > -30 && y < 236);
  halo(c, 415, 120, 74, ['b', 'c', 'c'], 0.7, (x, y) => y > 30 && y < 236);
  c.rect(-80, 238, 640, 32, 'j'); c.hline(-80, 238, 640, 'k'); c.hline(-80, 239, 640, 'x'); c.hline(-80, 240, 640, 'c');
  for (let i = 0; i < 26; i += 1) { const y = 246 + Math.round(rng() * 22); const x = Math.round(-80 + rng() * 640); const w = Math.round(4 + (y - 240) / 6); c.ellipse(x, y, w, Math.max(1, Math.round(w * 0.35)), ['x', 'c', 'q'][i % 3], true); }
  // the board: 326 wide, wood all round, wiped but never clean
  const [bx, by, bw, bh] = [6, 8, 332, 226];
  c.rect(bx, by, bw, bh, 'k'); c.rect(bx + 1, by + 1, bw - 2, bh - 2, '#8a4f2c'); c.hline(bx + 1, by + 1, bw - 2, '#c98650'); c.vline(bx + 1, by + 1, bh - 2, '#c98650'); c.hline(bx + 1, by + bh - 2, bw - 2, '#5a3020'); c.vline(bx + bw - 2, by + 1, bh - 2, '#5a3020');
  for (const [x, w] of [[30, 40], [110, 26], [190, 52], [270, 30]]) { c.hline(x, by + 3, w, '#a86338'); c.hline(x + 9, by + bh - 4, w, '#6b3a22'); }
  for (const [x, y] of [[bx + 1, by + 1], [bx + bw - 6, by + 1], [bx + 1, by + bh - 6], [bx + bw - 6, by + bh - 6]]) { c.rect(x, y, 5, 5, '#5a3020'); c.px(x + 2, y + 2, 'o'); }
  c.rect(bx + 5, by + 5, bw - 10, bh - 10, 'k'); c.rect(bx + 6, by + 6, bw - 12, bh - 12, '#16352f'); c.rect(bx + 6, by + 6, bw - 12, 2, '#0e231f'); c.rect(bx + 6, by + 6, 2, bh - 12, '#0e231f');
  c.poly([60, 14, 270, 14, 318, 60, 14, 60], '#19403a'); c.poly([110, 14, 220, 14, 250, 38, 82, 38], '#1c463f');
  for (const [x, y, w] of [[238, 20, 74], [230, 22, 88], [242, 24, 60], [20, 206, 80], [26, 208, 96], [34, 210, 58], [180, 214, 120], [190, 216, 90]]) c.hline(x, y, w, '#1f4c44'); // where the sponge went
  // the ledge with chalk and sponge
  c.rect(bx + 16, by + bh, bw - 32, 7, 'k'); c.rect(bx + 17, by + bh, bw - 34, 4, '#a86338'); c.hline(bx + 17, by + bh, bw - 34, '#d99a62');
  for (const [x, w, col] of [[36, 10, 'W'], [52, 7, 'P'], [64, 9, 'Y'], [246, 6, 'y']]) { c.rect(x, by + bh - 3, w, 3, 'k'); c.hline(x, by + bh - 2, w - 1, col); }
  c.rect(276, by + bh - 7, 26, 7, 'k'); c.rect(277, by + bh - 6, 24, 3, '#d8c6a4'); c.rect(277, by + bh - 3, 24, 3, '#6b4233');
  // the brass light over it
  for (const x of [112, 228]) { c.rect(x - 1, -6, 5, 16, 'k'); c.rect(x, -6, 3, 15, '#a86338'); c.vline(x, -6, 15, '#d99a62'); }
  c.rect(92, -14, 160, 10, 'k'); c.rect(93, -13, 158, 6, '#c98650'); c.hline(93, -13, 158, '#f0c078'); c.hline(93, -8, 158, '#8a4f2c'); c.rect(96, -7, 152, 2, 'W');
  // pinned up beside the board: a pennant and a map of the city
  c.rect(362, 40, 46, 34, 'k'); c.rect(363, 41, 44, 32, '#d8c6a4'); c.rect(365, 43, 40, 28, '#1f364c'); for (const [x, h] of [[367, 12], [373, 18], [380, 9], [387, 21], [394, 14], [400, 8]]) { c.rect(x, 71 - h, 5, h, '#304e67'); c.px(x + 1, 73 - h, 'O'); c.px(x + 3, 75 - h, 'Y'); } c.circ(385, 41, 1, 'P');
  c.poly([424, 46, 470, 56, 424, 68], 'k'); c.poly([425, 48, 466, 56, 425, 66], 'q'); c.poly([425, 48, 466, 56, 425, 54], 'P'); c.rect(422, 42, 2, 30, '#a86338');
  // the desk, and on it the boxes of cards
  c.rect(346, 214, 214, 26, 'k'); c.rect(347, 215, 213, 5, '#c98650'); c.hline(347, 215, 213, '#f0c078'); c.rect(350, 221, 210, 18, '#6b3a22'); c.hline(350, 221, 210, '#3b2130'); for (const x of [384, 452, 520]) { c.rect(x, 225, 22, 9, '#5a3020'); c.hline(x, 225, 22, '#8a4f2c'); c.rect(x + 9, 229, 5, 2, 'O'); }
  const cards = (x, y, w, col, lit, tabs) => { for (const [dx, h, k] of tabs) { c.rect(x + dx, y - h, 10, h + 3, 'k'); c.rect(x + dx + 1, y - h + 1, 8, h + 2, 'W'); c.rect(x + dx + 1, y - h + 1, 8, 3, k); } c.rect(x, y, w, 215 - y, 'k'); c.rect(x + 1, y + 1, w - 2, 213 - y, col); c.hline(x + 1, y + 1, w - 2, lit); c.vline(x + 1, y + 1, 213 - y, lit); c.rect(x + w / 2 - 7, y + 7, 14, 6, 'k'); c.rect(x + w / 2 - 6, y + 8, 12, 4, 'W'); c.hline(x + w / 2 - 4, y + 10, 7, col); };
  cards(349, 193, 32, '#a32746', '#e0607a', [[3, 6, 'P'], [10, 9, 'Y'], [20, 7, 'y']]);
  cards(470, 197, 32, '#1f6f8f', 'y', [[2, 5, 'G'], [12, 8, 'P'], [20, 6, 'Y']]);
  cards(508, 190, 36, '#5c3340', '#9a5b5c', [[4, 6, 'G'], [16, 8, 'Y'], [24, 5, 'P']]);
}));
// A warning drawn in chalk, for the blackboard of the study hall: 18 x 16.
scene('title_forfun', { w: 18, h: 16 }, (c) => {
  for (let j = 0; j < 15; j += 1) { const half = Math.round(j * 0.56) + 0.5; for (const s of [-1, 1]) { const x = Math.round(8.5 + s * half); c.px(x, j, (j * 5 + s) % 7 ? 'y' : 'O'); c.px(x - s, j + (j < 13 ? 1 : 0), (j * 3) % 5 ? 'O' : 'o'); } }
  c.hline(0, 14, 18, 'y'); c.hline(1, 15, 15, 'O'); c.px(6, 14, 'O'); c.px(12, 14, 'O');
  c.rect(8, 5, 2, 5, 'Y'); c.rect(8, 11, 2, 2, 'Y');
});
scene('pv_decks', { w: 480, h: 270 }, stamp('title_decks', -80, -90));
