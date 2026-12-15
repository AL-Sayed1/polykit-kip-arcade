// Kip's Break Arcade addon, main process: hands over the full-screen choice an older PolyKit kept in its own settings
// (arcade_fullscreen, 3.0.4 and older) and then removes it from there.
exports.activate = (api) => {
  api.ipc.handle('legacy:fullScreen', () => {
    const value = api.store.legacyConfig('arcade_fullscreen');
    if (value !== null && value !== undefined) api.store.clearLegacyConfig(['arcade_fullscreen']);
    return typeof value === 'boolean' ? value : null;
  });
};
