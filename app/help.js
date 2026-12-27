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
      guide: 'Five games for your breaks, and I am in all of them. My favourite is Planet Jam. I get to float.',
      summary: 'Five pixel-art arcade games for your study breaks, with Kip in every one. Finish a Pomodoro focus session and press Play Break Game for a game that gives Kip XP.',
      hero: { showcase: 'kip-arcade:titles', caption: 'The title screens of Planet Jam, Overdue, Untangle Kip\'s Signal, Late to Lecture and Lo-Fi Beat Tapper.' },
      keywords: ['arcade', 'games', 'mini games', 'break', 'planet jam', 'merge', 'overdue', 'stack', 'books', 'late to lecture', 'runner', 'lofi', 'beat tapper', 'rhythm', 'music', 'signal', 'puzzle', 'high score'],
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
            ['p', 'The games open only on a break you earned, so they stay a reward for finishing your focus time.'],
            ['tip', 'Skipping a focus session does not earn a break game. Finish it, and the game is yours.'],
          ],
        },
        {
          id: 'games',
          title: 'The games',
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
          id: 'scores',
          title: 'Scores, sound and the cabinet',
          blocks: [
            ['p', 'Best scores are kept for each difficulty. Lo-Fi Beat Tapper also has a {ui:Hardcore} difficulty with one life, two songs to choose from, and a {ui:Length}: a short {ui:Single}, or {ui:Endless, 3 Lives}.'],
            ['p', 'Every game has its own music. The sound choice in {ui:Options} and on the pause screen keeps everything, only the effects, or nothing.'],
            ['p', 'The arcade opens full screen. {ui:Options} and the pause screen switch between full screen and a window over PolyKit, and the arcade remembers your choice.'],
            ['p', "Kip looks the same in the games as on his desk, hat and all. The cabinet frame is in Kip's wardrobe, on the Room shelf: Mint Phosphor at level 10, Sunset Gold at 15 and Starlight at 18."],
            ['note', 'Your scores and choices are kept with the addon, and removing the addon removes them and the XP its games gave Kip.'],
          ],
        },
      ],
      related: ['pomodoro', 'kip'],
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

  root.KipArcadeHelp = { pages, pomodoroSections };
})(typeof window !== 'undefined' ? window : globalThis);
