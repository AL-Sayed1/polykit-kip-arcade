// Kiplings: what the room sounds like, made with the arcade's sounds (arcade/audio.js). Every Kipling has a voice of its
// own: how high comes from its size, the colour of it from its body, how it goes from its temper. They only ever use five
// notes of the tune's key, so whatever they say together fits the music. The tune is recordings of the same length that
// play together (.music/kiplings.py): the room itself, and the band that comes in when the radio is on.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { hz } = parts.audio;

  // One or two players for each room but the nest join in while you are there: how loud, by how quiet their recording is.
  const PLAYERS = { kitchen: 0.4, pond: 0.3, workshop: 0.75, attic: 0.62, stage: 0.85 };
  const LAYERS = ['kiplings_home', 'kiplings_radio', ...Object.keys(PLAYERS).map((id) => `kiplings_rooms_${id}`)];
  const BPM = 80;
  const FIVE = [5, 7, 9, 12, 14]; // F G A C D, from the C below
  const note = (step) => 48 + Math.floor(step / 5) * 12 + FIVE[((step % 5) + 5) % 5];

  // By body: the wave, how many notes higher or lower than its size says, and how loud that wave may be.
  const THROATS = [['triangle', 0, 1], ['sine', 1, 1.1], ['triangle', -1, 1], ['sine', -2, 1.2], ['sine', 2, 1], ['square', 2, 0.3], ['triangle', 1, 1], ['sine', 3, 0.9], ['square', -1, 0.32], ['square', 3, 0.28], ['triangle', -3, 1.1], ['sawtooth', 0, 0.3]];
  const HEIGHT = [17, 13, 9]; // small ones are high
  /** How a temper says hello: steps from its own note. */
  const HELLO = { cheery: [0, 2, 4], sly: [2, 0, 1], feisty: [0, 0, 3], proper: [2, 0], goofy: [0, 4, 1, 5], cool: [0, -1], gruff: [-2, -2], wise: [0, 1, 0] };

  function createRoomSound(audio) {
    const { tone, hiss } = audio;
    const band = audio.layers(LAYERS, { bpm: BPM, doors: LAYERS.length });
    let room = '';
    let busy = 0; // sounds in this moment: a crowd does not get louder without end
    const now = () => root.performance.now();
    let since = 0;

    function crowd() { const t = now(); busy = Math.max(0, busy - (t - since) / 60); since = t; if (busy > 9) return false; busy += 1; return true; }

    /** A Kipling says a few notes. steps: from its own note; ms: how long each lasts. */
    function sing(k, steps, { dur = 0.1, gap = 0.085, vol = 0.1, slide = 0, delay = 0 } = {}) {
      const [wave, more, loud] = THROATS[k.genes.looks[0][0]] || THROATS[0];
      const own = HEIGHT[k.size] + more;
      steps.forEach((s, i) => {
        const f = hz(note(own + s));
        tone(f, dur, wave, vol * loud, delay + i * gap, slide ? hz(note(own + s + slide)) : f * 1.02);
        if (wave !== 'square' && wave !== 'sawtooth') tone(f * 2, dur * 0.5, 'sine', vol * loud * 0.22, delay + i * gap);
      });
    }

    const plink = (midi, vol = 0.08, dur = 0.3, delay = 0) => { tone(hz(midi), dur, 'triangle', vol, delay); tone(hz(midi + 12), dur * 0.4, 'sine', vol * 0.4, delay); };
    const thump = (power, vol = 0.16) => { tone(150 - power * 50, 0.08 + power * 0.07, 'triangle', vol * (0.35 + power * 0.65), 0, 60); if (power > 0.4) hiss(700, 180, 0.09, 0.1 * power); };

    // What is heard for each thing that happens. v: how much of it is meant for the player, 0.36 to 1.
    const SOUNDS = {
      // Kiplings
      poke: (e, v) => sing(e.kip, [1], { dur: 0.09, slide: 2, vol: 0.13 * v }),
      giggle: (e, v) => sing(e.kip, [2, 0, 2, 0, 3], { dur: 0.055, gap: 0.062, vol: 0.1 * v }),
      purr: (e, v) => { for (let i = 0; i < 9; i += 1) sing(e.kip, [-7 + (i % 2)], { dur: 0.05, delay: i * 0.052, vol: 0.075 * v }); },
      heart: (e, v) => sing(e.kip, [2, 4], { dur: 0.16, gap: 0.11, vol: 0.08 * v }),
      lift: (e, v) => { sing(e.kip, [0], { dur: 0.13, slide: e.kip.temper.toss > 0 ? 4 : -2, vol: 0.13 * v }); hiss(500, 1500, 0.08, 0.05); },
      throw: (e) => { hiss(400, 1900, 0.28, 0.11); if (!e.kip.asleep) sing(e.kip, e.kip.temper.toss > 0 ? [1, 3] : [4], { dur: 0.3, gap: 0.14, slide: e.kip.temper.toss > 0 ? 3 : -4, vol: 0.1 }); },
      splat: (e, v) => { thump(1, 0.2 * v); sing(e.kip, [1, -1, -2], { dur: 0.09, gap: 0.12, delay: 0.16, vol: 0.09 * v }); },
      again: (e) => sing(e.kip, [0, 2, 0, 4], { dur: 0.09, gap: 0.1, vol: 0.11 }),
      cheer: (e, v) => sing(e.kip, [0, 2, 4, 5], { dur: 0.08, gap: 0.07, vol: 0.1 * v }),
      chirp: (e, v) => sing(e.kip, HELLO[e.kip.temper.id], { vol: 0.075 * v }),
      watch: (e, v) => sing(e.kip, [0], { dur: 0.16, slide: 2, vol: 0.05 * v }),
      hum: (e, v) => sing(e.kip, [0, 1, 2, 0, -1, 0], { dur: 0.22, gap: 0.187, vol: 0.05 * v }),
      huff: (e, v) => { hiss(1400, 500, 0.16, 0.09 * v); sing(e.kip, [-3], { dur: 0.13, slide: -2, delay: 0.03, vol: 0.09 * v }); },
      yawn: (e, v) => sing(e.kip, [3], { dur: 0.75, slide: -5, vol: 0.05 * v }),
      snore: (e, v) => { sing(e.kip, [-8], { dur: 0.5, slide: 1, vol: 0.035 * v }); hiss(300, 220, 0.4, 0.02 * v); },
      wake: (e, v) => sing(e.kip, [0, 1], { dur: 0.12, slide: 1, vol: 0.06 * v }),
      squeak: (e, v) => sing(e.kip, [5], { dur: 0.06, slide: 2, vol: 0.08 * v }),
      whoa: (e, v) => sing(e.kip, [2], { dur: 0.32, slide: -6, vol: 0.1 * v }),
      hop: (e, v) => { if (v > 0.6) tone(300, 0.05, 'triangle', 0.03, 0, 420); },
      stack: (e, v) => { thump(0.2, 0.12 * v); sing(e.kip, [0, 3], { dur: 0.08, vol: 0.09 * v }); },
      shake: (e) => sing(e.kip, [0, 3, 0, 3, 0, 3], { dur: 0.05, gap: 0.05, vol: 0.1 }),
      bonk: (e, v) => { tone(230, 0.08, 'triangle', 0.13 * v * e.power, 0, 130); tone(700, 0.03, 'square', 0.02 * v); },
      inflate: (e, v) => { hiss(300, 1200, 0.6, 0.06 * v); sing(e.kip, [-4], { dur: 0.6, slide: 8, vol: 0.06 * v }); },
      deflate: (e) => { for (let i = 0; i < 16; i += 1) tone(240 - i * 7 + (i % 2) * 60, 0.045, 'sawtooth', 0.045, i * 0.042); hiss(1800, 500, 0.7, 0.09); },
      count: (e, v) => { const n = Math.min(6, e.n); sing(e.kip, Array.from({ length: n }, (_, i) => i - 2), { dur: 0.07, gap: 0.13, vol: 0.045 * v }); },
      sniff: (e, v) => { hiss(1200, 2200, 0.06, 0.05 * v); hiss(1200, 2200, 0.06, 0.05 * v, 0.12); },
      popout: (e, v) => { tone(200, 0.1, 'sine', 0.13 * v, 0, 620); hiss(900, 300, 0.12, 0.08 * v); sing(e.kip, [2, 4], { dur: 0.07, delay: 0.08, vol: 0.09 * v }); },
      munch: (e, v) => { hiss(1900, 900, 0.05, 0.1 * v); hiss(1500, 800, 0.05, 0.07 * v, 0.1); },
      // things
      ring: (e, v) => { for (const [m, d] of [[89, 0.9], [96, 0.6], [101, 0.35]]) tone(hz(m), d, 'sine', (m === 89 ? 0.085 : 0.035) * (0.5 + v * 0.5)); },
      lampOn: (e, v) => { tone(900, 0.02, 'square', 0.03 * v); plink(77, 0.05 * v, 0.2, 0.02); }, lampOff: (e, v) => { tone(700, 0.02, 'square', 0.03 * v); plink(72, 0.04 * v, 0.16, 0.02); },
      radioOn: (e, v) => { tone(1100, 0.02, 'square', 0.03 * v); hiss(3000, 1200, 0.22, 0.06 * v, 0.02); }, radioOff: (e, v) => { tone(800, 0.02, 'square', 0.03 * v); tone(300, 0.18, 'triangle', 0.05 * v, 0.02, 90); },
      pop: (e, v) => { tone(380, 0.07, 'sine', 0.13 * v, 0, 900); plink(84, 0.05 * v, 0.16, 0.05); }, clank: (e, v) => tone(410, 0.12, 'square', 0.03 * v, 0, 390),
      puff: (e, v) => hiss(900, 260, 0.16, 0.13 * v), fluff: (e, v) => hiss(500, 1100, 0.12, 0.06 * v), rip: (e, v) => { hiss(2200, 900, 0.14, 0.14 * v); hiss(2600, 1100, 0.12, 0.1 * v, 0.08); },
      thud: (e, v) => { tone(170, 0.1, 'triangle', 0.13 * v, 0, 95); hiss(600, 250, 0.07, 0.06 * v); }, rustle: (e, v) => { hiss(1500, 700, 0.08, 0.08 * v); hiss(1100, 600, 0.07, 0.06 * v, 0.07); },
      bounce: (e, v) => tone(190, 0.13, 'sine', 0.16 * v * (0.5 + e.power * 0.5), 0, 340), clink: (e, v) => { tone(hz(96), 0.09, 'sine', 0.05 * v); tone(hz(103), 0.05, 'sine', 0.03 * v, 0.02); },
      kick: (e, v) => { tone(210, 0.1, 'triangle', 0.13 * v, 0, 120); }, take: (e, v) => tone(hz(81), 0.05, 'triangle', 0.05 * v, 0, hz(84)),
      stow: (e, v) => plink([77, 79, 81, 84, 86, 89][Math.min(5, e.n || 0)], 0.07 * v, 0.24), find: (e, v) => { for (const [i, m] of [84, 89, 93, 96].entries()) plink(m, 0.05 * v, 0.24, i * 0.06); },
      crash: (e, v) => { hiss(1500, 300, 0.3, 0.16 * v); for (let i = 0; i < Math.min(7, e.n + 2); i += 1) tone(hz([96, 91, 98, 103, 93, 100, 89][i]), 0.09, 'sine', 0.05 * v, i * 0.045); },
      dirt: (e, v) => hiss(500, 260, 0.05, 0.05 * v), feathers: (e, v) => hiss(1300, 800, 0.05, 0.045 * v), open: (e, v) => { hiss(420, 130, 0.25, 0.13 * v); tone(110, 0.2, 'triangle', 0.08 * v, 0, 60); }, fill: () => { hiss(300, 160, 0.3, 0.14); thump(0.5); }, plop: (e, v) => tone(500, 0.1, 'sine', 0.09 * v, 0, 210),
      curtainShut: () => { hiss(1600, 700, 0.26, 0.09); for (let i = 0; i < 4; i += 1) tone(1500 - i * 90, 0.02, 'triangle', 0.03, i * 0.05); }, curtainOpen: () => { hiss(700, 1600, 0.26, 0.09); for (let i = 0; i < 4; i += 1) tone(1200 + i * 90, 0.02, 'triangle', 0.03, i * 0.05); },
      night: () => { for (const [i, m] of [89, 84, 81, 77].entries()) plink(m, 0.045, 0.5, i * 0.2); }, morning: () => { for (const [i, m] of [77, 81, 84, 89].entries()) plink(m, 0.05, 0.4, i * 0.16); },
      // singing is slow notes of its own, each a step or two from the last
      sing: (e, v) => { const tune = [0, 2, 1, 3, 2, 4, 2, 1]; sing(e.kip, [tune[e.n % tune.length]], { dur: 0.52, slide: e.n % 3 === 0 ? 1 : 0, vol: 0.085 * v }); }, highnote: (e, v) => { sing(e.kip, [9], { dur: 0.85, slide: 1, vol: 0.09 * v }); },
      sprout: (e, v) => { plink(77, 0.06 * v, 0.18); plink(84, 0.05 * v, 0.2, 0.07); }, grow: (e, v) => tone(hz(72), 0.22, 'sine', 0.06 * v, 0, hz(81)), ripe: (e, v) => { for (const [i, m] of [77, 81, 84].entries()) plink(m, 0.055 * v, 0.24, i * 0.07); },
      stir: (e, v) => { hiss(700, 420, 0.12, 0.045 * v); if (e.warm) tone(120, 0.06, 'sine', 0.05 * v, 0.05, 220); }, ready: (e, v) => { plink(84, 0.07 * v, 0.3); plink(89, 0.06 * v, 0.4, 0.09); },
      tower: (e, v) => { for (let i = 0; i < 4; i += 1) plink([72, 77, 81, 84][i], 0.055 * v, 0.2, i * 0.07); }, scrabble: (e, v) => hiss(1700, 1100, 0.05, 0.05 * v), summit: (e, v) => sing(e.kip, [0, 2, 5], { dur: 0.13, gap: 0.1, vol: 0.1 * v }),
      caught: (e, v) => { sing(e.kip, [4], { dur: 0.2, slide: -5, vol: 0.09 * v }); }, swipe: (e, v) => { hiss(900, 2400, 0.12, 0.08 * v); sing(e.kip, [2, 3, 5], { dur: 0.05, gap: 0.06, delay: 0.08, vol: 0.08 * v }); }, gone: (e, v) => { hiss(420, 140, 0.22, 0.09 * v); sing(e.kip, [3, 1], { dur: 0.1, vol: 0.06 * v }); },
      dress: (e, v) => { hiss(1300, 700, 0.08, 0.07 * v); plink(84, 0.05 * v, 0.2, 0.05); }, sneeze: (e, v) => { sing(e.kip, [3], { dur: 0.09, slide: 2, vol: 0.06 * v }); hiss(3200, 900, 0.16, 0.12 * v, 0.1); }, egg: () => { plink(77, 0.05, 0.2); tone(180, 0.07, 'triangle', 0.09, 0, 120); }, star: (e, v) => { for (let i = 0; i < 6; i += 1) plink([101, 98, 96, 93, 89, 84][i], 0.045 * v, 0.22, i * 0.05); },
      // gadgets
      whistle: (e, v) => { tone(hz(89), 0.75, 'sine', 0.05 * v, 0, hz(93)); tone(hz(96), 0.7, 'sine', 0.022 * v, 0.04, hz(98)); hiss(2600, 3400, 0.7, 0.05 * v); }, quack: (e, v) => { tone(470, 0.08, 'sawtooth', 0.05 * v, 0, 360); tone(430, 0.09, 'sawtooth', 0.045 * v, 0.1, 300); },
      pour: (e, v) => { for (let i = 0; i < 7; i += 1) tone(700 + ((i * 317) % 500), 0.05, 'sine', 0.032 * v, i * 0.07, 500); hiss(1500, 1100, 0.5, 0.04 * v); }, spin: (e, v) => { for (let i = 0; i < 6; i += 1) hiss(900, 1500, 0.05, 0.05 * v, i * (0.07 + i * 0.012)); },
      wind: (e, v) => { for (let i = 0; i < 5; i += 1) tone(700 + i * 60, 0.02, 'square', 0.025 * v, i * 0.07); }, tick: (e, v) => tone(1500, 0.012, 'square', 0.014 * v), honk: (e, v) => { if (e.kind === 'trumpet') { tone(hz(65), 0.12, 'sawtooth', 0.05 * v); tone(hz(72), 0.3, 'sawtooth', 0.05 * v, 0.13, hz(73)); } else { tone(300, 0.11, 'square', 0.04 * v, 0, 270); tone(225, 0.16, 'square', 0.035 * v, 0.13, 205); } },
      squeeze: (e, v) => { tone(520, 0.08, 'sine', 0.08 * v, 0, 760); tone(700, 0.1, 'sine', 0.06 * v, 0.09, 430); }, boom: (e, v) => { tone(120, 0.28, 'sine', 0.24 * v, 0, 52); hiss(500, 120, 0.12, 0.1 * v); }, boing: (e, v) => { tone(150, 0.26, 'triangle', 0.13 * v * (0.5 + (e.power || 0.5) * 0.5), 0, 480); tone(300, 0.2, 'sine', 0.05 * v, 0.03, 700); },
      splash: (e, v) => { hiss(900, 2200, 0.1, 0.12 * v * (0.4 + e.power * 0.6)); hiss(1600, 500, 0.24, 0.09 * v, 0.06); for (let i = 0; i < 3; i += 1) tone(500 + i * 170, 0.05, 'sine', 0.03 * v, 0.14 + i * 0.07, 900); },
      land: (e, v) => { if (e.kind) { if (e.power > 0.08) tone(e.kind === 'ball' ? 180 : 260, 0.07, 'triangle', 0.12 * v * e.power, 0, e.kind === 'ball' ? 300 : 130); } else if (e.power > 0.06) { if (e.soft) hiss(700, 240, 0.12, 0.1 * v); else thump(e.power, 0.18 * v); } },
    };
    const OFTEN = { tick: 120, scrabble: 160, stir: 200, splash: 120, boing: 90, dirt: 110, feathers: 130, hop: 90, land: 45, clink: 60, bounce: 60 }; // ms between two of the same
    const heard = {};

    return {
      /** Everything that just happened in the room. near(e): whether the player's hand was in it. */
      play(events, near) {
        for (const e of events) {
          if (!SOUNDS[e.type] || (OFTEN[e.type] && now() - (heard[e.type] || -999) < OFTEN[e.type]) || !crowd()) continue;
          heard[e.type] = now();
          SOUNDS[e.type](e, near(e) ? 1 : 0.36);
        }
      },
      /** The tune follows the room: the band while the radio is on, muffled at night and behind the curtains. */
      follow(w, { menu = false } = {}) {
        const on = w.things.some((t) => t.kind === 'radio' && t.on);
        const next = `${on}|${w.isNight()}|${menu}|${w.room}`;
        if (next !== room) {
          room = next;
          const quiet = menu ? 0.5 : 1;
          const players = Object.entries(PLAYERS).map(([id, vol]) => (id === w.room ? vol * quiet * (on ? 0.8 : 1) : 0));
          band.turn({ vols: [(on ? 0.42 : 0.5) * quiet, on ? (menu ? 0.2 : 0.5) : 0, ...players], cut: menu ? 900 : w.isNight() && !on ? 1700 : 18000 }, 0.4);
        }
        band.start();
      },
      beat: () => band.beat(),
      // the screens around the room
      buy: () => { for (const [i, m] of [84, 89].entries()) plink(m, 0.07, 0.22, i * 0.07); hiss(3000, 1600, 0.05, 0.05); },
      poor: () => { tone(190, 0.09, 'triangle', 0.1, 0, 150); tone(150, 0.12, 'triangle', 0.09, 0.1, 110); },
      good: () => { for (const [i, m] of [77, 81, 84, 89].entries()) plink(m, 0.07, 0.3, i * 0.08); },
      tie: () => { hiss(1200, 2600, 0.09, 0.05); plink(81, 0.06, 0.2, 0.06); },
      dial: (n) => { tone(1300, 0.012, 'square', 0.02); plink([69, 72, 77, 81, 84][n] || 77, 0.05, 0.2, 0.02); },
      silence: (time) => band.stop(time),
      sing,
    };
  }

  const api = { createRoomSound, LAYERS, BPM, note };
  parts.kiplingRoomSound = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
