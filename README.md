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

It needs PolyKit 3.0.5 or newer.

## Use

- Open **Arcade** in the sidebar, or type `arcade` (or a game's name) in Spotlight.
- Pick a difficulty (Easy, Normal or Hard). Lo-Fi Beat Tapper also has Hardcore, plus Timed and 3-Strike Endless runs.
- **Esc** or **P** pauses. **Full Screen** fills your screen.
- **Settings → Addons** has three choices: open the arcade full screen every time, the cabinet frame, and Kip's screen colour in the games.

Best scores are kept for each difficulty, on your computer, with the addon. Removing the addon removes them. The games are just for fun: they don't earn Kip XP.

Full docs are in PolyKit's Help once the addon is installed (**Kip's Break Arcade**, next to Pomodoro).

## Build it yourself

The `pkaddon` tool comes with PolyKit's source. With PolyKit cloned next to this folder:

```
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js check .
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js test .
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js pack .
```

`pack` writes `dist/kip-arcade-<version>.pkaddon`. Releases are made by the **Release** workflow, which checks, tests and packs the addon and attaches it as `kip-arcade.pkaddon`.

## License

GPL-3.0, like PolyKit.
