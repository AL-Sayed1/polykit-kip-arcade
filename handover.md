# Kip's Break Arcade: handover

How the addon is built, what it asks of PolyKit, and where to change things. The rules for working here are in `CLAUDE.md`.

## What it is

Five pixel-art arcade games for Pomodoro breaks: **Planet Jam**, **Overdue**, **Untangle Kip's Signal**, **Late to Lecture** and **Lo-Fi Beat Tapper**. Until PolyKit 3.0.4 the arcade shipped inside PolyKit; it left in 3.1.0 (PolyKit commit `6352a18`). Version 2.0.0 rebuilt it around the pixel Kip of PolyKit 4.3.0: one painted screen, a title screen for every game, new art and recorded music. Planet Jam replaced Coffee Drop and Overdue replaced Espresso Cup Shuffle.

- A finished (not skipped) Pomodoro focus session offers **Play Break Game**. Kip draws a game from the ones he has unlocked, and the game gives Kip XP when it ends. The drawn game stays the same for the whole break.
- The arcade opens over the whole window, full screen by default. A break game starts with a dive into Kip's screen.
- **The games open only on an earned Pomodoro break**, or from the cheat code `iddqd` typed in full in Spotlight (free play, no XP; Help and README do not mention it). There is no Spotlight entry for `arcade` or a game's name, no keyboard shortcut and no page. The owner wants it kept that way: do not add other ways in.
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
| `addon.json` | Manifest: script order, `main.js`, `"polykit": ">=3.1.0"`. No shortcuts and no views, on purpose. |
| `app/app.js` | Wires the games to PolyKit: the stage, the break action, Kip hooks, the cheat-code Spotlight entry, Help, carrying over old data. Start here. |
| `main.js` | Main-process part. `music:track` hands over a recording from `music/` by name; `legacy:fullScreen` reads `arcade_fullscreen` that PolyKit 3.0.4 and older kept in `config.json`, then removes it. |
| `app/help.js` | The Help page **Kip's Break Arcade** (after Pomodoro) and a section added to PolyKit's Pomodoro page. |
| `app/showcase.js` | The demo at the top of that Help page: the five real title screens, one after the other. |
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
| `arcade/index.js` | Gathers the parts into `window.KipArcade`. |
| `styles/arcade.css` | The stage, the canvas and the invisible buttons. Classes are prefixed `kip-arcade-`; full screen hangs off `.pk-stage.is-full-screen`. |
| `assets/`, `music/` | Built, never edited (below). |
| `test/` | `addon.test.js` runs the addon in the skill's harness; the others play the games in Node. `load.js` loads `arcade/` in manifest order; tests take what they need from the parts it returns. |

## Making the pictures

The art is code for [claude-pxl](https://github.com/crsolver/claude-pxl), in `.art/`. With that repository cloned somewhere:

```
node .art/build.js <claude-pxl folder> [names]    draws everything, or only the named pictures, into assets/
node .art/build.js kip [PolyKit folder]           copies Kip's drawing code from PolyKit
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

Only through the public addon API. The members it relies on, all from PolyKit 3.1.0:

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
- Values made inside the harness's sandbox are from another realm: compare them with `Array.from(list, fn)` or `h.plain(value)` before `assert.deepEqual`.
- Release: bump `addon.json` `version`, add `.github/release-notes/v<version>.md` and push to `main`. The **Addons** workflow checks, tests, packs and releases it. It attaches `kip-arcade.pkaddon`, which PolyKit's README links to through `releases/latest/download/`.

## Known gaps

- Toasts (Kip's level-ups) show over the arcade, because the stage sits at PolyKit's modal layer. The old built-in arcade was above them.
- The focus-complete toast no longer says "Play Break Game unlocked": PolyKit's own text cannot name an addon. The break button itself appears as before.
