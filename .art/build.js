// Builds the arcade's art and refreshes its copy of Kip.
//
//   node .art/build.js <claude-pxl folder> [names]   draws .art/index.px.js and puts every picture in assets/
//   node .art/build.js kip [PolyKit folder]          copies Kip's drawing code out of PolyKit into arcade/kip/
//
// claude-pxl: https://github.com/crsolver/claude-pxl. A picture called `title_planets_sky` becomes
// assets/title/planets_sky.png. Names starting with pv_ are contact sheets and stay out of assets/.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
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

if (what === 'kip') kip(path.resolve(more || path.join(ROOT, '..', 'polykit')));
else if (what) art(path.resolve(what), more);
else console.log('node .art/build.js <claude-pxl folder> [names]  |  node .art/build.js kip [PolyKit folder]');
