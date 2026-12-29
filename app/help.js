// Kip's Break Arcade addon: its two Help pages and the section it adds to PolyKit's Pomodoro page.
(function attachKipArcadeHelp(root) {
  'use strict';
  const pages = [
    {
      id: 'kip-arcade',
      group: 'addons', // PolyKit's section for what addons bring, apart from its own pages
      title: "Kip's Break Arcade",
      kicker: 'Mini-games',
      icon: 'play',
      guide: 'Five games for your breaks, two that ask your own cards. In Planet Jam I get to float.',
      summary: 'Five pixel-art arcade games for your study breaks, and two games that ask your own Study Hub cards: Kiplings, a burrow of small creatures, and Bounce Back, a pinball game. Finish a Pomodoro focus session for a break game, or press Study Games in the Study Hub.',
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
            ['p', 'These five games open only on a break you earned, so they stay a reward for finishing your focus time. Kiplings and Bounce Back ask your cards and need no break.'],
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
            ['p', 'The Study Hub opens two games. The large cabinet in the middle is [[kip-arcade-kiplings]], which has a page of its own. The one beside it, with the city lights, is Bounce Back.'],
            ['p', 'The power is out in the whole city, and Kip has a wall of junk, a cable and a plan. Answer a card and you get a bulb for the wall. Then fire a spark at it: every bulb it bounces off makes power, and power lights up the street.'],
            ['note', 'Bounce Back is for fun: extra practice for when you want a game and not drills. Do not rely on it to study. Playing does not change when PolyKit asks your cards, unless you turn on {ui:Save Reviews}.', 'For fun'],
            ['p', 'It opens from the Study Hub, at any time:'],
            ['steps', [
              'Open the Study Hub and press {ui:Study Games} in the ribbon on Overview, then the cabinet of Bounce Back. To play one deck, choose {ui:Play with These Cards} in its menu.',
              'Press {ui:Play} and tick your decks, or {ui:All Decks}. Type a few letters to find one. {ui:Cards} decides what is asked: {ui:Only What Is Due}, {ui:Due, Then Others} or {ui:The Whole Deck}.',
              '{ui:Night} is a {ui:Full Night} of 25 cards or a {ui:Short Night} of 15, and {ui:Strength} says how much power the blocks need: {ui:Calm}, {ui:Stormy} or {ui:Wild}. Then press {ui:Start}.',
              'Answer the card, hang your bulb, aim, and fire. Five cards make a block, and each block needs more power than the one before.',
            ]],
            ['table', ['Your answer', 'What it does'], [
              ['**Right**', 'A new bulb and a spark. Long cards, like putting steps in order or an essay, fire three sparks.'],
              ['**Partly right**', 'A spark that counts for the part you had, and a broken bulb. The card comes back later.'],
              ['**Missed**', 'A broken bulb, which halves the combo. The card comes back a few cards later. Know it then, and the bulb turns to gold and gives three times as much.'],
            ]],
            ['p', 'After every block you choose two finds: appliances for the wall, like a toaster that throws sparks back up, or tools that work all night. Some of them belong together and do something new once you have both. Bosses turn up halfway through a full night and at the end of every night. They go for your bulbs and your appliances, and a mark shows what is next. Hit one with a spark, and it gets nothing that turn. The first ones leave marks that last all night, and the ones at the end drain the light you have made. A card you miss never gives a boss anything.'],
            ['p', 'All kinds of cards can be asked, also the ones addons add. PolyKit marks what it can. Cards it cannot mark, like flashcards, are turned over for you to say whether you knew them. Saying no costs nothing: you get the bulb and the spark all the same, and the card comes back. The game tells you before it starts when your decks have cards like these.'],
            ['tip', '{ui:How to Play} on the title screen has every rule, and fills up with the appliances, tools, pairs and bosses you have met. Leave whenever you like: the night waits where you left it.'],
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
            ['note', 'Your scores, your choices and an open night are kept with the addon. So are your Kiplings and what Kip has won. Removing the addon removes all of them and the XP its games gave Kip. Your decks and reviews stay as they are.'],
          ],
        },
      ],
      related: ['kip-arcade-kiplings', 'pomodoro', 'study-hub', 'kip'],
    },
    {
      id: 'kip-arcade-kiplings',
      group: 'addons',
      after: 'kip-arcade',
      title: 'Kiplings',
      kicker: 'Study game',
      icon: 'play',
      guide: 'Small creatures, big opinions. One of them digs. I have stopped asking where to.',
      summary: 'A burrow of small creatures that inherit how they look and what they do. Your own Study Hub cards warm their eggs. In between you play with them, breed them and build their home, for as long as you like.',
      hero: { showcase: 'kip-arcade:burrow', caption: 'Kiplings in their nest. Nobody told them what to do.' },
      keywords: ['kiplings', 'pet', 'virtual pet', 'creatures', 'breed', 'egg', 'hatch', 'genes', 'habits', 'drill', 'study games', 'olympics', 'burrow', 'meadow', 'letters', 'save my kiplings', 'desk'],
      sections: [
        {
          id: 'start',
          title: 'Hatch the first two',
          blocks: [
            ['steps', [
              'Open the Study Hub and press {ui:Study Games} in the ribbon on Overview, then the large cabinet in the middle.',
              'Two eggs lie in the nest, and nobody lives there yet. Choose for each what it will love most, tap it three times, and see who comes out. No card is needed for these two.',
              'Poke them, stroke them with an open hand, lift them, toss them. Lift their things, too, and put them where you want to see something happen.',
              'The next egg is theirs and takes after both. To warm it, press {ui:Drill}, pick your decks and answer a few cards.',
            ]],
            ['p', 'Kip shows you around the first time, and {ui:Skip the Tour} sends him upstairs. {ui:How to Get More} on the pause screen lists every way to a new Kipling: warm an egg, pick its parents, tie a wish, use a spark, or answer a letter and have a guest move in.'],
            ['p', 'Every Kipling has two habits that show and one that it only carries. A digger digs wherever the earth is soft, a singer sings from anything high, a shy one dances when nobody looks. There are twelve, and what happens when they meet is not written down anywhere, here included.'],
            ['p', 'With the keyboard: the arrow keys move the hand, {key:Tab} goes to the next one, {key:Space} lifts and lets go, {key:Enter} pokes. {key:1} to {key:5} turn the dial at the top, {key:C} opens the cards, {key:B} the notice board and {key:X} the shop, and {key:Q} and {key:E} go to the other rooms.'],
            ['note', 'Nothing here can go wrong while you are away. They do not get hungry, ill, old or sad, and there is no streak. Come back tomorrow or in a year, and they are where you left them.', 'No hurry'],
          ],
        },
        {
          id: 'drill',
          title: 'Cards warm the eggs',
          blocks: [
            ['p', 'A drill asks 10 cards, 20, or all of them. {ui:Due Only} asks what is due and what is new, and {ui:Include Not Due} adds the rest. Answering early changes when these cards come back, if {ui:Save Reviews} is on. It is off until you turn it on.'],
            ['table', ['A card you know', 'What it brings'], [
              ['**Every card**', 'One warmth and one bit. A long card, like an essay or steps in order, brings two warmth. Eight warmth and the egg can be opened.'],
              ['**Every third new card**', 'A spark: something nobody in your burrow has, a look or a habit. You choose one of three when you open the egg.'],
              ['**Every third due card**', 'A thread: it ties one of your wishes, and what is tied is sure to show.'],
            ]],
            ['p', 'A card you miss costs nothing. It comes back after five others and is worth the same then. If you still do not know it at the end, one of the Kiplings carries the page around the burrow. Click the page to read it, and {ui:Read the Card} shows the whole card without leaving the game. Win it in a later drill, and whoever carried it celebrates. Done with that subject? {ui:Put It Away}, or go on with other cards: after about thirty of them the page is put down.'],
            ['tip', 'You can leave a drill at any card. Everything you have won so far is yours. {ui:Drill}, or the C key, brings you to your cards from everywhere in the game, also out of a contest.'],
          ],
        },
        {
          id: 'breed',
          title: 'Eggs, wishes and growing up',
          blocks: [
            ['p', 'Turn the dial to {ui:Genes} to choose the parents of the next egg. Click a part, like {ui:Ears}, to see what each parent has, what is hidden in it, and what the child could get, with the chance in percent. {ui:Wish} for up to four things. The first two are sure to come true when you have a thread for each.'],
            ['p', 'Tap the egg in the nest to open it. A baby is a kid after a day, grown after four and an elder after twelve. A day here is ten cards, however long that takes you. A kid has three meals, and each is a choice: bigger or smaller, brighter or paler, or a dream pepper that wakes the habit it only carries. Grown ones can be a pair. An elder has no more eggs, but can teach one habit to a kid.'],
            ['p', 'Twelve can live in the burrow. When you need room, move one out to the {ui:Meadow}, the first stop of the dial. Nobody gets older out there, and a click brings one home again.'],
          ],
        },
        {
          id: 'home',
          title: 'Rooms, contests and letters',
          blocks: [
            ['cards', [
              ['shapes', 'Rooms', 'Bits open a kitchen, a pond, a workshop, an attic and a stage. Things, wallpaper, floors and clothes are in the shop. Bits never buy warmth, threads or sparks.'],
              ['play', 'Odd Olympics', 'One contest for every ten cards, against three strangers. The next three are on the notice board. No Kipling is the best at everything, and last place gets bits too. {ui:Skip} shows the result at once.'],
              ['cards', 'Letters', 'Somebody far away is looking for a Kipling with a curly tail who digs. Breed one that fits, send it, and get the present. It moves there for good and writes postcards. Two grown ones always stay at home. The {ui:X} takes a letter down, and {ui:Put It Back} hangs it up again. The post brings a new one after ten answered cards.'],
              ['puzzle', 'Photos', 'When one thing leads to another and that to a third, a small photo of it goes up on the wall, with a name.'],
            ]],
          ],
        },
        {
          id: 'kips-room',
          title: 'On Kip\'s desk',
          blocks: [
            ['p', 'Turn the dial to {ui:Kipling} and press {ui:Send to Kip\'s Desk}. From then on that one also sits on Kip\'s desk on Today. It breathes, looks around, does what it likes to do and sleeps at night. Click it to pet it. {ui:Bring Back From Kip} ends the visit, and in Kip\'s wardrobe, on the {ui:Desk} shelf, you can put it away.'],
          ],
        },
        {
          id: 'keep',
          title: 'Keep them safe',
          blocks: [
            ['p', 'Everything is saved by itself, on your computer. Press {key:Esc} for {ui:Save My Kiplings}, which writes all of them into a file, and {ui:Load Kiplings}, which brings them back, also on another computer.'],
            ['note', 'Removing the addon removes the Kiplings. Save them to a file first if you want to see them again.', 'Before you remove the addon'],
          ],
        },
      ],
      related: ['kip-arcade', 'study-hub', 'kip'],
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
        ['p', "Kip's Break Arcade is installed. {ui:Study Games} in the ribbon on Overview opens two games that ask your own cards: Kiplings, a burrow of small creatures whose eggs are warmed by what you know, and Bounce Back, a pinball game. Your review schedule stays as it is unless you choose otherwise. See [[kip-arcade-kiplings]] and [[kip-arcade]]."],
      ],
    },
  ];

  root.KipArcadeHelp = { pages, pomodoroSections, studySections };
})(typeof window !== 'undefined' ? window : globalThis);
