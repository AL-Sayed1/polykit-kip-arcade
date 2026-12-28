// What stands on a Study Hub card, ready to be put on a page: its words, its pictures and the numbers of a card that
// draws new ones each time. Formatted text is built again from a short list of plain tags without any attribute, so
// nothing a card carries can do more than be read.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const KEEP = new Set(['P', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'SUB', 'SUP', 'CODE', 'PRE', 'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'BLOCKQUOTE']);
  const HEADINGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'H6']);
  const LEAVE = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'META', 'LINK', 'BASE', 'TEMPLATE', 'SVG', 'MATH', 'HEAD', 'TITLE', 'AUDIO', 'VIDEO']);
  const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp', svg: 'image/svg+xml' };

  const el = (tag, className, text) => { const n = root.document.createElement(tag); if (className) n.className = className; if (text !== undefined) n.textContent = text; return n; };

  /** Puts the numbers a card has drawn in place of {name}. */
  function withNumbers(text, vars) {
    if (!vars) return String(text ?? '');
    const byName = new Map(Object.entries(vars).map(([k, v]) => [k.toLowerCase(), v]));
    return String(text ?? '').replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (all, name) => (byName.has(name.toLowerCase()) ? String(byName.get(name.toLowerCase())) : all));
  }

  /** New numbers for a card that has variables, and the answer that goes with them. null for any other card. */
  function drawNumbers(card, rng = Math.random) {
    if (!card.variables?.length) return null;
    const vars = {};
    for (const v of card.variables) {
      const name = String(v?.name || '').replace(/^\{|\}$/g, '').trim();
      if (!name) continue;
      const min = Number.isFinite(Number(v.min)) ? Number(v.min) : 1;
      const max = Number.isFinite(Number(v.max)) ? Number(v.max) : Math.max(min + 9, 10);
      const decimals = Math.max(0, Math.min(6, Number(v.decimals ?? 0)));
      vars[name] = Number((min + rng() * Math.max(0.0001, max - min)).toFixed(decimals));
    }
    return {
      vars, unit: card.unit || '',
      expected: card.formula ? parts.answerCheck.evaluateFormula(card.formula, vars) : Number(card.numericAnswer),
      tolerance: Number.isFinite(Number(card.tolerance)) ? Math.abs(Number(card.tolerance)) : 0.01,
    };
  }

  /** read(ref) gives a deck's picture as { ext, bytes }, or null (api.attachments.read). */
  function createCardText({ read = async () => null } = {}) {
    const urls = new Map(); // ref -> a promise of an address the page can show
    const made = [];

    /** The address of a picture, or '' when it is not on this computer. */
    function address(ref) {
      const name = String(ref || '').trim();
      if (!name) return Promise.resolve('');
      if (/^data:image\//i.test(name) || /^https:\/\//i.test(name)) return Promise.resolve(name);
      if (!urls.has(name)) {
        urls.set(name, Promise.resolve(read(name)).then((file) => {
          const type = MIME[String(file?.ext || '').replace(/^\./, '').toLowerCase()];
          if (!file || !type) return '';
          const url = root.URL.createObjectURL(new root.Blob([file.bytes], { type }));
          made.push(url);
          return url;
        }).catch(() => ''));
      }
      return urls.get(name);
    }

    /** A picture that shows itself once it is here. onSize runs when the page has to make room for it. */
    function picture(ref, { alt = '', onSize = null } = {}) {
      const img = el('img');
      img.alt = alt;
      img.draggable = false;
      img.addEventListener('load', () => onSize?.());
      const lost = () => { const p = el('p', 'kip-arcade-question-more', 'The picture is not on this computer.'); img.replaceWith(p); onSize?.(); };
      img.addEventListener('error', lost);
      address(ref).then((url) => { if (url) img.src = url; else lost(); });
      return img;
    }

    /** Formatted text as nodes: the tags in KEEP, pictures, and the words of everything else. */
    function rich(html, { vars = null, onSize = null } = {}) {
      const from = new root.DOMParser().parseFromString(String(html || ''), 'text/html').body;
      const out = root.document.createDocumentFragment();
      const copy = (node, into) => {
        for (const n of node.childNodes) {
          if (n.nodeType === 3) { into.append(withNumbers(n.nodeValue, vars)); continue; }
          if (n.nodeType !== 1 || LEAVE.has(n.tagName.toUpperCase())) continue;
          const tag = n.tagName.toUpperCase();
          if (tag === 'IMG') { const ref = n.getAttribute('data-study-media') || n.getAttribute('src'); if (ref) into.append(picture(ref, { alt: n.getAttribute('alt') || '', onSize })); continue; }
          const to = KEEP.has(tag) ? el(tag) : HEADINGS.has(tag) ? el('strong') : tag === 'DIV' ? el('p') : into;
          copy(n, to);
          if (to !== into && (to.childNodes.length || tag === 'BR' || tag === 'TD')) into.append(to);
        }
      };
      copy(from, out);
      return out;
    }

    return {
      address, picture, rich,
      /** What is asked: plain words as one paragraph, or its own layout, with its picture under it. */
      question(card, { numbers = null, onSize = null } = {}) {
        const vars = numbers?.vars || null;
        const ref = card.promptImage || card.promptImageUrl;
        const laid = String(card.promptHtml || '').trim() ? rich(card.promptHtml, { vars, onSize }) : null;
        if (!ref && !laid?.childNodes.length) return el('p', 'kip-arcade-question-front', withNumbers(card.prompt, vars));
        const box = el('div', 'kip-arcade-question-rich');
        if (laid?.childNodes.length) box.append(laid); else if (String(card.prompt || '').trim()) box.append(el('p', 'kip-arcade-question-front', withNumbers(card.prompt, vars)));
        if (ref) { const frame = el('div', 'kip-arcade-question-picture is-prompt'); frame.append(picture(ref, { alt: card.promptImageAlt || '', onSize })); box.append(frame); }
        return box;
      },
      destroy() { for (const url of made) root.URL.revokeObjectURL(url); made.length = 0; urls.clear(); },
    };
  }

  const api = { createCardText, drawNumbers, withNumbers };
  parts.cardText = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
