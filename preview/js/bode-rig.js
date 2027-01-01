/* ======================================================================
   AY-VEE · BOD-E · HER RIG (α1.6 sketch)
   what she hangs together by. every part hangs off the one before it: hips, nine small bones of her back, neck, head;
   chest, shoulder, elbow, hand; hips, knees, feet. a sound lands in one place and everything further out gets it later.
   that is one list of what she did in the last second (RIG.mem), read at a different moment for every bone.
   the sketch it comes from: tools/sketches/bod-e/

   CONTENTS
     · small sums in three directions, and turning
     · a spring: it goes where it is asked, with weight
     · where the hits land, and what remembers them
     · a kick, a clap, a note
     · what she is doing this instant
     · her back, at any moment of the last second
     · arms and legs: where they reach, and how soft they are
     · one step of all of it (rigStep), told as places in the room (RIG.at)
   lengths: she is about 2.3 from foot to crown. y goes up, z comes toward whoever is watching
   ====================================================================== */

const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  mix: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  unit: (a) => v3.mul(a, 1 / (v3.len(a) || 1)),
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
};
// a frame is three directions: her right, her up, her front
const fr3 = {
  at: (A, p) => [
    A[0][0] * p[0] + A[1][0] * p[1] + A[2][0] * p[2],
    A[0][1] * p[0] + A[1][1] * p[1] + A[2][1] * p[2],
    A[0][2] * p[0] + A[1][2] * p[1] + A[2][2] * p[2],
  ],
  mul: (A, B) => [fr3.at(A, B[0]), fr3.at(A, B[1]), fr3.at(A, B[2])],
  turn: (yaw, bow, lean) => {
    const a = Math.cos(yaw),
      b = Math.sin(yaw),
      c = Math.cos(bow),
      d = Math.sin(bow),
      e = Math.cos(lean),
      f = Math.sin(lean);
    return [
      [a * e + b * d * f, c * f, -b * e + a * d * f],
      [-a * f + b * d * e, c * e, b * f + a * d * e],
      [b * c, -d, a * c],
    ];
  },
};
// w: how quick. z: how soon it settles (under 1 it swings past and comes back)
class Weight {
  constructor(v, w, z) {
    this.v = v.slice();
    this.d = v.map(() => 0);
    this.push = v.map(() => 0);
    this.w = w;
    this.z = z;
  }
  step(to, h, w = this.w, z = this.z) {
    const some = 1 - Math.exp(-h / 0.028);
    for (let i = 0; i < this.v.length; i++) {
      this.d[i] += this.push[i] * some;
      this.push[i] *= 1 - some;
      this.d[i] += (w * w * (to[i] - this.v[i]) - 2 * z * w * this.d[i]) * h;
      this.v[i] += this.d[i] * h;
    }
    return this.v;
  }
  // a hit is a push, and a push takes a moment: nothing in her jumps
  hit(d) {
    for (let i = 0; i < d.length; i++) this.push[i] += d[i];
  }
}
// 0 before a, 1 after b, and an easy way between
const ramp01 = (v, a, b) => smooth01((v - a) / (b - a));

// how long a thing that happens in her hips takes to reach each part, in seconds
const LATE = { neck: 0.14, head: 0.19, arm: 0.06, elbow: 0.1, hand: 0.17, knee: 0.03, foot: 0.13, bone: 0.034 };
const BONES = 9,
  BONE_LONG = [0.09, 0.1133, 0.0783], // her lower back, her middle, her chest
  ARM = [0.43, 0.4], // shoulder to elbow, elbow to hand
  LEG = 1.05,
  RIG_KEEP = 0.8; // seconds of herself she remembers
const RIG = {
  arm: new Weight([0.34, 0.36, 0.2, 0.3, 0.6, 0.18, 0.5], 4.2, 1),
  place: new Weight([0, 0], 2.4, 1),
  face: new Weight([0], 3.2, 0.95),
  voice: new Weight([0], 9, 0.9),
  bass: new Weight([0], 14, 0.8),
  open: new Weight([0], 7, 0.85),
  // where the hits land. her hips are heavy and settle soon, her head and arms swing on a little
  hips: new Weight([0, 0, 0], 9.5, 0.62),
  turned: new Weight([0, 0, 0], 7.5, 0.62),
  back: new Weight([0, 0, 0], 7.6, 0.6),
  head: new Weight([0, 0, 0], 6.6, 0.58),
  arms: [new Weight([0, 0, 0], 6, 0.6), new Weight([0, 0, 0], 6, 0.6)],
  chest: new Weight([0], 9, 0.6),
  tips: [new Weight([0, 0, 0], 9, 0.38), new Weight([0, 0, 0], 9, 0.38)],
  elbow: [null, null], // which way each elbow pointed a moment ago: it never flips
  chains: [null, null, null, null],
  ring: 0, // how far round their path her arms are
  mem: [],
  clock: 0,
  busy: 0, // how much of the last hits is still in her
  kicks: 0,
  claps: 0,
  notes: 0,
  at: null,
};

/* ---- what lands in her ---- */
// the more she is already thrown about, the less the next one adds: she is moved, never shaken
function rigRoom(hard) {
  const a = hard / (1 + 0.9 * RIG.busy);
  RIG.busy += a;
  return a;
}
// a kick: her hips drop and go to one side, and the rest of her is thrown after them
function rigKick(hard) {
  const a = rigRoom(hard),
    n = ++RIG.kicks,
    s = n % 2 ? 1 : -1,
    back = n % 3 === 1;
  RIG.hips.hit([s * 1.7 * a, -3.1 * a, -1.5 * a]);
  RIG.turned.hit([s * 3.4 * a, 1.6 * a, s * 2.2 * a]);
  RIG.back.hit([-s * 3.2 * a, (back ? -4.2 : 5.2) * a, -s * 3.4 * a]);
  RIG.head.hit([s * 1.5 * a, (back ? -4.5 : 5.5) * a, s * 3 * a]);
  RIG.chest.hit([2.6 * a]);
  RIG.arms[0].hit([2.7 * a, (s > 0 ? 3.4 : 1.2) * a, 1.4 * a]);
  RIG.arms[1].hit([2.7 * a, (s > 0 ? 1.2 : 3.4) * a, 1.4 * a]);
}
// a clap: a shoulder goes, and that arm cuts across and away
function rigClap(hard) {
  const a = rigRoom(hard),
    n = ++RIG.claps,
    s = n % 2 ? 1 : -1;
  RIG.back.hit([s * 4.6 * a, 1.2 * a, s * 1.5 * a]);
  RIG.turned.hit([s * 1.2 * a, 0, 0]);
  RIG.head.hit([s * 3.2 * a, 0, -s * 1.5 * a]);
  RIG.arms[n % 2].hit([5.2 * a, 0.6 * a, 2.2 * a]);
  RIG.arms[1 - (n % 2)].hit([-1.6 * a, -a, 0.4 * a]);
}
// a note: only her ribs and her head, lightly
function rigNote(a) {
  const s = ++RIG.notes % 2 ? 1 : -1;
  RIG.back.hit([s * 0.8 * a, -0.5 * a, s * 0.7 * a]);
  RIG.chest.hit([0.6 * a]);
  RIG.head.hit([0, 0.6 * a, s * 0.7 * a]);
}

/* ---- what she is doing this instant, as her hips know it ----
   d: what she means to do (bode-dance.js). everything slow goes round: side to side, and forward and back a quarter apart */
function rigWeights(d, h) {
  RIG.arm.step(d.arm, h, d.held ? 6.5 : 4.2);
  RIG.place.step([d.x, d.z], h);
  RIG.face.step([d.face], h);
  RIG.voice.step([d.voice], h);
  RIG.bass.step([d.bass], h);
  RIG.open.step([d.free], h, d.free > 0.5 ? 17 : 6);
  for (const k of ['hips', 'turned', 'back', 'head']) RIG[k].step([0, 0, 0], h);
  for (const q of RIG.arms) q.step([0, 0, 0], h);
  RIG.chest.step([0], h);
}
function rigArms(d, beat) {
  const A = RIG.arm.v,
    vx = RIG.voice.v[0],
    big = d.held ? 1 : 1 + 0.22 * vx,
    y = A[1] + 0.12 * vx + 0.16 * d.line;
  return [0, 1].map((i) => {
    const q = 2 * Math.PI * (RIG.ring + (i ? A[6] : 0)),
      bump = 0.05 * d.groove * Math.cos(2 * beat + (i ? Math.PI : 0)),
      hit = RIG.arms[i].v,
      up = clamp(0.5 - 0.5 * Math.cos(q), 0, 1) * (A[1] + A[4] > 0.5 ? 1 : 0.3);
    return [
      [A[0] + A[3] * big * Math.sin(q) + hit[0], y - A[4] * big * Math.cos(q) + bump + hit[1], A[2] + A[5] * Math.sin(q + 1.1) + hit[2]],
      [1, -0.75 + 0.75 * up, -0.35 - 0.3 * Math.sin(q)], // where the elbow would rather point
    ];
  });
}
function rigNow(d) {
  const g = d.groove,
    beat = Math.PI * d.beat,
    slow = beat / 2,
    sin = Math.sin,
    cos = Math.cos,
    vx = RIG.voice.v[0],
    bs = RIG.bass.v[0],
    sway = 0.8 + 0.5 * bs,
    roll = (0.62 + 0.55 * bs + 0.35 * vx + 0.4 * d.line) * (1 - 0.25 * d.calm) * (1 - 0.8 * d.gather) * d.alive;
  const { hips, turned, back, head, place, face } = RIG;
  return {
    t: RIG.clock,
    hips: [
      place.v[0] + 0.17 * g * sway * sin(beat) + hips.v[0],
      0.045 * g * cos(2 * beat) - 0.05 * g + 0.05 * vx - 0.14 * d.gather + hips.v[1],
      place.v[1] + 0.13 * g * cos(beat - 0.2) + hips.v[2],
    ],
    turn: [
      face.v[0] + d.turn + 0.42 * g * sin(beat - 0.5) + turned.v[0],
      0.16 * g * cos(beat - 0.5) + 0.2 * d.gather + turned.v[1] * 0.6,
      0.2 * g * sway * sin(beat + 0.25) + turned.v[2] * 0.6,
    ],
    back: [
      -0.62 * g * sin(beat - 0.35) + back.v[0],
      0.3 * g * cos(slow - 0.6) - 0.42 * vx + 0.2 * d.calm + 0.75 * d.gather + back.v[1],
      -0.3 * g * sway * sin(beat + 0.1) + back.v[2],
    ],
    roll: [sin(slow), cos(slow), 0.1 * roll, 0.16 * roll], // the roll up her spine: how far along, how big front to back and side to side
    head: [
      0.25 * g * sin(beat - 0.9) + head.v[0],
      0.42 + 0.3 * d.calm + 0.3 * d.gather - 0.75 * vx + 0.24 * g * cos(slow - 1.4) + head.v[1],
      0.3 * g * sin(slow - 1.2) + head.v[2],
    ],
    arms: rigArms(d, beat),
    lift: [0, 1].map((i) => Math.max(0, (i ? 1 : -1) * sin(beat)) * 0.14 * g),
  };
}
// how she was, so many seconds ago
function rigAgo(what, secs, i) {
  const M = RIG.mem,
    when = RIG.clock - secs;
  let k = M.length - 1;
  while (k > 0 && M[k].t > when) k--;
  const a = M[k],
    b = M[Math.min(M.length - 1, k + 1)],
    f = b === a ? 0 : clamp((when - a.t) / (b.t - a.t), 0, 1),
    mix = (p, q) => (Array.isArray(p) ? p.map((e, j) => mix(e, q[j])) : p + (q - p) * f);
  return i === undefined ? mix(a[what], b[what]) : mix(a[what][i], b[what][i]);
}

/* ---- her back ----
   nine small bones from her hips to her neck. each turns a little on the one under it, and a little later, so a move rolls
   up her: when her hips are on their way left, her ribs are still on their way right */
function rigBack(late) {
  const hips = v3.add(rigAgo('hips', late), [0, -0.42, 0]),
    atHips = fr3.turn(...rigAgo('turn', late)),
    pts = [hips],
    frames = [atHips];
  let R3 = atHips,
    p = hips;
  for (let n = 0; n < BONES; n++) {
    const when = late + 0.03 + LATE.bone * n,
      bend = rigAgo('back', when),
      w = rigAgo('roll', when),
      c = Math.cos(0.42 * n),
      s = Math.sin(0.42 * n),
      k = ((0.75 + (0.6 * n) / (BONES - 1)) / BONES) * 1.12;
    R3 = fr3.mul(R3, fr3.turn(bend[0] * k, bend[1] * k + w[2] * (w[1] * c + w[0] * s), bend[2] * k + w[3] * (w[0] * c - w[1] * s)));
    p = v3.add(p, v3.mul(R3[1], BONE_LONG[Math.floor(n / 3)]));
    pts.push(p);
    frames.push(R3);
  }
  // she keeps her balance: the curve stays, the falling over does not
  const lx = (p[0] - hips[0]) * 0.38,
    lz = (p[2] - hips[2]) * 0.38,
    up = Math.hypot(lx, lz) * 0.12;
  const back = pts.map((q, n) => [q[0] - (lx * n) / BONES, q[1] + (up * n) / BONES, q[2] - (lz * n) / BONES]).reverse();
  return { hips, atHips, back, chest: back[3], waist: back[6], neck: back[0], atChest: frames[6], atNeck: frames[BONES] };
}

/* ---- her arms and her legs ---- */
// two lengths that meet: where the joint between them sits. way: which side it would rather bend to
function rigJoint(from, along, far, one, two, way) {
  const k = (one * one - two * two + far * far) / (2 * far),
    out = Math.sqrt(Math.max(0, one * one - k * k));
  return v3.add(v3.add(from, v3.mul(along, k)), v3.mul(way, out));
}
const sideways = (way, along) => v3.unit(v3.sub(way, v3.mul(along, v3.dot(way, along))));
function rigArm(i, now, elbowBack, handBack, d, h) {
  const s = i ? 1 : -1,
    hand = rigAgo('arms', LATE.hand, i),
    elbow = rigAgo('arms', LATE.elbow, i),
    up = clamp(hand[0][1], 0, 1),
    shoulder = v3.add(now.chest, fr3.at(now.atChest, [s * (0.17 - 0.03 * d.gather), 0.165 + 0.06 * up, 0])),
    most = (ARM[0] + ARM[1]) * 0.985;
  let way = v3.sub(v3.add(handBack.chest, fr3.at(handBack.atChest, [s * hand[0][0], hand[0][1], hand[0][2]])), shoulder);
  // a hand that is up stays beside her head, never over it
  if (RIG.at) {
    const beside = s * v3.dot(v3.sub(v3.add(shoulder, way), RIG.at.head), now.atChest[0]),
      room = 0.3 * ramp01(hand[0][1], 0.1, 0.36) * (1 - d.gather);
    way = v3.add(way, v3.mul(now.atChest[0], s * 0.05 * Math.log(1 + Math.exp((room - beside) / 0.05)) * ramp01(room, 0, 0.1)));
  }
  const want = v3.len(way) || 1e-5,
    // it eases into its length, it never snaps straight
    far = want > most * 0.8 ? most * (0.8 + 0.2 * Math.tanh((want / most - 0.8) / 0.2)) : Math.max(want, 0.16);
  way = v3.mul(way, 1 / want);
  const wrist = v3.add(shoulder, v3.mul(way, far));
  let out = v3.unit(fr3.at(elbowBack.atChest, [s * elbow[1][0], elbow[1][1], elbow[1][2]]));
  if (RIG.elbow[i]) out = v3.mix(RIG.elbow[i], out, 1 - Math.exp(-h / 0.07));
  out = RIG.elbow[i] = sideways(out, way);
  const joint = rigJoint(shoulder, way, far, ARM[0], ARM[1], out),
    fore = v3.unit(v3.sub(wrist, joint)),
    hang = v3.add(wrist, v3.mul(v3.unit([fore[0] * 0.9, fore[1] * 0.9 - 0.5, fore[2] * 0.9]), 0.17)),
    tip = RIG.tips[i];
  if (!RIG.at) tip.v = hang.slice();
  tip.step(hang, h);
  return [shoulder, joint, wrist, v3.add(wrist, v3.mul(v3.unit(v3.sub(tip.v, wrist)), 0.17))];
}
function rigLeg(i, now, d) {
  const s = i ? 1 : -1,
    hip = v3.add(now.hips, fr3.at(now.atHips, [s * 0.15, -0.03, 0])),
    was = rigAgo('hips', LATE.foot),
    facing = fr3.turn(rigAgo('turn', LATE.foot)[0], 0, 0),
    lift = rigAgo('lift', LATE.knee, i),
    [px, pz] = RIG.place.v,
    foot = v3.add(
      [lerp(px, was[0], 0.45), -1.42 + lift + 0.4 * d.gather, lerp(pz, was[2], 0.45)],
      fr3.at(facing, [s * (0.1 - lift * 0.35), 0, lift * 0.7 - 0.02 - 0.2 * d.gather]),
    );
  let way = v3.sub(foot, hip);
  const want = v3.len(way),
    far = want > LEG * 0.85 ? LEG * (0.85 + 0.15 * Math.tanh((want / LEG - 0.85) / 0.15)) : want;
  way = v3.mul(way, 1 / want);
  const knee = rigJoint(hip, way, far, 0.53, 0.53, sideways(fr3.at(now.atHips, [s * 0.1 - s * lift * 2.5, 0, 1]), way));
  return [hip, knee, v3.add(hip, v3.mul(way, far))];
}
/* soft: a limb is a chain of small places, each following the bit before it, later the further out. no hinge to see */
function rigSoft(slot, joints, h, quick, slow) {
  let p = [joints[0]];
  for (let k = 1; k < joints.length; k++) for (let m = 1; m <= 3; m++) p.push(v3.mix(joints[k - 1], joints[k], m / 3));
  const last = p.length - 1;
  for (let r = 0; r < 2; r++) p = p.map((q, k) => (k && k < last ? v3.mix(q, v3.mix(p[k - 1], p[k + 1], 0.5), 0.5) : q));
  if (!RIG.chains[slot]) RIG.chains[slot] = p.map((q, k) => new Weight(q, lerp(quick, slow, k / last), 0.78));
  return RIG.chains[slot].map((s, k) => (k ? s.step(p[k], h).slice() : (s.v = p[0].slice())));
}

/* ---- one step of all of her ---- */
function rigStep(d, h) {
  RIG.clock += h;
  RIG.busy *= Math.exp(-h / 0.45);
  RIG.ring += h * d.rate * (1 - d.gather * 0.9);
  rigWeights(d, h);
  RIG.mem.push(rigNow(d));
  while (RIG.mem.length > 2 && RIG.mem[1].t < RIG.clock - RIG_KEEP) RIG.mem.shift();
  const now = rigBack(0),
    elbowBack = rigBack(LATE.arm),
    handBack = rigBack(LATE.hand * 0.75),
    nod = rigAgo('head', LATE.neck),
    nod2 = rigAgo('head', LATE.head),
    atNeck = fr3.mul(now.atNeck, fr3.turn(...v3.mul(nod, 0.5))),
    skull = v3.add(now.neck, fr3.at(atNeck, [0, 0.12, 0.01])),
    atHead = fr3.mul(atNeck, fr3.turn(...v3.mul(nod2, 0.6))),
    crown = v3.add(skull, fr3.at(atHead, [0, 0.2, 0.02])),
    joints = [0, 1].map((i) => rigArm(i, now, elbowBack, handBack, d, h)),
    legs = [0, 1].map((i) => rigLeg(i, now, d));
  const last = RIG.mem[RIG.mem.length - 1];
  RIG.at = {
    heart: now.chest,
    waist: now.waist,
    hips: now.hips,
    neck: now.neck,
    skull,
    crown,
    head: v3.mix(skull, crown, 0.68),
    back: now.back, // from her neck down to her hips
    shoulder: joints.map((j) => j[0]),
    knees: legs.map((j) => j[1]),
    arm: joints.map((j, i) => rigSoft(i, j, h, 34, 13)),
    leg: legs.map((j, i) => rigSoft(2 + i, j, h, 34, 19)),
    atChest: now.atChest,
    atHips: now.atHips,
    atHead,
    yaw: last.turn[0],
    open: RIG.open.v[0],
    chest: RIG.chest.v[0],
  };
  return RIG.at;
}
