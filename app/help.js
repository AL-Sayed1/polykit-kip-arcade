// Kip's Break Arcade addon: its Help page and the section it adds to PolyKit's Pomodoro page.
(function attachKipArcadeHelp(root) {
  'use strict';
  const pages = [
    {
      id: 'kip-arcade',
      group: 'day',
      after: 'pomodoro',
      title: "Kip's Break Arcade",
      kicker: 'Addon · Mini-games',
      icon: 'play',
      guide: 'Five games for your breaks, and one that asks your own cards. I am in all of them. In Planet Jam I get to float.',
      summary: 'Five pixel-art arcade games for your study breaks, and Bounce Back, a pinball game built out of your own Study Hub cards. Finish a Pomodoro focus session for a break game, or press Study Games in the Study Hub.',
      hero: { showcase: 'kip-arcade:titles', caption: 'The title screens of Planet Jam, Overdue, Untangle Kip\'s Signal, Late to Lecture, Lo-Fi Beat Tapper and Bounce Back.' },
      keywords: ['arcade', 'games', 'mini games', 'break', 'planet jam', 'merge', 'overdue', 'stack', 'books', 'late to lecture', 'runner', 'lofi', 'beat tapper', 'rhythm', 'music', 'signal', 'puzzle', 'high score', 'study games', 'bounce back', 'pinball', 'roguelike', 'play with cards', 'deck game', 'boss'],
      sections: [
        {
          id: 'open',
          title: 'Play on your break',
          blocks: [
            ['steps', [
              'Finish a Pomodoro focus session. Kip draws a game for your break from the ones you have unlocked.',
              'Press {ui:Game}, right after the Pomodoro button at the top, or {ui:Play Break Game} in the Pomodoro sheet or on the Pomodoro card on Today.',
              'On the title screen, press {ui:Play}. {ui:Options} has the difficulty ({ui:Easy}, {ui:Normal} or {ui:Hard}) and choices of its own for each game.',
              'Press {key:Esc} or {key:P} to pause. When the game ends, Kip gets his XP. When the break is over, he tells you so.',
            ]],
            ['p', 'These five games open only on a break you earned, so they stay a reward for finishing your focus time. Bounce Back asks your cards and needs no break.'],
            ['tip', 'Skipping a focus session does not earn a break game. Finish it, and the game is yours.'],
          ],
        },
        {
          id: 'games',
          title: 'The break games',
          blocks: [
            ['cards', [
              ['shapes', 'Planet Jam', 'Drop planets into a jam jar. Two of the same become the next one up, from little Pluto to the Sun.'],
              ['cards', 'Overdue', 'Stack late library books one tap at a time. What hangs over the edge is cut off, and a perfect drop costs nothing.'],
              ['puzzle', 'Late to Lecture', 'Kip runs across the campus from dawn to night. Jump the books and the cones, duck under the paper planes.'],
              ['play', 'Lo-Fi Beat Tapper', 'Catch records on the beat. They play the tune of the song, and a long streak turns everything gold.'],
              ['bridge', "Untangle Kip's Signal", 'Turn a wall of old televisions until the picture runs from the dish to Kip, before the storm takes it.'],
            ]],
            ['p', "Lo-Fi Beat Tapper opens at Kip level 4 and Untangle Kip's Signal at level 7. Break games are drawn only from the games you have."],
          ],
        },
        {
          id: 'study-games',
          title: 'Bounce Back: play with your cards',
          blocks: [
            ['p', 'The power is out in the whole city, and Kip has a wall of junk, a cable and a plan. Answer a card and you get a bulb for the wall. Then fire a spark at it: every bulb it bounces off makes power, and power lights up the street.'],
            ['note', 'Bounce Back is for fun: extra practice for when you want a game and not drills. Do not rely on it to study. Playing does not change when PolyKit asks your cards, unless you turn on {ui:Save Reviews}.', 'For fun'],
            ['p', 'It opens from the Study Hub, at any time:'],
            ['steps', [
              'Open the Study Hub and press {ui:Study Games} in the ribbon on Overview. To play one deck, choose {ui:Play with These Cards} in its menu.',
              'Press {ui:Play} and tick your decks, or {ui:All Decks}. {ui:Cards} decides what is asked: {ui:Only What Is Due}, {ui:Due, Then Others} or {ui:The Whole Deck}.',
              '{ui:Night} is a {ui:Full Night} of 25 cards or a {ui:Short Night} of 15, and {ui:Strength} says how much power the blocks need: {ui:Calm}, {ui:Stormy} or {ui:Wild}. Then press {ui:Start}.',
              'Answer the card, hang your bulb, aim, and fire. Five cards make a block, and each block needs more power than the one before.',
            ]],
            ['table', ['Your answer', 'What it does'], [
              ['**Right**', 'A new bulb and a spark. Long cards, like putting steps in order or an essay, fire three sparks.'],
              ['**Partly right**', 'A spark that counts for the part you had, and a broken bulb. The card comes back later.'],
              ['**Missed**', 'A broken bulb, which halves the combo. The card comes back a few cards later. Know it then, and the bulb turns to gold and gives three times as much.'],
            ]],
            ['p', 'After every block you choose one of three finds: an appliance for the wall, like a toaster that throws sparks back up, or a tool that works all night. Bosses come up behind the roof and go for your bulbs. Hit one with a spark, and it gets nothing that turn.'],
            ['p', 'All kinds of cards can be asked, also the ones addons add. PolyKit marks what it can. Cards it cannot mark, like flashcards, are turned over for you to say whether you knew them. Saying no costs nothing: you get the bulb and the spark all the same, and the card comes back. The game tells you before it starts when your decks have cards like these.'],
            ['tip', '{ui:How to Play} on the title screen has every rule, appliance, tool and boss. Leave whenever you like: the night waits where you left it.'],
            ['p', 'The results have {ui:Look Again}, a list of the cards you missed with their answers. {ui:Options} has {ui:Save Reviews}: with it on, every answer is saved in PolyKit as if you had studied the card. Bounce Back itself gives Kip no XP.'],
          ],
        },
        {
          id: 'scores',
          title: 'Scores, sound and the cabinet',
          blocks: [
            ['p', 'Best scores are kept for each difficulty, in Bounce Back for each strength and length of a night. Lo-Fi Beat Tapper also has a {ui:Hardcore} difficulty with one life, two songs to choose from, and a {ui:Length}: a short {ui:Single}, or {ui:Endless, 3 Lives}.'],
            ['p', 'Every game has its own music. The sound choice in {ui:Options} and on the pause screen keeps everything, only the effects, or nothing.'],
            ['p', 'The arcade opens full screen. {ui:Options} and the pause screen switch between full screen and a window over PolyKit, and the arcade remembers your choice.'],
            ['p', "Kip looks the same in the games as on his desk, hat and all. The cabinet frame is in Kip's wardrobe, on the Room shelf: Mint Phosphor at level 10, Sunset Gold at 15 and Starlight at 18."],
            ['note', 'Your scores, your choices and an open night are kept with the addon, and removing the addon removes them and the XP its games gave Kip. Your decks and reviews stay as they are.'],
          ],
        },
      ],
      related: ['pomodoro', 'study-hub', 'kip'],
    },
  ];

  // Added to PolyKit's own Pomodoro page, so the arcade shows up where breaks are explained.
  const pomodoroSections = [
    {
      id: 'kip-arcade-breaks',
      title: "Play a game on your break",
      blocks: [
        ['p', "Kip's Break Arcade is installed. When a focus session ends, press {ui:Play Break Game} for a quick game that gives Kip XP, then come back when the break is over. See [[kip-arcade]]."],
      ],
    },
  ];

  // Added to PolyKit's own Study Hub page, where the other ways to go through cards are.
  const studySections = [
    {
      id: 'kip-arcade-study',
      title: 'Play with your cards',
      blocks: [
        ['p', "Kip's Break Arcade is installed. {ui:Study Games} in the ribbon on Overview opens Bounce Back, a pinball game that asks your own cards. It is for fun, and your review schedule stays as it is unless you choose otherwise. See [[kip-arcade]]."],
      ],
    },
  ];

  root.KipArcadeHelp = { pages, pomodoroSections, studySections };
})(typeof window !== 'undefined' ? window : globalThis);
