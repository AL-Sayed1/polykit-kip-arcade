// Kiplings: the parts they are put together from. They are drawn in greys and stand-in colours; which colours a Kipling
// really has comes from its genes (arcade/kiplings/body.js). `node .art/build.js parts <claude-pxl folder>` writes them into
// arcade/kiplings/parts.js as rows of the keys below. Names without an underscore stay out of assets/.
//
//   1 to 5   the main colour, dark to light        a b c d A   the second colour, dark to light
//   i I      inside an ear        w e   white and dark of an eye        m t   a mouth and a tongue        h   a cheek
//   g G      leaf green           y Y   a bobble that shines                o   fire
//   R x X    red cloth, dark to light      B C j   blue      v V   violet      n N u   straw      z s S   tin
const PART_KEYS = {
  1: '#202020', 2: '#505050', 3: '#808080', 4: '#b0b0b0', 5: '#e0e0e0',
  a: '#202060', b: '#4040a0', c: '#6868c8', d: '#9898e8', e: '#101018',
  A: '#c8c8ff',
  o: '#ff7a2e',
  i: '#f0a8a0', I: '#c06868', w: '#ffffff', m: '#5a1828', t: '#ff7088', h: '#ff9890', g: '#58b058', G: '#2c6c48', y: '#ffc030', Y: '#fff0b0',
  // cloth, straw and tin, for what they wear; the same colours as FIXED in body.js
  R: '#9c2b34', x: '#d4483f', X: '#ff8a70', B: '#2b3f7e', C: '#4a78c8', j: '#8fc0f0', n: '#a8763a', N: '#e0b45c', u: '#f7dc94', z: '#58647a', s: '#9aa7b8', S: '#dbe4ee', v: '#4a2c78', V: '#7d52b8',
};
pal(PART_KEYS);

// ---------------------------------------------------------------- bodies
// Half the width of every row, from the top. Light falls from the top left, as on everything in Kip's world.
const BODIES = {
  dumpling: [4, 7, 8, 9, 10, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 11, 11, 10, 9, 8, 5],
  bean: [3, 5, 6, 7, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 9, 9, 9, 8, 8, 7, 5],
  pear: [4, 6, 7, 7, 8, 8, 8, 7, 7, 8, 9, 10, 11, 12, 12, 13, 13, 13, 13, 13, 12, 12, 10, 8],
  loaf: [7, 10, 12, 13, 14, 14, 15, 15, 15, 15, 15, 15, 15, 14, 14, 13, 11],
  gumdrop: [3, 5, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 10, 10, 11, 12, 13, 14, 14, 14, 13],
  drop: [1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 10, 10, 9, 7],
  mallow: [8, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 8],
  ghost: [4, 6, 7, 8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 10, 10, 10, 10, 11, 11, 12, 12, 12],
  snowman: [4, 6, 7, 8, 8, 9, 9, 9, 8, 8, 7, 8, 10, 11, 12, 13, 13, 13, 13, 13, 13, 12, 11, 9],
  toadstool: [4, 7, 9, 11, 12, 13, 14, 14, 15, 15, 14, 12, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 8, 6],
  pancake: [8, 11, 13, 15, 15, 16, 16, 16, 16, 15, 14, 12],
  pillar: [4, 5, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 5],
};
Object.entries(BODIES).forEach(([name, rows], n) => {
  sprite(`klBody${n}`, { w: 32, h: 28 }, (c) => {
    const top = 28 - rows.length;
    const widest = Math.max(...rows);
    rows.forEach((half, j) => {
      const v = (j + 0.5) / rows.length;
      for (let i = -half; i < half; i += 1) {
        // Light lies on it as a round patch, up on the left; shadow is a crescent along the far edge.
        const x = (i + 0.5) / (half * 0.3 + widest * 0.7);
        const y = (v * 2 - 1) * Math.min(1.1, rows.length / 22);
        const far = Math.hypot(x + 0.34, (y + 0.44) * 0.94);
        const rim = Math.abs(x) > 0.2 && i > half - 3 && v > 0.3 ? 0.16 : 0;
        c.px(16 + i, top + j, far < 0.2 ? '5' : far < 0.5 ? '4' : far + rim < 1.16 ? '3' : far + rim < 1.5 ? '2' : '1');
      }
    });
    if (name === 'drop') { c.px(17, top - 1, '4'); c.px(18, top - 1, '3'); c.px(17, top, '3'); }
    if (name === 'ghost') for (const x of [7, 14, 21]) { c.rect(x, 27, 3, 1, '_'); c.px(x + 1, 26, '_'); }
  });
});

// ---------------------------------------------------------------- ears and horns: the left one, its foot at the bottom right
const EARS = {
  cat: `
    .4......
    .443....
    .4433...
    .44i33..
    .44ii33.
    .34iI333
    .34iiI33
    ..3iiI33
    ..33ii33`,
  bunny: `
    ..44...
    .4433..
    .44i33.
    .4ii33.
    .4iI33.
    .4iI33.
    .4iI33.
    .4iI33.
    .4iI33.
    .4iI33.
    .3iI33.
    ..3i332
    ..33332
    ...3332`,
  bear: `
    ..4443..
    .444333.
    44iii333
    44iiI333
    44iII332
    .4iII332
    .333333.
    ..33333.`,
  horns: `
    .A......
    .Ad.....
    .Add....
    .cdd....
    .cddd...
    ..cddc..
    ..bcddc.
    ...bcccc
    ....bbcc`,
  bobble: `
    .yyy....
    yYyyy...
    yyyyy...
    yyyyy...
    .yyy2...
    ....22..
    .....2..
    .....22.
    ......2.
    ......22`,
  sprout: `
    ..gggg....
    .ggggggg..
    gggggGGgg.
    ggggGGgggG
    .gGGggggGG
    ..GGGGGGGG
    ........GG
    ........GG
    ........GG`,
  antlers: `
    .d...d...
    .dc..dc..
    .dc..dc..
    .ddc.dc..
    ..ddddc..
    ....ddc..
    .....dc..
    .....dcc.
    ......dcc
    ......bcc`,
  floppy: `
    ...4443
    ..44433
    .443333
    4433332
    443333.
    44333..
    44333..
    44333..
    44332..
    43332..
    .332...`,
  ram: `
    ..dddd...
    .dAAddc..
    dAcccddc.
    dcc.ccdcc
    dc.dc.cdc
    cd.dd.bdc
    cdc...bcc
    .cdccccbb
    ..bbbbb.b`,
  gills: `
    t...t......
    tt..tt..t..
    .tt..tt.tt.
    ..tt..tttt.
    tt.ttt33333
    .tttt333332
    ..tt3333322
    tttt33.....
    ..tt.......`,
  none: '..\n..',
  owl: `
    A.......
    dA......
    ddA.....
    cddd....
    .cddd...
    .3cddd..
    .33cdd3.
    ..333333
    ..333332`,
  prongs: `
    A..A....
    dA.dA...
    dA.dA.A.
    cd.cd.dA
    cdAcdAcd
    .cdccdcd
    .bcdcdcd
    ..bccccc
    ...bbccc`,
};
Object.values(EARS).forEach((rows, n) => sprite(`klEar${n}`, rows));

// ---------------------------------------------------------------- tails: behind it on the left, its root at the bottom right
const TAILS = {
  puff: `
    ...444...
    .444433..
    44443333.
    444333333
    443333332
    433333322
    .3333322.
    ..33222..`,
  curl: `
    ..4444...
    .44..33..
    44....33.
    43.44.33.
    33..3333.
    .33......
    ..333....
    ...33333.
    .....3322`,
  brush: `
    ..A.......
    .AAd......
    .AAdd.....
    AAAddd....
    AAdddd....
    444dd33...
    4443333...
    44433333..
    .44333332.
    .443333322
    ..33333322
    ...333222.`,
  bob: `
    ..AA...
    .AAdd..
    AAdddd.
    Adddddc
    .ddddc3
    ..ccc33`,
  tuft: `
    .AAd.....
    AAddc....
    AAddc....
    .ddc.....
    ..33.....
    ..33.....
    ..433....
    ...433...
    ....4333.
    .....3322`,
  fin: `
    A........
    Ad.......
    Add...A..
    .ddd..d..
    .cddd.dd.
    ..cdddddd
    ...333333
    ....33322
    .....3222`,
  none: '..\n..',
  lizard: `
    d...........
    33..........
    .33.d.......
    .433.d......
    ..433.d.....
    ..4433.d....
    ...44333....
    ....443333..
    ......443332
    ........3322`,
  bolt: `
    ..yyyyyyo...
    ...YYyyyo...
    ....YYyyyyyo
    .....YYYyyo.
    yyyyyyYyyo..
    .YYYyyyyo...
    ..YYYyyyyo..
    ...oYYyyyo..
    .....oYYyyo.
    .......oYyo3
    .........o33`,
  flame: `
    ....o....
    .o..oo...
    .oo.oyo..
    .oyooyo..
    ooyyyyoo.
    oyyYYyyo.
    oyYYYYyo.
    .oyYYyo..
    ..ooyo33.
    ....33332`,
  twin: `
    .AA........
    AAdd.......
    AAddd......
    .Addd3.....
    ..4dd33....
    ...44333...
    ....444333.
    ......44332
    ........333`,
};
Object.values(TAILS).forEach((rows, n) => sprite(`klTail${n}`, rows.replace(/C/g, 'c')));

// ---------------------------------------------------------------- eyes: the left one; drawn the same way round on the right unless it has lashes
const EYES = {
  dot: `
    ee
    ee
    ee`,
  button: `
    .ee.
    ewee
    eeee
    .ee.`,
  tall: `
    .ee
    ewe
    eee
    eee
    .e.`,
  sparkle: `
    .eee.
    ewwee
    ewwee
    eeewe
    .eee.`,
  sleepy: `
    22222
    eweee
    eeeee
    .eee.`,
  round: `
    .www.
    wweew
    wweew
    wwwww
    .www.`,
  lashes: `
    e.....
    .eee..
    eewee.
    .eeee.
    .eee..`,
  iris: `
    .eee.
    ewdde
    edece
    ecece
    .eee.`,
  star: `
    .eee.
    eeYee
    eYwYe
    eeYee
    .eee.`,
  slit: `
    .yyy.
    yYeyy
    yYeyy
    yyeyy
    .yyy.`,
  cyclops: `
    ...wwwww...
    .wwwwwwwww.
    wwww222wwww
    www2eee2www
    www2eww2www
    www2eee2www
    wwww222wwww
    .wwwwwwwww.
    ...wwwww...`,
  three: `
    .ee.
    ewee
    eeee
    .ee.`,
};
Object.values(EYES).forEach((rows, n) => sprite(`klEye${n}`, rows));
// What any eye does when its owner feels something.
const LOOKS = {
  shut: `
    .....
    e...e
    .eee.`,
  glad: `
    .eee.
    e...e
    .....`,
  tight: `
    ee...
    ..ee.
    ee...`,
  shock: `
    .www.
    wwwww
    wweww
    wwwww
    .www.`,
  dizzy: `
    e...e
    .e.e.
    ..e..
    .e.e.
    e...e`,
  cross: `
    e....
    .ee..
    .eee.
    .ewe.
    ..e..`,
};
// The same for somebody with one large eye.
const WIDE = {
  shut: `
    ee.......ee
    .eee...eee.
    ...eeeee...`,
  glad: `
    ...eeeee...
    .eee...eee.
    ee.......ee`,
  tight: `
    eee........
    ..eeeee....
    ......eeeee
    ..eeeee....
    eee........`,
  shock: `
    ...wwwww...
    .wwwwwwwww.
    wwwwwwwwwww
    wwwwwewwwww
    wwwweeewwww
    wwwwwewwwww
    wwwwwwwwwww
    .wwwwwwwww.
    ...wwwww...`,
  dizzy: `
    ..eeeeeee..
    .e.......e.
    e..eeeee..e
    e.e.....e.e
    e.e.eee.e.e
    e.e...e.e.e
    e..eee..e.e
    .e.....e..e
    ..eeeee..e.`,
  cross: `
    33.......33
    eee33333eee
    .eeeeeeeee.
    .www2eewww.
    .wwweeewww.
    ..wwwwwww..`,
};
Object.entries(WIDE).forEach(([name, rows]) => sprite(`klWide${name}`, rows));
Object.entries(LOOKS).forEach(([name, rows]) => sprite(`klLook${name}`, { w: 5, h: Math.max(3, rows.trim().split('\n').length) }, rows.replace(/^\s*\n/, '')));

// ---------------------------------------------------------------- mouths, and what they do
const MOUTHS = {
  smile: `
    e....e
    .eeee.`,
  cat: `
    e..ee..e
    .ee..ee.`,
  fang: `
    eeeeee
    .w..e.`,
  beak: `
    .yyyy.
    yyyyyy
    .yccy.`,
  teeth: `
    e.eeee.e
    .ewwwwe.
    ..wwww..`,
  smirk: `
    ......e
    eeeeee.`,
  tusks: `
    .eeeeee.
    ewe..ewe
    ewe..ewe
    .e....e.`,
  whiskers: `
    ..AAA.AAA..
    .AAddAddAA.
    AAdd.d.ddAA
    .d..eee..d.`,
};
Object.values(MOUTHS).forEach((rows, n) => sprite(`klMouth${n}`, rows.replace(/c/g, 'e')));
const SAYS = {
  open: `
    mmmmmm
    mttttm
    .mttm.
    ..mm..`,
  oh: `
    .mm.
    mmmm
    mmmm
    .mm.`,
  tiny: `
    mm`,
  wobble: `
    .e..e.
    e.ee.e`,
  chew: `
    .eeee.
    e....e`,
  huff: `
    .eeee.
    e....e`,
};
Object.entries(SAYS).forEach(([name, rows]) => sprite(`klSay${name}`, rows));

// ---------------------------------------------------------------- feet and hands
sprite('klFoot', `
  .333.
  44332
  33322`);
sprite('klHand', `
  .43.
  4433
  3332
  .22.`);

// ---------------------------------------------------------------- coats: where the second colour lies, stretched over any body.
// `c` is the second colour. The middle of the picture is the middle of the body.
const COATS = {
  plain: () => {},
  belly: (c) => c.ellipse(11.5, 18, 6, 7, 'c'),
  spots: (c) => { for (const [x, y, r] of [[4, 5, 2], [18, 3, 2], [21, 11, 2], [2, 14, 2], [15, 21, 1], [7, 20, 1]]) c.circ(x, y, r, 'c'); },
  stripes: (c) => { for (const y of [2, 9, 16]) { c.poly([0, y, 7, y + 1.5, 0, y + 4], 'c'); c.poly([24, y, 17, y + 1.5, 24, y + 4], 'c'); } c.rect(10, 0, 4, 4, 'c'); },
  mask: (c) => { c.ellipse(6.5, 9, 5, 4, 'c'); c.ellipse(16.5, 9, 5, 4, 'c'); c.rect(8, 11, 8, 6, 'c'); },
  socks: (c) => { c.rect(0, 18, 24, 6, 'c'); for (const x of [0, 4, 8, 12, 16, 20]) c.rect(x, 17, 2, 1, 'c'); },
  cap: (c) => { c.rect(0, 0, 24, 6, 'c'); c.poly([0, 6, 9, 6, 5, 9, 0, 10], 'c'); c.poly([24, 6, 15, 6, 19, 9, 24, 10], 'c'); },
  half: (c) => { c.rect(12, 0, 12, 24, 'c'); },
  bands: (c) => { for (const y of [1, 8, 15, 21]) for (let x = 0; x < 24; x += 1) c.vline(x, y + Math.round(Math.abs(x - 11.5) * -0.12) + 1, 3, 'c'); },
  patch: (c) => { c.ellipse(17, 9, 5, 5, 'c'); c.ellipse(4, 20, 5, 4, 'c'); },
  drips: (c) => { c.rect(0, 0, 24, 4, 'c'); for (const [x, l] of [[0, 9], [4, 6], [8, 3], [12, 4], [16, 7], [20, 11]]) { c.rect(x, 3, 3, l - 1, 'c'); c.px(x + 1, 2 + l, 'c'); c.rect(x + 3, 3, 1, Math.max(1, l - 4), 'c'); } },
  heart: (c) => { for (const [y, a, b] of [[12, 5, 10], [12, 14, 19], [13, 4, 20], [14, 4, 20], [15, 4, 20], [16, 5, 19], [17, 6, 18], [18, 7, 17], [19, 8, 16], [20, 9, 15], [21, 10, 14], [22, 11, 13]]) c.rect(a, y, b - a, 1, 'c'); },
  bones: (c) => { c.rect(11, 14, 2, 10, 'c'); for (const [y, w] of [[15, 7], [18, 8], [21, 6]]) { c.rect(12 - w, y, w * 2, 1, 'c'); c.px(12 - w, y + 1, 'c'); c.px(11 + w, y + 1, 'c'); } c.rect(0, 1, 4, 1, 'c'); c.rect(20, 1, 4, 1, 'c'); },
};
Object.values(COATS).forEach((paint, n) => sprite(`klCoat${n}`, { w: 24, h: 24 }, paint));

// ---------------------------------------------------------------- what grows on their backs. Wings are the left one, its root at the
// bottom right; the rest stands on the side it turns away from you, drawn as for the left.
const BACKS = {
  spines: `
    A........
    AAd......
    .AAd.....
    .AAddd...
    ..Adddcc.
    ..Addddcc
    ...cddccc
    ....cbbbb`,
  bat: `
    ..1...........
    .121..........
    .1221..1......
    12c221121.....
    12cc2222211...
    1ccccc2222221.
    1cc1cccc222222
    1c1.1ccccc2222
    11..1cc1ccc222
    1....11.1cc12.
    .........11...`,
  moth: `
    ...dddddd.....
    .ddAAAAAdd....
    dAAcccAAAdd...
    dAcYYYcAAddd..
    dAcYeYcAAAddd.
    dAAcccAAAAdddc
    .dAAAAAAdddddc
    ..ddddddddcccc
    .dAAAAdddcccb.
    .dAcAAddccb...
    ..dAAddcb.....
    ...dddb.......`,
  shell: `
    ......dddddd......
    ....ddAAAAAddd....
    ..ddAAAddddddddd..
    .dAAAdddccccddddc.
    .dAAdddcaaaacdddcc
    dAAdddcadddaacddcc
    dAAddcadAAddaccddc
    dAAddcadAcddaccddc
    dAdddcaddccdaccddc
    dAdddccaaddaacddcc
    .dddddccaaaaccddcc
    .dddddddccccdddcca
    .cddddddddddddccca
    ..ccddddddddcccca.
    ...acccccccccccaa.
    ....aaacccccaaaa..
    ......aaaaaaa.....`,
  feather: `
    .AA............
    AwwAA..........
    AwwwwAA........
    .AwwwwwAA......
    dAAwwwwwwAA....
    AwwAAwwwwwwAA..
    .AAwwwAwwwwwwA.
    ..dAAwwwAwwwwwA
    ...AwwAAwwwwwwd
    ....ddAwwAwwwdd
    .......ddAwwdd.
    ..........ddd..`,
  crystals: `
    .A..............
    .AAd............
    .AAAd...A.......
    ..AAdc..AAd.....
    ..AAddc.AAAd....
    A..AAdc..AAdc...
    AAd.AAdc.AAddc..
    AAAd.AddcAAAdcc.
    .AAAdcAdddcAAdcc
    ..AAAdcAddcAAddc
    ...bAAdcdddcAddc
    ....bcddddccdddc
    .....bbcccccccbb`,
  garden: `
    ....tttttt......
    ..tttwwtttt.....
    .twwtttttttt....
    .twwttttwtttI...
    .ttttttttttII...
    ..IIIIIIIIII....
    .....AwwA..ttt..
    .....AwwA.twwtt.
    ......wwA.ttttt.
    ..gg..wwA.IIIII.
    .gGGg.wwA...wA..
    .gggGgwwAgg.wAgg
    ..GgggwwggGgwAgG
    ...GGgggggggggG.`,
};
Object.values(BACKS).forEach((rows, n) => sprite(`klBack${n}`, rows));

// ---------------------------------------------------------------- what they wear on their heads: its foot in the middle of the bottom row
const TOPS = {
  tuft: `
    ...44..
    .44433.
    44..433
    ....333
    ...333.
    ..3332.`,
  mohawk: `
    .....A.....
    ..A.AAd.A..
    .AA.AAdAAd.
    .AAdAAdAAd.
    AAddAddAddc
    .AddddddddC
    .cddddddcc.
    ..ccccccc..`,
  horn: `
    ....A
    ...AA
    ...Ac
    ..AAd
    ..cdd
    .AAdd
    .Accd
    .cddc
    AAddc
    .dcc.`,
  feelers: `
    .yy.......yy.
    yYyy.....yYyy
    yyyy.....yyyy
    .y12.....12y.
    ...2.....2...
    ...22...22...
    ....2...2....
    ....22.22....`,
  flower: `
    ...hhh.hhh...
    ..httthttth..
    ..httttttth..
    .hh.tyyyt.hh.
    httttyYYyttth
    httttyYyottth
    .hh.tyyot.hh.
    ..httttttth..
    ..httthttth..
    ...hhh.hhh...
    .....gG......
    .....gG......`,
  candle: `
    ...o...
    ..oo...
    ..oyo..
    .oyYyo.
    .oyYyo.
    ..oyo..
    ...e...
    ..AAd..
    ..AAd..
    .AAAdd.
    .AAAdd.
    .AdAdd.`,
  crown: `
    y...y...y
    yy.yYy.yy
    yYyyYyyYo
    yYYYYYyyo
    ytyybyyto
    yyyyyyyoo`,
};
Object.values(TOPS).forEach((rows, n) => sprite(`klTop${n}`, rows.replace(/C/g, 'c')));
// What a flame does next.
sprite('klFlame0', { w: 7, h: 6 }, `
  ...o...
  ..oo...
  ..oyo..
  .oyYyo.
  .oyYyo.
  ..oyo..`);
sprite('klFlame1', { w: 7, h: 6 }, `
  ....o..
  ...oo..
  ..oyoo.
  .oyYyo.
  .oYYyo.
  ..oyo..`);

// ---------------------------------------------------------------- what they put on their heads (WEAR in rooms.js, in its order). The bottom
// row lies on the head; a brim or a rim is what holds it there. The game draws the line round it.
const HATS = {
  beanie: `
    ....wwwwS....
    ....wwwSS....
    ....wwSSs....
    ...XXxxxxR...
    ..XXxxxxxxR..
    .XXxxxxxxxxR.
    .wwuwwuwwuNN.
    .XxxxxxxxxRR.
    wwSwwSwwSwsSs
    wwSwwSwwSwsSs
    .SSsSSsSSszs.`,
  straw: `
    .....uuuNNN....
    ....uuNuNNNn...
    ....uNuNuNNn...
    ....XXxxxxRR...
    ....XxxxxRRR...
    ..uuuuuNNNNNNn.
    uuuNuNuNNNNNNnn
    .nnNnnnnnnnnnn.`,
  tophat: `
    ..szzzzzzzz..
    ..szeeeeeee..
    ..szeeeeeee..
    ..szeeeeeee..
    ..szeeeeeee..
    ..XXxxxxxRR..
    ..XxxxxxRRR..
    zzzeeeeeeeeee
    szzzzzzeeeeee
    .eeeeeeeeeee.`,
  party: `
    ....XXx....
    ...XXxxx...
    ...XxxxR...
    ....xxR....
    ....jYY....
    ...YYCC....
    ...jjCYB...
    ..jjYYCC...
    ..YYCCCYB..
    .jjCCYYCCB.
    .jYYCCCCYB.
    YYCCCCYYCCB`,
  chef: `
    ...www..wSS..
    .wwwwwSwwwSS.
    wwwwwwwwwwSSs
    wwwwwSwwwSwSs
    wwwwwSwwwSSSs
    .wwwwwwwwSSs.
    ..wwwSwwSwS..
    ..wwwSwwSwS..
    ..SSSSSSSss..
    ..wwwwwwwSs..
    ..wwwwwwSSs..`,
  acorn: `
    ......nn.....
    ......nn.....
    ...uNNNNNn...
    .uNNnNnNnNnn.
    uNnNnNnNnNnnn
    NNNnNnNnNnNnn
    uuNNNNNNNNnnn
    .nnnnnnnnnnn.`,
  bow: `
    .XXx.....XxR.
    XXxxxR.RXxxxR
    XxxxRXXxRxxxR
    XxxRRXxxRRxxR
    XxxxRxxRRxxxR
    xxxxxR.RxxxRR
    .xxR.....xRR.`,
  saucepan: `
    .....SSSSSsss......
    ....SSwSsssszz.....
    ....SwSssssszz.....
    ....SwSssssszz.....
    ....SwSssssszz.nnn.
    ....SSSssssszznnnee
    ...SSSSSSssssszzz..
    ...zzzzzzzzzzzzz...`,
  wizard: `
    ..........VV...
    ........VVVv...
    .......VVvvv...
    ......VVVv.....
    .....VVVVv.....
    .....VVyVVv....
    ....VVyYyVv....
    ....VVVyVVvv...
    ...VVVVVVVvv...
    ...YyyyyyooN...
    .VVVVVVVVVVvvv.
    VVVVVVVVVVvvvvv
    ..vvvvvvvvvvv..`,
  laurel: `
    gg...........gG
    gggG..gg..gg.GG
    .gggG.ggGgggGG.
    gg.ggGggGggG.gG
    gggGgGyGyGgGgGG
    .gggGGyyyGGgGG.
    ..GGGGGyGGGGG..`,
};
Object.values(HATS).forEach((rows, n) => sprite(`klHat${n}`, rows));

// ---------------------------------------------------------------- what hangs from their necks: the band itself is painted on the body (NECKS in
// body.js), this is what is tied, sewn or hung on it, from its top row down
const NECKS = {
  scarf: `
    XxxxxR.
    uuuuNN.
    XxxxxRR
    .XxxxxR
    .uuuuNN
    .X.x.xR`,
  bowtie: `
    Sj.........jj
    jCjj.....jjCB
    CCCCjBBBjCCCB
    CCCCBCBeBCCCB
    CCCCBBBeBCCBB
    CCBB.....BBCB
    BB.........BB`,
  collar: `
    ..yyo..
    .yYyyo.
    yYyyyoo
    yyyyyoo
    neeeeen
    .yyeoo.
    ..yoo..`,
  medal: `
    jCwC.CwCB
    .jCwCwCB.
    ...yyo...
    ..yYyyo..
    .yYuuyoo.
    .yyuuyoo.
    ..yyyoo..
    ...ooo...`,
  cape: `
    .NyyoN.
    .yXxRo.
    .yxxRo.
    .yRRoo.
    ..ooo..`,
};
Object.values(NECKS).forEach((rows, n) => sprite(`klNeck${n}`, rows));

// ---------------------------------------------------------------- the two that cannot be known by that alone, as they lie about or hang in the shop
const LOOSE = [`
    ....XXxxuxx.....
    ..XXuxxxuxxRR...
    .XxxuxRRRRRxuR..
    .Xx.R.....RxNR..
    .XuxxR...RxxxR..
    ..XuxxxuxxxNRR..
    ...XxxxNxxxRR...
    ..XxxR.XxxxR....
    ..uuNR..uuuNN...
    ..XxxR..XxxxR...
    ..X.xR..X.x.R...`, `
    ......nuNn......
    .....NyyyoN.....
    ....uyXxRoNn....
    ...VNyxRRonvv...
    ..VVvNooonVvVv..
    ..VVvVVVVvVvVv..
    .VVVvVVVvVVvVVv.
    .VVvVVVVvVVVvVv.
    VVVvVVVvvVVVvVVv
    VVvVVVVvVVVVvvVv
    vvvvvvvvvvvvvvvv`];
LOOSE.forEach((rows, n) => sprite(`klLoose${n}`, rows));
