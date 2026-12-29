// The scores of two computers. The best one counts. Plays and XP add up from what both had; without that, the higher
// number stays, so nothing is counted twice.
const num = (v) => Math.max(0, Number(v) || 0);
const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const keys = (...maps) => [...new Set(maps.flatMap((m) => Object.keys(plain(m))))];
const each = (a, b, fn) => Object.fromEntries(keys(a, b).map((k) => [k, fn(plain(a)[k], plain(b)[k], k)]));

/** What each side did since they were the same, on top of that. */
const add = (base, a, b) => (base === null || base === undefined ? Math.max(num(a), num(b)) : Math.max(0, num(a) + num(b) - num(base)));
const best = (a, b) => Math.max(num(a), num(b));
const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
/** The side that changed it; the newer one where both did. */
const pick = (base, older, newer) => (newer === undefined || (base !== undefined && same(newer, base)) ? older : newer);

function joinStats({ base, older, newer }) {
  const was = (f) => (base ? plain(base[f]) : null);
  const total = (f) => each(older[f], newer[f], (a, b, k) => add(was(f) && num(was(f)[k]), a, b));
  const grid = (f, fn) => each(older[f], newer[f], (a, b, game) => each(a, b, (x, y, level) => fn(was(f) && num(plain(was(f)[game])[level]), x, y)));
  return {
    ...older,
    ...newer,
    highScores: each(older.highScores, newer.highScores, best),
    highScoresByDiff: grid('highScoresByDiff', (_, a, b) => best(a, b)),
    plays: total('plays'),
    playsByDiff: grid('playsByDiff', add),
    gamePrefs: each(older.gamePrefs, newer.gamePrefs, (a, b, game) => each(a, b, (x, y, f) => pick(base ? plain(plain(base.gamePrefs)[game])[f] : undefined, x, y))),
    totalXpEarned: add(base && num(base.totalXpEarned), older.totalXpEarned, newer.totalXpEarned),
  };
}

/** Names that were ticked off one by one: what either has, less what one of them took away. */
function joinLists({ base, older, newer }) {
  const had = new Set(Array.isArray(base) ? base : []);
  return [...new Set([...older, ...newer])].filter((v) => (older.includes(v) && newer.includes(v)) || !had.has(v));
}

module.exports = { joinStats, joinLists, add, best, pick, same, plain, num };
