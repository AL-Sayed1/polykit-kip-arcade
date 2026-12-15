// Kip Break Arcade: game module registry ({ id, config, create }).
// Classic <script>, loaded in order by addon.json; each part also exports itself in Node for the tests.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const games = new Map();

  function registerGame(def) {
    games.set(def.id, def);
    return def;
  }

  function getGameModule(gameId) {
    return games.get(gameId) || null;
  }

  const api = {
    registerGame,
    getGameModule,
  };
  parts.registry = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
