# Kip's Break Arcade: handover

How the addon is built, what it asks of PolyKit, and where to change things. The rules for working here are in `CLAUDE.md`.

## What it is

Five pixel-art arcade games for Pomodoro breaks: **Planet Jam**, **Overdue**, **Untangle Kip's Signal**, **Late to Lecture** and **Lo-Fi Beat Tapper**. And one study game, **Bounce Back**, whose board is built out of the player's own Study Hub cards (its own part below). Until PolyKit 3.0.4 the arcade shipped inside PolyKit; it left in 3.1.0 (PolyKit commit `6352a18`). Version 2.0.0 rebuilt it around the pixel Kip of PolyKit 4.3.0: one painted screen, a title screen for every game, new art and recorded music. Planet Jam replaced Coffee Drop and Overdue replaced Espresso Cup Shuffle.

- A finished (not skipped) Pomodoro focus session offers **Play Break Game**. Kip draws a game from the ones he has unlocked, and the game gives Kip XP when it ends. The drawn game stays the same for the whole break.
- The arcade opens over the whole window, full screen by default. A break game starts with a dive into Kip's screen.
- **The break games open only on an earned Pomodoro break**, or from the cheat code `iddqd` typed in full in Spotlight (free play, no XP; Help and README do not mention it). There is no Spotlight entry for `arcade` or a game's name, no keyboard shortcut and no page. The owner wants it kept that way: do not add other ways in.
- **The study game opens from the Study Hub**, by **Study Games** in its ribbon or **Play with These Cards** in a deck's menu, and never in a break.
- Lo-Fi Beat Tapper opens at Kip level 4 and the Signal puzzle at level 7. Three cabinet frames open at levels 10, 15 and 18 and are chosen in Kip's wardrobe.
- There is no sidebar page and no Settings row.

## The games

Each is modelled on a game people already love, moved to Kip's world. The rules are pure functions without a screen or a sound, so `test/balance.test.js` can play them.

| Game | After | What carries it | Rules |
| --- | --- | --- | --- |
| Planet Jam | Suika Game | Round bodies of eleven sizes that roll and squeeze (`arcade/physics.js`), chains, only the five smallest handed out, a line that may be crossed for a moment | `createTank`, `pickPlanet`, `PLANET_TUNING` |
| Overdue | Stack | One button; the overhang is cut off, a clean drop costs nothing and a streak of them wins width back | `createPile`, `pointsForBook`, `PILE_TUNING` |
| Late to Lecture | Chrome's offline Dino | The Dino's own numbers on normal; notes to pick up, points for close calls, a sky that turns from dawn to night | `createLateRun`, `LATE_TUNING` |
| Untangle Kip's Signal | Pipe Mania | The current visibly runs from the dish through the sets; spare sets lit are worth points; bolted sets, blind play and storms later on | `generateCircuitPuzzle`, `dressWall`, `traceSignal`, `SIGNAL_TUNING` |
| Lo-Fi Beat Tapper | Rhythm games with records for notes | The records **are** the tune: a miss silences it, a streak of 24 brings in the third layer | `createChart`, `thinNotes`, `LOFI_TUNING` |

## Files

| Path | What it does |
| --- | --- |
| `addon.json` | Manifest: script order, `main.js`, `"polykit": ">=4.3.1"` (for `api.study.mountQuestion`). No shortcuts and no views, on purpose. |
| `app/app.js` | Wires the games to PolyKit: the stage, the break action, the two ways into the study game, Kip hooks, the cheat-code Spotlight entry, Help, carrying over old data. Start here. |
| `main.js` | Main-process part. `music:track` hands over a recording from `music/` by name; `study:decks` the names and counts of the Study Hub's decks; `legacy:fullScreen` reads `arcade_fullscreen` that PolyKit 3.0.4 and older kept in `config.json`, then removes it. |
| `app/help.js` | The Help page **Kip's Break Arcade** (after Pomodoro) and a section added to PolyKit's Pomodoro page and one to its Study Hub page. |
| `app/showcase.js` | The demo at the top of that Help page: the real title screens of all games, one after the other. |
| `arcade/kip/*.js` | Kip himself, copied from PolyKit's `src/renderer/kip/` by `node .art/build.js kip`, so he looks the same with any PolyKit. |
| `arcade/catalog.js` | Game list, options, unlock levels (`GAME_UNLOCK_LEVELS`), every line Kip says. |
| `arcade/stats.js` | Scores, plays, per-game choices and arcade XP, kept in `arcadeStats` through `parts.store`. `computeGameXpBonus` (12 to 50 XP a game). |
| `arcade/core.js` | `createArcadeController`: the hall, title screens, options, countdown, pause, results, the break-over call, and which music plays. |
| `arcade/screen.js` | The canvas: always at least 480 x 270 pixels, at a whole scale, with the real buttons over it. |
| `arcade/{titles,menus,intro}.js` | The title scenes, everything drawn around a game, and the dive into Kip's screen. |
| `arcade/{actor,miniKip}.js` | Kip on a title screen or beside a game (faces, bubble, hops), and the small Kip who runs and drives the saucer. |
| `arcade/{text,images,fx,planets,physics}.js` | Lettering, pictures loaded by name, bursts and shakes, the planets, the round bodies. |
| `arcade/games/*.js` | One file a game, each calling `registerGame`. `launchPlay` in `arcade/core.js` starts them: `create()` gets `{ screen, actor, audio, prefs, fx, look, best, onScore, onFinish }` and returns `{ update, draw, key, pointer, ... }`. |
| `arcade/songs.js` | The two Lo-Fi songs as chords and tune. The game's records and the recordings are both made from it. |
| `arcade/audio.js` | Effects made with Web Audio, and the player that loops the recordings. |
| `arcade/study/*.js`, `arcade/games/bounceBack.js` | The study game (below). |
| `arcade/index.js` | Gathers the parts into `window.KipArcade`. |
| `styles/arcade.css` | The stage, the canvas and the invisible buttons. Classes are prefixed `kip-arcade-`; full screen hangs off `.pk-stage.is-full-screen`. |
| `styles/{sheet,questions}.css`, `fonts/` | The panel a question stands on, an addon's question on it, and the arcade's lettering as fonts. |
| `.dev/` | `play.js` starts PolyKit with this addon and made-up decks in a data folder of its own; `decks.js` has the decks. Not part of the package. |
| `assets/`, `music/` | Built, never edited (below). |
| `test/` | `addon.test.js` runs the addon in the skill's harness; the others play the games in Node. `load.js` loads `arcade/` in manifest order; tests take what they need from the parts it returns. |

## Bounce Back

A pinball roguelike. One turn: a question, a bulb to hang when it was known, a spark to aim and watch. Five turns make a block, which needs an amount of power; five blocks make a night (three a short one). Two fuses, so one block may stay dark. After a block one of three finds; bosses at the end of a night and halfway through a long one.

Ideas borrowed, never art, names, music or words: Peggle's aim line and its slow last hit, Peglin's and Ballionaire's boards that the player builds, Balatro's points times combo, rising targets and choice after every round.

**What the owner decided:** it is for fun and says so; reviews are not saved unless the player turns them on; nobody is asked to rate what can be marked; the question card is pixel art over a darkened board; an addon's question type needs to know nothing about the arcade; two music layers with the same notes, quiet for questions.

| File | What it does |
| --- | --- |
| `arcade/study/bounceRules.js` | All rules, pure: the board, how a spark flies, 16 appliances (`GADGETS`), 10 tools (`TOOLS`), `BOSSES`, `createRun` (a night, with `save()`), `aimPath`, `planNight`, `deckFactor`. The same shot flies the same way on every computer. |
| `arcade/games/bounceBack.js` | The game: takes a night from step to step and keeps the clock of everything that is not a rule. |
| `arcade/study/{bounceView,bounceScenes,bounceTitle,skyline,cityLights}.js` | What is painted: the board, what lies over it, the title, the city and its windows. |
| `arcade/study/{bounceSound,bounceLines}.js` | Effects and the three music layers; what Kip says and the tips of a first night. |
| `arcade/study/{desk,deskScenes}.js` | The controller (`createStudyController`) and its menus: the study hall, the blackboard where decks are ticked, How to Play, options, pause, results. |
| `arcade/study/feed.js` | From PolyKit's queue to the cards of a night: their order, the few facts the rules use, what an answer's score means. `HEAVY` is the only place that names question types. |
| `arcade/study/sheet.js` | The panel over the canvas: an ordinary page element with real text. Also the look-again list. |
| `arcade/study/ways.js` | The game's own ways to answer PolyKit's cards. Which one a card gets follows from what is on it, not from its type. |
| `arcade/study/answerCheck.js` | PolyKit's marking, copied by `node .art/build.js marks`, so an answer is worth here what it is worth in a deck. Never edit it here. |
| `arcade/study/cardText.js` | A card's words, pictures and drawn numbers, rebuilt from a short list of plain tags without attributes. |

**Questions.** PolyKit's own types are asked by `ways.js`. A type with a `:` in its id belongs to an addon: `api.study.mountQuestion` shows and marks it, `questions.css` dresses it, and the mark it gets is the rating (nobody is asked how well they knew it). A type nobody has thought of yet works the same way.

**Saving reviews** (off by default). An addon's question is rated in its own panel. For PolyKit's types the game opens `mountQuestion` off the page and sends its documented keys: Space to show the answer, then 3 for known or 1 for not. With reviews off an addon's question is marked and closed without a rating, so nothing is saved.

**Keys.** The arcade listens on the window in the capture phase and leaves alone what happens in the sheet, but for Escape. In the sheet a listener in the capture phase swallows Enter and Space for a moment after a question appears and after it was answered, because those presses were still meant for the shot. Once an addon's question has its mark, its rating keys never reach its panel. The test harness has no capture phase: put the focus on the sheet before pressing a key there.

**Honest marking.** Cards the player marks themselves (flashcards, essays) give the bulb and the spark either way, and a miss only brings the card back. So there is nothing to gain by claiming to have known one. The start screen warns about them and about cards without an answer, and offers to leave them out.

**Difficulty.** `NEEDS` are the targets of an ordinary mix; `deckFactor` moves them with the share of self-marked, new and long cards and is never shown. `node test/bounce-player.js 200 ordinary` plays a night 200 times with a stand-in player who aims by the first 0.9 seconds and misses by up to about 3 degrees. Wins with 200 nights each (one figure is good to about 6 points): ordinary mix at 75% recall 80%, random aiming 53%, random placing 39%, both random 20%, knowing 60% of the cards 67%, knowing 90% 88%, calm 90%, wild 64%. `test/bounce.test.js` holds these apart. After changing an appliance, a tool or a boss, run it and move `NEEDS`, not the rules.

**Music.** `music/bounce_{base,power,boss}.ogg` have the same length and start in the same moment; only their loudness and a filter change (`audio.layers`, `MIXES` in `bounceSound.js`). The combo climbs D F G A C, the notes the chords leave free. Render again with `python .music/bounce.py <work folder> [bounce|bounce_boss]`.

## Making the pictures

The art is code for [claude-pxl](https://github.com/crsolver/claude-pxl), in `.art/`. With that repository cloned somewhere:

```
node .art/build.js <claude-pxl folder> [names]    draws everything, or only the named pictures, into assets/
node .art/build.js kip [PolyKit folder]           copies Kip's drawing code from PolyKit
node .art/build.js marks [PolyKit folder]         copies PolyKit's marking of answers
node .art/build.js lights                         finds the windows in Bounce Back's city (after changing it)
node .art/font.js                                 makes the fonts of the question sheet from the arcade's lettering
```

`shared.px.js` has the helpers. Each title screen is a few layers of 640 x 360 with the 480 x 270 every window shows in the middle of the bottom edge. No picture is over 256 KB or carries metadata (`test/art-music.test.js`).

## Making the music

The scores are in `.music/`, on top of [music-skill](https://github.com/owoevan-dev/music-skill) (`band.py` holds what they share; PolyKit's `scripts/kip-tapes/band.py` is the same file). With the skill's tools installed, set `MUSIC_SKILL` to its `skills/music-production` folder and use its Python:

```
python .music/tunes.py <work folder> [hall planet_jam overdue signal_untangle late_lecture]
python .music/lofi.py <work folder> [rain bus]
```

Each piece is checked, rendered and written to `music/` as a loop that is exact to the sample. A Lo-Fi song is three files of one length: `base`, `lead` (silenced by a miss) and `top` (added by a long streak). After changing a tune in `arcade/songs.js`, render that song again, or the records and the recording drift apart. A new game's tune is `music/<game id>.ogg`, unless its entry in the catalog has a `tune`.

## How it talks to PolyKit

Only through the public addon API. The members it relies on, from PolyKit 3.1.0 unless a version is given:

| API | Used for |
| --- | --- |
| `api.stage.open({ label, html, fullScreen, onDismiss, onClose, onFullScreenChange })` | The arcade's window. `onDismiss` returns false while a game is being played, so Escape reaches the game (it pauses) instead of closing the arcade. The game's own Full Screen button calls `stage.setFullScreen()`; the choice is saved as `fullScreen`. |
| `api.pomodoro.addAction({ id: 'play', label: 'Play Break Game', title, when, run })` | The button in the Pomodoro sheet and on Today's Pomodoro card. `when` is true in a break with `focusCompleted`, so it shows only in an earned break. |
| `api.topbar.addButton({ id: 'play', label, text: 'Game', icon, tone: 'green', after: 'pomodoro', hidden: true, onClick })` | The Game button in the top bar, right after the Pomodoro button. The addon shows it from `api.pomodoro.onChange` during a break with `focusCompleted` and hides it otherwise. |
| `api.pomodoro.onChange(fn(now, before))` | `focusCompleted` turning true draws the break game (`breakGame`). A break turning into focus clears it and, during a break game, calls `controller.notifyBreakOver()`. |
| `api.kip.progress()` | Kip's level: which games and frames are unlocked. |
| `api.kip.appearance()` | Kip in the games wears the shell, screen colour and accessories picked for him in PolyKit. |
| `api.kip.awardXp(xp)` | XP from a finished break game. PolyKit keeps it per addon and removes it with the addon. |
| `api.kip.addUnlocks([...])` | The two games and three frames on Kip's level roadmap. |
| `api.kip.addChoice({ id: 'cabinet-frame', tab: 'studio', ... })` | The **Break Arcade Cabinet Frame** choice in Kip's wardrobe, on the Room shelf. Option ids use dashes (`phosphor-mint`); the stored value uses the games' underscore ids (`phosphor_mint`). |
| `api.kip.addLines('pomodoroBreak', ...)`, `api.kip.addSignal(...)` | Break lines, and a calm NEW HIGH SCORE signal for 20 minutes after a best score. |
| `api.spotlight.addProvider` | The cheat-code free-play menu. The provider answers only when the whole query (trimmed, any case) is `CHEAT_CODE`, and returns nothing for anything else. |
| `api.surfaces.addAction({ surface: 'study.ribbon.study' })`, `api.content.addAction({ on: ['deck'] })` | **Study Games** in the Study Hub's ribbon and **Play with These Cards** in a deck's menu. |
| `api.study.queue({ deckIds, due, limit })`, `api.cards.read`, `api.attachments.read` | Which cards a night has and what is on them. |
| `api.study.mountQuestion(host, { deckId, cardId, onAnswer, onRated })` (4.3.1) | An addon's question on the sheet, and saving a review. |
| `api.navigate.open({ kind: 'card' })` | **Open Card** in the look-again list. |
| `api.study.decks()` (main) | The decks on the blackboard, with their counts. |
| `api.help.addPages`, `addSections`, `registerShowcase` | Help. |
| `api.storage` | Everything the addon keeps (below). |
| `api.invoke('music:track', name)` + `api.ipc.handle` (main) | A recording as base64. Page scripts have no file access. |
| `api.store.legacyConfig` / `clearLegacyConfig` (main) | The old `arcade_fullscreen` setting. |

## What it keeps (`api.storage`)

| Key | Value |
| --- | --- |
| `arcadeStats` | `{ highScores, highScoresByDiff, plays, playsByDiff, gamePrefs, totalXpEarned }` (`arcade/stats.js`). Scores of Coffee Drop and Cup Shuffle (before 2.0.0) are left out the next time it is written. |
| `flair` | The cabinet frame: `classic`, `phosphor_mint`, `sunset_gold` or `starlight`. A frame above Kip's level falls back to `classic`. |
| `fullScreen` | Open full screen (default true). |
| `sound` | `all`, `effects` or `off`. |
| `breakGame` | The game drawn for the current earned break, or nothing. |
| `lastGame` | `{ gameId, score, isNewBest, at }` for Kip's high-score signal. |
| `bouncePrefs` | `{ strength, length, cards, reviews }` of Bounce Back. |
| `bounceRun` | The open night, saved after every step: ids and numbers only, never the words of a card. Gone when the night ends. |
| `bounceTips` | The tips of a first night that have been seen. |
| `bounceAsked` | When each card was last asked here, so that a whole deck comes by in a few nights. At most 3,000 cards and 60 days. |
| `carriedOver` | True once the old full-screen choice has been looked for. |

## Carrying over the arcade that shipped with PolyKit

On its first start (`carriedOver` not set) the addon takes over the full-screen choice through `main.js`. PolyKit 3.1.0 keeps nothing else of the old arcade, so its scores, frame and XP do not carry over.

## Break flow, step by step

1. The person finishes a focus session. PolyKit sets `focusCompleted` and calls `onChange`; the addon stores a random unlocked game in `breakGame`.
2. PolyKit shows the break action. Pressing it calls `playBreakGame()`, which opens the stage and `launchGame(id, { mode: 'pomodoro' })`. A locked or missing `breakGame` is drawn again.
3. The game ends: `recordGameResult(..., { awardXp: true })` returns the XP, and `onAwardXp` calls `api.kip.awardXp`. Kip says his line on the results screen.
4. The break ends: `breakGame` is cleared and `notifyBreakOver()` tells the open game. The Kip in that game says a line from `BREAK_OVER_QUIPS` in his own bubble, once he can be seen (not during the dive, the options or a pause), and a small box offers Keep Playing and Back to Study.

The cheat-code menu uses `mode: 'free'`: same games, no XP, "Practice" wording. `test/addon.test.js` checks that only the whole code opens it.

## Tests and release

- `node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js check .` and `... test .` (see `CLAUDE.md`). The harness options used here: `kipLevel`, `legacyConfig`; helpers `h.finishFocus()`, `h.endBreak()`, `h.runPomodoroAction(id)`, `h.app.stage`, `h.app.kipChoices`, `h.app.kipUnlocks`, `h.app.kipXp`.
- `test/night.js` gives the harness a clock, a canvas and the real pictures, so `bounce-night.test.js` plays whole nights in a moment and fails when something is painted at no place. Its queue offers at most 20 new cards a day, as PolyKit does.
- Values made inside the harness's sandbox are from another realm: compare them with `Array.from(list, fn)` or `h.plain(value)` before `assert.deepEqual`.
- Release: bump `addon.json` `version`, add `.github/release-notes/v<version>.md` and push to `main`. The **Addons** workflow checks, tests, packs and releases it. It attaches `kip-arcade.pkaddon`, which PolyKit's README links to through `releases/latest/download/`.

## Known gaps

- Toasts (Kip's level-ups) show over the arcade, because the stage sits at PolyKit's modal layer. The old built-in arcade was above them.
- The focus-complete toast no longer says "Play Break Game unlocked": PolyKit's own text cannot name an addon. The break button itself appears as before.
