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
