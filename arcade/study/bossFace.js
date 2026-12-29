// Bounce Back: the faces Kip wears as a boss. He is a small TV who acts like a gangster: heavy brows, narrowed eyes, a
// grin on one side with a tooth in it. Drawn on the same glass, with the same brush and colours as arcade/kip/faces.js.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { clamp } = parts.kipPixel;
  const { WEAR } = parts.kipWear;
  const { GLASS_W, GLASS_H } = parts.kipFaces;
  const MOUTH_INSIDE = '#5a1c14';

  // Brows and eyes as rows, for the eye on the left; the one on the right is the same turned round. Then where the rows
  // start, counted from the middle of the eye. p = the glass colour, H = its bright shade.
  const BROW = 'ppp............\npppppp.........\nppppppppp......\n.ppppppppppp...\n....ppppppppppp\n.......pppppppp\n..........ppppp';
  const BROWS = {
    heavy: [BROW, -8, -10],
    cocked: [BROW, -8, -12],
    low: [BROW, -8, -8],
    sunk: ['ppppppp........\npppppppppppppp.\n.pppppppppppppp\n........ppppppp', -8, -6],
    up: ['.......pppp\n....ppppppp\n.pppppp....\npppp.......', -6, -11],
  };
  const EYES = {
    narrow: ['ppp........\npppppp.....\nppppppppp..\nppppppppppp\nppppppppppp\nppppppppppp\n.ppppppppp.', -6, -3],
    wary: ['ppp........\npppppp.....\nppppppppp..\nppppppppppp\nppppppppppp\nppppppppppp\nppppppppppp\n.ppppppppp.', -6, -4],
    slit: ['pppp.......\nppppppp....\nppppppppppp\nppppppppppp\n.ppppppppp.', -6, -2],
    sunk: ['ppppppppppp\nppppppppppp\nppppppppppp\nppppppppppp\n.ppppppppp.', -6, -1],
    squeezed: ['ppp........\npppppp.....\n..pppppp...\n.....ppppp.\n.......pppp\n.....ppppp.\n..pppppp...\npppppp.....\nppp........', -6, -4],
    wet: ['..ppppppp..\n.ppppppppp.\nppHHHpppppp\nppHHHpppppp\nppHHHpppppp\nppppppppppp\nppppppppppp\nppppppppHHp\nppHpppppHHp\n.pHHHHHHHp.\n..HHHHHHH..', -6, -5],
  };
  const MOUTHS = {
    smirk: ['..............pp.\n............ppppp\n...........ppppp.\npp......ppppppp..\npppppppppHHH.....\n.ppppppp.HHH.....\n..ppppp..HHH.....', 26],
    grin: ['...................pp\npp...............pppp\npppppppppppppppppppp.\n.pHHbHHHbHHHbHHHbHHp.\n.pHHbHHHbHHHbHHHbHHp.\n.ppHbHHHbHHHbHHHbHp..\n..ppppppppppppppppp..\n....ppppppppppppp....', 26],
    growl: ['..ppppppppppppppp..\n.pHHbHHHbHHHbHHHpp.\npHHHbHHHbHHHbHHHHpp\nppbbbbbbbbbbbbbbbpp\nppHHHbHHHbHHHbHHHHp\n.ppHHbHHHbHHHbHHHp.\npppppppppppppppppp.\npp...............pp', 27],
    clench: ['..............pp.\npp..........ppppp\nppppppppppppppppp\n.pHHbHHHbHHHbHHp.\n.ppHbHHHbHHHbHpp.\n..ppppppppppppp..', 27],
    weary: ['............ppp\n.....ppppppppp.\npppppppppppppp.\npp......HHH....\n........HHH....\n........HHH....', 27],
    proud: ['pp...........pp\nppp..pppp...ppp\n.pppppppppppppp\n..pppp..ppppp..', 28],
  };
  // What he says, he says from one corner of his mouth, and with all his teeth when he shows them.
  const CORNER = ['..............pp.\n.......ppppppppp.\npp..pppppHHHbbpp.\nppppppbbbHHHbbpp.\n.pppppbbbHHHbpp..\n...ppppppppppp...', 28];
  const CORNER_OPEN = ['..............pp.\n......pppppppppp.\npp.ppppppHHHbbpp.\npppppbbbbHHHbbbpp\n.ppppbbbbHHHbbbpp\n...ppbbbbbbbbbpp.\n....pppppppppp...', 28];
  const JAW = ['..ppppppppppppppp..\n.pHHbHHHbHHHbHHHpp.\nppHHbHHHbHHHbHHHbpp\nppbbbbbbbbbbbbbbbpp\nppbbbbbbbbbbbbbbbpp\n.ppbbHHHbHHHbHHbpp.\n..ppppppppppppppp..\n...ppppppppppppp...', 27];
  const TALK = {
    smirk: [CORNER, CORNER_OPEN], weary: [CORNER, CORNER_OPEN], grin: [JAW, MOUTHS.clench], growl: [JAW], clench: [JAW, CORNER],
    proud: [['pp.......pp\n.ppp.ppppp.\n..ppppppp..', 29], ['..pppppp..\n.pppbbppp.\npppbbbbppp\n.pppbbppp.\n..pppppp..', 28]],
  };
  const VEIN = ['..x.x..\n..x.x..\nxxx.xxx\n.......\nxxx.xxx\n..x.x..\n..x.x..', '.......\n..x.x..\n.xx.xx.\n.......\n.xx.xx.\n..x.x..\n.......'];

  const both = (one) => (Array.isArray(one) ? one : [one, one]);
  const face = (brows, eyes, mouth, { cheeks = false, mark = null } = {}) => ({ brows: both(brows), eyes: both(eyes), mouth, cheeks, mark });
  const FACES = Object.freeze({
    tough: face(['heavy', 'cocked'], ['narrow', 'wary'], 'smirk'),
    grin: face('heavy', 'narrow', 'grin'),
    growl: face('low', 'slit', 'growl', { mark: 'vein' }),
    hit: face([null, 'heavy'], ['squeezed', 'narrow'], 'clench', { cheeks: true }),
    low: face(['heavy', 'sunk'], ['narrow', 'sunk'], 'weary', { mark: 'battery' }),
    soft: face('up', 'wet', 'proud', { cheeks: true }),
  });

  const turned = (rows) => rows.split('\n').map((row) => [...row].reverse().join('')).join('\n');

  /** Rows around the middle of an eye. `side` is -1 left, 1 right. */
  function around(g, [rows, dx, dy], cx, cy, side, map) {
    const w = rows.indexOf('\n');
    g.grid(side < 0 ? cx + dx : cx - dx - w + 1, cy + dy, side < 0 ? rows : turned(rows), map);
  }

  function drawEye(g, type, cx, cy, side, view) {
    const [ink, bright, dim, glass] = view.colours;
    const mid = cx + side;
    if (view.open < 0.35 && type !== 'squeezed') { g.rect(mid - 5, cy + 2, 11, 2, ink); return; }
    if (type === 'wet') { g.grid(mid - 5, cy - 5, EYES.wet[0], { p: ink, H: bright }); return; }
    around(g, EYES[type], cx, cy, side, { p: ink });
    if (type === 'squeezed') return;
    const look = clamp(Math.round(view.look[0] * 3), -3, 3);
    const top = type === 'sunk' ? 1 : 0;
    g.rect(mid - 1 + look, cy + top, 3, type === 'slit' ? 2 : 3 - top, glass);
    if (type !== 'sunk') return;
    const lid = [2, 2, 3, 3, 3, 1][Math.floor(view.t / 420) % 6];
    g.rect(mid - 5, cy - 1, 11, lid, dim);
  }

  function drawMark(g, mark, { colours: [ink, , dim, glass], t }) {
    if (mark === 'vein') g.grid(44, 1, VEIN[Math.floor(t / 260) % 2]);
    else if (mark === 'battery') {
      const on = Math.floor(t / 420) % 2 === 0;
      g.rect(37, 2, 11, 6, on ? ink : dim);
      g.rect(48, 4, 1, 2, on ? ink : dim);
      g.rect(38, 3, 9, 4, glass);
      if (on) g.rect(39, 4, 1, 2, 'x');
    }
  }

  /** view: { name, colours: [ink, bright, dim, glass, glow], look: [x, y] each -1 to 1, open: 0 to 1 (blink), talking, t (ms), glasses } */
  function drawBossFace(g, view) {
    const f = FACES[view.name] || FACES.tough;
    const [ink, bright, , glass, glow] = view.colours;
    const mid = GLASS_W / 2;
    const lx = Math.round(clamp(view.look[0], -1, 1) * 4);
    const ly = Math.max(f.mark ? 0 : -2, Math.round(clamp(view.look[1], -1, 1) * 3)); // room for his brows, and for a mark in the corner
    const eyeY = 16 + ly + (f.mark === 'vein' ? 1 : 0) + (Math.sin(view.t / 1100) > 0.6 ? 1 : 0);
    g.rect(0, 0, GLASS_W, GLASS_H, glass);
    g.ell(mid + lx, 19 + ly, 23, 15, glow);
    const at = [mid - 12 + lx, mid + 12 + lx];
    at.forEach((x, i) => drawEye(g, f.eyes[i], x, eyeY, i ? 1 : -1, view));
    if (view.glasses) WEAR.glasses.face(g, at, eyeY);
    at.forEach((x, i) => f.brows[i] && around(g, BROWS[f.brows[i]], x, eyeY, i ? 1 : -1, { p: ink })); // over his glasses
    const says = [MOUTHS[f.mouth], ...TALK[f.mouth]];
    const [rows, y] = says[view.talking ? Math.floor(view.t / 95) % says.length : 0];
    g.grid(mid - (rows.indexOf('\n') >> 1) + lx, y + ly, rows, { p: ink, H: bright, b: MOUTH_INSIDE });
    if (f.cheeks) for (const x of [mid - 22, mid + 17]) g.rect(x + lx, 26 + ly, 5, 2, 'x');
    if (f.mark) drawMark(g, f.mark, view);
  }

  const api = { FACES, drawBossFace };
  parts.bossFace = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
