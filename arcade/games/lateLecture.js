// Kip Break Arcade: Late to Lecture. An endless run across campus with the feel of Chrome's offline Dino, sheets of
// notes to pick up, points for close calls, and a lecture that keeps moving to another room. The rules (createLateRun)
// know nothing of the screen.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { GAME_QUIPS, normalizeDifficulty } = parts.catalog;
  const { registerGame } = parts.registry;
  const { still, pickOne } = parts.kipPixel;
  const { pic } = parts.images;
  const { drawMini } = parts.miniKip;
  const { draw, width } = parts.text;
  const { pool } = parts.fx;

  // =========================================================================
  // TUNING: Chrome's offline Dino runner, in its own 600-unit-wide world at 60 fps.
  // "normal" is the Chrome table unchanged; easy and hard only move speed and acceleration.
  //
  //   start speed 6   top speed 13    acceleration 0.001 per frame
  //   gravity 0.6     jump velocity 10 + speed / 10      release cut to 5     fast drop x3
  //   gap = width x speed + type min gap x 0.6, up to 1.5x that
  //   first obstacle after 3 s        flyers from speed 8.5    score = distance x 0.025
  // =========================================================================
  const LATE_TUNING = Object.freeze({
    WORLD_W: 600,
    FRAME_MS: 1000 / 60,
    speeds: Object.freeze({
      easy: Object.freeze({ start: 6, max: 11, accel: 0.0007 }),
      normal: Object.freeze({ start: 6, max: 13, accel: 0.001 }),
      hard: Object.freeze({ start: 7, max: 13, accel: 0.0013 }),
    }),
    GRAVITY: 0.6,
    JUMP_VELOCITY: 10,
    DROP_VELOCITY: 5,
    MIN_JUMP_RISE: 30,
    MAX_JUMP_RISE: 63,
    SPEED_DROP: 3,
    GAP_COEFFICIENT: 0.6,
    MAX_GAP_COEFFICIENT: 1.5,
    CLEAR_FRAMES: 180,
    MAX_GROUP: 3,
    MAX_DUPLICATION: 2,
    SCORE_COEFFICIENT: 0.025,
    JUMP_BUFFER_FRAMES: 6,
    NOTE_POINTS: 5,
    CLOSE_POINTS: 5,
    CLOSE_CALL: 10, // units between Kip and what he passed
    ROOM_EVERY: 150, // points between one room and the next
    SKY_EVERY: 300, // points between one time of day and the next
  });

  // Kip's sprite box and hitboxes (world units, measured from the sprite's left edge and the ground).
  const KIP_BOX = Object.freeze({ x: 40, w: 44, h: 47, duckW: 59 });
  const KIP_HIT = Object.freeze({
    run: Object.freeze({ left: 6, right: 38, bottom: 4, top: 43 }),
    duck: Object.freeze({ left: 4, right: 54, bottom: 4, top: 29 }),
  });

  // Obstacle types mirror the Dino's small cactus, large cactus and pterodactyl.
  const OBSTACLE_TYPES = Object.freeze({
    books: Object.freeze({ type: 'small', w: 17, h: 35, minGap: 120, minSpeed: 0, multipleSpeed: 4 }),
    tall_stack: Object.freeze({ type: 'large', w: 25, h: 50, minGap: 120, minSpeed: 0, multipleSpeed: 7 }),
    warn_sign: Object.freeze({ type: 'large', w: 25, h: 50, minGap: 120, minSpeed: 0, multipleSpeed: 7 }),
    paper_plane: Object.freeze({
      type: 'flyer', w: 46, h: 40, minGap: 150, minSpeed: 8.5, multipleSpeed: Infinity, speedOffset: 0.8,
      bases: Object.freeze([0, 25, 50]),
    }),
  });

  function computeLateLectureMinFairGap(speed = 6, kind = 'books', size = 1) {
    const spec = OBSTACLE_TYPES[kind] || OBSTACLE_TYPES.books;
    const s = Math.max(1, Number(speed) || 6);
    return Math.round(spec.w * size * s + spec.minGap * LATE_TUNING.GAP_COEFFICIENT);
  }

  // One obstacle, chosen the way the Dino's horizon does it: uniform type, no third repeat in a row,
  // flyers only once fast enough, groups of 2 or 3 only above the type's speed.
  function generateLateLecturePattern({ speed = 6, rng = Math.random, history = [] } = {}) {
    const rand = typeof rng === 'function' ? rng : Math.random;
    const randInt = (min, max) => Math.min(max, Math.floor(rand() * (max - min + 1)) + min);
    const types = ['small'];
    types.push('large');
    if (speed >= OBSTACLE_TYPES.paper_plane.minSpeed) types.push('flyer');
    const recent = history.slice(0, LATE_TUNING.MAX_DUPLICATION);
    const allowed = types.filter(
      (t) => !(recent.length === LATE_TUNING.MAX_DUPLICATION && recent.every((h) => h === t))
    );
    const type = allowed[randInt(0, allowed.length - 1)];
    const kind = type === 'small' ? 'books' : type === 'flyer' ? 'paper_plane' : rand() < 0.5 ? 'tall_stack' : 'warn_sign';
    const spec = OBSTACLE_TYPES[kind];
    let size = randInt(1, LATE_TUNING.MAX_GROUP);
    if (size > 1 && !(speed > spec.multipleSpeed)) size = 1;
    const minGap = computeLateLectureMinFairGap(speed, kind, size);
    const gapAfter = randInt(minGap, Math.round(minGap * LATE_TUNING.MAX_GAP_COEFFICIENT));
    const base = spec.bases ? spec.bases[randInt(0, spec.bases.length - 1)] : 0;
    const speedOffset = spec.speedOffset ? (rand() > 0.5 ? spec.speedOffset : -spec.speedOffset) : 0;
    const item = { kind, type, size, width: spec.w * size, height: spec.h, base, speedOffset, gapAfter };
    return { patternType: `${kind}x${size}`, items: [item] };
  }

  function createLateKip() {
    return { rise: 0, vy: 0, jumping: false, ducking: false, speedDrop: false, reachedMin: false, buffered: 0 };
  }

  function startLateJump(kip, speed) {
    kip.jumping = true;
    kip.ducking = false;
    kip.speedDrop = false;
    kip.reachedMin = false;
    kip.buffered = 0;
    kip.vy = LATE_TUNING.JUMP_VELOCITY + speed / 10;
  }

  function endLateJump(kip) {
    if (kip.reachedMin && kip.vy > LATE_TUNING.DROP_VELOCITY) kip.vy = LATE_TUNING.DROP_VELOCITY;
  }

  // Advances Kip one 60 fps frame. input: { jumpPressed, jumpReleased, down }.
  function stepLateKip(kip, input = {}, speed = 6) {
    let jumped = false;
    if (input.jumpPressed) {
      if (!kip.jumping && !input.down) {
        startLateJump(kip, speed);
        jumped = true;
      } else if (kip.jumping) {
        kip.buffered = LATE_TUNING.JUMP_BUFFER_FRAMES;
      }
    }
    if (input.jumpReleased) endLateJump(kip);
    if (kip.jumping) {
      if (input.down && !kip.speedDrop) {
        kip.speedDrop = true;
        kip.vy = -1;
      }
      kip.rise += Math.round(kip.speedDrop ? kip.vy * LATE_TUNING.SPEED_DROP : kip.vy);
      kip.vy -= LATE_TUNING.GRAVITY;
      if (kip.rise > LATE_TUNING.MIN_JUMP_RISE || kip.speedDrop) kip.reachedMin = true;
      if (kip.rise > LATE_TUNING.MAX_JUMP_RISE || kip.speedDrop) endLateJump(kip);
      if (kip.rise <= 0 && kip.vy < 0) {
        kip.rise = 0;
        kip.vy = 0;
        kip.jumping = false;
        kip.speedDrop = false;
        if (kip.buffered > 0 && !input.down) {
          startLateJump(kip, speed);
          jumped = true;
        }
      }
    }
    if (kip.buffered > 0) kip.buffered -= 1;
    kip.ducking = !kip.jumping && Boolean(input.down);
    return jumped;
  }

  function lateObstacleHitbox(ob) {
    if (ob.type === 'flyer') {
      return { left: ob.x + 6, right: ob.x + ob.width - 6, bottom: ob.base + 10, top: ob.base + 30 };
    }
    return { left: ob.x + 2, right: ob.x + ob.width - 2, bottom: 0, top: ob.height - 3 };
  }

  function lateKipHits(kip, ob) {
    const hit = kip.ducking ? KIP_HIT.duck : KIP_HIT.run;
    const box = lateObstacleHitbox(ob);
    return (
      KIP_BOX.x + hit.left < box.right &&
      KIP_BOX.x + hit.right > box.left &&
      kip.rise + hit.bottom < box.top &&
      kip.rise + hit.top > box.bottom
    );
  }

  /**
   * One run, a 60 fps frame at a time. step(input) returns what happened in it: any of { jump, land, note, close, room,
   * saved, crash }. `width` is how much of the campus shows, in units.
   */
  function createLateRun({ difficulty = 'normal', rng = Math.random, spare = false, width: seen = LATE_TUNING.WORLD_W } = {}) {
    const pace = LATE_TUNING.speeds[difficulty] || LATE_TUNING.speeds.normal;
    const kip = createLateKip();
    const history = [];
    const run = { kip, obstacles: [], notes: [], signs: [], speed: pace.start, distance: 0, frames: 0, extra: 0, got: 0, close: 0, room: 101, spare, safe: 0, over: false, wasRise: 0 };
    const metres = () => Math.round(Math.ceil(run.distance) * LATE_TUNING.SCORE_COEFFICIENT);
    let nextRoom = LATE_TUNING.ROOM_EVERY;

    /** A row of notes on the ground between two obstacles, or an arc over one. */
    function layNotes(ob) {
      const roll = rng();
      if (ob.type !== 'flyer' && roll < 0.4) {
        const mid = ob.x + ob.width / 2;
        for (let i = -2; i <= 2; i += 1) run.notes.push({ x: mid + i * run.speed * 4.6, rise: 100 - i * i * 8, phase: i });
      } else if (roll > 0.66 && ob.gapAfter > 240) {
        const from = ob.x + ob.width + ob.gapAfter * 0.42;
        for (let i = 0; i < 4; i += 1) run.notes.push({ x: from + i * 24, rise: 22, phase: i });
      }
    }

    function spawn() {
      const item = generateLateLecturePattern({ speed: run.speed, history, rng }).items[0];
      history.unshift(item.type);
      history.length = Math.min(history.length, LATE_TUNING.MAX_DUPLICATION);
      const ob = { ...item, x: seen + item.width, followed: false, gap: Infinity, look: Math.floor(rng() * 3), id: run.frames };
      run.obstacles.push(ob);
      layNotes(ob);
    }

    function clearance(ob) {
      const hit = kip.ducking ? KIP_HIT.duck : KIP_HIT.run;
      const box = lateObstacleHitbox(ob);
      if (KIP_BOX.x + hit.left >= box.right || KIP_BOX.x + hit.right <= box.left) return Infinity;
      return Math.max(kip.rise + hit.bottom - box.top, box.bottom - (kip.rise + hit.top));
    }

    function step(input = {}) {
      const out = {};
      if (run.over) return out;
      run.frames += 1;
      run.wasRise = kip.rise;
      const flying = kip.jumping;
      if (stepLateKip(kip, input, run.speed)) out.jump = true;
      if (flying && !kip.jumping) out.land = true;
      run.distance += run.speed;
      if (run.speed < pace.max) run.speed = Math.min(pace.max, run.speed + pace.accel);
      if (run.safe > 0) run.safe -= 1;

      if (metres() >= nextRoom) {
        nextRoom += LATE_TUNING.ROOM_EVERY;
        run.room = (1 + Math.floor(rng() * 6)) * 100 + 1 + Math.floor(rng() * 28);
        run.signs.push({ x: seen + 60, room: run.room, seen: false });
      }
      if (run.frames > LATE_TUNING.CLEAR_FRAMES) {
        const last = run.obstacles.at(-1);
        if (!last) spawn();
        else if (!last.followed && last.x + last.width > 0 && last.x + last.width + last.gapAfter < seen) { last.followed = true; spawn(); }
      }
      for (const s of run.signs) { s.x -= run.speed; if (!s.seen && s.x < seen * 0.7) { s.seen = true; out.room = s.room; } }
      for (const n of run.notes) {
        n.x -= run.speed;
        if (n.x > KIP_BOX.x - 8 && n.x < KIP_BOX.x + KIP_BOX.w + 8 && n.rise > kip.rise - 4 && n.rise < kip.rise + (kip.ducking ? 34 : 56)) { n.taken = true; run.got += 1; run.extra += LATE_TUNING.NOTE_POINTS; out.note = n; }
      }
      for (const ob of run.obstacles) {
        ob.x -= run.speed + ob.speedOffset;
        if (run.safe <= 0 && lateKipHits(kip, ob)) {
          if (run.spare) { run.spare = false; run.safe = 50; ob.hit = true; out.saved = ob; } else { run.over = true; out.crash = ob; return out; }
        }
        if (!ob.passed) {
          ob.gap = Math.min(ob.gap, clearance(ob));
          if (ob.x + ob.width < KIP_BOX.x) { ob.passed = true; if (!ob.hit && ob.gap < LATE_TUNING.CLOSE_CALL) { run.close += 1; run.extra += LATE_TUNING.CLOSE_POINTS; out.close = ob; } }
        }
      }
      run.obstacles = run.obstacles.filter((ob) => ob.x + ob.width > -60);
      run.notes = run.notes.filter((n) => !n.taken && n.x > -30);
      run.signs = run.signs.filter((s) => s.x > -160);
      return out;
    }

    return Object.assign(run, { step, metres, score: () => metres() + run.extra });
  }

  // ---------------------------------------------------------------- the game
  const COLORS = { text: '#fff6e0', hot: '#ffd36b', dim: '#ffc9a0', edge: '#0a0716', bar: '#872f93' };
  const K = 0.8; // pixels to a unit
  const GROUND = 214; // on the 480 x 270 view
  const SKIES = ['sunset', 'night', 'dawn'];
  const START = { sunset: 0, midnight: 1, dawn: 2 };
  const CELLS = { books: 0, tall_stack: 3, warn_sign: 4, paper_plane: 6 }; // in assets/lecture/things.png, 44 px each
  const strips = (time) => ['sky', 'far', 'campus', 'near', 'path'].map((part) => `lecture/${part}_${time}`);

  function create({ screen, actor, audio, prefs = {}, fx, look, onScore, onFinish, best = 0, rng = Math.random }) {
    const base = () => screen.H - 270;
    const run = createLateRun({ difficulty: normalizeDifficulty(prefs.difficulty), rng, spare: prefs.shields === 'on', width: screen.W / K });
    const input = { jumpPressed: false, jumpReleased: false, down: false };
    const first = START[prefs.backdrop] ?? 0;
    let acc = 0;
    let now = 0;
    let face = 'open';
    let faceUntil = 0;
    let beaten = false;
    let shown = 0;
    let hundred = 0;
    let quietUntil = 0;
    let crash = 0;
    const pull = (f, ms) => { face = f; faceUntil = now + ms; };
    const speak = (line, ms = 2600) => { if (now > quietUntil) { actor.say(line, ms); quietUntil = now + ms + 5000; } };
    const kipX = () => (KIP_BOX.x + KIP_BOX.w / 2) * K;
    const y = (rise) => base() + GROUND - rise * K;

    function tell(out) {
      if (out.jump) audio.jump();
      if (out.land) { audio.step(1); fx.burst(kipX(), y(0) - 1, 4, { colors: [COLORS.dim, '#7d4a74'], speed: 34, up: 14, gravity: 120, life: 260 }); }
      if (out.note) { audio.collect(run.got); fx.burst(out.note.x * K, y(out.note.rise), 6, { colors: ['#fff6e0', '#ffd36b'], speed: 50, life: 300 }); }
      if (out.close) { audio.coin(); pull('squeeze', 420); fx.word(kipX() + 22, y(run.kip.rise) - 44, 'CLOSE! +5', { color: '#ffd36b', edge: COLORS.edge }); }
      if (out.room) {
        audio.bell();
        fx.word(screen.W / 2, base() + 78, `LECTURE MOVED TO ROOM ${out.room}`, { color: '#ffd36b', edge: COLORS.edge, life: 2400, rise: 6 });
        speak(pickOne(GAME_QUIPS.late_lecture.milestone));
      }
      if (out.saved) { audio.miss(); fx.shake(3); fx.flash('#3aa39a', 160, 0.3); fx.word(kipX() + 20, y(run.kip.rise) - 48, 'SAVED BY THE COFFEE', { color: '#8fe0d0', edge: COLORS.edge }); pull('wow', 800); }
      if (out.crash) {
        crash = 1;
        audio.lose();
        fx.shake(5);
        fx.flash('#fff6e0', 120, 0.5);
        fx.burst(kipX() + 12, y(run.kip.rise) - 18, 22, { colors: ['#fff6e0', '#ffd36b', '#d8434a', '#7cc0f5'], speed: 120, up: 50, size: 2, life: 800 });
        const score = run.score();
        onScore(score);
        onFinish(score, { title: score >= 600 ? 'So very nearly' : 'Tripped at nine', happy: score >= 400, rows: [['Metres run', run.metres()], ['Notes picked up', run.got], ['Close calls', run.close], ['The lecture is in', `Room ${run.room}`]] });
      }
    }

    /** One strip, drawn as often as it takes to fill the screen. */
    function strip(g, name, off, top) {
      const p = pic(name);
      if (!p) return;
      for (let x = -(Math.round(off) % 640); x < screen.W; x += 640) g.img(p, x, top);
    }
    function campus(g, time, scroll) {
      const b = base();
      const [sky, far, buildings, near, path] = strips(time);
      g.img(pic(sky), Math.round((screen.W - 640) / 2), screen.H - 360);
      strip(g, far, scroll * 0.08, b + 66);
      strip(g, buildings, scroll * 0.3, b + 64);
      strip(g, near, scroll * 0.72, b + 140);
      strip(g, path, scroll, b + GROUND);
    }

    function drawSign(g, x, room) {
      const [w, top] = [92, y(0) - 74];
      for (const q of [x + 12, x + w - 16]) { g.rect(q, top + 20, 5, 54, '#0a0716'); g.rect(q + 1, top + 20, 2, 53, '#8f5a3c'); }
      g.rr(x, top, w, 36, 3, '#0a0716'); g.rr(x + 1, top + 1, w - 2, 34, 2, '#235c3c'); g.rect(x + 4, top + 4, w - 8, 28, '#16402b'); g.hline(x + 3, top + 1, w - 6, '#3f9a5b');
      draw(g, x + w / 2, top + 8, 'LECTURE NOW IN', { size: 's', color: '#9be07c', align: 'c' });
      draw(g, x + w / 2, top + 17, `ROOM ${room}`, { color: '#fff6e0', align: 'c' });
    }

    function drawObstacle(g, ob, shift) {
      const sheet = pic('lecture/things');
      if (!sheet) return;
      const x = (ob.x + shift) * K;
      const cell = (i, mid, top) => g.x.drawImage(sheet, i * 44, 0, 44, 44, Math.round(mid) - 22, Math.round(top), 44, 44);
      if (ob.type === 'flyer') {
        const flap = Math.floor(now / 110) % 2;
        const mid = x + (ob.width * K) / 2;
        g.x.globalAlpha = 0.3; g.rr(Math.round(mid) - 12, y(0) + 5, 24, 3, 1, '#0a0716'); g.x.globalAlpha = 1;
        cell((ob.look === 2 ? 6 : 8) + flap, mid, y(ob.base + 20) - 26);
        return;
      }
      const each = OBSTACLE_TYPES[ob.kind].w * K;
      const kind = ob.type === 'small' ? ob.look : ob.kind === 'tall_stack' ? (ob.look === 1 ? 5 : 3) : 4;
      g.x.globalAlpha = 0.35; g.rr(Math.round(x) - 1, y(0) + 2, Math.round(ob.width * K) + 4, 4, 2, '#0a0716'); g.x.globalAlpha = 1;
      for (let i = 0; i < ob.size; i += 1) cell(kind, x + each * (i + 0.5), y(0) - 41);
    }

    return {
      colors: COLORS,
      run,
      greets: true,
      pace: () => 1 + (run.speed - 6) * 0.045,
      hudNote: () => `ROOM ${run.room}`,
      pause() { input.down = false; input.jumpPressed = false; },
      update(dt, over) {
        now += dt;
        if (over || run.over) { crash += dt; return; }
        acc += dt;
        while (acc >= LATE_TUNING.FRAME_MS && !run.over) {
          acc -= LATE_TUNING.FRAME_MS;
          const out = run.step(input);
          input.jumpPressed = false;
          input.jumpReleased = false;
          tell(out);
          if (run.over) return;
        }
        const score = run.score();
        if (score !== shown) { shown = score; onScore(score); }
        const h = Math.floor(run.metres() / 100);
        if (h > hundred) { hundred = h; audio.coin(); }
        if (!beaten && best > 0 && score > best) { beaten = true; fx.word(screen.W / 2, base() + 58, 'NEW BEST!', { color: '#ffd36b', edge: COLORS.edge, scale: 2, life: 1500 }); }
        if (run.speed > 11 && now > faceUntil) face = 'squeeze';
      },
      pointer(type, px, py, e) {
        if (type === 'down' && !e?.button) input.jumpPressed = true;
        if (type === 'down' && e?.button === 2) input.down = true;
        if (type === 'up') { input.jumpReleased = true; if (e?.button === 2) input.down = false; }
      },
      key(type, code, e) {
        const jump = code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
        const down = code === 'ArrowDown' || code === 'KeyS';
        if (!jump && !down) return false;
        if (down) input.down = type === 'down';
        else if (type === 'up') input.jumpReleased = true;
        else if (!e?.repeat) input.jumpPressed = true;
        return true;
      },
      draw(g) {
        const part = run.over ? 0 : acc / LATE_TUNING.FRAME_MS;
        const scroll = (run.distance + run.speed * part) * K;
        // the time of day, and the next one fading in over the last stretch
        const t = run.metres() / LATE_TUNING.SKY_EVERY;
        const at = SKIES[(first + Math.floor(t)) % 3];
        const next = SKIES[(first + Math.floor(t) + 1) % 3];
        campus(g, at, scroll);
        const u = (t % 1 - 0.84) / 0.16;
        if (u > 0) { g.x.globalAlpha = u; campus(g, next, scroll); g.x.globalAlpha = 1; }

        for (const s of run.signs) drawSign(g, Math.round((s.x - run.speed * part) * K), s.room);
        const sheet = pic('lecture/things');
        for (const n of run.notes) {
          const f = [10, 11, 12, 11][Math.floor(now / 110 + n.phase) & 3];
          if (sheet) g.x.drawImage(sheet, f * 44, 0, 44, 44, Math.round((n.x - run.speed * part) * K) - 22, Math.round(y(n.rise) - 22 + (still() ? 0 : Math.sin(now / 180 + n.phase) * 1.5)), 44, 44);
        }
        for (const ob of run.obstacles) drawObstacle(g, ob, -(run.speed + ob.speedOffset) * part);

        // Kip
        const { kip } = run;
        const rise = run.over ? kip.rise : run.wasRise + (kip.rise - run.wasRise) * Math.max(part, 0.001);
        const wide = Math.max(8, 26 - rise * 0.18);
        g.x.globalAlpha = 0.35; g.rr(Math.round(kipX() - wide / 2), y(0) + 2, Math.round(wide), 4, 2, '#0a0716'); g.x.globalAlpha = 1;
        const blink = run.safe > 0 && Math.floor(run.safe / 4) % 2;
        const pose = run.over ? 'hurt' : kip.jumping ? 'jump' : kip.ducking ? 'duck' : 'run';
        if (!blink) drawMini(g, kipX() + (pose === 'duck' ? 5 : 0), y(rise) + 1, { look, t: now * (0.8 + run.speed / 16), pose, face: run.over ? 'hurt' : kip.jumping && now > faceUntil ? 'wow' : now < faceUntil || run.speed > 11 ? face : 'open', lean: run.over ? 0 : 0.7 });
        if (run.spare && sheet) { pool(g, kipX() - 26, y(rise) - 26, 11, '#8fe0d0', 0.12, 2); g.x.drawImage(sheet, 13 * 44, 0, 44, 44, Math.round(kipX()) - 48, Math.round(y(rise) - 46 + Math.sin(now / 240) * 2), 44, 44); }
        // wind, once he is really moving
        if (!run.over && run.speed > 8 && !still()) for (let i = 0; i < Math.min(7, run.speed - 6); i += 1) { const len = 14 + ((i * 37) % 22); const x = screen.W - ((scroll * (1.3 + (i % 3) * 0.2) + i * 173) % (screen.W + 60)); g.x.globalAlpha = 0.35; g.hline(x, base() + 88 + ((i * 53) % 104), len, '#fff6e0'); g.x.globalAlpha = 1; }

        if (run.frames < LATE_TUNING.CLEAR_FRAMES + 60 && !run.over) {
          const line = 'SPACE TO JUMP, HOLD FOR HIGHER   DOWN TO DUCK';
          g.rr(screen.W / 2 - width(line) / 2 - 7, base() + 96, width(line) + 14, 15, 3, COLORS.edge);
          draw(g, screen.W / 2, base() + 100, line, { color: COLORS.hot, align: 'c' });
        }
        if (crash < 1500) actor.drawBubble(g, { x: kipX() + 18, y: y(rise) - 36 }, screen.W, 1);
      },
    };
  }

  registerGame({ id: 'late_lecture', create, pictures: [...SKIES.flatMap(strips), 'lecture/things'] });

  const api = {
    LATE_TUNING,
    KIP_BOX,
    OBSTACLE_TYPES,
    computeLateLectureMinFairGap,
    generateLateLecturePattern,
    createLateKip,
    stepLateKip,
    lateObstacleHitbox,
    lateKipHits,
    createLateRun,
  };
  parts.lateLecture = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
