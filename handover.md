# Kip's Break Arcade: handover

How the addon is built, what it asks of PolyKit, and where to change things. The rules for working here are in `CLAUDE.md`.

## What it is

Five pixel-art arcade games for Pomodoro breaks: **Planet Jam**, **Overdue**, **Untangle Kip's Signal**, **Late to Lecture** and **Lo-Fi Beat Tapper**. And two study games, each with its own part below: **Kiplings**, the arcade's flagship, a burrow of small creatures to hatch, breed and play with, and **Bounce Back**, whose board is built out of the player's own Study Hub cards. Until PolyKit 3.0.4 the arcade shipped inside PolyKit; it left in 3.1.0 (PolyKit commit `6352a18`). Version 2.0.0 rebuilt it around the pixel Kip of PolyKit 4.3.0: one painted screen, a title screen for every game, new art and recorded music. Planet Jam replaced Coffee Drop and Overdue replaced Espresso Cup Shuffle.

- A finished (not skipped) Pomodoro focus session offers **Play Break Game**. Kip draws a game from the ones he has unlocked, and the game gives Kip XP when it ends. The drawn game stays the same for the whole break.
- The arcade opens over the whole window, full screen by default. A break game starts with a dive into Kip's screen.
- **The break games open only on an earned Pomodoro break**, or from the cheat code `iddqd` typed in full in Spotlight (free play with every game at any Kip level, no XP, and a Bounce Back night without cards; Help and README do not mention it, and the addon's page in the store hints at it). There is no Spotlight entry for `arcade` or a game's name, no keyboard shortcut and no page. The owner wants it kept that way: do not add other ways in.
- **The study games open from the Study Hub**, by **Study Games** in its ribbon or **Play with These Cards** in a deck's menu, and never in a break. The free-play hall has a board that leads to them, and the study hall one back, only for whoever came that way (`onStudyGames` and `onBreakGames` in `app/app.js`; the owner asked for it).
- Lo-Fi Beat Tapper joins the breaks at Kip level 4 and the Signal puzzle at level 7. Three cabinet frames open at levels 10, 15 and 18 and are chosen in Kip's wardrobe.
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
| `addon.json` | Manifest: script order, `main.js`, `"polykit": ">=4.3.2"` (for `api.kip.addCosmetics`). No shortcuts and no views, on purpose. |
| `app/app.js` | Wires the games to PolyKit: the stage, the break action, the two ways into the study games, Kip hooks, the cheat-code Spotlight entry, Help, carrying over old data. Start here. |
| `main.js` | Main-process part. `music:track` hands over a recording from `music/` by name; `study:decks` the names and counts of the Study Hub's decks; `kiplings:*` reads, writes, saves and loads the Kiplings' file; `legacy:fullScreen` reads `arcade_fullscreen` that PolyKit 3.0.4 and older kept in `config.json`, then removes it. |
| `app/help.js` | The Help pages **Kip's Break Arcade** and **Kiplings**, in PolyKit's **Addons** section (the owner wants them apart from **Your day**), and a section added to PolyKit's Pomodoro page and one to its Study Hub page. |
| `app/showcase.js` | The demos at the top of the two Help pages: the real title screens of all games, one after the other, and the nest with five Kiplings who do what they like (`CAST` is the seed of a lively half minute). |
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
| `app/kipsRoom.js` | What the arcade brings into Kip's own room: the Kipling on his desk. |
| `arcade/study/*.js`, `arcade/games/bounceBack.js` | The study hall, the question sheet and Bounce Back (below). |
| `arcade/kiplings/*.js`, `arcade/games/kiplings.js` | Kiplings (below). |
| `arcade/index.js` | Gathers the parts into `window.KipArcade`. |
| `styles/arcade.css` | The stage, the canvas and the invisible buttons. Classes are prefixed `kip-arcade-`; full screen hangs off `.pk-stage.is-full-screen`. |
| `styles/{sheet,questions}.css`, `fonts/` | The panel a question stands on, an addon's question on it, and the arcade's lettering as fonts. |
| `.dev/` | `play.js` starts PolyKit with this addon and made-up decks in a data folder of its own; `decks.js` has the decks; `kiplingsWatch.js` watches rooms without a screen. Not part of the package. |
| `assets/`, `music/` | Built, never edited (below). |
| `test/` | `addon.test.js` runs the addon in the skill's harness; the others play the games in Node. `load.js` loads `arcade/` in manifest order; tests take what they need from the parts it returns. |

## Bounce Back

A pinball roguelike. One turn: a question, a bulb to hang when it was known, a spark to aim and watch. Five turns make a block, which needs an amount of power; five blocks make a night (three a short one). Two fuses, so one block may stay dark. After a block one of three finds; one of the first bosses halfway through a long night, one of the last bosses at the end of every night.

Ideas borrowed, never art, names, music or words: Peggle's aim line and its slow last hit, Peglin's and Ballionaire's boards that the player builds, Balatro's points times combo, rising targets and choice after every round.

**What the owner decided:** it is for fun and says so; reviews are not saved unless the player turns them on; nobody is asked to rate what can be marked; the question card is pixel art over a darkened board; an addon's question type needs to know nothing about the arcade; two music layers with the same notes, quiet for questions; bosses must not stress anybody who is studying; whoever knows the cards wins; How to Play gives away nothing the player has not met.

| File | What it does |
| --- | --- |
| `arcade/study/bounceRules.js` | All rules, pure: the board, how a spark flies, 16 appliances (`GADGETS`), 10 tools (`TOOLS`), `BOSSES`, `createRun` (a night, with `save()`), `aimPath`, `planNight`, `deckFactor`. The same shot flies the same way on every computer. |
| `arcade/games/bounceBack.js` | The game: takes a night from step to step and keeps the clock of everything that is not a rule. |
| `arcade/study/{bounceView,bounceScenes,bounceTitle,skyline,cityLights}.js` | What is painted: the board, what lies over it, the title, the city and its windows. |
| `arcade/study/{bounceSound,bounceLines}.js` | Effects and the three music layers; what Kip says and the tips of a first night. |
| `arcade/study/bossFace.js` | Kip's faces as the last boss: `tough` and those for being hit, taking something and so on, drawn on his glass in place of his own. |
| `arcade/study/{desk,deskScenes}.js` | The controller (`createStudyController`) and its menus: the study hall, the blackboard where decks are ticked, How to Play, options, pause, results. |
| `arcade/study/feed.js` | From PolyKit's queue to the cards of a night: their order, the few facts the rules use, what an answer's score means. `HEAVY` is the only place that names question types. |
| `arcade/study/sheet.js` | The panel over the canvas: an ordinary page element with real text. Also the look-again list. |
| `arcade/study/ways.js` | The game's own ways to answer PolyKit's cards. Which one a card gets follows from what is on it, not from its type. |
| `arcade/study/answerCheck.js` | PolyKit's marking, copied by `node .art/build.js marks`, so an answer is worth here what it is worth in a deck. Never edit it here. |
| `arcade/study/cardText.js` | A card's words, pictures and drawn numbers, rebuilt from a short list of plain tags without attributes. |

**The study hall** (`drawHall` in `deskScenes.js`). The Kiplings have the middle, the largest cabinet and their name on a shelf over it. Bounce Back stands at the side with a sign of its own light and a screen that plays by itself (`drawBeacon`, `smallCity`), so that nobody misses it. A cabinet's button covers its name too.

**Finding a deck.** The board has a real `<input>` over the painted line (`field` in `screen.js` `setButtons`, which keeps that element while the buttons around it are made again). Every word has to be in the deck's name or course; ticks stay when the list gets shorter. While it has the focus only Escape, Enter and the down arrow are keys of the board. When every deck is ticked, picking one that was found ticks that one alone.

**Questions.** PolyKit's own types are asked by `ways.js`. A type with a `:` in its id belongs to an addon: `api.study.mountQuestion` shows and marks it, `questions.css` dresses it, and the mark it gets is the rating (nobody is asked how well they knew it). A type nobody has thought of yet works the same way.

**Saving reviews** (off by default). An addon's question is rated in its own panel. For PolyKit's types the game opens `mountQuestion` off the page and sends its documented keys: Space to show the answer, then 3 for known or 1 for not. With reviews off an addon's question is marked and closed without a rating, so nothing is saved.

**Keys.** The arcade listens on the window in the capture phase and leaves alone what happens in the sheet, but for Escape. In the sheet a listener in the capture phase swallows Enter and Space for a moment after a question appears and after it was answered, because those presses were still meant for the shot. Once an addon's question has its mark, its rating keys never reach its panel. The test harness has no capture phase: put the focus on the sheet before pressing a key there.

**Honest marking.** Cards the player marks themselves (flashcards, essays) give the bulb and the spark either way, and a miss only brings the card back. So there is nothing to gain by claiming to have known one. The start screen warns about them and about cards without an answer, and offers to leave them out.

**Bosses.** Six, all rows in `BOSSES`: the raccoon, the fridge and the moth first, and the three with `final` at the end of a night (the Jealous Moon, Sheep 999,999 and Kip). All keep these rules: a mark shows what they are after, bulbs and appliances alike; a hit stops that; `most` limits how much of the wall one can have; and one spark brings at most `AT_MOST` of the target, so no boss falls to one lucky shot. A boss only acts in a turn in which a spark was fired and missed it: a missed card costs nothing more here than elsewhere, because bosses must not punish anybody for learning.

The owner wants them to matter to the night. **The first three leave a mark that lasts:** what the moth eats is gone, what the raccoon still holds when he leaves goes with him (a hit makes him drop it all), and what the fridge froze (`run.frost`) freezes again after every spark for the rest of the night, unless a spark hits the fridge. **The last three want the light:** a turn without a hit costs `DRAIN` of the target for each thing they hold, which the meter shows before the shot (`run.threat`); what they hold comes back when they go. A last block that stays dark loses the night, but each whole fuse beyond the last one buys one more spark first (`run.burnt`), with a missed card when one is waiting and else for free (`freeSpark`).

Each last one also helps the player (`gift`). When Kip is the boss, the Kip who stands beside the wall is the same one: he takes his place under it, and `actor.play(part)` gives the actor another role, with its own faces (`AS_BOSS`, `bossFace.js`). He acts tough until he is beaten, and only then melts. His pictures here are his shape, his badge and his arrival (`.art/bounceFinals.px.js`), where he is still tired and nearly out of battery: the owner likes that one better than a tough one; on the wall he is drawn by `miniKip.js`.

**Finds.** One after the second card of a night (`run.midway`; a short night has a second one in its second block) and two after every block (`FINDS`), so a full night ends with about nine. `PAIRS` are two things that do something of their own together, wherever they hang; everything but the spare fuse is in one (a test checks it). `offer()` brings the other half of a pair more often than chance, the pick screen names what a find goes with, and `onward()` announces a pair once. A shot's event carries `pair` when a pair caused it, which is where the word over the spot comes from.

**Nothing is given away.** `met` in `desk.js` (`bounceMet`) knows which bosses, appliances, tools and pairs have turned up. How to Play shows a dark shape or a question mark for the others, and so do the meter's houses and the pick screen for a boss who is still to come tonight. A new appliance or boss needs nothing for this, but anything new that shows a boss early has to ask `met` first.

**A night without cards.** Whoever came through the free-play hall finds a fourth choice under **Cards** on the blackboard, **No Cards**: a spark every turn, no questions. It holds for one night and is never saved as a preference; the board then has the choice from before. It keeps no best score. In the rules it is `createRun(cards, { bare: true })` with `BARE` as its factor. There is nothing to know, so the sparks decide: the combo of one spark earns the next thing to hang (`CHAINS`, `run.earned`), a gold bulb, an ordinary one or, for a short chain, a broken one; a long chain mends a broken bulb first. Two of the first bosses come instead of one. Help, README and release notes do not mention it, as with the cheat code.

**Difficulty.** `NEEDS` are the targets of an ordinary mix; `deckFactor` moves them with the share of self-marked, new and long cards and is never shown. A right answer brings `KNOWN` of the target by itself. `node test/bounce-player.js 200 ordinary` plays a night 200 times with a stand-in player who aims by the first 0.9 seconds and misses by up to about 3 degrees. Wins with 300 nights each (one figure is good to about 6 points): all answers right 99%, the same with random aim and placing 84%, 9 in 10 right 95%, 3 in 4 75%, half 44%, 1 in 3 21%. The ordinary mix (75% of the known cards and 40% of the new ones right) 66%, both random 14%; calm 81%, wild 51%, a short night 63%; the three last bosses within 5 points of each other. Without cards 59% for whoever aims well and 3% for whoever does not. The owner wants it this way: whoever knows the cards very likely wins, but carelessness costs something, the first spark lights no block, a late block rarely falls to one spark, and a night without cards is won by skill. `test/bounce.test.js` holds these apart. After changing an appliance, a tool, a pair or a boss, run it and move `NEEDS` (or `BARE` and `CHAINS`), not the rules.

**Music.** `music/bounce_{base,power,boss}.ogg` have the same length and start in the same moment; only their loudness and a filter change (`audio.layers`, `MIXES` in `bounceSound.js`). The combo climbs D F G A C, the notes the chords leave free. Render again with `python .music/bounce.py <work folder> [bounce|bounce_boss]`.

## Kiplings

The first cabinet of the study hall, and the arcade's flagship: small creatures whose looks **and habits** are inherited, in a burrow of up to six rooms. Cards warm the eggs; everything else can be played without a single one. The plan is `polykit-kiplings-plan.md`, beside this repository.

**What the owner decided:** it has to be fun with no questions at all; calm by itself and lively when played with; no hunger, illness, streak or nagging; cards only ever bring things and never take any; nothing at home changes the schedule or makes studying easier; surprises come out of the habits and are not scripted.

Rules without a screen (tests and `node` can run them):

| File | What it is |
| --- | --- |
| `arcade/kiplings/genes.js` | Twelve genes for looks with their odds (`TIERS`: n, c, u, r, x), two copies each; three habits, of which two show; `child`, `sparks`, `odds`, names, `strangers`. |
| `arcade/kiplings/habits.js` | What a Kipling wants. A habit names only tags (`seeks`, `leaves`) and never another habit (a test reads the code for it). `wishes` scores everything that could be done now, `choose` takes one of the best three. |
| `arcade/kiplings/acts.js` | How each thing is done, step by step, and `go`, which finds the way over ladder, shelves, holes and tunnels. |
| `arcade/kiplings/rooms.js` | The six rooms, everything that can stand in one (`KINDS`), clothes (`WEAR`), paper and floors, with their prices. |
| `arcade/kiplings/world.js` | One room as it runs: falling, tunnels, piles, water, noise, day and night, and what the hand does (`grab`, `release`, `poke`, `stroke`). `news()` tells what happened, `story` what set off what. |
| `arcade/kiplings/life.js` | The save: who lives there, ages, egg, threads, sparks, bits, pages. **Every change to it goes through here.** `answer` is what a card brings, `restore` makes a file whole. |
| `arcade/kiplings/letters.js`, `olympics.js` | Letters, postcards, guests, the next three contests; the ten events, their twists and which habit is good at what (`TABLE`). |
| `arcade/kiplings/moments.js` | Watches a room's story for three or more habits in a row and gives it a name for the wall. |
| `arcade/kiplings/words.js` | Every name and sentence for genes, habits and ages. |

What is seen and heard:

| File | What it is |
| --- | --- |
| `arcade/games/kiplings.js` | Goes between base, drill and contest, and says when another window has them. |
| `arcade/kiplings/keeper.js` | Holds the save, runs all rooms, plays a little of an absence forward, writes the file a moment after each change. |
| `arcade/kiplings/welcome.js` | The introduction: Kip in the corner, his lines and buttons, the arrow (below). |
| `arcade/kiplings/base.js` | The dial with its five places, the hand, notes, what each button does (`c`, which views and panels get). |
| `arcade/kiplings/{views,panels,closeView,pieces}.js` | Meadow, Home, one of them, Genes; the board, the shop, an egg, a meal, names, photos, letters. |
| `arcade/kiplings/{drill,contest}.js` | The shelf over the question; the meadow of the Odd Olympics. |
| `arcade/kiplings/{body,motion,figures}.js` | A Kipling is drawn from its genes and a pose; `motion.js` makes the pose from what it is doing in a room, `figures.js` anywhere else. A body is only drawn again when its pose changes. |
| `arcade/kiplings/{roomView,roomShow,roomSound,touch}.js` | The painted room and its light; the bursts for each event; voices, noises and the music layers; mouse and keys to what the hand does. |
| `arcade/kiplings/parts.js` | Built from `.art/kiplingParts.px.js` (`node .art/build.js parts <claude-pxl folder>`). Rows of keys and no pictures, because their colours come from genes. |
| `arcade/kiplings/onDesk.js`, `app/kipsRoom.js` | A Kipling as a picture for Kip's room (below). |

**The first afternoon.** A new burrow has two eggs (`first: true`) and nobody in it. The player chooses a habit for each and taps it open, without a card. Then `Life.settle` makes both of them grown, so that there is a pair at once, and the next egg is theirs and half warm. `s.start` in the save says how far the introduction is: `eggs`, `play`, `next`, `cards`, or null when it is over; `welcome.js` only shows it. The Drill button and C work all the time, and every step after the eggs has a button to skip the rest. The panel **How to Get More** (`more` in `panels.js`) opens once by itself, after the first Kipling born at home (`s.seen.more`), and from the pause menu. A save from before 2.2.0 has no `start` and is left as it is. Tests that need a lively nest use `livedIn` (`test/load.js`), and `openWindow({ burrow: false })` is a player who has never been there.

**Letters on the board.** The X takes one down (`dismiss`), which leaves its pin empty (`s.gaps`), and until the post comes it can be put back (`putBack`). The post (`postman`) counts answered cards, right or wrong, and brings one letter after `POST` of them, for the pin that was emptied first. So another request costs some cards, never bits or a wait by the clock. Sending somebody still brings a new letter at once.

**A new habit or thing** is one row in `HABITS` or `KINDS`, an act if there is none that fits, and a sound for every new event (a test asks for it). Then `node .dev/kiplingsWatch.js [rooms] [minutes] [seed] [room]`: it runs rooms without a screen and says how the time is spent, what set off what, and who got stuck.

**Calm by itself.** `w.bustle(k)` counts who else is up to something and makes a busy wish less likely; `w.stir` (0 to 1) rises when the player pokes, lifts or lets go, fades in half a minute and lifts that. Quiet acts carry `quiet: true`. Of five in a room nobody touches fewer than two are on the move, and a test holds it. No hole is dug under something that lies there (`w.covered`), or they hop over it again and again.

**Time is counted in cards.** Ten different answered cards are a day: ages, meals, contests and post follow that and never the clock. The file also knows when it was last closed, but only up to two minutes of that are played forward in the rooms.

**What a card brings.** One warmth and one bit, two warmth for a long one (`HEAVY` in `feed.js`). Every third new card a spark, every third due one a thread, but only when it was not asked in the last 20 hours. A card that is not due brings neither. Marked too hard, too kindly or honestly, the same cards bring the same (`test/kiplings-rules.test.js`), so there is nothing to gain by it. A thread without a wish waits.

**The drill** uses Bounce Back's blackboard, feed, sheet and marking. Result and next question overlap: the next card is open at once, and the shelf plays what the last one brought.

**Saving.** `main.js` is the only one that writes `kiplings.json` (`api.data`), and keeps the file from before this session as `kiplings.before.json`. The window that opened them last holds them (`kiplings:holder`); any other one stops and says so. **Save My Kiplings** and **Load Kiplings** are on the pause screen.

**In Kip's room.** `app/kipsRoom.js` hands PolyKit the one Kipling that was sent to him, as a piece on the `desk` spot, and nothing else: the owner did not want things for Kip to win here. It is looked at again when the burrow changes. Everything is general `api.kip.addCosmetics`; PolyKit knows nothing of Kiplings.

**Contests.** After changing `TABLE`, run `node --test` on `test/kiplings-rules.test.js` through `pkaddon test`: no pair of habits may win more than 35% over all ten, and every habit has at least two events it is good at and two it is bad at.

**The way to the cards.** The owner wants it to take seconds from anywhere: **Drill** and the C key work in every view, in every panel and in a contest, which is then played to its end at once so that its prize is kept. Nothing may be added that has to be watched to its end.

**Pages.** Whoever carries a page puts it down after `KEPT` days (thirty answered cards) unless its card is missed again, and **Put It Away** does it at once. Nobody carries a subject for ever that the player is done with.

**The mouse.** Kiplings has cursors of its own (`mouse.js`, `kiplings/cursors.png`): an arrow, a finger over what can be pressed, a mark for typing and a cross for aiming. The hand says that there is something to pick up or stroke, so it is shown only over that, while something is held, and when the keys move it (`touch.look`, `aim()` in `base.js`).

**Who lives where.** One that was moved out is in `s.meadow` and can come home. One that answered a letter is there too, with a `place`: it is kept for its postcards and the family tree, and the Meadow does not show it.

**Music.** `music/kiplings_{home,radio}.ogg` and `kiplings_rooms_*.ogg` have the same length and start together: `home` is always on, each other room adds one player, and the radio's band is turned up when a radio is on. 80 bpm, F major without an E in any chord, because the Kiplings' voices use F G A C D. A tune that starts (`arcade.music`) stops every layer that plays, so the room is never heard under a drill. `kiplings_drill` is one quiet piano tune over a guitar that never stops, `kiplings_olympics` is a brass band. How each was decided: `.music/kiplings*-decisions.md`.

## Making the pictures

The art is code for [claude-pxl](https://github.com/crsolver/claude-pxl), in `.art/`. With that repository cloned somewhere:

```
node .art/build.js <claude-pxl folder> [names]    draws everything, or only the named pictures, into assets/
node .art/build.js kip [PolyKit folder]           copies Kip's drawing code from PolyKit
node .art/build.js marks [PolyKit folder]         copies PolyKit's marking of answers
node .art/build.js parts <claude-pxl folder>      writes what Kiplings are put together from
node .art/build.js icon <claude-pxl folder>       draws the addon's icon, .art/icon.px.js, into logo.png
node .art/build.js lights                         finds the windows in Bounce Back's city (after changing it)
node .art/font.js                                 makes the fonts of the question sheet from the arcade's lettering
```

`shared.px.js` has the helpers. Each title screen is a few layers of 640 x 360 with the 480 x 270 every window shows in the middle of the bottom edge. No picture is over 256 KB or carries metadata (`test/art-music.test.js`).

## Making the music

The scores are in `.music/`, on top of [music-skill](https://github.com/owoevan-dev/music-skill) (`band.py` holds what they share; PolyKit's `scripts/kip-tapes/band.py` is the same file). With the skill's tools installed, set `MUSIC_SKILL` to its `skills/music-production` folder and use its Python:

```
python .music/tunes.py <work folder> [hall planet_jam overdue signal_untangle late_lecture]
python .music/lofi.py <work folder> [rain bus]
python .music/kiplings.py <work folder> [kiplings kiplings_drill kiplings_olympics kiplings_rooms]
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
| `api.kip.addCosmetics([...])` (4.3.2) | The Kipling on his desk (`app/kipsRoom.js`). An older PolyKit would do without them. |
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
| `api.data.readJson` / `writeJson`, `api.emit`, `api.electron.dialog` (main) | The Kiplings' file, telling every window about it, and saving it elsewhere or loading it. |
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
| `bounceMet` | The bosses, appliances and tools that have turned up in a night, for How to Play. |
| `bounceAsked` | When each card was last asked here, so that a whole deck comes by in a few nights. At most 3,000 cards and 60 days. |
| `kiplingsPrefs` | `{ cards, many, reviews }` of the Kiplings' drill. |
| `carriedOver` | True once the old full-screen choice has been looked for. |

In `api.data`: `kiplings.json`, the whole burrow, and `kiplings.before.json`, as it was before this session wrote for the first time.

**Two computers.** With PolyKit Sync, `join.js` makes one out of what was saved on each (`join/kiplings.js` for the burrow, `join/stats.js` for scores and lists). It is pure and runs without the games. A new field of the burrow, or a new list in `api.storage`, needs its rule there: what is not named is taken from the side that changed it, the newer one if both did. `test/join.test.js` plays both sides at random and joins them, from a lived-in burrow and from a new one with its two closed eggs.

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
- `test/night.js` gives the harness a clock, a canvas and the real pictures, so `bounce-night.test.js` and `kiplings-*.test.js` play whole nights, drills and contests in a moment and fails when something is painted at no place. Its queue offers at most 20 new cards a day, as PolyKit does.
- Values made inside the harness's sandbox are from another realm: compare them with `Array.from(list, fn)` or `h.plain(value)` before `assert.deepEqual`.
- Release: bump `addon.json` `version`, add `.github/release-notes/v<version>.md` and push to `main`. The **Addons** workflow checks, tests, packs and releases it. It attaches `kip-arcade.pkaddon`, which PolyKit's README links to through `releases/latest/download/`.

## Known gaps

- Toasts (Kip's level-ups) show over the arcade, because the stage sits at PolyKit's modal layer. The old built-in arcade was above them.
- The focus-complete toast no longer says "Play Break Game unlocked": PolyKit's own text cannot name an addon. The break button itself appears as before.
