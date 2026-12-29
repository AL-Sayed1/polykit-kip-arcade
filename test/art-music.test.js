// The pictures, the recordings and the player that loops them.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { audio, bounceSound, catalog, kiplingRoomSound, songs, lofiTapper } = require('./load.js')();

const ROOT = path.join(__dirname, '..');
const TUNES = ['hall', ...catalog.GAMES.map((g) => g.id).filter((id) => id !== 'lofi_tapper')];
const LAYERS = Object.keys(songs.LOFI_SONGS).flatMap((id) => ['base', 'lead', 'top'].map((p) => `${id}_${p}`));
const BAND = bounceSound.LAYERS; // Bounce Back's three layers, played together
const ROOM = kiplingRoomSound.LAYERS; // the Kiplings' home, the band on its radio, and a player for each other room
const AWAY = ['kiplings_drill', 'kiplings_olympics']; // where they go from there

function readPng(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${rel} is a PNG`);
  const chunks = [];
  for (let at = 8; at < buf.length; at += 12 + buf.readUInt32BE(at)) chunks.push(buf.toString('latin1', at + 4, at + 8));
  return { size: buf.length, chunks };
}

/** Sample rate and length of an Ogg Vorbis file, from its first page and its last. */
function readOgg(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  assert.equal(buf.toString('latin1', 0, 4), 'OggS', `${rel} is an Ogg file`);
  const head = buf.indexOf('\x01vorbis', 0, 'latin1');
  assert.ok(head > 0, `${rel} is Vorbis`);
  return { size: buf.length, rate: buf.readUInt32LE(head + 12), samples: Number(buf.readBigUInt64LE(buf.lastIndexOf('OggS', buf.length, 'latin1') + 6)) };
}

test('every picture is under 256 KB and carries no metadata', () => {
  for (const dir of fs.readdirSync(path.join(ROOT, 'assets'))) {
    for (const name of fs.readdirSync(path.join(ROOT, 'assets', dir))) {
      const png = readPng(`assets/${dir}/${name}`);
      assert.ok(png.size <= 256 * 1024, `${dir}/${name} is ${png.size} bytes`);
      for (const chunk of png.chunks) assert.ok(['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'].includes(chunk), `${dir}/${name} carries ${chunk}`);
    }
  }
});

test('every tune is here, and nothing else; the layers of a song are as long as its bars', () => {
  const all = [...TUNES, ...LAYERS, ...BAND, ...ROOM, ...AWAY];
  assert.deepEqual(fs.readdirSync(path.join(ROOT, 'music')).sort(), all.map((n) => `${n}.ogg`).sort());
  for (const name of all) assert.ok(readOgg(`music/${name}.ogg`).size < 1.5 * 1024 * 1024, `${name} is too large`);
  for (const [id, song] of Object.entries(songs.LOFI_SONGS)) {
    for (const p of ['base', 'lead', 'top']) {
      const { rate, samples } = readOgg(`music/${id}_${p}.ogg`);
      assert.equal(samples, Math.round((song.lead.length * 4 * song.beatMs * rate) / 1000), `${id}_${p}`);
    }
  }
  const [base, ...rest] = BAND.map((name) => readOgg(`music/${name}.ogg`));
  for (const layer of rest) assert.deepEqual([layer.rate, layer.samples], [base.rate, base.samples], 'the layers of Bounce Back are the same length');
  const [home, ...players] = ROOM.map((name) => readOgg(`music/${name}.ogg`));
  for (const layer of players) assert.deepEqual([layer.rate, layer.samples], [home.rate, home.samples], 'the layers of the rooms are the same length');
  assert.equal((home.samples / home.rate) % (240 / kiplingRoomSound.BPM), 0, 'whole bars at the tempo the Kiplings dance to');
});

test('the main process hands over recordings by name, and nothing outside music/', async () => {
  const handlers = {};
  require('../main.js').activate({ dir: ROOT, ipc: { handle: (name, fn) => { handlers[name] = fn; } }, data: {}, store: {} });
  const text = await handlers['music:track']('hall');
  assert.equal(Buffer.from(text, 'base64').toString('latin1', 0, 4), 'OggS');
  for (const bad of ['../addon', 'hall.ogg', '', 'a/b', 'HALL', null, 7, 'nothing_like_it']) await assert.rejects(handlers['music:track'](bad), undefined, String(bad));
});

/** A stand-in for Web Audio with a clock the test moves. */
function fakeAudio() {
  const started = [];
  const param = (value = 0) => ({ value, setValueAtTime(v) { this.value = v; }, linearRampToValueAtTime(v) { this.value = v; }, exponentialRampToValueAtTime(v) { this.value = v; }, setTargetAtTime(v) { this.value = v; }, cancelScheduledValues() {} });
  class Ctx {
    constructor() { Object.assign(this, { currentTime: 0, sampleRate: 48000, state: 'running', destination: {} }); Ctx.last = this; }
    createGain() { return { gain: param(1), connect() {} }; }
    createOscillator() { return { frequency: param(), connect() {}, start() {}, stop() {} }; }
    createBufferSource() { const s = { playbackRate: param(1), loop: false, on: false, connect(to) { s.to = to; }, start(when, from = 0) { Object.assign(s, { on: true, when, from }); started.push(s); }, stop() { s.on = false; } }; return s; }
    async decodeAudioData(bytes) { return { duration: 83.2, name: Buffer.from(bytes).toString() }; }
    getOutputTimestamp() { return { contextTime: this.currentTime, performanceTime: performance.now() }; }
    close() {}
  }
  return { Ctx, started, playing: () => started.filter((s) => s.on).map((s) => s.buffer.name) };
}
const later = () => new Promise((done) => { setTimeout(done, 5); });

test('one tune at a time loops, changes with the screen and stops when music is off', async () => {
  const { Ctx, playing, started } = fakeAudio();
  globalThis.AudioContext = Ctx;
  try {
    const asked = [];
    const sound = audio.createArcadeAudio({ load: async (name) => { asked.push(name); return Buffer.from(name).toString('base64'); } });
    sound.music('hall');
    sound.music('overdue');
    await later();
    assert.deepEqual(playing(), ['overdue'], 'a tune that was passed over never starts');
    assert.equal(started[0].loop, true);
    sound.music('overdue', 0.6);
    assert.equal(started.length, 1, 'the same tune plays on, quieter');
    sound.setSound('effects');
    assert.deepEqual(playing(), []);
    sound.music('hall');
    await later();
    assert.deepEqual(playing(), []);
    sound.setSound('all');
    sound.music('hall');
    await later();
    assert.deepEqual(playing(), ['hall']);
    assert.deepEqual(asked, ['hall', 'overdue'], 'each recording is fetched once');
    sound.close();
  } finally {
    delete globalThis.AudioContext;
  }
});

test('a drill or a contest is never heard over the room: its layers leave when another tune starts, and come back after it', async () => {
  const { Ctx, playing } = fakeAudio();
  globalThis.AudioContext = class extends Ctx { createBiquadFilter() { return { type: '', Q: { value: 0 }, frequency: { value: 0, setTargetAtTime(v) { this.value = v; } }, connect() {} }; } };
  try {
    const sound = audio.createArcadeAudio({ load: async (name) => Buffer.from(name).toString('base64') });
    const room = sound.layers(['kiplings_home', 'kiplings_radio']);
    room.start();
    await later();
    assert.deepEqual(playing(), ['kiplings_home', 'kiplings_radio']);
    sound.music('kiplings_drill', 0.7);
    await later();
    assert.deepEqual(playing(), ['kiplings_drill']);
    sound.setSound('off'); sound.setSound('all');
    sound.music('kiplings_drill', 0.7);
    await later();
    assert.deepEqual(playing(), ['kiplings_drill'], 'nor after the sound was off and on');
    sound.music(null);
    room.start();
    await later();
    assert.deepEqual(playing(), ['kiplings_home', 'kiplings_radio']);
    room.stop(); room.start(); sound.music('kiplings_olympics');
    await later();
    assert.deepEqual(playing(), ['kiplings_olympics'], 'also when the layers were still on their way');
    sound.close();
  } finally {
    delete globalThis.AudioContext;
  }
});

test('a Lo-Fi song keeps its three layers in step, tells its place, and a miss silences only the tune', async () => {
  const { Ctx, started } = fakeAudio();
  globalThis.AudioContext = Ctx;
  try {
    const sound = audio.createArcadeAudio({ load: async (name) => Buffer.from(name).toString('base64') });
    const song = sound.song('rain');
    assert.equal(song.loaded, false);
    await later();
    assert.equal(song.loaded, true);
    song.play(-1000);
    const [base, lead, top] = started;
    assert.ok(started.length === 3 && started.every((s) => s.when === base.when && s.from === 0 && s.loop));
    assert.ok(Math.abs(base.when - 1.03) < 1e-9, 'it waits for the lead-in');
    Ctx.last.currentTime = 3.03;
    assert.ok(Math.abs(song.position() - 2000) < 5);
    song.rate(1.25);
    Ctx.last.currentTime = 7.03;
    assert.ok(Math.abs(song.position() - 7000) < 8, 'and keeps its place when it speeds up');
    const on = base.to.gain.value;
    assert.ok(on > 0);
    song.lead(false);
    assert.deepEqual([base, lead, top].map((s) => s.to.gain.value), [on, 0, 0]);
    song.lead(true);
    song.top(true);
    assert.deepEqual([base, lead, top].map((s) => s.to.gain.value), [on, on, on]);
    song.stop();
    assert.equal(song.playing, false);
  } finally {
    delete globalThis.AudioContext;
  }
});

test('Bounce Back has one tune: the band leaves for a question and is back at the very bar it would have been in', async () => {
  const { Ctx, started } = fakeAudio();
  globalThis.AudioContext = class extends Ctx { createBiquadFilter() { return { type: '', Q: { value: 0 }, frequency: { value: 0, setTargetAtTime(v) { this.value = v; } }, connect() {} }; } };
  try {
    const arcade = audio.createArcadeAudio({ load: async (name) => Buffer.from(name).toString('base64') });
    const sound = bounceSound.createBounceSound(arcade);
    sound.music('title');
    await later();
    const at = started.map((s) => s.when);
    assert.ok(started.length === 3 && at.every((t) => t === at[0]) && started.every((s) => s.loop), 'all layers start in the same moment');
    const loud = () => started.map((s) => s.to.gain.value);
    const heard = Object.fromEntries(['board', 'question', 'lit', 'boss', 'bossAsk'].map((mix) => { sound.mix(mix); return [mix, loud()]; }));
    assert.equal(started.length, 3, 'nothing starts again');
    assert.ok(heard.question[0] > 0 && heard.question[0] < heard.board[0] / 2, 'quieter while a question is open');
    assert.deepEqual([heard.question[1], heard.question[2], heard.board[2]], [0, 0, 0], 'no drums and no boss then');
    assert.ok(heard.lit[1] > heard.board[1] && heard.boss[2] > 0 && heard.bossAsk[1] === 0);
    sound.setSound('effects');
    assert.ok(started.every((s) => !s.on), 'and none of it with the music off');
    sound.close();
  } finally {
    delete globalThis.AudioContext;
  }
});

test('Lo-Fi Beat Tapper can be played without a sound: every record caught gives its points', () => {
  const chartless = { feel() {}, hop() {}, say() {}, costume() {} };
  const quiet = new Proxy({}, { get: (_, k) => (k === 'getSound' ? () => 'off' : k === 'song' ? () => null : () => {}) });
  const fx = { burst() {}, word() {}, shake() {}, flash() {} };
  const { create } = require('../arcade/registry.js').getGameModule('lofi_tapper');
  let score = 0;
  let end = null;
  const game = create({ screen: { W: 480, H: 270 }, actor: chartless, audio: quiet, prefs: { difficulty: 'normal' }, fx, onScore: (s) => { score = s; }, onFinish: (s, o) => { end = { s, ...o }; }, rng: () => 0.3 });
  const caught = new Set();
  for (let t = 0; t < 60000 && !end; t += 8) {
    game.update(8);
    for (const n of game.chart.notes) {
      if (caught.has(n.id) || n.hitMs > game.state.songMs) continue;
      caught.add(n.id);
      game.press(n.lane, 0);
      if (!n.holdMs) game.letGo(n.lane);
    }
    for (const n of game.chart.notes) if (n.holdMs && !n.holding && caught.has(n.id)) game.letGo(n.lane);
  }
  assert.ok(end, 'a single ends by itself');
  assert.equal(game.state.count.miss, 0);
  assert.equal(game.state.count.perfect, game.chart.notes.length);
  assert.equal(end.title, 'Encore!');
  assert.ok(score > game.chart.notes.length * 300 * 0.8, 'the streak multiplies it');
  assert.equal(lofiTapper.multiplier(game.state.combo), 4);
});
