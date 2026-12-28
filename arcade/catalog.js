// Kip Break Arcade: game catalog, per-game options, Kip quips and text helpers.
// Classic <script>, loaded in order by addon.json; each part also exports itself in Node for the tests.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  // Kip level that opens each locked mini-game; every other game is available from Lv 1.
  const GAME_UNLOCK_LEVELS = Object.freeze({ lofi_tapper: 4, signal_untangle: 7 });
  const COUNTDOWN_GAMES = ['late_lecture', 'lofi_tapper'];
  // Games that ask Study Hub cards. They open from the Study Hub and never in a break (study/desk.js).
  const STUDY_GAMES = [
    {
      id: 'kiplings',
      title: 'Kiplings',
      tagline: 'Five small strangers live in this burrow. Pick one up.',
      controls: 'Drag to lift and toss, tap to poke, stroke with an open hand. Or: arrows and Tab, Space to lift, Enter to poke, hold Enter to stroke.',
      room: true, // no title and no score: its cabinet opens the room itself
    },
    {
      id: 'bounce_back',
      title: 'Bounce Back',
      tagline: 'Know a card, hang a bulb. One spark lights up the city.',
      controls: 'Click or Enter to hang a bulb, mouse or arrows to aim, click or Space to fire.',
    },
  ];
  const GAMES = [
    {
      id: 'planet_jam',
      title: 'Planet Jam',
      tagline: 'Two the same make one bigger. Fit the whole solar system in a jam jar.',
      controls: 'Mouse or A and D to aim, click or Space to drop.',
    },
    {
      id: 'overdue',
      title: 'Overdue',
      tagline: 'Stack your late library books. The returns desk has moved to the Moon.',
      controls: 'Click or Space to drop the book. That is all of it.',
    },
    {
      id: 'signal_untangle',
      title: "Untangle Kip's Signal",
      tagline: 'Turn the wires, carry the current, wake Kip up.',
      controls: 'Click to turn a tile, right click to turn it back. Or arrows and Space, X turns back.',
    },
    {
      id: 'late_lecture',
      title: 'Late to Lecture',
      tagline: 'One minute to nine. Run, jump, duck, do not look back.',
      controls: 'Space, Up or click to jump, hold for higher. Down to duck, or to drop faster.',
    },
    {
      id: 'lofi_tapper',
      title: 'Lo-Fi Beat Tapper',
      tagline: 'Rooftop, headphones, three lanes. Keep the city lit.',
      controls: 'Tap or hold A / S / D, the arrow keys, or click the lanes.',
      tune: (prefs) => `${prefs.song}_base`, // the title screen plays the chosen song without its tune: that part is yours
    },
  ];

  const DIFFICULTIES = ['easy', 'normal', 'hard'];

  // Lo-Fi's 4-lane letter keys, left lane to right. The arrow keys (Left, Down, Up, Right) always work too.
  const LOFI_KEY_LAYOUTS = Object.freeze({
    asdf: Object.freeze(['A', 'S', 'D', 'F']),
    dfjk: Object.freeze(['D', 'F', 'J', 'K']),
  });
  const getLofiKeys = (layout) => LOFI_KEY_LAYOUTS[layout] || LOFI_KEY_LAYOUTS.asdf;

  // Planet Jam's eleven, in the order of their real sizes. r: on the screen, in the jar and in .art/planets.px.js;
  // icon: the same in the small ring. Making planet n is worth 1, 3, 6, 10... points; Pluto cannot be made.
  const PLANETS = [
    { name: 'Pluto', r: 7, icon: 3, color: '#dd9f7c', rim: '#ffe3c2', points: 0, asset: 'planets/pluto' },
    { name: 'Moon', r: 9, icon: 4, color: '#aaa5bb', rim: '#f4f0e6', points: 1, asset: 'planets/moon' },
    { name: 'Mercury', r: 11, icon: 4, color: '#6d7ca6', rim: '#c6d2e6', points: 3, asset: 'planets/mercury' },
    { name: 'Mars', r: 14, icon: 5, color: '#e2583a', rim: '#ff9f6b', points: 6, asset: 'planets/mars' },
    { name: 'Venus', r: 17, icon: 6, color: '#ffc04a', rim: '#ffe28f', points: 10, asset: 'planets/venus' },
    { name: 'Earth', r: 20, icon: 7, color: '#3295ee', rim: '#8ddb63', points: 15, asset: 'planets/earth' },
    { name: 'Neptune', r: 24, icon: 8, color: '#4f62f0', rim: '#9fb2ff', points: 21, asset: 'planets/neptune' },
    { name: 'Uranus', r: 28, icon: 9, color: '#4fb3bb', rim: '#b6f5ea', points: 28, asset: 'planets/uranus' },
    { name: 'Saturn', r: 34, icon: 12, color: '#f0b96c', rim: '#ffe9b8', points: 36, asset: 'planets/saturn' },
    { name: 'Jupiter', r: 41, icon: 12, color: '#c97f50', rim: '#ffd9ad', points: 45, asset: 'planets/jupiter' },
    { name: 'Sun', r: 49, icon: 13, color: '#ff9a1f', rim: '#ffdc5c', points: 55, asset: 'planets/sun' },
  ];

  const GAME_CONFIGS = {
    planet_jam: {
      difficulties: {
        easy: { label: 'Easy', summary: 'Mostly little ones, and a full jar forgives you for longer.' },
        normal: { label: 'Normal', summary: 'A bit of everything, one after the other.' },
        hard: { label: 'Hard', summary: 'Big ones early, bouncier, and a full jar spills sooner.' },
      },
      options: [
        {
          key: 'aimGuide',
          label: 'Aim Line',
          about: 'A dotted line down to where it will land.',
          default: 'on',
          choices: [
            { value: 'on', label: 'Shown' },
            { value: 'off', label: 'Hidden' },
          ],
        },
        {
          key: 'physicsFeel',
          label: 'Bounce',
          about: 'How much the planets jump about when they land.',
          default: 'smooth',
          choices: [
            { value: 'smooth', label: 'Calm' },
            { value: 'bouncy', label: 'Bouncy' },
          ],
        },
      ],
    },
    overdue: {
      difficulties: {
        easy: { label: 'Easy', summary: 'Slow books, and nearly lined up counts as clean.' },
        normal: { label: 'Normal', summary: 'A bit faster with every book.' },
        hard: { label: 'Hard', summary: 'Quick books, and clean means clean.' },
      },
      options: [
        {
          key: 'edgeLines',
          label: 'Edge Lines',
          about: 'Dotted lines up from both edges of the pile.',
          default: 'on',
          choices: [
            { value: 'on', label: 'Shown' },
            { value: 'off', label: 'Hidden' },
          ],
        },
      ],
    },
    signal_untangle: {
      difficulties: {
        easy: { label: 'Easy', summary: '50 seconds, and walls that grow slowly.' },
        normal: { label: 'Normal', summary: '35 seconds, bigger walls, and later a storm.' },
        hard: { label: 'Hard', summary: '30 seconds, big walls, and a storm early on.' },
      },
      options: [
        {
          key: 'powerGlow',
          label: 'Live Wires',
          about: 'Shows how far the current gets. Hidden scores double.',
          default: 'on',
          choices: [
            { value: 'on', label: 'Lit' },
            { value: 'off', label: 'Hidden, x2' },
          ],
        },
        {
          key: 'phosphorTheme',
          label: 'Current',
          about: 'The colour of the current in the wires.',
          default: 'amber',
          choices: [
            { value: 'amber', label: 'Warm Amber' },
            { value: 'mint', label: 'Studio Mint' },
          ],
        },
      ],
    },
    late_lecture: {
      difficulties: {
        easy: { label: 'Easy', summary: 'Starts at a jog, stays under a sprint.' },
        normal: { label: 'Normal', summary: 'The classic pace: a jog that turns into a sprint.' },
        hard: { label: 'Hard', summary: 'Off at a run, and at full speed much sooner.' },
      },
      options: [
        {
          key: 'backdrop',
          label: 'Sky',
          about: 'The time of day you set off. It changes as you run.',
          default: 'sunset',
          choices: [
            { value: 'sunset', label: 'Amber Dusk' },
            { value: 'midnight', label: 'Starry Night' },
            { value: 'dawn', label: 'Early Dawn' },
          ],
        },
        {
          key: 'shields',
          label: 'Thermos',
          about: 'Coffee for the road. It saves you from one crash.',
          default: 'off',
          choices: [
            { value: 'off', label: 'None' },
            { value: 'on', label: 'One' },
          ],
        },
      ],
    },
    lofi_tapper: {
      difficulties: {
        easy: { label: 'Easy', summary: 'Slow notes and easy timing.' },
        normal: { label: 'Normal', summary: 'Three lanes and a steady groove.' },
        hard: { label: 'Hard', summary: 'Four lanes and tighter timing.' },
        hardcore: { label: 'Hardcore', summary: 'Four lanes, one life, no end. It keeps speeding up.' },
      },
      options: [
        {
          key: 'song',
          label: 'Song',
          about: 'The records you catch are its tune.',
          default: 'rain',
          choices: [
            { value: 'rain', label: 'Rain on Antennas' },
            { value: 'bus', label: 'Last Bus Home' },
          ],
        },
        {
          key: 'playMode',
          lockedOn: { hardcore: 'Hardcore is always endless with one life.' },
          label: 'Length',
          about: 'A short single, or play until you miss three.',
          default: 'timed',
          choices: [
            { value: 'timed', label: 'Single' },
            { value: 'strikes', label: 'Endless, 3 Lives' },
          ],
        },
        {
          key: 'laneKeys',
          label: 'Keys',
          about: 'The keys for the four lanes. The arrow keys always work too.',
          onlyOn: ['hard', 'hardcore'],
          default: 'asdf',
          choices: Object.entries(LOFI_KEY_LAYOUTS).map(([value, keys]) => ({ value, label: keys.join(' ') })),
        },
        {
          key: 'noteSpeed',
          label: 'Note Speed',
          about: 'How fast notes come down. The music stays the same.',
          default: 'standard',
          choices: [
            { value: 'relaxed', label: 'Relaxed' },
            { value: 'standard', label: 'Standard' },
            { value: 'brisk', label: 'Brisk' },
          ],
        },
      ],
    },
  };

  // Kip calls when the break ends while a game is on. Small print: about 110 characters fit.
  const BREAK_OVER_QUIPS = {
    planet_jam: [
      'Break is over. The planets will keep. They have been around for ages.',
      'That was the bell. Even the Moon heard it, and there is no air up there.',
      'Break is over! I will put the lid on. Nothing gets out. Probably.',
      'One more planet, or shall we go and be brilliant on Earth?',
      'Mission control says study time. I am mission control. Sorry.',
    ],
    overdue: [
      'Break is over. Shh, we are in a library. Break is over, quietly.',
      'That was the bell. The books are late already, five minutes will not hurt.',
      'Time! We could open one of these books now. Wild idea, I know.',
      'The break is due back today. Unlike us, it is on time.',
      'Study time. Pick a book from the pile. Not one from the bottom.',
    ],
    signal_untangle: [
      'Break is over. Finish my wires first though. Please. I am half static.',
      'That was the bell. I heard it on two channels at once.',
      'Time to study! Plug me in properly and I will come with you.',
      'The break ran out before my cables did. One more board, then books?',
      'Clear signal from the timer: back to work. Annoyingly clear, really.',
    ],
    late_lecture: [
      'Ironic. We are now late for studying as well.',
      'Break is over! Good news: you are already warmed up.',
      'That was the bell. Run towards it this time?',
      'Time! Finish the sprint and we will sit down for the next one.',
      'The lecture found us. It is called your next focus session.',
    ],
    lofi_tapper: [
      'Side A is done and so is the break. Lovely set, though.',
      'Break is over. The city says encore, the timer says no.',
      'That was the bell, and it was slightly off beat. Back to study?',
      'Last song! Then we take the headphones off. Or leave them on. I do.',
      'Time is up. I will keep the rooftop warm for the next break.',
    ],
  };

  // What Kip says in and after a game. His bubble holds about 60 characters.
  const GAME_QUIPS = {
    planet_jam: {
      start: ['Two the same make one bigger. That is the whole science.', 'Pluto counts in here. I checked with Pluto.', 'Big ones low, small ones high. I read that on a jar.'],
      milestone: ['Ooh, that one has its own weather!', 'My antennas are picking up a new planet.', 'Careful, that one is somebody\'s home.'],
      finish: ['{score} points! That is a lot of space in one jar.', 'The jar is full. So is my heart.', 'Best before: five billion years.'],
    },
    overdue: {
      start: ['Returns are upstairs. How far up can it be?', 'Line up the edges and the whole book stays.', 'I only borrowed these for the weekend. In 1998.'],
      milestone: ['Do not look down. I looked down.', 'The librarian is waving. Or pointing.', 'The air up here smells of old paper.'],
      finish: ['{score} points. The fine is slightly more.', 'I have read every one of these. The covers.', 'We will renew them. All of them.'],
    },
    signal_untangle: {
      start: ['I can hear colours. Please hurry.', 'Someone tidied my cables. It was me. Sorry.', 'Left to right. The current is not picky.'],
      milestone: ['I can see! Oh, it is you. Hello!', 'Picture is back! Next one is bigger.', 'That tickled.'],
      finish: ['{score} points of crystal clear me.', 'Out of time. I rather like the static.', 'You are hired. Permanently.'],
    },
    late_lecture: {
      start: ['It started at nine. It is nearly nine!', 'Who keeps leaving books on the path?', 'Run first, breathe later.'],
      milestone: ['They moved it again?!', 'My little legs!', 'Was that goose staring at me?', 'Fine. Other building. Fine.'],
      finish: ['{score}! We will say the bus was late.', 'I meant to do that.', 'Did anyone see? Everyone saw.'],
    },
    lofi_tapper: {
      start: ['Headphones on. World off.', 'Just feel it. Also press the keys.', 'This one is called Rain On Antennas.'],
      milestone: ['The whole city is nodding!', 'Oh, we are cooking.', 'My tassel is on beat. Nobody look.'],
      finish: ['{score} points of pure rooftop.', 'Play it again? I was not done nodding.', 'The neighbours want a copy.'],
    },
    newBest: ['A new best! That one goes on the fridge.', '{score}! Nobody has ever done that. I checked.', 'New record! Quick, look casual.'],
    freeBest: ['A new best! {score}. No XP for practice, only glory.', '{score}! Purely for fun, which is the best kind.'],
  };

  // The line under the cabinets until one is picked.
  const HALL_LINES = ['Pick a cabinet. They are all plugged in. I checked twice.', 'No coins needed. The coin slots are just their eyes.', 'Mind the carpet. It is older than both of us.'];
  // What Kip says when he is clicked on a title screen.
  const TITLE_LINES = {
    planet_jam: ['I parked it myself. Do not ask about the dent.', 'The Sun has had those glasses on since breakfast.', 'They all wanted the window seat.'],
    overdue: ['It is a very tidy pile. Nobody breathe.', 'How to Focus is in here somewhere. I got distracted.', 'She said by Friday. She did not say which.'],
    signal_untangle: ['Hello? You are a bit fuzzy.', 'These are all my cousins.', 'It is cosy in here, actually.'],
    late_lecture: ['We could still make it. In theory.', 'I set three alarms. I slept through four.', 'Is that clock fast? Say it is fast.'],
    lofi_tapper: ['Best seat in the city.', 'Shh. This is the good part.', 'I can see my antenna from here.'],
  };

  function noDashes(str) {
    return String(str || '').replace(/[\u2014\u2013]/g, ', ');
  }

  function formatQuip(tpl, vars = {}) {
    return noDashes(
      String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : ''))
    );
  }

  function getArcadeTextAudit() {
    const texts = [];
    for (const g of [...GAMES, ...STUDY_GAMES]) {
      texts.push(g.title, g.tagline, g.controls);
      const cfg = GAME_CONFIGS[g.id];
      if (cfg) {
        for (const d of Object.keys(cfg.difficulties || {})) {
          if (cfg.difficulties[d]) {
            texts.push(cfg.difficulties[d].label, cfg.difficulties[d].summary);
          }
        }
        for (const opt of cfg.options || []) {
          texts.push(opt.label, ...(opt.about ? [opt.about] : []));
          for (const ch of opt.choices || []) {
            texts.push(ch.label);
          }
        }
      }
    }
    for (const t of PLANETS) {
      texts.push(t.name);
    }
    for (const k of Object.keys(GAME_QUIPS)) {
      const val = GAME_QUIPS[k];
      if (Array.isArray(val)) {
        texts.push(...val);
      } else if (val && typeof val === 'object') {
        for (const sub of Object.keys(val)) {
          if (Array.isArray(val[sub])) texts.push(...val[sub]);
        }
      }
    }
    for (const k of Object.keys(BREAK_OVER_QUIPS)) {
      if (Array.isArray(BREAK_OVER_QUIPS[k])) texts.push(...BREAK_OVER_QUIPS[k]);
    }
    texts.push(...HALL_LINES, ...Object.values(TITLE_LINES).flat());
    const emDashCount = texts.filter((s) => /[\u2014\u2013]/.test(String(s || ''))).length;
    return { totalTexts: texts.length, emDashCount };
  }

  function getGameMeta(gameId) {
    return GAMES.find((g) => g.id === gameId) || GAMES[0];
  }

  // Pass the game id to also accept a tier only that game has (Lo-Fi's Hardcore).
  function normalizeDifficulty(diff, gameId = null) {
    return DIFFICULTIES.includes(diff) || (gameId && GAME_CONFIGS[gameId]?.difficulties?.[diff]) ? diff : 'normal';
  }

  function defaultGamePrefsFor(gameId) {
    const out = { difficulty: 'normal' };
    const cfg = GAME_CONFIGS[gameId];
    for (const opt of cfg?.options || []) {
      out[opt.key] = opt.default;
    }
    return out;
  }

  const api = {
    GAME_UNLOCK_LEVELS,
    COUNTDOWN_GAMES,
    GAMES,
    STUDY_GAMES,
    DIFFICULTIES,
    LOFI_KEY_LAYOUTS,
    getLofiKeys,
    PLANETS,
    GAME_CONFIGS,
    BREAK_OVER_QUIPS,
    GAME_QUIPS,
    HALL_LINES,
    TITLE_LINES,
    noDashes,
    formatQuip,
    getArcadeTextAudit,
    getGameMeta,
    normalizeDifficulty,
    defaultGamePrefsFor,
  };
  parts.catalog = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
