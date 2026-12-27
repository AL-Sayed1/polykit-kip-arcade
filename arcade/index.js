// Kip Break Arcade: what the addon's page uses, as one object (window.KipArcade).
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const { catalog, core } = root.KipArcadeParts;
  const { pickRandomGameId, isGameUnlocked, createArcadeController } = core;
  const api = { GAMES: catalog.GAMES, pickRandomGameId, isGameUnlocked, createArcadeController };

  root.KipArcade = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
