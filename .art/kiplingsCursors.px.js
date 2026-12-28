// Kiplings: the mouse where it is not the open hand of kiplingsThings.px.js. Same cream, same dark line, light from the upper left.
// Five cells of 15 x 15. The pixel that points, in its cell: arrow 1, 1; finger 5, 1, and pressed too, so that it goes down under a mouse that stays; text 7, 7; cross 7, 7.
pal(NEST);

// Rows of 13 keys: the dark line round them takes one pixel on every side.
const CURSORS = [
  // the arrow, with an amber tail
  ['w............', 'www..........', 'wwww.........', 'wwwww........', 'wwwwww.......', 'wwwwwww......', 'wwwwwwww.....', 'wwwwwwwzz....', 'wwwwOOo......', 'wwzzOOo......', 'wz..OOOo.....', '.....OOo.....', '.....ooo.....'],
  // a finger that points; then pushed down, for the click
  ['....ww.......', '....wz.......', '....wz.......', '....wz.......', '....wz.ww.ww.', '....wwwwwwwwz', 'ww.wwwzwwzwwz', 'wwwwwwzwwzwwz', '.wwwwwwwwwwwz', '..wwwwwwwwwz.', '...wwwwwwzz..', '....wwwwww...', '.............'],
  ['.............', '.............', '....ww.......', '....wz.......', '....wz.......', '....wz.ww.ww.', '....wwwwwwwwz', 'ww.wwwzwwzwwz', 'wwwwwwzwwzwwz', '.wwwwwwwwwwwz', '..wwwwwwwwwz.', '...wwwwwwzz..', '....wwwwww...'],
  // text
  ['...OOw.wOo...', '.....wwz.....', '......w......', '......w......', '......w......', '......w......', '......w......', '......w......', '......w......', '......w......', '......w......', '.....wwz.....', '...Oow.zoo...'],
  // a ring to aim with
  ['......O......', '......o......', '....wwwww....', '...ww...wz...', '..ww.....wz..', '..w.......z..', 'Oow.......zOo', '..w.......z..', '..ww.....wz..', '...wz...zz...', '....zzzzz....', '......O......', '......o......'],
];
strip('cursors', CURSORS.length, 15, 15, (c, i) => CURSORS[i].forEach((row, y) => [...row].forEach((key, x) => { if (key !== '.') c.px(x, y, key); })));
