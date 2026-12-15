// Kip Break Arcade: one object over the arcade modules (window.KipArcade + Node exports).
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const modules = ['catalog', 'registry', 'stats', 'audio', 'kipSprites', 'coffeeDrop', 'cupShuffle', 'signalUntangle', 'lateLecture', 'lofiMusic', 'lofiTapper', 'menuHero', 'core'].map((name) => root.KipArcadeParts?.[name]);
  const all = Object.assign({}, ...modules);

  const PUBLIC = [
    'ARCADE_STORAGE_KEY',
    'DIFFICULTIES',
    'COUNTDOWN_GAMES',
    'GAMES_WITH_ONSCREEN_KIP',
    'LATE_LECTURE_BOUNDS',
    'GAMES',
    'GAME_CONFIGS',
    'COFFEE_TIERS',
    'GAME_QUIPS',
    'BREAK_OVER_QUIPS',
    'getArcadeTextAudit',
    'pickRandomGameId',
    'GAME_UNLOCK_LEVELS',
    'getGameUnlockLevel',
    'isGameUnlocked',
    'LATE_TUNING',
    'KIP_BOX',
    'OBSTACLE_TYPES',
    'createLateKip',
    'stepLateKip',
    'lateObstacleHitbox',
    'lateKipHits',
    'COFFEE_TUNING',
    'pickCoffeeSpawnTier',
    'CUP_TUNING',
    'getCupShuffleRoundPlan',
    'SIGNAL_TUNING',
    'getSignalTimeBonus',
    'LOFI_TUNING',
    'getGameMeta',
    'loadArcadeStats',
    'saveArcadeStats',
    'getGamePrefs',
    'saveGamePrefs',
    'getScoreKeyForPrefs',
    'getHighScoreForDifficulty',
    'computeGameXpBonus',
    'recordGameResult',
    'getCupCountForRound',
    'getCircuitGridSizeForBoard',
    'getCircuitMinPath',
    'LOFI_CELLS',
    'getLofiClock',
    'LOFI_KEY_LAYOUTS',
    'extendLofiNotes',
    'generateLofiChart',
    'createLofiSong',
    'composeLofiBar',
    'createLofiMusic',
    'computeLateLectureMinFairGap',
    'generateLateLecturePattern',
    'generateCircuitPuzzle',
    'evaluateCircuitPower',
    'drawMiniKipCanvas',
    'buildMiniKipSvg',
    'drawCoffeeObject',
    'preloadCoffeeSprites',
    'createArcadeController',
  ];
  const api = Object.fromEntries(PUBLIC.map((name) => [name, all[name]]));

  if (inNode) module.exports = api;
  if (root) root.KipArcade = api;
})(typeof window !== 'undefined' ? window : globalThis);
