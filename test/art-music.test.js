// Moved from PolyKit's own tests when the arcade became this addon: the art budget and sprite sheets,
// and the generated Lo-Fi music.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const loadArcade = require('./load.js');

const arcade = loadArcade();
const ROOT = path.join(__dirname, '..');
const PREFIX = 'polykit-addon://kip-arcade/';
const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function readPng(rel) {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${rel} is a PNG`);
  const chunks = [];
  for (let at = 8; at < buf.length; at += 12 + buf.readUInt32BE(at)) chunks.push(buf.toString('latin1', at + 4, at + 8));
  return { size: buf.length, width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), chunks };
}

test('art stays within 256 KB per PNG and carries no metadata chunks', () => {
  for (const dir of fs.readdirSync(path.join(ROOT, 'assets'))) {
    for (const name of fs.readdirSync(path.join(ROOT, 'assets', dir))) {
      const png = readPng(`assets/${dir}/${name}`);
      assert.ok(png.size <= 256 * 1024, `${dir}/${name} is ${png.size} bytes`);
      for (const chunk of png.chunks) assert.ok(['IHDR', 'PLTE', 'tRNS', 'IDAT', 'IEND'].includes(chunk), `${dir}/${name} carries ${chunk}`);
    }
  }
});

test('sprite sheets exist and divide evenly into their declared cells', () => {
  const { ARCADE_ART } = globalThis.KipArcadeParts.art;
  for (const [key, spec] of Object.entries(ARCADE_ART)) {
    assert.ok(spec.src.startsWith(PREFIX), `${key} loads from the addon`);
    const png = readPng(spec.src.slice(PREFIX.length));
    const cellW = png.width / spec.cols;
    const cellH = png.height / spec.rows;
    assert.ok(Number.isInteger(cellW) && Number.isInteger(cellH), `${key} cells are whole pixels`);
    assert.ok(Math.abs(cellW / cellH - spec.w / spec.h) < 0.01, `${key} cell aspect`);
    assert.ok(cellW >= spec.w * 2, `${key} is at least 2x`);
  }
});

test('Lo-Fi music differs between rounds, changes by section and keeps playing', () => {
  const songs = Array.from({ length: 20 }, (_, i) => arcade.createLofiSong(seeded(i * 131 + 7)));
  const render = (song, bars) => bars.map((b) => JSON.stringify(arcade.composeLofiBar(song, b))).join();
  assert.equal(new Set(songs.map((s) => render(s, [0, 1, 2, 3]))).size, songs.length);
  for (const song of songs.slice(0, 5)) {
    assert.notEqual(render(song, [2, 3]), render(song, [10, 11]));
    for (let bar = 0; bar < 40; bar++) {
      const events = arcade.composeLofiBar(song, bar);
      for (const voice of ['pad', 'bass', 'kick']) assert.ok(events.some((e) => e.voice === voice), `bar ${bar} has no ${voice}`);
      assert.ok(events.every((e) => e.at >= 0 && e.at < 4 && (e.midi === undefined || (e.midi > 25 && e.midi < 100))));
    }
  }
});

test('Lo-Fi music schedules ahead, falls silent on pause and stays stopped', () => {
  let started = 0;
  let stopped = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} });
  const node = () => ({ gain: param(), frequency: param(), connect() {}, disconnect() {}, start: () => { started += 1; }, stop: () => { stopped += 1; } });
  const context = { currentTime: 0, sampleRate: 8000, state: 'running', destination: {}, createGain: node, createBiquadFilter: node, createOscillator: node, createBufferSource: node, createBuffer: () => ({ getChannelData: () => new Float32Array(10) }) };
  const music = arcade.createLofiMusic({ context, song: arcade.createLofiSong(seeded(3)), beatMs: 650, offsetMs: 1300 });
  for (let ms = 0; ms < 12000; ms += 100) music.update(ms);
  assert.ok(started > 60, `only ${started} sounds`);
  music.pause();
  assert.ok(stopped > started, 'pause stops what is still ringing');
  const atPause = started;
  for (let ms = 12000; ms < 15000; ms += 100) music.update(ms);
  assert.ok(started > atPause, 'resumes after pause');
  music.stop();
  const atStop = started;
  music.update(20000);
  assert.equal(started, atStop);
});
