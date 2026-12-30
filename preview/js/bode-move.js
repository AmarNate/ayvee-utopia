/* ======================================================================
   AY-VEE · BOD-E · HOW SHE MOVES (α1.6 sketch)
   she hangs in the middle of the room and her heart never leaves it. nothing carries her about and nothing shoves her:
   she turns, she leans, and one long wave after another goes through her shape. the song gets at the light inside, and
   her body answers it slowly, like something under water that has all the time it wants.

     her own time    everything here runs on one clock of hers. a full song runs it faster, a silence all but stops it, and
                     it never jumps: that is why nothing in her can twitch
     the bass        swells her from the heart out to both ends
     the voice       draws light out of her, and she leans and bends after it, late
     the melody      lifts her a little
     a broken place  she gives way to the other side, and comes back
     her face        five slow waves that never line up twice. a hit does not give her another face, it hurries her into it

   CONTENTS
     · small sums in three directions
     · what she is: her clock, how she hangs, how she is turned
     · what the song does: the swell, the pour, her face
     · one small step
     · her line: a wave from one end to the other
     · her loose ends: hair under water
   ====================================================================== */

/* ---- small sums ---- */
const v3dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const v3len = (a) => Math.hypot(a[0], a[1], a[2]);
const v3unit = (a) => {
  const l = v3len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
// a way in the room, any way at all
const v3any = () => v3unit([Math.random() * 2 - 1, Math.random() * 2 - 1, (Math.random() * 2 - 1) * 0.7]);

const BM_LEN = 2.1, // how long she is at rest, end to end
  BM_HAIR = 7, // seven strands lead, the rest lie between them
  BM_KNOTS = 11,
  BM_AHEAD = 0.21, // her ears are late and she takes a moment to swell, so she aims ahead: she is fullest on the beat
  BM_HOME = [0, 0.14, 0.12];
const BM = {
  clock: 0, // her own time
  pace: 0.6, // how fast it runs
  faces: 0, // the clock of her face: hits hurry it
  hurry: 0,
  round: 0, // how far she has turned
  p: BM_HOME.slice(), // where she hangs
  q: [0, 0, 0, 1], // how she is turned
  m: new Float32Array(9), // the same, as her own three directions in the room
  give: { v: [0, 0, 0], s: [0, 0, 0], to: [0, 0, 0] }, // how far she has given way, and to which side
  swell: { v: 0, s: 0 },
  lift: 0, // how far the melody has lifted her
  loud: 0, // the synths and the song's own weight, without their edges
  came: 0,
  way: [0, 1, 0], // where the voice is drawing her light
  to: [0, 1, 0], // where it will be drawing it: she swings over, she does not jump
  pour: [0, 0, 0], // the light it draws out of her: which way, how much
  late: [0, 0, 0], // the same, long after: that is what bends her
  face: [0, 0, 0, 0, 0],
  tick: 0,
  at: 0,
  swellWas: new Float32Array(64), // the last two thirds of a second, a hundredth apart
  much: 1, // how much of the song gets hold of her
  up: 0, // 1: a Focus has her, she stands over the floor
  hair: new Float32Array(BM_HAIR * BM_KNOTS * 3),
  hairWas: new Float32Array(BM_HAIR * BM_KNOTS * 3),
  hairOn: false,
  hairDue: 0, // the hair keeps its own time, 120 steps a second on every screen
  hairNow: new Float32Array(BM_HAIR * BM_KNOTS * 3),
};
const bmWas = (a, secs) => {
  const f = clamp(secs / 0.01, 0, 62),
    i = Math.floor(f);
  return lerp(a[(BM.at - i + 128) % 64], a[(BM.at - i - 1 + 128) % 64], f - i);
};
// two slow waves that never line up twice
const bmWave = (c, a, b, from) => 0.62 * Math.sin(c * a + from) + 0.38 * Math.sin(c * b + from * 2.7);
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

/* ---- what the song does ---- */
// a spring that never runs past where it is going: quick (in radians a second) is how soon it gets there
function bmEase(q, to, quick, h) {
  q.s += ((to - q.v) * quick * quick - q.s * 2 * quick) * h;
  q.v += q.s * h;
}
// something hit her: she does not jump to another face, she gets there sooner
function bmFace(hard) {
  BM.hurry = Math.min(1.2, BM.hurry + hard * 0.7);
}
// the light goes out of her at a place (a, y as her lost places have it): she gives way to the other side
function bmPush(a, y, hard) {
  const way = bmOut(v3unit([Math.cos(a), (y - 0.5) * 1.6, Math.sin(a)]));
  for (let k = 0; k < 3; k++) BM.give.to[k] = clamp(BM.give.to[k] - way[k] * hard, -1, 1);
}
/* a phrase, not a word, says where her light is drawn: a run of words keeps pulling the same way, and only a voice that comes
   back after a rest pulls from somewhere else */
function bmCame() {
  BM.came = BE.came;
  if (BE.apart < 0.7) return;
  const a = v3any();
  BM.to = v3unit([a[0] * 1.3 - BM.way[0] * 0.8, a[1] - BM.way[1] * 0.5, a[2] * 0.7]);
}
function bmSong(h) {
  if (BE.came !== BM.came) bmCame();
  const sure = clamp(BE.steady * 2.2, 0, 1),
    beat = 0.5 + 0.5 * Math.cos(2 * Math.PI * (BE.beats + BM_AHEAD / BE.period)),
    hit = listening ? BE.thump * lerp(0.8, 0.18, sure) + sure * (0.35 + 0.65 * BE.bass) * 0.85 * beat * beat : 0,
    breath = listening ? 0 : 0.35 + 0.35 * Math.sin(BM.clock * 1.7);
  bmEase(BM.swell, Math.min(1, hit + breath) * BM.much, hit > BM.swell.v ? 17 : 12, h);
  // the way swings over to where the voice wants it, and what it draws grows and fades with the voice itself
  const over = 1 - Math.exp(-h * 1.5),
    full =
      (0.75 * BE.voice + 0.25 * BE.syllable * BE.force + (BE.on ? 0.25 * (1 - Math.exp(-BE.held)) : 0)) *
      BM.much *
      (BE.on ? 1 : Math.exp(-BE.gone * 6)),
    out = 1 - Math.exp(-h / 0.12),
    slow = 1 - Math.exp(-h / 0.7);
  BM.way = v3unit(BM.way.map((v, k) => v + (BM.to[k] - v) * over + 1e-6));
  for (let k = 0; k < 3; k++) {
    BM.pour[k] += (BM.way[k] * full - BM.pour[k]) * out;
    BM.late[k] += (BM.pour[k] - BM.late[k]) * slow;
  }
  BM.tick += h;
  while (BM.tick >= 0.01) {
    BM.tick -= 0.01;
    BM.at = (BM.at + 1) % 64;
    BM.swellWas[BM.at] = BM.swell.v;
  }
}
/* her face: which end is heavy, a belly, shoulders; how two-sided, how three-sided she is round herself. the fuller the song,
   the more of it she shows; in a build she holds it in */
function bmFaces(tense) {
  const c = BM.faces,
    most = (0.62 + 0.5 * BM.loud) * (1 - 0.55 * tense) * (0.4 + 0.6 * BM.much);
  BM.face = [
    0.36 * bmWave(c, 0.53, 0.31, 0) * most,
    (0.14 + 0.38 * bmWave(c, 0.41, 0.67, 1.9)) * most,
    0.27 * bmWave(c, 0.71, 0.37, 4.1) * most,
    0.25 * bmWave(c, 0.47, 0.83, 2.6) * most,
    0.22 * bmWave(c, 0.61, 0.29, 5.3) * most,
  ];
}
// how full she is at a height: her face, a wave going through it, and the swell on its way from her heart to her ends
function bmFull(u) {
  const e = 2 * u - 1,
    [a, b, c] = BM.face,
    face = 1 + a * e + b * Math.cos(Math.PI * e) * 0.8 + c * Math.sin(1.5 * Math.PI * e) + 0.09 * Math.sin(BM.clock * 1.35 - u * 5.2);
  return clamp(face, 0.5, 1.4) * (1 + 0.24 * bmWas(BM.swellWas, Math.abs(e) * 0.16));
}

/* ---- one small step of her ---- */
function bmStep(h, inFocus, tense) {
  bmSong(h);
  const soft = 1 - Math.exp(-h / 0.45);
  BM.loud += (clamp(0.6 * synth + 0.5 * Ii, 0, 1.4) - BM.loud) * soft;
  // her time: thick when it is quiet, all but still when the voice stops her, never sudden
  const pace = (0.6 + 0.7 * BM.loud + 0.3 * BE.voice) * (1 - 0.65 * BE.stop) * (1 - 0.6 * tense) * lerp(0.2, 1, BM.much);
  BM.pace += (pace - BM.pace) * soft;
  BM.hurry *= Math.exp(-h * 1.1);
  BM.clock += h * BM.pace;
  BM.faces += h * BM.pace * (1 + 1.8 * BM.hurry);
  BM.round += h * BM.pace * 0.3;
  bmFaces(tense);
  const G = BM.give;
  for (let k = 0; k < 3; k++) {
    const q = { v: G.v[k], s: G.s[k] };
    bmEase(q, G.to[k], 3.2, h);
    G.v[k] = q.v;
    G.s[k] = q.s;
    G.to[k] *= Math.exp(-h * 1.6);
  }
  BM.up = inFocus ? BM.up + (1 - BM.up) * (1 - Math.exp(-h * 7.5)) : BM.up * Math.exp(-h * 1.4);
  // she turns to face the front by the shortest way when a Focus wants her
  if (inFocus) BM.round += (2 * Math.PI * Math.round(BM.round / (2 * Math.PI)) - BM.round) * (1 - Math.exp(-h * 7.5));
  // the melody has steps in it. she has not
  BM.lift += (BE.sung * BM.much - BM.lift) * (1 - Math.exp(-h * 1.6));
  bmHang(1 - BM.up);
}
/* how she hangs: her heart in one place, give or take a breath, and she leans on slow waves, after the light the voice draws
   out of her, and away from where she is broken. a Focus stands her up over the floor */
function bmHang(free) {
  const c = BM.clock,
    L = BM.late,
    g = BM.give.v,
    stand = [0, BB_FLOOR + BB_SPAN / 2, 0],
    hang = [
      0.07 * Math.sin(c * 0.37) + 0.1 * L[0] + 0.2 * g[0],
      BM_HOME[1] + 0.05 * Math.sin(c * 0.52 + 1) + 0.08 * L[1] + 0.09 * BM.lift + 0.12 * g[1],
      BM_HOME[2] + 0.06 * Math.sin(c * 0.29 + 2) + 0.1 * g[2],
    ];
  BM.p = hang.map((v, k) => lerp(stand[k], v, free));
  const side = (0.62 * bmWave(c, 0.27, 0.17, 0.7) - 0.3 * L[0] - 0.5 * g[0]) * free,
    toUs = (0.42 * bmWave(c, 0.21, 0.33, 3.2) + 0.25 * L[2] + 0.4 * g[2]) * free,
    turn = BM.round;
  const half = (a) => [Math.sin(a / 2), Math.cos(a / 2)],
    [sz, cz] = half(side),
    [sx, cx_] = half(toUs),
    [sy, cy_] = half(turn);
  // round herself first, then toward us, then to the side
  const w = cx_ * cy_,
    x = sx * cy_,
    y = cx_ * sy,
    z = sx * sy;
  BM.q = [cz * x - sz * y, cz * y + sz * x, cz * z + sz * w, cz * w - sz * z];
  bmTurned();
}

/* ---- her line: one long wave after another, from one end to the other, and the bend the voice puts in her ---- */
function bmLine(h, shake, live) {
  const S = BB.spine,
    n = BB_NODES - 1,
    c = BM.clock,
    late = bmIn(BM.late),
    give = bmIn(BM.give.v),
    lead = 0.5 + 0.35 * v3dot(bmAxis(), v3unit(BM.late.map((v) => v + 1e-5))),
    free = 1 - BB.room;
  S.forEach((q, i) => {
    const u = i / n,
      e = 2 * u - 1,
      ends = 0.25 + 0.75 * e * e,
      near = Math.exp(-Math.pow((u - lead) / 0.42, 2)) - 0.45;
    let x = live * ends * Math.sin(c * 0.95 - u * 3.6) + 0.5 * late[0] * near - 0.3 * give[0] * e * e,
      z = live * ends * Math.cos(c * 0.78 - u * 3.1) + 0.5 * late[2] * near - 0.3 * give[2] * e * e;
    for (const l of BB.lost) {
      if (!l.on) continue;
      const f = l.out * 0.5 * Math.exp(-Math.pow((u - l.y) * 2.2, 2));
      x += Math.cos(l.a) * f;
      z += Math.sin(l.a) * f;
    }
    x = x * free + shake * Math.sin(BB.t * 71 + u * 9);
    z = z * free + shake * Math.sin(BB.t * 83 + u * 7);
    // slow, and never past where it is going: water, not a string
    const k = 42;
    q.vx += ((x - q.x) * k - q.vx * 13) * h;
    q.vz += ((z - q.z) * k - q.vz * 13) * h;
    q.va += ((0.35 * Math.sin(c * 0.6 - u * 2.4) * free - q.a) * 30 - q.va * 11) * h;
    q.x += q.vx * h;
    q.z += q.vz * h;
    q.a += q.va * h;
  });
  bmSlosh(h, S[4]);
}
// the light inside is late when she leans, and comes after
function bmSlosh(h, mid) {
  const w = BB.swing,
    late = bmIn(BM.late);
  w.vx += ((0.16 * late[0] - mid.x * 0.3 - w.x) * 20 - w.vx * 9) * h;
  w.vz += ((0.16 * late[2] - mid.z * 0.3 - w.z) * 20 - w.vz * 9) * h;
  w.x += w.vx * h;
  w.z += w.vz * h;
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
          water = 0.5 * Math.sin(BM.clock * (0.62 + 0.13 * k) + H[o + ((k + 1) % 3)] * 2.3 + g * 1.7 + s * 2.5);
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
