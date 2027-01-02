/* ======================================================================
   AY-VEE · PELVY
   the companion: a small lantern with three rings. every ring is a stack he holds for you.

   α1.7 · he is in the room now. until α1.6 he was a flat drawing laid over the finished picture: he could not go behind
   her, never got smaller, and his light fell on nothing. Here is who he is: what he wants, how he gets there, what he
   catches. What he is made of, and how each room draws him, is pelvy-body.js.
   His kit is as it always was: he chases her Echoes, a stack is a ring, at three he can't sit still, and on a Focus he
   goes inside her and gives it all back. Nothing about what he earns has changed.

   Everything of his is measured in R, from the middle of the room: x right, y up, z toward you.

   CONTENTS
     · what he remembers
     · the water (only for the flat selves, who have no floor of their own)
     · the Echoes: thrown, flying, caught
     · the motes she gives him
     · what he feels like doing (PV_IDEAS), and what stops him
     · how he gets there: springs, so he overshoots, swings and lands
     · one frame
   ====================================================================== */

const PV = {
  p: [0, 0, 0], // where he is
  v: [0, 0, 0], // how he moves, in R a second
  host: [0, 0, 0], // her middle
  eyeAt: 3.1, // how far from the middle of the room you stand
  floor: -1.12, // how low the floor is
  seated: '', // whose room he took his place in
  lx: 0, // where he is in the window
  ly: 0,
  up: [0, 1, 0], // which way his top points, and how fast that swings
  upV: [0, 0, 0],
  lag: [0, 0, 0], // where his tassels think he still is
  path: [], // where he was a moment ago
  turn: 0, // how far his body has turned, and his rings
  spun: 0,
  idea: null, // what he feels like doing
  hit: 0, // a hit going through him
  punched: 0,
  loop: 0, // what is left of a loop he is making, and which way it goes
  loopWay: [1, 0],
  got: 0, // what is left of the flash of a catch
  fill: 0, // how full he is, 0 to 1
  held: -1, // how many rings were lit a moment ago
  ring: [1, 1, 1], // how far each ring has come home since it was won
  hopT: 1, // until his next hop, and on which side of her he asks
  side: -1,
  in: 0, // how far he is inside her, in a Focus
  charge: 0,
  seen: 1,
  fullT: 0,
  moved: -1, // the last frame he moved in, and the last one somebody stood in the card
  card: -1,
  chase: [], // the Echoes in the air
  lastThrow: 0,
  motes: [], // what she gives him
  moteAcc: 0,
  // the water
  buf: [],
  pool: [],
  w: 0,
  h: 0,
  scratch: null,
  sx: null,
  tick: 0,
  caughtAt: 0,
};
const pvFar = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// with calm light, or where the system asks for less motion, he neither hops nor loops
const pvStill = window.matchMedia('(prefers-reduced-motion: reduce)');
const lessMotionStage = () => pvStill.matches;
const pvQuiet = () => calm || lessMotionStage();

// ---- the water ----
// where the flat self on the stage stands this frame
function pelvyHost() {
  return shape === 'bode' ? [bx, by] : [cx, cy];
}
const PV_CATCH = 1.7; // the box caught around her, in R either side of her middle
/* catches her (a box around her, not the whole stage) into a small buffer. α1.5.2: he keeps them by age. he used to
   keep the last 40, and at 120 frames a second 40 catches are 0.67 s, while on a slow song he looks 0.8 s back or
   more: there was nothing that old, so her reflection was never there (AV2). */
const PV_KEEP = 1.2, // seconds of her he remembers (he never looks further back than 1.13 s)
  PV_EVERY = 1 / 80; // and never more than about 75 catches a second, however fast the screen is
function pelvyGrab() {
  const hb = pelvyHost(),
    half = R * PV_CATCH;
  const w = Math.max(96, Math.round(half * 2 * 0.75)),
    h = w;
  if (w !== PV.w || h !== PV.h) {
    PV.w = w;
    PV.h = h;
    PV.pool = [];
    PV.buf = [];
    PV.scratch = document.createElement('canvas');
    PV.scratch.width = w;
    PV.scratch.height = h;
    PV.sx = PV.scratch.getContext('2d');
  }
  const now = performance.now() / 1000;
  while (PV.buf.length && now - PV.buf[0].t > PV_KEEP) PV.pool.push(PV.buf.shift().cv);
  let cv = PV.pool.pop() || null;
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
  }
  const g = cv.getContext('2d');
  g.globalCompositeOperation = 'copy';
  g.drawImage(c, (hb[0] - half) * DPR, (hb[1] - half) * DPR, half * 2 * DPR, half * 2 * DPR, 0, 0, w, h);
  PV.buf.push({ cv: cv, t: now, x: hb[0], y: hb[1] });
  PV.caughtAt = now;
}
// the water: lays a catch back under her, mirrored at her floor, fading downward, rippling with the bass
function pelvyWater(pick, alpha, squash, wide, drop, now) {
  const half = R * PV_CATCH,
    w = PV.w,
    h = PV.h,
    g = PV.sx;
  const floorY = pick.y + R * 1.12 + drop; // where she meets the floor
  // in the catch, the row that sits on the floor line
  const fr = clamp((R * 1.12) / (half * 2) + 0.5, 0, 1);
  g.globalCompositeOperation = 'copy';
  g.drawImage(pick.cv, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(Math.max(0, fr - 0.55), 'rgba(0,0,0,0.15)');
  fade.addColorStop(fr, 'rgba(0,0,0,1)');
  fade.addColorStop(Math.min(1, fr + 0.01), 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  const dw = half * 2 * wide,
    x0 = pick.x - dw / 2;
  ex.save();
  ex.beginPath();
  ex.rect(0, floorY, W, H - floorY);
  ex.clip();
  ex.globalCompositeOperation = 'lighter';
  ex.imageSmoothingEnabled = true;
  // drawn in thin strips, each pushed a little sideways: the ripple. deeper bass, wider ripple.
  const strips = 22,
    amp = R * (0.012 + sub * 0.05);
  for (let i = 0; i < strips; i++) {
    const s0 = (fr * h * i) / strips,
      s1 = (fr * h * (i + 1)) / strips;
    const depthK = 1 - i / strips; // 1 far from the floor line (deep in the water), 0 at the contact
    const off = Math.sin(i * 0.9 + now * 3.1) * amp * (0.3 + depthK);
    // a source row at s maps to floorY + (floor row - s) * squash, in screen px
    const yA = floorY + ((fr * h - s1) / h) * half * 2 * squash,
      yB = floorY + ((fr * h - s0) / h) * half * 2 * squash;
    ex.globalAlpha = Math.min(1, alpha);
    ex.save();
    ex.translate(0, yA + yB);
    ex.scale(1, -1);
    ex.drawImage(PV.scratch, 0, s0, w, s1 - s0, x0 + off, yA, dw, yB - yA);
    ex.restore();
  }
  ex.restore();
  ex.globalAlpha = 1;
}
// the water, one frame: a catch of her from a beat ago, laid back under her
function pelvyUnder() {
  const now = performance.now() / 1000,
    hostFF = ff.on && ff.shape === shape,
    late = clamp(pulseLive() ? pulsePeriod * (pulsePeriod < 0.33 ? 2 : 1) : 0.5, 0.3, 0.9) * (1 + sub * 0.25);
  let pick = null;
  for (let i = PV.buf.length - 1; i >= 0 && !pick; i--) if (PV.buf[i].t <= now - late) pick = PV.buf[i];
  /* α1.3: he gives it back a beat late, so catching every second frame loses nothing */
  if ((PV.tick = (PV.tick | 0) + 1) & 1 && !(now - PV.caughtAt < PV_EVERY)) pelvyGrab();
  if (!pick) return;
  const wide = hostFF ? 1 + Math.min(1, FF.b + FF.w) * 0.6 : 1,
    alpha = clamp((hostFF ? 0.42 : 0.34) * (0.8 + sub * 0.5), 0, 0.6);
  pelvyWater(pick, alpha, 0.5 + sub * 0.12, wide, sub * R * 0.04, now);
  /* α1.3.1, three stacks: he gives his echo twice. one more return, lower and wider still. */
  if (hostFF && ff.level >= 3) pelvyWater(pick, alpha * 0.45 * Math.min(1, FF.b + FF.w), 0.75, wide * 1.3, R * 0.22, now + 0.7);
}

// ---- the Echoes ----
// her bursts throw an Echo his way now and then (at most one every three seconds); it flies out and fades
function pelvyThrow(p) {
  if (!LY.pelvy || ff.on) return;
  const now = performance.now() / 1000;
  // (in a tab nobody looks at the ears go on and nothing flies: without the second half they would pile up there)
  if (now - PV.lastThrow < AV.PELVY.throwEvery || PV.chase.length >= 2) return;
  PV.lastThrow = now;
  const a = Math.random() * Math.PI * 2,
    v = 1.6 + p * 1.4,
    out = [Math.cos(a), Math.sin(a) * 0.6, pelvyRoom().flat ? 0.1 : Math.sin(a * 2 + 1) * 0.55];
  PV.chase.push({
    p: out.map((q, i) => PV.host[i] + q * 0.6),
    v: out.map((q) => q * v),
    life: AV.PELVY.echoLife,
  });
}
const PV_REACH = 0.25; // how near an Echo has to be for him to have it
// the Echoes in the air: they slow, fade, and are caught when he reaches them
function pelvyCatch(h) {
  for (let i = PV.chase.length - 1; i >= 0; i--) {
    const m = PV.chase[i];
    for (let k = 0; k < 3; k++) {
      m.p[k] += m.v[k] * h;
      m.v[k] *= Math.exp(-h * 1.8);
    }
    m.p[1] = Math.max(PV.floor + 0.12, m.p[1]);
    m.life -= h;
    if (pvFar(m.p, PV.p) < PV_REACH) {
      PV.chase.splice(i, 1);
      you.caught = (you.caught || 0) + 1;
      earn(AV.PELVY.catchWorth);
      PV.got = 1;
      PV.hit = 1;
      pelvyLoop();
    } else if (m.life <= 0) PV.chase.splice(i, 1);
  }
}

// ---- the motes ----
/* what she gives him while she is heard: small threads of her own colour that leave her and turn his on the way. there are
   few of them: until α1.6 they were up to forty pale dots, and read as specks round him */
function pelvyMotes(h) {
  if (listening && !ff.on && PV.seen > 0.5) PV.moteAcc += h * (1.2 + sub * 4 + vox * 3) * (calm ? 0.5 : 1);
  while (PV.moteAcc >= 1) {
    PV.moteAcc -= 1;
    if (PV.motes.length >= 12) continue;
    const a = Math.random() * Math.PI * 2;
    PV.motes.push({
      from: [PV.host[0] + Math.cos(a) * 0.3, PV.host[1] + (Math.random() - 0.35) * 0.9, PV.host[2] + Math.sin(a) * 0.3],
      by: [(Math.random() - 0.5) * 0.9, 0.3 + Math.random() * 0.5, (Math.random() - 0.5) * 0.9],
      q: 0,
      sp: 0.55 + Math.random() * 0.5,
    });
  }
  for (let i = PV.motes.length - 1; i >= 0; i--) {
    PV.motes[i].q += h * PV.motes[i].sp;
    if (PV.motes[i].q >= 1) PV.motes.splice(i, 1);
  }
}
// where a mote is, q of the way from her to him
function moteAt(m, q) {
  const e = smooth01(q),
    b = Math.sin(Math.PI * q);
  return [0, 1, 2].map((k) => lerp(m.from[k], PV.p[k], e) + m.by[k] * b);
}

// ---- what he feels like doing ----
/* each is a way to spend a few seconds: for how long, how likely (in a quiet song, in a loud one), and where he wants to be at
   second s of it. he never does the same thing twice running. I is the idea itself: which side, which way round, its own luck */
const PV_IDEAS = {
  // round her: behind her, past you, behind her again
  round: {
    lasts: 7,
    quiet: 3,
    loud: 4,
    at: (I, s) => {
      const a = I.a + I.way * s * (0.85 + 0.75 * PV.fill);
      return [Math.cos(a) * 1.55, 0.18 + 0.42 * Math.sin(a * 1.6 + I.ph), Math.sin(a) * 1.25];
    },
  },
  // comes right up to you, off to one side, and has a look
  look: {
    lasts: 3.2,
    quiet: 2,
    loud: 1,
    near: true,
    at: (I, s) => {
      const z = PV.eyeAt * 0.44,
        wide = ((W * 0.2) / R) * ((PV.eyeAt - z) / PV.eyeAt),
        place = [I.way * (wide + 0.05 * Math.sin(s * 1.7)), 0.12 + 0.06 * Math.sin(s * 2.6), z],
        room = pelvyRoom();
      return v3.sub(room.facing ? room.facing(place) : place, PV.host);
    },
  },
  // hides behind her, and looks out from one side, then from the other
  peek: {
    lasts: 5.2,
    quiet: 2,
    loud: 1,
    close: true,
    at: (I, s) => {
      const out = (s > 1.1 && s < 2.3) || (s > 3.3 && s < 4.6),
        side = s < 2.8 ? I.way : -I.way;
      return [out ? side * 0.62 : side * 0.08, out ? 0.42 : 0.22, -0.72];
    },
  },
  // low over the floor beside her, and looks up at her
  rest: {
    lasts: 5,
    quiet: 3,
    loud: 0.4,
    at: (I, s) => [I.way * (1 + 0.12 * Math.sin(s * 0.9)), PV.floor - PV.host[1] + 0.3 + 0.05 * Math.sin(s * 2.1), 0.55],
  },
};
// on someone who never stays put there is nothing to hide behind: then he tags along
const PV_TAG = {
  lasts: 5,
  near: true,
  at: (I, s) => [Math.cos(I.a + s * 2.4 * I.way) * 0.55, 0.3, Math.sin(I.a + s * 2.4 * I.way) * 0.55],
};
function pelvyThink(h) {
  const I = PV.idea;
  if (I && (I.s += h) < I.kind.lasts) return;
  const room = pelvyRoom(),
    loud = clamp(Ii, 0, 1),
    was = I && (I.kind === PV_TAG ? PV_IDEAS.peek : I.kind),
    may = Object.values(PV_IDEAS).filter((k) => k !== was),
    much = (k) => lerp(k.quiet, k.loud, loud);
  let pick = Math.random() * may.reduce((n, k) => n + much(k), 0),
    kind = may[0];
  for (const k of may) {
    kind = k;
    pick -= much(k);
    if (pick <= 0) break;
  }
  if (kind === PV_IDEAS.peek && (room.flies || room.flat)) kind = PV_TAG;
  PV.idea = {
    kind,
    s: 0,
    way: Math.random() < 0.5 ? -1 : 1,
    a: Math.atan2(PV.p[2] - PV.host[2], PV.p[0] - PV.host[0]),
    ph: Math.random() * 6,
  };
}
/* three stacks and he can't help himself: in front of her, where you both see him, he hops at her and back, as if asking:
   PLEASE PLEASE PLEASE (Nate, 23 Nov) */
function pelvyPlease(h) {
  const side = PV.side;
  PV.hopT -= h;
  if (PV.hopT <= 0 && !pvQuiet()) {
    PV.hopT = 0.85 + Math.random() * 0.5;
    PV.v[0] -= side * 3.1;
    PV.v[1] += 1.9;
    PV.v[2] -= 1.2;
    if (Math.random() < 0.25) PV.side = -side; // and now and then right past her, to ask from the other side
  }
  return [side * 1.05, 0.12, 0.72];
}
/* what he wants right now: a place, how hard he pulls toward it (k) and how much he is held back (c). less held back than it
   takes to stop dead: that is the overshoot, and the play */
const PV_WANT = { at: [0, 0, 0], k: 7, c: 3.2 };
function pelvyWant(h, hostFF) {
  const H = PV.host,
    go = (at, k, c) => Object.assign(PV_WANT, { at, k, c });
  if (hostFF && ff.t < 0.35) return go(PV.p.slice(), 0, 9); // he charges up: the only time he is ever still
  if (hostFF) return go(H.slice(), 170, 21);
  let best = null,
    bd = 1e9;
  for (const m of PV.chase) {
    const d = pvFar(m.p, PV.p);
    if (d < bd) {
      bd = d;
      best = m;
    }
  }
  if (best)
    return go(
      [0, 1, 2].map((i) => best.p[i] + best.v[i] * 0.12),
      calm ? 13 : 34,
      calm ? 5 : 7,
    );
  const at = you.charges >= AV.PELVY.maxStacks ? pelvyPlease(h) : PV.idea.kind.at(PV.idea, PV.idea.s);
  return go(
    [0, 1, 2].map((i) => H[i] + at[i]),
    9 + 9 * PV.fill,
    3.6 + PV.fill,
  );
}
/* what stops him: the floor, the edge of what you see, and her. she is not a thing to fly through, except in a Focus; and where
   the room cannot hide him behind her, he stays in front */
function pelvyKeep(h, hostFF) {
  const p = PV.p,
    v = PV.v,
    room = pelvyRoom(),
    [at] = room.window(p),
    top = Math.min(1.15, ((cy * 0.55) / R) * ((PV.eyeAt - p[2]) / PV.eyeAt)),
    push = (i, by) => (v[i] += by * h * 60);
  if (p[1] < PV.floor + 0.34) push(1, (PV.floor + 0.34 - p[1]) * 2);
  if (p[1] > top) push(1, (top - p[1]) * 2.5);
  if (at < W * 0.05 || at > W * 0.95) push(0, ((clamp(at, W * 0.05, W * 0.95) - at) / R) * 1.6);
  if (room.flat && p[2] < 0.12) push(2, (0.12 - p[2]) * 2);
  if (p[2] > PV.eyeAt * 0.55) push(2, (PV.eyeAt * 0.55 - p[2]) * 2);
  if (hostFF || room.flat) return;
  const dx = p[0] - PV.host[0],
    dz = p[2] - PV.host[2],
    d = Math.hypot(dx, dz) || 1e-3;
  if (d < room.body) {
    push(0, (dx / d) * (room.body - d) * 3.2);
    push(2, (dz / d) * (room.body - d) * 3.2);
  }
}

// ---- how he gets there ----
// his top leans into where he is going and swings when he stops; what hangs from him comes after
function pelvySwing(h) {
  const v = PV.v,
    look = PV.idea && PV.idea.kind === PV_IDEAS.look ? 0.28 * Math.sin(PV.idea.s * 1.9) * PV.idea.way : 0,
    to = [clamp(v[0] * 0.26, -0.9, 0.9) + look, 1, clamp(v[2] * 0.26, -0.9, 0.9)],
    l = Math.hypot(...to);
  for (let i = 0; i < 3; i++) {
    PV.upV[i] += ((to[i] / l - PV.up[i]) * 120 - PV.upV[i] * 9) * h;
    PV.up[i] += PV.upV[i] * h;
    PV.lag[i] += (PV.p[i] - PV.lag[i]) * (1 - Math.exp(-h * 11));
  }
  const n = Math.hypot(...PV.up) || 1;
  for (let i = 0; i < 3; i++) PV.up[i] /= n;
}
// the song in him: a hit pops him up and opens his rings a little
function pelvyFeel(h) {
  if (punch > PV.punched + 0.25) {
    const k = clamp(punch, 0, 1) * (pvQuiet() ? 0.3 : 1);
    PV.v[1] += 0.85 * k;
    PV.hit = Math.max(PV.hit, 0.75 * k);
  }
  PV.punched = punch;
  PV.hit *= Math.exp(-h * 7);
  PV.got = Math.max(0, PV.got - h / 0.45);
  PV.loop = Math.max(0, PV.loop - h / 0.62);
  PV.turn += h * (0.9 + 2.2 * PV.hit + 5 * PV.loop);
  PV.spun += h * (1 + 1.6 * PV.fill + 3 * PV.hit);
  for (let i = 0; i < 3; i++) PV.ring[i] = Math.min(1, PV.ring[i] + h / 1.1);
}
function pelvyStep(h, hostFF) {
  pelvyThink(h);
  pelvyFeel(h);
  const T = pelvyWant(h, hostFF);
  for (let i = 0; i < 3; i++) PV.v[i] += ((T.at[i] - PV.p[i]) * T.k - PV.v[i] * T.c) * h;
  pelvyKeep(h, hostFF);
  for (let i = 0; i < 3; i++) PV.p[i] += PV.v[i] * h;
  // his tassels may brush the floor, never go into it
  const low = PV.floor + 0.24;
  if (PV.p[1] < low) {
    PV.p[1] = low;
    PV.v[1] = Math.abs(PV.v[1]) * 0.4;
  }
  pelvySwing(h);
  pelvyCatch(h);
  pelvyMotes(h);
}
// a room he was not in a moment ago: he starts beside her, and nothing of the other room comes along
function pelvySeat() {
  PV.seated = shape;
  PV.p = [PV.host[0] - 1.45, PV.host[1] - 0.3, PV.host[2] + 0.5];
  PV.lag = PV.p.slice();
  PV.v = [0, 0, 0];
  PV.up = [0, 1, 0];
  PV.upV = [0, 0, 0];
  PV.idea = null;
  PV.path.length = PV.chase.length = PV.motes.length = 0;
}
/* his stacks: a new one is a ring you see him win. it opens wide round him, falls in, and he makes a loop for it. the ones he
   already had when you came in are simply there */
function pelvyStacks() {
  // in a Focus: what he is giving, and what he kept
  const has = Math.min(AV.PELVY.maxStacks, you.charges + (ff.on && ff.shape === shape ? ff.level || 1 : 0));
  if (has > PV.held && PV.held >= 0 && !ff.on) {
    for (let i = PV.held; i < has; i++) PV.ring[i] = 0;
    PV.hit = 1;
    PV.side = PV.p[0] < PV.host[0] ? -1 : 1;
    pelvyLoop();
  }
  PV.held = has;
}

// ---- one frame ----
/* how much of him you see in a Focus. he stays inside her, and she lets go through him; only in Wren he is gone into the cascade,
   and comes out of it at the end */
function pelvySeen(hostFF) {
  if (!hostFF) return 1;
  if (shape === 'cyn') return clamp(1 - (ff.t - 1.2) / 0.3, 0, 1) + clamp((ff.t - ff.dur + 2) / 1.5, 0, 1);
  return 1;
}
/* moves him, once a frame, whoever asks first: the standing rooms ask before they draw themselves, because his light falls on
   them. by d seconds, in steps no longer than an eightieth of one */
function pelvyMove(d) {
  if (PV.moved === clk) return;
  PV.moved = clk;
  const room = pelvyRoom(),
    hostFF = ff.on && ff.shape === shape;
  room.tell();
  const fresh = PV.seated !== shape || !PV.lx;
  if (fresh) pelvySeat();
  pelvyStacks();
  // how full he looks goes there, it never jumps; and what he took into a Focus he has until he has given it
  const full = hostFF ? 1 : clamp((you.charges + you.echo / ECHO_MAX) / AV.PELVY.maxStacks, 0, 1);
  PV.fill += (full - PV.fill) * (fresh ? 1 : 1 - Math.exp(-d * 2.5));
  PV.fullT = you.charges >= AV.PELVY.maxStacks && !ff.on ? Math.min(PV.fullT + d / 25, 1) : Math.max(0, PV.fullT - d * 2);
  PV.charge = hostFF && ff.t < 0.35 ? Math.min(1, PV.charge + d / 0.35) : Math.max(0, PV.charge - d * 2);
  PV.in += ((hostFF && ff.t > 0.35 ? 1 : 0) - PV.in) * (1 - Math.exp(-d * 7));
  PV.seen = pelvySeen(hostFF);
  const n = Math.max(1, Math.ceil(d / 0.0125 - 0.01));
  for (let i = 0; i < n && d > 0; i++) pelvyStep(d / n, hostFF);
  // a loop is laid over where he is: it starts and ends exactly there
  pelvyPath();
  [PV.lx, PV.ly] = room.window(pelvyAt());
}
// where he is drawn: his place, and round the loop if he is making one
function pelvyAt() {
  if (PV.loop <= 0) return PV.p;
  const a = 2 * Math.PI * smooth01(1 - PV.loop),
    r = 0.24;
  return [PV.p[0] + PV.loopWay[0] * Math.sin(a) * r, PV.p[1] + (1 - Math.cos(a)) * r, PV.p[2] + PV.loopWay[1] * Math.sin(a) * r];
}
// a loop, for a catch and for a ring: the way he was going anyway. one at a time
function pelvyLoop() {
  if (pvQuiet() || PV.loop > 0) return;
  const s = Math.hypot(PV.v[0], PV.v[2]) || 1;
  PV.loop = 1;
  PV.loopWay = [PV.v[0] / s, PV.v[2] / s];
}
/* α1.5a (a long straight line behind him): the trail kept twelve frames, not a time. it keeps a quarter of a second of his path,
   whatever the screen; a jump clears it instead of being drawn as a line */
const PV_PATH = 0.25;
function pelvyPath() {
  const P1 = PV.path,
    at = pelvyAt(),
    last = P1[P1.length - 1];
  if (last && pvFar(at, last.p) > 0.9) P1.length = 0;
  if (!last || clk - last.t > 1 / 75) P1.push({ p: at.slice(), t: clk });
  while (P1.length && clk - P1[0].t > PV_PATH) P1.shift();
}
// Pelvy, one frame, after the room: the plate's own mark, and, where nobody stands in the card, the water and the flat drawing of him
function pelvyFrame(d) {
  const pl = document.getElementById('pelvy');
  if (pl) pl.classList.toggle('full', you.charges >= AV.PELVY.maxStacks && !ff.on);
  const stands = PV.card === clk;
  if (PV.dirty) ex.clearRect(0, 0, ec.width, ec.height); // his layer starts clean every frame: nothing of him piles up
  PV.dirty = !stands && LY.pelvy;
  if (!LY.pelvy) {
    PV.buf.length = PV.motes.length = PV.chase.length = 0;
    return;
  }
  pelvyMove(d);
  if (stands) return;
  pelvyUnder();
  pelvyDraw();
  if (ff.on && ff.shape === shape && PV.in > 0.5 && PV.seen > 0.01) pelvyGiving(PV.lx, PV.ly, R / 85, performance.now() / 1000);
  ex.globalAlpha = 1;
  ex.globalCompositeOperation = 'source-over';
}
