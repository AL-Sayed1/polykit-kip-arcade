// The cards of the study games: which come first, what the game knows about one, what an answer counts, and that nothing
// in the arcade knows one kind of question from another.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createRequire } = require('node:module');
const { studyFeed: feed, answerCheck, cardText } = require('./load.js')();
const { openWindow, decks, DIR } = require('./night.js');

const HOUR = 3600 * 1000;
const NOW = 1000 * 24 * HOUR;
const row = (cardId, status = 'due', more = {}) => ({ deckId: 'd', deckTitle: 'A deck', cardId, type: 'mcq', status, marking: 'auto', ...more });
const ids = (rows) => rows.map((r) => r.cardId).join('');

test('PolyKit\'s order is kept, and cards that were asked here lately wait behind the others', () => {
  const rows = [...'abcdef'].map((id) => row(id));
  assert.equal(ids(feed.inOrder(rows, 'due', {}, NOW)), 'abcdef');
  const asked = { 'd/a': NOW - 2 * HOUR, 'd/b': NOW - 50 * HOUR };
  assert.equal(ids(feed.inOrder(rows, 'due', asked, NOW)), 'cdefba', 'the one asked longest ago comes first of these two');
  assert.equal(ids(feed.inOrder(rows, 'deck', asked, NOW)), 'cdefba');
});

test('due cards come before new ones, then the rest; what was asked this evening comes last of all', () => {
  const rows = [row('s', 'scheduled'), row('n', 'new'), row('d', 'due'), row('l', 'learning'), row('x', 'due')];
  assert.equal(ids(feed.inOrder(rows, 'all', { 'd/x': NOW - HOUR }, NOW)), 'dlnsx');
  assert.equal(ids(feed.inOrder(rows, 'all', { 'd/x': NOW - 30 * HOUR }, NOW)), 'dlxns', 'the next day it is due like the others');
});

test('the list of asked cards forgets what is old and never grows without end', () => {
  const list = feed.withAsked({ 'd/a': NOW - HOUR, 'd/old': NOW - 61 * 24 * HOUR }, row('b'), NOW);
  assert.deepEqual(list, { 'd/a': NOW - HOUR, 'd/b': NOW });
  const long = Object.fromEntries(Array.from({ length: 4000 }, (_, i) => [`deck_with_a_long_id_${i % 30}/card_with_a_long_id_${i}`, NOW - i]));
  const kept = feed.withAsked(long, row('b'), NOW);
  assert.equal(Object.keys(kept).length, 3000);
  assert.ok('d/b' in kept && 'deck_with_a_long_id_0/card_with_a_long_id_0' in kept);
  assert.ok(JSON.stringify(kept).length < 512 * 1024, 'it fits in one value of api.storage');
});

test('of a card the game knows its words, whether it is long, new, marked by hand or an addon\'s', () => {
  const read = { prompt: 'What is <b>H</b><sub>2</sub>O?\n Fill in {{1}}', answerText: 'Water', answerImage: null };
  const card = feed.facts(row('a', 'new', { type: 'ordering' }), read);
  assert.deepEqual([card.id, card.front, card.back, card.heavy, card.fresh, card.selfMarked, card.addon, card.noAnswer], ['d/a', 'What is H 2 O? Fill in ...', 'Water', true, true, false, false, false]);
  const odd = feed.facts(row('b', 'due', { type: 'some-addon:thing', marking: 'addon' }), read);
  assert.deepEqual([odd.heavy, odd.addon, odd.selfMarked], [true, true, false]);
  assert.equal(feed.facts(row('c', 'due', { marking: 'self' }), { prompt: 'Q', answerText: ' ' }).noAnswer, true);
  assert.equal(feed.facts(row('c', 'due', { marking: 'self' }), { prompt: 'Q', answerText: '', answerImage: 'x.png' }).noAnswer, false);
  assert.ok(feed.facts(row('d'), { prompt: 'word '.repeat(40), answerText: '' }).name.length <= 60);
  const list = [card, odd, feed.facts(row('e', 'due', { marking: 'self' }), { prompt: 'Q', answerText: 'A' }), feed.facts(row('f', 'due', { marking: 'self' }), { prompt: 'Q', answerText: '' })];
  const { noAnswer, byHand } = feed.unchecked(list);
  assert.deepEqual([ids(noAnswer), ids(byHand), ids(feed.checkedOnly(list))], ['f', 'e', 'ab']);
});

test('a card that is gone or cannot be read is left out, and the others keep their order', async () => {
  const read = async (_deck, id) => { if (id === 'b') return null; if (id === 'c') throw new Error('broken'); return { prompt: id, answerText: id }; };
  assert.equal(ids(await feed.readCards(read, [...'abcd'].map((id) => row(id)))), 'ad');
});

test('only the score of an answer counts: all, a part or nothing of it', () => {
  assert.deepEqual(feed.verdictOf({ score: 1, tag: '' }), { verdict: 'right', share: 1, tag: 'right' });
  assert.deepEqual(feed.verdictOf({ score: 0.4, tag: 'order' }), { verdict: 'partly', share: 0.4, tag: 'order' });
  for (const score of [0, null, undefined, NaN, -3]) assert.equal(feed.verdictOf({ score }).verdict, 'missed');
  assert.equal(feed.verdictOf({ score: 7 }).share, 1);
});

test('no file of the arcade names a kind of question, but for the short list of long ones', () => {
  const under = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? under(path.join(dir, f.name)) : [path.join(dir, f.name)]));
  const types = ['flashcard', 'mcq', 'truefalse', 'shortanswer', 'numerical', 'gapselect', 'ddwtos', 'calculated', 'cloze', 'ordering', 'ddimageortext', 'ddmarker', 'essay', 'coderunner'];
  const named = (page) => new RegExp(`['"\`](?:${types.join('|')}${page ? '' : '|[a-z-]+:[a-z-]+'})['"\`]`, 'g'); // on the addon's page "x:y" is a message to its main module
  for (const file of [...under(path.join(DIR, 'arcade')), ...under(path.join(DIR, 'styles')), path.join(DIR, 'app', 'app.js')]) {
    if (path.basename(file) === 'answerCheck.js') continue; // PolyKit's own marking, as it is there
    const found = fs.readFileSync(file, 'utf8').replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, '').match(named(path.basename(file) === 'app.js')) || [];
    assert.deepEqual(found, path.basename(file) === 'feed.js' ? feed.HEAVY.map((t) => `'${t}'`) : [], path.relative(DIR, file));
  }
});

test('an answer is marked as PolyKit marks it', () => {
  const polykit = createRequire(process.env.PKADDON_HARNESS)('./shared/answerCheck');
  const cards = decks(['Mixed Bag'])[0].cards.filter((c) => !['flashcard', 'essay'].includes(c.type));
  assert.ok(cards.length >= 15);
  /** Some answers in the shape this card takes them: right, wrong and in part. */
  const tries = (c) => {
    if (c.options?.length) return [[], [0], c.correctIndices, [0, 1]];
    if (c.items) return [[], c.items, [...c.items].reverse(), [c.items[1], c.items[0], ...c.items.slice(2)]];
    if (c.pairs) return [{}, Object.fromEntries(c.pairs.map((p, i) => [i, p.match])), { 0: c.pairs[0].match, 1: 'no' }];
    if (c.markers) return [[], c.dropzones.map((z) => ({ markerId: z.markerId, x: z.x, y: z.y })), [{ markerId: c.markers[0].id, x: 1, y: 1 }]];
    if (c.dropzones) return [{}, Object.fromEntries(c.dropzones.map((z) => [z.id, z.correctItemId]))];
    if (c.blanks || c.gaps) { const gaps = c.blanks || c.gaps; return [{}, Object.fromEntries(gaps.map((b, i) => [b.index ?? i + 1, b.answer])), { [gaps[0].index ?? 1]: gaps[0].answer }]; }
    return ['', String(c.numericAnswer ?? c.acceptedAnswers?.[0] ?? '100'), `${c.answerText}x`, 'no idea'];
  };
  for (const card of cards) {
    for (const answer of tries(card)) {
      const calc = cardText.drawNumbers(card, () => 0.5);
      assert.deepEqual(answerCheck.scoreAnswer(card, answer, { calc }), polykit.scoreAnswer(card, answer, { calc }), `${card.type}: ${JSON.stringify(answer)}`);
    }
  }
});

test('a card that draws its own numbers asks for the answer that goes with them', () => {
  const card = decks(['Mixed Bag'])[0].cards.find((c) => c.variables);
  const { vars, expected } = cardText.drawNumbers(card, () => 0.5);
  assert.equal(expected, vars.d / vars.t);
  assert.equal(cardText.withNumbers(card.prompt, vars), `A car goes ${vars.d} km in ${vars.t} hours. What is its average speed?`);
  assert.equal(cardText.withNumbers('{d} and {other}', { d: 3 }), '3 and {other}', 'what has no number stays as it is written');
  assert.equal(cardText.drawNumbers({ prompt: 'x' }), null);
});

test('formatted text on a card is only read: scripts, handlers and frames do not come along', async () => {
  const w = await openWindow({ decks: [] });
  try {
    w.win.DOMParser = class { parseFromString(html) { const body = w.doc.createElement('body'); body.innerHTML = html; return { body }; } };
    const text = w.win.KipArcadeParts.cardText.createCardText();
    const box = w.doc.createElement('div');
    box.append(text.rich('<h2 onclick="bad()">Title</h2><p style="position:fixed">One <b class="x">two</b></p><script>bad()</script><iframe src="https://example.org"></iframe><a href="javascript:bad()">link</a><img src="data:image/png;base64,AA" onerror="bad()">'));
    assert.doesNotMatch(box.innerHTML, /bad|script|iframe|onclick|onerror|style|class=/);
    assert.match(box.innerHTML, /<strong>Title<\/strong><p>One <b>two<\/b><\/p>link<img/);
  } finally { await w.close(); }
});
