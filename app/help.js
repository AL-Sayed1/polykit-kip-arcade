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
      summary: "Five quick CRT mini-games for your study breaks. Open the arcade from the sidebar or Spotlight, pick a game and a difficulty, and play.",
      hero: { showcase: 'kip-arcade:coffee-drop', caption: 'Coffee Drop opens from the arcade, Start Brewing is clicked, and one bean drops for a two-step merge.' },
      open: { view: 'kip-arcade', label: 'Open the arcade' },
      keywords: ['arcade', 'games', 'mini games', 'break', 'coffee drop', 'cup shuffle', 'late to lecture', 'lofi', 'beat tapper', 'signal', 'high score', 'free play'],
      sections: [
        {
          id: 'open',
          title: 'Open the arcade',
          blocks: [
            ['steps', [
              "Click {ui:Arcade} in the sidebar, or open Spotlight ({kbd:nav.spotlight}) and type `arcade`.",
              'Pick a game. Typing a game\'s name in Spotlight, such as `coffee drop`, opens it straight away.',
              'Choose a difficulty: {ui:Easy}, {ui:Normal} or {ui:Hard}, then press the start button.',
              'Press {key:Esc} or {key:P} to pause. {ui:Back to Dashboard} takes you back to Today.',
            ]],
            ['showme', 'kip-arcade:open', "Show me Kip's Break Arcade"],
            ['tip', 'The arcade fits nicely into a Pomodoro break: finish a focus round, open the arcade, and get back to work when the break ends. Games do not earn Kip XP, they are just for fun.'],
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
            ['p', 'Every game is open from the start.'],
          ],
        },
        {
          id: 'scores',
          title: 'Scores and full screen',
          blocks: [
            ['p', 'Best scores are kept for each difficulty. Lo-Fi Beat Tapper also has a {ui:Hardcore} difficulty with one life, and lets you choose {ui:Timed (45s)} or {ui:3-Strike Endless}.'],
            ['p', 'The {ui:Full Screen} button in the arcade fills your screen, and {key:Esc} brings the window back. To open the arcade full screen every time, turn on {ui:Open Kip\'s Break Arcade in Full Screen} in Settings, under Addons. The same place sets the cabinet frame and Kip\'s screen colour in the games.'],
            ['note', 'Your scores and choices are kept with the addon. Removing the addon removes them too.'],
            ['tip', 'Spotlight listens for more than commands. They say a word from a very old game opens a door somewhere in here. You did not hear it from us.', 'Psst'],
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
        ['p', "Kip's Break Arcade is installed. When a focus round ends, open {ui:Arcade} in the sidebar for a quick game, then come back when the break is over. See [[kip-arcade]]."],
      ],
    },
  ];

  root.KipArcadeHelp = { pages, pomodoroSections };
})(typeof window !== 'undefined' ? window : globalThis);
