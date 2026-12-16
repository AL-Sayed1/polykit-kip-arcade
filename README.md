# Kip's Break Arcade

An official addon for [PolyKit](https://github.com/AL-Sayed1/polykit): five quick CRT mini-games for your study breaks.

| Game | What you do |
| --- | --- |
| Coffee Drop | Drop and merge coffee, from a single bean up to the Golden Grad Cap. |
| Espresso Cup Shuffle | Follow the Golden Bean as the cups shuffle, from 3 cups up to 5. |
| Late to Lecture | An endless runner: hop textbooks and warning signs, duck paper planes. |
| Lo-Fi Beat Tapper | Tap and hold falling notes in time with lo-fi chimes. |
| Untangle Kip's Signal | Rotate tiles to power Kip back on before the clock runs out. |

## Install

1. Download [kip-arcade.pkaddon](https://github.com/AL-Sayed1/polykit-kip-arcade/releases/latest/download/kip-arcade.pkaddon) from the [latest release](https://github.com/AL-Sayed1/polykit-kip-arcade/releases/latest).
2. Double-click it, or in PolyKit open **Settings → Addons** and install the file.

It needs PolyKit 3.1.0 or newer.

## Use

- **On your break:** finish a Pomodoro focus session and press **Game**, right after the Pomodoro button at the top, or **Play Break Game** in the Pomodoro sheet or on the Pomodoro card on Today. Kip draws a game for the break, and the game gives Kip XP when it ends.
- The games open only on a break you earned: there is no arcade page, Spotlight entry or shortcut for them.
- The arcade opens full screen. Its **Full Screen** button switches to a window over PolyKit, and the arcade remembers your choice. **Esc** or **P** pauses.
- Lo-Fi Beat Tapper opens at Kip level 4 and Untangle Kip's Signal at level 7. Pick the cabinet frame in Kip's **Customize** sheet, on the Studio tab (Mint Phosphor at level 10, Sunset Gold at 15, Starlight at 18). Kip looks the same in the games as on his desk.

Best scores are kept for each difficulty, on your computer, with the addon. Removing the addon removes them and the XP its games gave Kip. The full-screen choice from the arcade that came with PolyKit 3.0.4 and older is carried over the first time; its scores and XP are not.

Full docs are in PolyKit's Help once the addon is installed (**Kip's Break Arcade**, next to Pomodoro).

## Build it yourself

The `pkaddon` tool comes with PolyKit's source. With PolyKit cloned next to this folder:

```
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js check .
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js test .
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js pack .
```

`pack` writes `dist/kip-arcade-<version>.pkaddon`. To release, raise `version` in `addon.json` and push to `main`: the **Addons** workflow checks, tests and packs the addon, releases it as `kip-arcade-v<version>` with `kip-arcade.pkaddon`, and updates `addons.json`, which PolyKit reads. Never edit `addons.json` by hand.

## License

GPL-3.0, like PolyKit.
