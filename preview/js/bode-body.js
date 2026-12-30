/* ======================================================================
   AY-VEE · BOD-E · HER BODY (α1.6 sketch)
   she is light, and her body is her holding it in. bode-light.js draws what this decides.

   What she feels in a song is worked out where it always was (bodeBody in body.js, bodePhases in focus.js). This is the
   fight: the strain mounts, she loses hold somewhere, the light gets out there, it throws her the other way, she hauls it
   back. bode-move.js is how she moves through the room.

   CONTENTS
     · her springs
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
  spine: Array.from({ length: BB_NODES }, () => ({ x: 0, z: 0, a: 0, vx: 0, vz: 0, va: 0 })), // her line, end to end
  swing: { x: 0, z: 0, vx: 0, vz: 0 }, // the light inside: it is heavier than her hold, and late
  /* the places she can lose, at most six at once. on: it is going on; a, y, w: where and how wide; open: how far her hold is
     gone; out, vo: how far the light is out, and how fast; heal: how it burns as it closes; c: its colour */
  lost: Array.from({ length: BB_LOST }, () =>
    Object.assign({ on: false, a: 0, y: 0.5, w: 0.3, c: 0, age: 0, stay: 0 }, { open: 0, out: 0, vo: 0, heal: 0, big: 0 }),
  ),
  grip: { v: 0.2, s: 0, k: 90, c: 9 },
  burst: { v: 0, s: 0, k: 150, c: 13 },
  tall: { v: 1, s: 0, k: 95, c: 9 },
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
  if (big > 0.4) bmPush(a, y, 0.75 * big); // the light goes one way, she goes the other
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
      // the pull goes through all of her: she whips round it
      BB.spine.forEach((n, i) => {
        const f = Math.abs(i / (BB_NODES - 1) - q.y) * q.big * 4.2;
        n.vx -= Math.cos(q.a) * f;
        n.vz -= Math.sin(q.a) * f;
      });
      BB.grip.s += 6 * q.big;
    }
  }
  if (!open) q.heal *= Math.exp(-h * 3.4);
  if (!open && q.open < 0.01 && q.heal < 0.02) Object.assign(q, { on: false, open: 0, out: 0, vo: 0, heal: 0, big: 0 });
}

/* ---- her sparks: what gets away for good ---- */
function bbSpark(from, hard) {
  if (BB.sparks.length >= 420) return;
  const a = from ? from.a + (Math.random() - 0.5) * 0.9 : Math.random() * 6.283,
    u = from ? clamp(from.y + (Math.random() - 0.5) * 0.18, 0.05, 0.97) : 0.08 + Math.random() * 0.84,
    v = hard * (0.4 + Math.random()),
    q = BB.spine[Math.round(u * (BB_NODES - 1))],
    r = 0.24;
  BB.sparks.push({
    p: bmPlace([q.x + Math.cos(a) * r, (u - 0.5) * bmSpan(), q.z + Math.sin(a) * r]),
    v: bmOut([Math.cos(a) * v, (u - 0.5 + (Math.random() - 0.5) * 0.8) * v, Math.sin(a) * v]),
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
  const at = bmIn([mx - BM.p[0], (my || 0) - BM.p[1], -0.4]);
  bbLose(Math.atan2(at[2], at[0]), clamp(at[1] / bmSpan() + 0.5, 0.12, 0.88), 0.85);
  punch = Math.max(punch, 0.7);
}

/* what the song does to her:
     the bass     she closes round her heart and lets go, and it carries her
     the voice    it draws light out of her, and she goes after it; it holds, she pours on; it stops, she hangs there
     every hit    a place on her rims flickers out for a moment
     the strain   it mounts with the song, and on a hit she loses a place for real: light out, dragged, hauled back, closed
     the build    she loses nothing. she closes, narrows, trembles, and all of it stays inside
     the drop     she crumples, then everything goes at once, on every side
     the hush     she hangs still, barely lit
     a held note  her whole hold fades. she thinks of letting go; then it snaps back and rings
     her thread   she stops fighting: the currents lie calm */
function bbListen() {
  const w = BB.was,
    free = !(ff.on && ff.shape === 'bode');
  if (punch > w.punch + 0.12) {
    const p = clamp(punch, 0.2, 1);
    BB.strain += 0.05 * p;
    // a place already open: the light surges again with every hit, and she drags against it
    for (const l of BB.lost) if (l.on && l.big > 0.5 && l.age > 0.25 && l.age < l.stay) l.vo += 3 * p;
    if (free && MO.rise < 0.4 && MO.slam <= 0 && MO.thread < 0.5) {
      if (BB.strain > 1) {
        BB.strain = 0.08;
        // anywhere on her
        bbLose(Math.random() * 6.283, 0.2 + 0.6 * Math.random(), 0.7 + 0.3 * Math.random());
        bmFace(0.8);
      } else if (Math.random() < 0.5) bbLose(Math.random() * 6.283, 0.2 + 0.7 * Math.random(), 0.1 + 0.14 * p);
    }
  }
  if (MO.slam > 0 && MO.slam < 0.85 && w.slam >= 0.85 && free) {
    // the drop, once she has crumpled: all round her
    for (let i = 0; i < 5; i++) bbLose(i * 1.257 - 0.5 + Math.random() * 0.5, 0.25 + 0.14 * ((i * 2) % 5), 0.95);
    if (LY.bursts) for (let i = 0; i < 170; i++) bbSpark(null, 1.8 + Math.random() * 1.9);
    // and she is thrown back from us, turning over
    BM.v[2] += 0.7;
    v3add(BM.w, v3any(), 2.6);
    bmFace(1);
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
    bbLose(Math.random() * 6.283, 0.2 + 0.6 * Math.random(), 0.7);
  }
  const live = 0.1 * (0.5 + 0.5 * Ii) * (1 - MO.hush) * (1 - 0.5 * shut) * (1 + 0.5 * soft),
    // a build holds her tighter, but it never stops her; a held note and a hush let her down; a Focus is its own thing
    much =
      (1 - MO.hush * 0.8) *
      (1 - 0.25 * MO.rise) *
      (1 - 0.6 * gather) *
      (1 - 0.4 * soft) *
      (1 - BODY.fade * 0.6) *
      (inFocus ? Math.pow(1 - FF.w, 2) : 1),
    shake = 0.012 * shut * shut + 0.004 * clamp(BB.strain - 0.75, 0, 0.5);
  BM.much += (much - BM.much) * (1 - Math.exp(-d * 6));
  const n = Math.max(1, Math.ceil(d / 0.006)),
    h = d / n;
  for (let i = 0; i < n; i++) {
    BB.t += h;
    BB.idle += h * (1 - 0.95 * BE.stop);
    bbSpring(BB.grip, 0.12 + 0.4 * clamp(BB.strain, 0, 1) + shut * 0.9 - open, h);
    bbSpring(BB.burst, open * 0.62 - crumple * 0.06 + (inFocus ? FF.b * 0.5 : 0), h);
    // closing makes her long, the light pulling at one end longer still
    const drawn = v3dot(bmAxis(), BM.pour);
    bbSpring(
      BB.tall,
      clamp(1 + 0.15 * BM.shut.v + 0.26 * Math.abs(drawn) - 0.1 * shut - crumple * 0.3 + open * 0.1, 0.62, 1.32) * (1 - BM.up) + BM.up,
      h,
    );
    for (const l of BB.lost) bbLostStep(l, h);
    bmStep(h, inFocus, clamp(shut + 0.6 * MO.hush, 0, 1));
    bmLine(h, shake, live);
  }
  bmHair(d);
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
  bbFlat = { spine: new Float32Array(BB_NODES * 4), at: new Float32Array(BB_LOST * 4), go: new Float32Array(BB_LOST * 4) };
function bbPack() {
  BB.spine.forEach((q, i) => bbFlat.spine.set([q.x, q.z, q.a, bmFull(i / (BB_NODES - 1))], i * 4));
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
  // drawn long she is thin, pushed short she is wide: there is only so much of her
  const round = lerp(wide / Math.sqrt(BB.tall.v), wide, BB.room);
  gl.uniform4f(u.uPose, 0, BB.tall.v, round, clamp(0.28 + 0.55 * BB.grip.v - BB.burst.v * 0.9, 0, 1));
  gl.uniform4fv(u.uSpine, bbFlat.spine);
  gl.uniform3f(u.uPlace, BM.p[0] + BM.square[0], BM.p[1] + BM.square[1], BM.p[2] + BM.square[2]);
  gl.uniformMatrix3fv(u.uFrame, false, BM.m);
  const pour = bmIn(BM.pour),
    late = bmIn(BM.late);
  gl.uniform4f(u.uPour, ...v3unit(pour), Math.min(1.5, v3len(pour)) * (1 - BB.room));
  gl.uniform3f(u.uLate, ...v3unit(late.map((v, i) => v + pour[i] * 0.02 + 1e-5)));
  gl.uniform4f(u.uFace, BM.face[3].v, BM.face[4].v, BB.t * 0.13, BB.t * -0.09);
  gl.uniform1f(u.uWire, BE.wire * (1 - BB.room));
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
  if (u.uHair) gl.uniform3fv(u.uHair, BM.hairNow);
  for (const [kind, on, seg, n] of [
    [3, LY.swirl, 44, Math.round(BODE_LINES.veil * some)],
    [0, LY.swirl, 40, Math.round((room > 0 ? BODE_LINES.open : BODE_LINES.current) * some)],
    [1, LY.edge, BE.wire > 0.02 ? 900 : 150, BODE_LINES.rim],
    [2, LY.floor && !glass && room > 0, 40, BODE_LINES.root],
    [4, LY.swirl && room < 1, 44, BODE_LINES.hair],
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
  eyeIs(bbPitch);
  cardBegin();
  // close, but never so close that an end of her leaves the window
  const up = Math.abs(BM.m[4]),
    tip = BM.p[1] + (up * bmSpan()) / 2 + (1 - up) * 0.8,
    seen = tip / (1 + Math.min(0, BM.p[2] - 0.35) / D); // the nearer, the bigger
  CARD.near = Math.min(BB.near, lerp(Math.max(0.8, (cy / R - 0.36) / Math.max(0.6, seen)), (cy / R - 0.38) / 1.44, BB.room));
  // where her heart is on the screen, for whoever comes to her (Pelvy, her thread)
  const [hx, hy, hz] = bmPlace([BB.spine[4].x, 0.12 * BB.room * BB_SPAN, BB.spine[4].z]),
    k = (D / (D - hy * eyeS + hz * eyeC)) * CARD.near * R;
  bx = cx + hx * k;
  by = cy - (hy * eyeC + hz * eyeS) * k;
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
