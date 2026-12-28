// Kip Break Arcade: the pictures. Each one is asked for once, and drawing before it has arrived draws nothing.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const base = () => parts.assetBase || 'polykit-addon://kip-arcade/assets';

  const TITLE = {
    planet_jam: ['title/planets_sky', 'title/planets_jar', 'title/planets_near', 'title/planets_saucer', 'planets/faces', 'logo/planets'],
    overdue: ['title/books_sky', 'title/books_tower', 'title/books_near', 'logo/books'],
    signal_untangle: ['title/signal_sky', 'title/signal_heap', 'title/signal_near', 'logo/signal'],
    late_lecture: ['title/lecture_sky', 'title/lecture_hill', 'title/lecture_near', 'logo/lecture'],
    lofi_tapper: ['title/lofi_sky', 'title/lofi_tower', 'title/lofi_near', 'logo/lofi'],
    bounce_back: ['title/bounce_sky', 'title/bounce_tower', 'title/bounce_near', 'title/bounce_wires', 'title/bounce_horn', 'bounce/city', 'bounce/citylit', 'bounce/large', 'bounce/spark', 'logo/bounce'],
    kiplings: ['kiplings/wall', 'kiplings/ground', 'cabinet/kiplings', 'logo/kiplings', 'title/shelf'],
  };

  const images = new Map();
  function load(name) {
    let entry = images.get(name);
    if (entry) return entry;
    entry = { img: null, ok: false, ready: Promise.resolve(false) };
    images.set(name, entry);
    if (typeof root.Image !== 'function') return entry;
    const img = new root.Image();
    entry.img = img;
    entry.ready = new Promise((done) => {
      img.onload = () => { entry.ok = true; done(true); };
      img.onerror = () => done(false);
    });
    img.src = `${base()}/${name}.png`;
    return entry;
  }

  /** The picture once it is here, else null. */
  const pic = (name) => { const e = load(name); return e.ok ? e.img : null; };
  const want = (names) => Promise.all(names.map((n) => load(n).ready));

  const api = { TITLE, pic, want };
  parts.images = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
