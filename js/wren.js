/* ======================================================================
   AY-VEE · WREN
   the spark (internal id: cyn)

   CONTENTS
     · cinders, fireworks, the coals, the crack
     · the steps of one frame (renderCyn): idle, mood, aim
     · Wren all around: the little wrens and the embers on the edges
     · the look: move, wipe, light, floor, dust, coals, trail, body, shards
   ====================================================================== */

const cyn = {
  x: 0.5,
  y: 0.5,
  z: 0.5,
  vx: 0,
  vy: 0,
  vz: 0,
  heat: 0.3,
  trail: [],
  shards: [],
  coals: [],
  flare: 0,
  dim: 0,
  seed: Math.random() * 100,
  cinders: [],
  kin: [],
  fly: [],
  stuck: [],
  wild: 0,
  goto: null,
};
// small, fast cinders: n of them, flying off her at speed spd
function wrenCinders(n, spd) {
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2;
    cyn.cinders.push({
      x: cyn.x,
      y: cyn.y,
      z: cyn.z,
      vx: Math.cos(a) * spd * (0.3 + Math.random()),
      vy: Math.random() * 0.8 * spd,
      vz: Math.sin(a) * spd * 0.5 * (0.3 + Math.random()),
      l: 0.6 + Math.random() * 0.6,
    });
  }
}
// a firework: she bursts into shards that split again on the way down
function wrenFirework(p) {
  cyn.flare = Math.max(cyn.flare, 1);
  cyn.dim = Math.max(cyn.dim, 0.5);
  const n = Math.round(40 + p * 60);
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2,
      e = Math.random() * Math.PI - Math.PI / 2,
      v = (0.6 + Math.random() * 0.6) * (0.6 + p);
    cyn.shards.push({
      x: cyn.x,
      y: cyn.y,
      z: cyn.z,
      vx: Math.cos(a) * Math.cos(e) * v,
      vy: Math.sin(e) * v + 0.2,
      vz: Math.sin(a) * Math.cos(e) * v * 0.6,
      l: 1,
      fw: true,
    });
  }
  wrenCinders(30, 1.2);
}
// wildfire: she splits into a few little wrens that circle her for a while
function wrenWildfire(p) {
  if (cyn.kin.length) return;
  cyn.wild = 2.2 + p;
  const n = 3 + Math.round(p * 3);
  for (let k = 0; k < n; k++)
    cyn.kin.push({
      a: (k / n) * Math.PI * 2,
      r: 0.06 + Math.random() * 0.06,
      sp: (1.5 + Math.random()) * (Math.random() < 0.5 ? 1 : -1),
      trail: [],
      ph: Math.random() * 6,
    });
}
// the coals on her floor
function wrenCoalsInit() {
  for (let i = 0; i < 26; i++) cyn.coals.push({ x: Math.random(), z: Math.random(), lit: 0 });
}

// puts a point of her room on the screen
function cynProj(px, py, pz) {
  // room space 0..1 -> screen; z=0 far, z=1 near
  const depth = lerp(0.35, 1.0, pz);
  const sx = W / 2 + (px - 0.5) * W * lerp(0.55, 1.3, pz);
  const floorY = H * 0.4 + pz * pz * H * 0.48; // where the floor is at this depth
  const sy = floorY - py * H * 0.42 * depth;
  return [sx, sy, depth, floorY];
}
function cynCrack(p) {
  // she cracks apart on the kick: shards fly out, the core goes dark for a beat, then she re-lights
  cyn.flare = Math.max(cyn.flare, p);
  cyn.dim = Math.max(cyn.dim, 0.35 + p * 0.5);
  const n = Math.round(14 + p * 40);
  for (let k = 0; k < n; k++) {
    const a = Math.random() * Math.PI * 2,
      e = Math.random() * Math.PI - Math.PI / 2,
      v = (0.25 + Math.random() * 0.7) * (0.6 + p);
    cyn.shards.push({
      x: cyn.x,
      y: cyn.y,
      z: cyn.z,
      vx: Math.cos(a) * Math.cos(e) * v,
      vy: Math.sin(e) * v + 0.3,
      vz: Math.sin(a) * Math.cos(e) * v * 0.6,
      l: 1,
    });
  }
}

// ---- Wren, one frame: the steps, in the order they are drawn ----

// shared between her steps, set fresh every frame
//   wrenWander: how restless she is (synths).  wrenJitter: her flicker (highs).
//   aimX, aimY, aimZ: where she is heading.  aimPull: how hard she is pulled there.
let wrenWander, wrenJitter, aimX, aimY, aimZ, aimPull;

// Wren, one frame, start to end
function renderCyn() {
  wrenIdle();
  wrenMood();
  wrenAim();
  wrenFocus();
  wrenMove();
  wrenWipe();
  wrenRoomLight();
  wrenFloorRings();
  wrenDust();
  wrenFloorLight();
  wrenCoals();
  wrenTrail();
  wrenCindersDraw();
  wrenKin();
  wrenStorm();
  wrenFly();
  wrenBody();
  wrenShards();
  wrenNearShadow();
}

// with nothing playing (or a mood held), she cracks on her own now and then
function wrenIdle() {
  if (!listening || mood > 0) {
    nextBurst -= dt;
    if (nextBurst <= 0) {
      cynCrack(0.4 + Ii * 0.6);
      nextBurst = lerp(2.8, 1.1, Ii) + Math.random();
    }
  }
}

// what the sound does to her: restless, hot, flickering
function wrenMood() {
  wrenWander = lerp(0.25, 1.2, clamp(synth, 0, 1.6)); // synths: how restless she is
  const temp = clamp(vox * 1.3 + band[2] * 0.9 + (listening ? 0 : Ii * 0.7), 0, 1.3); // voice: how hot she burns
  wrenJitter = lerp(0, 1, clamp(highs, 0, 1.4)); // highs: flicker
  cyn.flare += (0 - cyn.flare) * ease120(0.1);
  cyn.dim += (0 - cyn.dim) * ease120(0.06);
  cyn.heat += (temp - cyn.heat) * ease120(0.08);
}

function wrenAim() {
  // wandering: smooth, purposeful, never still. she moves like she's looking for something.
  const sd = cyn.seed;
  const tx = 0.5 + 0.34 * Math.sin(t * 0.37 * wrenWander + sd) + 0.12 * Math.sin(t * 1.1 * wrenWander + sd * 2);
  const ty = 0.35 + 0.22 * Math.sin(t * 0.53 * wrenWander + sd * 3) + 0.08 * Math.sin(t * 1.7 * wrenWander);
  const tz = 0.5 + 0.4 * Math.sin(t * 0.29 * wrenWander + sd * 4);
  ((aimX = tx), (aimY = ty), (aimZ = tz), (aimPull = 2.2));
  if (cyn.goto) {
    aimX = cyn.goto.x;
    aimY = cyn.goto.y;
    aimZ = cyn.goto.z;
    aimPull = cyn.goto.launch ? 5 : 7;
    cyn.goto.t -= dt;
    if (Math.hypot(aimX - cyn.x, aimY - cyn.y) < 0.04) {
      if (cyn.goto.launch) {
        wrenFirework(1.0);
      } else {
        cynCrack(0.9);
        wrenCinders(14, 1.0);
      }
      cyn.goto = null;
    } else if (cyn.goto.t <= 0) {
      if (cyn.goto.launch) wrenFirework(1.0);
      cyn.goto = null;
    }
  }
}

/* α1.5 · They Come Alive: Wren all around. Pelvy joins her for a second, then she cascades into little wrens
   of cinder all over the room, each one as restless as she is. One stack: a shower. Two: they fill the room.
   Three: a storm, where for a moment you can't tell which one is the real Wren. Near the end they fly back
   into her. Her own movement is untouched (Nate, 23 Nov: it is the benchmark). */
const STORM_N = [0, 14, 32, 70];
/* α1.5 (round 2: they were held in the middle of the screen): the little
   wrens fly free in the whole screen, not in her room. Each one flies like something let out: it swoops on
   a heading that keeps bending, throws itself into a loop now and then, surges on a hit, and goes right up to
   the edges. At the end they all come home into her. */
function wrenStormStart(level) {
  cyn.storm = [];
  const P0 = cynProj(cyn.x, cyn.y + 0.04, cyn.z);
  for (let k = 0; k < STORM_N[level]; k++) {
    cyn.storm.push({
      x: P0[0],
      y: P0[1],
      a: Math.random() * Math.PI * 2,
      v: W * (0.5 + Math.random() * 0.5),
      turn: 0,
      loop: 0,
      ph: Math.random() * 100,
      trail: [],
    });
  }
  wrenFirework(1.2);
}
// one little wren, one frame: its heading bends (and sometimes loops), it keeps off the very edge, or goes home
function wrenStormFly(w, home, P0) {
  const bend = Math.sin(t * 1.3 + w.ph) * 1.6 + Math.sin(t * 2.9 + w.ph * 1.7) * 0.9;
  if (w.loop <= 0 && Math.random() < chance(0.004)) w.loop = 0.7;
  w.loop -= dt;
  w.turn = w.loop > 0 ? 7 * Math.sign(Math.sin(w.ph)) : bend;
  let want = null;
  const m = 30;
  if (home) want = Math.atan2(P0[1] - w.y, P0[0] - w.x);
  else if (w.x < m || w.x > W - m || w.y < m || w.y > H - m) want = Math.atan2(H / 2 - w.y, W / 2 - w.x);
  if (want !== null) {
    const d = Math.atan2(Math.sin(want - w.a), Math.cos(want - w.a));
    w.turn = d * (home ? 6 : 3);
  }
  w.a += w.turn * dt;
  const surge = 1 + punch * 1.2;
  w.v += (W * (home ? 0.9 : 0.42) * surge - w.v) * ease(0.05);
  w.x += Math.cos(w.a) * w.v * dt;
  w.y += Math.sin(w.a) * w.v * dt;
  trailAdd(w.trail, [w.x, w.y, clk], 2, 10);
}
function wrenStorm() {
  if (!cyn.storm || !cyn.storm.length) return;
  const home = !(ff.on && ff.shape === 'cyn') || ff.dur - ff.t < 2.5;
  const P0 = cynProj(cyn.x, cyn.y + 0.04, cyn.z);
  for (let i = cyn.storm.length - 1; i >= 0; i--) {
    const w = cyn.storm[i];
    wrenStormFly(w, home, P0);
    if (home && Math.hypot(w.x - P0[0], w.y - P0[1]) < 24) cyn.storm.splice(i, 1);
  }
  wrenStormDraw();
}
/* α1.5 · the cinders of her cascade (wilder, like a wildfire). they fly off her across the screen, and
   the ones that reach the edge of the screen stick there and smoulder: embers on the glass. The room does
   nothing: she does (the room is their container; this is her going free). One stack: a shower around her.
   Two: they fill the room. Three: the whole screen, and the edges burning. */
const FLY = [0, 30, 70, 150], // cinders a second, while she is cascading
  FLY_REACH = [0, 0.35, 0.7, 1.25], // how far they fly, in screen widths a second
  STUCK_MAX = 180;
function wrenFly() {
  const on = ff.on && ff.shape === 'cyn' && cyn.storm && cyn.storm.length && ff.dur - ff.t > 2.5;
  const lv = ff.level || 1;
  if (on) {
    cyn.flyAcc = (cyn.flyAcc || 0) + dt * FLY[lv];
    while (cyn.flyAcc >= 1) {
      cyn.flyAcc -= 1;
      const src = cyn.storm[Math.floor(Math.random() * cyn.storm.length)];
      const a = src.a + (Math.random() - 0.5) * 1.6,
        v = W * FLY_REACH[lv] * (0.45 + Math.random() * 0.75);
      cyn.fly.push({ x: src.x, y: src.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - H * 0.1, l: 1 });
    }
  }
  x.globalCompositeOperation = 'lighter';
  for (let i = cyn.fly.length - 1; i >= 0; i--) {
    const f = cyn.fly[i],
      ox2 = f.x,
      oy2 = f.y;
    f.vy += H * 0.35 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.l -= dt * (lv >= 3 ? 0.35 : 0.8);
    const hit = f.x < 0 || f.x > W || f.y < 0 || f.y > H;
    if (hit && lv >= 2 && cyn.stuck.length < STUCK_MAX) {
      cyn.stuck.push({ x: clamp(f.x, 2, W - 2), y: clamp(f.y, 2, H - 2), l: 1, r: 1 + Math.random() * 2.2, ph: Math.random() * 6 });
    }
    if (hit || f.l <= 0) {
      cyn.fly.splice(i, 1);
      continue;
    }
    // a short streak: where it was to where it is (a sliver, not a round-capped stroke)
    sliverLine(
      ox2,
      oy2,
      f.x,
      f.y,
      1.4,
      'rgba(255,' + Math.round(130 + f.l * 100) + ',' + Math.round(f.l * 70) + ',' + (0.85 * f.l).toFixed(2) + ')',
    );
  }
  // embers on the edges of the screen: they smoulder and cool over about eight seconds
  for (let i = cyn.stuck.length - 1; i >= 0; i--) {
    const e = cyn.stuck[i];
    e.l -= dt / 8;
    if (e.l <= 0) {
      cyn.stuck.splice(i, 1);
      continue;
    }
    const glow = e.l * (0.7 + 0.3 * Math.sin(t * 5 + e.ph));
    x.fillStyle = 'rgba(255,110,30,' + (0.25 * glow).toFixed(3) + ')';
    x.beginPath();
    x.arc(e.x, e.y, e.r * 3.2, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,' + Math.round(150 + 80 * e.l) + ',' + Math.round(90 * e.l) + ',' + (0.9 * glow).toFixed(3) + ')';
    x.beginPath();
    x.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    x.fill();
  }
  x.globalCompositeOperation = 'source-over';
}
// a thin line drawn as one filled sliver (cheaper on his card than a stroke)
function sliverLine(ax, ay, bx2, by2, w, col) {
  const dx = bx2 - ax,
    dy = by2 - ay,
    d = Math.hypot(dx, dy) || 1,
    nx = (-dy / d) * w * 0.5,
    ny = (dx / d) * w * 0.5;
  x.fillStyle = col;
  x.beginPath();
  x.moveTo(ax, ay);
  x.lineTo(bx2 + nx, by2 + ny);
  x.lineTo(bx2 - nx, by2 - ny);
  x.closePath();
  x.fill();
}
// a little wren: one stroke for its trail, a hot head with a soft ember around it
function wrenStormDraw() {
  x.globalCompositeOperation = 'lighter';
  x.lineCap = 'butt';
  x.lineJoin = 'round';
  for (const w of cyn.storm) {
    const n = w.trail.length;
    if (n > 1) {
      x.beginPath();
      x.moveTo(w.trail[0][0], w.trail[0][1]);
      for (let k = 1; k < n; k++) x.lineTo(w.trail[k][0], w.trail[k][1]);
      x.strokeStyle = 'rgba(255,' + Math.round(110 + 60 * Math.sin(t * 3 + w.ph)) + ',40,0.5)';
      x.lineWidth = 1.6;
      x.stroke();
    }
    x.fillStyle = 'rgba(255,140,40,0.22)';
    x.beginPath();
    x.arc(w.x, w.y, 5.5, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,226,170,0.95)';
    x.beginPath();
    x.arc(w.x, w.y, 2.2, 0, Math.PI * 2);
    x.fill();
  }
  x.globalCompositeOperation = 'source-over';
}
// a Focus on her: she gathers, goes up as fireworks, then the whole floor wakes
function wrenFocus() {
  if (ff.on && ff.shape === 'cyn') {
    // α1.5: Pelvy has joined her for a second: now she cascades
    if (ff.t > 1.2 && cyn.stormId !== ff.id) {
      cyn.stormId = ff.id;
      wrenStormStart(ff.level || 1);
    }
    if (FF.g > 0.04 && FF.b < 0.01) {
      cyn.heat = Math.max(cyn.heat, FF.g * 0.5);
      cyn.flare = Math.max(0, cyn.flare - dt * 2.2);
      cyn.x += Math.sin(t * 46) * FF.g * 0.0024;
      cyn.z += Math.sin(t * 39) * FF.g * 0.0024;
    }
    if (FF.b > 0.02) {
      cyn.flare = Math.max(cyn.flare, FF.b * 1.5);
      cyn.heat = Math.max(cyn.heat, 1);
      for (let n = howMany(0.85); n > 0; n--) wrenFirework(0.9 + Math.random() * 0.6);
      for (let n = howMany(0.6); n > 0; n--) wrenCinders(10, 1);
      if (!cyn.kin.length) wrenWildfire(1.2);
    }
    if (FF.w > 0.02) {
      for (const c of cyn.coals) c.lit = Math.max(c.lit, 0.8);
      for (let n = howMany(0.06 + FF.w * 0.1); n > 0; n--) wrenFirework(0.5 + Math.random() * 0.6);
      if (!cyn.kin.length) wrenWildfire(0.8);
      cyn.wild = Math.max(cyn.wild, 1);
    }
  }
}

// moves her toward where she is heading, and adds this position to her trail
function wrenMove() {
  const turn = ease120(0.08);
  cyn.vx += ((aimX - cyn.x) * aimPull - cyn.vx) * turn;
  cyn.vy += ((aimY - cyn.y) * aimPull - cyn.vy) * turn;
  cyn.vz += ((aimZ - cyn.z) * aimPull - cyn.vz) * turn;
  cyn.wild = Math.max(0, cyn.wild - dt);
  if (cyn.wild <= 0 && cyn.kin.length) {
    cyn.kin.length = 0;
    wrenCinders(10, 0.6);
  }
  cyn.x += cyn.vx * dt;
  cyn.y += cyn.vy * dt;
  cyn.z += cyn.vz * dt;
  const jx = (Math.random() - 0.5) * 0.012 * wrenJitter,
    jy = (Math.random() - 0.5) * 0.012 * wrenJitter;
  trailAdd(cyn.trail, [cyn.x + jx, cyn.y + jy, cyn.z, clk], 3, Math.round(lerp(18, 60, Ix / 1.6)));
}
/* α1.5.2: a trail kept in time. adds a point and lets go of what is older than n points were at 120 frames a second.
   at: where in a point its time is written */
function trailAdd(tr, point, at, n) {
  tr.push(point);
  while (tr.length > 1 && clk - tr[0][at] > trailSecs(n)) tr.shift();
}

// wipes part of the last frame away
function wrenWipe() {
  x.globalCompositeOperation = 'source-over';
  wipe120(lerp(0.2, 0.12, Ii));
}

function wrenRoomLight() {
  // the room: one cold light far away on a wall, and a floor she lights as she passes
  x.globalCompositeOperation = 'lighter';
  {
    const L = lights[0];
    L.ang += L.drift * dt * 0.4;
    const lx = cx + Math.cos(L.ang) * W * 0.42,
      ly = H * 0.2;
    const gr = x.createRadialGradient(lx, ly, 0, lx, ly, Math.min(W, H) * 0.35);
    gr.addColorStop(0, 'rgba(55,65,110,' + lit(0.09 + Ii * 0.04) + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr;
    x.beginPath();
    x.arc(lx, ly, Math.min(W, H) * 0.35, 0, Math.PI * 2);
    x.fill();
  }
}

function wrenFloorRings() {
  // the room: faint rings on the floor that slide toward you, and dust hanging in the dark
  x.globalCompositeOperation = 'source-over';
  {
    const roll = (t * 0.05) % 1;
    for (let k = 0; k < 7; k++) {
      const v = (k + roll) / 7;
      const P0 = cynProj(0.5, 0, v);
      const a = 0.05 * Math.min(1, v * 5) * Math.min(1, (1 - v) * 5 + 0.2);
      x.strokeStyle = 'rgba(120,70,40,' + a + ')';
      x.lineWidth = 0.8;
      x.beginPath();
      x.moveTo(0, P0[3]);
      x.lineTo(W, P0[3]);
      x.stroke();
    }
  }
}

// the dust hanging in the dark: it lights up when she is near
function wrenDust() {
  if (!cyn.dust) {
    cyn.dust = [];
    for (let i = 0; i < 70; i++) cyn.dust.push({ x: Math.random(), y: Math.random() * 0.9, z: Math.random(), ph: Math.random() * 6 });
  }
  x.globalCompositeOperation = 'lighter';
  if (LY.wdust)
    for (const d of cyn.dust) {
      d.y += dt * 0.006;
      d.x += Math.sin(t * 0.3 + d.ph) * dt * 0.004;
      if (d.y > 0.95) d.y = 0;
      const dist = Math.hypot(d.x - cyn.x, (d.y - cyn.y) * 1.2, (d.z - cyn.z) * 0.8);
      const near = clamp(1 - dist / 0.28, 0, 1) * (1 - cyn.dim) * (0.3 + cyn.heat * 0.7);
      const P = cynProj(d.x, d.y, d.z);
      x.fillStyle = 'rgba(255,' + Math.round(150 + near * 60) + ',' + Math.round(90 + near * 40) + ',' + lit(0.05 + near * 0.6) + ')';
      x.beginPath();
      x.arc(P[0], P[1], lerp(0.5, 1.4, P[2]), 0, Math.PI * 2);
      x.fill();
    }
}

function wrenFloorLight() {
  // her light on the floor: tight, right under her, deeper shadow the nearer she is
  if (LY.wfloor) {
    const P0 = cynProj(cyn.x, 0, cyn.z);
    const rr = lerp(40, 120, cyn.z) * (0.7 + cyn.heat * 0.6) * (1 - cyn.dim * 0.8);
    /* α1.3.1 fix (9 Oct 2026): the glow is centred where its shape is drawn. the shape is drawn squashed
       to about a third of its height, and the glow's centre was not squashed with it, so the shape was
       filled with nothing: 0 pixels of 840,000 changed with the switch. now 15,051 do. */
    const gr = x.createRadialGradient(P0[0], P0[3] / 0.35, 0, P0[0], P0[3] / 0.35, rr);
    gr.addColorStop(0, 'rgba(255,120,40,' + lit((0.1 + cyn.heat * 0.18) * (1 - cyn.dim)) + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr;
    x.save();
    x.scale(1, 0.35);
    x.beginPath();
    x.arc(P0[0], P0[3] / 0.35, rr, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }
}

function wrenCoals() {
  // dormant coals on the floor: they wake briefly when she passes close, then go back to sleep
  if (LY.wcoals)
    for (const c of cyn.coals) {
      const d = Math.hypot(c.x - cyn.x, (c.z - cyn.z) * 0.8);
      const near = clamp(1 - d / 0.16, 0, 1) * (1 - cyn.dim);
      if (near > 0.85 && c.lit < 0.5 && cyn.y < 0.25) wrenCinders(6, 0.5);
      c.lit += (near - c.lit) * ease120(near > c.lit ? 0.3 : 0.03);
      const P1 = cynProj(c.x, 0.01, c.z);
      const a = 0.08 + c.lit * 0.9;
      x.fillStyle = 'rgba(255,' + Math.round(60 + c.lit * 120) + ',15,' + lit(a * lerp(0.5, 1, c.z)) + ')';
      x.beginPath();
      x.arc(P1[0], P1[1], lerp(0.8, 2.2, c.z) * (0.6 + c.lit), 0, Math.PI * 2);
      x.fill();
    }
}

function wrenTrail() {
  // her trail: hard, thin, and it cools from white-hot to red to nothing behind her
  if (LY.wtrail)
    for (let k = 1; k < cyn.trail.length; k++) {
      const a0 = cyn.trail[k - 1],
        a1 = cyn.trail[k];
      const f = k / cyn.trail.length;
      const P1 = cynProj(a0[0], a0[1], a0[2]),
        P2 = cynProj(a1[0], a1[1], a1[2]);
      const heatK = clamp(cyn.heat * 0.8 + f * 0.5, 0, 1);
      x.strokeStyle =
        'rgba(255,' +
        Math.round(40 + f * 120 + heatK * 80) +
        ',' +
        Math.round(f * 40 + heatK * 120) +
        ',' +
        lit(f * f * 0.9 * (1 - cyn.dim)) +
        ')';
      x.lineWidth = lerp(0.6, 2.2, P2[2]) * (0.4 + f * 0.8) * (0.7 + cyn.heat * 0.5);
      x.beginPath();
      x.moveTo(P1[0], P1[1]);
      x.lineTo(P2[0], P2[1]);
      x.stroke();
    }
}

function wrenCindersDraw() {
  // cinders: what she spits off when she hits something. small, fast, short.
  if (!LY.wshards) {
    cyn.cinders.length = 0;
    cyn.shards.length = 0;
  }
  for (let k = cyn.cinders.length - 1; k >= 0; k--) {
    const q = cyn.cinders[k];
    q.l -= dt * 1.8;
    if (q.l <= 0) {
      cyn.cinders.splice(k, 1);
      continue;
    }
    q.vy -= 1.6 * dt;
    q.x += q.vx * dt * 0.25;
    q.y += q.vy * dt * 0.25;
    q.z += q.vz * dt * 0.25;
    if (q.y < 0) {
      q.y = 0;
      q.vy *= -0.2;
    }
    const P = cynProj(q.x, q.y, q.z);
    const rr = lerp(0.5, 1.4, P[2]) * (0.4 + q.l * 0.6);
    const pm2 = x.globalCompositeOperation;
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(8,3,1,0.6)';
    x.beginPath();
    x.arc(P[0], P[1], rr * 1.85, 0, Math.PI * 2);
    x.fill();
    x.globalCompositeOperation = pm2;
    x.fillStyle = 'rgba(255,' + Math.round(120 + q.l * 120) + ',' + Math.round(q.l * 60) + ',' + q.l * 0.9 + ')';
    x.beginPath();
    x.arc(P[0], P[1], rr, 0, Math.PI * 2);
    x.fill();
  }
}

function wrenKin() {
  // wildfire: when it's rowdy she splits into little wrens that dance around her, then fold back in
  for (const w of cyn.kin) {
    w.a += dt * w.sp * (1 + cyn.heat);
    const wx = cyn.x + Math.cos(w.a) * w.r * 1.4,
      wy = cyn.y + Math.sin(w.a * 1.3 + w.ph) * w.r * 0.8 + 0.02,
      wz = cyn.z + Math.sin(w.a) * w.r;
    trailAdd(w.trail, [wx, wy, wz, clk], 3, 14);
    for (let k = 1; k < w.trail.length; k++) {
      const f = k / w.trail.length;
      const P1 = cynProj(w.trail[k - 1][0], w.trail[k - 1][1], w.trail[k - 1][2]),
        P2 = cynProj(w.trail[k][0], w.trail[k][1], w.trail[k][2]);
      x.strokeStyle = 'rgba(255,' + Math.round(60 + f * 150) + ',' + Math.round(f * 90) + ',' + lit(f * f * 0.8) + ')';
      x.lineWidth = lerp(0.5, 1.6, P2[2]) * (0.3 + f * 0.7);
      x.beginPath();
      x.moveTo(P1[0], P1[1]);
      x.lineTo(P2[0], P2[1]);
      x.stroke();
    }
    const P = cynProj(wx, wy, wz);
    x.fillStyle = 'rgba(255,230,180,0.95)';
    x.beginPath();
    x.arc(P[0], P[1], lerp(1.0, 2.4, P[2]), 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,140,40,0.35)';
    x.beginPath();
    x.arc(P[0], P[1], lerp(1.0, 2.4, P[2]) * 2, 0, Math.PI * 2);
    x.fill();
  }
}

function wrenBody() {
  // her: one point. hot core, almost no halo. hotter = denser and whiter, never bigger.
  {
    const P = cynProj(cyn.x, cyn.y, cyn.z);
    const lit = 1 - cyn.dim;
    const r = lerp(1.6, 4.2, P[2]) * (0.7 + cyn.flare * 0.6);
    const hw = clamp(cyn.heat, 0, 1);
    const pm = x.globalCompositeOperation;
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(8,3,1,0.82)';
    x.beginPath();
    x.arc(P[0], P[1], r * 1.7, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgba(40,14,4,0.9)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.arc(P[0], P[1], r * 1.7, 0, Math.PI * 2);
    x.stroke();
    x.globalCompositeOperation = pm;
    x.fillStyle = 'rgba(255,' + Math.round(90 + hw * 160) + ',' + Math.round(20 + hw * 200) + ',' + 0.95 * lit + ')';
    x.beginPath();
    x.arc(P[0], P[1], r, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,246,226,' + 0.75 * lit + ')';
    x.beginPath();
    x.arc(P[0], P[1], r * 0.42, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(255,' + Math.round(110 + hw * 60) + ',30,' + (0.25 + hw * 0.25) * lit + ')';
    x.beginPath();
    x.arc(P[0], P[1], r * 1.9, 0, Math.PI * 2);
    x.fill();
    if (cyn.flare > 0.2) {
      x.fillStyle = 'rgba(255,220,180,' + cyn.flare * 0.35 * lit + ')';
      x.beginPath();
      x.arc(P[0], P[1], r * (2.6 + cyn.flare * 2), 0, Math.PI * 2);
      x.fill();
    }
  }
}

function wrenShards() {
  // shards: what flies off her on the kick. they fall, they cool, they die.
  for (let k = cyn.shards.length - 1; k >= 0; k--) {
    const q = cyn.shards[k];
    q.l -= dt * lerp(1.6, 1.0, Ii);
    if (q.l <= 0) {
      cyn.shards.splice(k, 1);
      continue;
    }
    q.vy -= 1.4 * dt;
    q.x += q.vx * dt * 0.35;
    q.y += q.vy * dt * 0.35;
    q.z += q.vz * dt * 0.35;
    if (q.y < 0) {
      q.y = 0;
      q.vy = -q.vy * 0.3;
      q.vx *= 0.6;
      q.vz *= 0.6;
    }
    if (q.fw && q.l < 0.55 && !q.split) {
      q.split = true;
      for (let m = 0; m < 5; m++) {
        const a = Math.random() * Math.PI * 2;
        cyn.shards.push({
          x: q.x,
          y: q.y,
          z: q.z,
          vx: Math.cos(a) * 0.4,
          vy: 0.3 + Math.random() * 0.4,
          vz: Math.sin(a) * 0.25,
          l: 0.6,
        });
      }
    }
    const P = cynProj(q.x, q.y, q.z);
    x.fillStyle = 'rgba(255,' + Math.round(60 + q.l * 180) + ',' + Math.round(q.l * q.l * 140) + ',' + q.l * 0.95 + ')';
    x.beginPath();
    x.arc(P[0], P[1], lerp(0.7, 2.0, P[2]) * (0.5 + q.l), 0, Math.PI * 2);
    x.fill();
  }
}

function wrenNearShadow() {
  // near shadow
  x.globalCompositeOperation = 'source-over';
  const vg = x.createLinearGradient(0, H * 0.82, 0, H);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.7)');
  x.fillStyle = vg;
  x.fillRect(0, 0, W, H);
}
