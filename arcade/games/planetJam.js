// Kip Break Arcade: Planet Jam. Kip hovers over a jam jar in his saucer and lets planets go; two of a kind that touch
// become the next one up, from Pluto to the Sun, and two Suns end in a bang. The jar is a small world of balls
// (createTank, on arcade/physics.js); the rest is what stands around it.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { PLANETS, GAME_QUIPS, normalizeDifficulty } = parts.catalog;
  const { registerGame } = parts.registry;
  const { clamp, still, pickOne } = parts.kipPixel;
  const { pic } = parts.images;
  const { createWorld } = parts.physics;
  const { drawMini } = parts.miniKip;
  const { drawPlanet, drawFace, blinks } = parts.planets;
  const { draw } = parts.text;
  const { pool, tint, ring } = parts.fx;

  // TUNING
  //   Only the five smallest of the eleven are ever handed out; the rest have to be made. Harder means larger ones more
  //   often, which fill the jar before they find a partner.
  //   overflowMs: how long something may stick out over the line before the jar is lost.
  const PLANET_TUNING = {
    COOLDOWN_MS: 480,
    CHAIN_MS: 1200,
    BIG_BANG: 1000, // two Suns
    handed: { easy: [34, 28, 20, 12, 6], normal: [26, 25, 21, 16, 12], hard: [14, 18, 21, 23, 24] }, // of 100, smallest first
    physics: {
      easy: { gravity: 800, bounce: 0.14, overflowMs: 3500 },
      normal: { gravity: 900, bounce: 0.14, overflowMs: 2500 },
      hard: { gravity: 1000, bounce: 0.2, overflowMs: 1500 },
    },
  };
  const TOP = PLANETS.length - 1;

  /** The planet to hand out after n drops. The first few are small, so there is something to match. */
  function pickPlanet(n, rng = Math.random, difficulty = 'normal') {
    const odds = PLANET_TUNING.handed[difficulty].slice(0, n < 1 ? 1 : n < 3 ? 2 : n < 6 ? 3 : 5);
    let at = rng() * odds.reduce((a, b) => a + b, 0);
    for (let i = 0; i < odds.length; i += 1) if ((at -= odds[i]) < 0) return i;
    return odds.length - 1;
  }

  // ---------------------------------------------------------------- the jar
  // x runs from 0 to w, y from 0 at the line to h at the bottom. Above the line is negative.
  const JAR = Object.freeze({ w: 168, h: 176 });
  const BORN = 0.6; // a new planet starts this small and swells to its size, pushing the others aside

  /** onMerge({ x, y, tier, points, chain, body }) is told of every merge; tier is null when two Suns go. */
  function createTank({ difficulty = 'normal', bouncy = false, onMerge = () => {}, onLand = () => {} } = {}) {
    const cfg = PLANET_TUNING.physics[difficulty] || PLANET_TUNING.physics.normal;
    let time = 0;
    let chain = 0;
    let lastMerge = -Infinity;
    let over = 0; // ms above the line
    const merged = [];

    const world = createWorld({
      w: JAR.w, h: JAR.h, gravity: cfg.gravity, bounce: cfg.bounce + (bouncy ? 0.3 : 0), grip: 0.32,
      onTouch(a, b) {
        a.touched = true;
        b.touched = true;
        if (a.tier !== b.tier) return false;
        a.gone = true;
        b.gone = true;
        merged.push([a, b]);
        return true;
      },
      onHit(b, speed) {
        b.touched = true;
        if (speed > 120 && time - (b.heard ?? -999) > 220) { b.heard = time; onLand(b, speed); }
      },
    });
    const { bodies } = world;

    function add(x, y, tier, o = {}) {
      const { r } = PLANETS[tier];
      return world.add(r, clamp(x, r, JAR.w - r), y, { tier, vy: 40, born: time, touched: false, made: false, ...o });
    }

    function merge(a, b) {
      chain = time - lastMerge < PLANET_TUNING.CHAIN_MS ? Math.min(5, chain + 1) : 1;
      lastMerge = time;
      const x = (a.x + b.x) / 2;
      const y = (a.y + b.y) / 2;
      const tier = a.tier === TOP ? null : a.tier + 1;
      const points = (tier === null ? PLANET_TUNING.BIG_BANG : PLANETS[tier].points) * chain;
      let body = null;
      if (tier !== null) {
        const { r } = PLANETS[tier];
        body = add(x, Math.min(y, JAR.h - r * BORN), tier, { touched: true, made: true, scale: BORN, vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2 - 24, a: a.a, w: (a.w + b.w) / 2 });
      }
      world.blast(x, y, 30 + (tier ?? 16) * 5, 40 + (tier ?? 30) * 7, body);
      onMerge({ x, y, tier, points, chain, body, from: [a, b] });
    }

    const above = (b) => b.touched && time - b.born > 800 && b.y - b.r < 0;
    return {
      bodies,
      add,
      above,
      get danger() { return over / cfg.overflowMs; },
      get time() { return time; },
      /** Moves on by dt ms. True once the jar has been too full for too long. */
      update(dt) {
        world.update(dt, (h) => {
          time += h * 1000;
          for (const [a, b] of merged.splice(0)) merge(a, b);
          for (const b of bodies) if (b.scale < 1) world.scale(b, Math.min(1, b.scale + h * 3.4));
        });
        over = bodies.some(above) ? over + dt : Math.max(0, over - dt * 2);
        return over > cfg.overflowMs;
      },
    };
  }

  // ---------------------------------------------------------------- the game
  const COLORS = { text: '#fff3d8', hot: '#ffd35c', dim: '#9a83c4', edge: '#05030f', bar: '#542380' };
  // On the 480 x 270 view: the inside of the jar, Kip's saucer, the next one, and the ring of all eleven.
  const AT = { jarX: 156, lineY: 80, kipY: 36, holdY: 46, nextX: 66, nextY: 118, ringX: 408, ringY: 146 };
  // where each of the eleven sits on the ring: Pluto at the top, then clockwise with the same space between all
  const RING = (() => {
    const wide = PLANETS.reduce((n, p) => n + p.icon * 2, 0);
    const turn = (Math.PI * 2) / (wide + PLANETS.length * 5);
    let at = -PLANETS[0].icon;
    return PLANETS.map((p) => { const mid = at + p.icon; at = mid + p.icon + 5; return mid * turn - Math.PI / 2; });
  })();

  function create({ screen, actor, audio, prefs = {}, fx, look, onScore, onFinish, best = 0, rng = Math.random }) {
    const view = () => ({ x: Math.round((screen.W - 480) / 2), y: screen.H - 270 });
    const difficulty = normalizeDifficulty(prefs.difficulty);
    const guide = prefs.aimGuide !== 'off';
    let score = 0;
    let done = false;
    let drops = 0;
    let wait = 0; // ms until the next one is in hand
    let aim = JAR.w / 2;
    let steer = 0;
    let now = 0;
    let current = pickPlanet(0, rng, difficulty);
    let next = pickPlanet(1, rng, difficulty);
    let top = Math.max(current, next);
    let merges = 0;
    let longest = 0;
    let quietUntil = 0;
    let alarm = 0;
    let bubbleSide = 1;
    let craft = aim; // where the saucer is, a little behind the pointer
    let lean = 0;
    let face = 'open';
    let faceUntil = 0;
    let beaten = false;
    let bang = null; // { x, y, age } of two Suns
    const made = new Map(PLANETS.map((_, i) => [i, -Infinity])); // planet -> when it was last made, for the ring
    const seen = new Set([current, next]);
    const rings = [];
    const speak = (line, ms = 2600) => { if (now > quietUntil) { actor.say(line, ms); quietUntil = now + ms + 3500; } };
    const pull = (f, ms) => { face = f; faceUntil = now + ms; };
    const spot = (x, y) => { const v = view(); return [v.x + AT.jarX + x, v.y + AT.lineY + y]; };

    const tank = createTank({
      difficulty, bouncy: prefs.physicsFeel === 'bouncy',
      onLand(b, speed) {
        audio.land();
        const [x, y] = spot(b.x, b.y + b.r);
        if (speed > 220 && b.tier > 1) fx.burst(x, y, 4 + b.tier, { colors: ['#9a83c4', '#cdbbe6', '#6a55a0'], speed: 34, up: 14, gravity: 90, life: 320, spread: Math.PI });
      },
      onMerge({ x, y, tier, points, chain, body }) {
        merges += 1;
        longest = Math.max(longest, chain);
        score += points;
        onScore(score);
        const [sx, sy] = spot(x, y);
        audio.merge(tier ?? TOP + 2);
        const p = PLANETS[tier ?? TOP];
        rings.push({ x: sx, y: sy, r: p.r * 0.7, to: p.r * 1.5 + 6, age: 0, color: p.rim });
        fx.burst(sx, sy, tier === null ? 90 : 8 + tier * 3, { colors: [p.color, p.rim, '#ffffff'], speed: 70 + (tier ?? 14) * 13, gravity: 60, life: 420 + (tier ?? 12) * 40, size: tier === null || tier > 5 ? 2 : 1 });
        fx.word(sx, sy - 4, `+${points}`, { color: chain > 1 ? '#ffd35c' : '#ffffff', edge: '#05030f', scale: (tier ?? 9) > 6 ? 2 : 1 });
        if (chain > 1) fx.word(sx, sy + 9, `CHAIN X${chain}`, { color: ['#7fe0d8', '#ffd35c', '#ff9a3c', '#ea6d86'][chain - 2], edge: '#05030f', life: 1100 });
        if ((tier ?? 9) > 4) fx.shake(1 + (tier ?? 14) * 0.3);
        pull('happy', 900);
        if (tier === null) {
          bang = { x: sx, y: sy, age: 0 };
          fx.flash('#fff3a3', 420, 0.9);
          fx.word(view().x + 240, view().y + 130, 'BIG BANG!', { color: '#ffd35c', edge: '#2a0d3d', scale: 3, life: 2200 });
          audio.win();
          pull('wow', 2200);
          speak('We made a universe! Do not tell the physics department.', 3600);
          return;
        }
        body.joy = now + 1100;
        made.set(tier, now);
        if (!seen.has(tier)) seen.add(tier);
        if (tier <= top) return;
        top = tier;
        if (tier < 5) return;
        audio.coin();
        fx.word(view().x + 240, view().y + 96, `${p.name.toUpperCase()}!`, { color: p.rim, edge: '#05030f', scale: 2, life: 1500, rise: 10 });
        speak(tier === TOP ? 'THE SUN! In a jar! Nobody sneeze.' : pickOne(GAME_QUIPS.planet_jam.milestone));
      },
    });

    const limits = () => [PLANETS[current].r, JAR.w - PLANETS[current].r];
    function moveTo(x) { const [a, b] = limits(); aim = clamp(x, a, b); }
    const holdY = (tier) => AT.holdY + PLANETS[tier].r;

    function drop() {
      if (done || wait > 0) return;
      tank.add(aim, holdY(current) - AT.lineY, current);
      audio.drop();
      drops += 1;
      current = next;
      next = pickPlanet(drops + 1, rng, difficulty);
      wait = PLANET_TUNING.COOLDOWN_MS;
      moveTo(aim);
    }

    function spill() {
      done = true;
      audio.lose();
      fx.shake(5);
      pull('hurt', 9000);
      onFinish(score, { title: 'The jar is full', happy: top >= 7, rows: [['Biggest planet', PLANETS[top].name], ['Merges', merges], ['Longest chain', `X${Math.max(1, longest)}`]] });
    }

    function moodOf(b) {
      if (!b.touched && tank.time - b.born > 90) return 'wow';
      if (done) return 'worry';
      if (b.joy > now) return 'happy';
      if (tank.danger > 0.05 && b.y - b.r < 34) return tank.above(b) ? 'wow' : 'worry';
      return blinks(now, b.id) ? 'blink' : 'calm';
    }

    let popped = 0;
    return {
      colors: COLORS,
      tank,
      get state() { return { score, current, next, aim, top, merges, done }; },
      pace: () => (tank.danger > 0.25 ? 1.12 : 1),
      update(dt, over) {
        now += dt;
        for (const r of rings) r.age += dt;
        while (rings.length && rings[0].age > 420) rings.shift();
        if (bang && (bang.age += dt) > 1400) bang = null;
        const was = craft;
        craft += (aim - craft) * Math.min(1, dt / 40);
        lean += (clamp((craft - was) / Math.max(1, dt) * 5, -1, 1) - lean) * Math.min(1, dt / 90);
        if (over) {
          // what is left goes off one by one, from the top
          popped += dt;
          if (popped > 60 && tank.bodies.length) {
            popped = 0;
            const b = tank.bodies.reduce((a, c) => (c.y < a.y ? c : a));
            tank.bodies.splice(tank.bodies.indexOf(b), 1);
            const [x, y] = spot(b.x, b.y);
            const p = PLANETS[b.tier];
            rings.push({ x, y, r: p.r * 0.6, to: p.r * 1.3, age: 0, color: p.rim });
            fx.burst(x, y, 6 + b.tier * 3, { colors: [p.color, p.rim, '#ffffff'], speed: 90, gravity: 40 });
            audio.tally(20 - b.tier);
          }
          return;
        }
        wait = Math.max(0, wait - dt);
        if (steer) moveTo(aim + steer * dt * 0.17);
        const full = tank.update(dt);
        if (score > best && best > 0 && !beaten) { beaten = true; fx.word(view().x + 240, view().y + 110, 'NEW BEST!', { color: '#ffd35c', edge: '#05030f', scale: 2, life: 1500 }); audio.coin(); }
        if (tank.danger > 0.08) {
          alarm -= dt;
          if (alarm <= 0) { alarm = 420 - tank.danger * 240; audio.step(1); }
          if (now > faceUntil || face === 'wow') pull('wow', 200);
          if (tank.danger > 0.3) speak(pickOne(['The line! Mind the line!', 'It is getting tall!', 'Breathe in, everyone!']), 1800);
        }
        if (full) spill();
      },
      pointer(type, x, y, e) {
        if (type === 'leave') return;
        moveTo(x - view().x - AT.jarX);
        if (type === 'down' && !e?.button) drop();
      },
      key(type, code) {
        const dir = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[code];
        if (dir) { if (type === 'down') steer = dir; else if (steer === dir) steer = 0; return true; }
        if (type === 'down' && ['Space', 'ArrowDown', 'Enter', 'KeyS'].includes(code)) { drop(); return true; }
        return false;
      },
      pause() { steer = 0; },
      draw(g) {
        const v = view();
        const X = (x) => v.x + x;
        const Y = (y) => v.y + y;
        const wave = still() ? 0 : 1;
        g.img(pic('planets/room'), v.x - 80, v.y - 90);
        for (let i = 0; i < 9; i += 1) if (wave && Math.floor(now / 340 + i * 3.7) % 9 === 0) g.px(X([22, 71, 121, 139, 344, 377, 428, 455, 468][i]), Y([92, 40, 70, 150, 60, 92, 40, 210, 122][i]), '#ffffff');

        // the next one, in a bubble
        const bob = Math.round(Math.sin(now / 700) * 2 * wave);
        const [bx, by] = [X(AT.nextX), Y(AT.nextY) + bob];
        pool(g, bx, by, 27, '#7fe0d8', 0.05, 3);
        ring(g, bx, by, 25, '#2f97ab');
        drawPlanet(g, bx, by, next, { mood: blinks(now, 5) ? 'blink' : 'calm', gaze: [clamp((X(AT.jarX) + craft - bx) / 90, -1, 1), -0.4] });
        for (const [dx, dy, l] of [[-15, -15, 5], [-18, -11, 2]]) g.hline(bx + dx, by + dy, l, '#d8fff4');
        draw(g, bx, Y(AT.nextY - 41), 'NEXT', { size: 's', color: COLORS.text, edge: COLORS.edge, align: 'c' });

        // all eleven in order
        const [rx, ry] = [X(AT.ringX), Y(AT.ringY)];
        for (let i = 0; i < 88; i += 1) if (i % 2) g.px(rx + Math.cos((i / 88) * Math.PI * 2) * 52, ry + Math.sin((i / 88) * Math.PI * 2) * 52, '#46377c');
        const icons = pic('planets/icons');
        for (let i = 0; i <= TOP; i += 1) {
          const age = now - made.get(i);
          const up = age < 600 && wave ? Math.sin((age / 600) * Math.PI) * 5 : 0;
          const [ix, iy] = [Math.round(rx + Math.cos(RING[i]) * (52 + up)), Math.round(ry + Math.sin(RING[i]) * (52 + up))];
          if (i === top) { g.x.globalAlpha = 0.35 + 0.15 * Math.sin(now / 260) * wave; g.circ(ix, iy, PLANETS[i].icon + 3, '#ffd35c'); g.x.globalAlpha = 1; }
          if (!icons) continue;
          if (!seen.has(i)) g.x.globalAlpha = 0.5;
          g.x.drawImage(icons, i * 29, 0, 29, 29, ix - 14, iy - 14, 29, 29);
          g.x.globalAlpha = 1;
        }
        draw(g, rx, ry - 9, 'BIGGEST', { size: 's', color: COLORS.dim, edge: COLORS.edge, align: 'c' });
        draw(g, rx, ry, PLANETS[top].name.toUpperCase(), { color: PLANETS[top].rim, edge: COLORS.edge, align: 'c' });
        if (longest > 1) draw(g, rx, ry + 13, `CHAIN X${longest}`, { size: 's', color: COLORS.dim, edge: COLORS.edge, align: 'c' });

        // Kip's saucer and what it holds
        const cx = X(AT.jarX) + Math.round(craft);
        const sy = Y(AT.kipY - 12) + Math.round(Math.sin(now / 520) * 1.4 * wave) + (wait > PLANET_TUNING.COOLDOWN_MS - 90 ? -2 : 0);
        const ship = pic('planets/saucer');
        const hold = !done && wait < PLANET_TUNING.COOLDOWN_MS * 0.55;
        const { r } = PLANETS[current];
        if (hold && guide) {
          // down to where it will first touch something
          const hx = craft;
          let floor = JAR.h - r;
          for (const b of tank.bodies) { const d = Math.abs(b.x - hx); const reach = b.r + r; if (d < reach) floor = Math.min(floor, b.y - Math.sqrt(reach * reach - d * d)); }
          for (let y = holdY(current) + r + 3; y < AT.lineY + floor + r - 3; y += 6) g.rect(cx, Y(y) + (wave ? Math.floor(now / 70) % 6 : 0), 1, 3, '#6a55a0');
        }
        if (ship) g.x.drawImage(ship, 0, 0, 63, 22, cx - 30, sy + 3, 63, 22);
        if (hold) { g.x.globalAlpha = 0.16; for (let i = 0; i < r + 3; i += 1) g.hline(cx - 5 - Math.round((i / (r + 3)) * (r - 4)), sy + 23 + i, 11 + Math.round((i / (r + 3)) * (r - 4)) * 2, '#7fe0d8'); g.x.globalAlpha = 1; }
        drawMini(g, cx, sy + 16, { look, t: now, face: now < faceUntil ? face : 'open', lean: lean * wave });
        if (ship) g.x.drawImage(ship, 63, 0, 63, 22, cx - 30, sy + 3, 63, 22);
        for (let i = 0; i < 7; i += 1) { const dx = [-23, -15, -8, 0, 8, 15, 23][i]; if ((i + Math.floor(now / 130)) % 4 === 0 || !wave) g.px(cx + dx, sy + 18 - Math.round((dx / 23) ** 2 * 4), tank.danger > 0.08 ? '#ea6d86' : '#ffd35c'); }

        // the jar
        const gaze = (b) => [clamp((craft - b.x) / 70, -1, 1), clamp((-30 - b.y) / 90, -1, 0.2)];
        for (const b of tank.bodies) drawPlanet(g, ...spot(b.x, b.y), b.tier, { angle: b.a, scale: b.scale, mood: null });
        for (const b of tank.bodies) if (b.scale > 0.85) drawFace(g, ...spot(b.x, b.y), b.tier, moodOf(b), gaze(b));
        for (const r2 of rings) { const u = r2.age / 420; const q = Math.round(r2.r + (r2.to - r2.r) * (1 - (1 - u) ** 2)); g.x.globalAlpha = 1 - u; for (let k = 0; k < (u < 0.4 ? 2 : 1); k += 1) ring(g, r2.x, r2.y, q + k, r2.color); g.x.globalAlpha = 1; }
        if (bang) for (let i = 0; i < 4; i += 1) { const q = Math.round(bang.age * 0.24 - i * 22); if (q > 0) { g.x.globalAlpha = Math.max(0, 1 - bang.age / 1400); ring(g, bang.x, bang.y, q, ['#ffffff', '#fff3a3', '#ff9a3c', '#ea6d86'][i]); g.x.globalAlpha = 1; } }

        // the line
        const worried = tank.danger > 0.02;
        const lit = worried && Math.floor(now / 140) % 2 === 0;
        if (worried) tint(g, X(AT.jarX), Y(AT.lineY - 10), JAR.w, 10, '#e2425a', 0.2 + tank.danger * 0.45);
        for (let x = 3; x < JAR.w - 4; x += 8) g.rect(X(AT.jarX) + x, Y(AT.lineY), 5, 1, lit ? '#ffffff' : worried ? '#ea6d86' : '#8f1f42');
        if (worried) g.rect(X(AT.jarX), Y(AT.lineY) + 2, Math.round(JAR.w * (1 - tank.danger)), 2, '#ea6d86');
        g.img(pic('planets/jar'), X(AT.jarX - 9), Y(AT.lineY - 24));
        if (hold) drawPlanet(g, cx, Y(holdY(current)) + Math.round(Math.sin(now / 520) * 1.4 * wave), current, { mood: blinks(now, 9) ? 'blink' : 'calm', gaze: [lean, 0.6] });
        if (worried) { g.rr(X(206), Y(AT.lineY - 21), 68, 13, 3, '#05030f'); draw(g, X(240), Y(AT.lineY - 18), 'TOO FULL!', { color: lit ? '#ffffff' : '#ff8f8f', align: 'c' }); }

        // his words, next to him: on the side with more room, clear of the scores
        if (craft > JAR.w * 0.68) bubbleSide = -1; else if (craft < JAR.w * 0.6) bubbleSide = 1;
        actor.drawBubble(g, { x: cx + bubbleSide * 19, y: sy + 4 }, screen.W, bubbleSide, true);
      },
    };
  }

  registerGame({ id: 'planet_jam', create, pictures: ['planets/room', 'planets/jar', 'planets/saucer', 'planets/icons', 'planets/faces', ...PLANETS.map((t) => t.asset)] });

  const api = {
    PLANET_TUNING,
    PLANET_JAR: JAR,
    pickPlanet,
    createTank,
  };
  parts.planetJam = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
