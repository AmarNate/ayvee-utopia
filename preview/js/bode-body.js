/* ======================================================================
   AY-VEE · BOD-E · HER BODY (α1.6 sketch)
   she is light, and her body is her holding it in. bode-light.js draws what this decides.

   What she feels in a song is worked out where it always was (bodeBody in body.js, bodePhases in focus.js). This is the
   fight: the strain mounts, she loses hold somewhere, the light gets out there, it drags her with it, she hauls it back.

   CONTENTS
     · her springs
     · how she dances: hips to the bass and the beat, chest and crown to the voice
     · her line from root to crown, the light swinging inside her
     · losing hold of a place, and closing it again
     · her sparks: what gets away for good
     · what each part of a song does to her
     · one frame, told to the card
   ====================================================================== */

cardWants('bode', {
  bLines: [BODE_VS_LINES, BODE_FS_LINES],
  bAir: [CARD_VS_QUAD, BODE_FS_AIR],
  bHer: [CARD_VS_QUAD, BODE_FS_HER],
  pieces: [PIECE_VS, PIECE_FS],
});

const BB_NODES = 9,
  BB_LOST = 6,
  BB_SPAN = 2.62,
  BB_FLOOR = -1.2;
const BB = {
  t: 0,
  idle: 0, // the clock of her slow wave: it waits when her voice does
  run: 0, // how far the currents have run
  turn: 0,
  shift: 0, // how far her colours have wandered
  wander: 0, // where the light presses
  pulse: 0, // what runs through her roots
  strain: 0.3, // how much has built up against her hold: at 1 she loses a place
  was: { slam: 0, punch: 0 },
  sparks: [],
  spine: Array.from({ length: BB_NODES }, () => ({ x: 0, z: 0, a: 0, vx: 0, vz: 0, va: 0 })),
  swing: { x: 0, z: 0, vx: 0, vz: 0 }, // the light inside: it is heavier than her hold, and late
  /* the places she can lose, at most six at once. on: it is going on; a, y, w: where and how wide; open: how far her hold is
     gone; out, vo: how far the light is out, and how fast; heal: how it burns as it closes; c: its colour */
  lost: Array.from({ length: BB_LOST }, () =>
    Object.assign({ on: false, a: 0, y: 0.5, w: 0.3, c: 0, age: 0, stay: 0 }, { open: 0, out: 0, vo: 0, heal: 0, big: 0 }),
  ),
  grip: { v: 0.2, s: 0, k: 90, c: 9 },
  burst: { v: 0, s: 0, k: 150, c: 13 },
  tall: { v: 1, s: 0, k: 120, c: 10 },
  hold: 1,
  near: 1, // how close we stand
  core: 0.6,
  room: 0,
  pelvy: 0,
};
function bbSpring(q, to, h) {
  q.s += ((to - q.v) * q.k - q.s * q.c) * h;
  q.v += q.s * h;
}

/* ---- losing hold ---- */
// she loses a place: which way it faces (a: 0 to the right, -90 degrees to whoever is watching), how high, how badly
function bbLose(a, y, big) {
  let q = BB.lost.find((l) => !l.on);
  if (!q) q = BB.lost.reduce((m, l) => (l.big * (l.open + 0.1) < m.big * (m.open + 0.1) ? l : m));
  if (q.on && q.big > big) return null;
  Object.assign(q, { on: true, a: a, y: y, w: 0.2 + 0.2 * big, big: big, c: Math.random() });
  Object.assign(q, { age: 0, stay: 0.16 + 1.25 * big, heal: 0, vo: 1 + 5.4 * big });
  if (LY.bursts && big > 0.25) for (let i = Math.round(16 * big); i > 0; i--) bbSpark(q, 0.8 + 1.7 * big);
  return q;
}
function bbLostStep(q, h) {
  if (!q.on) return;
  const before = q.age;
  q.age += h;
  const open = q.age < q.stay;
  q.open += ((open ? Math.min(1, 0.45 + q.big) : 0) - q.open) * (1 - Math.exp(-h * (open ? 15 : 6)));
  /* the light pushes out; her hold drags on it the whole time, and at the end she wins with one last pull */
  q.vo += ((open ? 0.5 * q.big : 0) - q.out) * (open ? 30 : 70) * h - q.vo * (open ? 5 : 11) * h;
  q.out += q.vo * h;
  if (before < q.stay && !open) {
    q.heal = 0.35 + 0.65 * q.big;
    if (q.big > 0.4) {
      // the pull goes through all of her: she throws herself the other way
      for (let i = 1; i < BB_NODES; i++) {
        const f = (i / (BB_NODES - 1)) * q.big * 3.4;
        BB.spine[i].vx -= Math.cos(q.a) * f;
        BB.spine[i].vz -= Math.sin(q.a) * f;
      }
      BB.grip.s += 6 * q.big;
    }
  }
  if (!open) q.heal *= Math.exp(-h * 3.4);
  if (!open && q.open < 0.01 && q.heal < 0.02) Object.assign(q, { on: false, open: 0, out: 0, vo: 0, heal: 0, big: 0 });
}

/* ---- how she dances ----
   two people in one body. her hips have the bass: they swing with the beat, land on it, drop on every thump and go wider the
   more bass there is. her chest and crown have the voice: every time it comes in she goes somewhere new, on the same note
   too; while it holds she keeps reaching the same way; when it stops, she stops. the melody lifts her and lets her down.
   what the chest does runs on into the crown a moment later, and the hips' swing runs up into the chest: a wave, never a pole */
const BD = {
  tick: 0,
  at: 0,
  hip: new Float32Array(128), // the last second and a quarter of each, a hundredth of a second apart
  reach: new Float32Array(128),
  deep: new Float32Array(128),
  roll: new Float32Array(128),
  came: 0,
  way: 1, // which side the voice sends her to next
  to: { x: 0, z: 0 },
  v: { x: 0, z: 0 },
  drop: { v: 0, s: 0, k: 420, c: 24 }, // the give in her knees
  hips: { v: 0, s: 0, k: 300, c: 20 }, // how much fuller they are on a thump
  chest: { v: 0, s: 0, k: 180, c: 17 },
  much: 0, // how much of her is dancing
  steps: 0,
  square: { x: 0, up: 0 }, // where the last square steps left her: this does not swing there, it is there
};
/* her ears are a tenth of a second behind the song and her hips a little behind them, so she aims ahead: she lands with it */
const BD_AHEAD = 0.1;
const bdWas = (a, secs) => {
  const f = clamp(secs / 0.01, 0, 125),
    i = Math.floor(f);
  return lerp(a[(BD.at - i + 256) % 128], a[(BD.at - i - 1 + 256) % 128], f - i);
};
// the voice came in: where does she go? across to the other side; a quick run of words makes small steps, a word after a rest a big one
function bdStep() {
  BD.came = BE.came;
  BD.way = -BD.way;
  const far = BE.force * clamp(0.3 + BE.apart * 1.5, 0.45, 1);
  BD.to.x = BD.way * far;
  BD.to.z = -0.55 * far * (BE.came % 3 === 0 ? -0.6 : 1); // mostly toward whoever is watching
}
function bdTick(h) {
  if (BE.came !== BD.came) bdStep();
  if (BE.steps !== BD.steps) {
    // the note stepped: so does she, at once, up or down by as much
    BD.steps = BE.steps;
    BD.square.x = clamp(BD.square.x + BD.way * 0.035 * clamp(BE.leap, -4, 4), -0.16, 0.16);
    BD.square.up = clamp(BD.square.up + 0.022 * clamp(BE.leap, -4, 4), -0.07, 0.07);
  }
  const loose = Math.exp(-h * (BE.wire > 0.3 ? 0.4 : 5));
  BD.square.x *= loose;
  BD.square.up *= loose;
  const beat = Math.cos(Math.PI * (BE.beats + BD_AHEAD / BE.period)), // one hip a beat, on the beat
    swing = Math.tanh(1.7 * beat) / 0.935,
    sway = Math.sin(BB.t * 1.15);
  const groove = lerp(sway * 0.4, swing * (0.42 + 0.58 * BE.bass) * (0.7 + 0.3 * Ii), clamp(BE.steady * 2.2, 0, 1)),
    // held, she goes on reaching: further and further the same way, slower and slower
    more = BE.on ? 0.55 * (1 - Math.exp(-BE.held / 0.7)) : 0,
    quick = 1 - Math.exp(-h / (BE.stop > 0.25 ? 0.5 : lerp(0.055, 0.02, BE.wire))), // stopped: she stays where it left her
    rest = BE.on ? 1 : Math.exp(-Math.max(0, BE.gone - 0.35) * 1.6);
  BD.v.x += (BD.to.x * (1 + more) * rest - BD.v.x) * quick;
  BD.v.z += (BD.to.z * (1 + more) * rest - BD.v.z) * quick;
  bbSpring(BD.drop, BE.thump * 0.9 + 0.35 * Math.max(0, Math.cos(2 * Math.PI * (BE.beats + BD_AHEAD / BE.period))) * BE.steady, h);
  bbSpring(BD.hips, BE.bass * 0.1 + BE.thump * 0.2, h);
  bbSpring(BD.chest, BE.voice * 0.12 + BE.syllable * 0.2 + (BE.on ? 0.08 : -0.04), h);
  BD.tick += h;
  while (BD.tick >= 0.01) {
    BD.tick -= 0.01;
    BD.at = (BD.at + 1) % 128;
    BD.hip[BD.at] = groove;
    BD.reach[BD.at] = BD.v.x;
    BD.deep[BD.at] = BD.v.z;
    BD.roll[BD.at] = BE.syllable * BE.force;
  }
}
const bdHump = (u, at, wide) => Math.exp(-Math.pow((u - at) / wide, 2));
// where the dance wants her line at a height: across, deep, and turned
function bdWants(u) {
  const hip = bdWas(BD.hip, Math.abs(u - 0.34) * 0.34),
    late = Math.abs(u - 0.7) * 0.3, // the chest leads, the crown and the waist follow
    x = bdWas(BD.reach, late),
    z = bdWas(BD.deep, late),
    roll = bdWas(BD.roll, u * 0.26),
    top = smooth01((u - 0.4) / 0.45);
  return [
    0.36 * hip * (bdHump(u, 0.36, 0.2) - 0.42 * bdHump(u, 0.7, 0.16) * (1 - 0.8 * BE.stop)) +
      0.54 * x * top +
      0.1 * BE.sung * smooth01((u - 0.7) / 0.3) * BD.way,
    0.22 * hip * Math.sin(Math.PI * (BE.beats - 0.25)) * bdHump(u, 0.36, 0.2) + 0.4 * z * top - 0.24 * roll * Math.sin(Math.PI * u),
    0.62 * hip * bdHump(u, 0.34, 0.24) - 0.75 * x * top,
  ];
}

/* ---- her line: rooted at the floor, a spring at every height ---- */
function bbSpineStep(h, shake, live) {
  const S = BB.spine,
    n = BB_NODES - 1,
    mid = S[5],
    mx = mid.vx,
    mz = mid.vz;
  for (let i = 1; i <= n; i++) {
    const u = i / n,
      q = S[i],
      up = S[Math.min(n, i + 1)],
      dn = S[i - 1];
    const [dx, dz, da] = bdWants(u);
    let x = dx * BD.much,
      z = dz * BD.much + 0.05 * Math.sin(BB.t * 0.5 + u * 2) * u;
    // she is never still: the strain runs up through her in a slow wave
    x += live * u * Math.sin(BB.idle * 1.35 - u * 4.4);
    z += live * u * Math.cos(BB.idle * 1.05 - u * 3.8);
    // where she has lost hold, the light drags her with it
    for (const l of BB.lost) {
      if (!l.on) continue;
      const f = l.out * 0.42 * Math.exp(-Math.pow((u - l.y) * 2.4, 2)) * Math.min(1, u * 2);
      x += Math.cos(l.a) * f;
      z += Math.sin(l.a) * f;
    }
    x += shake * u * Math.sin(BB.t * 71 + u * 9);
    z += shake * u * Math.sin(BB.t * 83 + u * 7);
    // quick enough for a word, loose enough to go a little past it and come back
    // stopped, everything over her waist is caught where it is; her hips go on
    const still = BE.stop * smooth01((u - 0.42) / 0.2) * BD.much,
      k = lerp(520, 330, u) * (1 - 0.7 * still),
      c = lerp(30, 19, u) * (1 + 2.6 * still);
    q.vx += ((x - q.x) * k + (up.x + dn.x - 2 * q.x) * 120 - q.vx * c) * h;
    q.vz += ((z - q.z) * k + (up.z + dn.z - 2 * q.z) * 120 - q.vz * c) * h;
    q.va += ((da * BD.much - q.a) * 260 + (up.a + dn.a - 2 * q.a) * 90 - q.va * 20) * h;
  }
  for (let i = 1; i <= n; i++) {
    S[i].x += S[i].vx * h;
    S[i].z += S[i].vz * h;
    S[i].a += S[i].va * h;
  }
  // the light inside stays behind when she moves, and runs on when she stops
  const w = BB.swing;
  w.vx += (-w.x * 62 - w.vx * 5.5) * h - (mid.vx - mx) * 0.24;
  w.vz += (-w.z * 62 - w.vz * 5.5) * h - (mid.vz - mz) * 0.24;
  const far = Math.hypot(w.x, w.z);
  if (far > 0.3) {
    w.x *= 0.3 / far;
    w.z *= 0.3 / far;
  }
  w.x += w.vx * h;
  w.z += w.vz * h;
}
// her line at a height, for what is worked out here (the card smooths it the same way)
function bbLine(u, k) {
  const f = clamp(u, 0, 1) * (BB_NODES - 1),
    i = Math.min(BB_NODES - 2, Math.floor(f));
  return lerp(BB.spine[i][k], BB.spine[i + 1][k], f - i);
}

/* ---- her sparks: what gets away for good ---- */
function bbSpark(from, hard) {
  if (BB.sparks.length >= 420) return;
  const a = from ? from.a + (Math.random() - 0.5) * 0.9 : Math.random() * 6.283,
    u = from ? clamp(from.y + (Math.random() - 0.5) * 0.18, 0.05, 0.97) : 0.15 + Math.random() * 0.8,
    v = hard * (0.4 + Math.random()),
    r = 0.24;
  BB.sparks.push({
    p: [bbLine(u, 'x') + Math.cos(a) * r, BB_FLOOR + u * BB_SPAN * BB.tall.v, bbLine(u, 'z') + Math.sin(a) * r],
    v: [Math.cos(a) * v, (u - 0.45 + (Math.random() - 0.4) * 0.8) * v, Math.sin(a) * v],
    l: 1,
    f: 0.55 + Math.random() * 0.8,
    r: 0.0028 + Math.random() * 0.0042,
    c: (from ? from.c * 10 : Math.random() * 10) + (Math.random() - 0.5) * 1.6,
  });
}
function bbSparksStep(d) {
  for (let i = BB.sparks.length - 1; i >= 0; i--) {
    const s = BB.sparks[i];
    s.l -= d * s.f;
    if (s.l <= 0) {
      BB.sparks.splice(i, 1);
      continue;
    }
    const slow = Math.exp(-d * 1.9);
    for (let k = 0; k < 3; k++) {
      s.v[k] *= slow;
      s.p[k] += s.v[k] * d;
    }
    s.v[1] -= 0.32 * d;
    if (s.p[1] < BB_FLOOR + 0.01) {
      s.p[1] = BB_FLOOR + 0.01;
      s.v[1] = Math.abs(s.v[1]) * 0.3;
    }
  }
}
// a finger on her: that is where she loses hold (mx, my: from the middle of the stage, in R)
function bbPoke(mx, my) {
  const u = clamp(((my || 0) - BB_FLOOR) / (BB_SPAN * BB.tall.v), 0.12, 0.92),
    off = mx - bbLine(u, 'x');
  bbLose(-Math.PI / 2 + Math.asin(clamp(off / 0.42, -1, 1)), u, 0.85);
  punch = Math.max(punch, 0.7);
}

/* what the song does to her:
     the bass     her hips: they swing on the beat, she drops on every thump, and it runs through her roots
     the voice    her chest and crown: it comes in, she goes somewhere; it holds, she reaches on; it stops, she stops
     every hit    a place on her rims flickers out for a moment
     the strain   it mounts with the song, and on a hit she loses a place for real: light out, dragged, hauled back, closed
     the build    she loses nothing. she closes, narrows, trembles, and all of it stays inside
     the drop     she crumples, then everything goes at once, on every side
     the hush     she stands still, barely lit
     a held note  her whole hold fades. she thinks of letting go; then it snaps back and rings
     her thread   she stops fighting: the currents lie calm */
function bbListen() {
  const w = BB.was,
    free = !(ff.on && ff.shape === 'bode'),
    side = BB.spine[6].x > 0 ? 0 : Math.PI;
  if (punch > w.punch + 0.12) {
    const p = clamp(punch, 0.2, 1);
    BB.strain += 0.05 * p;
    // a place already open: the light surges again with every hit, and she drags against it
    for (const l of BB.lost) if (l.on && l.big > 0.5 && l.age > 0.25 && l.age < l.stay) l.vo += 3 * p;
    if (free && MO.rise < 0.4 && MO.slam <= 0 && MO.thread < 0.5) {
      if (BB.strain > 1) {
        BB.strain = 0.08;
        // toward the side she is on, and a little toward whoever is watching
        bbLose(side + (side ? 1 : -1) * (0.1 + 0.75 * Math.random()), 0.36 + 0.46 * Math.random(), 0.7 + 0.3 * Math.random());
      } else if (Math.random() < 0.5) bbLose(Math.random() * 6.283, 0.2 + 0.7 * Math.random(), 0.1 + 0.14 * p);
    }
  }
  if (MO.slam > 0 && MO.slam < 0.85 && w.slam >= 0.85 && free) {
    // the drop, once she has crumpled: all round her
    for (let i = 0; i < 5; i++) bbLose(i * 1.257 - 0.5 + Math.random() * 0.5, 0.25 + 0.14 * ((i * 2) % 5), 0.95);
    if (LY.bursts) for (let i = 0; i < 170; i++) bbSpark(null, 1.8 + Math.random() * 1.9);
    BB.strain = 0;
    BB.pulse += 1;
  }
  if (LY.grit) for (let n = howMany(clamp(highs, 0, 1.4) * 0.09); n > 0; n--) bbSpark(null, 0.3);
  w.punch = punch;
  w.slam = MO.slam;
}
function bbStep(d) {
  bbListen();
  const inFocus = ff.on && ff.shape === 'bode',
    soft = MO.thread,
    since = MO.slam > 0 ? 1 - MO.slam : 1, // how far into the drop
    crumple = MO.slam > 0 && since < 0.15 ? smooth01(since / 0.1) : 0,
    open = MO.slam > 0 && since >= 0.15 ? Math.exp(-(since - 0.15) * 3) : 0,
    syn = clamp(synth, 0, 1.6),
    gather = inFocus ? FF.g : 0,
    shut = Math.max(MO.rise, gather);
  const swing =
    (pulseLive() ? clamp(0.55 * (0.5 + 0.45 / pulsePeriod), 0.45, 1.65) : 0.4 + syn * 0.5) * (1 - MO.hush * 0.94) * (1 - soft * 0.55);
  BB.strain = Math.min(1.5, BB.strain + d * (0.07 + 0.17 * Ii) * (1 - MO.hush) * (1 - soft));
  // nothing playing: now and then it gets away from her all the same
  if (BB.strain > 1.3 && !inFocus && MO.rise < 0.4 && MO.slam <= 0) {
    BB.strain = 0;
    bbLose(BB.spine[6].x > 0 ? -0.5 : Math.PI + 0.5, 0.4 + 0.4 * Math.random(), 0.7);
  }
  const live = 0.085 * (0.5 + 0.5 * Ii) * (1 - MO.hush) * (1 - 0.5 * shut) * (1 + 0.5 * soft),
    // a build holds her tighter, but it never stops her; a held note and a hush let her down; a Focus is its own thing
    much =
      (1 - MO.hush * 0.8) *
      (1 - 0.25 * MO.rise) *
      (1 - 0.6 * gather) *
      (1 - 0.4 * soft) *
      (1 - BODY.fade * 0.6) *
      (inFocus ? Math.pow(1 - FF.w, 2) : 1),
    shake = 0.012 * shut * shut + 0.004 * clamp(BB.strain - 0.75, 0, 0.5);
  BD.much += (much - BD.much) * (1 - Math.exp(-d * 6));
  const n = Math.max(1, Math.ceil(d / 0.006)),
    h = d / n;
  for (let i = 0; i < n; i++) {
    BB.t += h;
    BB.idle += h * (1 - 0.95 * BE.stop);
    bbSpring(BB.grip, 0.12 + 0.4 * clamp(BB.strain, 0, 1) + shut * 0.9 - open, h);
    bbSpring(BB.burst, open * 0.62 - crumple * 0.06 + (inFocus ? FF.b * 0.5 : 0), h);
    bbSpring(
      BB.tall,
      clamp(
        1 +
          (BODY.tall - 1) * 0.24 +
          0.045 * BE.sung +
          0.03 * (BE.on ? 1 - Math.exp(-BE.held) : 0) -
          BD.drop.v * 0.075 * BD.much -
          crumple * 0.16 +
          open * 0.06,
        0.8,
        1.07,
      ),
      h,
    );
    bdTick(h);
    for (const l of BB.lost) bbLostStep(l, h);
    bbSpineStep(h, shake, live);
  }
  // the harder she fights, the closer we stand; when it all goes, we are thrown back
  const fight = Math.max(0, ...BB.lost.map((l) => l.open * l.big)),
    near = inFocus ? 1 : 1 + 0.13 * clamp(Math.max(fight, MO.rise, BB.strain - 0.35), 0, 1) - 0.12 * open;
  BB.near += (near - BB.near) * (1 - Math.exp(-d * (near < BB.near ? 2.6 : 1.5)));
  /* her currents go with the voice: they rush as it comes in, run while it holds, and all but stand still when it stops.
     in a Focus they run as they always did */
  const said = lerp(0.35 + 1.1 * BE.voice + 1.7 * BE.syllable + 0.7 * BE.thump, 0.12, BE.stop),
    talk = BB.room > 0 ? 1 - BB.room : 1;
  BB.run += d * swing * (lerp(0.75, listening ? said : 0.6, talk) + open * 1.6 + shut * 0.8);
  BB.turn += d * swing * (0.42 + open * 1.2 + (inFocus ? FF.w * (0.1 + 0.1 * ff.level) : 0));
  BB.shift += d * (0.1 + highs * 0.22 + Ii * 0.1);
  BB.wander += d * (0.8 + syn * 1.1);
  BB.pulse += d * (0.12 + 0.2 * Ii + 2.2 * BE.thump);
  const hold = (1 - BODY.fade * 0.97) * (1 - 0.8 * open) * (1 - 0.35 * soft);
  BB.hold += (hold - BB.hold) * (1 - Math.exp(-d * 22));
  const loud = lerp(
      clamp(band[0], 0, 1.4) * 0.14 + punch * 0.26,
      listening ? 0.26 * BE.thump + 0.34 * BE.voice + 0.2 * BE.syllable - 0.12 : 0,
      talk,
    ),
    glow = 0.62 + Ii * 0.32 + loud + open * 0.55 - MO.rise * 0.12;
  BB.core += (glow * (1 - MO.hush * 0.72) * (1 - BODY.fade * 0.6) - BB.core) * (1 - Math.exp(-d * 14));
  BB.room = inFocus ? clamp(FF.w, 0, 1) : 0;
  bbSparksStep(d);
}
// her colours, the ones she always had, set in the order of the rainbow so that neighbours melt into each other
const BB_PAL = new Float32Array([0, 7, 4, 2, 1, 8, 6, 3, 9, 5].flatMap((i) => COLS_RGB[i].map((v) => Math.pow(v / 255, 1.55))));
/* in a Focus, waves of light run out along her currents, one after another, as fast as the stacks he gave
   (how far it has got, how strong) */
function bbWave() {
  if (BB.room < 0.05) return [0, 0];
  const every = [0, 2.1, 1.5, 1.05][ff.level || 1],
    q = (ff.t % every) / every;
  return [q, BB.room * (1 - q) * (0.7 + punch * 0.7)];
}
const bbPitch = 0.17,
  bbFlat = { spine: new Float32Array(BB_NODES * 3), at: new Float32Array(BB_LOST * 4), go: new Float32Array(BB_LOST * 4) };
function bbPack() {
  BB.spine.forEach((q, i) =>
    bbFlat.spine.set([q.x + BD.square.x * BD.much * smooth01((i / (BB_NODES - 1) - 0.42) / 0.2), q.z, q.a], i * 3),
  );
  BB.lost.forEach((l, i) => {
    bbFlat.at.set([Math.cos(l.a), Math.sin(l.a), l.y, l.w], i * 4);
    bbFlat.go.set([l.open, Math.max(0, l.out), l.heal, l.c], i * 4);
  });
}
// everything about her that every picture of her needs
function bbTell(u, pic) {
  const gl = CARD.gl,
    g = ff.on && ff.shape === 'bode' ? FF.g : 0,
    wide = BODY.wide * Math.min(1.35, lerp(1, BODY.k, 0.8)) * (1 - g * 0.4),
    press =
      (0.35 + lerp(BE.bass * 0.5 + BE.thump * 0.35, clamp(band[0], 0, 1.4) * 0.35 + punch * 0.45, BB.room)) *
      BODY.wob *
      (1 - 0.6 * MO.rise);
  cardFill(u, pic, bbPitch);
  gl.uniform1f(u.uT, BB.t % 3000);
  gl.uniform4f(u.uPose, 0, BB.tall.v + BD.square.up * BD.much, wide, clamp(0.28 + 0.55 * BB.grip.v - BB.burst.v * 0.9, 0, 1));
  gl.uniform3fv(u.uSpine, bbFlat.spine);
  gl.uniform1f(u.uWire, BE.wire * (1 - BB.room));
  gl.uniform2f(u.uSwell, BD.hips.v * BD.much, BD.chest.v * BD.much);
  gl.uniform4f(u.uPush, press, BB.wander, BB.swing.x, BB.swing.z);
  gl.uniform4fv(u.uAt, bbFlat.at);
  gl.uniform4fv(u.uGo, bbFlat.go);
  gl.uniform4f(u.uHold, clamp(BB.hold, 0, 1), clamp(BB.grip.v, 0, 1.4), Math.max(-0.08, BB.burst.v), BB.core * (calm ? 0.75 : 1));
  gl.uniform4f(u.uRoom, BB.room, ff.level || 1, ...bbWave());
  gl.uniform3f(u.uInk, 0.2, 0.92, 0.42);
  gl.uniform3fv(u.uPal, BB_PAL);
}
// her lines into a picture. glass: as the floor shows them
function bbLines(pic, glass) {
  const gl = CARD.gl,
    { p, u } = CARD.progs.bLines,
    room = BB.room;
  cardInto(pic);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(p);
  bbTell(u, pic);
  const long = lerp(0.62 + Ii * 0.35 - BB.burst.v * 0.4, 1.15, room);
  gl.uniform4f(u.uFlow, BB.run % (Math.PI * 200), BB.turn % (Math.PI * 200), long, glass ? 1 : 0);
  const rims = (0.75 + 0.5 * Ii + BODY.flare * 0.8) * Math.min(1.2, BB.core + 0.35);
  gl.uniform4f(u.uRim, rims, BODY.ring, ff.on && ff.level >= 3 ? 1 : 0, BB.pulse % 1000);
  gl.uniform1f(u.uShift, BB.shift % 10);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const some = [1, 0.85, 0.7, 0.55][cardNotch()] * (glass ? 0.6 : 1);
  for (const [kind, on, seg, n] of [
    [3, LY.swirl, 44, Math.round(BODE_LINES.veil * some)],
    [0, LY.swirl, 40, Math.round((room > 0 ? BODE_LINES.open : BODE_LINES.current) * some)],
    [1, LY.edge, BE.wire > 0.02 ? 900 : 150, BODE_LINES.rim],
    [2, LY.floor && !glass, 40, BODE_LINES.root],
  ]) {
    if (!on) continue;
    gl.uniform1i(u.uKind, kind);
    gl.uniform1f(u.uSeg, seg);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (seg + 1) * 2, n);
  }
  gl.disable(gl.BLEND);
}
function bodeFrame() {
  if (!cardStands('bode')) return renderBode();
  govStep(realDt);
  bodeBody();
  beClock(realDt);
  hostFade = 1;
  cshift += dt * (0.4 + highs * 1.2 + Ii * 0.6);
  bursts.length = grit.length = 0; // the flat self's own: nothing here draws them
  bodeFF = ff.on && ff.shape === 'bode';
  bbStep(dt);
  bbPack();
  // where her heart is, for whoever comes to her (Pelvy, her thread). she is rooted: only her line moves
  bx = cx + bbLine(0.62, 'x') * R;
  by = cy - (BB_FLOOR + 0.62 * BB_SPAN * BB.tall.v) * R;
  eyeIs(bbPitch);
  cardBegin();
  // close, but never so close that her crown leaves the window
  CARD.near = Math.min(BB.near, (cy / R - 0.38) / (BB_FLOOR + BB_SPAN * BB.tall.v + 0.02));
  const gl = CARD.gl,
    w = CARD.cv.width,
    hh = CARD.cv.height,
    lines = cardPicture('bodeLines', w, hh, true),
    glass = cardPicture('bodeGlass', Math.ceil(w / 2), Math.ceil(hh / 2), true),
    air = cardPicture('bodeAir', Math.ceil(w / 2), Math.ceil(hh / 2), true),
    dim = calm ? 0.7 : 1;
  bbLines(lines, false);
  bbLines(glass, true);
  const light = (u) => gl.uniform4f(u.uLight, LY.lamp ? BB.core * dim : 0, LY.lights ? dim : 0, LY.floor ? dim : 0, LY.edge ? 1 : 0);
  cardInto(air);
  let { p, u } = CARD.progs.bAir;
  gl.useProgram(p);
  bbTell(u, air);
  light(u);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  cardInto(null);
  ({ p, u } = CARD.progs.bHer);
  gl.useProgram(p);
  [lines, glass, air].forEach((q, i) => cardRead(i, q));
  gl.uniform1i(u.uLines, 0);
  gl.uniform1i(u.uGlass, 1);
  gl.uniform1i(u.uAir, 2);
  bbTell(u, null);
  light(u);
  const ink = pelvyCol(1).map((v) => v / 255);
  BB.pelvy = bodeFF && LY.pelvy ? smooth01((ff.t - 0.5) / 0.4) * smooth01((ff.dur - ff.t) / 1.5) : 0;
  gl.uniform4f(u.uPelvy, 0, 0, ff.level || 1, BB.pelvy);
  gl.uniform3f(u.uPelvyInk, lerp(0.71, ink[0], 0.35), lerp(1, ink[1], 0.35), lerp(0.24, ink[2], 0.35));
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  for (const s of BB.sparks) {
    const i = Math.floor((((s.c + BB.shift) % 10) + 10) % 10) * 3;
    pieceSpark(
      s.p,
      s.r * (0.5 + s.l * 0.6),
      [s.v[0] * 0.05, s.v[1] * 0.05, s.v[2] * 0.05],
      [BB_PAL[i], BB_PAL[i + 1], BB_PAL[i + 2]],
      Math.min(1, s.l * 1.6),
    );
  }
  pieceSend(bbPitch, false);
  CARD.near = 1;
  cardShow();
  if (!bodeFF) threadLine(); // her thread runs through the room, and through her
}
