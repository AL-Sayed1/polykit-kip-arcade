// Kip's Break Arcade addon, main process: hands the arcade its music and the names of the Study Hub's decks, and once the
// full-screen choice an older PolyKit kept in its own settings (arcade_fullscreen, 3.0.4 and older), which is then removed
// from there.
const fs = require('node:fs/promises');
const path = require('node:path');

exports.activate = (api) => {
  // A page cannot read an addon's files, so a recording goes over as base64: the bytes the arcade decodes and loops.
  api.ipc.handle('music:track', async (name) => {
    if (!/^[a-z]+(_[a-z]+)*$/.test(name)) throw new Error('No such recording');
    return fs.readFile(path.join(api.dir, 'music', `${name}.ogg`), 'base64');
  });

  // The Study Hub's decks, for the board where the cards of a study game are chosen.
  api.ipc.handle('study:decks', () => api.study.decks().map(({ id, title, courseCode, priority, cardCount, dueCount, newCount, learningCount }) => ({ id, title, courseCode, priority, cardCount, dueCount, newCount, learningCount })));

  api.ipc.handle('legacy:fullScreen', () => {
    const value = api.store.legacyConfig('arcade_fullscreen');
    if (value !== null && value !== undefined) api.store.clearLegacyConfig(['arcade_fullscreen']);
    return typeof value === 'boolean' ? value : null;
  });
};
