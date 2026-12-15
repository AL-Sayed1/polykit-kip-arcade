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
      guide: 'Five quick games for your breaks. My favourite is Coffee Drop!',
      summary: "Five quick CRT mini-games for your study breaks. Finish a Pomodoro focus session and press Play Break Game for a game that gives Kip XP, or open free play from Spotlight any time.",
      hero: { showcase: 'kip-arcade:coffee-drop', caption: 'Coffee Drop opens from the arcade, Start Brewing is clicked, and one bean drops for a two-step merge.' },
      keywords: ['arcade', 'games', 'mini games', 'break', 'coffee drop', 'cup shuffle', 'late to lecture', 'lofi', 'beat tapper', 'signal', 'high score', 'free play'],
      sections: [
        {
          id: 'open',
          title: 'Play on your break',
          blocks: [
            ['steps', [
              'Finish a Pomodoro focus session. Kip draws a game for your break from the ones you have unlocked.',
              'Press {ui:Play Break Game}: it sits beside the Pomodoro button at the top, on Kip\'s card on Today, in the Pomodoro sheet and on the Pomodoro card. Desktop Kip offers it too.',
              'Choose a difficulty: {ui:Easy}, {ui:Normal} or {ui:Hard}, then press the start button. The game gives Kip XP when it ends.',
              'Press {key:Esc} or {key:P} to pause. When the break is over, Kip tells you so.',
            ]],
            ['p', 'For practice, open Spotlight ({kbd:nav.spotlight}) and type `arcade` for free play, or a game\'s name such as `coffee drop`. Free play gives no XP. You can also set a shortcut for it in Settings, under Keyboard Shortcuts.'],
            ['tip', 'Skipping a focus session does not earn a break game. Finish it, and the game is yours.'],
          ],
        },
        {
          id: 'games',
          title: 'The games',
          blocks: [
            ['cards', [
              ['cards', 'Coffee Drop', 'Drop and merge coffee, from a single bean up to the Golden Grad Cap.'],
              ['shapes', 'Espresso Cup Shuffle', 'Follow the Golden Bean as the cups shuffle, from 3 cups up to 5.'],
              ['puzzle', 'Late to Lecture', 'An endless runner: hop textbooks and warning signs, duck paper planes.'],
              ['play', 'Lo-Fi Beat Tapper', 'Tap and hold falling notes in time with lo-fi chimes.'],
              ['bridge', "Untangle Kip's Signal", 'Rotate tiles to power Kip back on before the clock runs out.'],
            ]],
            ['p', 'Lo-Fi Beat Tapper opens at Kip level 4 and Untangle Kip\'s Signal at level 7. Until then they show as `???`, and break games are drawn only from the games you have.'],
          ],
        },
        {
          id: 'scores',
          title: 'Scores, full screen and the cabinet',
          blocks: [
            ['p', 'Best scores are kept for each difficulty. Lo-Fi Beat Tapper also has a {ui:Hardcore} difficulty with one life, and lets you choose {ui:Timed (45s)} or {ui:3-Strike Endless}.'],
            ['p', 'The arcade opens full screen. Its {ui:Full Screen} button, on the menu and in the pause screen, switches between full screen and a window over PolyKit, and the arcade remembers your choice.'],
            ['p', 'Kip looks the same in the games as on his desk. The cabinet frame is in Kip\'s Customize sheet, on the Studio tab: Mint Phosphor at level 10, Sunset Gold at 15 and Starlight at 18.'],
            ['note', 'Your scores and choices are kept with the addon, and removing the addon removes them and the XP its games gave Kip. Scores and XP from the arcade that came with PolyKit 3.0.4 and older are carried over the first time.'],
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
