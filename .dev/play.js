'use strict';
// Starts PolyKit with this addon and made-up decks in a folder of its own, so the arcade can be tried without going near
// anybody's real notes, decks or settings.
//
//   node .dev/play.js              start it (what was played before is still there)
//   node .dev/play.js --fresh      start it from nothing
//   node .dev/play.js --polykit <folder>   PolyKit's own folder, when it is not beside this one
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');
const { decks, shelf } = require('./decks');

const ROOT = path.join(__dirname, '..');
const HOME = path.join(os.tmpdir(), 'kip-arcade-try');
const LEAVE_OUT = new Set(['dist', 'test', 'node_modules']);

/** Everything that belongs in the addon's file: hidden folders and the tests stay out, as in a release. */
function files(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith('.') || (dir === base && LEAVE_OUT.has(e.name))) return [];
    const at = path.join(dir, e.name);
    return e.isDirectory() ? files(at, base) : [path.relative(base, at).split(path.sep).join('/')];
  });
}

/**
 * The addon's file. A PolyKit that is not released yet still carries the number of the one before, so an addon that asks for
 * the next one would be refused: here it asks for the one that is started.
 */
function pack(buildPackage, folder, version) {
  const made = buildPackage(folder, { include: files(folder) });
  const file = JSON.parse(zlib.gunzipSync(made));
  const least = /^>=(\d+)\.(\d+)\.(\d+)$/.exec(file.manifest.polykit || '');
  const has = version.split('.').map(Number);
  const by = least ? least.slice(1).map((n, i) => Number(n) - has[i]).find((d) => d !== 0) || 0 : 0;
  if (by <= 0) return made;
  file.manifest.polykit = `>=${version}`;
  return zlib.gzipSync(JSON.stringify(file));
}

/** Makes the folder PolyKit is to use and puts the decks and the addons in it. Returns the environment it needs. */
function prepare({ polykit, home = HOME, fresh = false, addons = [] } = {}) {
  const dataDir = path.join(home, 'data');
  // PolyKit's own code reads these as soon as it is loaded, so they come before anything of PolyKit's.
  const env = { POLYKIT_DATA_DIR: dataDir, POLYKIT_CONFIG_PATH: path.join(dataDir, 'config.json'), POLYKIT_ELECTRON_USER_DATA: path.join(home, 'electron') };
  Object.assign(process.env, env);
  if (fresh) fs.rmSync(home, { recursive: true, force: true });
  fs.mkdirSync(path.join(dataDir, 'addons', '.staged'), { recursive: true });

  const { StudyDeckStore } = require(path.join(polykit, 'src', 'services', 'studyDeckStore'));
  const { buildPackage } = require(path.join(polykit, 'src', 'services', 'addonPackage'));
  const { version } = JSON.parse(fs.readFileSync(path.join(polykit, 'package.json'), 'utf8'));
  const store = new StudyDeckStore({ dataDir });
  const there = new Set(store.listDecks().map((d) => d.title));
  for (const deck of [...decks(), ...shelf()]) if (!there.has(deck.title)) store.createDeck(deck);
  for (const folder of [ROOT, ...addons]) {
    const { id } = JSON.parse(fs.readFileSync(path.join(folder, 'addon.json'), 'utf8'));
    fs.writeFileSync(path.join(dataDir, 'addons', '.staged', `${id}.pkaddon`), pack(buildPackage, folder, version));
  }
  return { env, dataDir, store };
}

module.exports = { prepare, files };

if (require.main === module) {
  const args = process.argv.slice(2);
  const named = args.indexOf('--polykit');
  const polykit = path.resolve(named >= 0 ? args[named + 1] : path.join(ROOT, '..', 'polykit'));
  if (!fs.existsSync(path.join(polykit, 'src', 'main', 'main.js'))) throw new Error(`There is no PolyKit in ${polykit}. Name its folder: node .dev/play.js --polykit <folder>`);
  // Question types from other addons, when their folders are here too: the games ask those cards as well.
  const packs = path.join(ROOT, '..', 'polykit-subject-packs', 'coderunner');
  const { env } = prepare({ polykit, fresh: args.includes('--fresh'), addons: fs.existsSync(packs) ? [packs] : [] });
  const inherited = { ...process.env, ...env };
  delete inherited.ELECTRON_RUN_AS_NODE; // some terminals set it, and Electron would start as plain Node
  const electron = require(path.join(polykit, 'node_modules', 'electron'));
  console.log(`PolyKit is starting with made-up decks from ${path.dirname(env.POLYKIT_DATA_DIR)}.\nOpen Study Hub, then Study Games.`);
  const began = Date.now();
  spawn(electron, [polykit], { cwd: polykit, env: inherited, stdio: 'inherit' }).on('exit', (code) => {
    if (Date.now() - began < 6000) console.log('This PolyKit was open already. Close its window and start again to get the newest version of the addon.');
    process.exit(code || 0);
  });
}
