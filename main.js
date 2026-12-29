// Kip's Break Arcade addon, main process: hands the arcade its music and the names of the Study Hub's decks, keeps the
// Kiplings' file, and hands over once the full-screen choice an older PolyKit kept in its own settings (arcade_fullscreen,
// 3.0.4 and older), which is then removed from there.
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

const FILE = 'kiplings.json';
const BEFORE = 'kiplings.before.json'; // as it was before this session wrote for the first time
const MOST = 6 * 1024 * 1024;
const HOLD_MS = 1500; // how long an open burrow has to answer

/**
 * The Kiplings' file. This is the only place that writes it. One window plays at a time: whoever opened the burrow last
 * holds it, and the window that held it before is told, stops, and has everything saved it did until then.
 */
function kiplings(api) {
  let holder = null;
  let kept = false;
  const isBurrow = (o) => Boolean(o && typeof o === 'object' && Array.isArray(o.kips) && (o.kips.length || o.eggs?.length)); // a new one has two eggs and nobody else
  const read = () => { const now = api.data.readJson(FILE, null); if (isBurrow(now)) return now; const old = api.data.readJson(BEFORE, null); return isBurrow(old) ? old : null; };
  const names = (win) => (win && !win.isDestroyed?.() ? [win] : []);

  // The same player's other computers (PolyKit 4.4): `me` is a short word for this one, for ids that no other one gives.
  const word = () => { const old = api.cache?.readJson('me.json', null); if (typeof old === 'string' && /^[a-z]{4}$/.test(old)) return old; const made = Array.from(randomBytes(4), (b) => String.fromCharCode(97 + (b % 26))).join(''); return api.cache?.writeJson('me.json', made) ? made : ''; };

  api.ipc.handle('kiplings:peek', () => read());
  api.ipc.handle('kiplings:open', async (token) => {
    await api.data.newest?.(); // what was played on another computer comes first; without internet it goes on in a moment
    holder = String(token);
    api.emit('kiplings:holder', { token: holder });
    return { save: read(), me: word() };
  });
  api.ipc.handle('kiplings:close', (token) => { if (String(token) === holder) holder = null; return { success: true }; });
  api.ipc.handle('kiplings:save', (token, save) => {
    if (String(token) !== holder) return { success: false, taken: true };
    if (!isBurrow(save) || JSON.stringify(save).length > MOST) return { success: false, message: 'This is no burrow' };
    if (!kept) { kept = true; const now = api.data.readJson(FILE, null); if (isBurrow(now)) api.data.writeJson(BEFORE, now); }
    const done = api.data.writeJson(FILE, save);
    api.emit('kiplings:saved', {});
    return { success: done };
  });
  // What was played on another computer meanwhile (join.js made it one with this). An open burrow is asked first: it saves
  // what it has, holds still and reads the file again, or says that now is a bad moment.
  let answer = null;
  api.ipc.handle('kiplings:held', (token, ok) => { if (String(token) === holder) answer?.(ok === true); return { success: true }; });
  api.data.onArrive?.(async ({ files }) => {
    if (!files.includes(FILE)) return undefined;
    const token = holder;
    if (token) {
      let timer = null;
      const said = await new Promise((resolve) => { answer = resolve; timer = setTimeout(() => resolve(null), HOLD_MS); api.emit('kiplings:hold', { token }); });
      clearTimeout(timer);
      answer = null;
      if (said === false) return false;
      if (said === null && holder === token) holder = null; // its window is gone
    }
    return () => { if (holder) api.emit('kiplings:arrived', { token: holder, save: read() }); api.emit('kiplings:saved', {}); };
  });
  // A copy the player keeps, and one that comes back.
  api.ipc.handle('kiplings:export', async (save) => {
    if (!isBurrow(save)) return { success: false, message: 'Nothing to save yet' };
    const { dialog, BrowserWindow } = api.electron;
    const { canceled, filePath } = await dialog.showSaveDialog(...names(BrowserWindow.getFocusedWindow?.()), { title: 'Save My Kiplings', defaultPath: 'My Kiplings.json', filters: [{ name: 'Kiplings', extensions: ['json'] }] });
    if (canceled || !filePath) return { success: false, canceled: true };
    await fs.writeFile(filePath, JSON.stringify({ kind: 'kip-arcade-kiplings', save }), 'utf8');
    return { success: true, name: path.basename(filePath) };
  });
  api.ipc.handle('kiplings:import', async () => {
    const { dialog, BrowserWindow } = api.electron;
    const { canceled, filePaths } = await dialog.showOpenDialog(...names(BrowserWindow.getFocusedWindow?.()), { title: 'Load Kiplings', properties: ['openFile'], filters: [{ name: 'Kiplings', extensions: ['json'] }] });
    if (canceled || !filePaths?.[0]) return { success: false, canceled: true };
    try {
      if ((await fs.stat(filePaths[0])).size > MOST) throw new Error('too large');
      const file = JSON.parse(await fs.readFile(filePaths[0], 'utf8'));
      if (file?.kind !== 'kip-arcade-kiplings' || !isBurrow(file.save)) throw new Error('no burrow');
      return { success: true, save: file.save };
    } catch { return { success: false, message: 'There are no Kiplings in this file' }; }
  });
}

exports.activate = (api) => {
  // A page cannot read an addon's files, so a recording goes over as base64: the bytes the arcade decodes and loops.
  api.ipc.handle('music:track', async (name) => {
    if (!/^[a-z]+(_[a-z]+)*$/.test(name)) throw new Error('No such recording');
    return fs.readFile(path.join(api.dir, 'music', `${name}.ogg`), 'base64');
  });

  // The Study Hub's decks, for the board where the cards of a study game are chosen.
  api.ipc.handle('study:decks', () => api.study.decks().map(({ id, title, courseCode, priority, cardCount, dueCount, newCount, learningCount }) => ({ id, title, courseCode, priority, cardCount, dueCount, newCount, learningCount })));

  kiplings(api);

  api.ipc.handle('legacy:fullScreen', () => {
    const value = api.store.legacyConfig('arcade_fullscreen');
    if (value !== null && value !== undefined) api.store.clearLegacyConfig(['arcade_fullscreen']);
    return typeof value === 'boolean' ? value : null;
  });
};

// PolyKit takes back everything activate() added, so nothing is left to stop here. Having this tells PolyKit 4.4 that the
// addon can be updated, switched off or removed while PolyKit is open.
exports.deactivate = () => {};
