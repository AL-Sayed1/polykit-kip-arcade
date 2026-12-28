// Kiplings: the eight things to play with, what a digger may turn up, the curtains, and the marks for what a Kipling feels.
// Every strip has its states side by side; their sizes are in arcade/kiplings/roomView.js.
pal(NEST);

/** A strip of n cells, each painted on its own and outlined. */
function strip(name, n, w, h, paint) {
  for (let i = 0; i < n; i += 1) sprite(`_${name}${i}`, { w: w - 2, h: h - 2, outline: 'k' }, (c) => paint(c, i));
  sprite(`kiplings_${name}`, { w: n * w, h }, ...Array.from({ length: n }, (_, i) => stamp(`_${name}${i}`, i * w, 0)));
}

// ---------------------------------------------------------------- the lamp: off, on
strip('lamp', 2, 22, 32, (c, on) => {
  c.rect(4, 27, 12, 2, 'j'); c.hline(4, 27, 12, 'm'); c.hline(3, 29, 14, 'i'); c.rect(9, 18, 2, 9, 'l'); c.vline(9, 18, 9, 'n');
  c.circ(10, 22, 2, 'l'); c.px(9, 21, 'n'); c.px(10, 23, 'j'); c.px(11, 22, 'j');
  c.poly([6, 2, 14, 2, 20, 15, 0, 15], on ? 'O' : 'x'); c.poly([6, 2, 9, 2, 5, 15, 0, 15], on ? 'Y' : 'X'); c.poly([13, 2, 14, 2, 20, 15, 16, 15], on ? 'o' : 'R');
  c.rect(0, 15, 20, 2, on ? 'w' : 'R'); c.rect(7, 0, 6, 2, 'l'); c.hline(7, 0, 6, 'n');
  for (const [x, y] of [[4, 11], [9, 7], [14, 11], [10, 12]]) { c.px(x, y, on ? 'w' : 'w'); }
  c.vline(16, 17, 5, 'z'); c.px(16, 22, 'O'); // its cord
});
// ---------------------------------------------------------------- the bell: still, swung left, swung right
strip('bell', 3, 20, 20, (c, i) => {
  // a hand bell with a turned handle; it swings from the top, the clapper hangs back
  const BODY = [2.6, 3.6, 4.2, 4.6, 4.9, 5.2, 5.6, 6.2, 7.2]; const s = [0, 0.2, -0.2][i]; const G = KT.M.gold;
  KT.field(c, 18, 18, KT.turned(8.5, 2, s, (x, y) => {
    const d = x - 8.5; if (Math.hypot(d, y - 1.4) < 1.9) return d < 0 && y < 1.6 ? 'n' : 'l'; if (y < 5 && Math.abs(d) < 1.1) return d < 0 ? 'm' : 'j';
    const h = BODY[Math.round(y) - 5]; if (h && Math.abs(d) <= h) return Math.round(y) === 5 ? G[3] : d < -h * 0.45 && d > -h * 0.75 ? 'W' : KT.tone(G, 0.62 - (d / h) * 0.42);
    if (y >= 13.5 && y < 15.5 && Math.abs(d) <= 7.8) return y < 14.5 ? (d < 1 ? 'Y' : 'O') : d < 1 ? 'o' : G[0];
    return Math.hypot(d + s * 14, y - 16) < 1.7 ? (d + s * 14 < 0 ? 'l' : 'j') : null;
  }));
});
// ---------------------------------------------------------------- shiny small things: three marbles, then what lies in the earth
strip('shiny', 6, 11, 11, (c, i) => {
  if (i < 3) {
    const [deep, main, lit, twist] = [['b', 'B', 'c', 'w'], ['R', 'x', 'X', 'O'], ['a', 'A', 'C', 'y']][i];
    c.circ(4, 4, 4, deep); c.circ(4, 4, 3, main); c.line(2, 6, 6, 2, twist); c.line(3, 6, 6, 4, lit); c.px(2, 2, 'W'); c.px(3, 2, 'W'); c.px(2, 3, 'W');
  } else if (i === 3) { // a key
    c.ring(2, 4, 2, 'O'); c.px(1, 2, 'Y'); c.px(0, 4, 'Y'); c.hline(5, 4, 4, 'O'); c.px(6, 5, 'o'); c.px(8, 5, 'o'); c.px(8, 6, 'o');
  } else if (i === 4) { // a bottle cap
    c.circ(4, 4, 4, 'D'); for (let a = 0; a < 8; a += 1) c.px(Math.round(4 + Math.cos((a / 8) * TAU) * 4), Math.round(4 + Math.sin((a / 8) * TAU) * 4), 'd'); c.circ(4, 4, 2, 'x'); c.px(3, 3, 'X'); c.px(1, 3, 'f'); c.px(2, 2, 'f'); c.px(3, 1, 'f');
  } else { // a button
    c.circ(4, 4, 4, 'e'); c.circ(4, 4, 3, 'E'); c.circ(4, 4, 2, 'e'); for (const [x, y] of [[3, 3], [5, 3], [3, 5], [5, 5]]) c.px(x, y, 'k'); c.px(1, 3, 'w'); c.px(2, 2, 'w');
  }
});
// ---------------------------------------------------------------- the cushion: plump, sat on, dug out
strip('cushion', 3, 36, 18, (c, i) => {
  // stuffed and drawn in at the corners; a hollow where somebody sits; and the hole somebody dug
  const top = (x) => { const u = Math.abs(x - 16.5) / 16.5; return Math.round([2.4 + u ** 6 * 4 + u * u * 1.2, 9 - Math.sin(Math.min(1, u * 1.15) * Math.PI) * 2.4, 8 - Math.sin(Math.min(1, u * 1.1) * Math.PI) * 1.6][i]); };
  const end = (x) => { const u = Math.abs(x - 16.5) / 16.5; return Math.round(15.4 - u ** 6 * 2.6); };
  for (let x = 2; x < 32; x += 1) for (let y = top(x); y <= end(x); y += 1) { const v = (y - top(x)) / (end(x) - top(x)); const k = 0.86 - v * 0.62 - Math.max(0, (x - 20) / 13) * 0.24; c.px(x, y, v < 0.01 && x < 24 ? KT.M.red[4] : KT.tone(KT.M.red, k)); }
  const seam = (x) => Math.round((top(x) + end(x)) / 2 + 2 - (Math.abs(x - 16.5) / 16.5) ** 4); for (let x = 2; x < 32; x += 1) { const y = seam(x); c.px(x, y, x < 22 ? 'O' : 'o'); c.px(x, y + 1, KT.M.red[1]); }
  // the folds that run to the corners
  if (i < 2) { for (const [x, d] of [[4, 1], [29, -1]]) { c.line(x, seam(x) - 1, x + d * 4, seam(x) - 3, KT.M.red[1]); } }
  for (const [x, d] of [[0, 1], [31, -1]]) { const y = seam(16) - 1; c.rect(x, y, 3, 2, 'O'); c.px(x, y, 'Y'); c.rect(d > 0 ? 0 : 32, y + 2, 2, 3, 'o'); c.px(d > 0 ? 0 : 32, y + 2, 'O'); }
  if (i === 2) { KT.oval(c, 16.5, 8.4, 8.5, 2, 'h'); KT.rows(c, 7, 3, ['.....wW....WWw......', '..Ww.wWWw.WWWWw.wW..', '.wWWWWWWWWWWWWWWWWw.', '..zwWwzWWWwzwWWwz...', '....zz..zwz..zz.....']); }
});
// ---------------------------------------------------------------- the radio: off, and two moments of playing
strip('radio', 3, 32, 25, (c, i) => {
  c.line(23, 5, 28, 0, 'D'); c.px(28, 0, i ? 'X' : 'f');
  rr(c, 0, 5, 30, 17, 3, 'a'); rr(c, 0, 5, 29, 15, 3, 'A'); c.hline(3, 5, 23, 'C'); c.rect(2, 20, 26, 2, 'a'); c.rect(3, 22, 3, 1, 'j'); c.rect(24, 22, 3, 1, 'j');
  c.circ(9, 13, 6, 'k'); c.circ(9, 13, 5, 'K'); for (const r of i === 1 ? [4, 2] : i === 2 ? [3] : [4, 2]) c.ring(9, 13, r, i ? 'O' : 'd'); c.px(9, 13, i ? 'Y' : 'D');
  c.rect(17, 8, 10, 6, 'k'); c.rect(18, 9, 8, 4, i ? 'Y' : '3'); for (const x of [19, 21, 23]) c.vline(x, 9, 2, i ? 'o' : '1'); c.vline(i === 2 ? 23 : 21, 9, 4, i ? 'x' : 'R');
  for (const [x, col] of [[18, 'w'], [22, 'O'], [26, 'X']]) { c.circ(x, 17, 1, 'k'); c.px(x, 17, col); c.px(x, 16, col); }
});
// ---------------------------------------------------------------- the ball, at four turns
strip('ball', 4, 18, 18, (c, i) => {
  c.circ(7.5, 7.5, 7.5, 'B'); c.circ(7, 7, 6, 'c');
  const a = (i / 4) * (TAU / 2);
  for (let y = 0; y < 16; y += 1) for (let x = 0; x < 16; x += 1) {
    if (!c.key(x, y) || c.key(x, y) === '.') continue;
    const [dx, dy] = [x - 7.5, y - 7.5]; const u = dx * Math.cos(a) + dy * Math.sin(a); const v = -dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.hypot(dx, dy) > 7.9) continue;
    if (Math.abs(v) < 2.2) c.px(x, y, dx + dy > 4 ? 'z' : 'w'); else if (v < -2.2) c.px(x, y, dx + dy > 5 ? 'R' : dx + dy < -7 ? 'X' : 'x'); else c.px(x, y, dx + dy > 5 ? 'b' : 'B');
    if (Math.hypot(u, v) < 2.6) c.px(x, y, 'O');
  }
  c.hline(4, 2, 3, 'W'); c.px(3, 3, 'W'); c.px(3, 4, 'W');
});
// ---------------------------------------------------------------- the biscuit tin: shut, open; and a biscuit in three stages
strip('tin', 2, 24, 25, (c, i) => {
  rr(c, 1, 8, 20, 15, 2, 'B'); c.rect(1, 9, 5, 12, 'c'); c.rect(17, 9, 4, 13, 'b'); c.hline(3, 22, 16, 'b');
  c.rect(1, 12, 20, 6, 'w'); c.rect(17, 12, 4, 6, 'z'); for (const x of [2, 9, 15]) KT.rows(c, x, 13, ['Xx.xx', 'xxxxx', '.xxx.', '..x..'], {});
  if (!i) { rr(c, 0, 4, 22, 5, 2, 'x'); c.hline(2, 4, 16, 'X'); c.rect(0, 7, 22, 2, 'R'); c.rect(9, 1, 4, 3, 'O'); c.hline(9, 1, 3, 'Y'); } else {
    c.ellipse(10.5, 8, 9.5, 2, 'k'); for (const [x, y] of [[4, 5], [9, 4], [13, 5]]) { c.circ(x, y, 2, 'm'); c.px(x - 1, y - 1, 'n'); c.px(x + 1, y, 'j'); }
    c.poly([15, 0, 21, 3, 20, 8, 17, 7], 'R'); c.line(15, 0, 20, 3, 'X'); c.line(16, 2, 19, 6, 'x');
  }
});
strip('biscuit', 3, 12, 11, (c, i) => {
  // round, with chocolate in it; a bite from the right each time
  const bites = [[], [[9.4, 1.6, 3.1], [9.8, 5, 2]], [[9.4, 1.6, 3.1], [9.6, 6, 3.6], [5.4, 0.4, 2.8], [6, 8.8, 1.8]]][i];
  KT.form(c, [0, 0, 9, 8], (x, y) => KT.inOval(4.5, 4, 4.7, 4.4)(x, y) && bites.every(([a, b, r]) => Math.hypot(x - a, y - b) > r), (x, y) => KT.tone(['#8f5a34', '#b97a45', 'm', 'n', '#f7d9a8'], 0.85 - (x + y) * 0.055));
  for (const [x, y] of [[2, 2], [5, 1], [6, 4], [3, 5], [5, 7]]) if (c.is(x, y, '*')) { c.px(x, y, 'i'); if (c.is(x + 1, y, '*')) c.px(x + 1, y, 'j'); }
});
// ---------------------------------------------------------------- the box: open side towards us, flaps up; and the same one looked into
strip('box', 2, 42, 34, (c, i) => {
  c.poly([2, 8, 8, 2, 16, 5, 14, 8], 'm'); c.poly([26, 8, 24, 5, 32, 1, 38, 8], 'm'); c.line(2, 7, 8, 2, 'n'); c.line(32, 1, 37, 7, 'n');
  c.rect(1, 8, 38, 24, 'l'); c.rect(1, 8, 38, 2, 'n'); c.vline(1, 8, 24, 'm'); c.vline(38, 9, 23, 'j'); c.hline(1, 31, 38, 'j');
  KT.rows(c, 4, 13, ['...j...', '..jjj..', '.jjjjj.', '...j...', '...j...', '.......', 'jjjjjjj']); // this side up
  c.rect(17, 8, 6, 24, 'z'); c.vline(17, 8, 24, 'w'); c.vline(22, 8, 24, 'Z');
  c.ellipse(20, 32, 11, 13, 'k', false); c.rect(9, 32, 24, 1, 'k'); c.ellipse(20, 32, 10, 12, 'K');
  if (i) for (const x of [16, 22]) KT.rows(c, x, 24, ['.W.', 'WkW', 'WkW', '.w.']);
  // the label: two lines of address and a stamp
  c.rect(27, 13, 10, 7, 'w'); c.hline(27, 19, 10, 'z'); c.hline(28, 15, 3, 'D'); c.hline(28, 17, 5, 'D'); c.rect(33, 14, 3, 3, 'x'); c.px(33, 14, 'X');
});
// ---------------------------------------------------------------- the curtains: open, half shut, shut. A rod with rings above the window
strip('curtains', 3, 114, 98, (c, i) => {
  const P = ['#5a2d58', '#7d3f73', 'e', '#c274a8', 'E']; const wide = [17, 32, 52][i]; const folds = [2.5, 4, 6][i];
  c.rect(4, 3, 104, 3, 'l'); c.hline(4, 3, 104, 'n'); c.hline(4, 5, 104, 'j'); for (const x of [2, 109]) { c.circ(x, 4, 2, 'O'); c.px(x - 1, 3, 'Y'); }
  for (const side of [0, 1]) for (let y = 5; y < 91; y += 1) {
    // drawn back, each hangs from the rod to its cord and falls open again below it
    const w = i ? wide : Math.round(y < 58 ? 8 + 9 * Math.cos(((y - 5) / 53) * 1.57) ** 0.8 : 8 + 7 * Math.sin(Math.min(1, (y - 58) / 24) * 1.57));
    for (let x = 0; x < w; x += 1) {
      const u = (x + 0.5) / w; const wave = Math.cos(u * folds * TAU + 0.6); if (y > 88 + wave * 1.4) continue; const X = side ? 107 - x : 4 + x;
      const k = 0.5 + wave * 0.42 * Math.min(1, (y - 2) / 14) - (y < 9 ? 0.25 : 0) + (side ? -0.05 : 0.05); const hem = y > 81 && y < 85;
      c.px(X, y, hem ? (wave > 0.2 ? 'Y' : wave > -0.6 ? 'O' : 'o') : KT.tone(P, k));
    }
  }
  // the rings on the rod, one to a fold
  for (const side of [0, 1]) for (let f = 0; f < folds; f += 1) { const x = Math.round(((f + 0.45) / folds) * wide); const X = side ? 107 - x : 4 + x; c.rect(X, 3, 2, 4, 'O'); c.px(X, 3, 'Y'); c.px(X + 1, 6, 'o'); }
  if (i === 0) for (const x of [3, 100]) { c.rect(x, 56, 9, 4, 'O'); c.hline(x, 56, 9, 'Y'); c.hline(x, 59, 9, 'o'); c.rect(x + (x < 9 ? 1 : 6), 60, 2, 4, 'O'); c.vline(x + (x < 9 ? 2 : 7), 60, 4, 'o'); }
});
// ---------------------------------------------------------------- what a Kipling feels, over its head: 11 x 11 each
const FEELINGS = {
  heart: ['..xx.xx..', '.xXxxxxx.', '.xXxxxxx.', '.xxxxxxR.', '..xxxxR..', '...xxR...', '....R....'],
  bang: ['...OOO...', '...OOO...', '...OOO...', '...OOo...', '....o....', '.........', '...OOo...'],
  quest: ['..cccc...', '.cc..cc..', '.....cc..', '....cc...', '...cc....', '.........', '...cc....'],
  sleep: ['cccc.....', '..cc.....', '.cc......', 'cccc.CCC.', '.......C.', '......C..', '.....CCC.'],
  note: ['...AAAA..', '...A..A..', '...A..A..', '...A..A..', '.AAA.AAA.', '.AAA.AAA.', '..A...A..'],
  sweat: ['....c....', '...cc....', '...ccc...', '..cCccc..', '..cCccc..', '..ccccc..', '...ccc...'],
  cross: ['...ff....', '.ffWff.f.', 'fffffffff', 'DfDDfDDfD', '...YY....', '..YYY....', '...Y.....'],
  star: ['....O....', '....O....', '.OOOYOOO.', '..OYYYo..', '..OOYOo..', '.OOo.OOo.', '.Oo...oo.'],
  dots: ['.........', '.........', '.ww.ww.ww', '.ww.ww.ww', '.zz.zz.zz', '.........', '.........'],
  food: ['...mmm...', '..mnnnm..', '.mninnjm.', '.mnnnnnm.', '.mjnninm.', '..mnnnm..', '...mmm...'],
  shine: ['....Y....', '....Y....', '...YWY...', '.YYWWWYY.', '...YWY...', '....Y....', '....Y....'],
};
strip('feelings', Object.keys(FEELINGS).length, 11, 11, (c, i) => Object.values(FEELINGS)[i].forEach((row, y) => [...row].forEach((key, x) => { if (key !== '.') c.px(x, y + 1, key); })));
// ---------------------------------------------------------------- the hand: open, stroking, holding
const HANDS = [
  ['.....ww......', '..ww.wz.ww...', '..wz.wz.wz...', '..wz.wz.wz.ww', '..wz.wz.wz.wz', '..wwwwwwwwwwz', 'ww.wwwwwwwwwz', 'wwwwwwwwwwwwz', '.wwwwwwwwwwz.', '..wwwwwwwwwz.', '...wwwwwwwz..', '...wwwwwwzz..', '....wwwwww...'],
  ['.............', '.............', '.............', '...ww.ww.....', '..wwzwwzww...', '.wwzwwzwwzww.', '.wwwwwwwwwwwz', 'wwwwwwwwwwwwz', 'wwwwwwwwwwwwz', '.zwwwwwwwwwz.', '...wwwwwwwz..', '....wwwwwz...', '.............'],
  ['.............', '.............', '.............', '.............', '...ww.ww.ww..', '..wwwwwwwwwz.', '..wzwwzwwzwwz', '.wwzwwzwwzwwz', '.wwwwwwwwwwwz', '.wwwwwwwwwwz.', '..wwwwwwwwwz.', '...wwwwwwwz..', '....wwwwww...'],
];
strip('hand', 3, 15, 15, (c, i) => HANDS[i].forEach((row, y) => [...row].forEach((key, x) => { if (key !== '.') c.px(x, y, key); })));
// ---------------------------------------------------------------- sun and moon on the floor, laid over the room when the curtains are open
scene('kiplings_beam', { w: 200, h: 120 }, (c) => {
  for (let y = 0; y < 120; y += 1) for (let x = 0; x < 200; x += 1) {
    const u = y / 120; const left = 10 + u * 34; const right = 70 + u * 92;
    if (x < left || x > right) continue;
    const bar = Math.abs((x - left) / (right - left) - 0.48) < 0.035;
    const edge = Math.min(x - left, right - x);
    const v = (bar ? 0.12 : 0.62) * (1 - u * 0.35) * Math.min(1, edge / 7);
    if ((BAYER[y & 3][x & 3] + 0.5) / 16 < v) c.px(x, y, 'w');
  }
});
