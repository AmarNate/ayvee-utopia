/* ======================================================================
   AY-VEE · GALI · HER BODY (α1.6 sketch)
   a body of water standing in the room, held together only because she feels like it (internal id: tyde)

   How she moves. gali-light.js draws what this decides. Every step here is per second, never per frame.

   CONTENTS
     · her: a wave that stood up. eight soft masses on springs, from her foot, up her back, over her crest, to the
       tip of her curl; her drops, her fish, her bubbles, the rings
     · what she does with the song:
         the bass       her belly wobbles, a beat late, like someone trying not to laugh
         the voice      she lifts her head and sways; an ad lib: she spits a little splash back
         the build      she pulls herself up, tighter and higher
         the drop       the cannonball: she jumps into herself, goes everywhere, every drop crawls back giggling
         the hush       one round drop hanging in the air, listening
         a Focus        Pelvy dives in and is seen through her, huge and bent
     · the card: waking it, the three pictures, how fine they are
     · galiFrame: one frame. a browser without the card's drawing gets the flat Gali of before
   ====================================================================== */

const GB = {
  floor: -1.2,
  // where each mass wants to be when nothing happens, how big it is, how quickly it follows, how long it rings
  rest: [
    { x: 0.12, y: -0.94, z: 0, r: 0.56, k: 210, c: 15 },
    { x: 0, y: -0.62, z: 0, r: 0.66, k: 150, c: 6.2 },
    { x: -0.32, y: -0.1, z: 0, r: 0.48, k: 130, c: 6.6 },
    { x: -0.45, y: 0.33, z: 0, r: 0.36, k: 112, c: 6.4 },
    { x: -0.3, y: 0.72, z: 0, r: 0.28, k: 98, c: 6 },
    { x: 0.03, y: 0.9, z: -0.03, r: 0.215, k: 86, c: 5.4 },
    { x: 0.34, y: 0.8, z: -0.06, r: 0.15, k: 74, c: 4.8 },
    { x: 0.5, y: 0.56, z: -0.08, r: 0.09, k: 62, c: 4.2 },
  ],
  node: [],
  drops: [],
  fish: [],
  bubs: [],
  rings: [],
  later: [],
  was: { slam: 0, adlib: 0, punch: 0, vox: 0 },
  hears: false,
  t: 0,
  giggle: 0,
  tight: 0, // the build, eased
  ball: 0, // the hush, eased
  splat: 0, // seconds since the cannonball landed (0: no cannonball)
  jump: -1, // seconds into the jump (-1: not jumping)
  away: 0, // how much of her is out in loose drops
  swell: 0,
  side: 1,
  squash: { v: 1, s: 0 },
  open: 0,
};
for (const n of GB.rest) GB.node.push({ x: n.x, y: n.y, z: n.z, r: n.r, vx: 0, vy: 0, vz: 0, vr: 0 });

// ---- small parts of her ----
function gbRing(px, pz, a) {
  GB.rings.push({ x: px, z: pz, t: 0, a: a });
  if (GB.rings.length > GALI_RINGS) GB.rings.shift();
}
// one loose drop: it flies, lands, sits a moment, and crawls home
function gbDrop(px, py, pz, vx, vy, vz, r, sit) {
  if (GB.drops.length >= GALI_DROPS) return;
  GB.drops.push({ x: px, y: py, z: pz, vx: vx, vy: vy, vz: vz, r: r, sit: sit, down: false, ph: Math.random() * 6.28, hop: 0, age: 0 });
}
const gbVolume = (r) => r * r * r;
// the cannonball. the hit is the splash, so the way down is short: she is already up there from the build
function gbCannonball(p) {
  if (GB.jump >= 0) return;
  GB.jump = 0;
  GB.jumpHard = p;
}
function gbBurst(p) {
  const n = Math.round(20 + p * 10);
  GB.splat = 0.001;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + Math.random() * 0.4,
      big = Math.random(),
      out = 0.7 + Math.random() * 1.9,
      up = 2.1 + Math.random() * 3.1;
    gbDrop(
      Math.cos(a) * 0.4,
      GB.floor + 0.25,
      Math.sin(a) * 0.4,
      Math.cos(a) * out,
      up,
      Math.sin(a) * out * 0.62,
      0.045 + big * big * 0.13,
      0.2 + Math.random() * 0.6,
    );
  }
  gbRing(0, 0, 1);
  GB.later.push({ in: 0.09, go: () => gbRing(0, 0, 0.7) }, { in: 0.2, go: () => gbRing(0, 0, 0.45) });
  for (const m of GB.node) m.vr += (Math.random() - 0.3) * 1.4;
}
// an ad lib: she spits a little splash back, and her head goes the other way
function gbSpit() {
  const h = GB.node[7];
  for (let i = 0; i < 6; i++) {
    GB.later.push({
      in: i * 0.035,
      go: () =>
        gbDrop(
          h.x + 0.1,
          h.y + 0.02,
          h.z - 0.05,
          GB.side * (1.3 + Math.random() * 0.7),
          2.1 + Math.random() * 0.9,
          -0.35 + Math.random() * 0.5,
          0.034 + Math.random() * 0.034,
          0.15 + Math.random() * 0.3,
        ),
    });
  }
  h.vx -= 2.6;
  h.vy += 1.2;
  GB.node[6].vx -= 2.4;
  GB.node[5].vx -= 1.8;
  GB.node[4].vx -= 1.2;
  GB.giggle = Math.max(GB.giggle, 0.55);
}
// a finger on her: she gives where it lands, and it tickles. off her, it is a drop on the wet floor
function gbPoke(mx, my) {
  let best = null,
    far = 1e9;
  for (const m of GB.node) {
    const d = Math.hypot(mx - m.x, my - (GB.floor + (m.y - GB.floor) * GB.squash.v)) - m.r;
    if (d < far) {
      far = d;
      best = m;
    }
  }
  if (far > 0.25) {
    if (my < -0.2) gbRing(mx, clamp((my + 1.1) * 5, -1.2, 3), 0.7);
    return;
  }
  const out = Math.hypot(best.x - mx, best.y - my) || 1;
  best.vx += ((best.x - mx) / out) * 2.4;
  best.vy += ((best.y - my) / out) * 1.4;
  best.vz += 1.6;
  best.vr -= 1.6;
  GB.giggle = 1;
  for (let i = 0; i < 3; i++)
    gbDrop(
      mx,
      my,
      best.z - best.r,
      (Math.random() - 0.5) * 1.6 + (mx - best.x),
      1.3 + Math.random(),
      -0.5 - Math.random() * 0.5,
      0.03 + Math.random() * 0.03,
      0.2 + Math.random() * 0.4,
    );
}
// her belly takes the bass a beat late: down, to one side, and it rings a few times before it lets go
function gbBelly(p) {
  const b = GB.node[1],
    c = GB.node[2];
  GB.hip = -(GB.hip || 1);
  b.vy -= 2.3 * p;
  b.vr += 1.9 * p;
  b.vx += GB.hip * 1.7 * p;
  c.vx -= GB.hip * 0.9 * p;
  c.vy += 0.7 * p;
  gbRing(b.x, b.z, 0.3 + p * 0.3);
}

// nobody is playing anything: now and then something still makes her belly go
function gbIdling() {
  if (listening) return;
  nextBurst -= dt;
  if (nextBurst > 0) return;
  nextBurst = 2.6 + Math.random() * 2.5;
  gbBelly(0.45);
}

// ---- what she does with the song ----
function gbListen() {
  const w = GB.was;
  // in a Focus she holds herself together: he is in there
  if (MO.slam > w.slam + 0.3 && !(ff.on && ff.shape === 'tyde')) gbCannonball(MO.slam);
  /* an ad lib: the ears' own (MO.adlib) waits for a voice that was silent, which a busy song never gives her. so she
     also answers a voice that jumps up by itself, with no hit under it */
  GB.spitCool = Math.max(0, (GB.spitCool || 0) - dt);
  const called = MO.adlib > w.adlib + 0.3 || (vox > w.vox + 0.3 && vox > 0.6 && punch < 0.32);
  if (called && GB.spitCool <= 0 && GB.jump < 0 && GB.ball < 0.3) {
    GB.spitCool = 2.4;
    gbSpit();
  }
  w.vox = vox;
  if (punch > w.punch + 0.12 && GB.jump < 0) {
    const late = clamp(pulseLive() ? pulsePeriod * 0.5 : 0.24, 0.12, 0.34),
      p = clamp(punch, 0.25, 1);
    GB.later.push({ in: late, go: () => gbBelly(p * (1 - GB.ball)) });
  }
  /* her quiet part. the song's own hush (MO.hush) is only the moment it all but stops, so she holds the song against
     its own top instead: far under it for a second and she gathers herself into one drop, and listens. */
  const under = arcTop - MOM.loudS;
  GB.quiet = listening && (under > 0.2 || MO.hush > 0.6) ? (GB.quiet || 0) + dt : 0;
  if (GB.quiet > 0.5) GB.hears = true;
  if (GB.hears && (!listening || (under < 0.14 && MO.hush < 0.3))) {
    if (listening) GB.giggle = Math.max(GB.giggle, 0.6); // the song is back: she lets herself drop
    GB.hears = false;
  }
  w.slam = MO.slam;
  w.adlib = MO.adlib;
  w.punch = punch;
}
const gbGo = (from, to, rate, h) => from + (to - from) * (1 - Math.exp(-rate * h));
/* where every mass wants to be right now: standing, pulled up tight, one hanging ball, mid jump, or a puddle */
function gbWant(i) {
  const n = GB.rest[i],
    up = 1 + GB.tight * 0.24 + clamp(vox, 0, 1) * 0.012 * i,
    thin = 1 - GB.tight * 0.2,
    full = Math.cbrt(clamp(1 - GB.away, 0.16, 1)),
    sway = Math.sin(GB.t * 0.85 - i * 0.55) * 0.014 * i * (0.7 + clamp(vox, 0, 1) * 1.6) * (1 - GB.tight * 0.8);
  // the build: the higher she pulls herself, the tighter she curls
  const w = {
    x: n.x * (1 - GB.tight * 0.34) + sway,
    y: GB.floor + (n.y - GB.floor) * up * full,
    z: n.z + Math.sin(GB.t * 0.6 - i * 0.7) * 0.016 * i,
    r: n.r * thin * full,
  };
  const swell = GB.swell;
  if (swell > 0) {
    w.r *= 1 + swell * (i < 3 ? 0.3 : 0.16);
    w.y = GB.floor + (w.y - GB.floor) * (1 + swell * 0.12);
  }
  if (GB.ball > 0) {
    // one round drop: everything she is, gathered round one middle, off the floor
    const q = smooth01(GB.ball),
      hang = 0.06 + Math.sin(GB.t * 0.9) * 0.035,
      r = [0.6, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1, 0.1][i];
    w.x = lerp(w.x, Math.sin(GB.t * 0.5) * 0.05, q);
    w.y = lerp(w.y, hang, q);
    w.z = lerp(w.z, 0, q);
    w.r = lerp(w.r, r, q);
  }
  if (GB.jump >= 0) {
    const r = [0.5, 0.52, 0.48, 0.4, 0.3, 0.2, 0.12, 0.1][i],
      y = GB.jumpFrom === undefined ? 0.6 : GB.jumpFrom;
    w.x = 0;
    w.y = lerp(Math.min(y + 0.25, 0.42), GB.floor + 0.4, clamp((GB.jump - 0.05) / 0.1, 0, 1));
    w.z = 0;
    w.r = r;
  }
  return w;
}
function gbSprings(h) {
  const tense = 1 + GB.tight * 1.4 + (GB.jump >= 0 ? 9 : 0),
    calm = 1 + GB.tight * 1.8 + (GB.jump >= 0 ? 3.4 : 0) + GB.ball * 1.2;
  for (let i = 0; i < 8; i++) {
    const m = GB.node[i],
      w = gbWant(i),
      n = GB.rest[i],
      k = n.k * tense * (1 + GB.ball * (0.5 + i * 0.35)),
      c = n.c * calm * (1 + GB.ball * i * 0.22);
    // what is under her carries along what is over her, so a push travels up through her
    if (i > 0 && GB.jump < 0) w.x += (GB.node[i - 1].x - GB.rest[i - 1].x) * 0.4 * (1 - GB.ball);
    if (GB.giggle > 0.01) w.y += Math.sin(GB.t * 34 - i * 1.25) * 0.02 * GB.giggle * (1 + i * 0.35);
    m.vx += ((w.x - m.x) * k - m.vx * c) * h;
    m.vy += ((w.y - m.y) * k - m.vy * c) * h;
    m.vz += ((w.z - m.z) * k - m.vz * c) * h;
    m.vr += ((w.r - m.r) * k * 1.1 - m.vr * c) * h;
    m.x += m.vx * h;
    m.y += m.vy * h;
    m.z += m.vz * h;
    m.r = Math.max(0.03, m.r + m.vr * h);
  }
  // flat on the floor right after she lands, then she rises out of her own puddle
  const s = GB.squash,
    flat = GB.splat > 0 ? lerp(0.24, 1, smooth01((GB.splat - 0.35) / 1.5)) : 1;
  s.s += ((flat - s.v) * (GB.splat > 0 && GB.splat < 0.3 ? 620 : 120) - s.s * 17) * h;
  s.v = clamp(s.v + s.s * h, 0.16, 1.25);
}
function gbDrops(h) {
  let out = 0;
  const home = GB.node[0];
  for (let i = GB.drops.length - 1; i >= 0; i--) {
    const d = GB.drops[i],
      ground = GB.floor + d.r * 0.72;
    d.age += h;
    if (!d.down) {
      d.vy -= 7.4 * h;
      d.x += d.vx * h;
      d.y += d.vy * h;
      d.z = Math.max(-1.75, d.z + d.vz * h);
      if (d.y < ground && d.vy < 0) {
        d.y = ground;
        d.down = d.vy > -1.3;
        d.vy *= -0.26;
        d.vx *= 0.4;
        d.vz *= 0.4;
        if (d.r > 0.06) gbRing(d.x, d.z, d.r * 2.6);
      }
    } else if (d.sit > 0) d.sit -= h;
    else {
      /* home, giggling: little hops, each pushing off, a wobble from side to side, quicker the closer she is */
      const dx = home.x - d.x,
        dz = home.z - d.z,
        far = Math.hypot(dx, dz) || 1e-3,
        beat = Math.max(0, Math.sin(d.age * 11 + d.ph)),
        go = (0.7 + 2.1 * beat) * (1.25 + 0.8 / (0.4 + far));
      const wob = Math.cos(d.age * 5.5 + d.ph) * 0.35;
      d.x += ((dx - dz * wob) / far) * go * h;
      d.z += ((dz + dx * wob) / far) * go * h;
      d.y = ground + beat * beat * 0.075;
      if (far < 0.36 + home.r * 0.3 || d.age > 7) {
        GB.drops.splice(i, 1);
        GB.giggle = Math.min(1, GB.giggle + 0.16);
        GB.node[0].vr += d.r * 3.2;
        GB.node[1].vy += d.r * 5;
        gbRing(d.x, d.z, 0.2);
        continue;
      }
    }
    out += gbVolume(d.r);
  }
  GB.away = gbGo(GB.away, clamp(out / 0.034, 0, 0.8), out / 0.034 > GB.away ? 26 : 5, h);
}
// ---- who lives in her ----
function gbFish(h) {
  while (GB.fish.length < GALI_FISH) {
    const i = GB.fish.length;
    GB.fish.push({
      a: i * 0.7 + Math.random(),
      sp: 0.9 + Math.random() * 0.5,
      ph: Math.random() * 6.28,
      up: Math.random(),
      l: 0.062 + Math.random() * 0.036,
      x: 0,
      y: -0.4,
      z: 0,
      hx: 1,
      hy: 0,
      hz: 0,
      there: 1,
      dart: 0,
    });
  }
  const b = GB.node[1],
    c = GB.node[2],
    room = clamp((1 - GB.away) * 1.5 - 0.4, 0, 1) * smooth01((GB.squash.v - 0.55) / 0.3);
  for (const f of GB.fish) {
    f.dart = Math.max(0, f.dart - h * 1.6);
    if (punch > 0.75 && Math.random() < h * 3) f.dart = 1;
    f.a += f.sp * (1 + f.dart * 2.4 + clamp(synth, 0, 1.4) * 0.5) * h;
    const u = f.up * 0.75 + 0.15 * Math.sin(f.a * 0.7 + f.ph),
      reach = lerp(b.r, c.r, u) * (0.6 + 0.12 * Math.sin(f.a * 1.7 + f.ph)),
      nx = lerp(b.x, c.x, u) + Math.cos(f.a) * reach,
      ny = lerp(b.y, c.y + 0.08, u) + Math.sin(f.a * 1.3 + f.ph) * 0.08,
      nz = lerp(b.z, c.z, u) + Math.sin(f.a) * reach * 0.8;
    const dx = nx - f.x,
      dy = ny - f.y,
      dz = nz - f.z,
      l = Math.hypot(dx, dy, dz);
    if (l > 1e-5) {
      const q = 1 - Math.exp(-9 * h);
      f.hx += (dx / l - f.hx) * q;
      f.hy += ((dy / l) * 0.6 - f.hy) * q;
      f.hz += (dz / l - f.hz) * q;
    }
    f.x = nx;
    f.y = ny;
    f.z = nz;
    f.there = gbGo(f.there, room, 6, h);
  }
}
function gbBubbles(h) {
  const want = clamp(highs, 0, 1.4) * 5 + GB.giggle * 16;
  GB.bubAcc = Math.min(2, (GB.bubAcc || 0) + want * h);
  while (GB.bubAcc >= 1) {
    GB.bubAcc -= 1;
    if (GB.bubs.length >= GALI_BUBS) break;
    const b = GB.node[1],
      a = Math.random() * 6.28,
      q = Math.random() * b.r * 0.6;
    GB.bubs.push({ x: b.x + Math.cos(a) * q, y: b.y - b.r * 0.6, z: Math.sin(a) * q, r: 0.012 + Math.random() * 0.026, ph: a, t: 0 });
  }
  const top = GB.node[3];
  for (let i = GB.bubs.length - 1; i >= 0; i--) {
    const b = GB.bubs[i];
    b.t += h;
    b.y += (0.34 + b.r * 9) * h;
    b.x += (Math.sin(b.t * 6 + b.ph) * 0.09 + (top.x - b.x) * 0.5) * h;
    b.z += (0 - b.z) * 0.5 * h;
    if (b.y > top.y + top.r * 0.75 || GB.splat > 0) GB.bubs.splice(i, 1);
  }
}
// everything that happens later, and everything that eases
function gbClock(h) {
  GB.t += h;
  for (let i = GB.later.length - 1; i >= 0; i--) {
    GB.later[i].in -= h;
    if (GB.later[i].in <= 0) GB.later.splice(i, 1)[0].go();
  }
  for (let i = GB.rings.length - 1; i >= 0; i--) {
    GB.rings[i].t += h;
    if (GB.rings[i].t > 3.4) GB.rings.splice(i, 1);
  }
  const inFocus = ff.on && ff.shape === 'tyde',
    out = GB.splat > 0 && GB.splat < 2.4;
  GB.giggle = Math.max(0, GB.giggle - h * (GB.splat > 0 ? 0.35 : 0.85));
  GB.tight = gbGo(GB.tight, out || inFocus ? 0 : MO.rise, 5, h);
  GB.ball = gbGo(GB.ball, out || inFocus || GB.jump >= 0 || !GB.hears ? 0 : 1, GB.hears ? 3.4 : 9, h);
  if (GB.ball < 0.003) GB.ball = 0;
  GB.swell = gbGo(GB.swell, inFocus ? FF.k : 0, 3, h);
  GB.open = gbGo(GB.open, clamp(Ii, 0, 1), 2.5, h);
  if (GB.jump >= 0) {
    if (GB.jump === 0) GB.jumpFrom = GB.node[4].y;
    GB.jump += h;
    if (GB.jump > 0.15) {
      GB.jump = -1;
      gbBurst(GB.jumpHard);
      GB.giggle = 1;
    }
  }
  if (GB.splat > 0) {
    GB.splat += h;
    if (GB.splat > 3.2 && !GB.drops.length) GB.splat = 0;
  }
}
// one step of her, in slices short enough that her springs swing the same at 30 frames a second and at 144
function gbStep(d) {
  gbListen();
  gbIdling();
  const n = Math.max(1, Math.ceil(d / 0.006)),
    h = d / n;
  for (let i = 0; i < n; i++) {
    gbClock(h);
    gbSprings(h);
    gbDrops(h);
  }
  gbFish(d);
  gbBubbles(d);
}

// ---- the card ----
const GL3 = { cv: null, gl: null, ok: false, q: 1, reach: 2.05, top: 6, side: 190, map: 768 };
function glProgram(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {},
    n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name;
    u[name.replace('[0]', '')] = gl.getUniformLocation(p, name);
  }
  return { p: p, u: u };
}
// a picture the card can draw into and read back from
function glPicture(w, h, soft) {
  const gl = GL3.gl,
    tex = gl.createTexture(),
    fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (soft) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { tex: tex, fb: fb, w: w, h: h };
}
function glWake() {
  try {
    if (!GL3.cv) {
      GL3.cv = document.createElement('canvas');
      GL3.cv.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        GL3.ok = false;
      });
      GL3.cv.addEventListener('webglcontextrestored', glWake);
    }
    /* only on a real graphics card: a browser that would have to work her out by hand (no card, or the card switched off)
       stalls the whole page, so there the flat Gali stays. window.__byHand lets the checks draw her anyway. */
    const gl = GL3.cv.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: !window.__byHand,
    });
    if (!gl) return;
    const name = gl.getExtension('WEBGL_debug_renderer_info'),
      card = name ? String(gl.getParameter(name.UNMASKED_RENDERER_WEBGL)) : '';
    if (!window.__byHand && /swiftshader|llvmpipe|software|basic render/i.test(card)) {
      GL3.why = 'no graphics card: ' + card;
      return;
    }
    GL3.gl = gl;
    const half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    GL3.rays = glProgram(gl, GALI_VS_RAYS, GALI_FS_RAYS);
    GL3.room = glProgram(gl, GALI_VS_QUAD, GALI_FS_ROOM);
    GL3.her = glProgram(gl, GALI_VS_QUAD, GALI_FS_HER);
    GL3.vao = gl.createVertexArray();
    GL3.lightMap = glPicture(GL3.map, GL3.map, !!half);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    GL3.wall = null;
    GL3.ok = true;
  } catch (e) {
    GL3.why = String(e);
    GL3.ok = false;
  }
}
// fewer pixels when the frames run late, all of them back once they don't. the guard's own notches do the rest
function glSize() {
  const g = window.__noGuard ? 0 : GOV.q,
    s = DPR * GL3.q * [1, 0.82, 0.68, 0.55][g],
    w = Math.max(16, Math.round(W * s)),
    h = Math.max(16, Math.round(H * s));
  if (GL3.cv.width !== w || GL3.cv.height !== h || !GL3.wall) {
    const gl = GL3.gl;
    GL3.cv.width = w;
    GL3.cv.height = h;
    if (GL3.wall) {
      gl.deleteTexture(GL3.wall.tex);
      gl.deleteFramebuffer(GL3.wall.fb);
    }
    GL3.wall = glPicture(w, h, false);
  }
  GL3.s = w / W;
}
const flat = {
  node: new Float32Array(32),
  drop: new Float32Array(GALI_DROPS * 4),
  fly: new Float32Array(GALI_DROPS * 4),
  fish: new Float32Array(GALI_FISH * 4),
  head: new Float32Array(GALI_FISH * 4),
  bub: new Float32Array(GALI_BUBS * 4),
  ring: new Float32Array(GALI_RINGS * 4),
  flower: new Float32Array(28),
  tint: new Float32Array(28),
};
// a few drops that never bother to come in: they hang about her head, because she feels like it
const GB_IDLE = [
  { a: 0, far: 0.8, up: 0.62, r: 0.06, sp: 0.5 },
  { a: 2.3, far: 0.95, up: 0.22, r: 0.036, sp: 0.42 },
  { a: 4.1, far: 0.66, up: 0.95, r: 0.028, sp: 0.62 },
];
function gbIdle() {
  const h = GB.node[4],
    is = (1 - smooth01(GB.ball)) * (GB.splat > 0 || GB.jump >= 0 ? 0 : 1);
  return GB_IDLE.map((d) => {
    d.is = gbGo(d.is || 0, is, 3, dt);
    const a = d.a + GB.t * d.sp;
    return [
      h.x + Math.cos(a) * d.far,
      h.y - 0.45 + d.up * (1 + GB.tight * 0.3) + Math.sin(GB.t * 1.4 + d.a * 3) * 0.05,
      h.z + Math.sin(a) * d.far * 0.6,
      d.r * d.is * (1 + 0.25 * clamp(vox, 0, 1)),
    ];
  });
}
// her numbers, the way the card wants them
function glPack() {
  GB.node.forEach((m, i) => flat.node.set([m.x, m.y, m.z, m.r], i * 4));
  flat.drop.fill(0);
  flat.drops = 0;
  const put = (px, py, pz, r, vx, vy, vz) => {
    if (r <= 0.004 || flat.drops >= GALI_DROPS) return;
    const v = Math.hypot(vx, vy, vz) || 1;
    flat.fly.set([vx / v, vy / v, vz / v, 1 + clamp((v - 0.9) * 0.2, 0, 0.75)], flat.drops * 4);
    flat.drop.set([px, py, pz, r], flat.drops++ * 4);
  };
  if (LY.gfoam) {
    for (const d of GB.drops) put(d.x, d.y, d.z, d.r, d.down ? 0 : d.vx, d.down ? 0 : d.vy, d.down ? 0 : d.vz);
    for (const d of gbIdle()) put(...d, 0, 0, 0);
  }
  GB.fish.forEach((f, i) => {
    const l = Math.hypot(f.hx, f.hy, f.hz) || 1;
    flat.fish.set([f.x, f.y, f.z, f.l * f.there], i * 4);
    flat.head.set([f.hx / l, f.hy / l, f.hz / l, Math.sin(GB.t * (9 + f.dart * 14) + f.ph) * 0.5], i * 4);
  });
  flat.bub.fill(0);
  if (LY.gfoam) GB.bubs.forEach((b, i) => flat.bub.set([b.x, b.y, b.z, b.r * Math.min(1, b.t * 5)], i * 4));
  flat.ring.fill(0);
  GB.rings.forEach((r, i) => flat.ring.set([r.x, r.z, r.t, r.a], i * 4));
  // the sea-flowers: far back, slow, opening a little with the song
  for (let i = 0; i < 7; i++) {
    const wide = (W / R) * 0.62,
      px = ((((i * 0.618 + GB.t * 0.004 * (1 + (i % 3) * 0.4)) % 1) + 1) % 1) * 2 - 1,
      py = 0.55 + ((i * 0.382) % 1) * 1.5 + Math.sin(GB.t * 0.35 + i * 2) * 0.05;
    flat.flower.set([px * wide * 1.35, py, 0.2 + ((i * 0.27) % 1) * 0.26, GB.t * 0.06 * (i % 2 ? 1 : -1) + i], i * 4);
    const c = TCOLS[(i + Math.floor(cshift * 0.1)) % 4];
    flat.tint.set([c[0] / 255, c[1] / 255, c[2] / 255, 0.3 + GB.open * 0.7], i * 4);
  }
}
// what every one of the three pictures is told about her shape
function glHer(u) {
  const gl = GL3.gl;
  gl.uniform1f(u.uT, GB.t);
  gl.uniform4fv(u.uNode, flat.node);
  gl.uniform1f(u.uMelt, lerp(0.42, 0.3, Math.max(GB.tight, GB.ball)));
  gl.uniform1f(u.uSquash, GB.squash.v);
  const inFocus = ff.on && ff.shape === 'tyde' ? FF.w : 0;
  // her streams need a height to climb: gathered into a ball or mid jump she has none, and they would crease her
  const tall = clamp((GB.node[3].y - GB.node[1].y - 0.15) / 0.5, 0, 1),
    still = (1 - GB.ball * 0.9) * clamp(GB.squash.v * 1.4 - 0.4, 0, 1) * tall;
  gl.uniform4f(
    u.uSkin,
    lerp(0.006, 0.022, clamp(synth, 0, 1.4) / 1.4) * (1 - GB.tight * 0.7) * still,
    0.011 * GB.giggle,
    0.026 * inFocus,
    lerp(0.026, 0.042, clamp(synth, 0, 1.4) / 1.4) * still,
  );
  gl.uniform1f(u.uTwist, 4.2 + GB.tight * 5);
  if (u.uDrop) gl.uniform4fv(u.uDrop, flat.drop);
  if (u.uFly) gl.uniform4fv(u.uFly, flat.fly);
  if (u.uDrops) gl.uniform1i(u.uDrops, flat.drops);
  if (u.uLamp) gl.uniform3f(u.uLamp, GL3.lamp[0], GL3.lamp[1], GL3.lamp[2]);
}
function glSeen(u) {
  const gl = GL3.gl,
    s = GL3.s,
    p = 0.2;
  gl.uniform2f(u.uRes, GL3.cv.width, GL3.cv.height);
  gl.uniform4f(u.uCam, cx * s, GL3.cv.height - cy * s, R * s, D);
  gl.uniform2f(u.uPitch, Math.cos(p), Math.sin(p));
  gl.uniform1f(u.uReach, GL3.reach);
  gl.uniform1f(u.uTop, GL3.top);
  gl.uniform4f(u.uOn, LY.glights ? 1 : 0, LY.gflowers ? 1 : 0, LY.gfish ? 1 : 0, LY.glints ? 1 : 0);
  if (u.uFlower) gl.uniform4fv(u.uFlower, flat.flower);
  if (u.uTint) gl.uniform4fv(u.uTint, flat.tint);
  if (u.uGlow) gl.uniform1f(u.uGlow, 0.75 + GB.open * 0.55);
  gl.uniform1f(u.uDim, (calm ? 0.6 : 1) * (1 - 0.35 * smooth01(GB.ball)));
  const pv = gbPelvy(),
    ink = pelvyCol(1).map((v) => v / 255);
  if (u.uPelvy) gl.uniform4f(u.uPelvy, pv.x, pv.y, pv.z, pv.is);
  if (u.uPelvyInk) gl.uniform3f(u.uPelvyInk, lerp(0.71, ink[0], 0.35), lerp(1, ink[1], 0.35), lerp(0.24, ink[2], 0.35));
}
// where he is once he has dived in: he drifts round her middle like someone who found a pool
function gbPelvy() {
  const is = ff.on && ff.shape === 'tyde' ? smooth01((ff.t - 0.55) / 0.35) * smooth01((ff.dur - ff.t) / 1.2) : 0,
    b = GB.node[1],
    c = GB.node[2];
  return {
    x: (b.x + c.x) / 2 + Math.sin(GB.t * 0.9) * 0.16,
    y: lerp(b.y, c.y, 0.5) + Math.sin(GB.t * 1.3) * 0.13,
    z: Math.cos(GB.t * 0.9) * 0.14,
    is: LY.pelvy ? is : 0,
  };
}
// picture 1: the rays, three times, once for each colour, because each is bent a little differently
function glRays() {
  const gl = GL3.gl,
    m = GL3.lightMap,
    { p, u } = GL3.rays;
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.fb);
  gl.viewport(0, 0, m.w, m.h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(p);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  glHer(u);
  const side = Math.round(GL3.side * [1, 0.85, 0.7, 0.55][window.__noGuard ? 0 : GOV.q]);
  gl.uniform1i(u.uSide, side);
  gl.uniform1f(u.uReach, GL3.reach);
  gl.uniform1f(u.uTop, GL3.top);
  for (const [bend, keep] of [
    [1.302, [1, 0, 0]],
    [1.315, [0, 1, 0]],
    [1.33, [0, 0, 1]],
  ]) {
    gl.uniform1f(u.uBend, bend);
    gl.uniform3fv(u.uKeep, keep);
    gl.drawArrays(gl.TRIANGLES, 0, side * side * 6);
  }
  gl.disable(gl.BLEND);
  // smaller copies of it, so a soft look at the light is one look
  gl.bindTexture(gl.TEXTURE_2D, m.tex);
  gl.generateMipmap(gl.TEXTURE_2D);
}
// pictures 2 and 3
function glScene() {
  const gl = GL3.gl;
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, GL3.lightMap.tex);
  gl.bindFramebuffer(gl.FRAMEBUFFER, GL3.wall.fb);
  gl.viewport(0, 0, GL3.wall.w, GL3.wall.h);
  gl.useProgram(GL3.room.p);
  let u = GL3.room.u;
  glHer(u);
  glSeen(u);
  gl.uniform1i(u.uRays, 0);
  gl.uniform4fv(u.uRing, flat.ring);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, GL3.wall.tex);
  gl.useProgram(GL3.her.p);
  u = GL3.her.u;
  glHer(u);
  glSeen(u);
  gl.uniform1i(u.uRays, 0);
  gl.uniform1i(u.uRoom, 1);
  gl.uniform4fv(u.uFish, flat.fish);
  gl.uniform4fv(u.uHead, flat.head);
  gl.uniform4fv(u.uBub, flat.bub);
  gl.uniform4fv(u.uBound, gbBound());
  gl.uniform2f(u.uFizz, clamp(highs, 0, 1.2), GB.open);
  gl.uniform1i(u.uSteps, [64, 56, 48, 40][window.__noGuard ? 0 : GOV.q]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
// a ball that holds her whole body, so the rays that pass wide of her cost nothing
function gbBound() {
  let x0 = 9,
    x1 = -9,
    y0 = 9,
    y1 = -9,
    most = 0;
  for (const m of GB.node) {
    const y = GB.floor + (m.y - GB.floor) * GB.squash.v;
    x0 = Math.min(x0, m.x - m.r);
    x1 = Math.max(x1, m.x + m.r);
    y0 = Math.min(y0, y - m.r);
    y1 = Math.max(y1, y + m.r);
    most = Math.max(most, m.r);
  }
  if (!LY.gwater) return [0, 0, 0, 0.0001];
  const mx = (x0 + x1) / 2,
    my = (y0 + y1) / 2;
  return [mx, my, 0, Math.hypot((x1 - x0) / 2, (y1 - y0) / 2) * 0.93 + 0.12];
}

// ---- one frame ----
glWake();
function galiFrame() {
  if (!GL3.ok) return renderTyde();
  hostFade = 1;
  govStep(realDt);
  cshift += dt * 0.5;
  GL3.lamp = (() => {
    // the lamp hangs a little behind her, so the light she bends falls toward whoever is watching. it leans, slowly
    const a = [0.2 + Math.sin(GB.t * 0.22) * 0.12, -1, -0.5 + Math.sin(GB.t * 0.17) * 0.06],
      l = Math.hypot(...a);
    return a.map((v) => v / l);
  })();
  gbStep(dt);
  glSize();
  glPack();
  const gl = GL3.gl;
  gl.bindVertexArray(GL3.vao);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, null);
  glRays();
  glScene();
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  x.drawImage(GL3.cv, 0, 0, W, H);
}
