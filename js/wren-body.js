/* ======================================================================
   AY-VEE · WREN · HIS BODY (α1.6)
   one spark that will not sit still. an ember with wings of flame, in a room of black stone that only he lights.

   How he flies, what the song does to him, and his whole Focus are wren.js, as they were: the same steps, the same numbers.
   This only finds where all of it stands in a real room, and gives it something to be made of. On the screen he is exactly
   where he was.

   CONTENTS
     · from his room to the card's: the same place on the screen, now with a real depth
     · what flies off him (the steps of wren.js that moved and drew in one go; here only the moving)
     · his wings, his tail, his trail
     · one frame, told to the card
   ====================================================================== */

cardWants('cyn', { wRoom: [CARD_VS_QUAD, WREN_FS_ROOM], pieces: [PIECE_VS, PIECE_FS] });

const WB = {
  t: 0,
  flap: 0,
  head: [1, 0, 0],
  at: [0, 0, 0],
  lamps: new Float32Array(WREN_LAMPS * 4),
  coals: new Float32Array(26 * 4),
  roll: 0,
};
const wbPitch = 0.3;
/* how much bigger things are at a depth of his room (0 far, 1 near). his place on the screen never changes by this: it only
   says how far away that place is. nearer than the old drawing meant it, so his light has stones to land on */
const wbScale = (pz) => lerp(0.62, 1.24, clamp(pz, 0, 1.05) ** 1.25);
// a place in his room (0..1 each way), in the real one
function wbPlace(px, py, pz) {
  const q = cynProj(px, py, pz);
  return atScreen(q[0], q[1], wbScale(pz));
}
const wbSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  wbAdd = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  wbCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function wbUnit(a) {
  const l = Math.hypot(a[0], a[1], a[2]);
  return l > 1e-6 ? [a[0] / l, a[1] / l, a[2] / l] : [1, 0, 0];
}

// ---- what flies off him ----
const WB_PALE = [1, 0.78, 0.42];
// a thing that falls and bounces in his room: moves it one frame (the numbers are wren.js's)
function wbFall(q, pull, far, bounce, drag) {
  q.vy -= pull * dt;
  q.x += q.vx * dt * far;
  q.y += q.vy * dt * far;
  q.z += q.vz * dt * far;
  if (q.y < 0) {
    q.y = 0;
    q.vy *= -bounce;
    q.vx *= drag;
    q.vz *= drag;
  }
}
// one spark of his at its place, pulled long by the way it flies
let wbMany = 1; // with thousands of them in the air each one is fainter: a crowd of sparks, never a white cloud
function wbSpark(q, far, r, a) {
  const p = wbPlace(q.x, q.y, q.z),
    b = wbPlace(q.x - q.vx * far * 0.03, q.y - q.vy * far * 0.03, q.z - q.vz * far * 0.03),
    c = [1, 0.22 + q.l * 0.5, 0.03 + q.l * q.l * 0.36];
  pieceSpark(p, r * (0.55 + 0.45 * wbMany), wbSub(p, b), c, a * wbMany);
}
function wbCinders() {
  wbMany = Math.min(1, Math.sqrt(420 / Math.max(1, cyn.shards.length + cyn.cinders.length)));
  if (!LY.wshards) cyn.cinders.length = cyn.shards.length = 0;
  for (let k = cyn.cinders.length - 1; k >= 0; k--) {
    const q = cyn.cinders[k];
    q.l -= dt * 1.8;
    if (q.l <= 0) {
      cyn.cinders.splice(k, 1);
      continue;
    }
    wbFall(q, 1.6, 0.25, 0.2, 1);
    wbSpark(q, 0.25, 0.007 + q.l * 0.006, Math.min(1, q.l * 1.5));
  }
  for (let k = cyn.shards.length - 1; k >= 0; k--) {
    const q = cyn.shards[k];
    q.l -= dt * lerp(1.6, 1.0, Ii);
    if (q.l <= 0) {
      cyn.shards.splice(k, 1);
      continue;
    }
    wbFall(q, 1.4, 0.35, 0.3, 0.6);
    if (q.fw && q.l < 0.55 && !q.split) {
      q.split = true;
      for (let m = 0; m < 5; m++) {
        const a = Math.random() * Math.PI * 2;
        cyn.shards.push({ x: q.x, y: q.y, z: q.z, vx: Math.cos(a) * 0.4, vy: 0.3 + Math.random() * 0.4, vz: Math.sin(a) * 0.25, l: 0.6 });
      }
    }
    wbSpark(q, 0.35, 0.007 + q.l * 0.011, Math.min(1, q.l * 1.6));
  }
}
// the dust: it only shows where he is
function wbDust() {
  if (!cyn.dust) {
    cyn.dust = [];
    for (let i = 0; i < 70; i++) cyn.dust.push({ x: Math.random(), y: Math.random() * 0.9, z: Math.random(), ph: Math.random() * 6 });
  }
  if (!LY.wdust) return;
  for (const d of cyn.dust) {
    d.y += dt * 0.006;
    d.x += Math.sin(t * 0.3 + d.ph) * dt * 0.004;
    if (d.y > 0.95) d.y = 0;
    const p = wbPlace(d.x, d.y, d.z),
      l = Math.hypot(...wbSub(p, WB.at)),
      a = ((1 - cyn.dim) * (0.4 + cyn.heat * 0.6)) / (0.5 + l * l * 2.2);
    pieceSpark(p, 0.006, [0, 0, 0], WB_PALE, Math.min(0.8, a) + 0.03);
  }
}
function wbCoals() {
  cyn.coals.forEach((c, i) => {
    const d = Math.hypot(c.x - cyn.x, (c.z - cyn.z) * 0.8),
      near = clamp(1 - d / 0.16, 0, 1) * (1 - cyn.dim);
    if (near > 0.85 && c.lit < 0.5 && cyn.y < 0.25) wrenCinders(6, 0.5);
    c.lit += (near - c.lit) * ease120(near > c.lit ? 0.3 : 0.03);
    const p = wbPlace(c.x, 0, c.z);
    WB.coals.set([p[0], p[2], c.lit, 1], i * 4);
  });
}
/* a little wren: a short flame behind a hot head. w holds its last places (world), side is the way across for the eye */
function wbLittle(pts, wide, seed) {
  if (pts.length > 1) {
    const rib = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(pts.length - 1, i + 1)],
        dx = b[0] - a[0],
        dy = (b[1] - a[1]) * eyeC + (b[2] - a[2]) * eyeS,
        l = Math.hypot(dx, dy) || 1,
        w = wide * (0.35 + (0.65 * i) / pts.length);
      return { p: p, w: [(-dy / l) * w, (dx / l) * w * eyeC, (dx / l) * w * eyeS], a: 0.95 };
    });
    pieceRibbon(rib, WB_PALE, 1, seed);
  }
  pieceSpark(pts[pts.length - 1], wide * 0.42, [0, 0, 0], WB_PALE, 1);
}
function wbKin() {
  let n = 0;
  WB.lamps.fill(0);
  const lamp = (p, k) => {
    if (n < WREN_LAMPS) WB.lamps.set([p[0], p[1], p[2], k], n++ * 4);
  };
  cyn.kin.forEach((w, i) => {
    w.a += dt * w.sp * (1 + cyn.heat);
    const q = [cyn.x + Math.cos(w.a) * w.r * 1.4, cyn.y + Math.sin(w.a * 1.3 + w.ph) * w.r * 0.8 + 0.02, cyn.z + Math.sin(w.a) * w.r, clk];
    trailAdd(w.trail, q, 3, 20);
    const pts = w.trail.map((p) => wbPlace(p[0], p[1], p[2]));
    wbLittle(pts, 0.034, (i * 0.13) % 0.9);
    lamp(pts[pts.length - 1], 0.16);
  });
  return n;
}
/* the storm: little wrens all over the window, in front of everything. their light still falls on the stones: they move
   first (wbStorm), and are drawn after the room, with nothing before them (wbStormDraw) */
let wbSwarm = [];
function wbStorm(n) {
  wbSwarm = [];
  if (cyn.storm && cyn.storm.length) {
    const home = !(ff.on && ff.shape === 'cyn') || ff.dur - ff.t < 2.5,
      P0 = cynProj(cyn.x, cyn.y + 0.04, cyn.z);
    for (let i = cyn.storm.length - 1; i >= 0; i--) {
      const w = cyn.storm[i];
      wrenStormFly(w, home, P0);
      // one that keeps circling him and never gets in is taken in once the Focus has been over for a second
      w.late = ff.on ? 0 : (w.late || 0) + dt;
      if (home && (w.late > 1 || Math.hypot(w.x - P0[0], w.y - P0[1]) < 24)) {
        cyn.storm.splice(i, 1);
        continue;
      }
      // each keeps its own depth, and comes to his on the way home
      if (w.k === undefined) w.k = 0.4 + Math.random() * 0.75;
      if (home) w.k += (wbScale(cyn.z) - w.k) * ease(0.05);
      const pts = w.trail.map((p) => atScreen(p[0], p[1], w.k));
      wbSwarm.push([pts, (w.ph * 0.01) % 0.9]);
      const at = pts[pts.length - 1];
      if (n < WREN_LAMPS) WB.lamps.set([at[0], Math.max(-0.9, at[1]), at[2], 0.3], n++ * 4);
    }
  }
  return n;
}
// one little wren of the storm: a flame behind it, and two small wings that never stop
function wbStormDraw() {
  for (const [pts, seed] of wbSwarm) {
    wbLittle(pts, 0.05, seed);
    if (pts.length < 2) continue;
    const at = pts[pts.length - 1],
      f = wbUnit(wbSub(at, pts[0])),
      eye2 = [0, eyeS, -eyeC],
      side = wbUnit(wbCross(f, eye2)),
      beat = Math.sin(WB.t * 26 + seed * 40);
    for (const s of [-1, 1]) {
      const rib = [1, 0.66, 0.33, 0].map((q) => {
        let p = wbAdd(at, side, s * q * 0.17 * (0.55 + 0.45 * Math.abs(beat)));
        p = wbAdd(p, f, -q * q * 0.13 - 0.02 + 0.05 * beat * q);
        const c = 0.05 * (0.5 + Math.sin(Math.PI * (0.15 + 0.7 * (1 - q))) * 0.6);
        return { p: p, w: [f[0] * c, f[1] * c, f[2] * c], a: 0.9 };
      });
      pieceRibbon(rib, WB_PALE, 1, seed);
    }
  }
}
// the cinders of his cascade, and the ones that reach the edge of the screen and smoulder there: right in front of the eye
function wbFly() {
  const on = ff.on && ff.shape === 'cyn' && cyn.storm && cyn.storm.length && ff.dur - ff.t > 2.5,
    lv = ff.level || 1,
    k = 1.7;
  if (on) {
    cyn.flyAcc = (cyn.flyAcc || 0) + dt * FLY[lv];
    while (cyn.flyAcc >= 1) {
      cyn.flyAcc -= 1;
      const src = cyn.storm[Math.floor(Math.random() * cyn.storm.length)],
        a = src.a + (Math.random() - 0.5) * 1.6,
        v = W * FLY_REACH[lv] * (0.45 + Math.random() * 0.75);
      cyn.fly.push({ x: src.x, y: src.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - H * 0.1, l: 1 });
    }
  }
  for (let i = cyn.fly.length - 1; i >= 0; i--) {
    const f = cyn.fly[i];
    f.vy += H * 0.35 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.l -= dt * (lv >= 3 ? 0.35 : 0.8);
    const hit = f.x < 0 || f.x > W || f.y < 0 || f.y > H;
    if (hit && lv >= 2 && cyn.stuck.length < STUCK_MAX)
      cyn.stuck.push({ x: clamp(f.x, 2, W - 2), y: clamp(f.y, 2, H - 2), l: 1, r: 1 + Math.random() * 2.2, ph: Math.random() * 6 });
    if (hit || f.l <= 0) {
      cyn.fly.splice(i, 1);
      continue;
    }
    const p = atScreen(f.x, f.y, k);
    pieceSpark(p, 0.006, wbSub(p, atScreen(f.x - f.vx * 0.022, f.y - f.vy * 0.022, k)), [1, 0.3 + f.l * 0.4, 0.05 + f.l * 0.25], f.l);
  }
  for (let i = cyn.stuck.length - 1; i >= 0; i--) {
    const e = cyn.stuck[i];
    e.l -= dt / 8;
    if (e.l <= 0) {
      cyn.stuck.splice(i, 1);
      continue;
    }
    const glow = e.l * (0.7 + 0.3 * Math.sin(t * 5 + e.ph));
    pieceSpark(atScreen(e.x, e.y, k), e.r * 0.006, [0, 0, 0], [1, 0.3 + 0.35 * e.l, 0.06 + 0.2 * e.l], glow);
  }
}

// ---- his wings, his tail, his trail ----
function wbWings(bright) {
  const f = WB.head,
    side = wbUnit(wbCross([0, 1, 0], f)),
    up = wbCross(f, side),
    beat = Math.sin(WB.flap),
    long = 0.42 + 0.14 * clamp(cyn.heat, 0, 1.2) + 0.2 * Math.min(1, cyn.flare);
  for (const s of [-1, 1]) {
    // two sheets a wing, the second a little behind and late: a wing of flame has no outline of its own
    for (let g = 0; g < 2; g++) {
      const pts = [],
        late = Math.sin(WB.flap - 0.7 - g * 0.5);
      for (let i = 0; i <= 9; i++) {
        const q = 1 - i / 9, // the tip first: a flame is eaten from its tail
          rise = lerp(beat, late, q) * 0.85 + 0.2;
        let p = wbAdd(WB.at, side, s * q * long * Math.cos(rise * q));
        p = wbAdd(p, up, Math.sin(rise * q * 1.2) * long * q + 0.01);
        p = wbAdd(p, f, -q * q * long * 0.75 - g * 0.05);
        const chord = (0.105 - 0.02 * g) * (0.45 + Math.sin(Math.PI * Math.min(1, (1 - q) * 0.9 + 0.12)) * 0.75);
        pts.push({ p: p, w: [f[0] * chord, f[1] * chord, f[2] * chord], a: bright * (g ? 0.55 : 0.95) });
      }
      pieceRibbon(pts, WB_PALE, 1, 0.1 + g * 0.3 + (s > 0 ? 0.2 : 0));
    }
  }
  // the tail stands up behind him
  const tail = [];
  for (let i = 0; i <= 7; i++) {
    const q = 1 - i / 7;
    let p = wbAdd(WB.at, f, -0.05 - q * 0.2);
    p = wbAdd(p, up, q * q * 0.24 + Math.sin(WB.t * 9 - q * 3) * 0.02 * q);
    tail.push({ p: p, w: [side[0] * 0.05, side[1] * 0.05, side[2] * 0.05], a: bright * 0.8 });
  }
  pieceRibbon(tail, WB_PALE, 1, 0.55);
}
function wbTrail(bright) {
  if (!LY.wtrail || cyn.trail.length < 3) return;
  const pts = cyn.trail.map((q) => wbPlace(q[0], q[1], q[2])),
    n = pts.length;
  // two sheets crossed, one facing the eye and one standing, so it has a body from every side
  for (let g = 0; g < 2; g++) {
    const rib = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 2)],
        b = pts[Math.min(n - 1, i + 2)],
        dir = wbUnit(wbSub(b, a)),
        eye2 = [0, eyeS, -eyeC],
        across = wbUnit(wbCross(dir, g ? wbCross(dir, eye2) : eye2)),
        u = i / (n - 1),
        w = (0.016 + 0.062 * u * u) * (0.75 + cyn.heat * 0.5) * (g ? 0.7 : 1);
      return { p: p, w: [across[0] * w, across[1] * w, across[2] * w], a: bright * (g ? 0.45 : 0.9) * (0.25 + 0.75 * u) };
    });
    pieceRibbon(rib, WB_PALE, 1, 0.72 + g * 0.1);
  }
}

// ---- one frame ----
function wrenFrame() {
  if (!cardStands('cyn')) return renderCyn();
  govStep(realDt);
  wrenIdle();
  wrenMood();
  wrenAim();
  wrenFocus();
  wrenMove();
  hostFade = 1;
  WB.t += dt;
  WB.flap += dt * (9 + clamp(highs, 0, 1.4) * 9 + cyn.heat * 5 + Math.min(1.2, cyn.flare) * 14);
  eyeIs(wbPitch);
  const was = WB.at;
  WB.at = wbPlace(cyn.x, cyn.y, cyn.z);
  // which way he is going: read off his flight, and turned to gently, so he banks and never snaps
  const go = wbSub(WB.at, was);
  if (Math.hypot(...go) > 1e-5) {
    const to = wbUnit(go),
      k = 1 - Math.exp(-dt * 9);
    WB.head = wbUnit([lerp(WB.head[0], to[0], k), lerp(WB.head[1], to[1] * 0.7, k), lerp(WB.head[2], to[2], k)]);
  }
  pelvyIn(dt);
  wbCoals();
  wbCinders();
  wbDust();
  const lamps = wbStorm(wbKin()),
    // in his cascade he is one of many, and hard to pick out
    lit = 1 - clamp(cyn.dim, 0, 1);
  wbTrail(lit);
  wbWings(lit);
  cardBegin();
  const gl = CARD.gl,
    { p, u } = CARD.progs.wRoom,
    soft = calm ? 0.6 : 1;
  cardInto(null);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.ALWAYS);
  gl.useProgram(p);
  cardFill(u, null, wbPitch);
  gl.uniform1f(u.uT, WB.t % 600);
  gl.uniform4f(u.uWren, ...WB.at, clamp(cyn.heat, 0, 1.3));
  gl.uniform4f(
    u.uGlow,
    (1.5 + cyn.heat * 1.1 + Math.min(0.8, cyn.flare) * 1.5 + wrenJitter * 0.25 * (Math.random() - 0.5)) * soft,
    clamp(cyn.dim, 0, 0.96),
    0.085 + Math.min(1, cyn.flare) * 0.02,
    LY.wfloor ? 1 : 0.06,
  );
  gl.uniform3f(u.uHead, ...WB.head);
  gl.uniform4fv(u.uKin, WB.lamps);
  gl.uniform1i(u.uKins, lamps);
  pelvyTell(u);
  gl.uniform4fv(u.uCoal, WB.coals);
  gl.uniform3f(u.uFocus, ff.on && ff.shape === 'cyn' ? FF.w * soft : 0, clamp(band[0], 0, 1), LY.wcoals ? 1 : 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.depthFunc(gl.LEQUAL);
  pieceSend(wbPitch, true);
  pelvyInPieces('any', wbPitch, true);
  wbStormDraw();
  wbFly();
  pieceSend(wbPitch, false);
  cardShow();
}
