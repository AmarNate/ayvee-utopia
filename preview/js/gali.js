/* ======================================================================
   AY-VEE · GALI
   the water (internal id: tyde)

   CONTENTS
     · the sheet of water: fish, splashes, the cannonball, the swell
     · the steps of one frame (renderTyde): idle, mood, lights, flowers, swells, heights, fish
     · the look: rows, foam, drops, glints
   ====================================================================== */

// ---- Tyde: a sheet of water seen from just above ----
const TX = 96,
  TZ = 44;
const tyde = {
  h: new Float32Array(TX * TZ),
  swells: [],
  glints: [],
  foam: [],
  drops: [],
  fish: [],
  lastBreath: 0,
  later: [],
  was: {},
};
// a school of fish swims in from one side
function galiFish() {
  const side = Math.random() < 0.5 ? -1 : 1;
  const n = 10 + Math.floor(Math.random() * 10);
  const v0 = 0.45 + Math.random() * 0.4;
  const u0 = side < 0 ? 1.05 : -0.05;
  for (let k = 0; k < n; k++)
    tyde.fish.push({
      u: u0 + (Math.random() - 0.5) * 0.08,
      v: clamp(v0 + (Math.random() - 0.5) * 0.12, 0.12, 0.97),
      ang: (side < 0 ? Math.PI : 0) + (Math.random() - 0.5) * 0.7,
      spd: 0.3 + Math.random() * 0.22,
      ph: Math.random() * 6,
      l: 1,
      sz: 0.6 + Math.random() * 0.8,
      dart: 0,
    });
}
// a splash at (u, v): droplets up, a ring on the water, a little foam
function galiSplash(u, v, p) {
  for (let k = 0; k < Math.round(18 + p * 30); k++) {
    tyde.drops.push({
      u: u + (Math.random() - 0.5) * 0.03,
      v: v + (Math.random() - 0.5) * 0.05,
      y: 0,
      vy: (90 + Math.random() * 160) * (0.6 + p * 0.6),
      vu: (Math.random() - 0.5) * 0.05,
      l: 1,
    });
  }
  tyde.swells.push({ x: u, dir: u < 0.5 ? 1 : -1, t: 0, a: 0.7 * p, ring: true });
  for (let k = 0; k < 10; k++)
    tyde.foam.push({
      u: u + (Math.random() - 0.5) * 0.06,
      v: v + (Math.random() - 0.5) * 0.06,
      y: 0,
      vy: 10 + Math.random() * 20,
      l: 1,
      r: 1 + Math.random() * 2,
    });
}
/* α1.5 · They Come Alive: Gali: water, and she finds it funny.
     galiCannonball   the drop: a cannonball in her middle, then giggly little splashes settling outward
   α1.5 keeps the cannonball only (the splash-back, the wobble and the glassy calm read as nothing on a flat lake:
   they wait for her redesign in 1.6). tyde.later holds what comes a beat late. */
function galiCannonball(p) {
  galiSplash(0.5, 0.62, 1.3 + p * 0.4);
  tyde.swells.push({ x: 0.5, dir: 1, t: 0, a: 1.1, ring: true });
  for (let k = 0; k < 5; k++) {
    const u = 0.5 + (Math.random() - 0.5) * 0.6,
      v = 0.5 + Math.random() * 0.4;
    tyde.later.push({ in: 0.35 + k * 0.22 + Math.random() * 0.1, go: () => galiSplash(u, v, 0.25) });
  }
}
// what she does a beat late
function galiLater() {
  for (let i = tyde.later.length - 1; i >= 0; i--) {
    const l = tyde.later[i];
    l.in -= dt;
    if (l.in <= 0) {
      tyde.later.splice(i, 1);
      if (shape === 'tyde') l.go();
    }
  }
}
// a swell: one wave rolls in from the left or the right, as high as a
function galiSwell(a) {
  const sw = { x: Math.random() < 0.5 ? -0.2 : 1.2, dir: 1, t: 0, a: a };
  sw.dir = sw.x < 0 ? 1 : -1;
  tyde.swells.push(sw);
}

const TCOLS = [
  [25, 230, 255],
  [77, 123, 255],
  [180, 92, 255],
  [60, 255, 110],
  [255, 255, 255],
];

// ---- Gali, one frame: the steps, in the order they are drawn ----

// how big things are at a depth: v = 0 far, v = 1 near
const galiDepth = (v) => lerp(0.22, 1.0, v);
// shared between her steps, set fresh every frame
//   galiStir: ripple speed, colour churn, the eddy (synths).  galiBreath: the voice lifts the whole sheet.
//   galiGlint: how fizzy she is (highs).
let galiStir, galiBreath, galiGlint;

// Gali, one frame, start to end
function renderTyde() {
  galiIdle();
  galiMood();
  galiWipe();
  galiLights();
  galiFlowers();
  galiSwells();
  galiHeights();
  galiFishSwim();
  galiFocusBand();
  galiRows();
  galiFoam();
  galiDrops();
  galiGlints();
  galiNearShadow();
}

function galiIdle() {
  // manual pulse when nothing is listening
  if (!listening || mood > 0) {
    nextBurst -= dt;
    if (nextBurst <= 0) {
      tyde.swells.push({ x: Math.random() < 0.5 ? -0.2 : 1.2, dir: 1, t: 0, a: 0.6 + Ii * 0.6 });
      const sw = tyde.swells[tyde.swells.length - 1];
      sw.dir = sw.x < 0 ? 1 : -1;
      nextBurst = lerp(3.5, 1.4, Ii) + Math.random();
    }
  }
}

// what the sound does to her: the stir, the breath, the glints (and fish come in on a held note)
function galiMood() {
  galiStir = lerp(0.6, 2.0, clamp(synth, 0, 1.6)); // the stir: ripple speed, colour churn, eddy
  galiBreath = lerp(0.05, 0.55, clamp(vox * 1.3 + band[2] * 0.6, 0, 1)); // the voice lifts the whole sheet
  galiGlint = lerp(0.02, 0.35, clamp(highs, 0, 1.4)); // glints
  /* α1.5: the drop that lands after a build is her cannonball (it stays, by his ruling). her other
     reactions wait for her redesign (1.6): on a flat lake they read as nothing. */
  if (MO.slam > (tyde.was.slam || 0) + 0.3) galiCannonball(0.8);
  tyde.was.slam = MO.slam;
  galiLater();
  if (galiBreath > 0.33 && tyde.lastBreath <= 0.33 && tyde.fish.length < 40) galiFish();
  tyde.lastBreath = galiBreath;
  for (let n = ff.on && ff.shape === 'tyde' ? howMany(0.35) : 0; n > 0 && tyde.fish.length < 90; n--) {
    tyde.fish.push({
      u: 0.5 + (Math.random() - 0.5) * 0.34,
      v: clamp(0.5 + (Math.random() - 0.5) * 0.3, 0.12, 0.97),
      ang: Math.random() * Math.PI * 2,
      spd: 0.44 + Math.random() * 0.34,
      ph: Math.random() * 6,
      l: 1,
      sz: 0.8 + Math.random() * 1.0,
      lit: true,
      dart: 0,
    });
  }
  cshift += dt * galiStir * 0.5;
}

// wipes part of the last frame away
function galiWipe() {
  x.globalCompositeOperation = 'source-over';
  wipe120(lerp(0.32, 0.18, Ii));
}

function galiLights() {
  // lights: cooler, lower, behind the water
  x.globalCompositeOperation = 'lighter';
  if (LY.glights)
    for (let i = 0; i < 3; i++) {
      const L = lights[i];
      L.ang += L.drift * dt * galiStir;
      const lx = cx + Math.cos(L.ang) * W * 0.4,
        ly = H * 0.3 + Math.sin(L.ang * 0.7) * H * 0.08;
      const rad = Math.min(W, H) * 0.45;
      const lc = TCOLS[(i + Math.floor(cshift * 0.3)) % TCOLS.length];
      const gr = x.createRadialGradient(lx, ly, 0, lx, ly, rad);
      gr.addColorStop(0, rgba(lc, lit(0.16 + Ii * 0.08)));
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr;
      x.beginPath();
      x.arc(lx, ly, rad, 0, Math.PI * 2);
      x.fill();
    }
}

function galiFlowers() {
  // sea-flowers in the sky above the water: big, luminescent, drifting like the lights in Bod-e's room
  x.globalCompositeOperation = 'source-over';
  if (!tyde.flowers) {
    tyde.flowers = [];
    for (let i = 0; i < 8; i++)
      tyde.flowers.push({
        u: Math.random(),
        v: 0.05 + Math.random() * 0.26,
        sz: 0.035 + Math.random() * 0.05,
        n: 5 + Math.floor(Math.random() * 3),
        ph: Math.random() * 6,
        ci: i % TCOLS.length,
        spin: (Math.random() - 0.5) * 0.5,
        dr: 0.004 + Math.random() * 0.006,
      });
  }
  if (LY.gflowers)
    for (const f of tyde.flowers) {
      f.u += f.dr * dt * (0.5 + galiStir * 0.5);
      if (f.u > 1.1) f.u = -0.1;
      const hx = f.u * W,
        hy = f.v * H + Math.sin(t * 0.5 + f.ph) * H * 0.015;
      const fc = TCOLS[(f.ci + Math.floor(cshift * 0.4)) % TCOLS.length];
      const pr = H * f.sz;
      const glow = x.createRadialGradient(hx, hy, 0, hx, hy, pr * 2.0);
      glow.addColorStop(0, rgba(fc, 0.045 + Ii * 0.03));
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = glow;
      x.beginPath();
      x.arc(hx, hy, pr * 2.0, 0, Math.PI * 2);
      x.fill();
      x.strokeStyle = rgba(fc, 0.2 + Ii * 0.1);
      x.lineWidth = 1.1;
      for (let k = 0; k < f.n; k++) {
        const a = (k / f.n) * Math.PI * 2 + t * f.spin;
        x.beginPath();
        x.arc(hx + Math.cos(a) * pr * 0.95, hy + Math.sin(a) * pr * 0.95, pr * 0.75, 0, Math.PI * 2);
        x.stroke();
      }
      x.beginPath();
      x.arc(hx, hy, pr * 0.45, 0, Math.PI * 2);
      x.fillStyle = rgba(fc, 0.12);
      x.fill();
    }
  x.globalCompositeOperation = 'source-over';
}

function galiSwells() {
  // swells advance
  for (let i = tyde.swells.length - 1; i >= 0; i--) {
    const sw = tyde.swells[i];
    sw.t += dt;
    sw.x += sw.dir * dt * lerp(0.22, 0.4, Ii);
    // when the wave breaks (around the middle) it throws foam
    if (!sw.broke && !sw.ring && ((sw.dir > 0 && sw.x > 0.45) || (sw.dir < 0 && sw.x < 0.55))) {
      sw.broke = true;
      for (let k = 0; k < Math.round(10 + sw.a * 24); k++)
        tyde.foam.push({
          u: clamp(sw.x + (Math.random() - 0.5) * 0.12, 0, 1),
          v: 0.35 + Math.random() * 0.6,
          y: 0,
          vy: 20 + Math.random() * 50,
          l: 1,
          r: 1 + Math.random() * 2.5,
        });
    }
    if (sw.t > 7 || sw.x < -0.4 || sw.x > 1.4) tyde.swells.splice(i, 1);
  }
}

// the height of the water at every point of the sheet: ripples, the eddy, the swells, the breath
function galiHeights() {
  const amp = R * 0.1;
  for (let j = 0; j < TZ; j++) {
    for (let i = 0; i < TX; i++) {
      const u = i / (TX - 1),
        v = j / (TZ - 1);
      const ex = u - 0.5 - 0.15 * Math.sin(t * 0.2),
        ez = v - 0.5;
      const er = Math.hypot(ex, ez * 1.6) + 0.05;
      const eddy = (Math.sin(Math.atan2(ez * 1.6, ex) * 2 - t * galiStir * 1.2 + er * 9) * 0.28) / (1 + er * 4);
      let h =
        Math.sin(u * 9 + t * galiStir * 1.3 + v * 3) * 0.32 +
        Math.sin(u * 17 - t * galiStir * 2.1 + v * 7) * 0.2 +
        Math.sin(v * 11 + t * galiStir * 0.9 + u * 4) * 0.22 +
        eddy;
      for (const sw of tyde.swells) {
        const d = sw.ring ? Math.hypot(u - sw.x, (v - 0.5) * 0.6) - sw.t * 0.25 : u - sw.x;
        const w = Math.exp(-d * d * (sw.ring ? 60 : 28));
        h += w * sw.a * 2.2 * Math.exp(-sw.t * 0.35);
      }
      h += galiBreath * 0.7;
      if (ff.on && ff.shape === 'tyde' && FF.g > 0.04) h *= 1 - FF.g * 0.72;
      if (ff.on && ff.shape === 'tyde') {
        const k = FF.k;
        const dz = Math.abs(v - 0.5),
          W0 = 0.055 + 0.1 * k,
          LIP = W0 + 0.075;
        h +=
          dz < W0
            ? -k * 8.4 * Math.cos((dz / W0) * Math.PI * 0.5)
            : dz < LIP
              ? k * 3.1 * Math.sin(((dz - W0) / (LIP - W0)) * Math.PI)
              : k * 0.5 * Math.exp(-(dz - LIP) * 7);
      }
      tyde.h[j * TX + i] = h * amp;
    }
  }
}

function galiFishSwim() {
  // fish: they school, they wander, they turn away from the edges, and a kick startles them
  if (tyde.fish.length && !LY.gfish) {
    for (const f of tyde.fish) f.l -= dt * 0.26;
    tyde.fish = tyde.fish.filter((f) => f.l > 0);
  }
  if (tyde.fish.length && LY.gfish) {
    let su = 0,
      sv = 0,
      sca = 0,
      ssa = 0;
    for (const f of tyde.fish) {
      su += f.u;
      sv += f.v;
      sca += Math.cos(f.ang);
      ssa += Math.sin(f.ang);
    }
    const cu = su / tyde.fish.length,
      cv = sv / tyde.fish.length,
      ca = Math.atan2(ssa, sca);
    const startle = clamp(punch * 2.2, 0, 1),
      focusing = ff.on && ff.shape === 'tyde';
    for (let k = tyde.fish.length - 1; k >= 0; k--) {
      const f = tyde.fish[k];
      f.l -= dt * (focusing ? 0.15 : 0.26);
      if (f.l <= 0) {
        tyde.fish.splice(k, 1);
        continue;
      }
      if (startle > 0.35 && howMany(0.35)) f.dart = Math.max(f.dart, 0.45 + startle * 0.9);
      f.dart = Math.max(0, f.dart - dt * 1.7);
      let turn = (Math.sin(t * 1.9 + f.ph) + Math.sin(t * 0.71 + f.ph * 2.7)) * 0.85;
      turn += Math.sin(ca - f.ang) * (focusing ? 1.5 : 0.8);
      turn += Math.sin(Math.atan2((cv - f.v) * 0.45, cu - f.u) - f.ang) * (focusing ? 0.9 : 0.45);
      if (f.u < 0.15) turn += Math.sin(0 - f.ang) * 3.4;
      if (f.u > 0.85) turn += Math.sin(Math.PI - f.ang) * 3.4;
      if (f.v < 0.17) turn += Math.sin(Math.PI * 0.5 - f.ang) * 3.1;
      if (f.v > 0.95) turn += Math.sin(-Math.PI * 0.5 - f.ang) * 3.1;
      f.ang += turn * dt;
      const sp = f.spd * (1 + f.dart * 1.9) * (1 + Ii * 0.35);
      f.u = clamp(f.u + Math.cos(f.ang) * sp * dt * 0.55, -0.03, 1.03);
      f.v = clamp(f.v + Math.sin(f.ang) * sp * dt * 0.2, 0.11, 0.98);
      const sc = galiDepth(f.v);
      const sx = W / 2 + (f.u - 0.5) * W * lerp(0.55, 1.35, f.v);
      const sy = H * 0.36 + f.v * f.v * H * 0.62 + H * 0.02 * sc + Math.sin(t * 4 + f.ph) * 3;
      const len = lerp(6, 16, f.v) * f.sz,
        dir = Math.cos(f.ang) >= 0 ? 1 : -1;
      const a = Math.min(1, f.l * 2) * 0.45;
      const tilt = Math.sin(f.ang) * len * 0.3 * dir;
      const wag = Math.sin(t * (9 + f.dart * 15) + f.ph) * len * 0.2;
      if (f.lit) {
        x.fillStyle = 'rgba(120,240,255,' + a * 0.35 + ')';
        x.beginPath();
        x.arc(sx, sy, len * 0.7, 0, Math.PI * 2);
        x.fill();
      }
      x.strokeStyle = f.lit ? 'rgba(230,255,255,' + Math.min(1, a * 2) + ')' : 'rgba(180,240,255,' + a + ')';
      x.lineWidth = f.lit ? 1.6 : 1.1;
      const nx = sx + dir * len * 0.5,
        ny = sy + tilt * 0.5,
        tx = sx - dir * len * 0.4,
        ty = sy - tilt * 0.5;
      x.beginPath();
      x.moveTo(nx, ny);
      x.quadraticCurveTo(sx, sy - len * 0.28, tx, ty);
      x.quadraticCurveTo(sx, sy + len * 0.28, nx, ny);
      x.stroke();
      x.beginPath();
      x.moveTo(tx, ty);
      x.lineTo(tx - dir * len * 0.25, ty - len * 0.2 + wag);
      x.lineTo(tx - dir * len * 0.25, ty + len * 0.2 + wag);
      x.closePath();
      x.stroke();
    }
  }
}

// a Focus on her: the band of light where she splits
function galiFocusBand() {
  if (ff.on && ff.shape === 'tyde') {
    const k = FF.k;
    const y0 = H * 0.36 + 0.25 * H * 0.62;
    x.globalCompositeOperation = 'lighter';
    const g2 = x.createLinearGradient(0, y0 - H * 0.06, 0, y0 + H * 0.08);
    g2.addColorStop(0, 'rgba(0,0,0,0)');
    g2.addColorStop(0.5, 'rgba(120,240,255,' + lit(0.28 * k) + ')');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g2;
    x.fillRect(0, y0 - H * 0.06, W, H * 0.14);
    x.globalCompositeOperation = 'source-over';
  }
}

// draws the water: rows, far to near, from just above
function galiRows() {
  if (LY.gwater)
    for (let j = 0; j < TZ; j++) {
      const v = j / (TZ - 1),
        sc = galiDepth(v);
      const y0 = H * 0.36 + v * v * H * 0.62; // perspective rows
      const spread = lerp(0.55, 1.35, v);
      const col = TCOLS[(Math.floor(cshift * 0.6) + j) % TCOLS.length];
      const a = lerp(0.14, 0.95, v) * (0.65 + Ii * 0.35);
      let rc = col,
        ra = a,
        rw = lerp(0.7, 2.0, v);
      if (ff.on && ff.shape === 'tyde') {
        const k = FF.k;
        const dz = Math.abs(v - 0.5),
          W0 = 0.055 + 0.1 * k,
          LIP = W0 + 0.075;
        if (dz < W0 * 0.72) ra = a * (1 - 0.88 * k);
        else if (dz < LIP) {
          rc = [205, 252, 255];
          ra = Math.min(1, a + 0.6 * k);
          rw = rw * (1 + 1.7 * k);
        }
      }
      x.strokeStyle = rgba(rc, ra);
      x.lineWidth = rw;
      x.beginPath();
      for (let i = 0; i < TX; i++) {
        const u = i / (TX - 1);
        const sx = W / 2 + (u - 0.5) * W * spread;
        const sy = y0 - tyde.h[j * TX + i] * sc * 2.2;
        if (i === 0) x.moveTo(sx, sy);
        else x.lineTo(sx, sy);
      }
      x.stroke();
    }
}

function galiFoam() {
  // fizz: bubbles surface on the crests, rise a little, pop
  if (!LY.gfoam) {
    tyde.foam.length = 0;
    tyde.drops.length = 0;
  }
  for (let n = howMany(galiGlint * 4); n > 0; n--) {
    tyde.foam.push({
      u: Math.random(),
      v: 0.3 + Math.random() * 0.7,
      y: 0,
      vy: 12 + Math.random() * 30,
      l: 1,
      r: 0.8 + Math.random() * 1.8,
    });
  }
  for (let k = tyde.foam.length - 1; k >= 0; k--) {
    const f = tyde.foam[k];
    f.l -= dt * lerp(1.4, 1.0, Ii);
    if (f.l <= 0) {
      tyde.foam.splice(k, 1);
      continue;
    }
    f.y += f.vy * dt;
    f.vy *= fade120(0.97);
    const ii = Math.floor(f.u * (TX - 1)),
      jj = Math.floor(f.v * (TZ - 1));
    const sc = galiDepth(f.v);
    const sx = W / 2 + (f.u - 0.5) * W * lerp(0.55, 1.35, f.v);
    const sy = H * 0.36 + f.v * f.v * H * 0.62 - tyde.h[jj * TX + ii] * sc * 2.2 - f.y * sc;
    const rr = f.r * lerp(0.6, 1.8, f.v) * (0.6 + f.l * 0.6);
    const a = f.l * lerp(0.35, 0.95, f.v);
    x.strokeStyle = 'rgba(255,255,255,' + a + ')';
    x.lineWidth = 1;
    x.beginPath();
    x.arc(sx, sy, rr, 0, Math.PI * 2);
    x.stroke();
    x.fillStyle = 'rgba(200,245,255,' + a * 0.35 + ')';
    x.beginPath();
    x.arc(sx, sy, rr * 0.6, 0, Math.PI * 2);
    x.fill();
    if (f.l < 0.15) {
      x.fillStyle = 'rgba(255,255,255,' + f.l * 4 + ')';
      x.beginPath();
      x.arc(sx, sy, rr * 1.6, 0, Math.PI * 2);
      x.fill();
    }
  }
}

function galiDrops() {
  // splash droplets: up, hang, fall, gone
  for (let k = tyde.drops.length - 1; k >= 0; k--) {
    const d = tyde.drops[k];
    d.l -= dt * 0.9;
    d.vy -= 260 * dt;
    d.y += d.vy * dt;
    d.u += d.vu * dt;
    if (d.y < 0 || d.l <= 0) {
      tyde.drops.splice(k, 1);
      if (d.y < 0) tyde.foam.push({ u: d.u, v: d.v, y: 0, vy: 8, l: 0.6, r: 0.8 + Math.random() });
      continue;
    }
    const ii = Math.floor(clamp(d.u, 0, 1) * (TX - 1)),
      jj = Math.floor(clamp(d.v, 0, 1) * (TZ - 1));
    const sc = galiDepth(d.v);
    const sx = W / 2 + (d.u - 0.5) * W * lerp(0.55, 1.35, d.v);
    const sy = H * 0.36 + d.v * d.v * H * 0.62 - tyde.h[jj * TX + ii] * sc * 2.2 - d.y * sc;
    x.fillStyle = 'rgba(225,250,255,' + 0.85 * d.l + ')';
    x.beginPath();
    x.arc(sx, sy, lerp(0.8, 2.0, d.v), 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = 'rgba(225,250,255,' + 0.35 * d.l + ')';
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(sx, sy);
    x.lineTo(sx - d.vu * W * 0.02, sy + d.vy * 0.03);
    x.stroke();
  }
}

function galiGlints() {
  // glints: light on the crests, brighter near
  for (let n = LY.glints ? howMany(galiGlint * 3) : 0; n > 0; n--) {
    tyde.glints.push({ i: Math.floor(Math.random() * TX), j: Math.floor(Math.random() * TZ), l: 1 });
  }
  for (let k = tyde.glints.length - 1; k >= 0; k--) {
    const gl = tyde.glints[k];
    gl.l -= dt * 2.2;
    if (gl.l <= 0) {
      tyde.glints.splice(k, 1);
      continue;
    }
    const v = gl.j / (TZ - 1),
      u = gl.i / (TX - 1);
    const sx = W / 2 + (u - 0.5) * W * lerp(0.55, 1.35, v);
    const sy = H * 0.36 + v * v * H * 0.62 - tyde.h[gl.j * TX + gl.i] * galiDepth(v) * 2.2;
    x.fillStyle = 'rgba(255,255,255,' + gl.l * lerp(0.25, 0.95, v) + ')';
    x.beginPath();
    x.arc(sx, sy, lerp(0.8, 2.6, v) * (0.5 + gl.l), 0, Math.PI * 2);
    x.fill();
  }
}

function galiNearShadow() {
  // near shadow: the water closest to you is the darkest and sharpest
  x.globalCompositeOperation = 'source-over';
  const vg = x.createLinearGradient(0, H * 0.8, 0, H);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  x.fillStyle = vg;
  x.fillRect(0, 0, W, H);
}
