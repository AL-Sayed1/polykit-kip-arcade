// Loads the arcade's scripts in the order addon.json lists them and returns window.KipArcade.
// Not a test file (no .test.js): the tests require it.
const path = require('node:path');
const manifest = require('../addon.json');

module.exports = function loadArcade() {
  if (!globalThis.KipArcade) {
    for (const rel of manifest.renderer.scripts) {
      if (!rel.startsWith('arcade/')) continue;
      require(path.join(__dirname, '..', rel));
    }
  }
  return globalThis.KipArcade;
};
