# CLAUDE.md: rules for AI coding sessions in Kip's Break Arcade

These rules are binding for every AI session in this repository. Read `handover.md` for how the addon is built.

This repo is **AL-Sayed1/polykit-kip-arcade**: the official PolyKit addon with five pixel-art arcade games for Pomodoro breaks and two study games over the person's own cards. It runs inside [PolyKit](https://github.com/AL-Sayed1/polykit) and talks to it **only through PolyKit's public addon API**. PolyKit itself is in a separate repo (`../polykit` when cloned next to this one).

## 1. Git and releases

- Every commit is a new commit on top of `main`. Never amend, squash, rebase or force-push `main`.
- Commits are authored by `AL-Sayed1` (`153854740+AL-Sayed1@users.noreply.github.com`), with no `Co-Authored-By` or "Generated with" lines.
- Never delete a branch whose commits are not on `main` or another branch.
- A release is made only by the **Addons** workflow (`.github/workflows/addons.yml`) when a new `version` in `addon.json` reaches `main`. Bump `version` with any change to the addon, and write `.github/release-notes/v<version>.md` in the same change. Never edit `addons.json` by hand.
- The Addons workflow uses PolyKit's `main` for the Action and the `pkaddon` tool. If the addon needs a new PolyKit hook, push PolyKit first, or CI here fails.

## 2. The addon stays an addon

- Use only what the addon API documents: `api.*` in `app/app.js`, and `api.*` in `main.js`. The exact list is in PolyKit's skill: `../polykit/ai-skill/skills/polykit-addon/references/api-app.md` and `api-main.md` (or run `node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js api <member>`).
- Never read or call PolyKit internals: no `window.PolyKit*` globals (`PolyKitCompanion`, `PolyKitStage` and so on), no `window.polykit`, no PolyKit DOM ids, and no `localStorage` keys of PolyKit's own. `test/games.test.js` fails if a file under `arcade/` reaches for them.
- If the arcade needs something the API lacks, the fix belongs in PolyKit as a **general hook** that any addon could use (PolyKit's `handover.md` §10 Playbook 7). Never add arcade-only code to PolyKit, and never make PolyKit depend on this addon.
- When the addon starts using a newer hook, raise `"polykit"` in `addon.json` to the first PolyKit version that has it.

## 3. How the games open, and the cheat code

- The five break games open only on an earned Pomodoro break, or from the cheat code `iddqd` typed in full in Spotlight (free play, no XP). It is a plain check in `app/app.js` (`CHEAT_CODE`): the whole search, trimmed and in any case, must be the code. Never a prefix, never inside another search.
- The study games (Kiplings and Bounce Back) open from the Study Hub, by **Study Games** in its ribbon or **Play with These Cards** in a deck's menu. The free-play hall behind the cheat code has a board that leads to them, and the study hall one back only for whoever came that way. A break never shows them.
- Do not add any other way in: no Spotlight entry for `arcade` or game names, no shortcut, no page.
- The cheat code is an easter egg: it may be in code and tests, but Help, README and release notes never mention it.
- No personal data in the repo. Test data is made up.

## 4. Code and style

- Scripts are classic `<script>` files loaded in the order `addon.json` lists them. Each `arcade/` module registers itself on `window.KipArcadeParts` and also exports itself in Node for the tests. Keep both.
- Every CSS class and id starts with `kip-arcade-`. Use PolyKit's `--*` tokens for colours that should follow the theme. The arcade's own CRT palette may use fixed colours, as it does today.
- Full-screen styles hang off `.pk-stage.is-full-screen` (PolyKit's stage), never off `body` or PolyKit's own elements.
- The arcade is painted on one canvas (`arcade/screen.js`) at a whole number of screen pixels per pixel. Its buttons are real, invisible `<button>` elements laid over the painted ones, so keyboards and screen readers work. Text goes into the page with `textContent`, never as markup.
- Pictures and recordings are made from sources in this repo: change `.art/*.px.js` or `.music/*.py` and build again (`handover.md`), never the files in `assets/` or `music/`. Kip in `arcade/kip/` is a copy of PolyKit's: refresh it with `node .art/build.js kip`, never edit it here.
- Each game stays about studying, Kip or the app.
- Kiplings never ask for attention: no hunger, illness, sadness, death, streak, clock or reminder, and a year away changes nothing. Nothing at their home may make studying easier or change the schedule.
- Text the player sees has **no em or en dashes** (`test/polish.test.js` checks it), and Kip's lines are short and in character.
- Addon data lives in `api.storage`, and the Kiplings in `api.data` (`kiplings.json`, written only by `main.js`). Both are removed with the addon. Never write PolyKit's files or settings.

## 5. Verify before you commit

With PolyKit cloned next to this folder:

```
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js check .
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js test .
```

`test` runs the smoke test and every `test/*.test.js` file against the skill's harness (a PolyKit-like window with no PolyKit). Tests must not pin a PolyKit version.

For changes to how the arcade looks or opens, also try it in a real PolyKit window: `pkaddon.js pack .`, then install `dist/kip-arcade-<version>.pkaddon`. Use a test data folder (`POLYKIT_DATA_DIR` and `POLYKIT_CONFIG_PATH` pointing at a temp folder) so the person's real PolyKit data is never touched.
