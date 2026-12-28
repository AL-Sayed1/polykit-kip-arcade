// Kip Break Arcade: every sound. The effects are made on the spot with Web Audio; the music is the recordings in music/
// (their scores: .music/). A page cannot read an addon's files, so main.js hands each recording over as text.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
  const KEEP = 4; // recordings kept ready: a song's three and the tune before it
  const TUNE = 0.6; // the tunes sit under the effects
  const SONG = 0.85; // a Lo-Fi song is the game itself

  /** load(name) resolves with a recording as base64, or null. */
  function createArcadeAudio({ load = async () => null } = {}) {
    let ctx = null;
    let master = null;
    let sound = 'all'; // all, effects (no music) or off
    let tune = null; // the tune that is on, or on its way: { id, vol, source, gain }
    const bands = new Set(); // tunes in layers (layers), for the sound setting
    const ready = new Map();

    function getCtx() {
      const AudioCtor = root.AudioContext;
      if (!AudioCtor) return null;
      if (!ctx) {
        ctx = new AudioCtor();
        master = ctx.createGain();
        master.gain.value = sound === 'off' ? 0 : 1;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    /** A recording, decoded. null when there is none, or no way to play it. */
    function recording(name) {
      const c = getCtx();
      if (!c) return Promise.resolve(null);
      if (!ready.has(name)) {
        ready.set(name, load(name).then((text) => (typeof text === 'string' ? c.decodeAudioData(Uint8Array.from(root.atob(text), (ch) => ch.charCodeAt(0)).buffer) : null)));
        while (ready.size > KEEP) ready.delete(ready.keys().next().value);
      }
      return ready.get(name);
    }

    /** to: the pitch it slides to, if it does. */
    function tone(freq, dur = 0.12, type = 'triangle', vol = 0.14, delay = 0, to = null) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime + delay;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (to) osc.frequency.exponentialRampToValueAtTime(to, now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + Math.min(0.015, dur * 0.4));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    }

    /** A breath of noise through a filter that moves from one pitch to another. */
    function hiss(from, to, dur, vol, delay = 0) {
      const c = getCtx();
      if (!c) return;
      const n = Math.round(c.sampleRate * dur);
      const buffer = c.createBuffer(1, n, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < n; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = c.createBufferSource();
      const band = c.createBiquadFilter();
      const gain = c.createGain();
      const now = c.currentTime + delay;
      src.buffer = buffer;
      band.type = 'bandpass';
      band.Q.value = 2.5;
      band.frequency.setValueAtTime(from, now);
      band.frequency.exponentialRampToValueAtTime(to, now + dur);
      gain.gain.value = vol;
      src.connect(band);
      band.connect(gain);
      gain.connect(master);
      src.start(now);
    }

    // ---------------------------------------------------------------- the tunes
    /** Starts a tune (a screen's or a game's id), or fades the one that is on when id is null. vol: less under a game. */
    function music(id, vol = 1) {
      if (id) for (const band of bands) band.stop(0.2); // one piece of music at a time: the layers of a room leave for a tune
      const want = sound === 'all' ? id : null;
      if (tune?.id === want) {
        tune.vol = vol;
        tune.gain?.gain.setTargetAtTime(vol * TUNE, ctx.currentTime, 0.2);
        return;
      }
      if (tune) {
        const { gain, source } = tune;
        if (gain) { gain.gain.setTargetAtTime(0, ctx.currentTime, 0.12); source.stop(ctx.currentTime + 0.9); }
        tune = null;
      }
      if (!want) return;
      const next = { id: want, vol, source: null, gain: null };
      tune = next;
      recording(want).then((buffer) => {
        if (!buffer || tune !== next || !ctx) return;
        next.gain = ctx.createGain();
        next.gain.gain.value = 0;
        next.gain.gain.setTargetAtTime(next.vol * TUNE, ctx.currentTime, 0.06);
        next.source = ctx.createBufferSource();
        next.source.buffer = buffer;
        next.source.loop = true;
        next.source.connect(next.gain);
        next.gain.connect(master);
        next.source.start();
      });
    }

    /** Called every frame: rate winds the tune up a little when a game gets busy. */
    function tick(rate = 1) {
      if (tune?.source && Math.abs(tune.source.playbackRate.value - rate) > 0.004) tune.source.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.4);
    }

    /** What is being heard now, on the context's clock: later than what is being sent by the sound card's delay. */
    function heard() {
      const stamp = ctx.getOutputTimestamp?.();
      if (!stamp?.contextTime) return ctx.currentTime - (ctx.outputLatency || 0);
      return stamp.contextTime + (root.performance.now() - stamp.performanceTime) / 1000;
    }

    /** A Lo-Fi song: its backing, its tune and what fever adds, three recordings kept in step. Places are in ms. */
    function song(id) {
      let buffers = null;
      let on = null; // { sources, gains, at, heardAt, rate }
      let tuneOn = true;
      if (sound === 'all' && getCtx()) Promise.all(['base', 'lead', 'top'].map((p) => recording(`${id}_${p}`))).then((list) => { if (list.every(Boolean)) buffers = list; });
      const level = (i, v, t = 0.02) => on?.gains[i].gain.setTargetAtTime(v, ctx.currentTime, t);
      const settle = () => { const now = heard(); on.at += Math.max(0, now - on.heardAt) * 1000 * on.rate; on.heardAt = Math.max(now, on.heardAt); };
      return {
        get loaded() { return Boolean(buffers); },
        get playing() { return Boolean(on); },
        play(ms, rate = 1) {
          const wait = Math.max(0, -ms) / 1000 / rate;
          const when = ctx.currentTime + 0.03;
          const from = (Math.max(0, ms) / 1000) % buffers[0].duration;
          const gains = buffers.map((_, i) => { const g = ctx.createGain(); g.gain.value = i === 0 || (i === 1 && tuneOn) ? SONG : 0; g.connect(master); return g; });
          const sources = buffers.map((buffer, i) => {
            const s = ctx.createBufferSource();
            s.buffer = buffer;
            s.loop = true;
            s.playbackRate.value = rate;
            s.connect(gains[i]);
            s.start(when + wait, from);
            return s;
          });
          on = { sources, gains, at: ms, heardAt: when, rate };
        },
        position() { settle(); return on.at; },
        rate(v) {
          if (v === on.rate) return;
          settle();
          on.rate = v;
          for (const s of on.sources) s.playbackRate.setValueAtTime(v, ctx.currentTime);
        },
        /** The tune: on while records are caught, off after a miss. */
        lead(yes) { tuneOn = yes; level(1, yes ? SONG : 0); },
        top(yes) { level(2, yes ? SONG : 0, 0.15); },
        stop() {
          if (!on) return;
          for (const s of on.sources) s.stop();
          on = null;
        },
        /** The end: the tape runs down. */
        wind() {
          if (!on) return;
          const t = ctx.currentTime;
          for (const s of on.sources) { s.playbackRate.setValueAtTime(on.rate, t); s.playbackRate.linearRampToValueAtTime(0.02, t + 0.9); s.stop(t + 0.9); }
          for (const g of on.gains) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t + 0.5, 0.12); }
          on = null;
        },
      };
    }

    /**
     * Recordings of the same length that play together from the first note to the last. Only how loud each one is ever
     * changes, so a part leaves and comes back at the very bar it would have been in. A mix is { vols: [one each], cut },
     * cut being how far the filter over the last ones is open, in Hz. doors: how many recordings, from the end, are behind it.
     */
    function layers(names, { bpm = 120, doors = 0 } = {}) {
      let on = null; // { sources, gains, door, at }
      let mix = { vols: names.map(() => 0), cut: 20000 };
      let wanted = false;
      let buffers = null;
      /** Turns to a mix. time: how gently, in seconds. */
      function turn(next, time = 0.35) {
        mix = next;
        if (!on) return;
        on.gains.forEach((g, i) => g.gain.setTargetAtTime(mix.vols[i], ctx.currentTime, time));
        on.door?.frequency.setTargetAtTime(mix.cut, ctx.currentTime, time);
      }
      async function start() {
        wanted = true;
        if (on || sound !== 'all' || !getCtx()) return;
        music(null);
        buffers ||= Promise.all(names.map(recording)).then((list) => (list.every(Boolean) ? list : null));
        const list = await buffers;
        if (!list || on || !wanted || sound !== 'all' || !ctx) return;
        let door = null;
        if (doors) {
          door = ctx.createBiquadFilter();
          door.type = 'lowpass';
          door.Q.value = 0.4;
          door.frequency.value = mix.cut;
          door.connect(master);
        }
        const at = ctx.currentTime + 0.05;
        const gains = list.map((_, i) => { const g = ctx.createGain(); g.gain.value = 0; g.connect(i >= list.length - doors ? door : master); return g; });
        const sources = list.map((buffer, i) => {
          const s = ctx.createBufferSource();
          s.buffer = buffer;
          s.loop = true;
          s.connect(gains[i]);
          s.start(at); // the same moment on the same clock, so they never drift
          return s;
        });
        on = { sources, gains, door, at };
        turn(mix, 0.12);
      }
      function hush(time = 0.15) {
        if (!on) return;
        for (const g of on.gains) g.gain.setTargetAtTime(0, ctx.currentTime, time);
        for (const s of on.sources) s.stop(ctx.currentTime + time * 6);
        on = null;
      }
      const band = {
        turn, start,
        stop(time) { wanted = false; hush(time); },
        /** The tape runs down, all layers together. */
        wind() {
          wanted = false;
          if (!on) return;
          const t = ctx.currentTime;
          for (const s of on.sources) { s.playbackRate.setValueAtTime(1, t); s.playbackRate.linearRampToValueAtTime(0.02, t + 1.3); s.stop(t + 1.35); }
          for (const g of on.gains) g.gain.setTargetAtTime(0, t + 0.8, 0.14);
          on = null;
        },
        /** Beats since the first note, or null: for what moves in time with it. */
        beat: () => (on ? Math.max(0, ((ctx.currentTime - (ctx.outputLatency || 0) - on.at) * bpm) / 60) : null),
        get playing() { return Boolean(on); },
        /** The sound setting changed. */
        follow() { if (sound !== 'all') hush(); else if (wanted) start(); },
      };
      bands.add(band);
      return band;
    }

    function setSound(next) {
      sound = ['all', 'effects', 'off'].includes(next) ? next : 'all';
      if (master) master.gain.setTargetAtTime(sound === 'off' ? 0 : 1, ctx.currentTime, 0.02);
      if (sound !== 'all') music(null);
      for (const band of bands) band.follow();
    }

    function close() {
      music(null);
      for (const band of bands) band.stop();
      bands.clear();
      ready.clear();
      const c = ctx;
      ctx = null;
      master = null;
      if (c) setTimeout(() => c.close(), 1000);
    }

    return {
      music,
      tick,
      song,
      layers,
      tone,
      hiss,
      setSound,
      getSound: () => sound,
      close,
      // ---- the effects
      move: () => tone(392, 0.04, 'square', 0.028),
      select: () => { tone(523.25, 0.06, 'square', 0.04); tone(783.99, 0.12, 'square', 0.04, 0.05); },
      back: () => tone(294, 0.09, 'square', 0.035),
      click: () => tone(520, 0.05, 'triangle', 0.08),
      step: (i = 0) => tone(150 + (i % 2) * 24, 0.03, 'triangle', 0.05),
      land: () => tone(120, 0.07, 'triangle', 0.1),
      jump: () => tone(420, 0.09, 'square', 0.07),
      drop: () => tone(320, 0.08, 'sine', 0.11),
      merge: (tier = 1) => tone(380 + tier * 65, 0.16, 'triangle', 0.15),
      collect: (n = 0) => tone([523, 587, 659, 784, 880][n % 5], 0.07, 'triangle', 0.09),
      coin: () => { tone(784, 0.09, 'triangle', 0.12); tone(1046.5, 0.14, 'triangle', 0.12, 0.06); },
      bell: () => { tone(1047, 0.5, 'sine', 0.08); tone(1319, 0.7, 'sine', 0.06, 0.14); },
      zap: () => { tone(880, 0.05, 'square', 0.05); tone(1320, 0.07, 'square', 0.045, 0.04); tone(1760, 0.09, 'square', 0.04, 0.08); },
      thunder: () => { hiss(900, 120, 0.7, 0.22); tone(62, 0.9, 'triangle', 0.12); tone(48, 1.2, 'sine', 0.12, 0.12); },
      tally: (i = 0) => tone(440 + i * 14, 0.03, 'square', 0.025),
      boot: () => { tone(330, 0.14, 'sine', 0.1); tone(440, 0.16, 'triangle', 0.1, 0.08); tone(659.25, 0.24, 'sine', 0.11, 0.18); },
      miss: () => tone(165, 0.16, 'sawtooth', 0.08),
      win: () => { tone(523.25, 0.14, 'triangle', 0.14); tone(659.25, 0.14, 'triangle', 0.14, 0.1); tone(783.99, 0.25, 'triangle', 0.15, 0.2); },
      lose: () => { tone(280, 0.16, 'sawtooth', 0.09); tone(190, 0.26, 'sawtooth', 0.09, 0.12); },
      /** A caught record, over the tune it plays; and its note, when the music is off. */
      tap: (perfect) => tone(perfect ? 1568 : 1175, 0.035, 'triangle', 0.05),
      note: (midi, ms = 260) => { tone(hz(midi), Math.max(0.2, ms / 1000), 'sine', 0.13); tone(hz(midi + 12), 0.14, 'triangle', 0.03); },
      scratch: () => hiss(2600, 500, 0.13, 0.26),
    };
  }

  const api = { createArcadeAudio, hz };
  parts.audio = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
