// Two computers, one arcade: how what was saved on each becomes one (PolyKit 4.4: join.js in "Your data on a second
// computer" of the addon guide). PolyKit runs this in a thread of its own, away from the games. Everything here is pure:
// the same versions give the same answer on every computer.
//   base    what both had the last time they were the same, or null when nobody knows
const { joinBurrows } = require('./join/kiplings.js');
const { joinStats, joinLists } = require('./join/stats.js');

exports.files = {
  'kiplings.json': joinBurrows,
  'kiplings.before.json': 'newer',
};
exports.storage = {
  arcadeStats: joinStats,
  bounceTips: joinLists,
  bounceMet: joinLists,
  bounceAsked: 'keys',
  '*': 'newer', // what was chosen or left open last: a frame, the sound, a night that goes on
};
exports.about = {
  files: { 'kiplings.json': (s) => `${s.kips.length} Kiplings, day ${s.day}` },
};
