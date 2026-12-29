// Kip Break Arcade: a small Kip, 36 pixels wide, for the places he has to run: the arcade hall and Late to Lecture.
// Same shell, glass and hat as the large one.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { PAL } = parts.kipPixel;
  const { SHELLS, GLASS } = parts.kipLooks;
  const { outfit } = parts.kipWear;

  // Hats as rows of palette keys. They sit centred on his top edge.
  const HATS = {
    nightcap: '.....kkkkk....\n...kkMMMMMkk..\n..kMMLMMMMMMk.\n.kMMLMMMMMMkMk\n.kMMMMMMMMk.kWk\nkWWWWWWWWWWkkWk\n.kkkkkkkkkk..k.',
    grad_cap: '......kkkk......\n...kkkDDDDkkk...\nkkkDDDDEEDDDDkkk\n.kkkDDDDDDDDkkk.\n...kkDDDDDDkkr..\n...kDDDDDDDDkr..\n....kkkkkkkk.r..',
    propeller: 'hhhhh..k..ZZZZZ\n.hhhh.kkk.ZZZZ.\n......krk......\n....kkkrkkk....\n..kkxxrrZZkkk..\n.kxxxxrrZZZZZk.\n.kkkkkkkkkkkkk.',
    party: '......y......\n.....kyk.....\n.....khk.....\n....khyhk....\n....khhhk....\n...kZhhyhk...\n...khhZhhk...\n..kyhhhhhZk..\n..kkkkkkkkk..',
    beanie: '......kk......\n.....kWWk.....\n...kkkkkkkk...\n..kGGGGGGGGk..\n.kGGHGGHGGHGk.\n.kggggggggggk.\n.kkkkkkkkkkkk.',
    wizard: '.........kk....\n.......kkMMk...\n......kMMMk....\n.....kMLMMk....\n.....kMMyMMk...\n....kMLMMMMk...\n...krrrryrrrk..\nkkkMMMMMMMMMkkk\n.kkkkkkkkkkkkk.',
    crown: '.k...k...k.\nkyk.kyk.kyk\nkyykyyykyyk\nkyyyyyyyyyk\nkrhrrZrrhrk\nkkkkkkkkkkk',
    fox_ears: '.kk........kk.\nkddk......kddk\nkdfdk....kdfdk\nkdffdk..kdffdk\n.kkkk....kkkk.',
    tomato: '.....gGg.....\n...kkkgkkk...\n..kxhhxxxxk..\n.kxhxxxxxxxk.\n.kxxxxxxxxxk.\n..kkkkkkkkk..',
    headband: '................\nkkkkkkkkkkkkkkkk\nxxxWWxxxxxxWWxxx\nkkkkkkkkkkkkkkkk',
  };

  /** One eye, 3 x 4 or a mark. */
  function eyes(g, x, y, face, colours, wide = 0) {
    const [main, bright] = colours;
    const gap = 7 + wide;
    for (const ex of [x, x + gap]) {
      if (face === 'hurt') { for (const [a, b] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) g.px(ex + a, y + b, main); continue; }
      if (face === 'happy') { g.hline(ex, y + 1, 3, main); g.px(ex, y + 2, main); g.px(ex + 2, y + 2, main); continue; }
      if (face === 'squeeze') { g.hline(ex, y + 2, 3, main); continue; }
      if (face === 'tough') { const inner = ex === x; g.hline(ex + (inner ? -1 : 2), y - 1, 2, main); g.hline(ex + (inner ? 1 : 0), y, 2, main); g.rect(ex, y + 2, 3, 2, main); g.px(ex + (inner ? 2 : 0), y + 2, bright); continue; }
      g.rect(ex, y, 3, 4, main);
      g.px(ex + (face === 'wow' ? 1 : 2), y + (face === 'wow' ? 1 : 0), bright);
    }
    const mx = x + 4 + (wide >> 1);
    if (face === 'wow') g.rect(mx, y + 5, 2, 2, main);
    else if (face === 'tough') { g.hline(mx - 2, y + 6, 4, main); g.hline(mx + 2, y + 5, 2, main); g.px(mx + 1, y + 7, bright); }
    else if (face === 'hurt') g.hline(mx - 1, y + 5, 4, main);
    else if (face === 'happy') { g.hline(mx - 1, y + 5, 4, main); g.hline(mx, y + 6, 2, main); } else g.hline(mx, y + 5, 2, main);
  }

  /**
   * Draws him with his middle at x and his feet on y. o: { look, t, pose: 'stand' | 'run' | 'jump' | 'duck' | 'hurt',
   * face: 'open' | 'happy' | 'squeeze' | 'wow' | 'hurt' | 'tough', lean (antennas, -1 to 1), light (a rim colour) }.
   */
  function drawMini(g, x, y, { look = {}, t = 0, pose = 'stand', face = 'open', lean = 0 } = {}) {
    const shell = { ...PAL, ...(SHELLS[look.shell] || SHELLS.terracotta) };
    const c = (key) => shell[key];
    const glass = GLASS[look.phosphorTheme] || GLASS.amber;
    const wear = outfit(look.accessories || {});
    const px = Math.round(x);
    const duck = pose === 'duck';
    const w = duck ? 42 : 32;
    const h = duck ? 17 : 23;
    const step = pose === 'run' || duck ? t / 62 : 0;
    const bob = pose === 'run' ? Math.round(Math.abs(Math.sin(step)) * 1.4) : pose === 'stand' ? Math.round(Math.sin(t / 420) * 0.6) : 0;
    const top = Math.round(y) - 5 - h - bob;
    const left = px - (w >> 1);
    // legs
    for (const i of [0, 1]) {
      const swing = Math.sin(step + i * Math.PI);
      const up = Math.max(0, Math.cos(step + i * Math.PI));
      const hip = px - 7 + i * 13;
      let foot = [hip, y - 1];
      if (pose === 'run' || duck) foot = [hip + swing * 5, y - 1 - up * 4];
      if (pose === 'jump') foot = [hip + (i ? 4 : -3), y - 3 - i];
      if (pose === 'hurt') foot = [hip + (i ? 6 : -6), y - 1];
      g.line(hip, top + h - 1, foot[0], foot[1] - 1, 'k', 3);
      g.line(hip, top + h - 1, foot[0], foot[1] - 1, c('a'));
      g.rect(foot[0] - 2, foot[1] - 2, 7, 4, 'k');
      g.rect(foot[0] - 1, foot[1] - 1, 5, 2, 'r');
      g.px(foot[0] + 2, foot[1] - 1, 's');
    }
    // antennas
    if (!duck) for (const i of [0, 1]) {
      const bx = px + (i ? 6 : -7);
      const spread = wear.head ? 5 : 2;
      const tx = bx + (i ? spread : -spread) - lean * 4;
      const ty = top - 6 + Math.abs(lean) * 1.5;
      g.line(bx, top, tx, ty, 'k', 3);
      g.circ(tx, ty, 2, 'k');
      g.line(bx, top, tx, ty, c('a'));
      g.circ(tx, ty, 1, 'r');
      g.px(tx, ty - 1, 'Y');
    }
    // case
    g.rr(left - 1, top - 1, w + 2, h + 2, 6, 'k');
    g.rr(left, top, w, h, 5, c('b'));
    g.rr(left, top, w, h - 2, 5, c('c'));
    g.rr(left, top, w - 1, h - 4, 5, c('d'));
    g.hline(left + 4, top, w - 12, c('e'));
    g.vline(left, top + 5, h - 12, c('e'));
    // glass
    const gw = w - 13;
    g.rr(left + 2, top + 2, gw, h - 5, 3, 'k');
    g.rr(left + 3, top + 3, gw - 2, h - 7, 2, glass[3]);
    g.rect(left + 5, top + 5, gw - 6, h - 11, glass[4]);
    eyes(g, left + 5 + (duck ? 3 : 0), top + (duck ? 4 : 6), face, glass, duck ? 5 : 0);
    if (wear.face === 'glasses') { const ex = left + 4 + (duck ? 3 : 0); const ey = top + (duck ? 3 : 5); const gap = duck ? 12 : 7; for (const q of [0, gap]) { g.hline(ex + q, ey, 5, 'r'); g.hline(ex + q, ey + 5, 5, 'r'); g.vline(ex + q, ey, 6, 'r'); g.vline(ex + q + 4, ey, 6, 'r'); } }
    // strip
    const sx = left + w - 6;
    g.circ(sx, top + 5, 2, c('a'));
    g.circ(sx, top + 5, 1, 'r');
    g.px(sx, top + 9, 'Z');
    if (!duck) for (const dy of [12, 14, 16]) g.hline(sx - 2, top + dy, 5, c('a'));
    // what he wears
    if (wear.ears) { g.line(left + 1, top + 4, left + 5, top - 2, 'k', 2); g.hline(left + 5, top - 3, w - 10, 'D'); g.line(left + w - 2, top + 4, left + w - 6, top - 2, 'k', 2); for (const ex of [left - 3, left + w - 1]) { g.rect(ex, top + 5, 4, 9, 'k'); g.rect(ex + 1, top + 6, 2, 7, 'r'); } } else { const tx = left - 2 - Math.round(lean * 3); g.rect(tx, top + 7, 3, 6, 'k'); g.rect(tx + 1, top + 7, 1, 5, 'r'); }
    const hat = HATS[wear.head];
    if (hat) { const rows = hat.split('\n'); g.grid(px - (Math.max(...rows.map((r) => r.length)) >> 1), top - rows.length + 2, hat); }
  }

  const api = { drawMini, MINI: { w: 36, h: 38, duckW: 46 } };
  parts.miniKip = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
