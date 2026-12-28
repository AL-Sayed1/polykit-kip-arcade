// Kiplings: what the screens round the rooms are painted with. The carved boards and planks, the sheets of paper, the small signs,
// the dial, the large egg, the faces from close by, and the six rooms seen from far away.
// Cell sizes are the ones in arcade/kiplings/pieces.js. A picture "in nine pieces" keeps its corners; its edges and its middle repeat.
pal(NEST);
(() => {
const { egg, bare, tone: shade, ball, tube, inOval, inBox, inShape, form, oval, turned, field, limb, rows, cells, puffs, M } = KT;
/** A strip of small signs of w x h, each in rows of keys from x, y on, with a dark line round it (which takes one pixel on every side). */
const strip = (name, w, h, list, line = 'k') => { list.forEach((s, i) => sprite(`_sg_${name}${i}`, { w: w - 2, h: h - 2, outline: line }, (c) => rows(c, s[0] - 1, s[1] - 1, s[2], s[3]))); sprite(`kiplings_${name}`, { w: w * list.length, h }, ...list.map((_, i) => stamp(`_sg_${name}${i}`, i * w, 0))); };

// ---------------------------------------------------------------- boards, planks, paper
/** Where a box with cut corners lies, as rings: 0 is its outermost pixel. */
const ring = (x, y, w, h, cut) => { const d = Math.min(x, y, w - 1 - x, h - 1 - y); const corner = Math.min(x + y, w - 1 - x + y, x + h - 1 - y, w - 1 - x + h - 1 - y) - cut; return Math.min(d, corner); };
sprite('kiplings_panel', { w: 48, h: 48 }, (c) => {
  const lit = ['k', 'n', 'm', 'l', 'l', 'j', 'k']; const low = ['k', 'i', 'j', 'l', 'l', 'm', 'k'];
  field(c, 48, 48, (x, y) => {
    const d = ring(x, y, 48, 48, 2); if (d < 0) return null;
    if (d < 7) { const under = Math.min(47 - x, 47 - y) < Math.min(x, y); return (under ? low : lit)[d]; }
    if (y === 7 || x === 7) return '#361c1f'; if (y === 8) return '#40252'+'6';
    return (y - 16) % 16 === 15 ? '#42262a' : (y - 16) % 16 === 0 && y > 9 ? '#4f3031' : '#4a2b2c';
  });
  // a groove along the frame, and the grain of the boards, one dash in every piece so that it repeats well
  for (const y of [3, 44]) { c.hline(10, y, 28, 'j'); c.hline(10, y + 1, 28, 'm'); } for (const x of [3, 44]) { c.vline(x, 10, 28, 'j'); c.vline(x + 1, 10, 28, 'm'); }
  c.hline(20, 24, 6, '#442729'); c.hline(27, 21, 3, '#442729');
  // a block on every corner, held by a brass nail
  for (const [bx, by] of [[0, 0], [38, 0], [0, 38], [38, 38]]) {
    form(c, [bx, by, bx + 9, by + 9], inBox(bx, by, 10, 10, 2.4), 'k'); form(c, [bx, by, bx + 9, by + 9], inBox(bx + 1, by + 1, 8, 8, 1.6), (x, y) => { const [i, j] = [x - bx, y - by]; return i === 8 || j === 8 ? 'j' : i === 1 || j === 1 ? 'n' : 'm'; });
    rows(c, bx + 2, by + 2, ['.jjjj.', 'jjYOjj', 'jYOOol', 'jOOooj', 'jjoojl', '.jllj.']);
  }
});
const plank = (c, x0, [edge, top, lit, body, low, foot, grain], rim) => {
  field(c, 24, 24, (x, y) => { const d = ring(x, y, 24, 24, 1); if (d < 0) return null; if (d === 0) return edge; if (rim && d === 1) return y === 1 || (x === 1 && y < 20) ? rim[0] : y === 22 ? rim[2] : rim[1]; const [a, b] = rim ? [2, 3] : [1, 2]; if (y === a) return top; if (y === 23 - a) return foot; if (y === 23 - b) return low; if (x === a) return lit; if (x === 23 - a) return low; if (y === b && !rim) return lit; return body; });
  for (const [x, y, l] of [[6, 9, 5], [12, 14, 6]]) c.hline(x, y, l, grain);
};
['', 1, 2].forEach((_, i) => sprite(`_plank${i}`, { w: 24, h: 24 }, (c) => plank(c, 0, [['k', 'n', 'm', '#84503a', '#5d3430', 'i', '#784734'], ['k', '#f0c98c', 'm', '#a5663f', '#7d4634', '#6a3a30', '#975b39'], ['#22161c', '#6d4a42', '#644239', '#553734', '#4a2f2e', '#3d2628', '#4d3130']][i], i === 1 ? ['Y', 'O', '#c97a30'] : null)));
sprite('kiplings_plank', { w: 72, h: 24 }, ...[0, 1, 2].map((i) => stamp(`_plank${i}`, i * 24, 0)));
sprite('kiplings_well', { w: 32, h: 16 }, (c) => {
  for (const i of [0, 1]) for (let y = 0; y < 16; y += 1) for (let x = 0; x < 16; x += 1) {
    const d = ring(x, y, 16, 16, 1); if (d < 0) continue; const under = Math.min(15 - x, 15 - y) < Math.min(x, y);
    const k = i ? (d === 0 ? 'k' : d === 1 ? (under ? '#d98a34' : 'O') : d === 2 && !under ? '#241318' : '#3b2127') : d === 0 ? (under ? '#76483a' : '#1c1015') : d === 1 ? (under ? '#3a2126' : '#22121a') : d === 2 && !under ? '#291820' : '#301b22';
    c.px(i * 16 + x, y, k);
  }
  c.px(17, 1, 'Y'); c.px(18, 1, 'Y'); c.px(17, 2, 'Y');
});
sprite('kiplings_paper', { w: 32, h: 32 }, (c) => {
  const [low, mid, lit] = ['#d8bd8c', '#f0ddb4', '#fbeecd'];
  field(c, 32, 32, (x, y) => { // the lower right corner has come loose and curls up
    const d = Math.min(x, y, 31 - x, 31 - y); const curl = x + y - 55; if (curl > 1) return null; if (d === 0) return curl > 1 ? null : '#5a3a2c'; if (curl === 1) return '#5a3a2c';
    if (curl >= -4 && x > 25 && y > 25) return curl === -4 ? '#a98a60' : curl === 0 ? '#fff6e0' : '#e6cf9f';
    return y === 1 || x === 1 ? lit : y === 30 || x === 30 ? low : mid;
  });
  for (const x of [1, 27]) { rows(c, x, 1, ['.kk.', 'kXxk', 'kxRk', '.kk.']); c.px(x + 1, 2, '#ffb09a'); }
});

// ---------------------------------------------------------------- small signs
strip('icons', 13, 13, [
  [1, 1, ['....XXXXXXx', '..kkkkkkkxx', '..cccccBkxx', 'kkkkkkkBkxx', 'wwwwwwkBkxx', 'wWWWWwkBkxx', 'wWoOWwkBkx.', 'wWOoWwkBk..', 'wWWWWwkk...', 'wwwwwzk....', 'zzzzzz.....']], // three cards
  [1, 1, ['...OOOOO...', '..OYYYYYO..', '.OYYjYjYYO.', 'OYjYYYYYjYo', 'OYjYjjjYjYo', 'OYYjjjjjYYo', 'OYYjjjjjYOo', 'OYYYjjjYYOo', '.OYYYYYYOo.', '..oOOOOOo..', '...ooooo...']], // a bit: a brass coin with a paw
  [1, 1, ['.nnnnnnnnm.', '.mlllllllj.', '...XXxxR...', '..XXXxxRR..', '..xxxRRRR..', '..XXXxxRR..', '..xxxRRRR..', '..XXXxxRRx.', '...xxRRR..x', '.nnnnnnnm.x', '.mllllllj.X']], // thread
  [1, 1, ['.....c.....', '.....C.....', '....cWc....', '....CWC....', '..cCWWWCc..', 'cCWWWWWWWCc', '..cCWWWCc..', '....CWC....', '....cWc....', '.....C.....', '.....c.....']], // a spark
  [1, 1, ['nnnnnnnnnnm', 'njjjjjjjjjl', 'njwxwjcccjl', 'njwwwjcccjl', 'njwZwjcBcjl', 'njwwwjjjjjl', 'njjjjYxYYjl', 'njEEjYYYYjl', 'njEEjjjjjjl', 'mllllllllll', '.jl.....jl.']], // the notice board
  [1, 1, ['.xxwwxxwwx.', 'Xxxwwxxwwxx', 'XxwwwxxwwwR', 'xxwwwxxwwwR', 'RRzzzRRzzzR', '.m.......l.', '.m..OGO..l.', '.m.XGOxg.l.', 'nnnnnnnnnnm', 'mlljlllljll', '.lljlllljl.']], // the shop
  [1, 1, ['nnnnnnnnnnm', 'nmmmmmmmmmj', 'nmnljjjjjmj', 'nmmnljjjjmj', 'nmlmnljjjmj', 'nmjlmnljjmj', 'nmjjlmnljmj', 'nmjjjlmnlmj', 'nmjjjjlmnmj', 'nmmmmmmmmmj', 'mjjjjjjjjjj']], // a crate
  [1, 1, ['....www....', '...WWwww...', '..WWwwwwz..', '..WwwXXwz..', '.WwwwXXwwz.', '.wXwwwwwwz.', '.wXXwwwwzz.', '.wwwwwXXzz.', '.zwwwwXzzZ.', '..zzwwzzZ..', '...zzzzZ...']], // an egg
  [1, 1, ['...XXXxx...', '.XXxOOOxxx.', '.XxOYYYOxR.', 'XxOYYYYYOxR', 'XxOYYYYOoxR', 'xxOOYYOooxR', '.xxOOOooRR.', '..xxxxxRR..', '..XxRkXxR..', '.XxR...XxR.', '.xR.....xR.']], // a rosette
  [1, 1, ['wwwwwwwwwww', 'wcccccccccz', 'wcccccOYccz', 'wcccccOOccz', 'wccgcccccgz', 'wcgGgccgGGz', 'wgGGGggGGGz', 'wVgggVggggz', 'wwwwwwwwwwz', 'wwwwwwwwwwz', 'zzzzzzzzzzz']], // a photo
  [1, 2, ['wwwwwwwwwww', 'wZwwwwwwwZw', 'wwZwwwwwZww', 'wwwZwwwZwww', 'wwwwxXxwwwz', 'wwwZxxxZwwz', 'wwZwwxwwZwz', 'wZwwwwwwwZz', 'zzzzzzzzzzz']], // a letter
  [1, 2, ['wwwwwwwwwww', 'wwwwwZwXXxw', 'wBBBwZwXWxz', 'wwwwwZwxxxz', 'wBBBwZwwwwz', 'wwwwwZwBBBz', 'wBBwwZwwwwz', 'wwwwwZwBBwz', 'zzzzzzzzzzz']], // a postcard, seen from behind
  [1, 1, ['.....Y.....', '....YYO....', '....YYO....', 'YYYYYYOOOOo', '.YYYYYOOOo.', '..YYYYOOo..', '..YYYOOOo..', '..YYOOOOo..', '.YYOo.oOOo.', '.Oo.....oo.']], // a star
  [1, 1, ['...ffffD...', '..fD...Dd..', '..fD...Dd..', '..fD...Dd..', '.YOOOOOOOo.', '.YOOOOOOOo.', '.OOOkkkOOo.', '.OOOkkkOOo.', '.OOOOkOOOo.', '.OOOOOOOoo.', '.ooooooooo.']], // a padlock
  [1, 1, ['.........nm', '........nml', '.......nml.', '......nml..', '.....fml...', '....ffDd...', '...cBDd....', '..ccBB.....', '.ccBBb.....', '.cBBb......', 'cBb........']], // a paint brush
  [1, 1, ['..XXX.xxx..', '.XWWXXxxxx.', 'XXWXXxxxxxR', 'XXXXxxxxxxR', 'XXXxxxxxxxR', '.XxxxxxxxR.', '..xxxxxxR..', '...xxxxR...', '....xxR....', '.....R.....']], // a heart
  [1, 1, ['...fffDD...', '.ffXXxxxDD.', '.fXXxxxxRD.', 'fXXxOOOxxRD', 'fXxOcCBOxRD', 'fxxOCBBOxRd', 'DxxxOOOxxRd', 'DxxxxxxxORd', '.DxxxxxxRd.', '.DDxxxRRdd.', '...DDDdd...']], // the round door
  [1, 1, ['..f...f....', '...f...f...', '...........', 'AAAAAAAA...', 'AjjjjjjaAa.', 'CAAAAAaa.a.', 'CAAAAAaa.a.', 'AAAAAAaaaa.', 'AAAAAAaa...', '.AAAAaa....', 'wwwwwwwwwz.']], // a cup
  [1, 1, ['...cc..cB..', '..cccwwccB.', '.cccccccccB', 'ccccccccBBB', 'cBcccccBBBB', '.BwwwwwwzB.', '..ccccccB..', '..wwwwwwz..', '..ccccccB..', '..cccccBB..', '..BBBBBBb..']], // a shirt
  [1, 1, ['.wwwwwwZ...', '.wwwwwwZZ..', '.wBBBBwZZZ.', '.wwwwwwwww.', '.wZZZZZZZw.', '.wwwwwwwww.', '.wZZZZZZww.', '.wwwwwwwww.', '.wZZZZwwww.', '.wwwwwwwww.', '.zzzzzzzzz.']], // a page
  [1, 1, ['....YYYY...', '..YYYYO....', '.YYYYO.....', '.YYYO...W..', 'YYYYO..WWW.', 'YYYYO...W..', 'YYYYOo.....', '.YYYYOo...O', '.OYYYYOOOO.', '..OOYYYOO..', '....OOOO...']], // the moon
  [1, 2, ['A...A......', 'AA.AAkE...E', 'AAAAAkEE.EE', 'AAAAAkEEEEE', 'AkAkakEkEke', 'AkAkakEkEke', 'AAAAakEEEEe', 'AAaaakEEeee', '.aaa.k.eee.']], // two of them
  [1, 2, ['.....O.....', '...ffffD...', '..fWWffDD..', '.fWWffffDD.', '.fWfffffDD.', '.fffffDDDd.', '.ffffDDDdd.', 'nnnnnnnnnnm', '.mlllllllj.']], // a tray under its cover
  [1, 1, ['.eeeeeeeee.', 'eEeeeeeeee.', 'eEeOOOOOee.', 'eEeOeeeOee.', 'eEeOeYeOee.', 'eEeOeeeOee.', 'eEeOOOOOee.', 'eEeeeeeeee.', 'eEwwwwwwww.', 'eezzzzzzzz.', '.eeeeeeeee.']], // a book
]);
strip('habits', 13, 13, [
  [1, 1, ['...nnnnm...', '.....m.....', '.....m.....', '.....m.....', '.....m.....', '..ffffDDD..', '..fWffDDd..', '..fWffDDd..', '..ffffDDd..', '...fffDd...', '....fDd....']], // digger
  [1, 1, ['...OOOOO...', '..OYYYYYO..', '.OYWWYYYYO.', '.OYWYoYoYO.', '.OYYYoYoYO.', '.OYYYYoYYO.', '..OYYYoYO..', '...OYYYO...', '....DDd....', '....ffD....', '....Ddd....']], // glower
  [1, 1, ['....XXx....', '...XWXxx...', '...XXxxR...', '....xRR....', '...........', '.OYO...cCc.', 'OYYOo.cCccB', 'OYOOo.cccBB', 'OOOoo.ccBBb', '.ooo...BBb.']], // hoarder
  [1, 1, ['m...m......', 'mm.mm......', 'mmmmm.m...m', 'mkmkl.mm.mm', 'mkmkl.mmmmm', 'mmEml.mkmkl', '.mll..mkmkl', '......mmEml', '.......mll.']], // copycat
  [1, 1, ['....YYYY...', '......YYO..', '.......YO..', '......YYO..', '....OOOO...', '...........', 'CC.......CC', '.CC.....cc.', '..CCccccc..', '.c..c.c..c.', 'c...c.c...c']], // sleepwalker
  [1, 1, ['...XXXx....', '..XWXXxx...', '.XWXXXxxR..', '.XXXXXxxR..', '.XXXXxxxR..', '..XXxxxR...', '...xxxR....', '....xR.....', '.....w.....', '....w......', '.....w.....']], // floater
  [1, 1, ['...ccccccc.', '...cccBBBB.', '...cB...cB.', '...cB...cB.', '...cB...cB.', '...cB...cB.', '.cccB.cccB.', 'cCccBcCccB.', 'cccBBcccBB.', '.BBB..BBB..']], // singer
  [1, 1, ['.....AAAA..', '....A....a.', 'CA..A....a.', '.AA.AAAAAA.', '..AACAAAaa.', '...ACAAAaa.', '...ACAAAaa.', '....CAAAaa.', '....AAAAaa.', '....aaaaaa.']], // gardener
  [1, 1, ['.....O.....', '..XXXXxxR..', '.XXXxxxxxR.', 'kkkkkkkkkkk', '.XXXxxxxRR.', 'XXXxxxxxRRR', '.XXxxxxxRR.', '.XXxxxxxRR.', '.XxxxxxRRR.', '..xxxxRRR..']], // cook
  [1, 1, ['...XXXxxx..', '...XxxxxR..', '...xxRRRR..', '...........', '.cccccccB..', '.cccccBBB..', '.cBBBBBBb..', '...........', '..YYYYYOOo.', '..YOOOOOoo.', '..Ooooooo..']], // stacker
  [1, 1, ['..n.....m..', '..nnnnnnm..', '..n.....m..', '..n.....m..', '..nnnnnnm..', '..n.....m..', '..n.....m..', '..nnnnnnm..', '..n.....m..', '..n.....m..', '..l.....l..']], // climber
  [1, 1, ['nnnnnnnnnnm', 'nKKKKKKKKKm', 'nKWWKKKWWKm', 'nKWkKKKWkKm', 'nKKKKKKKKKm', 'mmmmmmmmmml', 'mllllllllll', 'mlljjjjllll', 'mllllllllll', 'jjjjjjjjjjj']], // shy
]);
// the sign of a deck: in light greys, the game gives each its colour
strip('signs', 9, 9, [
  ['...W...', '..WWf..', '..WWf..', '.WWWff.', '.WWfff.', '.WfffD.', '..ffD..'], ['.....WW', '..WWWWf', '.WWWfWf', '.WWfWff', '.WfWff.', '.fWff..', 'W......'], ['...W...', '...W...', 'WWWWWff', '.WWWff.', '..WWf..', '.WWfff.', '.W...f.'],
  ['..WWW..', '.WWf...', 'WWf....', 'WWf....', 'WWf...f', '.WWfff.', '..fff..'], ['...WWW.', '..WWW..', '.WWW...', '.WWWWW.', '...Wf..', '..Wf...', '..f....'], ['..WWW..', '.WWWWf.', 'WW...ff', 'WW...ff', 'WW...ff', '.Wffff.', '..fff..'],
  ['.WW.WW.', 'WWWWWWf', 'WWWWWWf', 'WWWWWff', '.WWWff.', '..Wff..', '...f...'], ['..WWf..', '..WWf..', 'WWWWWWW', 'WWWWfff', 'ffWWfff', '..WWf..', '..fff..'], ['.WWW..W', 'WWfWWWW', 'f...fff', '.......', '.WWW..W', 'WWfWWWW', 'f...fff'],
  ['...W...', '..WWW..', '..WfW..', '.fffDD.', '.fffDD.', 'fffDDDD', 'fffDDDD'], ['.WWW...', 'WW.Wf..', 'WW.Wf..', '.WWf...', '..Wff..', '..W....', '..Wff..'], ['...W...', '..WWf..', '.WWfff.', '.WWfff.', '.WWfff.', 'WWWffff', '...D...'],
].map((list) => [1, 1, list]), '#2a2430');

// ---------------------------------------------------------------- the dial over the rooms
/** A round picture of 15 x 15 with a dark rim. at: the colour of a place, counted from the middle. */
const medal = (at) => (c) => field(c, 15, 15, (x, y) => { const d = Math.hypot(x - 7, y - 7); return d > 7.4 ? null : d > 6.35 ? 'k' : at(x - 7, y - 7, d); });
const STOP = [
  (c) => { medal((x, y, d) => (y > 3 + Math.sin(x / 3) * 0.8 ? (y < 4.4 ? 'G' : 'g') : d > 5.4 && x + y < -4 ? '#b9dff0' : y < -2 ? '#5fa8dc' : '#97cdea'))(c); rows(c, 4, 2, ['..XXX..', '.XXXXX.', 'XXXYXXX', 'XXYYYxX', '.XXYxx.', '..Xxx..', '...V...', '.g.V.g.', '..gVg..'].map((r) => r)); },
  (c) => { medal((x, y) => { const top = -2.6 + (x * x) / 14; return y < top ? (y < -3 ? '#26345f' : '#4a4f8c') : y < top + 1.2 ? 'G' : y < top + 2.6 ? 'g' : 'V'; })(c); for (const [x, y] of [[4, 8], [8, 8]]) { c.rect(x - 1, y - 1, 5, 4, 'k'); c.rect(x, y, 3, 3, 'O'); c.rect(x, y, 2, 2, 'Y'); } c.rect(9, 2, 2, 3, 'x'); c.px(4, 3, 'W'); c.px(6, 2, 'c'); },
  (c) => { medal((x, y, d) => (d > 4.9 ? ((Math.round(Math.atan2(y, x) * 2.55 + 8) % 2) ? 'D' : '#6a6470') : d > 4.1 ? 'k' : x === -1 ? 'R' : x < 0 ? 'X' : x === 2 ? 'R' : 'x'))(c); rows(c, 5, 5, ['.OO.', 'OCcO', 'OcBO', '.oo.']); },
  (c) => { medal((x, y, d) => (d > 5.3 ? '#3a2346' : '#4c2d58'))(c); rows(c, 2, 2, ['.kk.....kk.', 'kOOk...kOOk', 'kOoOkkkOoOk', 'kOOOOOOOOok', 'kOOOOOOOOok', 'kOkkOOOkkok', 'kOWkOOOWkok', 'kOkkOoOkkok', 'kXOOkkkOOXk', '.kOOOOOOok.', '..kkooookk.'], {}); },
  (c) => { medal((x, y, d) => (d > 5.3 ? '#152c35' : '#1c3c46'))(c); const bead = ['.CC.', 'CWcB', 'CccB', '.BB.']; [[2, 5], [6, 5]].forEach(() => {}); c.vline(4, 2, 11, 'n'); c.vline(10, 2, 11, 'n'); for (const [x, y, a, b, d] of [[3, 2, 'X', 'x', 'R'], [3, 6, 'Y', 'O', 'o'], [3, 10, 'C', 'c', 'B'], [9, 2, 'G', 'g', 'V'], [9, 6, 'E', 'e', '#6e3566'], [9, 10, 'Y', 'O', 'o']]) rows(c, x, y, ['aab', 'abb', 'bbd'], { a, b, d }); void bead; },
];
STOP.forEach((draw, i) => sprite(`_stop${i}`, { w: 15, h: 15 }, draw));
sprite('kiplings_stops', { w: 75, h: 15 }, ...STOP.map((_, i) => stamp(`_stop${i}`, i * 15, 0)));
strip('arrow', 9, 11, [0, 1, 2, 3].map((i) => { const list = ['aa.....', 'abaa...', 'abbba..', 'abbbba.', 'abbbbbb', 'abbbbd.', 'abbbd..', 'abdd...', 'dd.....']; return [1, 1, i > 1 ? list.map((r) => [...r].reverse().join('')) : list, i % 2 ? { a: 'W', b: 'O', d: 'o' } : { a: 'W', b: 'w', d: 'z' }]; }));
sprite('kiplings_knob', { w: 23, h: 23 }, (c) => {
  field(c, 23, 23, (x, y) => { const [a, b] = [x - 11, y - 11]; const d = Math.hypot(a, b); if (d > 11.3 || d < 7.45) return null; if (d > 10.3 || d < 8.3) return 'k'; const l = (-a - b * 1.2) / 16; return d > 9.3 ? (l > 0.45 ? 'Y' : l > -0.2 ? 'O' : 'o') : l > 0.45 ? 'O' : l > -0.2 ? 'o' : '#8a4a22'; });
  for (const [x, y] of [[11, 1], [1, 11], [21, 11]]) { const [ax, ay] = [x === 11 ? 0 : x < 11 ? 1 : -1, x === 11 ? 1 : 0]; void ax; void ay; }
  rows(c, 8, 0, ['kkkkkkk', 'kYYYOOk', '.kYOok.', '..kOk..', '...k...']);
});
sprite('kiplings_dial', { w: 133, h: 27 }, (c) => {
  const [lit, low] = [['k', 'n', 'm', 'l'], ['k', 'i', 'j', 'l']];
  form(c, [0, 1, 132, 25], inBox(0, 1, 133, 25, 7), (x, y) => { const d = Math.min(y - 1, 25 - y); const on = (k) => inBox(k, 1 + k, 133 - 2 * k, 25 - 2 * k, Math.max(1, 7 - k))(x, y); const k = on(3) ? 3 : on(2) ? 2 : on(1) ? 1 : 0; void d; return k === 3 ? '#6a4033' : (y > 13 || x > 126 ? low : lit)[k]; });
  c.rect(12, 11, 109, 5, 'k'); c.hline(12, 12, 109, '#7a3d20'); c.hline(12, 13, 109, 'o'); c.hline(12, 14, 109, '#8a4a22'); // the rail
  for (let i = 0; i < 5; i += 1) { const cx = 16 + 25 * i; oval(c, cx, 13, 9.4, 9.4, (x, y) => (Math.hypot(x - cx, y - 13) > 8.4 ? (y > 15 || x > cx + 5 ? 'm' : 'i') : '#1c1015')); }
});
strip('pip', 7, 8, [[1, 1, ['..d..', '.dd..', '.dD..', 'dDDd.', 'dDdDd', '.ddd.'], { d: '#4b3d49', D: '#6d5c66' }], [1, 1, ['..o..', '.oO..', '.oOo.', 'oOYOo', 'oYWYo', '.oYo.']]]);

// ---------------------------------------------------------------- what is on the tray, and what is won
const MEAL = [
  (c) => { // a steamed bun on its bamboo basket
    form(c, [1, 13, 20, 19], inBox(1, 13, 20, 7, 1.5), (x, y) => (y === 16 ? 'j' : y === 13 ? 'n' : (x % 7 === 3 ? 'l' : tube(1, 20, M.wood)(x))));
    form(c, [2, 2, 19, 13], (x, y) => y < 13 && inOval(10.5, 10.4, 8.8, 7.6)(x, y), ball(10.5, 9.6, 9, 8.6, ['#a88f78', '#d3bd98', '#f0dfba', 'w', 'W']));
    for (const [x, y, k] of [[-6.6, 8.6, 1], [-3.6, 8.4, 1], [0.3, 8.8, 1], [4, 8, 1], [6.8, 7.6, 2]]) for (let t = 0.16; t <= 0.86; t += 0.03) c.px(Math.round(10.3 + x * Math.sin(t * 1.5)), Math.round(3 + y * t ** 1.4), k === 2 ? '#a88f78' : '#cbb48e');
    rows(c, 8, 1, ['.www.', 'wWwzz', '.zzz.']); c.hline(4, 12, 14, '#a88f78');
  },
  (c) => { // three sprouts tied together
    for (const [x, y, bend] of [[4.5, 7, 3], [17, 7, -3], [10.8, 4, 0]]) { limb(c, (t) => [x + (10.6 - x) * t + Math.sin(t * 3) * bend * 0.2, y + (13 - y) * t], () => 2, ['g', 'G', 'y'], 30); }
    for (const [x, ex] of [[8, 5.5], [10.7, 10.7], [13, 16]]) limb(c, (t) => [x + (ex - x) * t, 14 + t * 5], (t) => 2.2 - t, ['z', 'w', 'W'], 20);
    for (const [x, y] of [[4, 6], [17, 6], [10, 3]]) { rows(c, x - 4, y - 3, ['.GG....g.', 'GyyG..ggg', 'gGyyGgggV', '.gGGGggV.', '..gg.VV..']); }
    c.rect(8, 13, 6, 3, 'x'); c.hline(8, 13, 6, 'X'); c.hline(8, 15, 6, 'R'); rows(c, 13, 12, ['.XX', 'xRx', '.xx']);
  },
  (c) => { // a bowl of bright berries
    form(c, [1, 10, 20, 18], (x, y) => y >= 10 && y <= 18 && inOval(10.5, 9.5, 9.8, 9.2)(x, y), (x, y) => (y < 12 ? (y === 10 ? 'C' : 'c') : y === 14 ? 'w' : tube(1, 20, M.blue)(x)));
    c.hline(7, 19, 7, 'b');
    const berry = (x, y, cols) => { oval(c, x, y, 3.3, 3.3, 'k'); oval(c, x, y, 2.6, 2.6, cols); c.px(x - 1, y - 1, 'W'); };
    for (const [x, y, m] of [[7, 4, M.red], [13, 4, M.plum], [10, 2, M.yellow], [4, 7, M.plum], [17, 7, M.red], [8, 8, M.yellow], [13, 8, M.red]]) berry(x, y, m);
    c.rect(1, 10, 20, 1, 'C'); c.rect(1, 11, 20, 1, 'c');
  },
  (c) => { // a bottle of moon milk
    form(c, [5, 4, 16, 19], (x, y) => y >= 3 && Math.abs(x - 10.5) <= (y < 7 ? 2.6 : y < 10 ? 2.6 + (y - 6) * 0.95 : 5.6) && !(y === 19 && Math.abs(x - 10.5) > 5), (x, y) => { const l = tube(5, 16, ['#6f86b4', '#9fb4d8', '#d5e2f4', '#f4f8ff', 'W'])(x); return y < 6 ? (x < 10 ? 'C' : 'c') : l; });
    c.rect(7, 0, 8, 3, 'B'); c.hline(7, 0, 8, 'c'); c.vline(14, 0, 3, 'b');
    oval(c, 10.5, 13.5, 4, 4, '#26345f'); rows(c, 8, 11, ['.YY..', 'YY..w', 'YY...', 'YYO.O', '.OOO.']);
  },
  (c) => { // the dream pepper
    const at = (t) => [5 + t * 14.5, 6.5 + Math.sin(t * 2.75) * 8.4 - t * 0.6]; const r = (t) => (t < 0.12 ? 2.4 + t * 6 : 3.1 * (1 - (t - 0.12) / 0.92) ** 0.6 + 0.3);
    const pts = Array.from({ length: 90 }, (_, i) => [...at(i / 89), r(i / 89)]);
    field(c, 22, 20, (x, y) => { let best = null; for (const [a, b, q] of pts) { const d = Math.hypot(x - a, y - b); if (d <= q && (!best || d / q < best[0])) best = [d / q, a, b, q]; } if (!best) return null; const [, a, b, q] = best; const l = ((a - x) * 0.45 + (b - y) * 0.9) / q; return l > 0.62 ? 'X' : l > -0.25 ? '#e0405c' : '#8f2348'; });
    c.line(5, 7, 7, 11, 'W'); c.px(8, 12, 'W');
    rows(c, 0, 0, ['.Gg.....', '..gV....', '..Ggg...', '.GGggVV.', 'GG.gg.VV', '...V....']);
    rows(c, 14, 1, ['...Y...', '...Y...', '.YYWYY.', '...Y...', '...Y...']);
  },
];
cells('meals', 5, 24, 22, (c, i) => MEAL[i](c));
// ten ribbons: sprint jump hide tower talent spoon nap treasure tug lantern
const RIBBON = [
  ['#7e2a38', 'x', 'X', 0, ['...xx..', '..xx...', '.xxxxx.', '...xx..', '..xx...', '.xx....']], ['#26345f', 'B', 'c', 0, ['...B...', '..BBB..', '.BBBBB.', '...B...', '...B...', '.bbbbb.']], ['v', 'V', 'g', 1, ['..VVV..', '.VWWWV.', 'VWWkWWV', '.VWWWV.', '..VVV..']],
  ['#8a4326', 'o', 'O', 0, ['..xxx..', '..xxR..', '..xRR..', 'BBB.ggg', 'BBb.ggV', 'Bbb.gVV']], ['#6e3566', 'e', 'E', 0, ['...eee.', '...e.e.', '...e...', '.eee...', '.eee...', '..e....']], ['#8a5a22', '#d9942f', 'Y', 0, ['...OO..', '..OYOo.', '..OOOo.', 'jj.oo.j', '..jjjj.']],
  ['#2a2450', '#574a9c', '#8f84d8', 1, ['.BBBBB.', '....B..', '...B...', '..B....', '.BBBBB.']], ['a', '#2c9088', 'A', 0, ['.lllll.', 'lmmmmmj', 'jjjOjjj', 'lmmOmmj', 'lmmmmmj', 'jjjjjjj']], ['#5a2f4a', '#a34a62', '#e58aa0', 0, ['.g.g.g.', '..ggg..', '.EEEEE.', '.EEEee.', '..Eee..', '...e...']],
  ['#3a3642', 'D', 'f', 0, ['...j...', '..jjj..', '.jOYOj.', '.jYWYj.', '.jOYOj.', '..jjj..']],
];
KT.ribbon = RIBBON; // the stages of the Odd Olympics fly the same signs (kiplingsPlaces.px.js)
cells('ribbons', 10, 15, 22, (c, i) => {
  const [low, mid, lit, down, sign] = RIBBON[i];
  for (const [x, way] of [[2, 0], [7, 1]]) for (let y = 10; y < 20; y += 1) { const s = x + (way ? 1 : -1) * Math.floor((y - 10) / 5); for (let k = 0; k < 4; k += 1) if (y < 18 || (y === 18 ? k !== 1 && k !== 2 : k === 0 || k === 3)) c.px(s + k, y, k === 0 ? lit : k === 3 ? low : mid); }
  c.vline(6, 12, 6, 'k');
  form(c, [0, 0, 12, 12], (x, y) => Math.hypot(x - 6, y - 6) <= 6.4 + Math.sin(Math.atan2(y - 6, x - 6) * 8) * 0.35, (x, y) => { const a = Math.floor(((Math.atan2(y - 6, x - 6) + Math.PI) / TAU) * 16); return a % 2 ? (y > 7 ? low : mid) : y > 8 ? mid : lit; });
  oval(c, 6, 6, 5.1, 5.1, low); oval(c, 6, 6, 4.3, 4.3, 'w'); rows(c, 3, 3 + down, sign);
});

// ---------------------------------------------------------------- the egg that is opened, and the small one in the lists
const BIG = { rx: 26, ry: 34.4 };
cells('eggbig', 4, 64, 78, (c, i) => egg(c, 62, 76, i, BIG));
bare('eggbigspots', 4, 64, 78, (c, i) => egg(c, 62, 76, i, { ...BIG, spots: true }));
cells('miniegg', 4, 13, 14, (c, i) => egg(c, 11, 12, i, { rx: 4.6, ry: 5.7 }));
bare('minieggspots', 4, 13, 14, (c, i) => egg(c, 11, 12, i, { rx: 4.6, ry: 5.7, spots: true }));
// The straw it lies in. Only the upper half of the picture is used: words stand on the lower one.
sprite('kiplings_straw', { w: 96, h: 30 }, (c) => {
  const at = (r, a) => [47.5 + Math.cos(a) * r * 44, 7.5 + Math.sin(a) * r * 6.4];
  const strand = (r, a, l, col, low) => { let was = null; for (let i = 0; i <= 26; i += 1) { const [x, y] = at(r + Math.sin(i / 26 * 3) * 0.05, a + (l * i) / 26).map(Math.round); if (was) { c.line(was[0], was[1] + 1, x, y + 1, low); c.line(...was, x, y, col); } was = [x, y]; } };
  for (const [x, y, dx, dy, k] of [[4, 6, -4, -3, 'm'], [5, 9, -5, 1, 'n'], [8, 4, -5, -4, 'l'], [91, 6, 4, -3, 'm'], [90, 9, 5, 1, 'l'], [87, 4, 5, -4, 'n'], [14, 13, -6, 2, 'm'], [81, 13, 6, 2, 'm']]) { c.line(x, y + 1, x + dx, y + dy + 1, 'k'); c.line(x, y - 1, x + dx, y + dy - 1, 'k'); c.line(x, y, x + dx, y + dy, k); }
  oval(c, 47.5, 7.5, 45, 7.4, 'k'); oval(c, 47.5, 7.5, 44, 6.6, 'l');
  for (const [r, n, off] of [[0.98, 9, 0], [0.84, 8, 0.4], [0.7, 8, 0], [0.56, 7, 0.3], [0.4, 6, 0.7]]) for (let i = 0; i < n; i += 1) { const a = off + (i / n) * TAU; strand(r, a, (TAU / n) * 1.12, ['n', 'O', 'm'][(i + n) % 3], Math.sin(a + 0.4) < 0 ? 'j' : 'l'); }
  oval(c, 47.5, 4.5, 21, 3.4, 'i'); oval(c, 47.5, 4, 17, 2.4, 'h'); // where the egg presses it down
});

// ---------------------------------------------------------------- the faces from close by
const sheetOf = (name, cols, lines, w, h, paint) => { for (let j = 0; j < lines; j += 1) for (let i = 0; i < cols; i += 1) sprite(`_sh_${name}${j}_${i}`, { w, h }, (c) => paint(c, j, i)); sprite(`kiplings_${name}`, { w: cols * w, h: lines * h }, ...Array.from({ length: cols * lines }, (_, n) => stamp(`_sh_${name}${Math.floor(n / cols)}_${n % cols}`, (n % cols) * w, Math.floor(n / cols) * h))); };
const DARK = '#180d16';
/** A thick bent line. at: 0 to 1 -> [x, y]; thick: its width, or 0 to 1 -> its width. */
const bow = (c, at, thick, col = DARK, n = 60) => { for (let i = 0; i <= n; i += 1) { const t = i / n; const [x, y] = at(t); const r = (typeof thick === 'function' ? thick(t) : thick) / 2; for (let j = Math.floor(y - r); j <= y + r; j += 1) for (let k = Math.floor(x - r); k <= x + r; k += 1) if (Math.hypot(k + 0.5 - x, j + 0.5 - y) <= Math.max(0.72, r)) c.px(k, j, col); } };
/** A shining dark eye: the light of the window on top, and a glow in its lower half where the light comes out again. */
/** An oval whose ends are not pointed: a radius just over a whole number would leave one lonely pixel there. */
const full = (r) => Math.floor(r) + 0.45;
function bead(c, x, y, rx, ry, glow = ['#4c2a50', '#7d4a74'], shine = 1) {
  [rx, ry] = [full(rx), full(ry)];
  form(c, [x - rx, y - ry, x + rx, y + ry], inOval(x, y, rx, ry), (i, j) => { const [a, b] = [(i - x) / rx, (j - y) / ry]; if (a * a + b * b > 0.72 || b < 0.05) return DARK; const inner = a * a / 0.62 + ((b + 0.28) / 0.82) ** 2; return inner > 1 ? (b > 0.5 && rx > 5 ? glow[1] : glow[0]) : DARK; });
  if (!shine) return;
  oval(c, x - rx * 0.24, y - ry * 0.42, Math.max(1.1, rx * 0.36), Math.max(1.1, ry * 0.28), 'W');
  if (rx > 5) oval(c, x + rx * 0.38, y + ry * 0.3, Math.max(0.6, rx * 0.15), Math.max(0.6, ry * 0.12), '#e8dcec');
}
/** The white of an eye, with a thin line round it and the shadow of the lid. */
const white = (c, x, y, rx, ry, cols = ['W', '#dfe3f0']) => { [rx, ry] = [full(rx), full(ry)]; oval(c, x, y, rx + 1, ry + 1, DARK); form(c, [x - rx, y - ry, x + rx, y + ry], inOval(x, y, rx, ry), (i, j) => (!inOval(x, y + ry * 0.24, rx * 1.02, ry)(i, j) ? cols[1] : cols[0])); };
/** An iris with rays, a pupil in it. */
const iris = (c, x, y, r, [low, mid, lit], pupil) => { [x, y, r] = [Math.round(x), Math.round(y), full(r)]; oval(c, x, y, r + 1, r + 1, DARK); form(c, [x - r, y - r, x + r, y + r], inOval(x, y, r, r), (i, j) => { const d = Math.hypot(i - x, j - y) / r; return j - y < -r * 0.35 ? low : d > 0.72 ? mid : j - y > r * 0.15 ? lit : mid; }); if (pupil) pupil(); };
const E0 = 13; // the middle of a cell
const lashes = (c, x, y, rx, ry, s = 1) => { for (const [a, l] of [[-2.8, 4.4], [-2.35, 5], [-1.9, 4.2]]) bow(c, (t) => [x + Math.cos(a) * (rx + l * t) + 0.5, y + Math.sin(a) * (ry + l * t) - t * t * s + 0.5], (t) => 2.2 - t * 1.2, DARK, 14); };
const own = [
  (c) => bead(c, E0, E0, 4.4, 5.4),
  (c) => bead(c, E0, E0, 6.8, 6.8),
  (c) => bead(c, E0, E0, 5.4, 8.6, ['#2c3c66', '#5577a8']),
  (c) => { bead(c, E0, E0, 8.6, 9.2, ['#2a3f7c', '#5a86c8']); oval(c, 10.5, 8.5, 3.4, 3, 'W'); rows(c, 15, 14, ['..W..', '..W..', 'WWWWW', '..W..', '..W..']); c.px(18, 8, 'W'); },
  (c) => { bead(c, E0, 13, 7.6, 7.6, ['#3c4a34', '#6f8a54'], 0); c.rect(3, 3, 22, 9, '_'); form(c, [4, 5, 22, 12], (x, y) => y < 12 && inOval(E0, 13.5, 8.8, 7)(x, y) && !inOval(E0, 15, 8.4, 7)(x, y), DARK); c.rect(4, 11, 19, 2, DARK); c.px(3, 12, DARK); c.px(23, 12, DARK); oval(c, 11, 15, 2, 1.2, 'W'); },
  (c) => { white(c, E0, E0, 9.4, 9.4); bead(c, 14, 14, 4.6, 5); },
  (c) => { bead(c, 14, 14, 7, 7.6, ['#6b2a5c', '#b4588e']); lashes(c, 14, 14, 6.4, 7); },
  (c) => { white(c, E0, E0, 9.6, 9); iris(c, 13.6, 13.4, 6, ['#1a6a74', '#2f9c98', '#7fe0c4'], () => { oval(c, 14, 13, 2.45, 3.45, DARK); oval(c, 11.5, 10.5, 1.9, 1.6, 'W'); }); },
  (c) => { bead(c, E0, E0, 8.8, 8.8, ['#3a2468', '#6a48a8'], 0); rows(c, 8, 8, ['.....Y.....', '....YYO....', '....YYO....', 'YYYYYYOOOOO', '.YYYYYOOOo.', '..YYYYOOo..', '..YYYOOOo..', '.YYYOoOOOo.', '.YOo...oOo.', '.O.......o.']); c.px(8, 7, 'W'); c.px(9, 6, 'W'); },
  (c) => { white(c, E0, E0, 8.6, 9, ['O', '#d98a34']); form(c, [4, 10, 22, 23], (x, y) => inOval(E0, E0, 7, 7.6)(x, y) && y > 15, 'Y'); form(c, [10, 5, 16, 21], (x, y) => Math.abs(x - E0) <= 2.2 * Math.sqrt(1 - ((y - E0) / 8.4) ** 2), DARK); oval(c, 9.4, 8.8, 1.6, 1.6, 'W'); },
  (c) => { white(c, E0, E0, 12.2, 11.4); iris(c, 13, 13.4, 7.6, ['#8a4a22', 'o', 'O'], () => { oval(c, 13, 13, 3.45, 4.45, DARK); oval(c, 9.8, 9.8, 2.6, 2.2, 'W'); c.rect(16, 17, 2, 2, 'Y'); }); bow(c, (t) => [1 + t * 25, 6.4 - Math.sin(t * Math.PI) * 5.2], 2.6); },
  (c) => { form(c, [4, 5, 22, 21], (x, y) => inOval(E0, 13 + 4, 9.4, 10.4)(x, y) && inOval(E0, 13 - 4, 9.4, 10.4)(x, y), DARK); form(c, [5, 6, 21, 20], (x, y) => inOval(E0, 13 + 4, 8.2, 9.2)(x, y) && inOval(E0, 13 - 4, 8.2, 9.2)(x, y), (x, y) => (y < 11 ? '#c8b4e8' : '#efe4ff')); oval(c, E0, E0, 3.45, 4.45, '#6a3a94'); oval(c, E0, E0, 1.5, 2.45, DARK); c.rect(11, 10, 2, 2, 'W'); },
];
const HALF = [5, 7, 6.4, 8.8, 9, 9.4, 7.6, 9.4, 8.8, 8.8, 12, 8]; // half as wide as the closed eye is
sheetOf('bigeyes', 4, 12, 27, 27, (c, kind, look) => {
  const r = HALF[kind];
  if (look === 0) { own[kind](c); return; }
  if (look === 1) { bow(c, (t) => [13.5 - r + t * 2 * r, 12.6 + Math.sin(t * Math.PI) * r * 0.5], (t) => 2.2 + Math.sin(t * Math.PI) * 0.9); if (kind === 6) for (const [x, dx] of [[7, -2.4], [11, -1], [15.6, 0.6]]) bow(c, (t) => [x + dx * t + 0.5, 16 + t * 3.6], (t) => 1.8 - t * 0.7, DARK, 10); return; }
  if (look === 2) { bow(c, (t) => [13.5 - r + t * 2 * r, 17.4 - Math.sin(t * Math.PI) ** 0.85 * r * 0.84], (t) => 2.6 + Math.sin(t * Math.PI) * 1.2); if (kind === 6) lashes(c, 13.5, 16, r - 1, r * 0.7); return; }
  // wide open: the white shows all round, and what looks out of it has become small
  const big = [8, 9, 8.4, 10.6, 10, 11.4, 9.6, 11.4, 10.8, 10.4, 12.4, 9.6][kind]; const tall = [9, 9.4, 11, 11.4, 10.4, 11.4, 10, 11, 10.8, 11, 12.4, 10.4][kind];
  white(c, E0, E0, big, tall, kind === 9 ? ['O', '#d98a34'] : ['W', '#dfe3f0']);
  if (kind === 7 || kind === 10) iris(c, E0, E0, kind === 10 ? 5 : 4, kind === 10 ? ['#8a4a22', 'o', 'O'] : ['#1a6a74', '#2f9c98', '#7fe0c4'], () => { oval(c, E0, E0, 1.5, 2.3, DARK); c.rect(11, 10, 2, 2, 'W'); });
  else if (kind === 9) { form(c, [11, 7, 15, 19], (x, y) => Math.abs(x - E0) <= 1.4 * Math.sqrt(1 - ((y - E0) / 5.4) ** 2), DARK); c.rect(8, 7, 2, 2, 'W'); }
  else if (kind === 8) { oval(c, E0, E0, 5.45, 5.45, '#3a2468'); rows(c, 10, 10, ['...Y...', '..YYO..', 'YYYYOOO', '.YYOOo.', '..YOo..', '.Yo.oo.']); }
  else if (kind === 11) { oval(c, E0, E0, 3.45, 4.45, '#6a3a94'); oval(c, E0, E0, 1.5, 2.3, DARK); c.rect(11, 10, 2, 2, 'W'); }
  else { bead(c, E0, E0, [3, 3.8, 3.2, 4.8, 4, 3.4, 4][kind], [3.4, 3.8, 4.6, 5, 4, 3.6, 4.4][kind], undefined, 0); c.rect(11, 10, 2, 2, 'W'); }
  if (kind === 4) bow(c, (t) => [5 + t * 17, 3.6 - Math.sin(t * Math.PI) * 2], 1.6);
  if (kind === 6) lashes(c, 13, 13, big, tall - 0.6, 0.6);
});
/** The inside of an open mouth: dark, with a tongue in it. */
const maw = (c, inside, box, tongue) => { form(c, [box[0] - 1, box[1] - 1, box[2] + 1, box[3] + 1], (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => inside(x + i, y + j)), DARK); form(c, box, inside, (x, y) => (tongue && inOval(...tongue)(x, y) ? (y < tongue[1] - tongue[3] * 0.45 ? '#ffb09a' : 'X') : '#7a1f34')); };
const laugh = (x, y, rx, ry) => (i, j) => j >= y && inOval(x, y - 0.4, rx, ry)(i, j);
const tooth = (c, x, y, w, h, up) => { for (let j = 0; j < h; j += 1) { const s = Math.floor((j * w) / (2 * h)); c.rect(x + s, up ? y - j : y + j, Math.max(1, w - 2 * s), 1, j ? 'w' : 'W'); } };
/** A tusk that hangs from the lip, five wide, its tip bent a little inwards. */
const tusk = (c, x, y, l) => { const way = x < 18 ? 1 : -1; const at = (i, j) => { const k = (j - y) / l; return k >= 0 && k < 1 && Math.abs(i - x - 2 - way * k * k * 1.6) <= 2.3 * Math.sqrt(1 - k * k * 0.92); }; form(c, [x - 2, y - 1, x + 7, y + l + 1], (i, j) => j >= y && [[0, 0], [1, 0], [-1, 0], [0, -1]].some(([a, b]) => at(i + a, j + b)), DARK); form(c, [x - 1, y, x + 6, y + l], at, (i, j) => (at(i - 1, j) || way > 0 && at(i - 1, j) ? (j > y + l * 0.7 ? '#e9dcc0' : 'w') : 'W')); };
const O = 17.5; // the middle of a mouth's cell
const SAY = [
  [ // smile
    (c) => { bow(c, (t) => [9 + t * 18, 5 + Math.sin(t * Math.PI) * 5], (t) => 2 + Math.sin(t * Math.PI) * 0.8); c.rect(7, 4, 3, 2, DARK); c.rect(26, 4, 3, 2, DARK); },
    (c) => maw(c, laugh(O, 3, 10, 12.4), [7, 3, 28, 16], [O, 15, 6.4, 5]),
    (c) => maw(c, inOval(O, 7, 2.8, 3.2), [14, 3, 21, 11], [O, 9.6, 2, 1.4]),
  ],
  [ // cat
    (c) => { for (const way of [-1, 1]) bow(c, (t) => [18 + way * (0.4 + t * 9), 5 + Math.sin(t * 2.7) * 4.4], (t) => 2.6 - t * 0.6); c.rect(17, 3, 2, 4, DARK); },
    (c) => { maw(c, (x, y) => inOval(O, 7, 6, 9.4)(x, y) && y > 7, [11, 8, 24, 17], [O, 15, 4, 3.4]); for (const way of [-1, 1]) bow(c, (t) => [18 + way * (0.4 + t * 9.6), 4.6 + Math.sin(t * 2.7) * 4.4], (t) => 2.6 - t * 0.6); tooth(c, 13, 9, 2, 3); tooth(c, 21, 9, 2, 3); c.rect(17, 3, 2, 3, DARK); },
    (c) => { for (const way of [-1, 1]) bow(c, (t) => [18 + way * (0.4 + t * 5), 5 + Math.sin(t * 2.7) * 3], 2); c.rect(17, 4, 2, 2, DARK); maw(c, inOval(O, 10, 1.8, 1.6), [15, 8, 20, 12]); },
  ],
  [ // fang
    (c) => { bow(c, (t) => [8 + t * 20, 5 + Math.sin(t * Math.PI) * 2.4], 2.4); form(c, [11, 7, 17, 14], inShape([10.5, 7, 16.5, 7, 13.6, 14]), DARK); tooth(c, 12, 7, 4, 5); },
    (c) => { maw(c, laugh(O, 3, 10, 12.4), [7, 3, 28, 16], [O, 15.4, 6, 4.4]); tooth(c, 10, 3, 4, 6); tooth(c, 22, 3, 4, 6); },
    (c) => { maw(c, inOval(O, 7, 3.4, 3.6), [13, 3, 22, 11]); tooth(c, 16, 4, 3, 4); },
  ],
  [ // beak
    (c) => { const at = (x, y) => { const h = 1 - Math.abs(x - O) / 11; return h > 0 && y >= 7 - h ** 0.55 * 6.4 && y <= 7 + h ** 0.7 * 5.4; }; maw(c, at, [6, 0, 29, 13]); form(c, [6, 0, 29, 13], at, (x, y) => (y > 8 ? '#d9862f' : y === 8 ? '#8a4a22' : x < 15 && y < 5 ? 'Y' : 'O')); c.rect(14, 4, 2, 1, '#8a4a22'); c.rect(20, 4, 2, 1, '#8a4a22'); },
    (c) => { const up = (x, y) => { const h = 1 - Math.abs(x - O) / 11; return h > 0 && y >= 6 - h ** 0.55 * 5.6 && y <= 6; }; const low = (x, y) => { const h = 1 - Math.abs(x - O) / 8.6; return h > 0 && y >= 13 && y <= 13 + h ** 0.6 * 4.6; }; maw(c, (x, y) => up(x, y) || low(x, y) || (y > 6 && y < 13 && Math.abs(x - O) < 8.4), [6, 0, 29, 18], [O, 13, 4.6, 3.4]); form(c, [6, 0, 29, 7], up, (x, y) => (y === 6 ? '#d9862f' : x < 15 && y < 4 ? 'Y' : 'O')); form(c, [6, 13, 29, 18], low, (x, y) => (y === 13 ? 'O' : '#d9862f')); c.rect(14, 4, 2, 1, '#8a4a22'); c.rect(20, 4, 2, 1, '#8a4a22'); },
    (c) => { const at = (x, y) => { const h = 1 - Math.abs(x - O) / 7; return h > 0 && y >= 6 - h ** 0.55 * 5 && y <= 6 + h ** 0.7 * 4; }; maw(c, at, [9, 0, 26, 11]); form(c, [9, 0, 26, 11], at, (x, y) => (y > 7 ? '#d9862f' : y === 7 ? '#8a4a22' : x < 16 && y < 5 ? 'Y' : 'O')); },
  ],
  [ // teeth
    (c) => { const at = (x, y) => inOval(O, 3, 12, 8)(x, y) && y >= 3; maw(c, at, [5, 3, 30, 11]); form(c, [5, 3, 30, 11], at, (x, y) => (y > 8 ? 'z' : 'W')); for (const x of [9, 13, 17, 21, 25]) c.vline(x, 3, 9, '#a08a92'); form(c, [5, 3, 30, 13], (x, y) => !at(x, y) && at(x, y - 1), DARK); },
    (c) => { maw(c, laugh(O, 2, 11, 14), [6, 2, 29, 17], [O, 16, 6, 4]); for (let i = 0; i < 5; i += 1) c.rect(8 + i * 4, 2, 3, i === 0 || i === 4 ? 2 : 4, 'W'); },
    (c) => { maw(c, inOval(O, 7, 4, 4), [13, 2, 22, 11]); c.rect(15, 4, 3, 3, 'W'); c.rect(19, 4, 2, 3, 'W'); },
  ],
  [ // smirk
    (c) => { bow(c, (t) => [8 + t * 19, 9.4 - t ** 3 * 5.4 + Math.sin(t * Math.PI) * 1.4], (t) => 1.8 + Math.sin(t * Math.PI)); c.rect(26, 2, 2, 4, DARK); },
    (c) => { maw(c, (x, y) => { const k = (x - 8) / 20; return k > 0 && k < 1 && y > 7 - k * 4 && y < 7 - k * 4 + Math.sin(k ** 1.5 * Math.PI) * 11; }, [8, 2, 28, 17], [20, 14, 5, 4]); },
    (c) => { bow(c, (t) => [13 + t * 9, 8 - t ** 2 * 2.4], 2.2); },
  ],
  [ // tusks: they hang down on both sides
    (c) => { tusk(c, 9, 4, 10); tusk(c, 22, 4, 10); bow(c, (t) => [7 + t * 22, 4.4 + Math.sin(t * Math.PI) * 1.4], (t) => 2.2 + Math.sin(t * Math.PI) * 0.6); },
    (c) => { maw(c, laugh(O, 2, 11, 12.4), [6, 2, 29, 15], [O, 14, 5, 4]); tusk(c, 9, 2, 15); tusk(c, 22, 2, 15); c.rect(7, 1, 22, 1, DARK); },
    (c) => { maw(c, inOval(O, 7, 2.6, 3.4), [14, 3, 21, 11]); tusk(c, 9, 3, 9); tusk(c, 22, 3, 9); bow(c, (t) => [9 + t * 18, 3.4], 1.8); },
  ],
  [0, 1, 2].map((say) => (c) => { // a moustache, and a mouth under it
    if (say === 1) maw(c, laugh(O, 8, 7, 9.4), [9, 8, 26, 18], [O, 17, 4.4, 3]); else if (say === 2) maw(c, inOval(O, 13, 2.2, 2.4), [14, 9, 21, 16]); else { c.rect(13, 11, 10, 3, DARK); bow(c, (t) => [13 + t * 10, 12.6 + Math.sin(t * Math.PI) * 2.6], 2.4); }
    const lift = say === 1 ? 1 : 0; const half = (x, y) => { const k = Math.abs(x - O) / 16.6; if (k > 1) return false; const mid = 5.4 - lift + Math.sin(k * 3.4) * 2.6 - k * k * k * (4 + lift * 2); return Math.abs(y - mid) < 4.4 * Math.sqrt(1 - k) * (1 - 0.35 * Math.exp(-k * 14)) + 0.4; };
    form(c, [0, 0, 35, 13], (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => half(x + i, y + j)), DARK);
    form(c, [0, 0, 35, 13], half, (x, y) => (!half(x, y + 2) ? '#b9a285' : !half(x, y - 1) ? 'W' : Math.abs(((Math.abs(x - O) * 0.8 + y * 0.9) % 5) - 2.5) < 0.5 ? 'z' : 'w'));
    c.vline(17, 3, 4, '#b9a285'); c.vline(18, 3, 4, '#b9a285');
  }),
];
sheetOf('bigmouths', 3, 8, 36, 20, (c, kind, say) => SAY[kind][say](c));

// ---------------------------------------------------------------- the six rooms from far away, for the hill cut open
// Not the rooms made small: the few things each is known by, painted for this size. The floor is at y 57.
const MW = 157; const MH = 62; const MF = 57;
/** A box with a dark line, a lit top and left, a shaded foot and right. */
const block = (c, x, y, w, h, [low, mid, lit]) => { c.rect(x - 1, y - 1, w + 2, h + 2, 'k'); c.rect(x, y, w, h, mid); c.hline(x, y, w, lit); if (h > 3) c.hline(x, y + h - 1, w, low); if (w > 3) c.vline(x + w - 1, y + 1, h - 1, low); };
const PLANK = ['j', 'l', 'n'];
const beam = (c, x, y, w) => { c.rect(x - 1, y - 1, w + 2, 4, 'k'); c.hline(x, y, w, 'n'); c.hline(x, y + 1, w, 'l'); };
const stave = (c, x, y, h) => { c.rect(x - 1, y, 5, h, 'k'); c.vline(x, y, h, 'm'); c.vline(x + 1, y, h, 'l'); c.vline(x + 2, y, h, 'j'); };
const rungs = (c, x, y0, y1) => { for (let y = y0; y < y1; y += 1) { c.rect(x - 1, y, 10, 1, 'k'); if ((y - y0) % 5 === 2) c.hline(x, y, 8, 'm'); else if ((y - y0) % 5 === 3) c.hline(x, y, 8, 'j'); c.px(x, y, 'n'); c.px(x + 1, y, 'l'); c.px(x + 6, y, 'm'); c.px(x + 7, y, 'j'); } };
const pane = (c, cx, cy, r, { bars = 4, rim = ['j', 'l', 'n'], hills = true } = {}) => {
  oval(c, cx, cy, r + 0.45, r + 0.45, 'k'); form(c, [cx - r, cy - r, cx + r, cy + r], inOval(cx, cy, r - 0.55, r - 0.55), (x, y) => (x + y < cx + cy - r * 0.5 ? rim[2] : x + y > cx + cy + r * 0.5 ? rim[0] : rim[1])); oval(c, cx, cy, r - 2.55, r - 2.55, 'k');
  form(c, [cx - r, cy - r, cx + r, cy + r], inOval(cx, cy, r - 3.55, r - 3.55), (x, y) => { const [a, b] = [x - cx, y - cy]; if (hills && b > r * 0.3 + Math.sin(a / 3) * 1.2) return b > r * 0.3 + Math.sin(a / 3) * 1.2 + 1 ? '#6fae8c' : '#9ccf86'; return b < -r * 0.25 ? '#79bbe4' : b < r * 0.1 ? '#97cdea' : '#b9dff0'; });
  if (hills) { c.hline(cx - 5, cy - 2, 4, 'W'); c.hline(cx - 4, cy - 3, 2, 'W'); }
  for (let i = -r + 3; i <= r - 3; i += 1) { if (bars === 4) { c.px(cx + i, cy, i < 0 ? 'm' : 'l'); c.px(cx, cy + i, i < 0 ? 'm' : 'l'); } if (bars === 6) { c.px(cx, cy + i, 'm'); c.px(cx + i, cy + Math.round(i * 0.5), 'l'); c.px(cx + i, cy - Math.round(i * 0.5), 'l'); } }
  if (bars) c.rect(cx - 1, cy - 1, 3, 3, 'j'); if (bars) c.px(cx - 1, cy - 1, 'n');
};
const pots = (c, x, y, list) => { let at = x; for (const [w, h, [low, mid, lit], lid] of list) { c.rect(at - 1, y - h - 1, w + 2, h + 1, 'k'); c.rect(at, y - h, w, h, mid); c.vline(at, y - h, h, lit); c.vline(at + w - 1, y - h, h, low); if (lid) c.hline(at, y - h, w, lid); at += w + 1; } };
const wall = (c, base, dark, corner) => { c.rect(0, 0, MW, MH, base); field(c, MW, MF, (x, y) => { const d = Math.max(Math.abs(x - 78) / 92, 0) ** 2 + ((MF - y) / 74) ** 2; return d > 0.98 ? corner : d > 0.7 ? dark : null; }); };
const ground = (c, [top, mid, low], tufts) => { c.hline(0, MF, MW, top); c.rect(0, MF + 1, MW, 2, mid); c.rect(0, MF + 3, MW, 2, low); if (tufts) for (let x = 3; x < MW; x += 1) { const h = Math.max(0, Math.round(Math.sin(x * 1.7) + Math.sin(x * 0.61) * 0.9)); if (h) c.vline(x, MF - h, h, x % 3 ? 'g' : 'G'); } };
const FEW = { teal: ['a', '#2c9088', 'A'], red: ['R', 'x', 'X'], gold: ['o', 'O', 'Y'], blue: ['b', 'B', 'c'], plum: ['#5a2f5e', 'e', 'E'], green: ['v', 'V', 'g'], cream: ['Z', 'z', 'w'], iron: ['#232c3d', '#4a5c78', '#7c93b0'] };
const MINI = {
  nest(c) {
    wall(c, '2', '1', '0'); for (let x = 9; x < MW; x += 12) for (let y = 7 + ((x / 12) % 2 >= 1 ? 6 : 0); y < 36; y += 12) { c.vline(x, y, 3, '#2c4a4c'); c.px(x - 1, y, '#2c4a4c'); c.px(x + 1, y + 1, '#2c4a4c'); }
    c.rect(0, 43, MW, 14, '0'); c.hline(0, 42, MW, 'k'); c.hline(0, 43, MW, 'j'); for (let x = 2; x < MW; x += 14) { c.rect(x, 47, 11, 8, '1'); c.hline(x, 54, 11, '2'); }
    c.rect(3, 34, 34, 23, 'h'); for (const y of [44]) beam(c, 3, y, 34); pots(c, 6, 43, [[4, 5, FEW.gold, 'x'], [4, 4, FEW.red, 'w'], [4, 6, FEW.green, 'z'], [4, 5, FEW.plum, 'w'], [4, 4, FEW.gold, 'x']]); pots(c, 7, 56, [[7, 6, PLANK], [6, 5, FEW.cream], [7, 6, ['R', 'x', 'X']]]); // the shelves under the bed
    beam(c, 1, 32, 39); stave(c, 2, 34, 23); stave(c, 35, 34, 23);
    block(c, 4, 23, 7, 7, ['z', 'w', 'W']); block(c, 11, 25, 22, 6, FEW.red); for (let x = 14; x < 33; x += 6) c.rect(x, 27, 2, 2, 'w'); c.vline(11, 25, 6, 'w'); stave(c, 1, 18, 13); stave(c, 33, 21, 10); c.rect(1, 17, 3, 1, 'O'); c.rect(33, 20, 3, 1, 'O');
    rungs(c, 43, 27, 57);
    pane(c, 80, 20, 14); for (const [x, way] of [[61, 1], [95, -1]]) { form(c, [x - 1, 4, x + 5, 36], (i, j) => { const k = way > 0 ? i - x : x + 4 - i; return j >= 5 && j < 36 && k >= 0 && k < (j < 22 ? 5 - (j - 5) * 0.12 : 3 + (j - 22) * 0.12); }, (i) => ['#5a2f5e', 'e', 'E', 'e', '#5a2f5e'][Math.abs(i - x) % 5], 'k'); c.hline(x, 22, 4, 'O'); } c.rect(58, 3, 45, 3, 'k'); c.hline(59, 4, 43, 'm'); c.px(58, 4, 'O'); c.px(102, 4, 'O');
    beam(c, 64, 38, 33); block(c, 69, 32, 10, 5, FEW.teal); c.rect(70, 33, 4, 3, 'k'); c.rect(75, 34, 3, 1, 'O'); rows(c, 86, 32, ['.oO.', '.OO.', 'oOOY', 'oooO', '.jj.']); // the radio and the bell
    c.vline(112, 0, 22, 'z'); c.vline(150, 0, 22, 'z'); beam(c, 108, 22, 46); rows(c, 124, 11, ['..OOY..', '.oOOYY.', '.oOOOY.', 'ooOOOYY', '...j...', '...l...', '..jll..', '.jllll.', '.......']); block(c, 138, 15, 3, 6, FEW.blue); block(c, 142, 14, 3, 7, FEW.red); block(c, 146, 16, 3, 5, FEW.green);
    oval(c, 131, 43, 15.45, 14.45, 'k'); form(c, [116, 29, 146, 57], (x, y) => y < 57 && inOval(131, 43, 14.45, 13.45)(x, y), (x, y) => (Math.round(Math.atan2(y - 43, x - 131) * 3.2) % 2 ? 'D' : '#5f5a69')); oval(c, 131, 43, 11.45, 11.45, 'k'); form(c, [120, 32, 142, 56], inOval(131, 43, 10.45, 10.45), (x) => (x < 124 ? 'X' : x === 127 || x === 132 || x === 137 ? 'R' : 'x')); oval(c, 131, 42, 3.45, 3.45, 'O'); oval(c, 131, 42, 1.45, 1.45, 'B'); c.rect(138, 44, 2, 2, 'Y'); for (const y of [36, 49]) { c.hline(121, y, 7, '#232c3d'); }
    ground(c, ['G', 'g', 'V'], true);
  },
  kitchen(c) {
    wall(c, '#4a2c30', '#3d2429', '#2f1b21'); for (let x = 50; x < MW; x += 10) for (let y = 6 + ((x / 10) % 2 ? 5 : 0); y < 26; y += 10) { c.px(x, y, '#613a3a'); c.px(x + 1, y + 1, '#613a3a'); c.px(x - 1, y + 1, '#613a3a'); }
    c.rect(0, 36, MW, 21, '#1b3f44'); for (let y = 36; y < 57; y += 5) { c.hline(0, y, MW, '#14323a'); for (let x = (y % 2) * 4; x < MW; x += 8) c.vline(x, y, 5, '#14323a'); } c.hline(0, 35, MW, 'k'); c.hline(0, 36, MW, '#3b6a68');
    c.rect(8, 0, 18, 14, 'k'); c.rect(9, 0, 16, 13, '#7a3a34'); for (let y = 2; y < 13; y += 3) { c.hline(9, y, 16, '#54262a'); for (let x = 10 + (y % 2) * 3; x < 25; x += 6) c.vline(x, y - 2, 2, '#54262a'); } // chimney, copper hood, stove with its fire
    form(c, [2, 13, 33, 26], (x, y) => y >= 13 && y < 27 && Math.abs(x - 17) <= 7 + ((y - 13) / 13) ** 1.8 * 9, (x, y) => shade(['#8a4326', '#c4622c', 'o', 'O', 'Y'], 0.72 - (x - 17) * 0.034 - (y > 23 ? 0.12 : 0)), 'k'); c.hline(1, 26, 33, 'O'); c.hline(1, 27, 33, '#8a4326');
    block(c, 3, 34, 29, 23, ['#54262a', '#7a3a34', '#a1564a']); for (let y = 38; y < 57; y += 5) { c.hline(3, y, 29, '#54262a'); for (let x = 7 + (y % 2) * 5; x < 32; x += 10) c.vline(x, y - 4, 4, '#54262a'); } form(c, [9, 42, 26, 56], (x, y) => y >= 47 || inOval(17.5, 48, 8.4, 6.4)(x, y) && y < 57, '#1a0c10', 'k'); rows(c, 11, 47, ['......o......', '..o..oO..o...', '..oo.OOo.oo..', '.oOO.OYOoOo..', '.oOYOOYYOOYo.', 'oOYYYYWYYYYOo', 'oOYWWYWWYWYOo', '.jljljjljljj.', 'jjljjljjjljlj'].map((r) => r)); block(c, 1, 31, 33, 3, ['#4f4a58', 'D', 'f']); rows(c, 10, 24, ['....f....', '.fDDDDDd.', 'DfDDDDDdD', '.fDDDDDd.', '.fDDDDDd.', '..DDDDd..', '.........']);
    pane(c, 78, 17, 12);
    block(c, 50, 37, 56, 3, PLANK); block(c, 52, 42, 14, 15, PLANK); block(c, 90, 42, 14, 15, PLANK); c.rect(67, 41, 22, 16, 'k'); for (let x = 68; x < 88; x += 1) c.vline(x, 43, 14, ['R', 'x', 'X', 'x', 'x'][x % 5]); c.hline(67, 42, 22, 'O'); for (const x of [58, 96]) { rows(c, x - 1, 46, ['h.h', 'hhh', '.h.']); }
    rows(c, 55, 30, ['.....gg....', '...oOVoo...', '.oOOoOoooo.', 'oOOoOOooo8.', 'oOOoOOooo8.', '.oOoOOoo8..'].map((r) => r.replace(/8/g, 'j'))); c.rect(76, 32, 9, 4, 'k'); c.hline(77, 32, 7, 'C'); c.rect(78, 33, 5, 3, 'B'); rows(c, 77, 29, ['.xX.OY.', 'xXxOOYx']); pots(c, 92, 36, [[4, 6, FEW.cream, 'x'], [4, 5, FEW.teal, 'w']]);
    c.rect(108, 5, 42, 3, 'k'); c.hline(109, 6, 40, '#7c93b0'); for (const [x, r] of [[115, 5], [128, 4], [139, 3]]) { oval(c, x, 13 + r, r + 1.45, r + 1.45, 'k'); oval(c, x, 13 + r, r + 0.45, r + 0.45, (i, j) => (i + j < x + 13 + r - 1 ? 'O' : 'o')); oval(c, x, 13 + r, r - 1.55, r - 1.55, (i, j) => (i + j > x + 13 + r + 1 ? '#c4622c' : '#8a4326')); c.rect(x - 1, 9, 3, 5, 'k'); c.vline(x, 8, 5, 'O'); } c.vline(147, 7, 7, 'D'); c.rect(146, 13, 3, 3, 'f');
    c.rect(119, 29, 36, 28, 'h'); beam(c, 118, 28, 38); beam(c, 120, 42, 34); stave(c, 117, 30, 27); stave(c, 152, 30, 27); rows(c, 122, 36, ['....OO...', '..OOYYO..', 'OOYYYOYo.', 'OYOYYYYo.', 'OYYYOYYo.']); pots(c, 135, 41, [[5, 6, FEW.gold, 'x'], [5, 5, FEW.red, 'w'], [4, 7, FEW.green, 'z']]);
    oval(c, 128, 51, 6.45, 5.45, 'k'); oval(c, 128, 51, 5.45, 4.45, ['j', 'l', 'm', 'n']); c.vline(128, 47, 9, 'j'); c.vline(125, 48, 7, 'j'); c.vline(131, 48, 7, 'j'); block(c, 138, 50, 12, 6, ['j', 'm', 'n']); rows(c, 138, 46, ['.gG..gG..gG.', 'gGgGgGggGgGg', 'oOooOoOoooOo']);
    ground(c, ['#c98b5a', '#8a5238', '#5b3634']); for (let x = 8; x < MW; x += 16) c.vline(x, MF, 5, '#5b3634');
  },
  pond(c) {
    wall(c, '#1d4a50', '#173c44', '#112d36'); for (let j = 0; j < 7; j += 1) for (let i = -1; i < 7; i += 1) { const x = i * 27 + (j % 2) * 13 + ((j * 7) % 5); const y = j * 8 + 1; c.hline(x + 2, y, 21, '#27595c'); c.hline(x + 1, y + 6, 23, '#0f2932'); c.vline(x + 24, y + 1, 5, '#0f2932'); }
    form(c, [0, 22, 38, 57], (x, y) => y >= 30 && x < 30 + Math.sin(y / 4) * 2, (x, y) => (y > 48 ? '#0b1a22' : '#0e222b')); // the cave
    for (const [x, w, h, k] of [[8, 6, 20, FEW.teal], [3, 5, 11, FEW.teal], [15, 5, 13, FEW.plum], [21, 4, 8, FEW.teal]]) { form(c, [x - 1, 57 - h, x + w, 57], (i, j) => i >= x && i < x + w && j < 57 && j >= 57 - h + Math.abs(i - x - w / 2 + 0.5) * 1.6, (i) => (i < x + w * 0.35 ? '#c8f4ea' : i < x + w * 0.7 ? k[2] : k[1]), 'k'); }
    form(c, [0, 24, 42, 31], (x, y) => y >= 25 + Math.sin(x / 5) && y < 31 + Math.sin(x / 3) * 1.4 && x < 41, (x, y) => (y < 27 ? 'G' : y < 28 ? 'g' : y < 29 ? '#7f9a92' : '#54706e'), 'k'); for (const [x, l] of [[7, 5], [16, 7], [27, 4]]) { for (let j = 0; j < l; j += 1) c.hline(x - (l - j > 3 ? 1 : 0), 31 + j, l - j > 3 ? 3 : 1, '#54706e'); }
    rungs(c, 43, 21, 57);
    c.vline(62, 0, 9, '#4f4a58'); rows(c, 58, 8, ['...f...', '..ddd..', '.dOYOd.', '.dYWYd.', '.dYWYd.', '.dOYOd.', '.ddddd.']);
    pane(c, 98, 14, 12, { bars: 0, rim: ['#3d5557', '#6b8583', '#a3b8b0'] }); for (let a = 0; a < 6.2; a += 0.7) c.px(Math.round(98 + Math.cos(a) * 11), Math.round(14 + Math.sin(a) * 11), '#2b4144');
    for (const [x, y, rx, ry] of [[119, 7, 7, 6], [121, 21, 7, 6], [118, 35, 7, 6], [120, 49, 8, 7], [146, 5, 7, 6], [148, 19, 7, 7], [146, 34, 7, 6], [147, 49, 8, 7]]) { oval(c, x, y, rx + 1.45, ry + 1.45, 'k'); oval(c, x, y, rx + 0.45, ry + 0.45, ['#33494c', '#4e6a6a', '#7f9a92', '#b3c6bd']); }
    c.rect(127, 0, 12, 57, '#1c6c86'); for (let y = 0; y < 57; y += 1) for (const [x, p, k] of [[128, 9, 'C'], [131, 13, '#6cc3dc'], [133, 7, '#3f9cc0'], [136, 11, 'C']]) if ((y + p) % (p + 5) < p) c.px(x, y, k); c.vline(126, 0, 57, 'k'); c.vline(139, 0, 57, 'k'); // the water that falls
    for (const [x, y, r] of [[125, 55, 3], [130, 54, 4], [136, 54, 4], [141, 55, 3]]) oval(c, x, y, r + 0.45, r * 0.7 + 0.45, 'C'); for (const [x, y, r] of [[129, 53, 2], [135, 53, 2]]) oval(c, x, y, r + 0.45, r * 0.6 + 0.45, 'W');
    ground(c, ['#c9b586', '#8f7a5c', '#5f4a42']);
    form(c, [56, 54, 116, 61], (x, y) => y >= 56 && y < 62 && inOval(86, 56, 28, 5.6)(x, y), (x, y) => (y === 56 ? 'C' : y < 58 ? '#4fb0d0' : y < 60 ? '#2f86ae' : '#1f6488'), '#5f4a42'); for (const [x, y, w] of [[64, 57, 7], [84, 58, 10], [100, 57, 6]]) c.hline(x, y, w, 'C'); // the pool
    for (const [x, w] of [[70, 11], [92, 9]]) { oval(c, x + w / 2, 55.4, w / 2 + 0.4, 1.5, 'V'); c.hline(x + 1, 54, w - 3, 'G'); } rows(c, 73, 49, ['..E..', '.EWE.', 'EeYeE', '.eEe.']);
    for (const [x, y, h] of [[57, 34, 23], [62, 41, 16], [109, 38, 19]]) { c.rect(x - 1, y - 7, 4, 8, 'k'); c.vline(x, y - 8, 2, 'l'); c.rect(x, y - 6, 2, 6, 'l'); c.vline(x, y - 6, 6, 'm'); c.vline(x, y, h, 'g'); c.line(x - 1, 56, x - 4, 46, 'V'); c.line(x + 1, 56, x + 3, 47, 'G'); }
  },
  workshop(c) {
    wall(c, '#26303f', '#1e2734', '#161d29'); for (let y = 7; y < 57; y += 8) { c.hline(0, y, MW, '#161d29'); c.hline(0, y + 1, MW, '#2f3b4c'); for (let x = 11 + ((y * 13) % 31); x < MW; x += 44) c.vline(x, y + 1, 7, '#161d29'); }
    pane(c, 30, 24, 10);
    const cog = (x, y, r, n, [low, mid, lit], hole) => { const at = (i, j) => { const d = Math.hypot(i - x, j - y); const a = Math.atan2(j - y, i - x) * n; return d <= r || (d <= r + 2.2 && Math.sin(a) > 0.1); }; form(c, [x - r - 3, y - r - 3, x + r + 3, y + r + 3], at, (i, j) => ((i - x) + (j - y) * 1.2 < -r * 0.5 ? lit : (i - x) + (j - y) * 1.2 > r * 0.8 ? low : mid), 'k'); oval(c, x, y, hole + 1.45, hole + 1.45, 'k'); return hole; };
    cog(107, 9, 5, 7, FEW.iron, 0); oval(c, 107, 9, 1.45, 1.45, '#1e2734'); cog(88, 17, 12, 12, ['#8a4326', 'o', 'O'], 7); oval(c, 88, 17, 7.45, 7.45, 'w'); for (const [x, y] of [[88, 11], [88, 23], [82, 17], [94, 17]]) c.px(x, y, 'j'); c.vline(88, 12, 6, 'k'); c.hline(88, 17, 4, 'k'); c.px(88, 17, 'x');
    c.vline(88, 31, 12, '#8a4326'); oval(c, 88, 44, 3.45, 3.45, 'k'); oval(c, 88, 44, 2.45, 2.45, ['o', 'O', 'Y']);
    block(c, 122, 5, 29, 18, ['#1f3a6a', '#2c5590', '#5a86c8']); rows(c, 126, 8, ['....CCCCCCCCC....C..', '..CC.........CC.CC..', '.C.............CCC..', 'C...............CC..', 'C...............CC..', '.C.............CCC..', '..CC.........CC.CC..', '....CCCCCCCCC....C..', '......C...C.........', '.....CCCCCCC........', '.....C.C.C.C........', '......CCCCC.........']); c.hline(127, 11, 14, '#5a86c8'); // the airship that will be built
    c.rect(118, 33, 36, 24, '#141a24'); beam(c, 117, 31, 38); beam(c, 119, 45, 34); stave(c, 116, 33, 24); stave(c, 151, 33, 24); pots(c, 121, 44, [[7, 7, FEW.blue, 'f'], [7, 7, FEW.red, 'f'], [7, 7, FEW.gold, 'f']]); for (const x of [122, 130, 138]) { c.hline(x + 1, 35, 3, 'D'); } for (const [x, y, w] of [[121, 54, 17], [121, 51, 14]]) block(c, x, y, w, 2, PLANK); rows(c, 142, 48, ['w.c.x', 'w.c.x', 'jmmnj', 'jllmj', 'jmmnj', 'jllmj', 'jmmnj', 'jllmj', 'jllmj']);
    rungs(c, 104, 26, 57);
    beam(c, 44, 38, 42); c.rect(43, 41, 44, 1, 'k'); block(c, 47, 42, 12, 15, PLANK); for (const y of [46, 51]) { c.hline(47, y, 12, 'i'); c.rect(52, y - 2, 2, 1, 'O'); } c.rect(52, 55, 2, 1, 'O'); stave(c, 80, 42, 15); block(c, 63, 49, 14, 8, FEW.red); c.hline(63, 52, 14, 'R'); c.rect(69, 51, 3, 3, 'O'); c.rect(66, 46, 8, 1, 'k'); c.hline(67, 47, 6, 'D'); // the bench, and on it what is being made
    rows(c, 49, 26, ['...O.....', '...d.....', '.ffffDD..', '.fkfkDD..', '.fkfkDD..', '.ffffDD..', '...dd....', 'ffffDDDD.', 'fxfOfDDd.', 'ffffDDDd.', '.ffDDDd..'].map((r) => r)); rows(c, 66, 32, ['....mn', '...ml.', 'DDDD..', 'DffD..', 'DDDD..'].map((r) => r)); c.rect(75, 34, 7, 3, 'k'); c.rect(76, 34, 5, 3, '#7c93b0');
    block(c, 47, 12, 26, 11, ['i', 'j', 'l']); rows(c, 50, 13, ['DDDDf....mm.', '..m......mm.', '..m.....fff.', '..l.....fff.', '..l.....fff.', '..l......f..', '..l.........']); rows(c, 63, 13, ['.f.f...', '.fff...', '..f....', '..f..mm', '..f..ff', '..f..ff', '.fff.f.', '.f.f.f.']); // hammer, brush, spanner
    c.rect(2, 41, 32, 16, '#141a24'); beam(c, 1, 40, 34); stave(c, 1, 42, 15); stave(c, 31, 42, 15); block(c, 7, 46, 10, 11, ['j', 'm', 'n']); c.rect(8, 50, 8, 1, 'j'); rows(c, 7, 42, ['.n..w...m.', '.n..w..mm.', '.l..z..l..', '.l..z.l...']); oval(c, 24, 51, 5.45, 5.45, 'k'); oval(c, 24, 51, 4.45, 4.45, ['Z', 'z', 'w']); oval(c, 24, 51, 1.45, 1.45, 'k');
    ground(c, ['#8a7a68', '#5e5148', '#3d342f']); for (let x = 12; x < MW; x += 21) c.vline(x, MF, 5, '#3d342f');
  },
  attic(c) {
    wall(c, '#3b3160', '#322a54', '#2a2346'); for (let x = 6; x < MW; x += 11) { c.vline(x, 0, MF, '#2a2346'); c.vline(x + 1, 0, MF, '#443a6e'); }
    form(c, [60, 14, 130, 57], inShape([88, 24, 72, 30, 88, 57, 132, 57]), (x) => (x % 11 === 6 ? '#40365e' : '#54497f')); // the light of the window
    const roof = (x) => 26 - (x < 78 ? x : 156 - x) * 0.36; for (let x = 0; x < MW; x += 1) { const y = Math.round(roof(x)); c.vline(x, 0, Math.max(0, y), x % 9 === 4 ? '#1a1630' : '#221c3c'); c.vline(x, y - 1, 5, 'k'); c.px(x, y, 'n'); c.vline(x, y + 1, 2, 'l'); c.px(x, y + 2, 'j'); }
    c.rect(75, 0, 7, 4, 'k'); c.rect(76, 0, 5, 3, 'z');
    pane(c, 78, 19, 12, { bars: 6 });
    c.vline(48, 11, 6, 'Z'); rows(c, 43, 16, ['....O....', '..OOOOO..', '.O.O.O.O.', 'O..O.O..O', 'O..O.O..O', 'O..O.O..O', 'O..O.O..O', 'OOOOOOOOO', '.ooooooo.']); // a cage nobody lives in
    c.rect(1, 36, 30, 21, '#1f1a36'); beam(c, 0, 34, 34); stave(c, 29, 36, 21); block(c, 4, 38, 9, 19, PLANK); oval(c, 8, 42, 2.45, 2.45, 'w'); c.vline(8, 41, 2, 'k'); c.vline(8, 46, 6, 'O'); c.rect(7, 51, 3, 2, 'Y'); oval(c, 21, 45, 5.45, 7.45, 'k'); oval(c, 21, 45, 4.45, 6.45, 'O'); oval(c, 21, 45, 3.45, 5.45, '#7d9ec8'); c.line(19, 46, 22, 41, 'C'); rungs(c, 35, 30, 57);
    block(c, 56, 41, 28, 7, PLANK); block(c, 54, 49, 32, 8, PLANK); c.vline(70, 41, 7, 'j'); c.hline(54, 52, 32, 'j'); c.rect(61, 43, 3, 3, 'h'); c.px(62, 42, 'h'); rows(c, 75, 42, ['.h.', 'hhh', '.h.', '.h.']); block(c, 64, 52, 12, 3, FEW.cream); // two crates and a chest
    block(c, 93, 50, 22, 7, FEW.plum); block(c, 95, 43, 18, 6, FEW.teal); block(c, 98, 37, 12, 5, FEW.red); c.vline(104, 37, 20, 'Y'); c.vline(103, 37, 20, 'O'); rows(c, 100, 33, ['wW.Ww', '.wWw.', '..w..']);
    rows(c, 134, 30, ['...j...', '...w...', '..zwz..', '.zwwww.', 'zwwwwwZ', 'zwwwwwZ', '.zwwwZ.', '.OOOOo.', '.zwwwZ.', 'zwwwwwZ', 'zwwwwZZ', '.zzzZZ.', '...j...', '...l...', '...l...', '...l...', '...l...', '...l...', '...l...', '...l...', '..jlj..', '.jljlj.', 'jl.j.lj', 'l..j..l', 'j..j..j', '...j...', '...j...'].map((r) => r)); // the dressmaker's dummy
    for (const [dx, dy] of [[-15, -4], [-12, 5], [-6, 12], [0, 15]]) c.line(155, 31, 155 + dx, 31 + dy, '#6f65a0'); for (const r of [5, 10]) for (let a = Math.PI / 2; a < Math.PI + 0.26; a += 0.06) c.px(Math.round(155 + Math.cos(a) * r), Math.round(31 + Math.sin(a) * r), '#6f65a0'); // a cobweb under the eaves
    ground(c, ['#a0714a', '#6a4638', '#45272a']); for (let x = 10; x < MW; x += 18) c.vline(x, MF, 5, '#45272a');
  },
  stage(c) {
    wall(c, '#3a1f3c', '#311a34', '#26142a'); for (let x = 4; x < MW; x += 8) c.vline(x, 0, 44, '#2d1730'); c.hline(0, 44, MW, 'k'); c.hline(0, 45, MW, 'l'); c.rect(0, 46, MW, 11, '#26142a'); for (let x = 2; x < MW; x += 12) c.rect(x, 48, 9, 7, '#3a1f3c');
    // the stage: a night of painted paper between two curtains
    c.rect(43, 1, 92, 56, 'k'); form(c, [48, 8, 130, 50], () => true, (x, y) => (y < 18 ? '#141a48' : y < 28 ? '#1e2a66' : y < 37 ? '#2f4488' : '#4a68a8'));
    for (const [x, y] of [[62, 16], [76, 13], [90, 18], [84, 24], [116, 27]]) { c.px(x, y, 'W'); } oval(c, 110, 18, 5.45, 5.45, 'Y'); oval(c, 107, 16, 4.45, 4.45, '#141a48'); 
    for (let x = 48; x < 131; x += 1) { const y = Math.round(39 + Math.sin(x / 9) * 2); c.vline(x, y, 50 - y, '#1f5a54'); c.px(x, y, '#3f8f72'); } for (const [x, y, w, h] of [[82, 29, 5, 13], [88, 24, 6, 18], [95, 29, 5, 13]]) { c.rect(x, y, w, h, '#4a3a78'); c.vline(x, y, h, '#6a58a4'); for (let j = 0; j < 4; j += 1) c.hline(x + Math.floor(j * w / 8), y - 1 - j, w - 2 * Math.floor(j * w / 8), '#a34a62'); c.rect(x + 2, y + 4, 2, 2, 'Y'); } for (const x of [66, 73, 116]) for (let j = 0; j < 11; j += 1) c.hline(x - Math.floor((j % 6) / 2) - (j > 5 ? 1 : 0), 33 + j, 1 + 2 * (Math.floor((j % 6) / 2) + (j > 5 ? 1 : 0)), j % 6 < 2 ? '#3f8f72' : '#1c6458');
    for (const way of [0, 1]) for (let y = 8; y < 50; y += 1) { const w = Math.round(y < 30 ? 13 - (y - 8) * 0.28 : 7 + (y - 30) * 0.14); for (let i = 0; i < w; i += 1) c.px(way ? 130 - i : 48 + i, y, ['R', 'x', 'X', 'x', 'R'][i % 5]); c.px(way ? 130 - w : 48 + w, y, 'k'); } for (const x of [48, 124]) c.hline(x, 30, 7, 'O');
    for (let x = 48; x < 131; x += 1) { const h = 4 + Math.round(Math.abs(Math.sin((x - 48) / 13.2 * Math.PI)) * 4); c.vline(x, 8, h, ['x', 'X', 'x', 'R'][x % 4]); c.px(x, 8 + h, 'O'); }
    c.rect(43, 1, 92, 7, 'k'); c.rect(44, 2, 90, 5, 'O'); c.hline(44, 2, 90, 'Y'); c.rect(46, 4, 86, 2, 'R'); for (let x = 49; x < 132; x += 7) if (Math.abs(x - 89) > 6) c.rect(x, 4, 2, 2, 'Y'); oval(c, 89, 5, 5.45, 5.45, 'k'); oval(c, 89, 5, 4.45, 4.45, 'O'); rows(c, 86, 2, ['...x...', '..xxx..', 'xxxxxxx', '.xxxxx.', '.xx.xx.'].map((r) => r)); 
    for (const x of [44, 131]) { c.rect(x - 1, 7, 5, 50, 'k'); c.vline(x, 8, 49, 'Y'); c.vline(x + 1, 8, 49, 'O'); c.vline(x + 2, 8, 49, 'o'); }
    c.rect(47, 49, 84, 8, 'k'); c.rect(48, 50, 82, 2, 'l'); c.hline(48, 50, 82, 'n'); c.rect(48, 53, 82, 4, 'R'); for (let x = 52; x < 128; x += 8) c.rect(x, 53, 2, 2, 'Y');
    // the box office, and the light over it
    rungs(c, 33, 30, 57); block(c, 3, 33, 27, 24, PLANK); c.rect(6, 41, 21, 8, 'O'); c.hline(6, 41, 21, 'Y'); for (let x = 9; x < 27; x += 4) c.vline(x, 41, 8, 'o'); c.rect(14, 46, 5, 3, 'k'); c.hline(3, 49, 27, 'n'); for (let x = 3; x < 30; x += 1) c.vline(x, 33, 4 + ((x % 5) < 3 ? 1 : 0), Math.floor((x - 3) / 4) % 2 ? 'w' : 'x'); c.rect(6, 51, 9, 5, 'j'); c.rect(18, 51, 9, 5, 'j');
    c.vline(17, 0, 14, 'o'); rows(c, 8, 13, ['.Y.....Y.....Y....'.slice(0, 18), '.W.....W.....W....', '.w.....w.....w....', '.oOooooOoooooOo...', '...oOOOOOOOo......', '......oOo.........'].map((r) => ` ${r}`));
    oval(c, 147, 20, 7.45, 7.45, 'k'); oval(c, 147, 20, 6.45, 6.45, 'O'); oval(c, 147, 20, 4.45, 4.45, '#97cdea'); block(c, 141, 31, 12, 12, FEW.cream); c.rect(142, 32, 10, 3, 'x'); rows(c, 144, 36, ['.kkk..', '.kkk..', '.xxx..', 'kkkkk.']); // a poster with a tall hat
    ground(c, ['#c44f58', '#8f2f42', '#5a1f30']); c.hline(0, MF + 2, MW, 'O'); c.hline(0, MF + 3, MW, '#8f2f42');
  },
  boards(c) { // a door that has been shut for long. Somebody has left a light on behind it.
    c.rect(0, 0, MW, MH, '#1c1117'); for (let y = 0; y < MF; y += 8) { c.hline(0, y, MW, '#150c11'); for (let x = (y % 16) + 5; x < MW; x += 24) c.vline(x, y, 8, '#150c11'); }
    c.rect(28, 0, 101, MF, 'k'); for (const x0 of [30, 80]) for (let x = 0; x < 47; x += 1) c.vline(x0 + x, 2, MF - 2, x % 12 === 11 ? '#1f141a' : x % 12 === 0 ? '#4a3034' : '#38242a'); c.rect(77, 0, 3, MF, '#c9853a'); c.vline(78, 0, MF, 'Y'); c.vline(76, 0, MF, '#5e3a30'); c.vline(80, 0, MF, '#5e3a30');
    c.rect(0, MF, MW, 5, '#150c11'); c.hline(0, MF, MW, '#38242a'); form(c, [60, 57, 97, 61], inShape([77, 57, 80, 57, 92, 62, 65, 62]), (x, y) => (Math.abs(x - 78) < 2 + (y - 57) ? '#c9853a' : '#5e3a30'));
    const slat = (x0, y0, x1, y1, h) => { const n = x1 - x0; const at = (x) => Math.round(y0 + ((y1 - y0) * (x - x0)) / n); for (let x = x0; x <= x1; x += 1) { const y = at(x); c.vline(x, y - 1, h + 2, 'k'); if (x === x0 || x === x1) continue; c.vline(x, y, h, '#7a5140'); c.px(x, y, '#a87850'); c.px(x, y + h - 1, '#4a2b2c'); } for (const [t, l, d] of [[0.12, 15, 3], [0.36, 22, 5], [0.62, 18, 3], [0.82, 12, 5]]) for (let i = 0; i < l; i += 1) { const x = Math.round(x0 + t * n) + i; if (x < x1 - 2) c.px(x, at(x) + d, '#5d3a32'); } for (const x of [x0 + 4, x1 - 5]) { const y = at(x) + Math.floor(h / 2) - 1; c.rect(x - 1, y - 1, 4, 4, '#4a2b2c'); c.rect(x - 1, y - 1, 3, 3, 'D'); c.px(x - 1, y - 1, 'W'); c.px(x + 1, y + 1, 'd'); } };
    slat(17, 43, 148, 8, 9); slat(3, 11, 140, 7, 9); slat(12, 43, 154, 47, 9);
    // a cobweb in the corner, and who lives in it
    const spokes = [[-30, 1], [-25, 13], [-15, 22], [-2, 27]]; for (const [dx, dy] of spokes) c.line(156, 0, 156 + dx, dy, '#a99fae'); for (const r of [9, 16, 23]) for (let k = 0; k < 3; k += 1) { const [[ax, ay], [bx, by]] = [spokes[k], spokes[k + 1]].map(([i, j]) => { const l = Math.hypot(i, j); return [156 + (i / l) * r, (j / l) * r]; }); const [mx, my] = [(ax + bx) / 2 + r * 0.07, (ay + by) / 2 - r * 0.07]; c.line(Math.round(ax), Math.round(ay), Math.round(mx), Math.round(my), '#a99fae'); c.line(Math.round(mx), Math.round(my), Math.round(bx), Math.round(by), '#a99fae'); }
    c.vline(148, 23, 8, '#a99fae'); rows(c, 144, 29, ['p.......p', '.p.ppp.p.', '..pgggp..', 'pppWgWppp', '..pgggp..', '.p.ppp.p.', 'p.......p'], { p: '#6a4e72', g: '#9a7ca0' });
  },
};
for (const [name, draw] of Object.entries(MINI)) sprite(`kiplings_mini${name}`, { w: MW, h: MH }, draw);
})();
