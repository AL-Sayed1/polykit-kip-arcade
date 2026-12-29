// Bounce Back: what it sounds like, made with the arcade's sounds (arcade/audio.js). The tune is recordings of the same
// length that play together from the title to the results (.music/bounce.py). `base` is keys, plucks and a pad, quiet
// enough to read by; `power` is drums and bass; `boss` is what a boss brings. Only how loud each one is ever changes, so
// the band leaves for a question and comes back at the very bar it would have been in. The effects are in the tune's key.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { hz } = parts.audio;

  const LAYERS = ['bounce_base', 'bounce_power', 'bounce_boss'];
  const BPM = 100;
  const OPEN = 18000; // Hz: the filter when nothing is held back
  // How loud base, power and boss are, and how far the filter over the last two is open
  const MIXES = {
    title: { vols: [0.6, 0.42, 0], cut: OPEN },
    question: { vols: [0.2, 0, 0], cut: 700 }, // a third, and the band has left the room
    board: { vols: [0.6, 0.36, 0], cut: 2600 }, // the band is there, behind a door
    lit: { vols: [0.6, 0.6, 0], cut: OPEN }, // the block has its power: the door is open
    boss: { vols: [0.42, 0.5, 0.62], cut: OPEN },
    bossAsk: { vols: [0.16, 0, 0.1], cut: 420 }, // he waits outside, too
    menu: { vols: [0.26, 0.12, 0], cut: 1400 },
    end: { vols: [0.6, 0, 0], cut: 700 },
  };
  // The combo climbs the five notes the tune leaves room for: D F G A C.
  const SCALE = [2, 5, 7, 9, 12];
  const TOP = 14; // from here on it goes round the last five
  /** The note of the n-th step of a chain, from 1. */
  function chainNote(n) {
    const i = Math.max(0, n - 1);
    const k = i <= TOP ? i : TOP - 4 + ((i - TOP - 1) % 5);
    return 60 + Math.floor(k / 5) * 12 + SCALE[k % 5];
  }

  function createBounceSound(audio) {
    const { tone, hiss } = audio;
    const band = audio.layers(LAYERS, { bpm: BPM, doors: 2 });
    let mix = 'title';
    let lastTick = 0;

    function setMix(name, time) { mix = name; band.turn(MIXES[name], time); }

    /** A plucked note: a soft body, and an edge that is gone at once. */
    function pluck(midi, vol = 0.13, dur = 0.34, delay = 0) {
      tone(hz(midi), dur, 'triangle', vol, delay);
      tone(hz(midi + 12), dur * 0.5, 'sine', vol * 0.4, delay);
      tone(hz(midi + 12), 0.03, 'square', vol * 0.22, delay);
    }
    /** Runs fn at most every ms, for what happens many times at once. */
    function rarely(ms, fn) {
      const now = root.performance.now();
      if (now - lastTick < ms) return;
      lastTick = now;
      fn();
    }

    return {
      ...audio,
      /** Starts the tune in one of MIXES, if it is not on yet. It goes on through every screen. */
      music(name = mix, time) { setMix(name, time); band.start(); },
      mix: setMix,
      get mixed() { return mix; },
      silence: (time) => band.stop(time),
      wind: () => band.wind(),
      beat: () => band.beat(),
      // ---- the sheet: a right answer rings, a partly right one rings once, a wrong one is silent
      /** the panel comes down on its chains and stops */
      lower: () => { for (const at of [0, 0.045, 0.09, 0.135]) hiss(3400, 2400, 0.018, 0.035, at); tone(118, 0.1, 'triangle', 0.13, 0.19, 74); hiss(900, 400, 0.05, 0.06, 0.19); },
      key: () => hiss(2600, 1500, 0.014, 0.05),
      reveal: () => { tone(hz(69), 0.08, 'triangle', 0.05); tone(hz(74), 0.1, 'triangle', 0.05, 0.05); },
      right: () => { pluck(74, 0.08); pluck(81, 0.09, 0.42, 0.08); },
      partly: () => pluck(74, 0.07),
      /** a tick of chalk on the deck board */
      chalk: () => { hiss(4200, 2600, 0.03, 0.09); hiss(3000, 4600, 0.05, 0.07, 0.05); },
      // ---- the board
      hover: () => tone(hz(62), 0.03, 'triangle', 0.04),
      put: () => { tone(150, 0.07, 'triangle', 0.13, 0, 90); hiss(1800, 700, 0.05, 0.1); pluck(69, 0.06, 0.3, 0.05); },
      lift: () => tone(hz(57), 0.09, 'triangle', 0.09, 0, hz(64)),
      turn: () => tone(1900, 0.014, 'square', 0.012),
      charge: () => { tone(170, 0.24, 'sawtooth', 0.035, 0, 900); hiss(500, 3200, 0.24, 0.07); },
      fire: () => { tone(330, 0.16, 'square', 0.05, 0, 90); tone(120, 0.16, 'triangle', 0.16, 0, 55); hiss(2600, 500, 0.14, 0.16); },
      wall: () => tone(210, 0.03, 'triangle', 0.045),
      plain: (combo = 1) => rarely(26, () => { const n = chainNote(Math.min(combo, 6)) + 12; tone(hz(n), 0.045, 'triangle', 0.035); tone(2350, 0.014, 'square', 0.01); }),
      /** A step of the chain, the most important sound of the game. */
      chain: (step, delay = 0) => pluck(chainNote(step), Math.min(0.17, 0.115 + step * 0.004), 0.36, delay),
      /** A bulb that has already counted in this shot. */
      again: (step) => rarely(26, () => pluck(chainNote(step), 0.045, 0.16)),
      gold: (step) => { for (const [i, up] of [0, 12, 19].entries()) tone(hz(chainNote(Math.min(step, 10)) + up), 0.3, 'sine', 0.045, i * 0.035); },
      dead: () => { tone(98, 0.16, 'triangle', 0.17, 0, 52); hiss(420, 130, 0.12, 0.16); },
      out: () => tone(hz(57), 0.24, 'sine', 0.05, 0, hz(38)),
      // ---- the appliances
      toaster: () => { hiss(700, 2400, 0.05, 0.2); tone(180, 0.18, 'square', 0.04, 0, 620); tone(hz(93), 0.5, 'sine', 0.05, 0.07); },
      lava: () => { tone(240, 0.16, 'sine', 0.13, 0, 560); tone(300, 0.18, 'sine', 0.11, 0.09, 760); },
      kettle: () => { hiss(1800, 5200, 0.5, 0.07); tone(hz(81), 0.42, 'sine', 0.06, 0, hz(93)); tone(hz(86), 0.42, 'sine', 0.035, 0.05, hz(98)); },
      cord: () => { for (let i = 0; i < 5; i += 1) tone(hz([62, 74, 69, 81, 86][i]), 0.05, 'square', 0.035, i * 0.03); hiss(5200, 1600, 0.2, 0.09); },
      speaker: () => { tone(hz(38), 0.32, 'triangle', 0.2, 0, hz(33)); tone(hz(50), 0.18, 'square', 0.03); },
      mattress: () => { tone(105, 0.3, 'triangle', 0.17, 0, 330); tone(210, 0.22, 'sine', 0.06, 0.06, 520); },
      /** Plays the last touches again: their notes, one after another. */
      record: (steps) => { hiss(900, 3000, 0.1, 0.1); steps.forEach((n, i) => pluck(chainNote(n), 0.11, 0.3, 0.09 + i * 0.075)); },
      surge: () => { tone(hz(50), 0.3, 'sawtooth', 0.035); tone(hz(57), 0.3, 'sawtooth', 0.03, 0.03); hiss(3000, 3600, 0.16, 0.05); },
      fan: () => { hiss(300, 1300, 0.5, 0.13); for (let i = 0; i < 6; i += 1) tone(96, 0.03, 'triangle', 0.06, i * 0.06, 80); },
      night: () => { for (const [i, n] of [86, 93, 98].entries()) tone(hz(n), 0.4, 'sine', 0.035, i * 0.06); },
      /** n: how much it had stored, as 0 to 1. */
      battery: (n = 0.5) => { tone(110, 0.3, 'sawtooth', 0.05, 0, 110 + 700 * n); tone(hz(62), 0.4, 'triangle', 0.12, 0.12); tone(hz(74), 0.4, 'triangle', 0.08, 0.16); hiss(900, 5200, 0.26, 0.09); },
      bell: () => { tone(hz(86), 0.5, 'sine', 0.09); tone(hz(82), 0.7, 'sine', 0.08, 0.16); },
      washer: () => { hiss(500, 2600, 0.42, 0.13); for (let i = 0; i < 6; i += 1) tone(hz([62, 65, 69, 74, 77, 81][i]), 0.09, 'sine', 0.06, i * 0.055, hz([62, 65, 69, 74, 77, 81][i] + 2)); hiss(4200, 6400, 0.2, 0.05, 0.34); },
      coffee: () => { for (const [i, f] of [150, 210, 170, 250, 200].entries()) tone(f, 0.07, 'sine', 0.1, i * 0.07, f * 1.5); hiss(1400, 3600, 0.34, 0.05, 0.1); tone(hz(86), 0.36, 'sine', 0.05, 0.4); },
      fairy: () => { for (const [i, n] of [86, 89, 93, 98, 93].entries()) tone(hz(n), 0.22, 'sine', 0.035, i * 0.05); },
      /** One coin after another, for so many bulbs. */
      pig: (n = 0) => { for (let i = 0; i < Math.min(7, n); i += 1) { tone(hz(93), 0.03, 'square', 0.022, i * 0.06); tone(hz(98), 0.12, 'square', 0.02, i * 0.06 + 0.025); } tone(190, 0.12, 'sawtooth', 0.04, 0, 130); tone(170, 0.12, 'sawtooth', 0.035, 0.13, 120); },
      /** A tool falls into the toolbox. */
      packed: () => { hiss(3200, 1400, 0.05, 0.16); tone(170, 0.09, 'triangle', 0.14, 0.03, 110); tone(hz(93), 0.12, 'square', 0.02, 0.05); pluck(74, 0.09, 0.4, 0.12); pluck(81, 0.09, 0.5, 0.2); },
      // ---- bosses
      /** He comes up behind the roof: three steps, and the lamps rattle. */
      bossCome: () => { [0, 0.42, 0.84].forEach((at, i) => { tone(58, 0.3, 'triangle', 0.24, at, 34); hiss(240, 90, 0.2, 0.2, at); tone(hz([50, 49, 45][i]), 0.36, 'sawtooth', 0.035, at); }); hiss(2600, 3400, 0.5, 0.03, 0.9); },
      bossHit: (step = 1) => { tone(140, 0.2, 'triangle', 0.22, 0, 60); hiss(1600, 300, 0.12, 0.24); pluck(chainNote(step), 0.13, 0.4, 0.02); },
      bossOuch: () => { tone(300, 0.18, 'sawtooth', 0.05, 0, 150); tone(220, 0.16, 'square', 0.04, 0.09, 120); },
      steal: () => { tone(360, 0.1, 'triangle', 0.1, 0, 640); hiss(1300, 2600, 0.12, 0.1); tone(220, 0.1, 'triangle', 0.1, 0.14, 130); },
      freeze: () => { for (const [i, n] of [98, 94, 91, 87].entries()) tone(hz(n), 0.24, 'sine', 0.05, i * 0.05); hiss(6000, 7600, 0.4, 0.05); },
      crack: () => { hiss(5200, 1800, 0.09, 0.2); tone(1500, 0.05, 'square', 0.03, 0, 500); },
      eat: () => { for (let i = 0; i < 3; i += 1) hiss(700, 300, 0.05, 0.2, i * 0.09); tone(hz(45), 0.4, 'triangle', 0.12, 0.26, hz(33)); },
      flap: () => { for (let i = 0; i < 3; i += 1) hiss(260, 700, 0.14, 0.2, i * 0.16); },
      /** the moon pulls something out of the wall */
      orbit: () => { tone(hz(57), 0.7, 'sine', 0.09, 0, hz(76)); tone(hz(64), 0.7, 'sine', 0.05, 0.08, hz(81)); hiss(300, 1800, 0.6, 0.04); },
      /** a yawn, and three notes of a lullaby */
      yawn: () => { tone(300, 0.6, 'triangle', 0.08, 0, 170); for (const [i, n] of [81, 77, 74].entries()) tone(hz(n), 0.42, 'sine', 0.05, 0.18 + i * 0.16); },
      /** a dream is popped */
      dream: () => { hiss(2400, 5200, 0.05, 0.1); tone(700, 0.09, 'sine', 0.09, 0, 1500); tone(hz(86), 0.26, 'sine', 0.05, 0.05); },
      /** the sheep jumps somewhere else, and says so */
      boing: () => { tone(190, 0.2, 'sine', 0.1, 0, 460); for (let i = 0; i < 5; i += 1) tone(330 - i * 8, 0.05, 'sawtooth', 0.022, 0.24 + i * 0.06, 300 - i * 8); },
      unplug: () => { hiss(3200, 900, 0.05, 0.16); tone(hz(62), 0.34, 'triangle', 0.09, 0.04, hz(45)); tone(hz(74), 0.2, 'square', 0.018, 0.04, hz(57)); },
      plug: () => { tone(170, 0.05, 'triangle', 0.15, 0, 110); hiss(1400, 3000, 0.04, 0.12, 0.02); tone(hz(62), 0.2, 'triangle', 0.08, 0.05, hz(74)); },
      /** Kip heads a spark back up. */
      header: (step = 1) => { tone(180, 0.14, 'triangle', 0.22, 0, 420); tone(hz(81), 0.16, 'sine', 0.05, 0.03, hz(93)); pluck(chainNote(step), 0.13, 0.4, 0.02); },
      /** his battery says something */
      low: () => { for (const at of [0, 0.26, 0.9, 1.16]) tone(hz(81), 0.1, 'square', 0.03, at); tone(hz(69), 0.4, 'triangle', 0.1, 0.5, hz(57)); tone(hz(65), 0.5, 'triangle', 0.09, 1.42, hz(50)); },
      /** The last boss of a night: it goes well for everybody. */
      finalDown: () => { [62, 65, 69, 74, 77, 81, 86, 89].forEach((n, i) => pluck(n, 0.1, 0.6, i * 0.065)); for (const n of [50, 57, 65, 72]) tone(hz(n), 1.3, 'triangle', 0.05, 0.5); tone(80, 0.6, 'triangle', 0.2, 0.05, 40); hiss(900, 6400, 0.5, 0.08, 0.1); },
      bossDown: () => { [81, 77, 74, 69, 65, 62].forEach((n, i) => tone(hz(n), 0.16, 'square', 0.045, i * 0.07)); tone(80, 0.7, 'triangle', 0.24, 0.42, 34); hiss(900, 90, 0.6, 0.26, 0.42); },
      // ---- suspense
      /** Time slows down near the end: a breath in, and a heartbeat under it. */
      hold: () => { hiss(300, 2200, 0.9, 0.05); for (const at of [0, 0.14, 0.62, 0.76]) tone(64, 0.1, 'triangle', 0.17, at, 46); },
      /** It missed by a hair. */
      close: () => { tone(hz(69), 0.2, 'triangle', 0.07, 0, hz(68)); tone(hz(65), 0.3, 'triangle', 0.07, 0.16, hz(62)); },
      fire2: () => { hiss(420, 1500, 0.5, 0.12); tone(hz(62), 0.4, 'sawtooth', 0.03, 0, hz(74)); },
      // ---- the city
      windows: () => rarely(34, () => tone(hz([86, 89, 91, 93, 98][Math.floor(Math.random() * 5)]), 0.05, 'sine', 0.012)),
      count: (i) => pluck(chainNote(1 + (i % 10)), 0.05, 0.12),
      lit: () => { [62, 65, 69, 74, 77, 81].forEach((n, i) => pluck(n, 0.1, 0.5, i * 0.055)); for (const n of [50, 57, 65, 69]) tone(hz(n), 0.9, 'triangle', 0.05, 0.34); hiss(700, 6000, 0.34, 0.07); },
      fuse: () => { hiss(6000, 300, 0.34, 0.3); tone(420, 0.4, 'sawtooth', 0.06, 0, 48); tone(66, 0.55, 'triangle', 0.18, 0.04, 40); },
      turnGold: () => { [74, 77, 81, 86, 89].forEach((n, i) => tone(hz(n), 0.36, 'sine', 0.06, i * 0.05)); hiss(4000, 9000, 0.3, 0.04); },
      won: () => { [62, 69, 74, 77, 81, 86].forEach((n, i) => pluck(n, 0.12, 0.7, i * 0.09)); for (const n of [50, 57, 62, 65, 69, 74]) tone(hz(n), 1.7, 'triangle', 0.045, 0.56); },
      /** a firework, far off */
      pop: () => { hiss(500, 160, 0.16, 0.045); hiss(4200, 2600, 0.2, 0.014, 0.05); },
    };
  }

  const api = { createBounceSound, chainNote, MIXES, LAYERS };
  parts.bounceSound = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
