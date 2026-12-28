// Bounce Back: the cards of a run. PolyKit's scheduler picks them and their order; this file reads the few facts the game
// uses. The list below is the only place in the game that knows the name of a question type, and it only says which cards
// take several steps to answer: those get a bigger effect. A type from an addon ("addon:type") counts as one of them.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const HEAVY = ['ordering', 'ddimageortext', 'ddmarker', 'essay'];
  const NAME_LENGTH = 60;

  /** A question or an answer as one line of plain text. */
  const plain = (text) => String(text || '').replace(/<[^>]*>/g, ' ').replace(/\{\{\d+\}\}/g, '...').replace(/\s+/g, ' ').trim();

  /** What the game knows about a card. from: a row of api.study.queue. card: what api.cards.read gave, or null. */
  function facts(from, card) {
    const front = plain(card?.prompt);
    const back = plain(card?.answerText);
    const selfMarked = from.marking === 'self';
    return {
      id: `${from.deckId}/${from.cardId}`, deckId: from.deckId, cardId: from.cardId, deck: from.deckTitle, front: front || from.deckTitle, back,
      name: !front ? from.deckTitle : front.length > NAME_LENGTH ? `${front.slice(0, NAME_LENGTH - 3).trimEnd()}...` : front,
      heavy: HEAVY.includes(from.type) || String(from.type).includes(':'),
      fresh: from.status === 'new',
      addon: from.marking === 'addon', q: card, // an addon's question is shown and marked by PolyKit; the others the game shows itself
      selfMarked, noAnswer: selfMarked && !back && !card?.answerImage,
    };
  }

  /**
   * Reads the cards of these rows. read(deckId, cardId) is api.cards.read. A card that is gone, or cannot be read, is left out.
   * Each keeps its row, so that a night can be saved without what is on the cards.
   */
  async function readCards(read, rows) {
    const cards = await Promise.all(rows.map(async (row) => { const card = await Promise.resolve(read(row.deckId, row.cardId)).catch(() => null); return card ? { ...facts(row, card), row } : null; }));
    return cards.filter(Boolean);
  }

  const LATELY = 20 * 3600 * 1000; // a card asked this evening waits for another day
  const FORGET = 60 * 24 * 3600 * 1000;
  const REMEMBER = 3000; // cards
  const keyOf = (row) => `${row.deckId}/${row.cardId}`;
  /**
   * The cards of a night in the order they are asked. PolyKit does not know about answers that were not saved, and would give
   * the same ones every night, so those that have not been asked here for longest come first. choice: `due`, `all` (due, then
   * others) or `deck`. asked: { key: ms }, when a card was last asked in this game.
   */
  function inOrder(rows, choice, asked = {}, now = Date.now()) {
    const at = (row) => asked[keyOf(row)] || 0;
    const rank = (row) => (choice !== 'all' ? 0 : now - at(row) < LATELY ? 3 : row.status === 'scheduled' ? 2 : row.status === 'new' ? 1 : 0);
    return rows.map((row, i) => ({ row, i, rank: rank(row), at: at(row) })).sort((a, b) => a.rank - b.rank || a.at - b.at || a.i - b.i).map(({ row }) => row);
  }
  /** That list with one card more; what is old goes. */
  function withAsked(asked, card, now = Date.now()) {
    const all = Object.entries({ ...asked, [keyOf(card)]: now }).filter(([, at]) => now - at < FORGET).sort((a, b) => b[1] - a[1]);
    return Object.fromEntries(all.slice(0, REMEMBER));
  }

  /**
   * What an answer was, from the result of PolyKit's question panel: only its score counts, never its type. Partly right
   * is a miss that still has an effect, as strong as its share.
   */
  function verdictOf({ score, tag }) {
    const share = Math.min(1, Math.max(0, Number(score) || 0));
    const verdict = share === 1 ? 'right' : share > 0 ? 'partly' : 'missed';
    return { verdict, share, tag: tag || verdict };
  }

  /** The cards the game cannot check, by the reason. A card without an answer counts once. */
  const unchecked = (cards) => ({ noAnswer: cards.filter((c) => c.noAnswer), byHand: cards.filter((c) => c.selfMarked && !c.noAnswer) });
  const checkedOnly = (cards) => cards.filter((c) => !c.selfMarked);

  const api = { readCards, inOrder, withAsked, facts, verdictOf, unchecked, checkedOnly, plain, HEAVY };
  parts.studyFeed = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
