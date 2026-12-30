/* ======================================================================
   AY-VEE · BOD-E · HOW SHE MOVES (α1.6 sketch)
   nothing holds her. she hangs in the room like something in deep water: no floor under her, no up, no down. a person who
   has only herself to hold on to, and a song that keeps getting hold of her.

     the bass      a squeeze and a let-go, out of her heart. she closes, it carries her, she glides
     the voice     it draws light out of her, any way it likes, and the rest of her follows in a curve. while it holds she
                   keeps pouring that way; when it stops she hangs there
     the melody    lifts her and lets her down
     a broken place  the light going out pushes all of her the other way
     her face      she can't keep one. a crown, a capsule, a crescent: every push of the song leaves her in another

   CONTENTS
     · small sums in three directions
     · what she is: where, how turned, how fast
     · where the voice takes her, where she swims to
     · the squeeze, the pour, her face
     · her line: loose at both ends
     · her loose ends: hair under water
   ====================================================================== */

/* ---- small sums ---- */
const v3dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const v3len = (a) => Math.hypot(a[0], a[1], a[2]);
const v3unit = (a) => {
  const l = v3len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const v3cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// adds b to a, k times
function v3add(a, b, k) {
  a[0] += b[0] * k;
  a[1] += b[1] * k;
  a[2] += b[2] * k;
}
// a way in the room, any way at all
const v3any = () => v3unit([Math.random() * 2 - 1, Math.random() * 2 - 1, (Math.random() * 2 - 1) * 0.7]);

const BM_LEN = 2.1, // how long she is at rest, end to end
  BM_HAIR = 7, // seven strands lead, the rest lie between them
  BM_KNOTS = 11,
  BM_AHEAD = 0.15; // her ears are a tenth of a second behind the song and she takes a moment to close, so she aims ahead
const BM = {
  p: [0, 0.12, 0], // where she is
  v: [0, 0, 0],
  q: [0.13, 0, 0.3, 0.94], // how she is turned
  w: [0, 0, 0], // and turning
  m: new Float32Array(9), // the same, as her own three directions in the room
  pushed: [0, 0, 0], // how hard she is being moved, right now
  goal: [0.4, 0.2, 0],
  goalFor: 0,
  shut: { v: 0, s: 0 }, // the squeeze: 0 open, 1 closed round her heart
  came: 0,
  way: [0, 1, 0], // where the voice is taking her
  far: 0,
  pour: [0, 0, 0], // the light it draws out of her: which way, how much
  late: [0, 0, 0], // the same, a moment ago: that is what bends it
  steps: 0,
  square: [0, 0, 0], // where the last square steps left her: this does not swing there, it is there
  face: [0, 0, 0, 0, 0].map(() => ({ v: 0, s: 0, to: 0, k: 46, c: 7.5 })),
  tick: 0,
  at: 0,
  shutWas: new Float32Array(64), // the last two thirds of a second, a hundredth apart
  rollWas: new Float32Array(64),
  much: 1, // how much of the song gets hold of her
  up: 0, // 1: a Focus has her, she stands over the floor
  hair: new Float32Array(BM_HAIR * BM_KNOTS * 3),
  hairWas: new Float32Array(BM_HAIR * BM_KNOTS * 3),
  hairOn: false,
  hairDue: 0, // the hair keeps its own time, 120 steps a second on every screen
  hairNow: new Float32Array(BM_HAIR * BM_KNOTS * 3),
};
const bmWas = (a, secs) => a[(BM.at - Math.min(63, Math.round(secs / 0.01)) + 128) % 64];
// her own directions, out of how she is turned
function bmTurned() {
  const [x, y, z, w] = BM.q,
    m = BM.m;
  m[0] = 1 - 2 * (y * y + z * z);
  m[1] = 2 * (x * y + z * w);
  m[2] = 2 * (x * z - y * w);
  m[3] = 2 * (x * y - z * w);
  m[4] = 1 - 2 * (x * x + z * z);
  m[5] = 2 * (y * z + x * w);
  m[6] = 2 * (x * z + y * w);
  m[7] = 2 * (y * z - x * w);
  m[8] = 1 - 2 * (x * x + y * y);
}
const bmAxis = () => [BM.m[3], BM.m[4], BM.m[5]];
// a direction in the room, as she feels it; and one of hers, in the room
const bmIn = (a) => [0, 3, 6].map((i) => BM.m[i] * a[0] + BM.m[i + 1] * a[1] + BM.m[i + 2] * a[2]);
const bmOut = (a) => [0, 1, 2].map((i) => BM.m[i] * a[0] + BM.m[i + 3] * a[1] + BM.m[i + 6] * a[2]);
const bmPlace = (a) => bmOut(a).map((v, i) => v + BM.p[i]);
const bmSpan = () => lerp(BM_LEN, BB_SPAN, BB.room) * BB.tall.v;

/* ---- where to ---- */
// how far she may go before the window ends (in R, from the middle)
const bmRoam = () => [clamp(W / 2 / R - 1.3, 0.08, 0.8), clamp(cy / R - 1.62, 0.16, 0.5), 0.26];
// the voice came in: which way does it take her? never where it just took her, and sooner back than out of the window
function bmCame() {
  BM.came = BE.came;
  const quick = BE.apart < 0.42,
    edge = bmRoam();
  let best = null,
    most = -9;
  for (let i = 0; i < 7; i++) {
    const a = v3any();
    // words that run on turn her a little each; a word after a rest can come from anywhere
    if (quick) v3add(a, BM.way, 0.9);
    const u = v3unit(a);
    let good = -0.7 * v3dot(u, BM.way) * (quick ? 0 : 1) + Math.random() * 0.8;
    for (let k = 0; k < 3; k++) good -= (u[k] * (BM.p[k] - (k === 1 ? 0.12 : 0))) / edge[k];
    if (good > most) {
      most = good;
      best = u;
    }
  }
  BM.way = best;
  BM.far = BE.force * clamp(0.35 + BE.apart * 1.4, 0.5, 1);
  if (!quick) bmFace(0.55 * BE.force);
}
// somewhere else to swim to
function bmGoal() {
  const e = bmRoam();
  for (let i = 0; i < 8; i++) {
    BM.goal = [e[0] * (Math.random() * 2 - 1), 0.12 + e[1] * (Math.random() * 2 - 1), e[2] * (Math.random() * 2 - 0.7)];
    if (Math.abs(BM.goal[0] - BM.p[0]) > e[0] * 0.7) break;
  }
  BM.goalFor = 3.5 + Math.random() * 3;
}
/* her face: which end is heavy, a waist or a belly, shoulders; how two-sided, how three-sided she is round herself */
function bmFace(hard) {
  const most = [0.34, 0.5, 0.3, 0.26, 0.24];
  BM.face.forEach((f, i) => {
    let to = most[i] * (Math.random() * 2 - 1) * 1.25;
    if (i === 1 && to < 0) to *= 0.3; // a belly, hardly ever a waist: two bulbs and a waist is a peanut, not her
    f.to = lerp(f.to, to, clamp(hard, 0, 1));
  });
}
// something pushes her at a place on herself (a, y as her lost places have it), hard: she goes, and she turns with it
function bmPush(a, y, hard) {
  const on = [Math.cos(a) * 0.45, (y - 0.5) * bmSpan(), Math.sin(a) * 0.45],
    way = v3unit([Math.cos(a), (y - 0.5) * 1.6, Math.sin(a)]).map((v) => -v * hard);
  v3add(BM.v, bmOut(way), 1);
  // off her middle and a little to the side, or it would never turn her
  v3add(BM.w, bmOut(v3cross(on, way)), 1.5);
  v3add(BM.w, bmOut([way[2], 0.6 * hard, -way[0]]), 0.35);
}

/* ---- the squeeze, the pour, her face ---- */
function bmSong(h) {
  if (BE.came !== BM.came) bmCame();
  if (BE.steps !== BM.steps) {
    // the note stepped: so does she, at once, on by as much along where she is being taken
    BM.steps = BE.steps;
    v3add(BM.square, BM.way, 0.05 * clamp(BE.leap, -4, 4));
    const l = v3len(BM.square);
    if (l > 0.2) BM.square = BM.square.map((v) => (v * 0.2) / l);
  }
  const loose = Math.exp(-h * (BE.wire > 0.3 ? 0.4 : 5));
  BM.square = BM.square.map((v) => v * loose);
  // the squeeze: it lands with the beat, shut fast and let go slowly
  const beat = Math.max(0, Math.cos(2 * Math.PI * (BE.beats + BM_AHEAD / BE.period))),
    sure = clamp(BE.steady * 2.2, 0, 1),
    // sure of the beat, she closes with it; a hit that is not on it still gets a part of her
    hit = listening ? BE.thump * lerp(0.85, 0.28, sure) + 0.85 * (0.45 + 0.55 * BE.bass) * sure * beat * beat * beat : 0,
    calmly = 0.42 * Math.pow(Math.max(0, Math.sin(BB.t * 1.25)), 6), // nothing to hear: she still breathes
    to = Math.min(1, (hit + (listening ? 0.25 : 1) * calmly) * BM.much),
    q = BM.shut,
    fast = to > q.v;
  q.s += ((to - q.v) * (fast ? 620 : 120) - q.s * (fast ? 32 : 17)) * h;
  q.v += q.s * h;
  // the pour: out as the word comes in, on and on while it holds, and it bends after her
  const more = BE.on ? 0.45 * (1 - Math.exp(-BE.held / 0.6)) : 0,
    left = BE.on ? 1 : Math.exp(-BE.gone * 6.5),
    full = BM.far * (0.62 + more + 0.45 * BE.syllable) * left * BM.much,
    quick = 1 - Math.exp(-h / (BE.on ? 0.06 : 0.16)),
    slow = 1 - Math.exp(-h / 0.3);
  for (let k = 0; k < 3; k++) {
    BM.pour[k] += (BM.way[k] * full - BM.pour[k]) * quick;
    BM.late[k] += (BM.pour[k] - BM.late[k]) * slow;
  }
  for (const f of BM.face) {
    f.s += ((f.to * (0.35 + 0.65 * BM.much) - f.v) * f.k - f.s * f.c) * h;
    f.v += f.s * h;
  }
  BM.tick += h;
  while (BM.tick >= 0.01) {
    BM.tick -= 0.01;
    BM.at = (BM.at + 1) % 64;
    BM.shutWas[BM.at] = BM.shut.v;
    BM.rollWas[BM.at] = BE.syllable * BE.force * BM.much;
  }
}
// how full she is at a height: her face, the squeeze running out from her heart, a word running through her
function bmFull(u) {
  const e = 2 * u - 1,
    [a, b, c] = BM.face,
    face = 1 + a.v * e + b.v * Math.cos(Math.PI * e) * 0.8 + c.v * Math.sin(1.5 * Math.PI * e),
    shut = bmWas(BM.shutWas, Math.abs(e) * 0.13),
    lead = 0.5 + 0.5 * v3dot(bmAxis(), v3unit(BM.pour));
  return clamp(face, 0.45, 1.4) * (1 - 0.36 * shut * (1 - 0.35 * e * e)) + 0.13 * bmWas(BM.rollWas, Math.abs(u - lead) * 0.3);
}

/* ---- one small step of her in the room ---- */
function bmStep(h, inFocus, tense) {
  bmTurned();
  const was = BM.v.slice(),
    axis = bmAxis(),
    edge = bmRoam(),
    push = [0, 0, 0],
    turn = [0, 0, 0];
  bmSong(h);
  // she closes: that is what carries her, crown first
  v3add(push, axis, Math.max(0, BM.shut.s) * 0.95 * (1 - tense) * (1 - 0.7 * BE.stop));
  // the voice has her: all of her goes after the light, that end first
  v3add(push, BM.late, 1.7);
  v3add(turn, v3cross(axis, BM.late), 3.4 * Math.sign(v3dot(axis, BM.late) + 0.25));
  // she turns to where she is going, slowly, tipping over if that is the way
  BM.goalFor -= h;
  const to = [0, 1, 2].map((k) => BM.goal[k] - BM.p[k]);
  if (BM.goalFor < 0 || v3len(to) < 0.3) bmGoal();
  v3add(turn, v3cross(axis, v3unit(to)), (0.5 + 1.1 * BM.shut.v) * (1 - tense) * BM.much);
  v3add(turn, axis, 0.16 * Math.sin(BB.t * 0.21) + 0.12);
  v3add(turn, [Math.sin(BB.t * 0.37), Math.sin(BB.t * 0.29 + 2), Math.sin(BB.t * 0.23 + 4)], 0.16);
  // the melody lifts her. a build draws her into the middle
  const home = [0, 0.12 + 0.16 * BE.sung * BM.much, 0.18];
  v3add(
    push,
    [0, 1, 2].map((k) => home[k] - BM.p[k]),
    0.35 + 3 * tense,
  );
  bmKeepIn(push, axis, edge, h);
  // where she is broken the light goes on pushing her, for as long as it gets out
  for (const l of BB.lost) if (l.on && l.big > 0.4) bmPush(l.a, l.y, Math.max(0, l.out) * 2.1 * h);
  const drag = Math.exp(-h * (1.25 + 3.2 * BE.stop * BM.much + 2.5 * tense)),
    still = Math.exp(-h * (1.15 + 0.7 * BE.stop + 1.6 * tense));
  for (let k = 0; k < 3; k++) {
    BM.v[k] = (BM.v[k] + push[k] * h) * drag;
    BM.w[k] = (BM.w[k] + turn[k] * h) * still;
  }
  const spin = v3len(BM.w);
  if (spin > 3.4) BM.w = BM.w.map((v) => (v * 3.4) / spin);
  if (inFocus) bmStand(h);
  else BM.up *= Math.exp(-h * 2);
  v3add(BM.p, BM.v, h);
  const [x, y, z, w] = BM.q,
    [a, b, c] = BM.w,
    q = [x + (a * w + b * z - c * y) * h * 0.5, y + (b * w + c * x - a * z) * h * 0.5, z + (c * w + a * y - b * x) * h * 0.5];
  q.push(w - (a * x + b * y + c * z) * h * 0.5);
  const l = Math.hypot(...q);
  BM.q = q.map((v) => v / l);
  BM.pushed = [0, 1, 2].map((k) => BM.v[k] - was[k]);
}
// the window, the floor and the ceiling: she is turned back softly, before any part of her is out
function bmKeepIn(push, axis, edge, h) {
  const tall = Math.abs(axis[1]),
    half = (tall * bmSpan()) / 2 + (1 - tall) * 0.7,
    top = cy / R - 0.42 - half - BM.p[1],
    low = BM.p[1] - half - (BB_FLOOR + 0.12);
  const over = Math.min(0, top) - Math.min(0, low);
  push[1] += 12 * over;
  BM.p[1] += over * (1 - Math.exp(-h * 9));
  for (const k of [0, 2]) {
    const past = Math.abs(BM.p[k]) - edge[k];
    if (past > 0) push[k] -= Math.sign(BM.p[k]) * past * 14;
  }
}
// a Focus: she comes upright over the floor, and reaches down to it as she opens
function bmStand(h) {
  const k = 1 - Math.exp(-h * 7.5),
    to = [0, BB_FLOOR + BB_SPAN / 2, 0],
    same = BM.q[3] < 0 ? -1 : 1;
  BM.up += (1 - BM.up) * k;
  for (let i = 0; i < 3; i++) {
    BM.p[i] += (to[i] - BM.p[i]) * k;
    BM.v[i] *= 1 - k;
    BM.w[i] *= 1 - k;
    BM.pour[i] *= 1 - k;
    BM.late[i] *= 1 - k;
    BM.square[i] *= 1 - k;
  }
  BM.q = [0, 0, 0, same].map((v, i) => lerp(BM.q[i], v, k));
}

/* ---- her line: a spring at every height, loose at both ends ---- */
function bmLine(h, shake, live) {
  const S = BB.spine,
    n = BB_NODES - 1,
    span = bmSpan(),
    v = bmIn(BM.v),
    w = bmIn(BM.w),
    pour = bmIn(BM.pour),
    late = bmIn(BM.late),
    lead = 0.5 + 0.5 * v3dot(bmAxis(), v3unit(BM.pour)),
    hung = 1 - 0.75 * BE.stop * BM.much,
    free = 1 - BB.room;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      e = 2 * u - 1,
      q = S[i],
      up = S[Math.min(n, i + 1)],
      dn = S[Math.max(0, i - 1)],
      y = (e * span) / 2,
      near = Math.exp(-Math.pow((u - lead) / 0.34, 2));
    // the part of her nearest the light goes first, what is far from it comes after
    let x = 0.5 * lerp(late[0], pour[0], near) * (near - 0.35),
      z = 0.5 * lerp(late[2], pour[2], near) * (near - 0.35);
    // and the water holds her ends back, however she goes and however she turns
    x -= 0.34 * v[0] * e * e - 0.3 * w[2] * y * Math.abs(e);
    z -= 0.34 * v[2] * e * e + 0.3 * w[0] * y * Math.abs(e);
    x += live * (0.35 + Math.abs(e)) * Math.sin(BB.idle * 1.35 - u * 4.4);
    z += live * (0.35 + Math.abs(e)) * Math.cos(BB.idle * 1.05 - u * 3.8);
    for (const l of BB.lost) {
      if (!l.on) continue;
      const f = l.out * 0.5 * Math.exp(-Math.pow((u - l.y) * 2.4, 2));
      x += Math.cos(l.a) * f;
      z += Math.sin(l.a) * f;
    }
    x = x * free + shake * Math.sin(BB.t * 71 + u * 9);
    z = z * free + shake * Math.sin(BB.t * 83 + u * 7);
    const k = lerp(190, 85, Math.abs(e)) * hung,
      c = lerp(15, 9, Math.abs(e));
    q.vx += ((x - q.x) * k + (up.x + dn.x - 2 * q.x) * 110 - q.vx * c) * h;
    q.vz += ((z - q.z) * k + (up.z + dn.z - 2 * q.z) * 110 - q.vz * c) * h;
    q.va += ((-0.5 * w[1] * e * free - q.a) * 90 + (up.a + dn.a - 2 * q.a) * 90 - q.va * 10) * h;
  }
  for (const q of S) {
    q.x += q.vx * h;
    q.z += q.vz * h;
    q.a += q.va * h;
  }
  bmSlosh(h, S[4]);
}
// the light inside stays behind when she moves, and runs on when she stops
function bmSlosh(h, mid) {
  const w = BB.swing,
    p = bmIn(BM.pushed);
  w.vx += (-w.x * 62 - w.vx * 5.5) * h - p[0] * 0.6 - (mid.vx - (w.mx || 0)) * 0.2;
  w.vz += (-w.z * 62 - w.vz * 5.5) * h - p[2] * 0.6 - (mid.vz - (w.mz || 0)) * 0.2;
  w.mx = mid.vx;
  w.mz = mid.vz;
  w.x += w.vx * h;
  w.z += w.vz * h;
  const far = Math.hypot(w.x, w.z);
  if (far > 0.28) {
    w.x *= 0.28 / far;
    w.z *= 0.28 / far;
  }
}

/* ---- her loose ends: they were roots once. seven strands lead, each knot after the one before it ---- */
function bmHairStep(h) {
  const H = BM.hair,
    O = BM.hairWas,
    span = bmSpan(),
    away = bmAxis().map((v) => -v),
    keep = Math.exp(-h * 3.4),
    wide = (0.52 * bmFull(0.23)) / Math.sqrt(BB.tall.v),
    long = 0.2;
  for (let g = 0; g < BM_HAIR; g++) {
    const a = (g / BM_HAIR) * 2 * Math.PI,
      ring = [Math.cos(a), 0, Math.sin(a)],
      foot = bmPlace([BB.spine[2].x + ring[0] * wide, -0.27 * span, BB.spine[2].z + ring[2] * wide]),
      out = bmOut(ring);
    for (let i = 0; i < BM_KNOTS; i++) {
      const o = (g * BM_KNOTS + i) * 3;
      if (!BM.hairOn || i === 0) {
        for (let k = 0; k < 3; k++) {
          const to = foot[k] + (away[k] + out[k] * 0.1) * long * i;
          O[o + k] = BM.hairOn ? H[o + k] : to;
          H[o + k] = to;
        }
        continue;
      }
      const s = i / (BM_KNOTS - 1),
        stiff = 5 * Math.pow(1 - s, 3);
      for (let k = 0; k < 3; k++) {
        const now = H[o + k],
          // slow water, never quite the same in two places
          water = 0.55 * Math.sin(BB.t * (0.5 + 0.13 * k) + H[o + ((k + 1) % 3)] * 2.3 + g * 1.7 + s * 2.5);
        H[o + k] = now + (now - O[o + k]) * keep + (away[k] * stiff + out[k] * (0.3 * s - 0.1 * stiff) + water) * h * h;
        O[o + k] = now;
      }
      if (H[o + 1] < BB_FLOOR + 0.02) H[o + 1] = BB_FLOOR + 0.02;
      const dx = H[o] - H[o - 3],
        dy = H[o + 1] - H[o - 2],
        dz = H[o + 2] - H[o - 1],
        f = long / (Math.hypot(dx, dy, dz) || 1);
      H[o] = H[o - 3] + dx * f;
      H[o + 1] = H[o - 2] + dy * f;
      H[o + 2] = H[o - 1] + dz * f;
    }
  }
  BM.hairOn = true;
}
// as many of those as the time that went by
function bmHair(d) {
  const h = 1 / 120;
  BM.hairDue += d;
  for (; BM.hairDue >= h; BM.hairDue -= h) bmHairStep(h);
  // between two steps she is between two steps
  const k = BM.hairDue / h;
  BM.hairNow.forEach((v, i, now) => (now[i] = lerp(BM.hairWas[i], BM.hair[i], k)));
}
