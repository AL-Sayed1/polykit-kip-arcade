# Kip's Break Arcade: handover

How the addon is built, what it asks of PolyKit, and where to change things. The rules for working here are in `CLAUDE.md`.

## What it is

Five CRT mini-games for Pomodoro breaks: **Coffee Drop**, **Espresso Cup Shuffle**, **Late to Lecture**, **Lo-Fi Beat Tapper** and **Untangle Kip's Signal**. Until PolyKit 3.0.4 the arcade shipped inside PolyKit. It left PolyKit in 3.0.5 (PolyKit commit `6352a18`). The addon behaves the way the built-in arcade did:

- A finished (not skipped) Pomodoro focus session offers **Play Break Game**. Kip draws a game from the ones he has unlocked, and the game gives Kip XP when it ends. The drawn game stays the same for the whole break.
- The arcade opens over the whole window, full screen by default, with Kip's CRT zoom-in before a break game.
- **The games open only on an earned Pomodoro break**, or from the cheat code `iddqd` typed in full in Spotlight (free play, no XP; Help and README do not mention it). There is no Spotlight entry for `arcade` or a game's name, no keyboard shortcut and no page. The owner wants it kept that way: do not add other ways in.
- Lo-Fi Beat Tapper opens at Kip level 4 and the Signal puzzle at level 7. Three cabinet frames open at levels 10, 15 and 18 and are chosen in Kip's Customize sheet.
- There is no sidebar page and no Settings row.

## Files

| Path | What it does |
| --- | --- |
| `addon.json` | Manifest: script and style order, `main.js`, `"polykit": ">=3.0.5"`. No shortcuts and no views, on purpose. |
| `app/app.js` | Wires the games to PolyKit: the stage, the break action, Kip hooks, the cheat-code Spotlight entry, Help, carrying over old data. Start here. |
| `main.js` | Main-process part. One handler, `legacy:fullScreen`, reads `arcade_fullscreen` that PolyKit 3.0.4 and older kept in `config.json`, then removes it. |
| `app/help.js` | The Help page **Kip's Break Arcade** (after Pomodoro) and a section added to PolyKit's Pomodoro page. |
| `app/showcase.js` | The animated Coffee Drop demo at the top of that Help page. |
| `arcade/catalog.js` | Game list, per-game options, unlock levels (`GAME_UNLOCK_LEVELS`), quips, Kip's CRT colours, `readActiveKipCustom()`. |
| `arcade/stats.js` | Scores, plays, per-game choices and arcade XP, kept in `arcadeStats` through `parts.store`. `computeGameXpBonus` (12 to 50 XP a game). |
| `arcade/core.js` | `createArcadeController`: the menu, each game's start menu, play, pause, countdown, results, the Kip zoom intro, the break-over banner. |
| `arcade/games/*.js` | One file per game, each calling `registerGame` (`arcade/registry.js`). Tuning tables live beside each game. |
| `arcade/kipSprites.js`, `art.js`, `menuHero.js` | Kip in the games (canvas and SVG), the sprite-sheet manifest, the menu banners. |
| `arcade/audio.js`, `lofiMusic.js` | Sound effects and the generated lo-fi backing tracks. |
| `arcade/index.js` | Gathers the parts into `window.KipArcade` (and Node exports for the tests). |
| `styles/arcade.css` | All arcade styles, classes prefixed `kip-arcade-`. Full screen hangs off `.pk-stage.is-full-screen`. |
| `styles/showcase.css` | The Help demo. |
| `assets/` | Painted PNG sprite sheets (each under 256 KB, no metadata; `test/art-music.test.js` checks). |
| `test/` | `addon.test.js` runs the addon in the skill's harness; the others test the games in Node. `load.js` loads `arcade/` in manifest order. |

## How it talks to PolyKit

Only through the public addon API. The members it relies on, all from PolyKit 3.0.5:

| API | Used for |
| --- | --- |
| `api.stage.open({ label, html, fullScreen, onDismiss, onClose, onFullScreenChange })` | The arcade's window. `onDismiss` returns false while a game is being played, so Escape reaches the game (it pauses) instead of closing the arcade. The game's own Full Screen button calls `stage.setFullScreen()`; the choice is saved as `fullScreen`. |
| `api.pomodoro.addBreakAction({ id: 'play', label: 'Play Break Game', title, run })` | The button PolyKit shows in an earned break: on Kip's card, in the Pomodoro sheet and Today's Pomodoro card, and offered by desktop Kip. |
| `api.topbar.addButton({ id: 'play', label, text: 'Game', icon, tone: 'green', after: 'pomodoro', hidden: true, onClick })` | The Game button in the top bar, right after the Pomodoro button. The addon shows it from `api.pomodoro.onChange` while `earnedBreak` is true and hides it otherwise. |
| `api.pomodoro.onChange(fn(now, before))` | `earnedBreak` turning true draws the break game (`breakGame`). A break turning into focus clears it and, during a break game, calls `controller.notifyBreakOver()`. |
| `api.kip.progress()` | Kip's level: which games and frames are unlocked. |
| `api.kip.appearance()` + `parts.kipLook` | Kip in the games wears the screen colour and accessories picked for him in PolyKit. |
| `api.kip.sceneSvg({ mood: 'pomodoro_done', vibe: 'lofi', weather: 'stars' })` | Kip at his desk, drawn by PolyKit, for the zoom intro. `buildKipZoomSvg` keeps a simple fallback. |
| `api.kip.awardXp(xp)` | XP from a finished break game. PolyKit keeps it per addon and removes it with the addon. |
| `api.kip.say(quip)` | Kip's line about the score, on his Today card. |
| `api.kip.addUnlocks([...])` | The two games and three frames on Kip's level roadmap. |
| `api.kip.addChoice({ id: 'cabinet-frame', tab: 'studio', ... })` | The **Break Arcade Cabinet Frame** choice in Kip's Customize sheet. Option ids use dashes (`phosphor-mint`); the stored value uses the games' underscore ids (`phosphor_mint`). |
| `api.kip.retiredData('arcadeStats' / 'custom.arcadeFlair')` | The old built-in arcade's scores and frame, carried over once. |
| `api.kip.addLines('pomodoroBreak', ...)`, `api.kip.addSignal(...)` | Break lines, and a calm NEW HIGH SCORE signal for 20 minutes after a best score. |
| `api.spotlight.addProvider` | The cheat-code free-play menu. The provider answers only when the whole query (trimmed, any case) is `CHEAT_CODE`, and returns nothing for anything else. |
| `api.help.addPages`, `addSections`, `registerShowcase` | Help. |
| `api.storage` | Everything the addon keeps (below). |
| `api.store.legacyConfig` / `clearLegacyConfig` (main) | The old `arcade_fullscreen` setting. |

## What it keeps (`api.storage`)

| Key | Value |
| --- | --- |
| `arcadeStats` | `{ highScores, highScoresByDiff, plays, playsByDiff, gamePrefs, totalXpEarned }` (`arcade/stats.js`). `totalXpEarned` is shown as "Arcade XP" in the menu and includes XP carried over from the old arcade. |
| `flair` | The cabinet frame: `classic`, `phosphor_mint`, `sunset_gold` or `starlight`. A frame above Kip's level falls back to `classic`. |
| `fullScreen` | Open full screen (default true). |
| `breakGame` | The game drawn for the current earned break, or nothing. |
| `lastGame` | `{ gameId, score, isNewBest, at }` for Kip's high-score signal. |
| `carriedOver` | True once old data has been taken over. |

## Carrying over the arcade that shipped with PolyKit

On its first start (`carriedOver` not set) the addon copies `arcadeStats` and the cabinet frame from `api.kip.retiredData`, and the full-screen choice from `main.js`. The XP the old arcade gave Kip is still counted by PolyKit itself (it reads the retired `arcadeStats.totalXpEarned`), so the addon must **never** award it again.

## Break flow, step by step

1. The person finishes a focus session. PolyKit sets `earnedBreak` and calls `onChange`; the addon stores a random unlocked game in `breakGame`.
2. PolyKit shows the break action. Pressing it calls `playBreakGame()`, which opens the stage and `launchGame(id, { mode: 'pomodoro' })`. A locked or missing `breakGame` is drawn again.
3. The game ends: `recordGameResult(..., { awardXp: true })` returns the XP, and `onAwardXp` calls `api.kip.awardXp`, toasts it and lets Kip say the quip.
4. The break ends: `breakGame` is cleared and an open break game shows the break-over banner.

The cheat-code menu uses `mode: 'free'`: same games, no XP, "Practice" wording. `test/addon.test.js` checks that only the whole code opens it.

## Tests and release

- `node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js check .` and `... test .` (see `CLAUDE.md`). The harness options used here: `kipLevel`, `retiredData`, `legacyConfig`; helpers `h.finishFocus()`, `h.endBreak()`, `h.runBreakAction(id)`, `h.app.stage`, `h.app.kipChoices`, `h.app.kipUnlocks`, `h.app.kipXp`.
- Values made inside the harness's sandbox are from another realm: compare them with `Array.from(list, fn)` or `h.plain(value)` before `assert.deepEqual`.
- Release: bump `addon.json` `version`, add `.github/release-notes/v<version>.md`, push, then run the **Release** workflow. It attaches `kip-arcade.pkaddon`, which PolyKit's README links to through `releases/latest/download/`.

## Known gaps

- Toasts (XP, Kip level-ups) show over the arcade, because the stage sits at PolyKit's modal layer. The old built-in arcade was above them.
- The focus-complete toast no longer says "Play Break Game unlocked": PolyKit's own text cannot name an addon. The break button itself appears as before.
