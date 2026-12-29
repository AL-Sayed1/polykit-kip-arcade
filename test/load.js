// Loads the arcade's scripts in the order addon.json lists them and returns what they register (window.KipArcadeParts).
// Not a test file (no .test.js): the tests require it.
const path = require('node:path');
const manifest = require('../addon.json');

module.exports = function loadArcade() {
  if (!globalThis.KipArcade) {
    for (const rel of manifest.renderer.scripts) {
      if (rel.startsWith('arcade/')) require(path.join(__dirname, '..', rel));
    }
  }
  return globalThis.KipArcadeParts;
};

/** A random number source that gives the same run every time. */
module.exports.seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/** A burrow that is lived in: five grown Kiplings, two of them a pair, and letters on the board. A new one has only two eggs. */
module.exports.livedIn = ({ kiplingLife: L, kiplingGenes: G, kiplingLetters: M }, seed = 7) => {
  const s = L.fresh(seed);
  const r = L.dice(s);
  Object.assign(s, { eggs: [], start: null });
  s.seen.more = true;
  for (const k of G.strangers(r, 5)) L.add(s, { ...k, born: -4 });
  s.pair = [s.kips[0].id, (s.kips.slice(1).find((k) => !G.habitsOf(k.genes).some((h) => G.habitsOf(s.kips[0].genes).includes(h))) || s.kips[1]).id];
  M.fill(s, r);
  return s;
};
