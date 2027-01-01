/* ======================================================================
   AY-VEE · PELVY
   the companion: the Echo layer

   CONTENTS
     · the water: what she just did, a beat late
     · the motes; where he is heading; throwing and catching Echoes
     · the lantern, his trail and his colours
     · his place inside each embodiment on Focus, and giving
     · one frame (pelvyFrame)
   ====================================================================== */

/* ================= PELVY =================
   The companion from 13 Sept. α1.3.2 (22 Nov 2026): he read as glitch dust, because he was a copy of the
   whole stage shrunk to a quarter and stretched back up near the floor, floor lines and all (that copy
   was also what doubled the floor lines on a beat). Now he has two parts, both kept:
     the lantern   a small being of focused light by the embodiment's side. Echo motes drift from her into
                   him while the song plays; his three rings are his stacks. Full, he trembles (anticipation,
                   not distress). On F he rises into her, gives it all back, and drops back to her side.
     the water     under her he gives back what she just did, a beat late (the measured bass pulse, or half
                   a second): her own reflection on a dark floor, sharp, with a ripple the deepest bass
                   (20-60 Hz, the part you feel) pushes wider. Only her is caught, never the room, so nothing
                   of the floor is doubled. On three stacks he gives his echo twice: a second, lower return. */
const PV = {
  hop: 0,
  hopT: 2,
  charge: 0,
  pool: [],
  buf: [],
  w: 0,
  h: 0,
  scratch: null,
  sx: null,
  fullT: 0,
  rise: 0,
  motes: [],
  lx: 0,
  ly: 0,
  moteAcc: 0,
  chase: [],
  roam: null,
  roamT: 0,
  trail: [],
  lastThrow: 0,
};
const PV_CATCH = 1.7; // the box caught around her, in R either side of her middle
// where the embodiment on the stage stands this frame
function pelvyHost() {
  return shape === 'bode' ? [bx, by] : [cx, cy];
}
/* catches her (a box around her, not the whole stage) into a small buffer. α1.5.2: he keeps them by age. he used to
   keep the last 40, and at 120 frames a second 40 catches are 0.67 s, while on a slow song he looks 0.8 s back or
   more: there was nothing that old, so her reflection was never there (AV2). */
const PV_KEEP = 1.2, // seconds of her he remembers (he never looks further back than 1.13 s)
  PV_EVERY = 1 / 80; // and never more than about 75 catches a second, however fast the screen is
function pelvyGrab() {
  const hb = pelvyHost(),
    half = R * PV_CATCH;
  const w = Math.max(96, Math.round(half * 2 * 0.75)),
    h = w;
  if (w !== PV.w || h !== PV.h) {
    PV.w = w;
    PV.h = h;
    PV.pool = [];
    PV.buf = [];
    PV.scratch = document.createElement('canvas');
    PV.scratch.width = w;
    PV.scratch.height = h;
    PV.sx = PV.scratch.getContext('2d');
  }
  const now = performance.now() / 1000;
  while (PV.buf.length && now - PV.buf[0].t > PV_KEEP) PV.pool.push(PV.buf.shift().cv);
  let cv = PV.pool.pop() || null;
  if (!cv) {
    cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
  }
  const g = cv.getContext('2d');
  g.globalCompositeOperation = 'copy';
  g.drawImage(c, (hb[0] - half) * DPR, (hb[1] - half) * DPR, half * 2 * DPR, half * 2 * DPR, 0, 0, w, h);
  PV.buf.push({ cv: cv, t: now, x: hb[0], y: hb[1] });
  PV.caughtAt = now;
}
// the water: lays a catch back under her, mirrored at her floor, fading downward, rippling with the bass
function pelvyWater(pick, alpha, squash, wide, drop, now) {
  const half = R * PV_CATCH,
    w = PV.w,
    h = PV.h,
    g = PV.sx;
  const floorY = pick.y + R * 1.12 + drop; // where she meets the floor
  // in the catch, the row that sits on the floor line
  const fr = clamp((R * 1.12) / (half * 2) + 0.5, 0, 1);
  g.globalCompositeOperation = 'copy';
  g.drawImage(pick.cv, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  const fade = g.createLinearGradient(0, 0, 0, h);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(Math.max(0, fr - 0.55), 'rgba(0,0,0,0.15)');
  fade.addColorStop(fr, 'rgba(0,0,0,1)');
  fade.addColorStop(Math.min(1, fr + 0.01), 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'source-over';
  const dw = half * 2 * wide,
    x0 = pick.x - dw / 2;
  ex.save();
  ex.beginPath();
  ex.rect(0, floorY, W, H - floorY);
  ex.clip();
  ex.globalCompositeOperation = 'lighter';
  ex.imageSmoothingEnabled = true;
  // drawn in thin strips, each pushed a little sideways: the ripple. deeper bass, wider ripple.
  const strips = 22,
    amp = R * (0.012 + sub * 0.05);
  for (let i = 0; i < strips; i++) {
    const s0 = (fr * h * i) / strips,
      s1 = (fr * h * (i + 1)) / strips;
    const depthK = 1 - i / strips; // 1 far from the floor line (deep in the water), 0 at the contact
    const off = Math.sin(i * 0.9 + now * 3.1) * amp * (0.3 + depthK);
    // a source row at s maps to floorY + (floor row - s) * squash, in screen px
    const yA = floorY + ((fr * h - s1) / h) * half * 2 * squash,
      yB = floorY + ((fr * h - s0) / h) * half * 2 * squash;
    ex.globalAlpha = Math.min(1, alpha);
    ex.save();
    ex.translate(0, yA + yB);
    ex.scale(1, -1);
    ex.drawImage(PV.scratch, 0, s0, w, s1 - s0, x0 + off, yA, dw, yB - yA);
    ex.restore();
  }
  ex.restore();
  ex.globalAlpha = 1;
  return floorY;
}
// the motes: echoes drifting from her edge (hb: where she stands) into him (lx, ly) while she is heard
function pelvyMotes(dt, hostFF, hb, lx, ly, k) {
  // the motes: echoes drifting from her edge into him while she is heard
  if (listening && !hostFF) {
    PV.moteAcc += dt * (2 + sub * 10 + vox * 4);
    while (PV.moteAcc >= 1 && PV.motes.length < 40) {
      PV.moteAcc -= 1;
      const a = Math.random() * Math.PI * 2;
      PV.motes.push({
        x: hb[0] + Math.cos(a) * R * 0.9,
        y: hb[1] + Math.sin(a) * R * 1.05,
        q: 0,
        sp: 0.5 + Math.random() * 0.5,
        arc: (Math.random() - 0.5) * R * 0.8,
      });
    }
    if (PV.moteAcc > 1) PV.moteAcc = 1;
  }
  ex.globalCompositeOperation = 'lighter';
  for (let i = PV.motes.length - 1; i >= 0; i--) {
    const m = PV.motes[i];
    m.q += dt * m.sp;
    if (m.q >= 1) {
      PV.motes.splice(i, 1);
      continue;
    }
    const e = smooth01(m.q),
      mx = lerp(m.x, lx, e) + Math.sin(m.q * Math.PI) * m.arc * 0.4,
      my = lerp(m.y, ly, e) - Math.sin(m.q * Math.PI) * m.arc;
    ex.fillStyle = 'rgba(200,236,255,' + (0.85 * Math.sin(m.q * Math.PI)).toFixed(3) + ')';
    ex.beginPath();
    ex.arc(mx, my, 0.9 * k, 0, 2 * Math.PI); // round: in her dark room a square shows
    ex.fill();
  }
}
/* where he is heading: the nearest Echo still in the air, or a lazy point somewhere in the room.
   returns true while he is chasing. */
function pelvyAim(dt, hb) {
  let best = null,
    bd = 1e9;
  for (const m of PV.chase) {
    const d = Math.hypot(m.x - PV.lx, m.y - PV.ly);
    if (d < bd) {
      bd = d;
      best = m;
    }
  }
  if (best) {
    PV.roamX = best.x;
    PV.roamY = best.y;
    return true;
  }
  PV.roamT -= dt;
  if (PV.roamT <= 0 || PV.roamX == null) {
    PV.roamT = 4 + Math.random() * 4;
    let rx = W * (0.1 + Math.random() * 0.8),
      ry = H * (0.16 + Math.random() * 0.52);
    const dx = rx - hb[0],
      dy = ry - hb[1],
      d = Math.hypot(dx, dy);
    if (d < R * 1.3) {
      rx = hb[0] + (dx / (d || 1)) * R * 1.4;
      ry = hb[1] + (dy / (d || 1)) * R * 1.4;
    }
    PV.roamX = rx;
    PV.roamY = ry;
  }
  return false;
}
// her bursts throw an Echo his way now and then (at most one every three seconds); it flies out and fades
function pelvyThrow(p) {
  if (!LY.pelvy || ff.on) return;
  const now = performance.now() / 1000;
  if (now - PV.lastThrow < AV.PELVY.throwEvery) return;
  PV.lastThrow = now;
  const hb = pelvyHost(),
    a = Math.random() * Math.PI * 2,
    v = R * (1.6 + p * 1.4);
  PV.chase.push({
    x: hb[0] + Math.cos(a) * R * 0.6,
    y: hb[1] + Math.sin(a) * R * 0.5,
    vx: Math.cos(a) * v,
    vy: Math.sin(a) * v * 0.6,
    life: AV.PELVY.echoLife,
  });
}
// the Echoes in the air: they slow, fade, and are caught when he reaches them
function pelvyCatch(k) {
  const dt2 = Math.min(0.05, dt);
  for (let i = PV.chase.length - 1; i >= 0; i--) {
    const m = PV.chase[i];
    m.x += m.vx * dt2;
    m.y += m.vy * dt2;
    m.vx *= 1 - dt2 * 1.8;
    m.vy *= 1 - dt2 * 1.8;
    m.life -= dt2;
    if (Math.hypot(m.x - PV.lx, m.y - PV.ly) < 20 * k) {
      PV.chase.splice(i, 1);
      you.caught = (you.caught || 0) + 1;
      earn(AV.PELVY.catchWorth);
      continue;
    }
    if (m.life <= 0) {
      PV.chase.splice(i, 1);
      continue;
    }
    const al = clamp(m.life / 0.6, 0, 1);
    const g = ex.createRadialGradient(m.x, m.y, 0, m.x, m.y, 7 * k);
    g.addColorStop(0, 'rgba(255,248,224,' + (0.95 * al).toFixed(2) + ')');
    g.addColorStop(0.4, 'rgba(255,214,120,' + (0.4 * al).toFixed(2) + ')');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ex.fillStyle = g;
    ex.beginPath();
    ex.arc(m.x, m.y, 7 * k, 0, Math.PI * 2);
    ex.fill();
  }
}
/* when he moves fast (a dart, the rush on Focus) he leaves a lit streak behind him.
   α1.5a (Nate saw a long straight line behind him): the trail kept twelve frames, not a time, so on a slow frame
   it reached back seconds and drew his whole path as long straight chords, in a fixed lime. It now keeps its time
   (statute, frames 8): a quarter of a second of his path, in his own colour, judged by speed per second; a jump
   (a re-seat, the stage changing size) clears it instead of being drawn as a line. */
const PV_TRAIL = { keep: 0.25, slow: 240, full: 1800, jump: 1.2 };
function pelvyTrail(ox, oy, k, now, col) {
  if (Math.hypot(PV.lx - ox, PV.ly - oy) > R * PV_TRAIL.jump) PV.trail.length = 0;
  PV.trail.push([PV.lx, PV.ly, now]);
  while (PV.trail.length && now - PV.trail[0][2] > PV_TRAIL.keep) PV.trail.shift();
  if (lessMotionStage()) return;
  const cs = col.join(',');
  for (let i = 1; i < PV.trail.length; i++) {
    const [x0, y0, t0] = PV.trail[i - 1],
      [x1, y1, t1] = PV.trail[i];
    const speed = Math.hypot(x1 - x0, y1 - y0) / Math.max(t1 - t0, 1 / 240);
    if (speed < PV_TRAIL.slow * k) continue;
    const fade = clamp(1 - (now - t1) / PV_TRAIL.keep, 0, 1);
    ex.strokeStyle = 'rgba(' + cs + ',' + (fade * clamp(speed / (PV_TRAIL.full * k), 0, 0.8)).toFixed(2) + ')';
    ex.lineWidth = Math.max(1, fade * 4 * k);
    ex.lineCap = 'round';
    ex.beginPath();
    ex.moveTo(x0, y0);
    ex.lineTo(x1, y1);
    ex.stroke();
  }
}
const lessMotionStage = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* α1.5 · They Come Alive: Pelvy's colours, as he fills. calm at empty (the lamp), then more and more of
   whoever is on the stage, so diving inside her on Focus reads as coming home (Nate's pick, 23 Nov). */
const PV_HOST = {};
for (const e of AV.EMB) if (e.color) PV_HOST[e.id] = hexRgb(e.color);
function pelvyCol(fill) {
  const h = PV_HOST[shape] || PV_HOST.bode,
    l = [182, 255, 60];
  return [0, 1, 2].map((i) => Math.round(lerp(l[i], h[i], fill)));
}
/* where Pelvy goes in a Focus: inside the one on the stage, in the way she is made.
     Bod-e    her core: he dives in and stays, and the release pours out through him
     Gali     not yet: hers is rethought with her redesign (1.6)
     Hingez   the gap the frame barely keeps shut
     Wren     he joins her for a second (wherever she is), then she cascades: Wren all around */
function pelvyInside(hb) {
  if (shape === 'cyn') {
    const q = cynProj(cyn.x, cyn.y + 0.04, cyn.z);
    return [q[0], q[1]];
  }
  return hb;
}
/* how he moves when he is not in a Focus. α1.5: the tremble is gone (it read as nerves). He fills with
   excitement instead: the fuller he is, the faster and bouncier he goes, and at three stacks he can't help
   himself and hops toward her and back, as if asking: PLEASE PLEASE PLEASE. */
function pelvyRoam(hb, now, k, near, fill) {
  const pull = (near ? 0.1 : 0.03) * (1 + fill * 2.5);
  PV.lx += (PV.roamX - PV.lx) * ease(pull);
  // α1.5.2: his bob, per second
  PV.ly += (PV.roamY - PV.ly) * ease(pull) + Math.sin(now * (1.3 + fill * 4)) * (0.25 + fill * 1.6) * k * dt * SEEN_AT;
  if (you.charges >= 3) {
    PV.hopT -= dt;
    if (PV.hopT <= 0) {
      PV.hop = 1;
      PV.hopT = 1.8 + Math.random() * 0.8;
    }
  }
  PV.hop = Math.max(0, (PV.hop || 0) - dt / 0.7);
  return PV.hop > 0 ? Math.sin((1 - PV.hop) * Math.PI) * 0.35 : 0;
}
// the lantern: a small focused light with a readable core, three thin rings (his stacks), the motes he gathers
function pelvyLantern(dt, hostFF, floorY, now) {
  const hb = pelvyHost(),
    k = R / 85;
  const fill = clamp((you.charges + you.echo / ECHO_MAX) / AV.PELVY.maxStacks, 0, 1);
  const near = pelvyAim(dt, hb);
  if (!PV.lx) {
    PV.lx = hb[0] + R * 1.5;
    PV.ly = hb[1] + R * 0.45;
  }
  const ox = PV.lx,
    oy = PV.ly;
  let hop = 0;
  /* α1.5, his Focus: he charges up (the only time he is ever still), rushes in, and stays inside her,
     giving out the Focused Frequency for as long as it lasts. it ends: he drifts out, calm again. */
  // Gali keeps α1.4's Focus with him (he rushes in and back out) until her redesign: hers is rethought in 1.6
  const inFocus = hostFF; // motes stop in any Focus, as in α1.4
  // the standing Bod-e and Gali: he goes in and stays, and they draw him from in there
  const inGali = shape === 'tyde' && cardStands('tyde'),
    drawnIn = inGali || (shape === 'bode' && cardStands('bode'));
  if (shape === 'tyde' && !inGali && hostFF && ff.t > 0.5) hostFF = false;
  const charging = hostFF && ff.t < 0.35;
  if (charging) PV.charge = Math.min(1, (PV.charge || 0) + dt / 0.35);
  else if (hostFF) {
    const [ix, iy] = pelvyInside(hb);
    const wrenGone = shape === 'cyn' && ff.t > 1.4;
    PV.lx += (ix - PV.lx) * ease(wrenGone ? 0.5 : 0.24);
    PV.ly += (iy - PV.ly) * ease(wrenGone ? 0.5 : 0.24);
  } else {
    PV.charge = Math.max(0, (PV.charge || 0) - dt * 1.5);
    hop = pelvyRoam(hb, now, k, near, fill);
  }
  pelvyCatch(k);
  pelvyTrail(ox, oy, k, now, pelvyCol(hostFF ? 1 : fill));
  const lx = PV.lx + (hb[0] - PV.lx) * hop,
    ly = PV.ly + (hb[1] - PV.ly) * hop;
  pelvyMotes(dt, inFocus, hb, lx, ly, k);
  if (hostFF && !drawnIn && !charging && !(shape === 'cyn' && ff.t > 1.4)) pelvyGiving(lx, ly, k, now);
  // inside Wren he is gone into her cascade; inside Gali he is under the water (dimmer, through it)
  const seen =
    hostFF && drawnIn
      ? 1 - (inGali ? gbPelvy().is : BD.pelvy || 0)
      : hostFF && shape === 'cyn'
        ? clamp(1 - (ff.t - 1.2) / 0.3, 0, 1) + clamp((ff.t - ff.dur + 2) / 1.5, 0, 1)
        : 1;
  const under = 1;
  if (seen <= 0.01) return;
  const col = pelvyCol(hostFF ? 1 : fill);
  const lift = 1 + PV.rise * 0.8 + PV.fullT * 0.3 + fill * 0.25 + (PV.charge || 0) * 0.6;
  // the shine (baby blue) around a core in his colour: two layers, never white
  const hr = 22 * k * lift;
  const gl = ex.createRadialGradient(lx, ly, 0, lx, ly, hr);
  const cs = col.join(',');
  gl.addColorStop(0, 'rgba(' + col.map((v) => Math.round(v + (255 - v) * 0.55)).join(',') + ',' + (0.95 * seen * under).toFixed(3) + ')');
  gl.addColorStop(0.12, 'rgba(' + cs + ',' + (0.6 * seen * under).toFixed(3) + ')');
  gl.addColorStop(0.35, 'rgba(143,214,255,' + (0.16 * seen * under).toFixed(3) + ')');
  gl.addColorStop(1, 'rgba(143,214,255,0)');
  ex.fillStyle = gl;
  ex.beginPath();
  ex.arc(lx, ly, hr, 0, Math.PI * 2);
  ex.fill();
  // his three rings: a stack held lights its ring, in his colour
  for (let i = 0; i < 3; i++) {
    const held = i < you.charges,
      rr = (9 + i * 4.5) * k * lift,
      tilt = now * (0.5 + i * 0.17) * (1 + fill * 1.5) + i * 2.1;
    ex.lineWidth = Math.max(0.6, 0.9 * k);
    ex.strokeStyle = held ? 'rgba(' + cs + ',' + (0.85 * seen).toFixed(2) + ')' : 'rgba(143,214,255,' + (0.22 * seen).toFixed(2) + ')';
    ex.beginPath();
    ex.ellipse(lx, ly, rr, rr * 0.34, tilt, 0, Math.PI * 2);
    ex.stroke();
    if (held) {
      ex.lineWidth = Math.max(1.4, 2.6 * k);
      ex.strokeStyle = 'rgba(143,214,255,' + (0.18 * seen).toFixed(2) + ')';
      ex.stroke();
    }
  }
  // his glint on the water
  if (floorY && ly < floorY) {
    const gy = floorY + (floorY - ly) * 0.45;
    const gg = ex.createRadialGradient(lx, gy, 0, lx, gy, 8 * k);
    gg.addColorStop(0, 'rgba(' + cs + ',0.28)');
    gg.addColorStop(1, 'rgba(143,214,255,0)');
    ex.fillStyle = gg;
    ex.beginPath();
    ex.ellipse(lx, gy, 8 * k, 3 * k, 0, 0, Math.PI * 2);
    ex.fill();
  }
}
/* α1.5: the Focused Frequency coming out of him. rings leave him one after another, and every stack spent
   makes it harder: one stack, a clean pulse; two, a stronger wave, faster; three, him blazing, with a
   still beam of light along every ring. On Gali the rings lie flat like ripples on her surface; in
   Hingez they stand tall and thin, the shape of the gap. */
function pelvyGiving(lx, ly, k, now) {
  const lv = ff.level || 1,
    col = pelvyCol(1).join(','),
    every = [0, 1.4, 0.9, 0.6][lv],
    reach = R * [0, 1.6, 2.4, 3.4][lv],
    squash = shape === 'tyde' ? 0.28 : shape === 'hinge' ? 2.4 : 1;
  const end = clamp((ff.dur - ff.t) / 2, 0, 1);
  ex.globalCompositeOperation = 'lighter';
  const n0 = Math.floor(ff.t / every);
  for (let i = 0; i < 6; i++) {
    const q = (ff.t - (n0 - i) * every) / 2.2; // each ring lives 2.2 s
    if (n0 - i < 0 || q < 0 || q > 1) continue;
    const r = 12 * k + q * reach,
      a = (1 - q) * (0.18 + lv * 0.07) * end;
    ex.lineWidth = Math.max(1, (1 + lv) * k * (1 - q * 0.5));
    ex.strokeStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
    ex.beginPath();
    if (squash >= 1) ex.ellipse(lx, ly, r / squash, r, 0, 0, Math.PI * 2);
    else ex.ellipse(lx, ly, r, r * squash, 0, 0, Math.PI * 2);
    ex.stroke();
  }
  // his heart, bigger while he gives: a core in his colour with the blue shine, wider at every stack
  const hr = R * (0.18 + lv * 0.08) * end * (1 + 0.08 * Math.sin(now * 6));
  const g = ex.createRadialGradient(lx, ly, 0, lx, ly, hr);
  g.addColorStop(0, 'rgba(' + col + ',' + (0.3 + lv * 0.08).toFixed(2) + ')');
  g.addColorStop(0.3, 'rgba(143,214,255,' + (0.08 + lv * 0.03).toFixed(2) + ')');
  g.addColorStop(1, 'rgba(143,214,255,0)');
  ex.fillStyle = g;
  ex.beginPath();
  ex.arc(lx, ly, hr, 0, Math.PI * 2);
  ex.fill();
  if (lv >= 3 && shape !== 'cyn') {
    // three: beams out of him, slow-turning, focused (a thin sliver each, never a wash)
    for (let j = 0; j < 6; j++) {
      const a = now * 0.25 + (j * Math.PI) / 3,
        L = reach * 0.8;
      ex.fillStyle = 'rgba(' + col + ',' + (0.12 * end).toFixed(3) + ')';
      ex.beginPath();
      ex.moveTo(lx, ly);
      ex.lineTo(lx + Math.cos(a - 0.006) * L, ly + Math.sin(a - 0.006) * L * (squash < 1 ? squash : 1));
      ex.lineTo(lx + Math.cos(a + 0.006) * L, ly + Math.sin(a + 0.006) * L * (squash < 1 ? squash : 1));
      ex.closePath();
      ex.fill();
    }
  }
  ex.globalCompositeOperation = 'source-over';
}
// Pelvy, one frame: the water a beat late, then the lantern, on his own layer
function pelvyFrame(dt) {
  const full = you.charges >= 3 && !ff.on;
  PV.fullT = full ? Math.min(PV.fullT + dt / 25, 1) : Math.max(0, PV.fullT - dt * 2);
  const pl = document.getElementById('pelvy');
  if (pl) pl.classList.toggle('full', full);
  ex.clearRect(0, 0, ec.width, ec.height); /* his layer starts clean every frame: nothing of him piles up */
  if (!LY.pelvy) {
    PV.buf.length = 0;
    PV.motes.length = 0;
    return;
  }
  const now = performance.now() / 1000;
  const hostFF = ff.on && ff.shape === shape;
  // α1.5: on F he goes inside her and stays for the whole Focus (he used to drop back out after a second)
  PV.rise += ((hostFF && (shape !== 'tyde' || cardStands('tyde') || ff.t < 0.5) ? 1 : 0) - PV.rise) * ease(0.12);
  const late = clamp(pulseLive() ? pulsePeriod * (pulsePeriod < 0.33 ? 2 : 1) : 0.5, 0.3, 0.9) * (1 + sub * 0.25);
  let pick = null;
  for (let i = PV.buf.length - 1; i >= 0; i--) {
    if (PV.buf[i].t <= now - late) {
      pick = PV.buf[i];
      break;
    }
  }
  /* α1.3: he gives it back a beat late, so catching every second frame loses nothing */
  if ((PV.tick = (PV.tick | 0) + 1) & 1 && !(now - PV.caughtAt < PV_EVERY)) pelvyGrab();
  let floorY = 0;
  if (pick && !cardStands(shape)) {
    // (a standing body has a real lit floor of its own: his copy of it would carry that floor along)
    const wide = hostFF ? 1 + Math.min(1, FF.b + FF.w) * 0.6 : 1;
    const alpha = clamp((hostFF ? 0.42 : 0.34) * (0.8 + sub * 0.5), 0, 0.6);
    floorY = pelvyWater(pick, alpha, 0.5 + sub * 0.12, wide, sub * R * 0.04, now);
    /* α1.3.1, three stacks: he gives his echo twice. one more return, lower and wider still. */
    if (hostFF && ff.level >= 3) pelvyWater(pick, alpha * 0.45 * Math.min(1, FF.b + FF.w), 0.75, wide * 1.3, R * 0.22, now + 0.7);
  }
  pelvyLantern(dt, hostFF, floorY, now);
  ex.globalAlpha = 1;
  ex.globalCompositeOperation = 'source-over';
}
