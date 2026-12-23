/* ======================================================================
   AY-VEE · BOD-E · THE BODY
   her shape, her reactions, and the points that live in it

   CONTENTS
     · her body, once a frame: always, rise, hush, back
     · the drop, and the held note
     · her edge in any direction (bound3)
     · the points: born, all 900 at the start
     · bursts
   ====================================================================== */

// 3D body
// how far her edge is from her centre, in one direction (dx, dy, dz), at time tt. this is her shape.
/* α1.5 · They Come Alive: her body moves with the music all the time (it read as standing apart from her
   insides), and carries her reactions, frames and insides together. Worked out once a frame in bodeBody.
     always   the bass throbs her whole body; the synths make her shape ripple harder
     rise     she squeezes in and stretches tall (the brace and the lean up)
     slam     on the drop she bursts outward, past where she usually stops
     hush     the song stopped: smaller, and her clock all but stops (she holds her breath)
     back     the exhale when it comes back
     soft     her thread: the throb and the ripple calm right down
   None of it in her Focus: her Focus is settled as it is. */
const BODY = { k: 1, tall: 1, wide: 1, wob: 1, dim: 1, flare: 0, fade: 0, ring: 0 };
let frameA = 1; // how strongly a white frame is drawn (the echo frames are drawn fainter)
function bodeBody() {
  if (ff.on && ff.shape === 'bode') {
    Object.assign(BODY, { k: 1, tall: 1, wide: 1, wob: 1, dim: 1, flare: 0, fade: 0, ring: 0 });
    return;
  }
  const calm = 1 - MO.thread * 0.7;
  const throb = 1 + (clamp(band[0], 0, 1.4) * 0.07 + sub * 0.05) * calm;
  const slam = bodeSlam(),
    go = bodeLetGo();
  BODY.k = throb * (1 - MO.rise * 0.2 - MO.hush * 0.1) * slam.k * (1 + MO.back * 0.18) * go.k;
  // the brace: narrower and taller, on both frames (wide works across her, tall up and down)
  BODY.tall = 1 + MO.rise * 0.4;
  BODY.wide = 1 - MO.rise * 0.22;
  BODY.wob = (1 + clamp(synth, 0, 1.4) * 0.9) * (1 - MO.thread * 0.6);
  BODY.dim = (1 - MO.hush * 0.6) * go.dim;
  BODY.flare = slam.flare;
  BODY.fade = go.fade;
  BODY.ring = go.ring;
}
/* the drop, the way a person does it (Nate, 23 Nov): for a moment she crumples in, then BAM, she bursts out
   with everything she has, overshoots, and settles. 1.1 s from the hit. k: her size. flare: how bright her frames burn. */
function bodeSlam() {
  if (MO.slam <= 0) return { k: 1, flare: 0 };
  const s = 1 - MO.slam;
  if (s < 0.15) return { k: 1 - 0.24 * smooth01(s / 0.15), flare: 0 };
  if (s < 0.25) {
    const b = smooth01((s - 0.15) / 0.1);
    return { k: lerp(0.76, 1.6, b), flare: b };
  }
  const q = s - 0.25;
  return { k: 1 + 0.6 * Math.exp(-q * 4.5) * Math.cos(q * 9), flare: Math.exp(-q * 4) };
}
/* the held note: someone fighting something who, for a moment, thinks of letting go (Nate, 23 Nov). she goes
   quiet and fades out, see-through, blending into the room (0.85 s); holds there; realises she can't, and
   snaps back; and that snap reverberates (echo frames ring out from her). 2.4 s in all.
     fade: how far she has faded (0 to 1).  ring: how far the reverb has gone (0 none, then 0 to 1). */
function bodeLetGo() {
  if (MO.sus <= 0) return { k: 1, dim: 1, fade: 0, ring: 0 };
  const u = 1 - MO.sus;
  if (u < 0.35) {
    const f = smooth01(u / 0.35);
    return { k: 1 - f * 0.05, dim: 1 - f * 0.88, fade: f, ring: 0 };
  }
  if (u < 0.42) return { k: 0.95, dim: 0.12, fade: 1, ring: 0 };
  if (u < 0.46) {
    const b = smooth01((u - 0.42) / 0.04);
    return { k: lerp(0.95, 1.09, b), dim: lerp(0.12, 1, b), fade: 1 - b, ring: 0 };
  }
  const r = (u - 0.46) / 0.54;
  return { k: 1 + 0.09 * Math.exp(-r * 6), dim: 1, fade: 0, ring: r };
}
function bound3(dx, dy, dz, tt) {
  const th = Math.atan2(dz, dx),
    ph = Math.asin(clamp(dy, -1, 1));
  const cp = Math.cos(ph); // theta terms fade to nothing at the poles: no spikes
  /* α1.5: BODY carries the music and her reactions into her body itself, frames and insides alike
     (tall: how far she stretches up; wob: how much her shape ripples; k: how big she is) */
  // upright ellipsoid, 1.25 taller than wide: a body, not a ball
  const ell = 1 / Math.sqrt((cp * cp) / (BODY.wide * BODY.wide) + (dy * dy) / (1.56 * BODY.tall * BODY.tall));
  const b =
    1 +
    cp * (0.1 * Math.sin(3 * th + tt * 0.7) + 0.05 * Math.sin(2 * th + ph * 3 + tt * 0.4)) * BODY.wob +
    0.06 * Math.sin(2 * ph - tt * 1.1) * (1 - Math.abs(dy) * 0.7) * BODY.wob -
    0.06 * Math.cos(ph * 3.2) * cp;
  return R * ell * b * (1 + punch * 0.16 + vox * 0.1) * BODY.k;
}
// her points. how many: AV.POINTS (the db).
const P = [];
// makes one point: a random place inside her, a colour, a size, and its home (hr, az, el)
function spawnP() {
  const u = Math.random() * 2 - 1,
    a = Math.random() * Math.PI * 2,
    d = Math.cbrt(Math.random()) * R * 0.85;
  const s = Math.sqrt(1 - u * u);
  return {
    px: Math.cos(a) * s * d,
    py: u * d,
    pz: Math.sin(a) * s * d,
    vx: 0,
    vy: 0,
    vz: 0,
    sx: 0,
    sy: 0,
    h: [],
    ci: Math.floor(Math.random() * COLS.length),
    sz: 0.8 + Math.random() * 1.6,
    ph: Math.random() * Math.PI * 2,
    st: Math.random() < 0.12,
    hr: 0.12 + Math.cbrt(Math.random()) * 0.8,
    az: a,
    el: u,
    el0: u,
    elv: 0,
  };
}
// fills her with points
function pointsInit() {
  for (let i = 0; i < AV.POINTS; i++) P.push(spawnP());
}

const grit = [],
  bursts = [];
// a burst: a pop of colour at (sx, sy), with a ring and a spray of sparks
function burst(sx, sy, ci, scale) {
  scale = scale || 1;
  if (bursts.length >= 4) bursts.shift();
  const sp = [];
  const n = Math.round(lerp(26, 54, clamp(I, 0, 1.6)) * scale);
  const spin = (Math.random() < 0.5 ? 1 : -1) * (0.6 + Math.random() * 1.2);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2,
      v = lerp(1.9, 3.4, clamp(I, 0, 1.6)) * scale * (0.4 + Math.random());
    sp.push({
      x: sx,
      y: sy,
      a: a,
      v: v,
      r: 0,
      spin: spin,
      ci: Math.random() < 0.55 ? ci : (ci + 1 + Math.floor(Math.random() * 3)) % COLS.length,
    });
  }
  bursts.push({ x: sx, y: sy, ci: ci, ci2: (ci + 3) % COLS.length, age: 0, sp: sp, scale: scale });
}
