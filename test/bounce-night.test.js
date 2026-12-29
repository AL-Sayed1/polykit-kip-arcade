// Bounce Back in the addon's window: the two ways in, whole nights with every frame drawn, every kind of card, what is
// saved and what is not, leaving and going on, and that breaks never bring a study game.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { openWindow, decks, shelfDecks, DIR } = require('./night.js');

const RUN = 'bounceRun';
const rated = (w) => w.h.app.questions.filter((q) => q.rating !== null).map((q) => [q.cardId, q.rating]);
/** Runs `body` in a window of its own, and looks for errors and for things drawn at no place afterwards. */
const night = (name, opts, body) => test(name, async () => {
  const w = await openWindow(opts);
  try { await body(w); assert.deepEqual(w.errors(), []); } finally { await w.close(); }
});
/** Presses through the first steps of a night until this one. */
const upTo = (w, phase, know = 1) => w.play({ know, stop: (s) => s.phase === phase });

night('a whole night with every kind of card, from the board to the results', { decks: decks(['Mixed Bag']) }, async (w) => {
  await w.open('Mixed Bag');
  assert.equal(w.state().scene, 'title', 'a deck\'s menu goes straight to the game');
  await w.start({ cards: 'deck', strength: 'calm' });
  const seen = await w.play({ know: 0.85 });
  const { results } = w.inside();
  assert.ok(new Set(seen.asked.map((c) => c.type)).size >= 14, 'every kind of card PolyKit has came up');
  assert.ok(seen.picked.length >= 7, `two finds after each block, and one in the first: ${seen.picked}`);
  for (const step of ['tip', 'ask', 'place', 'aim', 'fly', 'pick', 'arrange', 'meet', 'board']) assert.ok(seen.phases.has(step), `the night had the step ${step}`);
  assert.equal(results.blocks, 5);
  assert.equal(results.score, w.inside().game.state.run.total);
  assert.equal(results.tally.known + results.tally.won + results.tally.again, results.tally.seen);
  // For fun: no review, no Kip XP, and nothing left open.
  assert.deepEqual([w.h.ratedCards.size, w.h.app.questions.length, w.h.app.kipXp], [0, 0, 0]);
  assert.equal(w.stored(RUN), null);
  assert.equal(w.stored('arcadeStats').highScoresByDiff.bounce_back.calm_full, results.score, 'the best score is kept');
  // The same cards wait: another night brings the others first.
  const first = new Set(seen.asked.map((c) => c.cardId));
  w.click('btn-arcade-replay');
  assert.equal(await w.board(), '25 of 28 cards tonight, others next time');
  const again = w.inside().board.found.map((c) => c.cardId);
  assert.ok(again.slice(0, 28 - first.size).every((id) => !first.has(id)), 'the cards that were not asked come first');
});

/** Into the study hall over the board in the hall of free play. */
async function overTheBoard(w) {
  const [hit] = w.h.app.spotlight.flatMap((fn) => fn('iddqd', {}) || []);
  hit.action();
  await w.pass(400);
  w.click('btn-arcade-study-games');
  await w.pass(400);
  w.click('btn-arcade-cabinet-bounce_back');
  await w.pass(1500);
}
const choices = (w) => { const all = []; do { all.push(w.$('#btn-arcade-opt-cards').textContent); w.click('btn-arcade-opt-cards'); } while (w.$('#btn-arcade-opt-cards').textContent !== all[0]); return all; };

night('a night without cards is there only over the hall of free play, and for one night', { decks: decks(['Four Cards']), seed: 4 }, async (w) => {
  await w.open('Four Cards');
  await w.board();
  assert.equal(choices(w).length, 3, 'from the Study Hub there are only cards');
  w.h.app.stage.close();
  await w.pass(400);
  await overTheBoard(w);
  await w.board();
  const before = w.$('#btn-arcade-opt-cards').textContent;
  assert.ok(!/No Cards/.test(before), 'it is off to begin with');
  assert.equal(choices(w).filter((c) => /No Cards/.test(c)).length, 1);
  while (!/No Cards/.test(w.$('#btn-arcade-opt-cards').textContent)) w.click('btn-arcade-opt-cards');
  await w.until(() => /No cards tonight/.test(w.inside().board.summary.text), 'the board says so');
  w.click('btn-arcade-decks-start');
  await w.until(() => w.state().scene === 'play', 'the night');
  assert.equal(w.state().run.blocks.length, 5, 'four cards would be one block');
  // left in the middle it goes on without cards, too
  await w.play({ stop: (s) => s.phase === 'aim' && s.asked > 6 });
  assert.ok(!JSON.stringify(w.stored('bouncePrefs') || {}).includes('bare'));
  w.press('Escape'); await w.pass(200);
  w.click('btn-arcade-pause-menu'); await w.pass(1500);
  w.click('btn-arcade-continue');
  await w.until(() => w.state().scene === 'play' && w.state().run, 'the same night');
  const seen = await w.play({});
  assert.equal(seen.asked.length, 0, 'nobody was asked anything');
  assert.equal(w.inside().sheet.card ?? null, null);
  const { results } = w.inside();
  assert.equal(results.bare, true);
  assert.equal(w.$('#btn-arcade-look-again'), null);
  assert.ok(!w.stored('arcadeStats')?.highScoresByDiff?.bounce_back, 'it is no best score');
  assert.deepEqual([w.h.ratedCards.size, w.h.app.questions.length], [0, 0]);
  w.click('btn-arcade-replay');
  await w.board();
  assert.equal(w.$('#btn-arcade-opt-cards').textContent, before, 'the next night has cards again');
});

for (const last of ['moon', 'sheep', 'kip']) {
  night(`the last block belongs to ${last}, from the first word to the lit city, and a night that is left there goes on`, { decks: decks(['Capital Cities']), seed: 21 }, async (w) => {
    await w.open('Capital Cities');
    await w.start({ cards: 'all' });
    const { bounceRules: B } = w.win.KipArcadeParts;
    const { run } = w.state();
    run.blocks[4].boss = last;
    // the night is already in its fourth block, so that only the end of it has to be played
    run.blocks.slice(0, 3).forEach((b) => Object.assign(b, { over: true, lit: true, power: b.need }));
    run.at = 3;
    await w.play({ know: 1, stop: (s) => s.phase === 'meet' && s.run.at === 4 });
    assert.ok(w.inside().met.has(last), 'it is in the book now');
    await w.pass(2500);
    w.press('Enter');
    await w.play({ know: 1, stop: (s) => s.phase === 'aim' && s.run.boss?.id === last });
    assert.equal(Boolean(w.inside().actor.part), last === 'kip', 'only Kip as the boss acts tough');
    const { power, asked } = { power: w.state().run.block.power, asked: w.state().asked };
    w.h.app.stage.close();
    await w.pass(300);
    await w.open('Capital Cities');
    await w.pass(1500);
    w.click('btn-arcade-continue');
    await w.until(() => w.state().scene === 'play' && w.state().run?.boss, 'the same night');
    assert.deepEqual([w.state().run.boss.id, w.state().run.block.power, w.state().asked], [last, power, asked]);
    await w.play({ know: 1 });
    assert.equal(w.inside().results.blocks, 5, `${B.BOSSES[last].name} is met, and every answer was right`);
    assert.equal(w.inside().actor.part, null, 'and Kip is himself again');
  });
}

night('whoever knows nothing sees the lights go out after two dark blocks', { decks: decks(['Capital Cities']), seed: 11 }, async (w) => {
  await w.open('Capital Cities');
  await w.start({ cards: 'all' });
  const seen = await w.play({ know: 0 });
  const { results } = w.inside();
  assert.deepEqual([results.won, results.lit, results.title], [false, 0, 'LIGHTS OUT']);
  assert.ok(seen.phases.has('lose'));
  assert.ok(seen.asked.some((c) => c.back), 'missed cards come back');
  w.click('btn-arcade-look-again');
  await w.pass(500);
  const rows = w.$$('.kip-arcade-question-row').map((n) => n.textContent);
  assert.equal(rows.length, results.again.length);
  assert.ok(rows.length >= 5 && rows.every((t) => t.startsWith('What is the capital of ')));
  assert.equal(w.$$('.kip-arcade-question-row-tag')[0].textContent, 'Not answered');
  const { deckId, cardId } = results.again[0];
  w.$$('.kip-arcade-question-small').find((b) => b.textContent === 'Open Card').click();
  await w.pass(200);
  assert.equal(w.h.app.api.stage.isOpen(), false, 'Open Card leaves the arcade');
  assert.deepEqual(w.h.plain(w.h.app.navigations.at(-1)), { kind: 'card', id: deckId, anchor: cardId });
});

night('four cards make one block, and nobody has to look at anything again', { decks: decks(['Four Cards']) }, async (w) => {
  await w.open('Four Cards');
  assert.equal(await w.board({ cards: 'all' }), '4 cards tonight: 4 new');
  await w.start();
  await w.play({ know: 1 });
  const { results } = w.inside();
  assert.deepEqual([results.blocks, results.tally.known, results.again.length], [1, 4, 0]);
  w.click('btn-arcade-look-again');
  await w.pass(500);
  assert.match(w.$('.kip-arcade-question').textContent, /Nothing to look at again\./);
  w.press('Escape');
  await w.pass(400);
  assert.equal(w.state().panel, 'results', 'Escape closes the list only');
});

night('the study hall says what these games are for, and every page of How to Play can be read', { decks: decks(['Four Cards']) }, async (w) => {
  await w.open();
  assert.equal(w.state().scene, 'hall');
  assert.match(w.$('#kip-arcade-live').textContent, /for fun/i);
  await w.pass(1500);
  w.click('btn-arcade-cabinet-bounce_back');
  await w.pass(1500);
  w.click('btn-arcade-how');
  const pages = [];
  for (;;) {
    await w.pass(1200);
    pages.push(w.$('#kip-arcade-live').textContent);
    if (!w.$('#btn-arcade-how-next')) break;
    w.click('btn-arcade-how-next');
  }
  const { GADGETS, TOOLS, BOSSES } = w.win.KipArcadeParts.bounceRules;
  const things = { ...GADGETS, ...TOOLS };
  const secret = [...Object.values(things), ...Object.values(BOSSES).filter((b) => b.name !== 'Kip')];
  for (const { name } of secret) assert.ok(!pages.join(' ').includes(name), `${name} is not given away`);
  assert.equal(pages.join(' ').split('not met this one').length - 1, 6);
  w.click('btn-arcade-how-done');
  // what has turned up in a night is in the book from then on
  const { met } = w.inside();
  const some = [Object.keys(GADGETS)[2], Object.keys(TOOLS)[1]];
  met.mark(some);
  met.mark(['moon', ...some]);
  await w.pass(300);
  w.click('btn-arcade-how');
  const now = [];
  for (;;) { await w.pass(300); now.push(w.$('#kip-arcade-live').textContent); if (!w.$('#btn-arcade-how-next')) break; w.click('btn-arcade-how-next'); }
  for (const id of some) assert.ok(now.join(' ').includes(`${things[id].name}: ${things[id].about}`), `${id} is explained`);
  assert.ok(now.join(' ').includes(BOSSES.moon.name) && !now.join(' ').includes(BOSSES.sheep.name));
  w.click('btn-arcade-how-done');
  w.click('btn-arcade-options');
  await w.pass(300);
  assert.equal(w.$('#btn-arcade-opt-reviews').textContent, 'Save Reviews: Off');
  w.press('Escape');
  w.press('Escape');
  await w.pass(300);
  assert.equal(w.state().scene, 'hall', 'one step back at a time');
});

night('several decks can be ticked, or all of them, and a night can take what is due or a whole deck', { decks: decks() }, async (w) => {
  await w.open('Capital Cities', 'Four Cards');
  assert.equal(await w.board({ cards: 'deck' }), '25 of 34 cards tonight, others next time');
  assert.equal(await w.board({ length: 'short' }), '15 of 34 cards tonight, others next time');
  const rows = () => w.inside().board.rows.map((r) => [r.title, r.on]);
  assert.deepEqual(w.h.plain(rows()), [['All Decks', false], ['Mixed Bag', false], ['Capital Cities', true], ['Four Cards', true]], 'an empty deck is not on the board');
  w.click('btn-arcade-deck-0');
  assert.match(await w.board(), /^15 of 62 cards/);
  w.click('btn-arcade-deck-0');
  assert.equal(await w.board(), 'Tick a deck');
  assert.equal(w.$('#btn-arcade-decks-start').disabled, true);
  w.click('btn-arcade-deck-3');
  assert.equal(await w.board({ cards: 'due' }), '4 cards tonight: 4 new');
  assert.deepEqual([w.stored('bouncePrefs').cards, w.stored('bouncePrefs').length], ['due', 'short'], 'the choices are kept');
});

night('cards without an answer, or marked by hand, are pointed out first, and can stay out', { decks: decks(['Mixed Bag']).map((d) => ({ ...d, cards: [...d.cards, { id: 'bare', type: 'flashcard', prompt: 'No answer here', answerText: '', explanation: '' }] })) }, async (w) => {
  await w.open('Mixed Bag');
  await w.board({ cards: 'deck' });
  w.click('btn-arcade-decks-start');
  await w.until(() => w.state().panel === 'warn', 'the warning');
  await w.pass(1500);
  assert.match(w.$('#kip-arcade-live').textContent, /has to be marked by hand|have to be marked by hand/);
  assert.match(w.$('#kip-arcade-live').textContent, /not recommended/);
  w.click('btn-arcade-warn-without');
  await w.until(() => w.state().scene === 'play', 'the night');
  const cards = w.stored(RUN).rows;
  assert.ok(cards.length >= 15 && cards.every((c) => c.marking !== 'self'), 'only cards that can be checked are left');
});

night('with Save Reviews on every answer is one review; known is Good and missed is Again', { decks: decks(['Four Cards']) }, async (w) => {
  await w.open('Four Cards');
  w.click('btn-arcade-options');
  w.click('btn-arcade-opt-reviews');
  w.click('btn-arcade-options-back');
  await w.start({ cards: 'all' });
  const [bad] = w.stored(RUN).rows;
  const seen = await w.play({ know: (c) => c.cardId !== bad.cardId });
  assert.deepEqual(rated(w), seen.asked.map((c) => [c.cardId, c.sure ? 3 : 1]));
  assert.deepEqual(w.h.plain(w.inside().results.reviews), { saved: seen.asked.length, failed: 0 });
  assert.equal(w.h.app.kipXp, 0, 'and still no Kip XP');
});

// A kind of question nobody has heard of: PolyKit shows it, marks it and saves it, and the arcade takes what it says.
const strange = (n) => [{ id: 'deck_odd', title: 'Odd Deck', courseCode: 'GEN100', priority: 'studying', tags: [], cards: Array.from({ length: n }, (_, i) => ({ id: `odd_${i}`, type: 'some-addon:thing', prompt: `Odd ${i}`, answerText: 'yes', explanation: '', ext: {} })) }];
for (const saves of [false, true]) {
  night(`an addon's own kind of question is PolyKit's to ask and to mark (reviews ${saves ? 'on' : 'off'})`, { decks: strange(3) }, async (w) => {
    let panel = null;
    const ratings = [];
    const create = w.win.KipArcade.createStudyController;
    w.win.KipArcade.createStudyController = (o) => create({
      ...o,
      study: {
        ...o.study,
        ask: async (_host, q) => { // a panel as PolyKit's: it takes the keys 1 to 4 once there is an answer
          const element = w.doc.createElement('section');
          element.className = 'study-question-panel';
          panel = { element, closed: false, focus: () => element.focus(), close: () => { panel.closed = true; }, answer: (result) => { panel.result = result; q.onAnswer(result); } };
          element.addEventListener('keydown', (e) => { if (panel.result && /^[1-4]$/.test(e.key)) { ratings.push(Number(e.key)); q.onRated({ ...panel.result, rating: Number(e.key) }); } });
          return panel;
        },
      },
    });
    await w.open('Odd Deck');
    if (saves) { w.click('btn-arcade-options'); w.click('btn-arcade-opt-reviews'); w.click('btn-arcade-options-back'); }
    await w.start({ cards: 'all' });
    /** Answers the next card with this score, sends it off with this key, and gives the keys it had to choose from. */
    const say = async (score, key) => {
      await w.play({ stop: (s) => s.phase === 'ask' && w.inside().sheet.open && !w.inside().sheet.answered });
      await w.pass(500);
      assert.ok(w.$('.kip-arcade-question-host .study-question-panel'), 'its own panel is on the card');
      assert.equal(w.inside().sheet.card.heavy, true, 'it counts as a card that takes several steps');
      panel.answer({ type: 'some-addon:thing', score, correct: score === null ? null : score === 1, tag: score === 0 ? 'missed' : '', marking: 'addon' });
      await w.pass(500);
      const keys = w.$$('.kip-arcade-question-bar .kip-arcade-question-label').map((n) => n.textContent);
      w.$('.kip-arcade-question').focus(); // this page has no capture phase, in which the card takes a key before the panel does
      w.press(key);
      await w.pass(400);
      assert.equal(panel.closed, true);
      return keys;
    };
    assert.deepEqual(await say(1, 'Space'), ['Continue'], 'known: nobody is asked how well');
    assert.deepEqual(await say(0, 'Space'), ['Continue'], 'missed: the same');
    assert.deepEqual(await say(null, 'Digit3'), ['Missed', 'Partly', 'Knew It'], 'nothing could mark it, so the player says');
    assert.deepEqual(w.h.plain(w.state().run.entries.map((e) => e.missed)), [false, true, false]);
    assert.deepEqual(ratings, saves ? [3, 1, 3] : [], 'one review for each answer, or none');
    assert.deepEqual(w.h.plain(w.state().reviews), { saved: saves ? 3 : 0, failed: 0 });
  });
}

night('a night can be left at any step and goes on with the same card, wall and power', { decks: decks(['Capital Cities']), seed: 5 }, async (w) => {
  await w.open('Capital Cities');
  await w.start({ cards: 'all' });
  let after = 0;
  for (const phase of ['ask', 'place', 'aim', 'fly', 'pick', 'arrange', 'meet']) {
    await w.play({ know: 0.8, stop: (s) => s.phase === phase && s.asked >= after && s.age > 100 });
    const { run, asked } = w.state();
    const was = { card: run.entry?.card.id, board: [...run.board], power: run.block.power, at: run.at, turn: run.turn, owed: run.owed, asked };
    after = asked;
    if (phase === 'ask') { w.press('Escape'); await w.pass(200); assert.equal(w.state().isPaused, true); w.click('btn-arcade-pause-dashboard'); } else w.h.app.stage.close();
    await w.pass(200);
    assert.equal(w.h.app.api.stage.isOpen(), false);
    await w.open('Capital Cities');
    assert.match(w.$('#btn-arcade-continue').textContent, /Continue/);
    w.click('btn-arcade-continue');
    await w.until(() => w.state().scene === 'play', 'the night');
    const now = w.state().run;
    assert.deepEqual({ card: now.entry?.card.id, board: [...now.board], power: now.block.power, at: now.at, turn: now.turn, owed: now.owed, asked: w.state().asked }, was, `left at ${phase}`);
    await w.pass(1000);
    if (phase !== 'fly') assert.ok([phase, 'tip'].includes(w.state().phase), `${phase} goes on with ${phase} (${w.state().phase})`);
  }
});

night('a card that was deleted meanwhile is not asked, and the night still ends', { decks: decks(['Capital Cities']), seed: 3 }, async (w) => {
  await w.open('Capital Cities');
  await w.start({ cards: 'all', length: 'short' });
  await w.play({ know: 1, stop: (s) => s.phase === 'ask' && s.asked === 3 });
  const gone = w.stored(RUN).data.run.fresh.slice(0, 2);
  w.h.app.stage.close();
  for (const d of w.h.deckList) d.cards = d.cards.filter((c) => !gone.includes(`${d.id}/${c.id}`));
  await w.open('Capital Cities');
  w.click('btn-arcade-continue');
  await w.until(() => w.state().scene === 'play', 'the night');
  const seen = await w.play({ know: 1 });
  assert.ok(seen.asked.every((c) => !gone.includes(`${c.deckId}/${c.cardId}`)));
  assert.equal(w.state().panel, 'results');
});

night('typing pauses nothing, and Escape gives back the half-typed answer', { decks: decks(['Mixed Bag']).map((d) => ({ ...d, cards: d.cards.filter((c) => c.type === 'shortanswer') })) }, async (w) => {
  await w.open('Mixed Bag');
  await w.start({ cards: 'all' });
  await upTo(w, 'ask');
  await w.pass(500);
  const field = w.$('.kip-arcade-question-field');
  field.focus();
  for (const code of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyR', 'Space']) w.press(code);
  assert.deepEqual([w.state().phase, w.state().isPaused], ['ask', false]);
  field.value = 'half an ans';
  w.press('Escape');
  await w.pass(200);
  assert.equal(w.state().isPaused, true);
  w.press('Escape');
  await w.pass(200);
  assert.equal(w.state().isPaused, false);
  assert.equal(w.$('.kip-arcade-question-field').value, 'half an ans');
  w.h.app.fire(w.doc, 'blur');
  assert.equal(w.state().isPaused, false, 'looking something up in another window does not pause it');
});

night('putting steps in order: pressing the last one, which went to its place by itself, keeps it there', { decks: decks(['Mixed Bag']).map((d) => ({ ...d, cards: d.cards.filter((c) => c.type === 'ordering') })) }, async (w) => {
  await w.open('Mixed Bag');
  await w.start({ cards: 'all' });
  await upTo(w, 'ask');
  await w.pass(500);
  const { items } = w.inside().sheet.card.q;
  for (const text of items) w.$$('.kip-arcade-question-option').find((b) => b.querySelector('.kip-arcade-question-label').textContent === text).click();
  assert.deepEqual(w.$$('.kip-arcade-question-place').map((n) => n.textContent).sort(), ['1st', '2nd', '3rd', '4th'].slice(0, items.length));
  w.press('Enter');
  assert.equal(w.$('.kip-arcade-question-answer').dataset.verdict, 'right');
});

const FIND = '#kip-arcade-find-deck';
/** Types into the search field, letter by letter, as keys do it. */
async function type(w, text) {
  const field = w.$(FIND);
  field.focus();
  for (const ch of text) {
    const e = Object.assign(new w.win.Event('keydown', { bubbles: true, cancelable: true }), { code: `Key${ch.toUpperCase()}`, key: ch });
    field.dispatchEvent(e);
    assert.equal(e.defaultPrevented, false, `${ch} is a letter here, not a key of the game`);
    field.value += ch;
    field.dispatchEvent(new w.win.Event('input', { bubbles: true }));
    assert.equal(w.$(FIND), field, 'the field stays the same one');
    assert.equal(w.doc.activeElement, field, 'and keeps the focus');
  }
  await w.pass(200);
}
const pressIn = (w, code) => w.$(FIND).dispatchEvent(Object.assign(new w.win.Event('keydown', { bubbles: true, cancelable: true }), { code, key: code }));
const titles = (w) => w.h.plain(w.inside().board.rows.map((r) => r.title));

night('a deck can be looked for on the board, by its name or its course', { decks: [...decks(), ...shelfDecks()] }, async (w) => {
  await w.open('Capital Cities');
  await w.board();
  await type(w, 'was p');
  assert.deepEqual(titles(w), [], 'w, a, s and p are letters');
  await w.pass(500);
  assert.equal(w.$('#btn-arcade-deck-0'), null);
  pressIn(w, 'Escape');
  await w.pass(200);
  assert.equal(w.state().scene, 'decks', 'Escape empties the field first');
  assert.equal(w.$(FIND).value, '');
  assert.equal(w.inside().board.rows[0].title, 'All Decks');
  await type(w, 'cafe');
  assert.deepEqual(titles(w), ['Café French'], 'accents and capitals do not matter');
  w.click('btn-arcade-decks-clear');
  await w.pass(200);
  await type(w, 'bio');
  assert.deepEqual(titles(w), ['All 2 Found', 'Cell Biology', 'Human Anatomy'], 'BIO220 is found by its course');
  pressIn(w, 'Enter');
  assert.equal(w.doc.activeElement.id, 'btn-arcade-deck-0', 'Enter goes to what was found');
  w.click('btn-arcade-deck-2');
  await w.pass(300);
  w.click('btn-arcade-decks-clear');
  await w.pass(300);
  assert.equal(w.inside().board.rows[0].on, false);
  for (const [name, on] of [['anatomy', true], ['capital', true], ['cell', false]]) {
    await type(w, name);
    assert.equal(w.inside().board.rows[0].on, on, `${name}: what was ticked before stays ticked, and nothing else is`);
    w.click('btn-arcade-decks-clear');
    await w.pass(200);
  }
  w.$(FIND).focus();
  pressIn(w, 'Escape');
  await w.pass(200);
  assert.equal(w.state().scene, 'title', 'an empty field lets Escape go back');
});

night('with every deck ticked, picking one that was found plays that one alone', { decks: [...decks(), ...shelfDecks()] }, async (w) => {
  await w.open();
  w.click('btn-arcade-cabinet-bounce_back');
  await w.pass(400);
  await w.board({ cards: 'deck', length: 'full' });
  assert.equal(w.inside().board.rows[0].on, true, 'everything is ticked to begin with');
  await type(w, 'verbs');
  w.click('btn-arcade-deck-0');
  await w.pass(300);
  assert.equal(await w.board(), '8 cards tonight: 8 new');
  w.click('btn-arcade-decks-start');
  await w.until(() => w.state().scene === 'play' || w.state().panel, 'the night');
});

night('breaks never bring a study game, and a break that ends leaves one alone', { decks: decks(['Capital Cities']), kipLevel: 20 }, async (w) => {
  const { KipArcade } = w.win;
  const drawn = new Set(Array.from({ length: 400 }, (_, i) => KipArcade.pickRandomGameId(() => i / 400, 20)));
  assert.equal(drawn.size, 5);
  assert.equal(drawn.has('bounce_back'), false);
  await w.h.finishFocus();
  await w.open('Capital Cities');
  await w.start({ cards: 'all' });
  await upTo(w, 'ask');
  await w.h.endBreak();
  await w.pass(300);
  assert.equal(w.state().scene, 'play');
  assert.equal(w.$('#btn-arcade-break-exit'), null, 'nobody calls the player back to studying');
  assert.equal(w.h.app.kipXp, 0);
  // The Game button of an earned break closes the study game, which is kept, and opens the game of the break.
  await w.h.finishFocus();
  await w.h.runPomodoroAction('play');
  assert.match(w.h.app.stage.element.textContent, /POMODORO BREAK REWARD/);
  assert.ok(w.stored(RUN), 'the open night is kept');
});

test('the ribbon of the Study Hub, a deck\'s menu and the board in the free-play hall are the only ways to the study games', () => {
  const app = fs.readFileSync(path.join(DIR, 'app', 'app.js'), 'utf8');
  assert.equal(app.match(/openStudy\(/g).length, 3);
  assert.match(app, /surface: 'study\.ribbon\.study'[^\n]*run: \(\) => openStudy\(\)/);
  assert.match(app, /on: \['deck'\], run: \(\{ ids \}\) => openStudy\(\{ deckIds: ids \}\)/);
  assert.match(app, /onStudyGames: \(\) => openStudy\(\{ onBreakGames: \(\) => openMenu\(menuLabels\) \}\)/);
  assert.deepEqual(app.match(/=> openMenu\(\S*/g), ['=> openMenu(menuLabels)', '=> openMenu({'], 'the hall itself opens from the cheat code, and on the way back');
});
