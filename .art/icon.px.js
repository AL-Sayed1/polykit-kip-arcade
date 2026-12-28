// The addon's icon: Kip as an arcade machine. 48 x 48, so it stays clear at the 40 to 56 pixels PolyKit shows it at.
// `node .art/build.js icon <claude-pxl folder>` draws it eight times as large into logo.png.
include('shared.px.js');
pal({
  k: '#1a0f24', // outline
  n: '#231548', N: '#38206b', m: '#5b2b86', M: '#8a3796', p: '#c2508f', P: '#ef7f86', // dusk
  a: '#6b2616', b: '#9c3d20', c: '#c8582b', d: '#ec7d3c', e: '#ffab66', f: '#ffdfb0', // Kip's shell
  g: '#26160c', G: '#4a2c10', y: '#ffc45c', Y: '#fff0c0', // his glass and face
  u: '#2c2450', U: '#43397a', v: '#6557a8', V: '#9a8be0', // the control panel
  r: '#d92f4b', R: '#ff6b78', w: '#fff6e8', s: '#b9b3d8', S: '#7a729e', t: '#35d0a5', T: '#a8ffe0',
});

/** A square with round corners, as [x, y, w]: each row's own width. */
const plate = (size, r) => Array.from({ length: size }, (_, y) => {
  const e = Math.min(y, size - 1 - y);
  const i = e >= r ? 0 : r - Math.round(Math.sqrt(r * r - (r - e - 0.5) ** 2));
  return [i, y, size - 2 * i];
});
const PLATE = plate(48, 11);
const inPlate = (x, y) => Boolean(PLATE[y]) && x >= PLATE[y][0] && x < PLATE[y][0] + PLATE[y][2];

sprite('icon', { w: 48, h: 48 }, clip(inPlate,
  // dusk behind an arcade: bands of colour, a low sun behind him and a few stars
  grad(0, 0, 48, 48, 'nNmMpP', 'v', 0.35),
  (c) => { for (const [x, y, k] of [[6, 9, 'w'], [41, 7, 'w'], [37, 12, 's'], [11, 4, 's'], [30, 3, 's'], [44, 17, 's'], [3, 19, 's']]) c.px(x, y, k); },
  // antennas, each with a bright tip
  line(19, 9, 14, 3, 'k', 3), line(28, 9, 33, 3, 'k', 3),
  line(19, 9, 14, 3, 's'), line(28, 9, 33, 3, 's'),
  (c) => { for (const x of [13, 33]) { c.rect(x - 1, 1, 4, 4, 'k'); c.rect(x, 2, 2, 2, 'y'); c.px(x, 2, 'Y'); } },
  // his box
  (c) => {
    rr(c, 5, 8, 38, 26, 7, 'k');
    rr(c, 6, 9, 36, 24, 6, 'b');
    rr(c, 6, 9, 36, 22, 6, 'c');
    rr(c, 6, 9, 35, 20, 6, 'd');
    c.hline(12, 9, 22, 'e'); c.hline(10, 10, 4, 'e'); c.hline(14, 9, 10, 'f'); c.vline(6, 15, 9, 'e');
    // glass, with light on it
    rr(c, 9, 12, 24, 17, 5, 'k');
    rr(c, 10, 13, 22, 15, 4, 'g');
    c.hline(13, 14, 5, 'G'); c.px(12, 15, 'G');
    // his face: happy eyes and a wide smile
    for (const x of [14, 24]) { c.rect(x, 16, 4, 5, 'y'); c.rect(x, 16, 2, 1, 'Y'); c.px(x, 17, 'Y'); }
    c.hline(16, 24, 10, 'y'); c.hline(17, 25, 8, 'y'); c.rect(14, 23, 2, 1, 'y'); c.rect(26, 23, 2, 1, 'y'); c.hline(17, 24, 3, 'Y');
    // dial and speaker
    c.circ(37, 16, 3, 'k'); c.circ(37, 16, 2, 's'); c.px(36, 15, 'w'); c.vline(37, 14, 2, 'k');
    for (const y of [22, 24, 26]) c.hline(35, y, 5, 'a');
  },
  // the control panel in front of him
  poly([5, 33, 43, 33, 48, 40, 0, 40], 'k'),
  poly([6, 34, 42, 34, 46, 39, 2, 39], 'v'),
  hline(8, 34, 32, 'V'),
  rect(0, 39, 48, 9, 'k'), rect(0, 40, 48, 8, 'U'), hline(0, 40, 48, 'v'), rect(0, 45, 48, 3, 'u'),
  // a stripe of lights along its front
  (c) => { for (let i = 0; i < 9; i += 1) c.rect(7 + i * 4, 42, 2, 2, i % 2 ? 'y' : 'P'); },
  // joystick
  hline(8, 37, 7, 'k'), hline(9, 36, 5, 'k'), rect(10, 33, 3, 4, 'k'), rect(11, 33, 1, 4, 's'),
  circ(11, 31, 4, 'k'), circ(11, 31, 3, 'r'), rect(9, 29, 2, 2, 'R'), px(9, 29, 'w'),
  // two buttons
  (c) => {
    for (const [x, lo, hi] of [[22, 't', 'T'], [32, 'y', 'Y']]) {
      rr(c, x, 34, 8, 5, 2, 'k'); rr(c, x + 1, 34, 6, 4, 2, 'k'); rr(c, x + 1, 35, 6, 3, 1, lo); c.hline(x + 2, 35, 3, hi);
    }
  },
), glow('yY', { r: 5, strength: 0.22, where: [10, 13, 22, 15] }));
