/* ======================================================================
   AY-VEE · BOD-E · HER BODY (α1.6 sketch)
   she holds a shape and bursts against it anyway. bode-light.js draws what this decides.

   What she feels in a song is worked out where it always was (bodeBody in body.js, bodePhases in focus.js). This turns it
   into a woven body: how tightly she is wound, how wide the gaps stand, how she leans, how hard the light presses.

   CONTENTS
     · her springs, and what each part of a song does to them
     · her sparks: what gets out through the gaps
     · one frame, told to the card
   ====================================================================== */

cardWants('bode', { bBeams: [CARD_VS_QUAD, BODE_FS_BEAMS], bHer: [CARD_VS_QUAD, BODE_FS_HER], pieces: [PIECE_VS, PIECE_FS] });

const BB = {
  t: 0,
  turn: 0,
  press: 0, // where the light presses, wandering
  side: 1, // which hip carries her
  was: { slam: 0, punch: 0 },
  sparks: [],
  // each is a value on a spring: where it is, how fast, how stiff, how it calms
  wind: { v: 1.5, s: 0, k: 60, c: 6 },
  band: { v: 0.6, s: 0, k: 130, c: 10 },
  crown: { v: 0.06, s: 0, k: 90, c: 8 },
  lean: { v: 0, s: 0, k: 40, c: 6 },
  hip: { v: 0.12, s: 0, k: 70, c: 6.5 },
  hop: { v: 0, s: 0, k: 130, c: 9 },
  core: 0.6,
  room: 0,
};
function bbSpring(q, to, h) {
  q.s += ((to - q.v) * q.k - q.s * q.c) * h;
  q.v += q.s * h;
}
// a spark gets out: from a gap somewhere on her, straight away from her middle
function bbSpark(hard, ci) {
  if (BB.sparks.length >= 420) return;
  const a = Math.random() * 6.283,
    y = (Math.random() - 0.45) * 1.7,
    r = 0.36 * Math.sqrt(Math.max(0.05, 1 - (y / 1.15) * (y / 1.15))),
    v = hard * (0.5 + Math.random());
  BB.sparks.push({
    p: [Math.cos(a) * r, y, Math.sin(a) * r],
    v: [Math.cos(a) * v, (y * 0.8 + 0.25) * v, Math.sin(a) * v],
    l: 1,
    f: 0.7 + Math.random() * 0.9,
    r: 0.0035 + Math.random() * 0.005,
    c: ci === undefined ? Math.floor(Math.random() * COLS.length) : ci,
  });
}
// a finger on her: she turns away from it and lets some light go
function bbPoke(mx) {
  BB.side = mx > 0 ? -1 : 1;
  BB.lean.s += BB.side * 1.6;
  BB.wind.s -= 5;
  BB.band.s -= 2.4;
  punch = Math.max(punch, 0.9);
  for (let i = 0; i < 26; i++) bbSpark(1.2);
}
/* what the song does to her:
     every beat   her weight goes to the other hip, she rises off her point, the light presses out
     synths       she winds and unwinds
     voice        her crown opens a little and she lengthens
     the build    she winds herself shut: the bands close over the light
     the drop     she crumples, then springs open, crown and all, and the light gets everywhere
     the hush     she stands still, barely lit, holding her breath
     a held note  her threads go loose and see-through, then snap back, and a ring of light runs out
     her thread   she stops fighting it: the weave lies calm */
function bbListen() {
  const w = BB.was;
  if (punch > w.punch + 0.12) {
    const p = clamp(punch, 0.2, 1);
    BB.side = -BB.side;
    BB.hop.s += 1.5 * p;
    BB.hip.s += 1.1 * p * BB.side;
    BB.band.s -= 1.3 * p;
    if (LY.bursts) for (let i = Math.round(3 + p * 9 * (0.4 + Ii)); i > 0; i--) bbSpark(0.9 + p * 0.8);
  }
  if (MO.slam > w.slam + 0.3 && LY.bursts) for (let i = 0; i < 190; i++) bbSpark(2.1 + Math.random() * 1.6);
  if (LY.grit) for (let n = howMany(clamp(highs, 0, 1.4) * 0.12); n > 0; n--) bbSpark(0.35);
  w.punch = punch;
  w.slam = MO.slam;
}
function bbStep(d) {
  bbListen();
  const inFocus = ff.on && ff.shape === 'bode',
    soft = MO.thread,
    since = MO.slam > 0 ? 1 - MO.slam : 1, // how far into the drop
    open = MO.slam > 0 && since > 0.15 ? Math.exp(-(since - 0.15) * 2.6) : 0,
    syn = clamp(synth, 0, 1.6),
    swing =
      (pulseLive() ? clamp(0.55 * (0.5 + 0.45 / pulsePeriod), 0.45, 1.65) : 0.4 + syn * 0.5) * (1 - MO.hush * 0.94) * (1 - soft * 0.45);
  const n = Math.max(1, Math.ceil(d / 0.006)),
    h = d / n;
  for (let i = 0; i < n; i++) {
    bbSpring(BB.wind, 1.55 + 0.55 * Math.sin(BB.t * 0.31) + syn * 0.45 + MO.rise * 2.6 - open * 1.5 - (inFocus ? 0.9 * FF.w : 0), h);
    bbSpring(
      BB.band,
      clamp(
        0.56 - Ii * 0.06 - clamp(vox, 0, 1) * 0.06 + MO.rise * 0.36 + MO.hush * 0.26 - open * 0.34 - (inFocus ? 0.2 * FF.w : 0),
        0.16,
        0.95,
      ),
      h,
    );
    bbSpring(BB.crown, 0.05 + clamp(vox, 0, 1) * 0.22 * (1 - MO.rise) + open * 1.15, h);
    bbSpring(BB.lean, BB.side * 0.1 * (0.4 + Ii) * (1 - MO.hush), h);
    bbSpring(BB.hip, BB.side * 0.15 * (0.5 + Ii * 0.6) * (1 - MO.rise * 0.7) * (1 - MO.hush * 0.8), h);
    bbSpring(BB.hop, 0, h);
  }
  BB.t += d;
  BB.turn += d * swing * (0.5 + open * 3 + (inFocus ? FF.w * (0.25 + 0.2 * ff.level) : 0));
  BB.press += d * (0.9 + syn * 1.3);
  // a build shuts her light in, so it burns harder behind the weave
  const glow = 0.5 + Ii * 0.5 + clamp(band[0], 0, 1.4) * 0.28 + punch * 0.4 + MO.rise * 0.5 + open * 1.2;
  BB.core += (glow * (1 - MO.hush * 0.8) * BODY.dim - BB.core) * (1 - Math.exp(-d * 14));
  BB.room = inFocus ? clamp(FF.w, 0, 1) : 0;
  for (let i = BB.sparks.length - 1; i >= 0; i--) {
    const s = BB.sparks[i];
    s.l -= d * s.f;
    if (s.l <= 0) {
      BB.sparks.splice(i, 1);
      continue;
    }
    const slow = Math.exp(-d * 1.7);
    for (let k = 0; k < 3; k++) {
      s.v[k] *= slow;
      s.p[k] += s.v[k] * d;
    }
    s.v[1] -= 0.5 * d;
  }
}
const bbFlat = { band: new Float32Array(48) };
/* the bands' colours, dark satin so her light stays the brightest thing on her. the two families answer each other: one
   climbs through her greens into teal and sapphire, the other through amethyst and magenta into amber. both slide, slowly */
const BB_SILK = [
  ['#16d06a', '#0fb98f', '#0a8fb0', '#1c5fd6', '#0a8fb0', '#0fb98f'],
  ['#7a2ce8', '#b01fc4', '#e0247e', '#f08a1c', '#e0247e', '#b01fc4'],
].map((f) => f.map((h) => hexRgb(h).map((v) => Math.pow(v / 255, 1.7))));
function bbInks() {
  for (let i = 0; i < 16; i++) {
    const f = BB_SILK[i >> 3],
      at = ((i & 7) * 6) / 8 + cshift * 0.09,
      a = f[Math.floor(at) % 6],
      b = f[(Math.floor(at) + 1) % 6],
      k = at - Math.floor(at);
    for (let c = 0; c < 3; c++) bbFlat.band[i * 3 + c] = lerp(a[c], b[c], k);
  }
}
/* a ring of light running out of her: after a held note snaps back; and in a Focus, one after another, as fast as the
   stacks he gave (how far it has got, how strong) */
function bbRing() {
  if (BB.room > 0.05) {
    const every = [0, 1.5, 1.05, 0.7][ff.level || 1],
      q = (ff.t % every) / every;
    return [q * 0.95, BB.room * (1 - q) * (0.7 + punch * 0.6)];
  }
  return [BODY.ring * 3.4, BODY.ring > 0 ? 1 - BODY.ring : 0];
}
const bbPitch = 0.2;
function bbTell(u, pic) {
  const gl = CARD.gl,
    k = BODY.k * 0.96 * Math.exp(BB.room * Math.log(8.5 + (ff.level || 1))) * (1 - FF.g * 0.3),
    // she may stretch, but never out of the window: past a point the height goes slower than the rest of her
    high = k * BODY.tall,
    tall = BB.room > 0.02 ? BODY.tall : (high > 0.98 ? 0.98 + 0.1 * Math.tanh((high - 0.98) / 0.3) : high) / k,
    foot = -1.2 + 1.18 * k * tall + Math.max(0, BB.hop.v),
    q = smooth01(BB.room * 1.6);
  BB.at = [bx, lerp(foot, 0.05, q), k];
  cardFill(u, pic, bbPitch);
  gl.uniform1f(u.uT, BB.t % 600);
  gl.uniform4f(u.uPose, ((bx - cx) / R) * (1 - q), BB.at[1], k, tall);
  gl.uniform4f(u.uForm, BODY.wide * (1 + punch * 0.06), Math.max(0, BB.crown.v), BB.lean.v * (1 - q), BB.hip.v * (1 - q));
  gl.uniform4f(u.uWeave, BB.turn % (Math.PI * 200), BB.wind.v, clamp(BB.band.v, 0.08, 0.97), 0.026);
  gl.uniform4f(
    u.uPush,
    (0.18 + clamp(band[0], 0, 1.4) * 0.45 + punch * 0.5) * (1 - MO.rise * 0.6),
    BB.press,
    BODY.wob * (1 - MO.hush),
    BODY.fade,
  );
  gl.uniform4f(
    u.uCore,
    LY.lamp ? BB.core * (calm ? 0.6 : 1) : 0.12,
    LY.lights ? BB.core * (calm ? 0.6 : 1) * lerp(1, 0.55, BB.room) : 0,
    ...bbRing(),
  );
  gl.uniform3f(u.uInk, 0.3, 0.96, 0.46);
  gl.uniform3fv(u.uBand, bbFlat.band);
  gl.uniform1f(u.uRoom, BB.room);
}
function bodeFrame() {
  if (!cardStands('bode')) return renderBode();
  govStep(realDt);
  bodeBody();
  hostFade = 1;
  cshift += dt * (0.4 + highs * 1.2 + Ii * 0.6);
  bursts.length = grit.length = 0; // the flat self's own: nothing here draws them
  bx = cx + Math.sin(t * 0.23) * W * 0.03;
  by = cy;
  bodeFF = ff.on && ff.shape === 'bode';
  bbStep(dt);
  bbInks();
  eyeIs(bbPitch);
  cardBegin();
  const gl = CARD.gl,
    beams = cardPicture('beams', Math.ceil(CARD.cv.width / 2), Math.ceil(CARD.cv.height / 2), true);
  cardInto(beams);
  let { p, u } = CARD.progs.bBeams;
  gl.useProgram(p);
  bbTell(u, beams);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  cardInto(null);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.ALWAYS);
  ({ p, u } = CARD.progs.bHer);
  gl.useProgram(p);
  cardRead(0, beams);
  gl.uniform1i(u.uBeams, 0);
  bbTell(u, null);
  gl.uniform3f(u.uShow, LY.swirl ? 1 : 0, LY.edge ? 1 : 0, LY.floor ? 1 : 0);
  const pv = bodeFF && LY.pelvy ? smooth01((ff.t - 0.5) / 0.4) * smooth01((ff.dur - ff.t) / 1.5) : 0,
    ink = pelvyCol(1).map((v) => v / 255);
  BB.pelvy = pv;
  gl.uniform4f(u.uPelvy, 0, 0, ff.level || 1, pv);
  gl.uniform3f(u.uPelvyInk, lerp(0.71, ink[0], 0.35), lerp(1, ink[1], 0.35), lerp(0.24, ink[2], 0.35));
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.depthFunc(gl.LEQUAL);
  // her sparks, hidden where a band stands before them
  const ox = ((bx - cx) / R) * (1 - BB.room);
  for (const s of BB.sparks) {
    const c = COLS_RGB[(s.c + Math.floor(cshift * 0.3)) % COLS.length];
    pieceSpark(
      [s.p[0] + ox, Math.max(-1.19, s.p[1] - 0.02), s.p[2]],
      s.r * (0.5 + s.l * 0.6),
      [s.v[0] * 0.045, s.v[1] * 0.045, s.v[2] * 0.045],
      [c[0] / 255, c[1] / 255, c[2] / 255],
      Math.min(1, s.l * 1.6),
    );
  }
  pieceSend(bbPitch, true);
  cardShow();
}
