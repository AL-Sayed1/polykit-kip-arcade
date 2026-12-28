// Kiplings: the mouse, in the game's own pixels. An arrow, a finger over what can be pressed, a mark where something is
// typed, a cross over a picture that is aimed at, and an open or closed hand over what can be dragged. In a room and at
// Home the hand is painted into the picture instead (base.js), because there it strokes and lifts.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { pic } = parts.images;
  const SIZE = 15;
  // which picture, which cell of it, and the pixel that points
  const SHAPES = {
    arrow: ['cursors', 0, 1, 1], finger: ['cursors', 1, 5, 1], press: ['cursors', 2, 5, 1], text: ['cursors', 3, 7, 7], cross: ['cursors', 4, 7, 7],
    open: ['hand', 0, 6, 4], held: ['hand', 2, 6, 4],
  };
  const TYPED = 'textarea, input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"])';
  const PRESSED = 'button, a[href], select, label, summary, input, [role="button"], [role="option"]';

  /** The shape over a part of the page, or null over the picture itself, where the game knows better. */
  function over(el) {
    const at = (list) => el?.closest?.(list);
    if (at(TYPED)) return at(TYPED).disabled ? 'arrow' : 'text';
    if (at('.is-aimed')) return 'cross';
    if (at('[draggable="true"]')) return 'open';
    const one = at(PRESSED);
    if (one) return one.disabled ? 'arrow' : 'finger';
    return at('.kip-arcade-question') ? 'arrow' : null;
  }

  function createMouse(screen) {
    const el = root.document.createElement('canvas');
    Object.assign(el, { className: 'kip-arcade-mouse', width: SIZE, height: SIZE });
    el.setAttribute('aria-hidden', 'true');
    const x = screen.canDraw ? el.getContext('2d') : null;
    let at = null; // where it is in the view, and on the page
    let down = false;
    let under = null;
    let tip = [0, 0];
    let shown = '';
    const place = () => { if (at) el.style.transform = `translate(${at.x - tip[0] * screen.s}px, ${at.y - tip[1] * screen.s}px)`; };
    const track = (e) => {
      if (e.pointerType === 'touch') { at = null; return; }
      const r = screen.view.getBoundingClientRect();
      at = { x: e.clientX - r.left, y: e.clientY - r.top, px: e.clientX, py: e.clientY };
      under = e.target;
      down = e.type !== 'pointerup' && Boolean(e.buttons);
      place();
    };
    const gone = () => { at = null; };
    for (const type of ['pointermove', 'pointerdown', 'pointerup']) screen.view.addEventListener(type, track, true);
    for (const type of ['pointerleave', 'dragstart']) screen.view.addEventListener(type, gone); // while the page drags something, the system shows it
    const kind = () => over(under);
    return {
      /** Whether the mouse is on a button or a card, and not on the picture. */
      get busy() { return at !== null && kind() !== null; },
      get shape() { return shown.split('|')[0] || null; },
      /** Once a frame. on: Kiplings is on the screen; point: the game says that a click does something here. */
      show(on, point = false) {
        const ready = Boolean(on && x && pic('kiplings/cursors') && pic('kiplings/hand'));
        screen.view.classList.toggle('kip-arcade-has-mouse', ready);
        el.hidden = !ready || at === null;
        if (el.hidden) { shown = ''; return; }
        if (!el.parentNode) screen.view.appendChild(el);
        if (!under?.isConnected || !down) under = root.document.elementFromPoint?.(at.px, at.py) || under; // buttons come and go under a mouse that rests
        const what = kind() || (point ? 'finger' : 'arrow');
        const shape = down && what === 'finger' ? 'press' : down && what === 'open' ? 'held' : what;
        const now = `${shape}|${screen.s}`;
        if (now === shown) return;
        shown = now;
        const [name, i, tx, ty] = SHAPES[shape];
        tip = [tx, ty];
        x.clearRect(0, 0, SIZE, SIZE);
        x.drawImage(pic(`kiplings/${name}`), i * SIZE, 0, SIZE, SIZE, 0, 0, SIZE, SIZE);
        place();
      },
    };
  }

  const api = { createMouse, over, SHAPES };
  parts.kiplingMouse = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
