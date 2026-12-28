/* ======================================================================
   AY-VEE · HINGEZ
   the slab, the hinges, the strings (internal id: hinge)

   CONTENTS
     · the slab: its nine pieces and how they are dressed
     · the steps of one frame (renderHinge): swing, room, light inside, slabs, strings, motes
     · a tap on a piece
   ====================================================================== */

/* ================= HINGEZ =================
   A slab of something old and wrong (dark glass, veins of dull metal, cracked and
   fused) split into nine pieces around a fixed spine: three wings each side hinged on
   the spine's edges like doors, a cap on top and a base below hinged like lids. There
   are no pins. Each hinge is a string of frequency laced along its seam, and it is the
   only thing holding that piece on. The low hinges listen to the bass, the middle to
   the voice and the synths, the top to the highs. A hit shakes a string wider and the
   piece swings open a few degrees; too loud and the string loses its tune, the piece
   hangs open, then it re-tunes, pulls taut and snaps back with a flash along the seam.
   Behind him there is a light, and it only gets out through the gaps. */
const HZ = {
  s: null,
  motes: [],
  quiet: 0,
  creak: null,
  creakCool: 0,
  eng: 0,
  engHold: 0,
  sway: 0,
  last: 0,
};
const HB_COL = [
  [255, 59, 59],
  [255, 138, 31],
  [60, 255, 110],
  [180, 92, 255],
];
// a small random-number maker that always gives the same numbers (so he is built the same every time)
function hzSeed(n) {
  let v = n * 9301 + 49297;
  return () => {
    v = (v * 9301 + 49297) % 233280;
    return v / 233280;
  };
}
// builds him, once: the nine pieces, then what is inside each piece
function hzInit() {
  const r = hzSeed(7);
  const S = hzShapes(r);
  for (const sl of S) hzDress(sl, r);
  HZ.s = S;
}
// the nine pieces: the spine, three wings each side, the cap and the base
function hzShapes(r) {
  const S = [];
  // local slab geometry in panel units. u runs away from the hinge, v along it.
  const chip = (pts) => pts.map((q) => [q[0], q[1]]);
  const wing = (side, y0, y1, band, id) => {
    const u1 = 0.44 + r() * 0.05,
      pts = [
        [0, y0],
        [u1 - 0.02 * r(), y0 + (y1 - y0) * 0.05],
        [u1, (y0 + y1) / 2 + (r() - 0.5) * 0.04],
        [u1 - 0.03 * r(), y1 - (y1 - y0) * 0.04],
        [0, y1],
      ];
    return { id, kind: 'wing', side, ax: 0.18 * side, y0, y1, band, pts: chip(pts) };
  };
  S.push({
    id: 'spine',
    kind: 'spine',
    pts: [
      [-0.18, -0.8],
      [0.18, -0.8],
      [0.18, 0.8],
      [-0.18, 0.8],
    ],
  });
  S.push(wing(-1, 0.28, 0.8, 3, 'L1'), wing(-1, -0.26, 0.28, 2, 'L2'), wing(-1, -0.8, -0.26, 0, 'L3'));
  S.push(wing(1, 0.28, 0.8, 3, 'R1'), wing(1, -0.26, 0.28, 1, 'R2'), wing(1, -0.8, -0.26, 0, 'R3'));
  S.push({
    id: 'cap',
    kind: 'lid',
    dir: 1,
    ay: 0.8,
    band: 3,
    pts: [
      [-0.6, 0],
      [0.6, 0],
      [0.55, 0.2],
      [0.12, 0.24],
      [-0.5, 0.21],
    ],
  });
  S.push({
    id: 'base',
    kind: 'lid',
    dir: -1,
    ay: -0.8,
    band: 0,
    pts: [
      [-0.62, 0],
      [0.62, 0],
      [0.58, 0.22],
      [-0.1, 0.25],
      [-0.6, 0.2],
    ],
  });
  return S;
}
// one piece: its resting state, its string, its veins and its crack
function hzDress(sl, r) {
  sl.th = 0;
  sl.tv = 0;
  sl.snap = 0;
  sl.flash = 0;
  sl.chaos = 0;
  sl.ph = r() * 6;
  sl.n = sl.band === 0 ? 1 : sl.band === 3 ? 4 : 2 + (sl.band === 1 ? 1 : 0);
  // the hinge that never lets go: top right. it looks like every other hinge.
  sl.hold = sl.id === 'R1';
  // veins: dull metal wandering through the glass; a fused crack or two
  sl.veins = [];
  const b = hzBox(sl);
  for (let k = 0; k < 3; k++) {
    let px = lerp(b[0], b[2], r()),
      py = lerp(b[1], b[3], r());
    const L = [[px, py]];
    for (let m = 0; m < 7; m++) {
      px += (r() - 0.5) * 0.14;
      py += (r() - 0.5) * 0.14;
      L.push([px, py]);
    }
    sl.veins.push(L);
  }
  sl.crack = [];
  {
    let px = lerp(b[0], b[2], r()),
      py = b[1];
    for (let m = 0; m < 6; m++) {
      px += (r() - 0.5) * 0.08;
      py += (b[3] - b[1]) / 5;
      sl.crack.push([px, py]);
    }
  }
}
// the box a piece fits in (at rest)
function hzBox(sl) {
  let a = 1e9,
    b = 1e9,
    c2 = -1e9,
    d = -1e9;
  for (const q of sl.pts) {
    const [px, py] = hzLocal(sl, q);
    a = Math.min(a, px);
    b = Math.min(b, py);
    c2 = Math.max(c2, px);
    d = Math.max(d, py);
  }
  return [a, b, c2, d];
}
// a local point of a slab (at rest) in panel coordinates
function hzLocal(sl, q) {
  if (sl.kind === 'wing') return [sl.ax + sl.side * q[0], q[1]];
  if (sl.kind === 'lid') return [q[0], sl.ay + sl.dir * q[1]];
  return q;
}
// the same point with the slab swung open by th and slid off its seam by gap
function hzWorld(sl, q) {
  const th = sl.th,
    g = Math.abs(th) * 0.09;
  if (sl.kind === 'wing') {
    const u = q[0];
    return [sl.ax + sl.side * (g + u * Math.cos(th)), q[1], -u * Math.sin(th)];
  }
  if (sl.kind === 'lid') {
    const v = q[1];
    return [q[0], sl.ay + sl.dir * (g + v * Math.cos(th)), -v * Math.sin(th)];
  }
  return [q[0], q[1], 0];
}
// puts a point of him on the screen (he sways a little around the up axis)
function hzProj(wx, wy, wz, S0, cxh, cyh) {
  const cy1 = Math.cos(HZ.sway),
    sy1 = Math.sin(HZ.sway);
  const X = wx * cy1 + wz * sy1,
    Z = -wx * sy1 + wz * cy1;
  const k = 3.2 / (Z + 3.2);
  return [cxh + X * S0 * k, cyh - wy * S0 * k, Z];
}
// a kick: one hinge is shaken
function hzKick(sl, v) {
  if (sl.hold) return;
  sl.tv += v;
  sl.chaos = Math.max(sl.chaos, 0.3);
}

// ---- Hingez, one frame: the steps, in the order they are drawn ----

// shared between his steps, set fresh every frame
//   S: his pieces.  S0: his size on screen.  cxh, cyh: his centre.  hzFF: is a Focus running on him.
//   hzOpen: how far open he is, all hinges together.  drawn: his pieces, sorted far to near.
let S, S0, cxh, cyh, hzFF, hzOpen, drawn;

// Hingez, one frame, start to end
function renderHinge() {
  hingeFrameSetup();
  hingeIdleAndCreak();
  hingeSwing();
  hingeRoom();
  hingeInsideLight();
  hingeSortSlabs();
  hingeSlabs();
  hingeStrings();
  hingeFocusMotes();
  hingeMotes();
  hingeEngraving();
  hingeVignette();
}

// builds him if he is not built yet, and sets his size, his centre and his sway
function hingeFrameSetup() {
  if (!HZ.s) hzInit();
  ((S = HZ.s), (S0 = Math.min(W, H) * 0.4), (cxh = cx), (cyh = H * 0.47));
  HZ.sway = Math.sin(t * 0.13) * 0.32 + Math.sin(t * 0.047) * 0.1;
  hzFF = ff.on && ff.shape === 'hinge';
}

function hingeIdleAndCreak() {
  // idle tapping when nothing is listening
  if (!listening || mood > 0) {
    nextBurst -= dt;
    if (nextBurst <= 0) {
      const sl = S[1 + Math.floor(Math.random() * 8)];
      hzKick(sl, 2.4 + Ii * 3);
      nextBurst = lerp(2.6, 0.9, Ii) + Math.random();
    }
  }
  // the quiet: closed, far too calm. then one hinge creaks open on its own.
  HZ.quiet = I < 0.08 ? HZ.quiet + dt : 0;
  HZ.creakCool -= dt;
  if (HZ.quiet > 12 && !HZ.creak && HZ.creakCool <= 0) {
    const c2 = S.filter((q) => q.kind !== 'spine' && !q.hold);
    HZ.creak = { sl: c2[Math.floor(Math.random() * c2.length)], t: 0 };
    HZ.creakCool = 22;
  }
}

// every hinge: how far its sound wants it open, and the spring that moves it there
function hingeSwing() {
  hzOpen = 0;
  for (const sl of S) {
    if (sl.kind === 'spine') continue;
    const b = sl.band,
      lv = listening ? lvl[b] : Ii * 0.5;
    let target = Math.pow(lv, 1.6) * 0.34 + Ii * Ii * 0.2;
    if (HZ.creak && HZ.creak.sl === sl) target = Math.max(target, 0.16 * Math.sin(Math.min(1, HZ.creak.t / 3) * Math.PI));
    // too loud: the string loses its tune and the piece hangs open
    sl.cool = (sl.cool || 0) - dt;
    if (listening && lv > 0.93 && I > 0.7 && sl.snap <= 0 && sl.cool <= 0 && Math.random() < dt * 0.5) {
      sl.snap = 0.35 + Math.random() * 0.3;
      sl.chaos = 1;
      sl.cool = 3 + Math.random() * 3;
    }
    if (sl.snap > 0) {
      sl.snap -= dt;
      target = 1.15;
      if (sl.snap <= 0) {
        sl.flash = 1;
        sl.tv -= 5;
      }
    }
    let kS = sl.snap > 0 ? 30 : 60,
      dmp = sl.snap > 0 ? 6 : 9;
    if (hzFF) {
      if (FF.g > 0.02 && FF.b < 0.01) {
        target = 0;
        kS = 140;
        dmp = 14;
        sl.chaos = 0;
      } else if (FF.b > 0.01) {
        target = 1.35;
        kS = 90;
        sl.chaos = 1;
      } else if (FF.w > 0.02) {
        target = lerp(0.2, 0.95 + 0.22 * Math.sin(t * 0.9 + sl.ph), FF.w);
        sl.chaos = Math.max(sl.chaos, 0.4 * FF.w);
      }
    }
    if (sl.hold) {
      target = 0;
      sl.th = 0;
      sl.tv = 0;
      sl.chaos = 0;
    }
    const was = sl.th;
    sl.tv += ((target - sl.th) * kS - sl.tv * dmp) * dt;
    sl.th += sl.tv * dt;
    if (sl.th < 0) {
      sl.th = 0;
      if (sl.tv < -1.5) {
        sl.flash = Math.max(sl.flash, clamp(-sl.tv / 8, 0.3, 1));
      }
      sl.tv *= -0.25;
    } // back on its seam: a flash, a small shiver
    sl.th = Math.min(sl.th, 1.45);
    if (hzFF && FF.w < 0.35 && FF.w > 0.02 && was > 0.3 && sl.th <= 0.3) sl.flash = 1;
    sl.chaos = Math.max(0, sl.chaos - dt * 1.6);
    sl.flash = Math.max(0, sl.flash - dt * 2.4);
    hzOpen += sl.th;
  }
  if (HZ.creak) {
    HZ.creak.t += dt;
    if (HZ.creak.t > 3) HZ.creak = null;
  }
  hzOpen /= 8;
}

function hingeRoom() {
  // the room: dark, a faint floor, one cold light far off
  x.globalCompositeOperation = 'source-over';
  wipe120(lerp(0.34, 0.2, Ii));
  x.globalCompositeOperation = 'lighter';
  {
    const L = lights[1];
    L.ang += L.drift * dt * 0.3;
    const lx = cx + Math.cos(L.ang) * W * 0.38,
      ly = H * 0.18;
    const rr = Math.min(W, H) * 0.4;
    const gr = x.createRadialGradient(lx, ly, 0, lx, ly, rr);
    gr.addColorStop(0, 'rgba(70,60,120,' + lit(0.08 + Ii * 0.05) + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr;
    x.beginPath();
    x.arc(lx, ly, rr, 0, Math.PI * 2);
    x.fill();
  }
  x.globalCompositeOperation = 'source-over';
  {
    const fy = cyh + S0 * 1.12;
    for (let k = 0; k < 8; k++) {
      const v = k / 8;
      const y = fy + (H - fy) * v * v;
      x.strokeStyle = 'rgba(143,214,255,' + 0.035 * (1 - v * 0.5) + ')';
      x.lineWidth = 0.8;
      x.beginPath();
      x.moveTo(0, y);
      x.lineTo(W, y);
      x.stroke();
    }
  }
}

function hingeInsideLight() {
  // the light inside him. it only gets out where the pieces have moved.
  if (LY.hlight) {
    const inside = clamp(0.05 + hzOpen * 1.6 + Ii * 0.25 + (hzFF ? FF.b * 2 + FF.w * 1.2 : 0), 0, 2.4);
    x.globalCompositeOperation = 'lighter';
    const rr = S0 * (0.75 + inside * 0.35);
    const gr = x.createRadialGradient(cxh, cyh, 0, cxh, cyh, rr);
    gr.addColorStop(0, 'rgba(255,244,214,' + lit(Math.min(0.9, 0.2 * inside)) + ')');
    gr.addColorStop(0.35, 'rgba(214,160,255,' + lit(Math.min(0.5, 0.12 * inside)) + ')');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr;
    x.beginPath();
    x.arc(cxh, cyh, rr, 0, Math.PI * 2);
    x.fill();
    if (hzFF && (FF.b > 0.02 || FF.w > 0.02)) {
      const k = Math.min(1, FF.b * 1.4 + FF.w * 0.7);
      const gr2 = x.createRadialGradient(cxh, cyh, 0, cxh, cyh, Math.max(W, H) * 0.8);
      gr2.addColorStop(0, 'rgba(255,240,220,' + lit(0.28 * k) + ')');
      gr2.addColorStop(0.4, 'rgba(180,120,255,' + lit(0.12 * k) + ')');
      gr2.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr2;
      x.fillRect(0, 0, W, H);
    }
  }
}

function hingeSortSlabs() {
  // the slabs, far ones first
  drawn = [];
  for (const sl of S) {
    const P = sl.pts.map((q) => {
      const w = hzWorld(sl, q);
      return hzProj(w[0], w[1], w[2], S0, cxh, cyh);
    });
    let z = 0;
    for (const q of P) z += q[2];
    drawn.push({ sl, P, z: z / P.length });
  }
  drawn.sort((a, b) => b.z - a.z);
}

// draws the pieces, far ones first
function hingeSlabs() {
  for (const d of drawn) {
    const sl = d.sl,
      P = d.P;
    x.globalCompositeOperation = 'source-over';
    // the face: dark glass, a little lighter where it catches the far light, darker as it turns away
    const shade = Math.cos(sl.th) * 0.7 + 0.3;
    hingeSlabFace(P, shade);
    if (LY.hveins) hingeSlabVeins(sl, shade);
    hingeSlabBevel(P, shade);
  }
}

// one piece: its face
function hingeSlabFace(P, shade) {
  let minY = 1e9,
    maxY = -1e9;
  for (const q of P) {
    minY = Math.min(minY, q[1]);
    maxY = Math.max(maxY, q[1]);
  }
  const fg = x.createLinearGradient(0, minY, 0, maxY);
  fg.addColorStop(0, 'rgb(' + Math.round(24 * shade + 6) + ',' + Math.round(27 * shade + 6) + ',' + Math.round(38 * shade + 8) + ')');
  fg.addColorStop(0.55, 'rgb(' + Math.round(12 * shade + 4) + ',' + Math.round(13 * shade + 4) + ',' + Math.round(19 * shade + 5) + ')');
  fg.addColorStop(1, 'rgb(5,5,8)');
  x.beginPath();
  x.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]);
  x.closePath();
  x.fillStyle = fg;
  x.fill();
}

// one piece: the veins and the fused crack, inside the glass
function hingeSlabVeins(sl, shade) {
  x.save();
  x.clip();
  const toS = (q) => {
    const w = sl.kind === 'spine' ? [q[0], q[1], 0] : hzWorld(sl, hzUnlocal(sl, q));
    return hzProj(w[0], w[1], w[2], S0, cxh, cyh);
  };
  x.lineWidth = 1.1;
  x.strokeStyle = 'rgba(126,112,92,' + (0.22 * shade + 0.05) + ')';
  for (const L of sl.veins) {
    x.beginPath();
    L.forEach((q, i) => {
      const s2 = toS(q);
      if (i) x.lineTo(s2[0], s2[1]);
      else x.moveTo(s2[0], s2[1]);
    });
    x.stroke();
  }
  x.lineWidth = 1.6;
  x.strokeStyle = 'rgba(8,6,6,0.9)';
  x.beginPath();
  sl.crack.forEach((q, i) => {
    const s2 = toS(q);
    if (i) x.lineTo(s2[0], s2[1]);
    else x.moveTo(s2[0], s2[1]);
  });
  x.stroke();
  x.lineWidth = 0.7;
  x.strokeStyle = 'rgba(170,96,54,' + 0.28 * shade + ')';
  x.stroke();
  x.restore();
}

function hingeSlabBevel(P, shade) {
  // the bevel: the edge the far light scrapes is lit, the underside falls into shadow
  x.lineJoin = 'round';
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length];
    const nx = b[1] - a[1],
      ny = -(b[0] - a[0]);
    const up = ny < 0 || nx < 0;
    x.strokeStyle = up ? 'rgba(160,196,226,' + (0.3 * shade + 0.05) + ')' : 'rgba(0,0,0,0.8)';
    x.lineWidth = up ? 1.1 : 1.8;
    x.beginPath();
    x.moveTo(a[0], a[1]);
    x.lineTo(b[0], b[1]);
    x.stroke();
  }
}

// the strings: frequency laced along every seam
function hingeStrings() {
  if (!LY.hstrings) return;
  for (const sl of S) {
    if (sl.kind === 'spine') continue;
    hingeString(sl);
  }
}

// one string: drawn in three passes, its two studs, its flash, and the motes it leaks
function hingeString(sl) {
  const b = sl.band,
    lv = listening ? band[b] : Ii * 0.5,
    col = HB_COL[b];
  const N = 26;
  const gap = Math.abs(sl.th) * 0.09;
  const pts = hingeStringPoints(sl, b, lv, N, gap);
  const bright = clamp(0.35 + lv * 0.8 + sl.flash * 1.2 + (hzFF ? FF.g * 0.9 : 0) + (sl.hold ? fGlow * 0.9 : 0), 0, 1.6);
  x.globalCompositeOperation = 'lighter';
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const path = new Path2D();
  path.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) path.lineTo(pts[i][0], pts[i][1]);
  x.strokeStyle = rgba(col, lit(0.1 * bright));
  x.lineWidth = 7 + lv * 6;
  x.stroke(path);
  x.strokeStyle = rgba(col, lit(0.35 * bright));
  x.lineWidth = 2.6;
  x.stroke(path);
  const core = [Math.round(lerp(col[0], 255, 0.7)), Math.round(lerp(col[1], 255, 0.7)), Math.round(lerp(col[2], 255, 0.7))];
  x.strokeStyle = rgba(core, lit(Math.min(0.95, 0.55 * bright)));
  x.lineWidth = 1.1;
  x.stroke(path);
  // pins at both ends of the seam: studs of the same dull metal
  x.globalCompositeOperation = 'source-over';
  for (const q of [pts[0], pts[pts.length - 1]]) {
    x.fillStyle = 'rgba(20,18,16,1)';
    x.beginPath();
    x.arc(q[0], q[1], 3.2, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = 'rgba(150,136,110,0.5)';
    x.beginPath();
    x.arc(q[0] - 0.8, q[1] - 0.8, 1.2, 0, Math.PI * 2);
    x.fill();
  }
  // the snap back: a flash along the seam
  if (sl.flash > 0.02) {
    x.globalCompositeOperation = 'lighter';
    x.strokeStyle = 'rgba(255,250,235,' + sl.flash * 0.8 + ')';
    x.lineWidth = 1.5 + sl.flash * 3;
    x.stroke(path);
  }
  // motes: what leaks out of an open seam
  for (let m = LY.hmotes && gap > 0.01 ? howMany(gap * 9 + (hzFF ? FF.b * 0.6 : 0)) : 0; m > 0; m--) {
    const q = pts[Math.floor(Math.random() * pts.length)];
    HZ.motes.push({
      x: q[0],
      y: q[1],
      vx: (Math.random() - 0.5) * 40 + (sl.kind === 'wing' ? sl.side * 30 : 0),
      vy: -10 - Math.random() * 40,
      l: 1,
      c: Math.random() < 0.5 ? col : [255, 236, 200],
    });
  }
  sl._mid = pts[N >> 1];
}

// one string: the points along its seam, vibrating
function hingeStringPoints(sl, b, lv, N, gap) {
  const pts = [];
  const ampV = (0.004 + lv * 0.012 + Ii * 0.006) * (1 + sl.chaos * 2.5);
  const w = 18 + b * 9 + lv * 14;
  for (let i = 0; i <= N; i++) {
    const s2 = i / N;
    let a, e; // a = the fixed edge (the spine), e = the moving piece's edge
    if (sl.kind === 'wing') {
      const y = lerp(sl.y0 + 0.02, sl.y1 - 0.02, s2);
      a = [sl.ax, y, 0];
      const q = hzWorld(sl, [0, y]);
      e = q;
    } else {
      const xq = lerp(-0.17, 0.17, s2);
      a = [xq, sl.ay, 0];
      e = hzWorld(sl, [xq, 0]);
    }
    const lace = 0.5 + 0.5 * Math.sin(s2 * Math.PI * 12 + sl.ph);
    let vib = Math.sin(s2 * Math.PI * sl.n) * Math.cos(t * w + sl.ph) * ampV;
    if (sl.chaos > 0.05) vib += (Math.random() - 0.5) * ampV * 1.6 * sl.chaos;
    if (sl.hold) vib = Math.sin(s2 * Math.PI * 2) * Math.cos(t * 22) * (0.0015 + fGlow * 0.004);
    const m = gap > 0.004 ? lace : 0.5;
    const px = lerp(a[0], e[0], m),
      py = lerp(a[1], e[1], m),
      pz = lerp(a[2], e[2], m);
    const perp = sl.kind === 'wing' ? [vib * sl.side, 0] : [0, vib * sl.dir];
    pts.push(hzProj(px + perp[0], py + perp[1], pz, S0, cxh, cyh));
  }
  return pts;
}

// in the blast of a Focus, motes pour out of his centre
function hingeFocusMotes() {
  if (hzFF && FF.b > 0.02 && LY.hmotes) {
    HZ.pour = (HZ.pour || 0) + 8 * dt * SEEN_AT; // α1.5.2: eight a frame at 120, the same pour on any screen
    for (; HZ.pour >= 1 - 1e-6; HZ.pour--) {
      const a = Math.random() * Math.PI * 2,
        v = 80 + Math.random() * 260;
      HZ.motes.push({
        x: cxh,
        y: cyh,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        l: 1.4,
        c: [255, 236, 200],
      });
    }
  }
}

// the motes drift up and fade
function hingeMotes() {
  x.globalCompositeOperation = 'lighter';
  for (let k = HZ.motes.length - 1; k >= 0; k--) {
    const m = HZ.motes[k];
    m.l -= dt * 0.7;
    if (m.l <= 0 || HZ.motes.length > 600) {
      HZ.motes.splice(k, 1);
      continue;
    }
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    m.vx *= fade120(0.985);
    m.vy = m.vy * fade120(0.985) - 4 * dt;
    x.fillStyle = rgba(m.c, lit(Math.min(1, m.l) * 0.7));
    x.beginPath();
    x.arc(m.x, m.y, 0.8 + m.l * 1.2, 0, Math.PI * 2);
    x.fill();
  }
}

function hingeEngraving() {
  // the engraving: only there when you go looking
  if (HZ.eng > 0) {
    HZ.eng -= dt;
    const a = HZ.eng > 3.6 ? (4.4 - HZ.eng) / 0.8 : HZ.eng < 1 ? HZ.eng : 1;
    const at = hzProj(0.07, 0.7, 0, S0, cxh, cyh);
    x.globalCompositeOperation = 'source-over';
    x.font = 'italic 600 ' + Math.max(11, Math.round(S0 * 0.045)) + 'px Georgia,"Times New Roman",serif';
    x.textAlign = 'center';
    x.fillStyle = 'rgba(150,180,210,' + 0.35 * a + ')';
    x.fillText('held since ’22', at[0], at[1] + 1);
    x.fillStyle = 'rgba(2,2,4,' + 0.92 * a + ')';
    x.fillText('held since ’22', at[0], at[1]);
    x.textAlign = 'start';
  }
}

// the dark around him
function hingeVignette() {
  x.globalCompositeOperation = 'source-over';
  const vg = x.createRadialGradient(cxh, cyh, S0 * 1.1, cxh, cyh, Math.max(W, H) * 0.85);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,' + 0.6 * (hzFF ? 1 - FF.w * 0.7 : 1) + ')');
  x.fillStyle = vg;
  x.fillRect(0, 0, W, H);
}

// the reverse of hzLocal: from panel coordinates back to a piece's own
function hzUnlocal(sl, q) {
  if (sl.kind === 'wing') return [(q[0] - sl.ax) * sl.side, q[1]];
  if (sl.kind === 'lid') return [q[0], (q[1] - sl.ay) * sl.dir];
  return q;
}
// a tap on the stage: finds the nearest seam and knocks that hinge
function hzTap(px, py) {
  if (!HZ.s) return;
  let best = null,
    bd = 1e9;
  for (const sl of HZ.s) {
    if (!sl._mid) continue;
    const d = Math.hypot(sl._mid[0] - px, sl._mid[1] - py);
    if (d < bd) {
      bd = d;
      best = sl;
    }
  }
  if (!best || bd > Math.min(W, H) * 0.09) return false;
  if (best.hold) {
    if (HZ.eng <= 0) HZ.eng = 4.4;
    return true;
  }
  hzKick(best, 7);
  best.chaos = 0.8;
  return true;
}
