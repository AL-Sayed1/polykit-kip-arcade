// Builds the arcade's art and refreshes its copy of Kip.
//
//   node .art/build.js <claude-pxl folder> [names]   draws .art/index.px.js and puts every picture in assets/
//   node .art/build.js kip [PolyKit folder]          copies Kip's drawing code out of PolyKit into arcade/kip/
//   node .art/build.js marks [PolyKit folder]        copies PolyKit's marking of answers into arcade/study/answerCheck.js
//   node .art/build.js parts <claude-pxl folder>     writes the Kiplings' parts into arcade/kiplings/parts.js
//   node .art/build.js icon <claude-pxl folder>      draws the addon's icon (.art/icon.px.js) into logo.png
//   node .art/build.js lights                        works out which windows of Bounce Back's city light up (after its art)
//
// claude-pxl: https://github.com/crsolver/claude-pxl. A picture called `title_planets_sky` becomes
// assets/title/planets_sky.png. Names starting with pv_ are contact sheets and stay out of assets/.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const [what, more] = process.argv.slice(2);

function kip(polykit) {
  const from = path.join(polykit, 'src', 'renderer', 'kip');
  const { version } = JSON.parse(fs.readFileSync(path.join(polykit, 'package.json'), 'utf8'));
  for (const name of ['pixel', 'looks', 'wear', 'faces', 'sprite']) {
    const src = fs.readFileSync(path.join(from, `${name}.js`), 'utf8').replace(/\r\n/g, '\n')
      .replace(/root\.PolyKitKip(\w+) \|\| require\([^)]*\)/g, (_, n) => `root.KipArcadeParts.kip${n}`)
      .replace(/root\.PolyKitKip(\w+) = api;/, (_, n) => `(root.KipArcadeParts = root.KipArcadeParts || {}).kip${n} = api;`)
      .replace(/PolyKitKip(\w+)/g, 'kip$1');
    const head = `// Copied from PolyKit ${version} (src/renderer/kip/${name}.js) by .art/build.js: change it there, then run "node .art/build.js kip".\n`;
    fs.writeFileSync(path.join(ROOT, 'arcade', 'kip', `${name}.js`), head + src);
    console.log(`arcade/kip/${name}.js`);
  }
}

/** What an answer is worth in a study deck, so that it is worth the same in a study game. */
function marks(polykit) {
  const { version } = JSON.parse(fs.readFileSync(path.join(polykit, 'package.json'), 'utf8'));
  const src = fs.readFileSync(path.join(polykit, 'src', 'shared', 'answerCheck.js'), 'utf8').replace(/\r\n/g, '\n')
    .replace('global.PolyKitAnswerCheck = api;', '(global.KipArcadeParts = global.KipArcadeParts || {}).answerCheck = api;');
  if (/global\.PolyKit|require\(/.test(src) || !src.includes('.answerCheck = api;')) throw new Error('answerCheck.js has changed: look at how it hands itself over');
  const head = `// Copied from PolyKit ${version} (src/shared/answerCheck.js) by .art/build.js: change it there, then run "node .art/build.js marks".\n`;
  fs.writeFileSync(path.join(ROOT, 'arcade', 'study', 'answerCheck.js'), head + src);
  console.log('arcade/study/answerCheck.js');
}

function art(pxl, only) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kip-arcade-art-'));
  const args = [path.join(pxl, 'bin', 'pxl.js'), 'build', path.join(__dirname, 'index.px.js'), '--out', out, '--no-preview'];
  const run = spawnSync(process.execPath, only ? [...args, '--only', only] : args, { encoding: 'utf8' });
  if (run.status !== 0 || /\berror\b/.test(run.stdout + run.stderr)) throw new Error(run.stdout + run.stderr);
  let n = 0;
  for (const kind of ['scenes', 'sprites']) {
    const dir = path.join(out, kind);
    for (const file of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
      const at = file.indexOf('_');
      if (!file.endsWith('.png') || file.startsWith('pv_') || at < 1) continue;
      const to = path.join(ROOT, 'assets', file.slice(0, at));
      fs.mkdirSync(to, { recursive: true });
      fs.copyFileSync(path.join(dir, file), path.join(to, file.slice(at + 1)));
      n += 1;
    }
  }
  fs.rmSync(out, { recursive: true, force: true });
  console.log(`${n} pictures in assets/`);
}

/** Reads a PNG of 8 bits a channel into { w, h, px }, four bytes a pixel. */
function readPng(file) {
  const b = fs.readFileSync(file);
  let at = 8;
  let head = null;
  let palette = null;
  let clear = null;
  const data = [];
  while (at < b.length) {
    const n = b.readUInt32BE(at);
    const type = b.toString('latin1', at + 4, at + 8);
    const body = b.subarray(at + 8, at + 8 + n);
    if (type === 'IHDR') head = { w: body.readUInt32BE(0), h: body.readUInt32BE(4), bits: body[8], color: body[9] };
    if (type === 'PLTE') palette = body;
    if (type === 'tRNS') clear = body;
    if (type === 'IDAT') data.push(body);
    at += n + 12;
  }
  const { w, h, bits, color } = head;
  if (bits !== 8) throw new Error(`${file}: ${bits} bits a channel`);
  const each = { 2: 3, 3: 1, 6: 4 }[color];
  const raw = zlib.inflateSync(Buffer.concat(data));
  const line = w * each;
  const flat = Buffer.alloc(line * h);
  for (let y = 0; y < h; y += 1) {
    const kind = raw[y * (line + 1)];
    for (let i = 0; i < line; i += 1) {
      const left = i >= each ? flat[y * line + i - each] : 0;
      const up = y ? flat[(y - 1) * line + i] : 0;
      const corner = y && i >= each ? flat[(y - 1) * line + i - each] : 0;
      const p = left + up - corner;
      const [a, c, d] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - corner)];
      const guess = [0, left, up, (left + up) >> 1, a <= c && a <= d ? left : c <= d ? up : corner][kind];
      flat[y * line + i] = (raw[y * (line + 1) + 1 + i] + guess) & 255;
    }
  }
  const px = Buffer.alloc(w * h * 4, 255);
  for (let i = 0; i < w * h; i += 1) {
    if (color === 3) { const k = flat[i]; palette.copy(px, i * 4, k * 3, k * 3 + 3); if (clear && k < clear.length) px[i * 4 + 3] = clear[k]; } else flat.copy(px, i * 4, i * each, i * each + each);
  }
  return { w, h, px };
}

/** Pixels, four bytes each, as a PNG. */
function writePng(file, { w, h, px }) {
  const chunk = (type, body) => {
    const data = Buffer.concat([Buffer.from(type, 'latin1'), body]);
    const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(body.length);
    sum.writeUInt32BE(zlib.crc32(data));
    return Buffer.concat([size, data, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w);
  head.writeUInt32BE(h, 4);
  head.set([8, 6], 8); // 8 bits a channel, with transparency
  const rows = Array.from({ length: h }, (_, y) => Buffer.concat([Buffer.alloc(1), px.subarray(y * w * 4, (y + 1) * w * 4)]));
  fs.writeFileSync(file, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(Buffer.concat(rows), { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}

/** The addon's icon, each pixel eight times as large, so that it stays sharp wherever it is shown. */
function icon(pxl) {
  const TIMES = 8;
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kip-arcade-icon-'));
  const run = spawnSync(process.execPath, [path.join(pxl, 'bin', 'pxl.js'), 'build', path.join(__dirname, 'icon.px.js'), '--out', out, '--no-preview'], { encoding: 'utf8' });
  if (run.status !== 0 || /\berror\b/.test(run.stdout + run.stderr)) throw new Error(run.stdout + run.stderr);
  const { w, h, px } = readPng(path.join(out, 'sprites', 'icon.png'));
  const big = Buffer.alloc(w * h * 4 * TIMES * TIMES);
  for (let y = 0; y < h * TIMES; y += 1) for (let x = 0; x < w * TIMES; x += 1) {
    const from = (Math.floor(y / TIMES) * w + Math.floor(x / TIMES)) * 4;
    px.copy(big, (y * w * TIMES + x) * 4, from, from + 4);
  }
  writePng(path.join(ROOT, 'logo.png'), { w: w * TIMES, h: h * TIMES, px: big });
  fs.rmSync(out, { recursive: true, force: true });
  console.log(`logo.png, ${w * TIMES} x ${h * TIMES}`);
}

/** What Kiplings are put together from, as rows of keys: their colours come from their genes, so they are no pictures. */
function parts(pxl) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'kip-arcade-parts-'));
  const run = spawnSync(process.execPath, [path.join(pxl, 'bin', 'pxl.js'), 'build', path.join(__dirname, 'kiplingParts.px.js'), '--out', out, '--no-preview'], { encoding: 'utf8' });
  if (run.status !== 0 || /\berror\b/.test(run.stdout + run.stderr)) throw new Error(run.stdout + run.stderr);
  const source = fs.readFileSync(path.join(__dirname, 'kiplingParts.px.js'), 'utf8');
  const keys = new Map([...source.match(/const PART_KEYS = \{([^}]*)\}/)[1].matchAll(/(\w): '#(\w{6})'/g)].map(([, key, hex]) => [hex, key]));
  const found = {};
  for (const file of fs.readdirSync(path.join(out, 'sprites')).sort()) {
    const { w, h, px } = readPng(path.join(out, 'sprites', file));
    const rows = [];
    for (let y = 0; y < h; y += 1) {
      let row = '';
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4;
        const key = keys.get(px.toString('hex', i, i + 3));
        if (px[i + 3] && !key) throw new Error(`${file}: a colour that is not one of the keys at ${x}, ${y}`);
        row += px[i + 3] ? key : '.';
      }
      rows.push(row);
    }
    const [, kind, which] = path.basename(file, '.png').match(/^kl(Body|Coat|Ear|Eye|Tail|Mouth|Foot|Hand|Look|Wide|Say|Back|Top|Flame|Hat|Neck|Loose)(.*)$/);
    if (/^\d+$/.test(which)) (found[kind] ||= [])[Number(which)] = rows;
    else if (which) (found[kind] ||= {})[which] = rows;
    else found[kind] = rows;
  }
  fs.rmSync(out, { recursive: true, force: true });
  const list = (rows) => `[${rows.map((r) => `'${r}'`).join(', ')}]`;
  const text = Object.entries(found).map(([kind, v]) => {
    if (typeof v[0] === 'string') return `    ${kind}: ${list(v)},`;
    if (Array.isArray(v)) return `    ${kind}: [\n${v.map((rows) => `      ${list(rows)},`).join('\n')}\n    ],`;
    return `    ${kind}: {\n${Object.entries(v).map(([k, rows]) => `      ${k}: ${list(rows)},`).join('\n')}\n    },`;
  }).join('\n');
  fs.mkdirSync(path.join(ROOT, 'arcade', 'kiplings'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'arcade', 'kiplings', 'parts.js'), `// Kiplings: what they are put together from, as rows of keys (their meaning: .art/kiplingParts.px.js).
// Written by .art/build.js: do not change it by hand.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const api = { PARTS: {
${text}
  } };
  parts.kiplingParts = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
`);
  console.log(Object.entries(found).map(([kind, v]) => `${kind}: ${typeof v[0] === 'string' ? 1 : Object.keys(v).length}`).join(', '));
}

/** The windows that light up one by one, in a mixed order, and the signs that come on together when a block has its power. */
function lights() {
  const dark = readPng(path.join(ROOT, 'assets', 'bounce', 'city.png'));
  const lit = readPng(path.join(ROOT, 'assets', 'bounce', 'citylit.png'));
  const { w, h } = dark;
  const EDGES = [176, 266, 370, 468, w]; // where one block ends, in the picture
  // The doughnut; the clock; the cinema's name; the wheel and the awning; the mast and the radio's name.
  const SIGNS = [[[118, 18, 48, 38]], [[196, 39, 38, 36]], [[278, 0, 76, 38]], [[386, 2, 70, 61], [398, 63, 46, 5]], [[484, 0, 52, 98], [495, 104, 31, 11]]];
  const differs = (i) => dark.px.readUInt32LE(i * 4) !== lit.px.readUInt32LE(i * 4);
  const inSign = (x, y) => SIGNS.flat().some(([a, b, c, d]) => x >= a && y >= b && x < a + c && y < b + d);
  const seen = new Uint8Array(w * h);
  const blocks = EDGES.map(() => []);
  for (let i = 0; i < w * h; i += 1) {
    if (seen[i] || !differs(i)) continue;
    let [x0, x1, y0, y1, n] = [w, 0, h, 0, 0];
    const todo = [i];
    seen[i] = 1;
    while (todo.length) {
      const k = todo.pop();
      const [x, y] = [k % w, Math.floor(k / w)];
      n += 1;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const j = b * w + a;
        if (a >= 0 && b >= 0 && a < w && b < h && !seen[j] && differs(j)) { seen[j] = 1; todo.push(j); }
      }
    }
    const [bw, bh] = [x1 - x0 + 1, y1 - y0 + 1];
    if (n < 6 || n < bw * bh * 0.7 || inSign((x0 + x1) / 2, (y0 + y1) / 2)) continue; // a sign's glow
    blocks[EDGES.findIndex((e) => (x0 + x1) / 2 < e)].push([x0, y0, bw, bh]);
  }
  // Mixed, so that power comes back all over a block and not from one corner.
  let seed = 7;
  const rng = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (const list of blocks) for (let i = list.length - 1; i > 0; i -= 1) { const k = Math.floor(rng() * (i + 1)); [list[i], list[k]] = [list[k], list[i]]; }
  const text = blocks.map((list, i) => `    { windows: ${JSON.stringify(list)}, signs: ${JSON.stringify(SIGNS[i])} }`).join(',\n');
  fs.mkdirSync(path.join(ROOT, 'arcade', 'study'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'arcade', 'study', 'cityLights.js'), `// Bounce Back: what lights up in each city block, as [x, y, w, h] in assets/bounce/city.png and citylit.png.
// Written by .art/build.js from the two pictures: do not change it by hand.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const api = { CITY_LIGHTS: [
${text},
  ] };
  parts.cityLights = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
`);
  console.log(blocks.map((l, i) => `block ${i + 1}: ${l.length} windows`).join('\n'));
}

const polykit = () => path.resolve(more || path.join(ROOT, '..', 'polykit'));
if (what === 'kip') kip(polykit());
else if (what === 'marks') marks(polykit());
else if (what === 'lights') lights();
else if (what === 'parts') parts(path.resolve(more));
else if (what === 'icon') icon(path.resolve(more));
else if (what) { art(path.resolve(what), more); if (!more || /city/.test(more)) lights(); }
else console.log('node .art/build.js <claude-pxl folder> [names]  |  node .art/build.js kip|marks [PolyKit folder]  |  node .art/build.js parts|icon <claude-pxl folder>  |  node .art/build.js lights');
