// Kip Break Arcade: the screen every menu and game is drawn on. It works in whole pixels: at least 480 x 270 of them,
// more when the window is wider or taller, scaled up to fill it. The buttons are real ones, laid over the picture
// where the letters are painted, so the keyboard and screen readers find them.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { G, canvas } = parts.kipPixel;

  const MIN_W = 480;
  const MIN_H = 270;
  const MAX_W = 640;
  const MAX_H = 360;
  const LONGEST_STEP = 50; // ms: a stalled window never makes a game jump

  /** How many pixels the picture gets in a box of cw x ch, and how large each one is. */
  function fit(cw, ch) {
    const s = Math.max(0.5, Math.min(cw / MIN_W, ch / MIN_H));
    return { s, W: Math.min(MAX_W, Math.round(cw / s)), H: Math.min(MAX_H, Math.round(ch / s)) };
  }

  /** onFrame(dt) runs every frame; onKey(type, event) and onPointer(type, x, y, event) get what the buttons do not take. */
  // A button that appears under a pointer nobody moved must not take the focus from the one the menu starts on. So the
  // pointer is known before a screen opens, and from one screen to the next.
  const mouse = { at: null, moved: false };
  const spot = (e) => (Number.isFinite(e.clientX) ? `${e.clientX},${e.clientY}` : null);
  root.addEventListener?.('pointermove', (e) => { const at = spot(e); mouse.moved = mouse.at !== null && at !== mouse.at; mouse.at = at; }, true);
  const resting = (e) => { const at = spot(e); return at !== null && (mouse.at === null || (at === mouse.at && !(e.type === 'pointermove' && mouse.moved))); };

  function createScreen({ host, className = '', onFrame, onKey, onPointer }) {
    host.innerHTML = `
      <div class="kip-arcade-crt-shell ${className}">
        <div class="kip-arcade-screen" id="kip-arcade-screen">
          <canvas class="kip-arcade-canvas" aria-hidden="true"></canvas>
          <div class="kip-arcade-ui" id="kip-arcade-ui"></div>
        </div>
        <div class="kip-arcade-live" id="kip-arcade-live" role="status"></div>
      </div>`;
    const shell = host.querySelector('.kip-arcade-crt-shell');
    const view = host.querySelector('.kip-arcade-screen');
    const out = host.querySelector('.kip-arcade-canvas');
    const ui = host.querySelector('.kip-arcade-ui');
    const live = host.querySelector('.kip-arcade-live');
    const outCtx = out.getContext?.('2d') || null;
    const buffer = outCtx ? canvas(MIN_W, MIN_H) : null;
    const g = buffer ? new G(buffer.getContext('2d')) : null;

    const self = {
      W: MIN_W, H: MIN_H, s: 1, g, canDraw: Boolean(g), shell, view, ui,
      hot: null, // the id of the button the mouse or the keyboard is on
      pointer: { x: MIN_W / 2, y: MIN_H / 2, inside: false },
    };
    let items = [];
    let raf = 0;
    let last = 0;
    let gone = false;

    function layout() {
      const box = shell.getBoundingClientRect?.() || {};
      const cw = shell.clientWidth || box.width || MIN_W;
      const ch = shell.clientHeight || box.height || MIN_H;
      const next = fit(cw, ch);
      Object.assign(self, next);
      if (buffer) {
        const k = Math.max(1, Math.ceil(next.s * (root.devicePixelRatio || 1)));
        if (buffer.width !== next.W || buffer.height !== next.H) { buffer.width = next.W; buffer.height = next.H; }
        g.x.imageSmoothingEnabled = false; // a canvas forgets this when it is resized
        if (out.width !== next.W * k || out.height !== next.H * k) { out.width = next.W * k; out.height = next.H * k; }
      }
      view.style.setProperty('--u', `${next.s}px`);
      view.style.width = `${Math.round(next.W * next.s)}px`;
      view.style.height = `${Math.round(next.H * next.s)}px`;
      // In the middle, but on whole pixels of the display: what lies on the picture stays sharp too.
      Object.assign(view.style, { left: '0px', top: '0px' });
      const d = root.devicePixelRatio || 1;
      const r = view.getBoundingClientRect?.() || { left: 0, top: 0 };
      Object.assign(view.style, { left: `${Math.round(r.left * d) / d - r.left}px`, top: `${Math.round(r.top * d) / d - r.top}px` });
      place();
    }

    function place() {
      for (const it of items) {
        const at = typeof it.at === 'function' ? it.at(self) : it;
        Object.assign(it, { x: at.x, y: at.y, w: at.w, h: at.h });
        const st = it.el.style;
        st.left = `${it.x * self.s}px`;
        st.top = `${it.y * self.s}px`;
        st.width = `${it.w * self.s}px`;
        st.height = `${it.h * self.s}px`;
      }
    }

    /**
     * Puts buttons on the screen. Each: { id, label, at(screen) -> { x, y, w, h }, onClick(event, xInside), data, group, disabled }.
     * `field`: a text field instead, { value, holder, onInput(text) }; it stays the same element, so typing goes on.
     * `group` names a wrapper with that id, hidden and shown with showGroup. focus: the id to start on.
     */
    const fields = new Map();
    function field(it) {
      let el = fields.get(it.id);
      if (!el) {
        el = root.document.createElement('input');
        el.type = 'text';
        el.className = 'kip-arcade-field';
        el.id = it.id;
        el.autocomplete = 'off';
        el.spellcheck = false;
        el.maxLength = 60;
        el.addEventListener('focus', () => { self.hot = it.id; });
        el.addEventListener('blur', () => { if (self.hot === it.id) self.hot = null; });
        el.addEventListener('input', () => it.field.onInput(el.value));
        el.addEventListener('pointerdown', (e) => e.stopPropagation?.());
        fields.set(it.id, el);
      }
      el.setAttribute('aria-label', it.label);
      el.placeholder = it.field.holder || '';
      if (el.value !== it.field.value) el.value = it.field.value;
      return el;
    }
    const typing = () => [...fields.values()].some((el) => el === root.document.activeElement);

    function setButtons(list, { focus = null } = {}) {
      for (const id of [...fields.keys()]) if (!list.some((it) => it.field && it.id === id)) { fields.get(id).remove(); fields.delete(id); }
      for (const n of [...ui.children]) if (![...fields.values()].includes(n)) n.remove();
      self.hot = null;
      const groups = new Map();
      items = list.map((it) => {
        if (it.field) { const el = field(it); if (el.parentNode !== ui) ui.appendChild(el); return { ...it, el }; }
        const el = root.document.createElement('button');
        el.type = 'button';
        el.className = 'kip-arcade-hit';
        el.id = it.id;
        el.textContent = it.label;
        if (it.disabled) el.disabled = true;
        for (const [k, v] of Object.entries(it.data || {})) el.dataset[k] = v;
        const over = (e) => { if (it.disabled || self.hot === it.id || resting(e)) return; if (sheetOpen() || typing()) { self.hot = it.id; it.onHot?.(); } else el.focus?.({ preventScroll: true }); };
        el.addEventListener('pointerenter', over);
        el.addEventListener('pointermove', over);
        el.addEventListener('pointerleave', () => { if (self.hot === it.id && (sheetOpen() || typing())) self.hot = typing() ? root.document.activeElement.id : null; });
        el.addEventListener('focus', () => { self.hot = it.id; it.onHot?.(); });
        el.addEventListener('blur', () => { if (self.hot === it.id) self.hot = null; });
        el.addEventListener('click', (e) => { e.stopPropagation?.(); it.onClick?.(e, e.detail ? at(e).x - it.x : null); });
        let parent = ui;
        if (it.group) {
          parent = groups.get(it.group);
          if (!parent) {
            parent = root.document.createElement('div');
            parent.id = it.group;
            parent.className = 'kip-arcade-ui-group';
            ui.appendChild(parent);
            groups.set(it.group, parent);
          }
        }
        parent.appendChild(el);
        return { ...it, el };
      });
      place();
      if (focus) focusOn(focus);
    }

    const button = (id) => items.find((it) => it.id === id) || null;
    function focusOn(id) { button(id)?.el.focus?.({ preventScroll: true }); if (button(id)) self.hot = id; }
    function relabel(id, label) { const it = button(id); if (it) { it.label = label; it.el.textContent = label; } }

    /** Moves along the buttons that can be used now (dx, dy: -1, 0 or 1), picking the nearest one that way. */
    function step(dx, dy) {
      const usable = items.filter((it) => !it.disabled && !it.el.closest?.('.hidden') && !it.el.classList.contains('hidden'));
      if (!usable.length) return;
      const from = usable.find((it) => it.id === self.hot);
      if (!from) { focusOn(usable[0].id); return; }
      const mid = (it) => [it.x + it.w / 2, it.y + it.h / 2];
      const [fx, fy] = mid(from);
      let best = null;
      let far = null;
      for (const it of usable) {
        if (it === from) continue;
        const [x, y] = mid(it);
        const along = (x - fx) * dx + (y - fy) * dy;
        const aside = Math.abs((x - fx) * dy) + Math.abs((y - fy) * dx);
        if (aside > 60 && dy) continue;
        if (along > 1 && (!best || along + aside * 2 < best.cost)) best = { it, cost: along + aside * 2 };
        if (along < -1 && (!far || along - aside * 2 < far.cost)) far = { it, cost: along - aside * 2 };
      }
      const to = best || far; // past the last one it starts over
      if (to) focusOn(to.it.id);
    }

    function at(e) {
      const r = view.getBoundingClientRect?.() || { left: 0, top: 0 };
      return { x: ((e.clientX || 0) - r.left) / self.s, y: ((e.clientY || 0) - r.top) / self.s };
    }
    // A question sheet (study/sheet.js) is an ordinary part of the page over the picture: what happens in it is not the game's.
    const SHEET = '.kip-arcade-question';
    const sheetOpen = () => Boolean(view.querySelector?.(`${SHEET}:not([hidden])`));
    const inSheet = (e) => Boolean(e.target?.closest?.(SHEET));
    const pointer = (type) => (e) => {
      const p = at(e);
      Object.assign(self.pointer, p, { inside: type !== 'leave' });
      if (e.target?.closest?.('.kip-arcade-hit, .kip-arcade-field') && type !== 'move') return;
      if (inSheet(e) && type !== 'move') return;
      onPointer?.(type, p.x, p.y, e);
    };
    view.addEventListener('pointermove', pointer('move'));
    view.addEventListener('pointerdown', pointer('down'));
    view.addEventListener('pointerleave', pointer('leave'));
    const onUp = pointer('up');
    // A dialog that a question opened over the arcade (a picture seen large) has the keys to itself, Esc too.
    const dialogOpen = () => sheetOpen() && [...root.document.querySelectorAll('[aria-modal="true"]')].some((n) => !n.contains(view) && n.getClientRects().length);
    const onDown = (e) => { if (!dialogOpen() && (!inSheet(e) || e.key === 'Escape')) onKey?.('down', e); };
    const onRelease = (e) => { if (!inSheet(e)) onKey?.('up', e); };
    root.addEventListener?.('pointerup', onUp);
    root.addEventListener?.('keydown', onDown, true);
    root.addEventListener?.('keyup', onRelease, true);

    const watcher = typeof root.ResizeObserver === 'function' ? new root.ResizeObserver(() => layout()) : null;
    watcher?.observe(shell);

    function present() {
      if (!g) return;
      outCtx.imageSmoothingEnabled = false;
      outCtx.drawImage(buffer, 0, 0, out.width, out.height);
    }

    function frame(now) {
      if (gone) return;
      const dt = last ? Math.min(LONGEST_STEP, Math.max(0, now - last)) : 16;
      last = now;
      raf = root.requestAnimationFrame(frame); // asked for first: a frame that goes wrong must not be the last one
      try { onFrame?.(dt); present(); } catch (err) { failed(err); }
    }
    let told = '';
    /** What a frame changed about the brush is put back, and each fault is reported once. */
    function failed(err) {
      g?.x.setTransform?.(1, 0, 0, 1, 0, 0);
      if (g) { g.x.globalAlpha = 1; g.x.globalCompositeOperation = 'source-over'; }
      if (String(err?.message) === told) return;
      told = String(err?.message);
      if (!root.reportError) throw err;
      root.reportError(err);
    }

    function destroy() {
      if (gone) return;
      gone = true;
      root.cancelAnimationFrame?.(raf);
      watcher?.disconnect();
      root.removeEventListener?.('pointerup', onUp);
      root.removeEventListener?.('keydown', onDown, true);
      root.removeEventListener?.('keyup', onRelease, true);
      host.replaceChildren();
    }

    /** The arcade opens with a small movement, in which nothing lies on whole pixels: it is laid out again when that is over. */
    function settle() {
      const moving = (root.document.getAnimations?.() || []).filter((a) => a.effect?.target !== view && a.effect?.target?.contains?.(view));
      if (moving.length) Promise.allSettled(moving.map((a) => a.finished)).then(() => { if (!gone) layout(); });
    }

    layout();
    settle();
    raf = root.requestAnimationFrame?.(frame) || 0;

    return Object.assign(self, {
      layout, setButtons, button, focusOn, relabel, step, destroy,
      showGroup: (id, on) => ui.querySelector(`#${id}`)?.classList.toggle('hidden', !on),
      announce: (text) => { live.textContent = text; },
      setFrame: (name) => { shell.className = `kip-arcade-crt-shell is-flair-${name}`; },
    });
  }

  const api = { createScreen, fitScreen: fit };
  parts.screen = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
