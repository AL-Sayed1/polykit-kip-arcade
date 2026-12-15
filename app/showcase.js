// Kip's Break Arcade addon: the "coffee-drop" Help demo, registered with api.help.registerShowcase().
// The arcade's Coffee Drop menu opens, Start Brewing is clicked, and one bean drops for a two-step merge.
(function attachKipArcadeShowcase(root) {
  'use strict';
  const ASSET = 'polykit-addon://kip-arcade/assets';
  const CURSOR = '<div class="kip-arcade-sd-cursor"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 2.5l15 9.2-6.6 1.4 3.9 7.3-2.6 1.3-3.8-7.4L4 18.6z"/></svg><span class="kip-arcade-sd-ring"></span></div>';
  const P = { brew: 1700, game: 1850, drop: 2600, end: 4700 };
  const G = 0.0016; // the falling bean, px per ms^2 on this stage
  const TANK = { w: 176, h: 196 };
  const BEAN = 30;
  const CARDAMOM = 36;
  const ESPRESSO = 46;

  const sparks = (n, cls = '') => Array.from({ length: n }, () => `<span class="kip-arcade-sd-spark ${cls}"></span>`).join('');

  /** Where `el` sits on the stage (offsets ignore the player's scale and any transforms). */
  function stagePos(el, world, fallback) {
    let x = 0;
    let y = 0;
    for (let n = el; n && n !== world; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return el && el.offsetWidth ? { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2, w: el.offsetWidth, h: el.offsetHeight } : fallback;
  }

  function drawCursor(el, M, t, p, clicks, end) {
    const pressed = clicks.some((c) => t >= c && t < c + 120);
    el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${pressed ? 0.86 : 1})`;
    el.style.opacity = String(M.clamp01(t / 300) * (1 - M.span(t, end - 500, end)));
    const ring = el.lastElementChild;
    const c = clicks.find((at) => t >= at && t < at + 380);
    if (c === undefined) ring.style.opacity = '0';
    else {
      const u = (t - c) / 380;
      ring.style.opacity = (0.9 * (1 - u)).toFixed(3);
      ring.style.transform = `scale(${M.lerp(0.3, 1.4, M.easeOut(u)).toFixed(3)})`;
    }
  }

  function sparkle(els, M, t, at, x, y, radius) {
    const d = M.span(t, at, at + 760);
    const live = t >= at && d < 1;
    els.forEach((el, i) => {
      if (!live) { el.style.opacity = '0'; return; }
      const a = (i / els.length) * Math.PI * 2 + 0.35;
      const r = radius * M.easeOut(d) * (i % 2 ? 0.78 : 1);
      el.style.opacity = (1 - d).toFixed(3);
      el.style.transform = `translate(${(x + Math.cos(a) * r).toFixed(1)}px, ${(y + Math.sin(a) * r).toFixed(1)}px) scale(${(1 - 0.6 * d).toFixed(3)})`;
    });
  }

  function coffeeDrop(host, ctx) {
    const M = ctx.motion;
    host.classList.add('kip-arcade-sd');
    const piece = (file) => `<img class="kip-arcade-sd-piece" src="${ASSET}/coffee/${file}.png" alt="" />`;
    host.innerHTML = `
      <div class="kip-arcade-sd-world">
        <div class="kip-arcade-sd-modal">
          <div class="kip-arcade-sd-top">
            <div><div class="kip-arcade-sd-mode">ARCADE FREE PLAY · PHYSICS MERGE</div><div class="kip-arcade-sd-name">Coffee Drop</div></div>
            <div class="kip-arcade-sd-topbtns"><span class="kip-arcade-sd-btn">All Games</span><span class="kip-arcade-sd-btn">Full Screen</span></div>
          </div>
          <div class="kip-arcade-sd-panel">
            <div class="kip-arcade-sd-menu">
              <div class="kip-arcade-sd-hero">
                <div class="kip-arcade-sd-grid"></div>
                <div class="kip-arcade-sd-hero-copy">
                  <div class="kip-arcade-sd-kick">ROASTERY SYNTHESIS LAB · EDITION 01</div>
                  <div class="kip-arcade-sd-title">Coffee Drop</div>
                  <div class="kip-arcade-sd-lead">Merge up the brew chain, from one bean to the Golden Grad Cap.</div>
                </div>
                <div class="kip-arcade-sd-art"><img src="${ASSET}/coffee/tier_0_bean.png" alt="" /><span>+</span><img class="is-big" src="${ASSET}/coffee/tier_2_espresso.png" alt="" /><span>=</span><i>?</i></div>
              </div>
              <div class="kip-arcade-sd-split">
                <div class="kip-arcade-sd-box"><div class="kip-arcade-sd-mini">SELECT DIFFICULTY</div>
                  <div class="kip-arcade-sd-diffs"><b>Easy</b><b class="is-on">Normal</b><b>Hard</b></div>
                  <div class="kip-arcade-sd-note">Balanced physics and classic tank height.</div></div>
                <div class="kip-arcade-sd-box"><div class="kip-arcade-sd-mini">HIGH SCORE (NORMAL)</div><div class="kip-arcade-sd-best">1,240</div><div class="kip-arcade-sd-note">9 plays · Overall Best: 1,580</div></div>
              </div>
              <div class="kip-arcade-sd-foot"><span>Move the mouse to aim, click to drop.</span><span class="kip-arcade-sd-btn is-primary" data-sd="brew">Start Brewing</span></div>
            </div>
            <div class="kip-arcade-sd-game">
              <div class="kip-arcade-sd-tank" style="width:${TANK.w}px;height:${TANK.h}px">
                <i class="kip-arcade-sd-guide"></i>
                ${piece('tier_1_cardamom')}${piece('tier_0_bean')}${piece('tier_2_espresso')}
                ${piece('tier_0_bean')}${piece('tier_1_cardamom')}${piece('tier_2_espresso')}
                <div class="kip-arcade-sd-sparks">${sparks(8)}${sparks(10, 'is-big')}</div>
              </div>
              <div class="kip-arcade-sd-hud">
                <div><span>SCORE</span><b class="kip-arcade-sd-score">0</b></div>
                <div><span>NEXT</span><img src="${ASSET}/coffee/tier_1_cardamom.png" alt="" /></div>
                <div class="kip-arcade-sd-combo">COMBO ×2</div>
              </div>
            </div>
          </div>
        </div>
        ${CURSOR}
      </div>`;

    const $ = (sel) => host.querySelector(sel);
    const world = $('.kip-arcade-sd-world');
    const menu = $('.kip-arcade-sd-menu');
    const brewBtn = $('[data-sd="brew"]');
    const game = $('.kip-arcade-sd-game');
    const tank = $('.kip-arcade-sd-tank');
    const guide = $('.kip-arcade-sd-guide');
    const scoreEl = $('.kip-arcade-sd-score');
    const combo = $('.kip-arcade-sd-combo');
    const [cardA, beanA, espA, beanNew, cardNew, espNew] = [...host.querySelectorAll('.kip-arcade-sd-piece')];
    const mergeSparks = [...host.querySelectorAll('.kip-arcade-sd-sparks .kip-arcade-sd-spark:not(.is-big)')];
    const comboSparks = [...host.querySelectorAll('.kip-arcade-sd-sparks .kip-arcade-sd-spark.is-big')];
    const cursorEl = $('.kip-arcade-sd-cursor');
    let lastScore = '';

    let spots = null;
    function layout() {
      if (spots) return spots;
      spots = {
        brew: stagePos(brewBtn, world, { x: 560, y: 380 }),
        tank: stagePos(tank, world, { x: 300, y: 250, w: TANK.w, h: TANK.h }),
      };
      return spots;
    }

    const FALL_TOP = 16;
    const floor = (size) => TANK.h - size / 2;
    const LAND_Y = TANK.h - BEAN - BEAN / 2;
    const LAND = P.drop + Math.sqrt((2 * (LAND_Y - FALL_TOP)) / G);
    const M1 = LAND + 90;
    const M2 = M1 + 520;
    const AIM_X = 58;
    function place(el, x, y, size, s = 1, o = 1) {
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px) scale(${s.toFixed(3)})`;
      el.style.opacity = o.toFixed(3);
    }

    function cursorAt(t, L) {
      const start = { x: 380, y: 430 };
      if (t < P.game) return M.mixP(start, L.brew, M.easeInOut(M.span(t, 200, P.brew - 60)));
      const top = L.tank.y - L.tank.h / 2 - 6;
      const aimHigh = { x: L.tank.x - L.tank.w / 2 + 130, y: top };
      const aim = { x: L.tank.x - L.tank.w / 2 + AIM_X, y: top };
      if (t < P.drop) {
        const a = M.mixP(L.brew, aimHigh, M.easeInOut(M.span(t, P.game, P.game + 380)));
        return M.mixP(a, aim, M.easeInOut(M.span(t, P.game + 420, P.drop - 80)));
      }
      return M.mixP(aim, { x: aim.x + 150, y: aim.y + 120 }, M.easeInOut(M.span(t, P.drop + 500, P.end - 300)));
    }

    function frame(t) {
      const L = layout();
      brewBtn.classList.toggle('is-hot', t >= P.brew - 400 && t < P.game);
      const g = M.span(t, P.game, P.game + 260);
      menu.style.opacity = (1 - g).toFixed(3);
      game.style.opacity = g.toFixed(3);
      game.style.transform = `scale(${(0.97 + 0.03 * g).toFixed(4)})`;

      const cur = cursorAt(t, L);
      const tankLeft = L.tank.x - L.tank.w / 2;
      const heldX = Math.max(BEAN / 2, Math.min(TANK.w - BEAN / 2, cur.x - tankLeft));
      guide.style.opacity = t >= P.game + 200 && t < P.drop ? '1' : '0';
      guide.style.transform = `translateX(${heldX.toFixed(1)}px)`;
      place(espA, 128, floor(ESPRESSO), ESPRESSO);
      const mid1 = { x: AIM_X, y: floor(BEAN) - BEAN / 2 };
      const pull = M.easeIn(M.span(t, LAND + 20, M1));
      if (t < P.drop) place(beanNew, heldX, FALL_TOP, BEAN, 1, M.span(t, P.game + 150, P.game + 350));
      else if (t < LAND) { const d = t - P.drop; place(beanNew, AIM_X, FALL_TOP + 0.5 * G * d * d, BEAN); }
      else {
        const sq = t < LAND + 90 ? 1 - 0.12 * Math.sin(Math.PI * ((t - LAND) / 90)) : 1;
        place(beanNew, AIM_X, M.lerp(LAND_Y, mid1.y, pull), BEAN, sq * (1 - 0.5 * pull), t < M1 ? 1 : 0);
      }
      place(beanA, AIM_X, M.lerp(floor(BEAN), mid1.y, pull), BEAN, 1 - 0.5 * pull, t < M1 ? 1 : 0);
      const cS = t < M1 ? 0 : Math.min(1.12, M.spring(t - M1, { stiffness: 260, damping: 12 }));
      const cDrop = M.easeIn(M.span(t, M1 + 80, M1 + 240));
      const roll = M.easeInOut(M.span(t, M1 + 260, M2 - 40));
      const pull2 = M.easeIn(M.span(t, M2 - 120, M2));
      const cX = M.lerp(AIM_X, 50, roll);
      const meet = (cX + 20) / 2;
      place(cardNew, M.lerp(cX, meet, pull2), M.lerp(mid1.y, floor(CARDAMOM), cDrop), CARDAMOM, cS * (1 - 0.5 * pull2), t < M2 ? 1 : 0);
      place(cardA, M.lerp(20, meet, pull2), floor(CARDAMOM), CARDAMOM, 1 - 0.5 * pull2, t < M2 ? 1 : 0);
      const eS = t < M2 ? 0 : Math.min(1.14, M.spring(t - M2, { stiffness: 240, damping: 11 }));
      place(espNew, M.lerp(meet, 50, M.easeOut(M.span(t, M2 + 100, M2 + 500))), floor(ESPRESSO), ESPRESSO, eS, t < M2 ? 0 : 1);
      sparkle(mergeSparks, M, t, M1, AIM_X, mid1.y, 34);
      sparkle(comboSparks, M, t, M2, meet, floor(ESPRESSO), 54);
      const score = String(t < M1 ? 0 : t < M2 ? 12 : 36);
      if (score !== lastScore) { lastScore = score; scoreEl.textContent = score; }
      scoreEl.classList.toggle('is-bump', (t >= M1 && t < M1 + 400) || (t >= M2 && t < M2 + 400));
      const cb = t < M2 ? 0 : Math.min(1.1, M.spring(t - M2, { stiffness: 220, damping: 12 }));
      combo.style.opacity = (M.clamp01(cb) * (1 - M.span(t, M2 + 1200, M2 + 1500))).toFixed(3);
      combo.style.transform = `scale(${(0.6 + 0.4 * cb).toFixed(3)})`;

      drawCursor(cursorEl, M, t, cur, [P.brew, P.drop], P.end);
    }

    function reset() {
      lastScore = '';
      spots = null;
    }

    return { duration: P.end, poster: 700, frame, reset };
  }

  root.KipArcadeShowcase = { coffeeDrop };
})(typeof window !== 'undefined' ? window : globalThis);
