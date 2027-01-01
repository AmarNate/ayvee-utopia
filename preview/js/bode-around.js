/* ======================================================================
   AY-VEE · BOD-E · WHAT COMES OFF HER (α1.6 sketch)
   everything that is hers and is not a spark: the circles that carry what she feels into the room, the hoops of the quiet
   things, the thread, her two lines, her hair, the rays and the small lights far off. and what every sound sets off.

   CONTENTS
     · circles, hoops, rays, lights
     · the thread: one held line, where her two halves meet
     · her two lines
     · her hair
     · what lands (bdTake), a finger on her (bdPoke), letting go (bdSpread)
     · one step of it all (lightStep)
   ====================================================================== */

const RAYS = Array.from({ length: 200 }, (_, i) => ({ life: 9, max: 0, d: 0, sp: 0, dir: [1, 0, 0], ci: i % 10, dim: 1, rank: i / 200 }));
const LAMPS = Array.from({ length: 9 }, (_, i) => ({
  at: [(i % 2 ? 1 : -1) * (1.7 + Math.random() * 2.2), -1 + Math.random() * 2.6, -3.6 + Math.random() * 4.2],
  ci: (i * 3 + 1) % 10,
  r: 0.5 + Math.random() * 0.6,
  ph: Math.random() * 6.28,
  sp: 0.5 + Math.random() * 0.6,
  on: 0.5,
  hit: 0,
}));
function circle(scale, a, ci) {
  if (LT.ringGap > 0) return;
  const loose = LT.rings.filter((g) => !g.stay);
  if (loose.length > 2) LT.rings.splice(LT.rings.indexOf(loose[0]), 1); // only a few at a time
  LT.rings.push({ age: 0, scale, a, ci, stay: 0, at: RIG.at ? RIG.at.heart.slice() : [0, 0, 0] });
  LT.ringGap = 0.5;
}
function hoop(a, band, ci, clear) {
  if (clear < 0.45 || LT.hoopGap[band] > 0) return;
  LT.hoopGap[band] = 0.17;
  LT.hoops.push({ age: 0, a: 0.35 + 0.65 * a, band, ci, ph: Math.random() * 6.283 });
  if (LT.hoops.length > 8) LT.hoops.shift();
}
// lines that leave her heart and keep going, every way there is
function raysStep(h) {
  const want = 0.07 + 0.1 * FEEL.voice * (1 - DANCE.calm) + 0.93 * BD.room;
  for (const q of RAYS) {
    q.life += h;
    if (q.life > q.max) {
      q.max = 0;
      if (q.rank > want || DANCE.gather > 0.2) continue;
      const up = Math.pow(Math.random() * 2 - 1, 3) * lerp(1.3, 0.75, BD.room) + (Math.random() - 0.5) * 0.25,
        a = Math.random() * 6.283;
      q.dir = [Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)];
      q.d = 0.25 + Math.random() * 0.5 * (1 + BD.room);
      q.sp = 0.5 + Math.random() * 0.9;
      q.life = 0;
      q.max = lerp(1.1, 2.2, BD.room) * (0.7 + Math.random() * 0.6);
      q.ci = Math.floor(Math.random() * 10);
      q.dim = 0.5 + Math.random() * 0.6;
    }
    q.d += h * q.sp * (0.5 + 0.55 * q.d) * (0.6 + 0.9 * FEEL.punch + 0.5 * FEEL.voice) * (0.7 + 0.8 * BD.room) * DANCE.alive;
  }
}
function aroundAges(h) {
  const O = DANCE.out,
    old = (list, most) => {
      for (let k = list.length - 1; k >= 0; k--) {
        list[k].age += h;
        if (!list[k].stay && list[k].age > most) list.splice(k, 1);
      }
    };
  old(LT.pulses, 2.2);
  old(LT.hoops, 0.75);
  old(LT.echoes, ECHO_LONG + 0.2);
  old(LT.rings, 2);
  if (!O.on || O.home > 2) LT.rings = LT.rings.filter((g) => !g.stay);
  LT.ringGap -= h;
  for (let b = 0; b < 4; b++) {
    LT.hoopGap[b] -= h;
    FEEL.low[b] *= Math.exp(-h / 0.14);
  }
  for (const l of LAMPS) {
    l.hit *= Math.exp(-h / 0.26);
    l.on = 0.34 + 0.22 * Math.sin(LT.t * l.sp + l.ph) + 0.1 * Math.sin(LT.t * l.sp * 3.7 + l.ph * 2);
  }
}

/* ---- the thread ----
   a quiet note that holds while everything else breaks is the seam of a song. it is one thin line down the middle of her,
   where her two halves meet, and nothing cuts it. a new note plucks it. the thread he marks himself (T) lights it too */
const seam = { a: 0, long: 0.1, nodes: 3, plucks: [], was: 0 };
function seamStep(h) {
  if (BH.plucks !== seam.was) {
    seam.was = BH.plucks;
    seam.plucks.push(0);
    if (seam.plucks.length > 3) seam.plucks.shift();
  }
  for (let k = 0; k < seam.plucks.length; k++) seam.plucks[k] += h;
  const line = DANCE.line;
  seam.nodes += (2 + BH.key * 0.35 - seam.nodes) * (1 - Math.exp(-h / 0.12));
  seam.a += (line - seam.a) * (1 - Math.exp(-h / 0.06));
  seam.long += ((line > 0.02 ? 0.55 + 1.2 * line + 2.4 * DANCE.free : 0.15) - seam.long) * (1 - Math.exp(-h / 0.35));
}

/* ---- her two lines ----
   all that says she has a body. each runs down one side of her, at her edge for whoever is looking, and the sound runs along it */
const LINE_AT = 24,
  sideLine = [0, 1].map(() => ({ at: null }));
const onTable = (tb, u) => {
  bonePut(tb, u, 0, 0);
  return [PUT[0], PUT[1], PUT[2]];
};
function sideKnots(J, i) {
  const s = i ? 1 : -1,
    E = LT.eye,
    side = (Math.abs(v3.dot(J.atChest[0], E)) * 0.55 + 0.45) * (1 - 0.5 * DANCE.gather),
    out = (p, k) => v3.add(p, v3.mul(E, s * k * side)),
    leg = v3.dot(J.leg[0][0], E) < v3.dot(J.leg[1][0], E) ? i : 1 - i,
    down = J.leg[leg];
  // on her back it stands out square to the bone it sits on, so her outline turns with her
  const bone = (u, k) => {
    const n = Math.min(8, Math.floor(u)),
      way = v3.unit(v3.sub(J.back[n + 1], J.back[n])),
      across = v3.unit(v3.sub(E, v3.mul(way, v3.dot(E, way))));
    return v3.add(onTable(TB.back, u / 9), v3.mul(across, s * k * side));
  };
  return [
    v3.add(down[6], [0, -0.16, 0]),
    out(down[6], 0.035),
    out(onTable(TB.leg[leg], 0.7), 0.09),
    out(down[3], 0.1),
    out(onTable(TB.leg[leg], 0.2), 0.15),
    bone(8.999, 0.335),
    bone(7.2, 0.235),
    bone(6, 0.15),
    bone(4.2, 0.185),
    bone(1.75, 0.225),
    bone(0.85, 0.165),
    bone(0.15, 0.085),
    out(v3.mix(J.neck, J.skull, 0.45), 0.045),
    out(J.skull, 0.04),
  ];
}
// an easy curve through the knots
function curveAt(K, u) {
  const n = K.length,
    j = Math.min(n - 2, Math.floor(u)),
    f = u - j,
    at = (m) => K[clamp(m, 0, n - 1)],
    w = [Math.pow(1 - f, 3) / 6, (3 * f * f * f - 6 * f * f + 4) / 6, (-3 * f * f * f + 3 * f * f + 3 * f + 1) / 6, (f * f * f) / 6],
    p = [0, 0, 0];
  for (let k = 0; k < 4; k++) {
    const q = at(j - 1 + k);
    for (let m = 0; m < 3; m++) p[m] += q[m] * w[k];
  }
  return p;
}
function sideLinesStep(J, h) {
  for (const i of [0, 1]) {
    const L = sideLine[i],
      K = sideKnots(J, i),
      s = i ? 1 : -1;
    const to = Array.from({ length: LINE_AT }, (_, k) => {
      const p = curveAt(K, (k / (LINE_AT - 1)) * (K.length - 1)),
        d = v3.len(v3.sub(p, J.heart));
      let push = 0;
      for (const u of LT.pulses) {
        const g = (d - u.age * u.sp) / 0.16;
        if (g > -2.5 && g < 2.5) push += u.a * 0.055 * Math.exp(-g * g);
      }
      const wob = 0.03 * FEEL.bass * Math.sin(k * 0.9 - LT.t * 9) + 0.16 * J.open * (1 - DANCE.free),
        open = DANCE.free * (0.8 + 0.9 * Math.sin((k / LINE_AT) * 3.1));
      return v3.add(p, v3.mul(LT.eye, s * (push + wob + open)));
    });
    if (!L.at) L.at = to.map((p) => new Weight(p, 44, 0.9));
    L.at.forEach((q, k) => q.step(to[k], h));
  }
}

/* ---- her hair: strands that hang off her head, go with it most of the way, and swing the rest ---- */
const HAIR_KNOTS = 12,
  HAIR = Array.from({ length: 22 }, (_, i) => ({
    a: (i / 22) * 6.283 + Math.random() * 0.2,
    r: 0.35 + Math.random() * 0.65,
    ci: Math.floor(Math.random() * 10),
    long: 0.05 + Math.random() * 0.035,
    curl: (Math.random() - 0.5) * 2,
    ph: Math.random() * 6.28,
    at: null,
    was: null,
  }));
let hairHead = null;
function hairRoot(q, J) {
  const [right, up, front] = J.atHead,
    c = Math.cos(q.a) * 0.75 * q.r,
    s = Math.sin(q.a) * 0.75 * q.r,
    way = [0, 1, 2].map((m) => up[m] * 1.05 - front[m] * 0.45 + right[m] * c + front[m] * s);
  return v3.add(J.head, v3.mul(v3.unit(way), 0.128));
}
function hairPull(q, k, h, J) {
  const a = (k * 3) | 0,
    u = k / HAIR_KNOTS,
    slow = Math.exp(-h * 1.15),
    wind = Math.sin(LT.t * 1.9 + q.ph + k * 0.62) * 1.6,
    wave = Math.cos(q.a) * 0.9 + q.curl * 1.9 * Math.sin(k * 0.8 + q.ph),
    [right, , front] = J.atHead,
    pull = [(wind + wave * right[0] - front[0] * 1.6) * (0.4 + u), -11 + 2.5 * FEEL.voice + 5 * FEEL.punch * u, -front[2] * 2.2 + q.curl];
  for (let m = 0; m < 3; m++) {
    const v = ((q.at[a + m] - q.was[a + m]) / q.h) * slow + pull[m] * h;
    q.was[a + m] = q.at[a + m];
    q.at[a + m] += v * h;
  }
}
// each bit keeps its length, and nothing goes through her head
function hairKeep(q, J) {
  const P1 = q.at;
  for (let k = 1; k < HAIR_KNOTS; k++) {
    const a = (k - 1) * 3,
      b = k * 3,
      dx = P1[b] - P1[a],
      dy = P1[b + 1] - P1[a + 1],
      dz = P1[b + 2] - P1[a + 2],
      l = Math.hypot(dx, dy, dz) || 1e-5,
      c = (l - q.long) / l,
      up = k === 1 ? 0 : 0.5;
    P1[a] += dx * c * up;
    P1[a + 1] += dy * c * up;
    P1[a + 2] += dz * c * up;
    P1[b] -= dx * c * (1 - up);
    P1[b + 1] -= dy * c * (1 - up);
    P1[b + 2] -= dz * c * (1 - up);
    const ox = P1[b] - J.head[0],
      oy = P1[b + 1] - J.head[1],
      oz = P1[b + 2] - J.head[2],
      o = Math.hypot(ox, oy, oz) || 1e-5;
    if (o > 0.13) continue;
    P1[b] = J.head[0] + (ox * 0.13) / o;
    P1[b + 1] = J.head[1] + (oy * 0.13) / o;
    P1[b + 2] = J.head[2] + (oz * 0.13) / o;
  }
}
function hairStep(J, h) {
  const went = hairHead ? v3.mul(v3.sub(J.head, hairHead), 0.62) : [0, 0, 0];
  hairHead = J.head.slice();
  for (const q of HAIR) {
    const root = hairRoot(q, J);
    if (!q.at) {
      q.at = new Float32Array(HAIR_KNOTS * 3);
      for (let k = 0; k < HAIR_KNOTS; k++) q.at.set([root[0], root[1] - k * q.long, root[2] - 0.01 * k], k * 3);
      q.was = q.at.slice();
      q.h = h;
    }
    for (let k = 1; k < HAIR_KNOTS; k++) {
      const with_ = 1 - 0.45 * (k / HAIR_KNOTS);
      for (let m = 0; m < 3; m++) {
        q.at[k * 3 + m] += went[m] * with_;
        q.was[k * 3 + m] += went[m] * with_;
      }
      hairPull(q, k, h, J);
    }
    q.h = h;
    q.at.set(root, 0);
    for (let n = 0; n < 4; n++) hairKeep(q, J);
  }
}

/* ---- what lands ---- */
function pulse(a, sp, push, ci) {
  LT.pulses.push({ age: 0, a, sp, push, ci });
  if (LT.pulses.length > 14) LT.pulses.shift();
}
// her outline as it is right now. one at a time has to be a good way out before the next
const ECHO_LONG = 0.75;
function echoOut(a) {
  if (a < 0.55 || !sideLine[0].at || DANCE.free > 0.02 || (LT.echoes.length && LT.echoes[LT.echoes.length - 1].age < 0.3)) return;
  LT.echoes.push({ age: 0, a: 1.05 * a, ci: heart.ci, lines: sideLine.map((L) => L.at.map((q) => q.v.slice())) });
}
function landKick(a) {
  FEEL.hitP = Math.max(FEEL.hitP, a);
  FEEL.rung = Math.max(FEEL.rung, a);
  FEEL.flash = Math.max(FEEL.flash, 0.75 * a);
  rigKick(1.22 * a);
  pulse(1.3 * a, 3.1, 0.62, -1);
  Object.assign(heart, { hit: a, ci: (heart.ci + 3) % 10, kickAt: LT.t });
  echoOut(a);
  circle(1, 0.95 * a, heart.ci);
  LAMPS[(RIG.kicks * 5) % 9].hit = a;
}
function landClap(a) {
  FEEL.hitC = Math.max(FEEL.hitC, a);
  FEEL.rung = Math.max(FEEL.rung, 0.6 * a);
  rigClap(a);
  pulse(0.8 * a, 3.6, 0.1, (RIG.claps * 3) % 10);
  LAMPS[(RIG.claps * 7 + 2) % 9].hit = a;
  LAMPS[(RIG.claps * 7 + 5) % 9].hit = 0.7 * a;
}
function landNote(a, n) {
  rigNote(a);
  pulse(0.35 + 0.65 * a, 2.3, 0.12, n);
  if (LT.t - heart.kickAt < 1.6 || LT.t - heart.hueAt < 0.9) return;
  Object.assign(heart, { hueAt: LT.t, ci: (heart.ci + 1 + (n % 3)) % 10, hit: Math.max(heart.hit, 0.5 * (calm ? CALM.hit : 1)) });
}
/* a quiet thing at the back of the song: it only touches her light. each has its own height on her, low ones at her hips, the
   highest in her hair; when she is the room, its own depth */
const SOFT_AT = [-0.72, -0.2, 0.32, 0.72],
  SOFT_DEEP = [2, 0.6, -1, -2.8];
function landSoft(a, band, clear) {
  if (!LY.grit) return;
  const ci = (band * 3 + ++LT.ticks) % 10,
    up = (RIG.at ? RIG.at.heart[1] : 0) + SOFT_AT[band];
  FEEL.low[band] = Math.max(FEEL.low[band], 0.35 + 0.65 * a);
  hoop(a, band, ci, clear);
  for (let i = 0; i < SP_ALL; i++) {
    if (!SP.here[i]) continue;
    const near =
      SP.room[i] > 0.5
        ? Math.abs(SP.z[i] - SOFT_DEEP[band] - Math.sin(SP.ph[i]) * 0.5) < 0.34
        : Math.abs(SP.y[i] - up + 0.06 * Math.sin(SP.a[i])) < 0.1;
    if (!near || SP.lit[i] > 0.35 + 0.6 * a) continue;
    SP.lit[i] = 0.35 + 0.6 * a;
    SP.litBy[i] = ci;
  }
}
// everything her ears caught since the last frame
function bdTake() {
  const k = calm ? CALM.hit : 1,
    now = performance.now();
  for (const [what, hard, which, when] of BH.out) {
    if (now - when > 150) continue; // the page was away: what is long over does not land now
    if (what === 'kick') landKick(hard * k);
    else if (what === 'clap') landClap(hard * k);
    else if (what === 'note') landNote(hard * k, which);
    else landSoft(hard * k, Math.min(3, which), hard);
  }
  BH.out.length = 0;
}
// a finger on her: what it touches on the screen scatters from under it, and she answers with all of her
function bdPoke(mx, my) {
  const E = LT.eye,
    much = calm ? CALM.hit : 1;
  landKick(0.85 * much);
  landClap(0.5 * much);
  for (let i = 0; i < SP_ALL; i++) {
    if (!SP.here[i]) continue;
    see(SP.x[i], SP.y[i], SP.z[i]);
    const long = DRAW.px * SEE[2],
      ax = (SEE[0] / CARD.s - mx) / long,
      ay = (my - SEE[1] / CARD.s) / long,
      d = farOff(ax, ay);
    if (d > 0.5) continue;
    const hard = (3.4 * (1 - d / 0.5)) / (d + 0.08);
    SP.vx[i] += E[0] * ax * hard;
    SP.vy[i] += ay * hard;
    SP.vz[i] += E[2] * ax * hard + 1.2 * (1 - d / 0.5);
    SP.lit[i] = much;
    SP.litBy[i] = heart.ci;
  }
  punch = Math.max(punch, 0.7 * much);
}
// she lets go: three steady circles, and every spark thrown
function bdSpread() {
  for (let k = 1; k < 4; k++) LT.rings.push({ age: 0, scale: 1, a: 1.2, ci: 6, stay: k, at: RIG.at.heart.slice() });
  for (let i = 0; i < SP_ALL; i++) {
    if (SP.kind[i] === SP_KIND.free) {
      SP.held[i] = 0;
      SP.here[i] = 0;
    }
    SP.boom[i] = 1;
    SP.off[i] = 0;
  }
}

// somebody else had the stage for a while: she starts from herself, not from the middle of what she was doing
function bdForget() {
  Object.assign(DANCE.out, { on: false, home: -1 });
  Object.assign(DANCE, { free: 0, gather: 0, spin: null });
  for (const list of [LT.pulses, LT.rings, LT.hoops, LT.echoes, BH.out]) list.length = 0;
}

/* ---- one step of it all ---- */
function feelStep(h) {
  const to = (k, v, up, down) => {
    FEEL[k] += (v - FEEL[k]) * (1 - Math.exp(-h / (v > FEEL[k] ? up : down)));
  };
  const own = listening ? 1 : 0;
  FEEL.voice = DANCE.voice;
  FEEL.bass = DANCE.bass;
  to('tone', own ? 0.5 + 0.5 * BE.sung : 0.5, 0.05, 0.05);
  to('hat', clamp(highs, 0, 1), 0.01, 0.06);
  to('echo', own * clamp(BH.wide * 0.75 + Ii * 0.45 - 0.25, 0, 1) * (0.35 + 0.65 * Ii), 0.05, 0.3);
  FEEL.hitP *= Math.exp(-h / 0.17);
  FEEL.hitC *= Math.exp(-h / 0.17);
  FEEL.rung *= Math.exp(-h / 0.3);
  FEEL.flash *= Math.exp(-h / 0.24);
  const rise = 1 - Math.exp(-h / 0.028); // a hit rises over a few frames
  FEEL.punch += (FEEL.hitP * 1.15 - FEEL.punch) * rise;
  FEEL.clap += (FEEL.hitC * 1.15 - FEEL.clap) * rise;
  heart.hit *= Math.exp(-h / 0.22);
}
function lightStep(h) {
  const J = RIG.at,
    O = DANCE.out;
  LT.t += h;
  feelStep(h);
  LT.spin += ((J.yaw - LT.yaw) / h - LT.spin) * (1 - Math.exp(-h / 0.12));
  LT.yaw = J.yaw;
  BD.room = O.on ? ramp01(O.t, 0, 0.25) * (O.home < 0 ? 1 : 1 - ramp01(O.home, 0, 2)) : 0;
  bonesSet(J);
  seamStep(h);
  const at = sparksNow();
  for (let n = 0; n < at.length; n += 2) {
    for (let i = at[n]; i < at[n + 1]; i++) sparkStep(i, h, J);
  }
  const keep = trailStep(h);
  sideLinesStep(J, h, keep);
  hairStep(J, h);
  raysStep(h);
  aroundAges(h);
}
