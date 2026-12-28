// Kiplings: one of them as a picture made of rows of colour keys, as Kip's room takes it (api.kip.addCosmetics). It sits
// there, breathes, blinks, looks around, now and then does what it likes to do, and sleeps at night. No canvas is needed.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { shape, ink, SIZE, FOOT } = parts.kiplingBody;
  const { showing, habitsOf } = parts.kiplingGenes;
  const { createFigures } = parts.kiplingFigures;

  const ROOM = 48; // what Kip has free on his desk, in pixels each way
  const COLOURS = 32; // the most his room takes
  const MS = 210;

  // Moments of its poses (figures.js): the mood, seconds, and what is different.
  const REST = ['stand', 0.4, { eyes: 'own' }];
  const STILLS = {
    rest: REST,
    breath: ['stand', 1.7, { eyes: 'own', squash: 0.97 }],
    blink: ['stand', 0.4, { eyes: 'shut' }],
    left: ['stand', 0.4, { eyes: 'own', face: -3, side: -1 }],
    right: ['stand', 0.4, { eyes: 'own', face: 3 }],
    sleep: ['sleep', 0, { squash: 0.87 }],
    dream: ['sleep', 0, { squash: 0.81, mouth: 'oh' }],
    pet: ['pet', 0.3, { lean: -2 }],
    petted: ['pet', 0.3, { lean: 2 }],
  };
  const times = (n, ...names) => Array.from({ length: n }, () => names).flat();
  const calm = (n) => times(n, 'rest', 'rest', 'rest', 'breath', 'breath', 'breath');
  const LOOP = [...calm(2), 'blink', ...calm(1), ...times(5, 'left'), ...calm(1), 'blink', ...times(5, 'right'), ...calm(1), ...times(4, 'do', 'done'), 'rest'];
  const NIGHT = [...times(6, 'sleep'), ...times(6, 'dream')];
  const PRESSED = times(2, 'pet', 'pet', 'petted', 'petted');

  /** kip: { id, genes, form, wear }. Gives back { width, height, colors, frames, loop, night, pressed, ms }. */
  function picture(kip) {
    const figures = createFigures();
    const habit = habitsOf(kip.genes)[0];
    const form = { ...kip.form, wear: kip.wear };
    const all = { ...STILLS, do: [habit, 0.35, {}], done: [habit, 0.75, {}] };
    const draw = (puff) => Object.fromEntries(Object.entries(all).map(([name, [mood, t, more]]) => {
      const { pose, lift } = figures.pose(kip, t, { mood });
      return [name, { px: shape(kip.genes, { ...pose, t: 0.5, ...more, puff: pose.puff * puff }, form).px, lift }];
    }));
    // all moments share one frame; one that is too large for the desk is drawn a little smaller
    let drawn; let box;
    for (let puff = 1; puff > 0.4; puff -= 0.04) {
      drawn = draw(puff);
      box = bounds(Object.values(drawn));
      if (box.w <= ROOM && box.h <= ROOM) break;
    }
    const s = showing(kip.genes);
    const colours = ink(s.colour, s.second, s.skin, form);
    const names = Object.keys(drawn);
    const { map, colors } = few(names.map((n) => drawn[n].px), colours);
    const frames = names.map((n) => {
      const { px, lift } = drawn[n];
      const rows = [];
      for (let y = box.y; y < box.y + box.h; y += 1) {
        let row = '';
        for (let x = box.x; x < box.x + box.w; x += 1) row += map[(x >= 0 && x < SIZE && px[(y + lift) * SIZE + x]) || ''] || '.';
        rows.push(row);
      }
      return rows.join('\n');
    });
    const index = (list) => list.map((n) => names.indexOf(n));
    return { width: box.w, height: box.h, colors, frames, loop: index(LOOP), night: index(NIGHT), pressed: index(PRESSED), ms: MS };
  }

  /** The smallest frame that holds every moment, with its feet in the middle at the bottom. */
  function bounds(list) {
    let [reach, top, low] = [1, SIZE, 0];
    for (const { px, lift } of list) for (let i = 0; i < px.length; i += 1) {
      if (!px[i]) continue;
      const y = Math.floor(i / SIZE) - lift;
      reach = Math.max(reach, Math.abs((i % SIZE) + 0.5 - FOOT.x) + 0.5); top = Math.min(top, y); low = Math.max(low, y);
    }
    return { x: FOOT.x - reach, y: top, w: reach * 2, h: low - top + 1 };
  }

  /** As few colours as his room takes: the one that is used least becomes the one that is closest to it. */
  function few(sheets, colours) {
    const used = new Map();
    for (const px of sheets) for (const key of px) if (key) used.set(key, (used.get(key) || 0) + 1);
    const map = Object.fromEntries([...used.keys()].map((k) => [k, k]));
    const apart = (a, b) => colours[a].reduce((n, v, i) => n + (v - colours[b][i]) ** 2, 0);
    while (used.size > COLOURS) {
      const [least] = [...used].sort((a, b) => a[1] - b[1])[0];
      const [next] = [...used.keys()].filter((k) => k !== least).sort((a, b) => apart(least, a) - apart(least, b));
      used.set(next, used.get(next) + used.get(least));
      used.delete(least);
      for (const k of Object.keys(map)) if (map[k] === least) map[k] = next;
    }
    const hex = (c) => `#${c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
    return { map, colors: Object.fromEntries([...used.keys()].map((k) => [k, hex(colours[k])])) };
  }

  const api = { picture, ROOM, COLOURS };
  parts.kiplingOnDesk = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
