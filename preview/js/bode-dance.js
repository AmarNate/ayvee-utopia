/* ======================================================================
   AY-VEE · BOD-E · WHAT SHE MEANS TO DO (α1.6 sketch)
   she picks her own moves, live, on any song. this holds only slow things: which path her arms are on, how she is turned,
   how closed she is, and whether she lets go. the song does the rest, through her rig (bode-rig.js).

   she is not fighting the room, she enjoys it, and the question too: do i burst, or do i not.

     the beat        her hips keep it. on a fast song she takes every second one: she is never in a hurry
     a phrase        every four beats she picks another path for her arms, somewhere else to look, sometimes a turn
     a build         she gathers: everything in, arms to her chest, smaller and smaller
     the drop        she lets go. rarely: it stays a moment, and she comes back when the song does
     a Focus         the same letting go, for as long as he gave
     the hush        she stops where she is, barely lit
     quiet           she holds herself, slow

   CONTENTS
     · the paths her arms can be on
     · her beat
     · a phrase: the next thing she does
     · letting go, and coming back
     · what carries her while she is the room
     · one step (danceStep)
   ====================================================================== */

/* a path: out, up, in front (the middle of it), how wide, how high, how deep, and how far apart her two arms are on it
   (0 together, .5 taking turns). they are always on a path and never in a place: held up and kept there they look dead */
const PATHS = {
  bump: [0.3, 0.12, 0.28, 0.1, 0.15, 0.12, 0.5],
  turns: [0.34, 0.36, 0.2, 0.3, 0.6, 0.18, 0.5],
  low: [0.42, -0.12, 0.14, 0.2, 0.26, 0.2, 0.5],
  roll: [0.1, 0.18, 0.34, 0.14, 0.18, 0.06, 0.5],
  hug: [0.02, 0.08, 0.28, 0.07, 0.09, 0.05, 0.3],
  above: [0.34, 0.7, 0.08, 0.16, 0.18, 0.12, 0.35],
  wings: [0.62, 0.34, 0.05, 0.26, 0.42, 0.22, 0.12],
  chest: [0.05, 0.04, 0.25, 0.01, 0.01, 0.01, 0.1],
};
// how often round their path in one beat, and when she would rather do it: how full the song is, how much the voice, how clear the beat
const PATH_LIKES = {
  bump: { rate: 0.5, full: 0.7, voice: -0.5, beat: 1 },
  turns: { rate: 0.25, full: 0.5, voice: 0.2, beat: 0.5 },
  low: { rate: 0.2, full: -0.3, voice: 0, beat: 0.2 },
  roll: { rate: 0.25, full: 0, voice: -0.2, beat: 0.5 },
  hug: { rate: 0.125, full: -1, voice: 0.2, beat: -0.3 },
  above: { rate: 0.25, full: 0.6, voice: 0.6, beat: 0 },
  wings: { rate: 0.2, full: 0.5, voice: 0.8, beat: -0.1 },
};
// seconds: between two drops she lets go on, how long, the way back; how long a Focus gathers
const LET = { rest: 45, least: 5, most: 13, back: 3.3, gather: 0.82 };
const CARRY = ['round', 'over', 'tunnel', 'wings', 'breath', 'round2'];
const DANCE = {
  // what the rig reads
  beat: 0,
  rate: 0.3, // turns a second
  groove: 0.3,
  alive: 1,
  calm: 1,
  gather: 0,
  free: 0,
  turn: 0,
  arm: PATHS.hug,
  held: false,
  face: 0,
  x: 0,
  z: 0,
  voice: 0,
  bass: 0,
  line: 0,
  // what she keeps to herself
  path: 'hug',
  was: '',
  since: 0, // beats since she last picked
  long: 4, // and how many she stays
  loud: 0,
  spin: null, // a turn she is in: from, how far, how long, how long it takes
  spun: 0,
  twice: 1, // 2: she takes every second beat
  out: { on: false, t: 0, home: -1, focus: false, white: false },
  rested: 20, // seconds since she last let go
  carry: {}, // what carries her light now, each 0..1
  way: 'throw',
  wayOld: '',
  wayFor: 0,
};
// seconds from one of her beats to the next. between the two it stays what it was: she does not change her mind every second
function beatLong() {
  if (!listening || BE.steady <= 0.15) return 0.92;
  if (BE.period < 0.55) DANCE.twice = 2;
  else if (BE.period > 0.59) DANCE.twice = 1;
  return BE.period * DANCE.twice;
}

/* ---- her beat ----
   she keeps her own, and leans toward the song's: the ears correct themselves four times a second, and she must not jerk */
function danceBeat(h) {
  const D1 = DANCE,
    long = beatLong();
  let off = 0;
  if (listening && BE.steady > 0.15) {
    const there = ((BE.beats + 0.06 / BE.period) / D1.twice) * (calm ? CALM.pace : 1); // what lands in her takes a moment to show
    off = there - D1.beat;
    off -= Math.round(off);
  }
  const before = Math.floor(D1.beat);
  D1.beat += (h / long) * (1 - 0.94 * MO.hush) + off * (1 - Math.exp(-h * 1.3)) * clamp(BE.steady, 0, 1);
  return Math.floor(D1.beat) - before;
}

/* ---- a phrase ---- */
function danceLikes(name) {
  const q = PATH_LIKES[name],
    full = DANCE.loud * 2 - 1;
  return q.full * full + q.voice * (BE.voice * 2 - 0.7) + q.beat * BE.steady * (listening ? 1 : 0) + Math.random() * 1.5;
}
function dancePick() {
  const D1 = DANCE;
  let best = -1e9,
    next = D1.path;
  for (const name in PATH_LIKES) {
    if (name === D1.path) continue;
    const q = danceLikes(name) - (name === D1.was ? 0.7 : 0);
    if (q > best) {
      best = q;
      next = name;
    }
  }
  D1.was = D1.path;
  D1.path = next;
  D1.since = 0;
  D1.long = 4 * (1 + (Math.random() < 0.35 + 0.3 * D1.calm ? 1 : 0));
  // she turns to one side, then the other, and to us in between
  D1.face = Math.random() < 0.25 ? 0 : -Math.sign(D1.face || 1) * (0.25 + 0.5 * Math.random());
  D1.x = (Math.random() * 2 - 1) * 0.34;
  D1.z = Math.random() * 0.45 * (1 - D1.calm) + 0.05;
  if (!D1.spin && D1.loud > 0.35 && Math.random() < 0.34) {
    D1.spin = { from: D1.spun, by: (Math.random() < 0.5 ? -1 : 1) * 2 * Math.PI, t: 0, long: clamp(beatLong() * 3, 2, 2.9) };
  }
}
function danceSpin(h) {
  const q = DANCE.spin;
  if (!q) return;
  q.t += h;
  DANCE.spun = q.from + q.by * smooth01(q.t / q.long);
  if (q.t >= q.long) DANCE.spin = null;
}

/* ---- letting go, and coming back ---- */
function danceLetGo(focus) {
  const O = DANCE.out;
  Object.assign(O, { on: true, t: 0, home: -1, focus, white: !calm });
  DANCE.way = 'throw';
  DANCE.wayFor = 0;
  bdSpread();
}
function danceOut(h) {
  const D1 = DANCE,
    O = D1.out,
    inFocus = ff.on && ff.shape === 'bode';
  D1.rested += h;
  if (!O.on) {
    if (inFocus && ff.t >= LET.gather) danceLetGo(true);
    else if (!inFocus && !calm && MO.slam > 0 && MO.slam < 0.87 && D1.rested > LET.rest && arcWaited > 12) danceLetGo(false);
    D1.free = 0;
    return;
  }
  D1.rested = 0;
  O.t += h;
  // a Focus that starts while she is already out simply keeps her there
  if (inFocus && !O.focus && O.home < 0) {
    O.focus = true;
  }
  const quiet = !O.focus && O.t > LET.least && (arc < 0.45 || MO.hush > 0.5 || !listening),
    // a Focus keeps real time, and her way back is longer in calm light
    over = O.focus ? !inFocus || ff.dur - ff.t <= LET.back / (calm ? CALM.pace : 1) : O.t > LET.most;
  if (O.home < 0 && (over || quiet)) O.home = 0;
  if (O.home >= 0) O.home += h;
  D1.free = ramp01(O.t, 0, 0.14) * (O.home < 0 ? 1 : 1 - ramp01(O.home, 0, 2.1));
  if (O.home > LET.back) {
    O.on = false;
    dancePick();
  }
}

/* ---- what carries her while she is the room ----
   thrown out, then a wheel, a fountain, a tunnel, two wings, a breath: each a few seconds, never the same one twice running */
function danceWay(h, beats) {
  const D1 = DANCE,
    O = D1.out;
  D1.wayFor += h;
  if (O.on && O.home >= 0) D1.way = 'in';
  else if (O.on && beats && D1.wayFor > (D1.way === 'throw' ? 2 : 2.9)) {
    const can = CARRY.filter((w) => w !== D1.way && w !== D1.wayOld && !(w.startsWith('round') && D1.way.startsWith('round')));
    let best = -1e9,
      next = can[0];
    for (const w of can) {
      const q = Math.random() + (w === 'breath' || w === 'wings' ? BE.voice * 0.5 : BE.bass * 0.35);
      if (q > best) {
        best = q;
        next = w;
      }
    }
    D1.wayOld = D1.way;
    D1.way = next;
    D1.wayFor = 0;
  }
  const k = 1 - Math.exp(-h / 0.28);
  for (const w of ['throw', 'in', ...CARRY]) {
    const has = D1.carry[w] || 0;
    D1.carry[w] = has + ((O.on && w === D1.way ? 1 : 0) - has) * k;
  }
}

/* ---- one step ---- */
function danceStep(h) {
  const D1 = DANCE,
    beats = danceBeat(h),
    ease = (k) => 1 - Math.exp(-h / k),
    inFocus = ff.on && ff.shape === 'bode',
    loud = listening ? clamp(0.35 + 0.35 * clamp(synth, 0, 1.3) + 0.45 * Ii - 0.35 * (1 - Ii), 0, 1) : mood === 2 ? 0.7 : 0.15;
  D1.loud += (loud - D1.loud) * ease(1.1);
  D1.calm += (clamp(1.15 - D1.loud * 1.7 + 0.6 * MO.still, 0, 1) - D1.calm) * ease(1.2);
  D1.since += Math.max(0, beats);
  danceSpin(h);
  danceOut(h);
  danceWay(h, beats > 0);
  // a build closes her, and so does the moment before a Focus. a drop crumples her first
  const crumple = MO.slam > 0.86 ? 0.5 : 0,
    shut = D1.out.on ? 0 : Math.max(MO.rise, crumple, inFocus ? ramp01(ff.t, 0, LET.gather * 0.9) : 0);
  D1.gather += (shut - D1.gather) * ease(shut > D1.gather ? 0.28 : 0.1);
  if (!D1.out.on && D1.gather < 0.3 && beats && D1.since >= D1.long) dancePick();
  D1.held = D1.gather > 0.45;
  D1.arm = D1.held ? PATHS.chest : PATHS[D1.path];
  const rate = PATH_LIKES[D1.path].rate / beatLong();
  D1.rate += (rate - D1.rate) * ease(0.5);
  D1.turn = D1.spun;
  const still = 1 - 0.9 * MO.hush;
  D1.alive += (still - D1.alive) * ease(0.15);
  D1.groove = (0.34 + 0.3 * D1.loud) * (1 - 0.3 * D1.calm) * (1 - 0.85 * D1.gather) * D1.alive * (1 - 0.35 * MO.thread);
  const voice = (listening ? Math.pow(BE.voice, 0.78) : 0.2 + 0.2 * Math.sin(D1.beat * 0.9)) * D1.alive;
  const bass = (listening ? Math.pow(BE.bass, 0.78) : 0.25) * D1.alive,
    soon = calm ? ease(0.3) : 1; // in calm light both come and go slowly
  D1.voice += (voice - D1.voice) * soon;
  D1.bass += (bass - D1.bass) * soon;
  D1.line = Math.max(listening ? BH.held : 0, MO.thread);
}
