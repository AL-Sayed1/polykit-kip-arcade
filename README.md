# Kip's Break Arcade

An official addon for [PolyKit](https://github.com/AL-Sayed1/polykit): five pixel-art arcade games for your study breaks and two that ask your own Study Hub cards, with Kip in every one.

| Break game | What you do |
| --- | --- |
| Planet Jam | Drop planets into a jam jar. Two of the same become the next one up, from little Pluto to the Sun. |
| Overdue | Stack late library books one tap at a time. What hangs over the edge is cut off. |
| Late to Lecture | Run across the campus from dawn to night: jump the books and cones, duck the paper planes. |
| Lo-Fi Beat Tapper | Catch records on the beat. They play the tune of the song. |
| Untangle Kip's Signal | Turn a wall of old televisions until the picture runs from the dish to Kip. |

| Study game | What you do |
| --- | --- |
| Kiplings | A burrow of small creatures that inherit how they look **and** what they do. You hatch the first two yourself, and cards you know warm all the eggs after them. In between you toss them, feed them, breed them, send them to the Odd Olympics and furnish six rooms. One of them can live on Kip's desk on Today. |
| Bounce Back | A pinball roguelike built out of your cards. Know a card and hang a bulb, fire a spark, and light up a city that lost its power. With 16 appliances, 10 tools, 13 pairs of them that work together, and six bosses. |

Every arcade game has its own title screen, options, music and best scores.

The Kiplings have no hunger, no illness and no streak: a day or a year away costs nothing. Bounce Back is for fun: extra practice for when you want a game and not drills. Do not rely on it to study.

## Install

1. Download [kip-arcade.pkaddon](https://github.com/AL-Sayed1/polykit-kip-arcade/releases/latest/download/kip-arcade.pkaddon) from the [latest release](https://github.com/AL-Sayed1/polykit-kip-arcade/releases/latest).
2. Double-click it, or in PolyKit open **Settings → Addons** and install the file.

It needs PolyKit 4.3.2 or newer.

## Use

- **On your break:** finish a Pomodoro focus session and press **Game**, right after the Pomodoro button at the top, or **Play Break Game** in the Pomodoro sheet or on the Pomodoro card on Today. Kip draws a game for the break, and the game gives Kip XP when it ends.
- The five break games open only on a break you earned: there is no arcade page, Spotlight entry or shortcut for them.
- **With your cards:** press **Study Games** in the Study Hub's ribbon, or choose **Play with These Cards** in a deck's menu. Tick your decks, choose between what is due and the whole deck, and play. Every kind of card works, also the ones addons add. Playing does not change when PolyKit asks your cards, unless you turn on **Save Reviews**. You can leave at any moment, and it goes on where you left it.
- **Kiplings** open in their nest, and nothing asks for a card until you press **Drill**. They are saved by themselves; **Save My Kiplings** on the pause screen writes them into a file of your own, and **Load Kiplings** brings them back.
- The arcade opens full screen. **Options** and the pause screen switch between full screen and a window over PolyKit, and between music, effects only and no sound. The arcade remembers both. **Esc** or **P** pauses.
- Lo-Fi Beat Tapper opens at Kip level 4 and Untangle Kip's Signal at level 7. Pick the cabinet frame in Kip's wardrobe, on the **Room** shelf (Mint Phosphor at level 10, Sunset Gold at 15, Starlight at 18). Kip looks the same in the games as on his desk.

Best scores are kept for each difficulty, on your computer, with the addon, and so are your Kiplings. Removing the addon removes both and the XP its games gave Kip; your decks and reviews stay as they are. The full-screen choice from the arcade that came with PolyKit 3.0.4 and older is carried over the first time; its scores and XP are not.

Full docs are in PolyKit's Help once the addon is installed (**Kip's Break Arcade** and **Kiplings**, in the **Addons** section).

## Build it yourself

The `pkaddon` tool comes with PolyKit's source. With PolyKit cloned next to this folder:

```
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js check .
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js test .
node ../polykit/ai-skill/skills/polykit-addon/scripts/pkaddon.js pack .
```

`pack` writes `dist/kip-arcade-<version>.pkaddon`. To release, raise `version` in `addon.json` and push to `main`: the **Addons** workflow checks, tests and packs the addon, releases it as `kip-arcade-v<version>` with `kip-arcade.pkaddon`, and updates `addons.json`, which PolyKit reads. Never edit `addons.json` by hand.

## Art and music

The pictures are drawn with [claude-pxl](https://github.com/crsolver/claude-pxl) from the files in `.art/`, and the music is rendered with [music-skill](https://github.com/owoevan-dev/music-skill) from the scores in `.music/`. `handover.md` has the commands.

To try the study games with made-up decks in a data folder of its own, with PolyKit cloned next to this folder, run `node .dev/play.js`.

## License

GPL-3.0, like PolyKit.
