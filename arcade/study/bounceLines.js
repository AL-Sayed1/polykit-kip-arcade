// Bounce Back: what Kip says, and the tips of a first night. Short, kind, and never about how someone answered compared
// with anyone else.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const LINES = {
    title: ['The whole city is out.', 'I have a cable and a plan.', 'Sit down, there is a rug.', 'Every spark counts.'],
    board: ['Which ones are we doing?', 'I brought the chalk!', 'A few cards, a few lights.'],
    start: ['No power anywhere. Let us change that!', 'Dark out here. You answer, I press the button!'],
    startBare: ['No power anywhere. Let us change that!', 'No cards tonight. Just you, me and the wall.'],
    lostBare: ['The night won this one. Shall we try again?', 'Dark, but cosy. Shall we try again?'],
    short: ['Too short. That cost us a bulb!', 'Crack! We need a longer chain.'],
    goldBare: ['Gold! That was some chain.', 'You earned that one. Look at it!'],
    welcome: ['There you are! I kept the cable warm.', 'Back on the roof. Where were we?'],
    firstPeg: ['You knew it! That is a new bulb for the wall.'],
    firstAim: ['Aim at the bulbs. I press the button!'],
    firstMiss: ['No harm done. That card comes back later.', 'That one comes back. We get another go.'],
    miss: ['It comes back. We try again.', 'Never mind. Next one.', 'Good to know what to look at.', 'Happens to me with Tuesdays.', 'We get that one later.'],
    selfMiss: ['Honest! Same bulb, same spark.', 'Thanks for telling me!'],
    partly: ['Half of it is a start.', 'Part of the way there!'],
    gold: ['Won back! Look at it shine.', 'You got it back!', 'Gold! That one stays.'],
    goldFirst: ['Won back! Gold bulbs give three times as much.'],
    heavy: ['A big one! Three sparks.'],
    chain: ['What a chain!', 'Listen to that!', 'Keep going, keep going!', 'Beautiful!'],
    huge: ['The whole street is on!', 'I felt that in my antennae!'],
    dud: ['Bad bounce. It happens.', 'The wall owes us one.', 'It slipped past. Next one!'],
    close: ['So close! I could smell the light.', 'By a hair! Did you see that?'],
    met: ['Lights on!', 'This block has power!', 'Somebody just cheered!'],
    lit: ['One more street awake.', 'Look at all those windows!', 'They are waving at us!'],
    fuse: ['That blew a fuse. We have one left.', 'Pop! One fuse to go. We manage.'],
    fuseMore: ['Pop! Good thing we packed a spare.', 'That blew a fuse. Two left!'],
    tool: ['Into the toolbox with it!', 'That one works all night.', 'I always wanted one of these!'],
    pick: ['Look what I found!', 'One of these is ours.', 'Which one do you like?'],
    loot: ['Look what got left behind!', 'Finders keepers!'],
    pair: ['Those two belong together!', 'Look, they like each other!', 'Now that is a team!'],
    better: ['I tightened a screw. Much better!', 'New plug, more punch!'],
    arrange: ['Move things if you like!', 'Shall we rebuild a little?'],
    wind: ['Hold on to your hat. Wind!'],
    row: ['Fourth row is dead tonight.'],
    raccoon: ['He eats my cables. Get him!'],
    fridge: ['I knew it. It never closed properly.'],
    moth: ['She is lovely. She is also eating our lights.'],
    moon: ['She only wants to be looked at.', 'Pretty. But those are our lights!'],
    sheep: ['Nobody has ever counted this far.', 'Do not count her. Not now!'],
    kipSoon: ['I am fine. Only a little... slow.', 'Is it me, or did it get dark in here?'],
    kip: ['My wall. My plugs. Come and hit me.', 'Aim at my head. I dare you.', 'One percent, and still the boss.'],
    kipHit: ['Ha! Barely felt it. Again.', 'Is that all? Again.', 'Warm. I mean, weak!'],
    kipDud: ['Missed me. Bosses are hard to hit.', 'Up here! The big orange one.'],
    kipMiss: ['Psst. That was a hard one. Anyway: grr.', 'It comes back. So do I.'],
    kipTook: ['Mine now. The boss needs plugs.', 'Nice wall you have. Yoink.', 'Want it back? Hit me.'],
    burnt: ['That fuse bought us one more!', 'One more spark. Make it count!'],
    kipBurnt: ['Still not full. One more?', 'A fuse for me? You are kind.'],
    kipHalf: ['Half full. I am not smiling. You are.'],
    kipFull: ['Full! Thank you. I was never that tough.', 'All full! Sorry about the plugs, boss.'],
    half: ['Halfway! It is getting wobbly.', 'Half of it is done!'],
    bossHit: ['Got one in!', 'That one hurt!', 'Again, again!'],
    bossTook: ['Hey! That was ours!', 'Hit it before it does that again!'],
    sheepTook: ['Not now! Wake up!', 'Do not yawn. Do not yawn.'],
    moonDown: ['Good night, moon!', 'We still look up at you. Promise!'],
    sheepDown: ['Shh. She is asleep.', 'And one makes a million. Good night!'],
    bossDown: ['We did it! Off it goes!', 'And stay out!'],
    last: ['A few cards are still dark. One more try?'],
    lastNone: ['You know them all! One last spark.'],
    lastSpark: ['One last spark for the whole wall!'],
    won: ['We did it. Look at that city!', 'Every light is on. Because of you!'],
    wonDark: ['Nearly all of it. I call that a night!', 'They can see each other again!'],
    lost: ['The night won this one. You learned plenty.', 'Dark, but cosy. Shall we try again?'],
  };
  const face = { miss: 'side', selfMiss: 'love', partly: 'smile', gold: 'star', chain: 'whee', huge: 'star', dud: 'cheeky', short: 'gasp', goldBare: 'star', close: 'gasp', met: 'happy', lit: 'proud', fuse: 'worry', pick: 'curious', loot: 'curious', better: 'proud', pair: 'love', raccoon: 'gasp', fridge: 'worry', moth: 'love', moon: 'curious', sheep: 'confused', kipSoon: 'yawn', kip: 'tough', kipHit: 'hit', kipDud: 'grin', kipMiss: 'soft', kipTook: 'grin', kipHalf: 'hit', kipFull: 'star', half: 'whee', bossHit: 'whee', bossTook: 'gasp', sheepTook: 'yawn', bossDown: 'star', moonDown: 'love', sheepDown: 'snug', last: 'curious', won: 'star', wonDark: 'happy', lost: 'snug' };

  /** What a first night explains, one thing at a time and at the moment it happens. Each is shown once (`tips` in desk.js). */
  const TIPS = {
    goal: { title: 'Light the street', text: 'Know a card, hang a bulb. Then a spark bounces off the bulbs and makes power.' },
    chain: { title: 'Your sparks decide', text: 'No questions tonight. A long chain earns a gold bulb, a short one leaves a broken bulb.' },
    meter: { title: 'Fill the tube', text: 'This much power the block needs. Every lamp is a card, and a right answer gives some by itself.' },
    place: { title: 'Hang your bulb', text: 'Put it where sparks come by: near other bulbs, under the launcher.' },
    aim: { title: 'Aim and fire', text: 'The dots show how the spark starts. After the first hit it goes its own way.' },
    combo: { title: 'Chains pay', text: 'Each bulb raises the combo, and the combo multiplies whatever is hit next.' },
    broken: { title: 'A broken bulb', text: 'It halves the combo. Its card comes back later: get it then, and the bulb turns to gold.' },
    boss: { title: 'Aim at the boss', text: 'A claw marks what it is after. Hit the boss, and it gets nothing. No boss falls to a single spark.' },
    drain: { title: 'It wants your light', text: 'Miss it, and it takes light back. When the cards run out, a whole fuse buys one more spark.' },
  };

  const api = { LINES, LINE_FACE: face, TIPS };
  parts.bounceLines = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
