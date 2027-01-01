/* ======================================================================
   AY-VEE · BOD-E · HER LIGHT (α1.6 sketch)
   she is made of sparks. each has its own place on her rig and twirls round it, some stream out of her heart along her arms
   and off her hands, and a third kind is only there when she lets go: then all of them are the room, from far behind her to
   past your eye, carried by something and never placed. bode-draw.js puts on the screen what this decides.

   CONTENTS
     · what she feels right now (FEEL): hits rise over a few frames, they never switch on
     · her sparks, and the tables of bones they sit on
     · where a spark belongs on her
     · what carries it when she is the room
     · one spark, one step; the trail it leaves
     what comes off her, her lines, her hair and the thread: bode-around.js
   ====================================================================== */

// how long a way is. thousands of these a frame, and the browser's own is several times slower
const farOff = (a, b, c = 0) => Math.sqrt(a * a + b * b + c * c);

const INK = COLS_RGB.map((c) => c.map((v) => Math.pow(v / 255, 2.2)));
const SP_KIND = { chest: 0, head: 1, arm: 2, leg: 3, skirt: 4, flow: 5, free: 6 },
  SP_MANY = { body: 760, flow: 250, free: 1250 },
  SP_ALL = SP_MANY.body + SP_MANY.flow + SP_MANY.free,
  TRAIL = 30, // places a spark remembers, sixty a second
  SP_BOX = [3.5, 2.15, 4.3, -5.2]; // the space she fills: to the sides, up and down, toward you, away
const FEEL = {
  voice: 0,
  bass: 0,
  tone: 0.5,
  echo: 0,
  rung: 0,
  punch: 0,
  clap: 0,
  hitP: 0,
  hitC: 0,
  hat: 0,
  flash: 0,
  low: [0, 0, 0, 0],
};
const heart = { ci: 0, hit: 0, ink: null, hueAt: -9, kickAt: -9 };
const SP = {};
for (const k of [
  'x',
  'y',
  'z',
  'vx',
  'vy',
  'vz',
  'tx',
  'ty',
  'tz',
  'u',
  'r',
  'a',
  'ph',
  'size',
  'quick',
  'far',
  'lit',
  'off',
  'fade',
  'born',
  'room',
]) {
  SP[k] = new Float32Array(SP_ALL);
}
for (const k of ['kind', 'side', 'armed', 'ci', 'litBy', 'here', 'aimed', 'boom', 'held']) SP[k] = new Int8Array(SP_ALL);
SP.trail = new Float32Array(SP_ALL * TRAIL * 3);
const LT = {
  t: 0,
  slot: 0,
  due: 0,
  pulses: [],
  rings: [],
  hoops: [],
  echoes: [], // her outline, leaving her on a hard bass
  hoopGap: [0, 0, 0, 0],
  ringGap: 0,
  ticks: 0,
  spin: 0,
  yaw: 0,
  eye: [1, 0, 0],
};
const BD = { pelvy: 0, room: 0 }; // what the others ask about her: how far Pelvy is inside her, how far she is the room

/* ---- the tables of bones ----
   a line of places, and for every piece of it two directions across. they are carried along from step to step, so nothing
   that twirls round a bone ever jumps when the bone turns over */
function boneTable(n) {
  return { n, at: new Float32Array(n * 3), e1: new Float32Array(n * 3), e2: new Float32Array(n * 3) };
}
const TB = {
  back: boneTable(10),
  skirt: boneTable(13),
  arm: [boneTable(10), boneTable(10)],
  leg: [boneTable(7), boneTable(7)],
  out: [boneTable(13), boneTable(13)],
  down: [boneTable(13), boneTable(13)],
};
function boneSet(tb, pts) {
  for (let i = 0; i < tb.n; i++) tb.at.set(pts[i], i * 3);
  for (let i = 0; i < tb.n - 1; i++) {
    const n = v3.unit(v3.sub(pts[i + 1], pts[i])),
      was = [tb.e1[i * 3], tb.e1[i * 3 + 1], tb.e1[i * 3 + 2]];
    let a = v3.sub(was, v3.mul(n, v3.dot(was, n)));
    if (v3.len(a) < 0.05) a = v3.cross(n, Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]);
    a = v3.unit(a);
    tb.e1.set(a, i * 3);
    tb.e2.set(v3.cross(n, a), i * 3);
  }
}
function bonesSet(J) {
  const thighs = v3.add(v3.mix(J.knees[0], J.knees[1], 0.5), [0, 0.12, 0]);
  boneSet(TB.back, J.back);
  boneSet(TB.skirt, [...J.back, ...[1 / 3, 2 / 3, 1].map((f) => v3.mix(J.hips, thighs, f))]);
  for (const i of [0, 1]) {
    boneSet(TB.arm[i], J.arm[i]);
    boneSet(TB.leg[i], J.leg[i]);
    boneSet(TB.out[i], [J.heart, ...[0.3, 0.6, 0.85].map((f) => v3.mix(J.heart, J.shoulder[i], f)), ...J.arm[i].slice(1)]);
    boneSet(TB.down[i], [...J.back.slice(3, 9), ...J.leg[i]]);
  }
}
// a place on a table: u from 0 to 1 along it, r out from it, a round it. the answer is in PUT
const PUT = new Float32Array(3);
function bonePut(tb, u, r, a) {
  const f = clamp(u, 0, 0.9999) * (tb.n - 1),
    i = Math.floor(f) * 3,
    k = f - i / 3,
    c = Math.cos(a) * r,
    s = Math.sin(a) * r;
  for (let m = 0; m < 3; m++) PUT[m] = tb.at[i + m] + (tb.at[i + 3 + m] - tb.at[i + m]) * k + tb.e1[i + m] * c + tb.e2[i + m] * s;
}

/* ---- her sparks ---- */
function sparksInit() {
  const where = [
    [0.17, SP_KIND.chest],
    [0.235, SP_KIND.head],
    [0.42, SP_KIND.arm],
    [0.58, SP_KIND.leg],
    [1, SP_KIND.skirt],
  ];
  for (let i = 0; i < SP_ALL; i++) {
    const r = Math.random(),
      body = i < SP_MANY.body,
      flow = !body && i < SP_MANY.body + SP_MANY.flow;
    SP.kind[i] = body ? where.find((w) => r < w[0])[1] : flow ? SP_KIND.flow : SP_KIND.free;
    SP.side[i] = Math.random() < 0.5 ? 0 : 1;
    SP.armed[i] = Math.random() < 0.84 ? 1 : 0;
    SP.ci[i] = Math.floor(Math.random() * 10);
    SP.litBy[i] = -3;
    SP.u[i] = Math.random();
    SP.r[i] = flow ? 0.3 + Math.random() * 0.9 : Math.sqrt(0.08 + 0.92 * Math.random());
    SP.a[i] = Math.random() * 6.283;
    SP.ph[i] = Math.random() * 6.283;
    SP.size[i] = 0.65 + Math.random() * 0.9;
    SP.quick[i] = 0.72 + Math.random() * 0.62;
    SP.far[i] = Math.pow(Math.random(), 0.62) * 1.08 + 0.05;
    SP.born[i] = 1;
  }
}
sparksInit();
// which of them there are right now, as from and to, three times. when the machine cannot keep up there are fewer of each
const SP_NOW = [0, 0, 0, 0, 0, 0];
function sparksNow() {
  const some = [1, 0.8, 0.62, 0.46][cardNotch()],
    flow = SP_MANY.body,
    free = flow + SP_MANY.flow;
  SP_NOW[1] = Math.round(SP_MANY.body * some);
  SP_NOW[2] = flow;
  SP_NOW[3] = flow + Math.round(SP_MANY.flow * some);
  SP_NOW[4] = free;
  SP_NOW[5] = free + Math.round(SP_MANY.free * some);
  return SP_NOW;
}
function sparkGone(i) {
  SP.here[i] = 0;
  SP.held[i] = 0;
  SP.aimed[i] = 0;
}

/* ---- where a spark belongs on her ---- */
const neckToHips = (u) =>
  u < 0.33
    ? lerp(0.07, 0.165, smooth01(u * 3))
    : u < 0.66
      ? lerp(0.165, 0.095, smooth01(u * 3 - 1))
      : lerp(0.095, 0.215, smooth01(u * 3 - 2));
// the swirl she always had: it lies on her hips and opens when she turns
function skirtPut(i, h, J) {
  const d = DANCE,
    ph = SP.ph[i],
    u = SP.u[i],
    churn = 0.55 + 0.9 * Math.sin(LT.t * 0.43 + ph * 1.7);
  SP.a[i] += h * ((1.1 + 2.2 * FEEL.bass + 1.2 * FEEL.punch) * churn * 1.7 * SP.quick[i] * d.alive + LT.spin * 0.6);
  const e = Math.pow(u, 0.75),
    wide = u < 0.3 ? lerp(0.2, 0.15, u / 0.3) : lerp(0.15, 0.4 + 0.3 * Math.min(1, Math.abs(LT.spin) / 5), (u - 0.3) / 0.7),
    r = wide * (0.7 + 0.5 * SP.r[i]) * (1 + 0.5 * FEEL.punch + 0.35 * FEEL.bass) * (1 - 0.72 * d.gather),
    A = e < 0.5 ? J.atChest : J.atHips,
    x1 = Math.cos(SP.a[i]) * r,
    y1 = Math.sin(SP.a[i] + ph) * r * 0.18 + Math.abs(J.chest) * 0.25 * u,
    z1 = Math.sin(SP.a[i]) * r;
  bonePut(TB.skirt, e, 0, 0);
  for (let m = 0; m < 3; m++) PUT[m] += A[0][m] * x1 + A[1][m] * y1 + A[2][m] * z1;
}
function headPut(i, J) {
  const e = SP.u[i] * 2 - 1,
    up = J.atHead[1],
    r = 0.108 * Math.sqrt(Math.max(0.02, 1 - e * e)) * (0.55 + 0.45 * SP.r[i]),
    c = Math.cos(SP.a[i]) * r,
    s = Math.sin(SP.a[i]) * r;
  for (let m = 0; m < 3; m++) PUT[m] = J.head[m] + up[m] * e * 0.135 + J.atHead[0][m] * c + J.atHead[2][m] * s;
}
// her light on its way out: from her heart along an arm and off the hand, or down to a foot. false: it has left her
function flowPut(i, h, J) {
  const d = DANCE,
    arm = SP.armed[i];
  if (SP.off[i] > 0) {
    SP.off[i] -= h * SP.fade[i];
    if (SP.off[i] > 0) return false;
    SP.off[i] = 0;
    SP.u[i] = 0;
    sparkGone(i);
  }
  const back = d.gather > 0.05 ? -1.6 * d.gather : 1;
  SP.u[i] += h * (0.42 + 0.75 * FEEL.voice + 0.9 * FEEL.punch + 0.8 * J.open) * (1 - 0.6 * d.calm) * SP.quick[i] * back * d.alive;
  SP.a[i] += h * 6;
  if (SP.u[i] < 0) {
    SP.u[i] = Math.random() * 0.5 + 0.4;
    sparkGone(i);
  }
  if (SP.u[i] >= 1 && !arm) {
    SP.u[i] = 0;
    sparkGone(i);
  }
  if (SP.u[i] >= 1) {
    // off the hand, into the room
    const A = J.arm[SP.side[i]],
      way = v3.unit(v3.sub(A[9], A[7])),
      go = lerp(0.5, 1.9, J.open) * (0.5 + Math.random()) * 0.6;
    SP.off[i] = 1;
    SP.fade[i] = lerp(2.2, 0.75, J.open) * (0.8 + Math.random() * 0.5);
    SP.vx[i] = SP.vx[i] * 0.8 + way[0] * go;
    SP.vy[i] = SP.vy[i] * 0.8 + way[1] * go;
    SP.vz[i] = SP.vz[i] * 0.8 + way[2] * go;
    return false;
  }
  const u = SP.u[i],
    r = (arm ? 0.06 : 0.08) * SP.r[i] * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05));
  bonePut((arm ? TB.out : TB.down)[SP.side[i]], u, r, SP.a[i]);
  return true;
}
// false: it has no place on her right now
function sparkPlace(i, h, J) {
  const kind = SP.kind[i],
    d = DANCE,
    u = SP.u[i],
    r = SP.r[i],
    s = SP.side[i];
  if (kind === SP_KIND.free) return false;
  if (kind === SP_KIND.flow) return flowPut(i, h, J);
  if (kind === SP_KIND.skirt) {
    skirtPut(i, h, J);
    return true;
  }
  const twist = (0.5 + 1.1 * FEEL.voice + 1.5 * FEEL.punch + 0.9 * FEEL.bass) * (1 - 0.4 * d.calm) * SP.quick[i] * d.alive,
    much = kind === SP_KIND.chest ? 3.1 * (1.25 - 0.5 * r) : 5;
  SP.a[i] += h * twist * much * (0.75 + 0.4 * Math.sin(LT.t * 0.9 + SP.ph[i]));
  if (kind === SP_KIND.chest) {
    const wide = neckToHips(u) * r * (1 + 0.22 * FEEL.punch + (u > 0.5 ? 0.35 * FEEL.bass : 0.25 * FEEL.voice)) * (1 - 0.45 * d.gather);
    bonePut(TB.back, u, wide, SP.a[i]);
  } else if (kind === SP_KIND.head) headPut(i, J);
  else if (kind === SP_KIND.arm) {
    SP.u[i] += h * 0.1 * SP.quick[i];
    if (SP.u[i] >= 1) {
      SP.u[i] -= 1;
      sparkGone(i);
    }
    bonePut(TB.arm[s], SP.u[i], lerp(0.06, 0.028, SP.u[i]) * r, SP.a[i]);
  } else bonePut(TB.leg[s], u, lerp(0.155, 0.035, Math.pow(u, 0.62)) * r, SP.a[i]);
  return true;
}

/* ---- what carries it when she is the room ----
   each way adds its own pull at a place (x, y, z). the answer is in PULL. go: how hard the song drives it */
const PULL = new Float32Array(3);
const WAYS = {
  // everything away from her heart
  throw(k, go, i, x1, y1, z1) {
    const r = farOff(x1, y1, z1) + 1e-3;
    PULL[0] += (x1 / r) * 1.5 * k * go;
    PULL[1] += (y1 / r) * 0.9 * k * go;
    PULL[2] += (z1 / r) * 1.5 * k * go;
    wheel(k * 0.35, 0.3, 1, go, i, x1, y1, z1);
  },
  // a wheel of light, tilted, falling in toward her heart and round again
  round(k, go, i, x1, y1, z1) {
    const tilt = 0.5 + 0.2 * Math.sin(LT.t * 0.5),
      c = Math.cos(tilt),
      s = Math.sin(tilt),
      up = y1 * c - z1 * s,
      away = y1 * s + z1 * c,
      r = farOff(x1, away) + 0.2,
      pull = (1.7 + 1.1 * Math.sin(SP.ph[i]) - r) * 1.1 * k * (0.6 + FEEL.bass);
    wheel(k, tilt, 1.5, go, i, x1, y1, z1);
    PULL[0] += (x1 / r) * pull;
    PULL[1] += -up * 2.6 * k * c + (away / r) * pull * s;
    PULL[2] += up * 2.6 * k * s + (away / r) * pull * c;
  },
  round2(k, go, i, x1, y1, z1) {
    wheel(k, -0.7 + 0.5 * Math.sin(LT.t * 0.6), -1.25, go, i, x1, y1, z1);
  },
  // up through the middle, over, and down the sides
  over(k0, go, i, x1, y1, z1) {
    const k = k0 * go * 1.15,
      r = farOff(x1, z1) + 1e-3,
      q = r - 1.15,
      d = farOff(q, y1 * 0.85) + 0.15,
      run = 2.1 * k * Math.min(1, d * 1.6),
      pull = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(SP.ph[i] * 3)) - d) * 1.5 * k,
      out = ((y1 * 0.85) / d) * run + (q / d) * pull;
    PULL[1] += (-q / d) * run * 1.15 + ((y1 * 0.85) / d) * pull;
    PULL[0] += (x1 / r) * out - (z1 / r) * 0.5 * k;
    PULL[2] += (z1 / r) * out + (x1 / r) * 0.5 * k;
  },
  // toward you, and round
  tunnel(k0, go, i, x1, y1) {
    const k = k0 * go,
      r = farOff(x1, y1) + 0.2;
    PULL[2] += 2.9 * k * SP.quick[i];
    PULL[0] += ((-y1 / r) * 1.3 + (x1 / r) * (1.15 - r) * 1.1) * k;
    PULL[1] += ((x1 / r) * 1.3 + (y1 / r) * (0.95 - r) * 1.1) * k;
  },
  // two halves, each turning its own way
  wings(k0, go, i, x1, y1, z1) {
    const k = k0 * go * 1.1,
      s = x1 < 0 ? -1 : 1,
      wide = Math.abs(x1),
      c = 0.8525,
      n = 0.5227, // the lean of a wing
      qx = ((wide - 1.35) * c - y1 * n) * 0.62,
      qy = (wide - 1.35) * n + y1 * c,
      r = farOff(qx, qy) + 0.2,
      pull = (0.3 + 0.75 * (0.5 + 0.5 * Math.sin(SP.ph[i] * 3)) - r) * 1.5 * k,
      a = (qy / r) * 2.1 * k + (qx / r) * pull,
      b = (-qx / r) * 2.1 * k + (qy / r) * pull;
    PULL[0] += s * (a * c + b * n);
    PULL[1] += -a * n + b * c;
    PULL[2] += (-0.5 * wide * (0.6 + 0.9 * FEEL.voice) + 0.3 - z1) * 1.6 * k;
  },
  // the voice breathes her out and in
  breath(k, go, i, x1, y1, z1) {
    const r = farOff(x1, y1, z1) + 1e-3,
      b = ((FEEL.voice - 0.45) * 2.6 + 1.2 * FEEL.punch) * k;
    PULL[0] += (x1 / r) * b;
    PULL[1] += (y1 / r) * b * 0.7 + 0.5 * k;
    PULL[2] += (z1 / r) * b;
    wheel(k * 0.35, 0.9, 0.8, go, i, x1, y1, z1);
  },
  // home
  in(k, go, i, x1, y1, z1) {
    PULL[0] -= x1 * 0.85 * k;
    PULL[1] -= y1 * 0.7 * k;
    PULL[2] -= z1 * 0.85 * k;
    wheel(k * 1.1, 0.7, 1.3, go, i, x1, y1, z1);
  },
};
const WAY_NAMES = Object.keys(WAYS);
function wheel(k, tilt, quick, go, i, x1, y1, z1) {
  const c = Math.cos(tilt),
    s = Math.sin(tilt),
    up = y1 * c - z1 * s,
    away = y1 * s + z1 * c,
    r = farOff(x1, away) + 0.25,
    v = (k * quick * go * SP.quick[i] * 1.7) / Math.pow(r, 0.45);
  PULL[0] += (-away / r) * v;
  PULL[1] += (x1 / r) * s * v - up * 0.25 * k * c;
  PULL[2] += (x1 / r) * c * v;
}
function carryAt(i, x1, y1, z1) {
  const t1 = LT.t * 0.5,
    C = DANCE.carry,
    sin = Math.sin,
    cos = Math.cos,
    loose = C.breath > 0.3 || C.throw > 0.3 ? 0.7 : 0.38, // calm air, so what carries her can be seen
    go = (0.55 + 0.9 * FEEL.bass + 1.5 * FEEL.punch + 0.5 * FEEL.voice) * (1 + 0.16 * ((ff.on && ff.level) || 1) - 0.16);
  PULL[0] = loose * (0.55 * (sin(1.35 * z1 + t1) + cos(1.75 * y1 - t1)) + 0.22 * sin(3.1 * y1 + SP.ph[i]));
  PULL[1] = loose * (0.45 * (sin(1.48 * x1 - t1 * 0.7) + cos(1.21 * z1 + t1)) + 0.2 * sin(3.1 * z1 + LT.t));
  PULL[2] = loose * (0.55 * (sin(1.62 * y1 + t1 * 1.3) + cos(1.35 * x1 - t1)) + 0.22 * sin(3.1 * x1 - LT.t));
  for (let n = 0; n < WAY_NAMES.length; n++) {
    const w = WAY_NAMES[n],
      k = C[w];
    if (k > 0.02) WAYS[w](k, go, i, x1, y1, z1);
  }
  const r = farOff(x1, z1) + 1e-3;
  if (DANCE.line > 0.05) {
    // while the held line sounds, she goes round the thread
    const k = DANCE.line * Math.exp(-r * 0.55);
    PULL[0] += (-z1 / r) * 1.9 * k - x1 * 0.5 * k;
    PULL[2] += (x1 / r) * 1.9 * k - z1 * 0.5 * k;
  }
  PULL[1] += 0.5 * (FEEL.tone - 0.5) * cos(x1 * 1.1) * FEEL.voice;
  // a clap slides her in layers, near ones one way, far ones the other
  if (FEEL.clap > 0.02) PULL[0] += (Math.floor((z1 + 9) * 1.3) % 2 ? 4.2 : -4.2) * FEEL.clap;
  carryPulses(x1, y1, z1);
}
function carryPulses(x1, y1, z1) {
  const d = farOff(x1, y1, z1) + 1e-3;
  for (const u of LT.pulses) {
    const g = (d - u.age * u.sp) / 0.45;
    if (g < -2 || g > 2) continue;
    const p = (u.a * u.push * 13 * Math.exp(-g * g - u.age * 0.8)) / d;
    PULL[0] += x1 * p;
    PULL[1] += y1 * p * 0.8;
    PULL[2] += z1 * p;
  }
}
// it left the space: it comes in again where this way of moving begins
function carryBack(i) {
  const C = DANCE.carry,
    rnd = Math.random,
    a = rnd() * 6.283,
    wide = () => rnd() * 2 - 1;
  let p = [wide() * SP_BOX[0] * 0.95, wide() * SP_BOX[1] * 0.9, -4 + rnd() * 6.5];
  if (C.tunnel > 0.5) p = [wide() * 1.3, wide() * 1.2, -4.8 + rnd() * 2];
  else if (C.round > 0.5 || C.round2 > 0.5) p = [Math.cos(a) * (1 + 2 * rnd()), (rnd() - 0.5) * 0.8, Math.sin(a) * (1 + 2 * rnd())];
  else if (C.wings > 0.5) p = [(rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 2), wide() * 1.3, -rnd()];
  else if (C.over > 0.5) {
    const b = rnd() * 6.283,
      r = 0.45 + 0.6 * rnd(),
      far = 1.15 + r * Math.cos(b);
    p = [Math.cos(a) * far, r * Math.sin(b), Math.sin(a) * far];
  }
  [SP.x[i], SP.y[i], SP.z[i]] = p;
  SP.vx[i] *= 0.3;
  SP.vy[i] *= 0.3;
  SP.vz[i] *= 0.3;
  SP.held[i] = 0;
  SP.born[i] = 0;
}
function carryStep(i, h, k) {
  carryAt(i, SP.x[i], SP.y[i], SP.z[i]);
  const a = 1 - Math.exp(-h * 5.5 * k);
  SP.vx[i] += (PULL[0] - SP.vx[i]) * a;
  SP.vy[i] += (PULL[1] - SP.vy[i]) * a;
  SP.vz[i] += (PULL[2] - SP.vz[i]) * a;
  const z1 = SP.z[i],
    back = Math.max(0, -z1);
  if (z1 > SP_BOX[2] || z1 < SP_BOX[3] || Math.abs(SP.x[i]) > SP_BOX[0] + back * 0.7 || Math.abs(SP.y[i]) > SP_BOX[1] + back * 0.4)
    carryBack(i);
}

/* ---- one spark, one step ---- */
const HOLD_ON = [22, 22, 24, 22, 9, 24, 22], // how tight each kind sits on her
  GOES_WITH = [0.85, 0.9, 0.7, 0.8, 0.25, 0.6, 0]; // and how much of her own speed it takes along: the looser, the later
function sparkHold(i, h, fm) {
  const kind = SP.kind[i],
    O = DANCE.out,
    near = HOLD_ON[kind] + (kind === SP_KIND.skirt ? 8 * (1 - SP.u[i]) : 0),
    // coming home: slowly at first, round and round, then all at once hers
    w = (O.on && O.home >= 0 ? Math.min(near, 2.2 + 26 * Math.pow(ramp01(O.home, 0.6, 2.6), 2)) : near) * (1 - fm),
    k = SP.aimed[i] ? GOES_WITH[kind] / h : 0;
  let gx = (PUT[0] - SP.tx[i]) * k,
    gy = (PUT[1] - SP.ty[i]) * k,
    gz = (PUT[2] - SP.tz[i]) * k;
  const fast = farOff(gx, gy, gz);
  if (fast > 9) {
    gx *= 9 / fast;
    gy *= 9 / fast;
    gz *= 9 / fast;
  }
  const a = w * w * h,
    b = 1.7 * w * h;
  SP.vx[i] += a * (PUT[0] - SP.x[i]) - b * (SP.vx[i] - gx);
  SP.vy[i] += a * (PUT[1] - SP.y[i]) - b * (SP.vy[i] - gy);
  SP.vz[i] += a * (PUT[2] - SP.z[i]) - b * (SP.vz[i] - gz);
  SP.tx[i] = PUT[0];
  SP.ty[i] = PUT[1];
  SP.tz[i] = PUT[2];
  SP.aimed[i] = 1;
}
function sparkThrown(i) {
  const a = [(Math.random() * 2 - 1) * 1.6, (Math.random() * 2 - 1) * 0.55, (Math.random() * 2 - 1) * 1.25],
    v = v3.mul(v3.unit(a), 3.5 + 5.5 * Math.random());
  SP.vx[i] = (SP.vx[i] * 0.2 + v[0]) * 1.35;
  SP.vy[i] = SP.vy[i] * 0.2 + v[1];
  SP.vz[i] = SP.vz[i] * 0.2 + v[2];
  SP.boom[i] = 0;
}
function sparkLight(i, h, H1, fm) {
  SP.lit[i] *= Math.exp(-h / 0.13);
  const dx = SP.x[i] - H1[0],
    dy = SP.y[i] - H1[1],
    dz = SP.z[i] - H1[2],
    d = farOff(dx, dy, dz);
  let most = SP.lit[i],
    by = SP.litBy[i];
  for (const u of LT.pulses) {
    const g = (d - u.age * u.sp) / (0.055 + 0.05 * fm);
    if (g < -2 || g > 2) continue;
    const l = 0.8 * u.a * Math.exp(-g * g - u.age * 0.9);
    if (l > most) {
      most = l;
      by = u.ci;
    }
  }
  // what passes close to the thread catches its light
  const near = dx * dx + dz * dz;
  if (seam.a > 0.05 && fm > 0.5 && near < 0.2) {
    const l = 0.75 * seam.a * Math.exp(-near * 16);
    if (l > most) {
      most = l;
      by = 6;
    }
  }
  SP.lit[i] = most;
  SP.litBy[i] = by;
}
function sparkStep(i, h, J) {
  const fm = smooth01(DANCE.free * 1.5 - Math.min(1, SP.far[i]) * 0.5);
  SP.room[i] = fm;
  SP.born[i] = Math.min(1, SP.born[i] + h * 2.2);
  if (SP.kind[i] === SP_KIND.free && fm <= 0.001) {
    sparkGone(i);
    return;
  }
  const has = fm < 0.999 && sparkPlace(i, h, J);
  if (!SP.here[i]) {
    const p = has ? PUT : J.heart;
    SP.x[i] = p[0];
    SP.y[i] = p[1];
    SP.z[i] = p[2];
    SP.vx[i] = SP.vy[i] = SP.vz[i] = 0;
    SP.here[i] = 1;
  }
  if (SP.boom[i] && !(DANCE.out.on && DANCE.out.t < 0.3)) SP.boom[i] = 0; // it was not there when she let go
  if (SP.boom[i]) sparkThrown(i);
  else if (fm > 0.001) carryStep(i, h, fm * ramp01(DANCE.out.t, 0.1, 0.9) + 0.02);
  else if (!has) {
    carryAt(i, SP.x[i], SP.y[i], SP.z[i]);
    const a = 1 - Math.exp(-h * 1.6);
    SP.vx[i] += (PULL[0] * 0.45 - SP.vx[i]) * a;
    SP.vy[i] += (PULL[1] * 0.45 - SP.vy[i]) * a;
    SP.vz[i] += (PULL[2] * 0.45 - SP.vz[i]) * a;
  }
  if (has) sparkHold(i, h, fm);
  else SP.aimed[i] = 0;
  SP.x[i] += SP.vx[i] * h;
  SP.y[i] += SP.vy[i] * h;
  SP.z[i] += SP.vz[i] * h;
  sparkLight(i, h, J.heart, fm);
}
// sixty times a second, on every screen, each spark leaves a place behind
/* what a spark is held by: her heart, her hips, a knee, her head. where each of them was is kept as long as the strings are,
   so a string can be told against her, and not against the room */
const HELD_BY = 5,
  HELD = new Float32Array(TRAIL * HELD_BY * 3),
  HELD_NOW = new Float32Array(HELD_BY * 3);
function heldBy(i) {
  const kind = SP.kind[i];
  if (kind === SP_KIND.skirt) return 1;
  if (kind === SP_KIND.leg) return 2 + SP.side[i];
  return kind === SP_KIND.head ? 4 : 0;
}
function heldNow() {
  const J = RIG.at;
  [J.heart, J.hips, J.knees[0], J.knees[1], J.skull].forEach((q, n) => HELD_NOW.set(q, n * 3));
}
function trailStep(h) {
  LT.due += h;
  if (LT.due < 1 / 60) return false;
  LT.due = Math.min(LT.due - 1 / 60, 1 / 60);
  LT.slot = (LT.slot + 1) % TRAIL;
  heldNow();
  HELD.set(HELD_NOW, LT.slot * HELD_BY * 3);
  for (let i = 0; i < SP_ALL; i++) {
    if (!SP.here[i]) continue;
    const o = (i * TRAIL + LT.slot) * 3;
    SP.trail[o] = SP.x[i];
    SP.trail[o + 1] = SP.y[i];
    SP.trail[o + 2] = SP.z[i];
    if (SP.held[i] < TRAIL) SP.held[i]++;
  }
  return true;
}
