/* HER LIGHT: short sparks like the old Bod-e, each with its own place on her, twirling round it. some stream out of the
   heart, along the arms and off the hands. two lines say she has a body. the circles carry what she feels into the room. */
const N_BODY = 760, N_FLOW = 250, N_FREE = 1250, N_ROOM = 200, HZ = 120;
const sp = [];
const where = () => { const r = rnd(); return r < 0.17 ? 'T' : r < 0.235 ? 'H' : r < 0.42 ? 'A' : r < 0.58 ? 'G' : 'O'; };
for (let i = 0; i < N_BODY; i++) { const k = where(); sp.push({ k, s: rnd() < 0.5 ? 0 : 1, u: rnd(), r: Math.sqrt(0.08 + 0.92 * rnd()), a: rnd() * 6.283, ph: rnd() * 6.283, ci: (rnd() * 10) | 0, z: 0.7 + rnd() * 0.9, w: 0.75 + rnd() * 0.6, p: null, v: [0, 0, 0], tl: [], lit: 0 }); }
for (let i = 0; i < N_FLOW; i++) sp.push({ k: 'F', s: i & 1, arm: rnd() < 0.84, u: rnd(), r: 0.3 + rnd() * 0.9, a: rnd() * 6.283, ph: rnd() * 6.283, ci: (rnd() * 10) | 0, z: 0.6 + rnd() * 0.8, w: 0.7 + rnd() * 0.7, p: null, v: [0, 0, 0], tl: [], lit: 0, off: 0 });
for (let i = 0; i < N_FREE; i++) sp.push({ k: 'X', s: i & 1, u: rnd(), r: rnd(), a: rnd() * 6.283, ph: rnd() * 6.283, ci: (rnd() * 10) | 0, z: 0.6 + rnd() * 0.9, w: 0.7 + rnd() * 0.6, p: null, v: [0, 0, 0], tl: [], lit: 0 }); // the rest of her: only there when she lets go
for (const q of sp) { q.rr = Math.pow(rnd(), 0.62) * 1.08 + 0.05; q.ra = rnd() * 6.283; q.ry = (rnd() * 2 - 1) * 1.72; q.lc = null; }
const room = []; for (let i = 0; i < N_ROOM; i++) room.push({ life: 9, d: 99, ci: (rnd() * 10) | 0, tl: [], rank: i / N_ROOM });
const rings = [], lights = []; for (let i = 0; i < 9; i++) lights.push({ x: (i % 2 ? 1 : -1) * (1.7 + rnd() * 2.2), y: -1.0 + rnd() * 2.6, z: -3.6 + rnd() * 4.2, ci: (i * 3 + 1) % 10, r: 0.5 + rnd() * 0.6, ph: rnd() * 6.28, sp: 0.5 + rnd() * 0.6, on: 0.5, hit: 0 });
const frameOf = (d) => { const n = V.norm(d); let a = V.cross(n, [0, 0, 1]); if (V.len(a) < 0.2) a = V.cross(n, [1, 0, 0]); a = V.norm(a); return [a, V.cross(n, a)]; };
const along = (pts, u) => { const n = pts.length - 1, f = cl(u, 0, 0.9999) * n, i = f | 0; return [V.mix(pts[i], pts[i + 1], f - i), V.sub(pts[i + 1], pts[i])]; };
const Rt = (u) => (u < 0.33 ? mix(0.07, 0.165, sm(u * 3)) : u < 0.66 ? mix(0.165, 0.095, sm(u * 3 - 1)) : mix(0.095, 0.215, sm(u * 3 - 2))); // her neck, her chest, her waist, her hips
const headAt = (J) => V.mix(J.headB, J.head, 0.68);
let spin = 0; // how fast she turns: her skirt of light opens with it
function home(q, J, dt, au, d) {
  const twist = (0.5 + 1.1 * au.vox + 1.5 * au.punch + 0.9 * au.bass) * (1 - 0.4 * d.calm) * q.w;
  if (q.k === 'X') return null; let c, ax, r; q.a += dt * twist * (q.k === 'T' ? 3.1 * (1.25 - 0.5 * q.r) : q.k === 'O' ? 0 : 5) * (0.75 + 0.4 * Math.sin(T * 0.9 + q.ph));
  if (q.k === 'T') { [c, ax] = along(J.sp, q.u); r = Rt(q.u) * q.r * (1 + 0.22 * au.punch + (q.u > 0.5 ? 0.35 * au.bass : 0.25 * au.vox)) * (1 - 0.45 * d.gather); }
  else if (q.k === 'O') { // the swirl, hers from before. it lies on her hips and opens when she turns
    const chur = 0.55 + 0.9 * Math.sin(T * 0.43 + q.ph * 1.7); q.a += dt * ((1.1 + 2.2 * au.bass + 1.2 * au.punch) * chur * 1.7 * q.w + spin * 0.6);
    const e = Math.pow(q.u, 0.75), Ro = (q.u < 0.3 ? mix(0.2, 0.15, q.u / 0.3) : mix(0.15, 0.4 + 0.3 * Math.min(1, Math.abs(spin) / 5), (q.u - 0.3) / 0.7)) * (0.7 + 0.5 * q.r) * (1 + 0.5 * au.punch + 0.35 * au.bass) * (1 - 0.72 * d.gather); [c] = along([...J.sp, ...[1 / 3, 2 / 3, 1].map((f) => V.mix(J.pel, V.add(V.mix(J.kn[0], J.kn[1], 0.5), [0, 0.12, 0]), f))], e);
    return V.add(c, M.at(e < 0.5 ? J.Rc : J.Rp, [Math.cos(q.a) * Ro, Math.sin(q.a + q.ph) * Ro * 0.18 + Math.abs(J.ch) * 0.25 * q.u, Math.sin(q.a) * Ro])); }
  else if (q.k === 'H') { ax = V.norm(V.sub(J.head, J.headB)); c = V.add(headAt(J), V.mul(ax, (q.u * 2 - 1) * 0.135)); r = 0.108 * Math.sqrt(Math.max(0.02, 1 - (q.u * 2 - 1) ** 2)) * (0.55 + 0.45 * q.r); }
  else if (q.k === 'A') { q.u += dt * 0.1 * q.w; if (q.u >= 1) { q.u -= 1; q.p = null; q.tl.length = 0; } [c, ax] = along(J.arm[q.s], q.u); r = mix(0.06, 0.028, q.u) * q.r; }
  else { [c, ax] = along(J.leg[q.s], q.u); r = mix(0.155, 0.035, Math.pow(q.u, 0.62)) * q.r; }
  const [e1, e2] = frameOf(ax); return V.add(c, V.add(V.mul(e1, Math.cos(q.a) * r), V.mul(e2, Math.sin(q.a) * r)));
}
// let go: she is the room. her light is anywhere in it, from behind her to past your shoulder, and it is carried, never placed.
// what carries it changes with the song: thrown out, round and round, up and over like her arms, a tunnel, two wings, a breath, home
const hoops = [], softB = [0, 0, 0, 0], seam = { a: 0, n: 2, len: 0.1, pluck: [] }; const heart = { ci: 0, mixci: 0, hit: 0, size: 1 }, pulses = [];
const FL = [[11, 'throw'], [11.75, 'round'], [12.9, 'over'], [13.95, 'tunnel'], [14.95, 'wings'], [15.95, 'breath'], [16.75, 'round2'], [17.3, 'in']];
let fw = {};
function carry(t) { const bar = (t - T0) / BAR; fw = {}; FL.forEach(([a, n], i) => { const b = i < FL.length - 1 ? FL[i + 1][0] : 99; const k = hump(bar, a - 0.16, a + 0.16, b - 0.16, b + 0.16); if (k > 0) fw[n] = k; }); }
function field(x, y, z, q, au) {
  const S1 = Math.sin, C1 = Math.cos, r = Math.hypot(x, z) + 1e-3, R3 = Math.hypot(x, y, z) + 1e-3, t = T; let vx, vy, vz;
  { const k = 1.35, a = t * 0.5; vx = 0.55 * (S1(k * z + a) + C1(k * y * 1.3 - a)); vy = 0.45 * (S1(k * x * 1.1 - a * 0.7) + C1(k * z * 0.9 + a)); vz = 0.55 * (S1(k * y * 1.2 + a * 1.3) + C1(k * x - a)); const k2 = 3.1; vx += 0.22 * S1(k2 * y + q.ph); vy += 0.2 * S1(k2 * z + t); vz += 0.22 * S1(k2 * x - t); const c = fw.breath || fw.throw ? 0.7 : 0.38; vx *= c; vy *= c; vz *= c; } // the air itself is never still
  const go = 0.55 + 0.9 * au.bass + 1.5 * au.punch + 0.5 * au.vox, w = q.w;
  const turn = (k, tilt, sp) => { const c = C1(tilt), s2 = S1(tilt), yy = y * c - z * s2, zz = y * s2 + z * c, rr = Math.hypot(x, zz) + 0.25, v = (k * sp * go * w * 1.7) / Math.pow(rr, 0.45); const ux = -zz / rr, uz = x / rr; vx += ux * v; vy += uz * s2 * v - yy * 0.25 * k * c; vz += uz * c * v; };
  if (fw.throw) { const k = fw.throw; vx += (x / R3) * 1.5 * k * go; vy += (y / R3) * 0.9 * k * go; vz += (z / R3) * 1.5 * k * go; turn(k * 0.35, 0.3, 1); }
  if (fw.round) { const k = fw.round, tl = 0.5 + 0.2 * S1(t * 0.5), c = C1(tl), s2 = S1(tl), yy = y * c - z * s2, zz = y * s2 + z * c; turn(k, tl, 1.5); const f = -yy * 2.6 * k; vy += f * c; vz -= f * s2; const rr = Math.hypot(x, zz) + 0.2, g = (1.7 + 1.1 * S1(q.ph) - rr) * 1.1 * k * (0.6 + au.bass); vx += (x / rr) * g; vy += (zz / rr) * g * s2; vz += (zz / rr) * g * c; }
  if (fw.round2) turn(fw.round2, -0.7 + 0.5 * S1(t * 0.6), -1.25);
  if (fw.over) { const k = fw.over * go * 1.15, qx = r - 1.15, pr3 = Math.hypot(qx, y * 0.85) + 0.15, sp2 = 2.1 * k * Math.min(1, pr3 * 1.6), ur = (y * 0.85) / pr3, uy = -qx / pr3, g = (0.45 + 0.55 * (0.5 + 0.5 * S1(q.ph * 3)) - pr3) * 1.5 * k; vy += uy * sp2 * 1.15 + ((y * 0.85) / pr3) * g; const rad = ur * sp2 + (qx / pr3) * g; vx += (x / r) * rad - (z / r) * 0.5 * k; vz += (z / r) * rad + (x / r) * 0.5 * k; } // up through the middle, over, and down the sides
  if (fw.tunnel) { const k = fw.tunnel * go, rt = Math.hypot(x, y) + 0.2; vz += 2.9 * k * w; vx += ((-y / rt) * 1.3 + (x / rt) * (1.15 - rt) * 1.1) * k; vy += ((x / rt) * 1.3 + (y / rt) * (0.95 - rt) * 1.1) * k; } // toward you, and round
  if (fw.wings) { const k = fw.wings * go * 1.1, sd = x < 0 ? -1 : 1, ax = Math.abs(x), ca = C1(0.55), sa = S1(0.55), qx = (ax - 1.35) * ca - y * sa, qy = (ax - 1.35) * sa + y * ca, e1 = 0.62, pr2 = Math.hypot(qx * e1, qy) + 0.2, g = (0.3 + 0.75 * (0.5 + 0.5 * S1(q.ph * 3)) - pr2) * 1.5 * k, tx = (qy / pr2) * 2.1 * k + (qx * e1 / pr2) * g, ty = (-qx * e1 / pr2) * 2.1 * k + (qy / pr2) * g; vx += sd * (tx * ca + ty * sa); vy += -tx * sa + ty * ca; const fl = -0.5 * ax * (0.6 + 0.9 * au.vox) + 0.3; vz += (fl - z) * 1.6 * k; } // two halves, each turning its own way
  if (fw.breath) { const k = fw.breath, br = (au.vox - 0.45) * 2.6 + 1.2 * au.punch; vx += (x / R3) * br * k; vy += (y / R3) * br * k * 0.7 + 0.5 * k; vz += (z / R3) * br * k; turn(k * 0.35, 0.9, 0.8); }
  if (fw.in) { const k = fw.in; vx -= x * 0.85 * k; vy -= y * 0.7 * k; vz -= z * 0.85 * k; turn(k * 1.1, 0.7, 1.3); }
  if (au.vio > 0.05) { const k = au.vio * Math.exp(-r * 0.55); vx += (-z / r) * 1.9 * k - x * 0.5 * k; vz += (x / r) * 1.9 * k - z * 0.5 * k; } // while the held line sounds, her light goes round the thread
  vy += 0.5 * (au.tone - 0.5) * C1(x * 1.1) * au.vox;
  if (au.clap > 0.02) { const l = Math.floor((z + 9) * 1.3) % 2 ? 1 : -1; vx += l * 4.2 * au.clap; } // a clap slides her in layers, near ones one way, far ones the other
  for (const u of pulses) { const g = (R3 - u.age * u.sp) / 0.45; if (g > -2 && g < 2) { const p = u.a * u.push * 13 * Math.exp(-g * g) * Math.exp(-u.age * 0.8); vx += (x / R3) * p; vy += (y / R3) * p * 0.8; vz += (z / R3) * p; } }
  return [vx, vy, vz];
}
const BOX = [3.5, 2.15];
const fmOf = (q) => q.fm || 0;
function wander(q, h, au, k) { // one spark, carried. leave the space and you come in again somewhere else
  const f = field(q.p[0], q.p[1], q.p[2], q, au), a = 1 - Math.exp(-h * 5.5 * k); for (let m = 0; m < 3; m++) q.v[m] += (f[m] - q.v[m]) * a;
  const p = q.p; if (p[2] > 4.3 || p[2] < -5.2 || Math.abs(p[0]) > BOX[0] + Math.max(0, -p[2]) * 0.7 || Math.abs(p[1]) > BOX[1] + Math.max(0, -p[2]) * 0.4) { const A = rnd() * 6.283, tn = fw.tunnel > 0.5, bz = tn ? -4.8 + rnd() * 2 : -4 + rnd() * 6.5, wd = tn ? 1.3 : BOX[0] * 0.95; q.p = [(rnd() * 2 - 1) * wd, (rnd() * 2 - 1) * (tn ? 1.2 : BOX[1] * 0.9), bz]; if (fw.round > 0.5 || fw.round2 > 0.5) q.p = [Math.cos(A) * (1 + 2 * rnd()), (rnd() - 0.5) * 0.8, Math.sin(A) * (1 + 2 * rnd())]; else if (fw.over > 0.5) { const B2 = rnd() * 6.283, mr = 0.45 + 0.6 * rnd(), R2 = 1.15 + mr * Math.cos(B2); q.p = [Math.cos(A) * R2, mr * Math.sin(B2), Math.sin(A) * R2]; } else if (fw.wings > 0.5) q.p = [(rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 2), (rnd() * 2 - 1) * 1.3, -rnd()]; q.v = V.mul(q.v, 0.3); q.tl.length = 0; q.born = 0; }
}
function flow(q, J, dt, au, d) {
  if (q.off > 0) { q.off -= dt * q.fade; if (q.off <= 0) { q.off = 0; q.u = 0; q.p = null; q.tl.length = 0; } else return null; }
  q.u += dt * (0.42 + 0.75 * au.voice + 0.9 * au.punch + 0.8 * J.open) * (1 - 0.6 * d.calm) * q.w * (d.gather > 0.05 ? -1.6 * d.gather : 1); q.a += dt * 6;
  if (q.u < 0) { q.u = rnd() * 0.5 + 0.4; q.tl.length = 0; q.p = null; }
  const pts = q.arm ? [J.C, V.mix(J.C, J.sh[q.s], 0.3), V.mix(J.C, J.sh[q.s], 0.6), V.mix(J.C, J.sh[q.s], 0.85), ...J.arm[q.s].slice(1)] : [...J.sp.slice(3, 9), ...J.leg[q.s]];
  if (q.u >= 1 && !q.arm) { q.u = 0; q.p = null; q.tl.length = 0; return J.C.slice(); }
  if (q.u >= 1) { // off the hand, into the room
    const o = V.norm(V.sub(pts[pts.length - 1], pts[pts.length - 3])); q.off = 1; q.fade = (q.arm ? 1 : 2) * mix(2.2, 0.75, J.open) * (0.8 + rnd() * 0.5); const go = mix(0.5, 1.9, J.open) * (0.5 + rnd());
    q.v = V.add(V.mul(q.v, 0.8), V.mul(o, go * 0.6)); return null; }
  const [c, ax] = along(pts, q.u), r = (q.arm ? 0.06 : 0.08) * q.r * Math.sin(Math.PI * Math.min(1, q.u * 1.1 + 0.05)), [e1, e2] = frameOf(ax); return V.add(c, V.add(V.mul(e1, Math.cos(q.a) * r), V.mul(e2, Math.sin(q.a) * r)));
}
let T = 0, lineL = null; const au = { voice: 0, vox: 0, bass: 0, tone: 0.5, full: 0, tail: 0, hat: 0, echo: 0, punch: 0, clap: 0, tick: 0, melo: 0, air: 0 }; let evn = 0, pyaw = 0, tickN = 0, lastKick = -9, lastHue = -9, echoK = 0, evs = 0, evv = 0, hitP = 0, hitC = 0; let EV = null, evk = 0, evc = 0, evt = 0, mlag = 0, ringGap = 0;
let J = null, D0 = null, flash = 0, blind = 0, dark = 0, slice = 0, roomOut = 0;
const LINE = 24; let EYE = [1, 0, 0]; // what is right and left for whoever is looking
function lineTarget(J, i, d) { // one line down one side of her: her foot, her knee, her hip, her waist, her shoulder, her neck. the sound runs along it
  const s = i ? 1 : -1, E = EYE, side = (Math.abs(V.dot(J.right, E)) * 0.55 + 0.45) * (1 - 0.5 * d.gather), off = (p, k) => V.add(p, V.mul(E, s * k * side)), at = (u, k) => { const [c, ax] = along(J.sp, u / 9), t = V.norm(ax), n = V.norm(V.sub(E, V.mul(t, V.dot(E, t)))); return V.add(c, V.mul(n, s * k * side)); }, hs = V.dot(J.hp[0], E) < V.dot(J.hp[1], E) ? i : 1 - i;
  const ctrl = [V.add(J.leg[hs][6], [0, -0.16, 0]), off(J.leg[hs][6], 0.035), off(along(J.leg[hs], 0.7)[0], 0.09), off(J.leg[hs][3], 0.1), off(along(J.leg[hs], 0.2)[0], 0.15), at(9, 0.335), at(7.2, 0.235), at(6, 0.15), at(4.2, 0.185), at(1.75, 0.225), at(0.85, 0.165), at(0.15, 0.085), off(V.mix(J.neck, J.headB, 0.45), 0.045), off(J.headB, 0.04)];
  const o = [], n = ctrl.length; for (let k = 0; k < LINE; k++) { const u = (k / (LINE - 1)) * (n - 1), j = Math.min(n - 2, u | 0), f = u - j, P = (m) => ctrl[cl(m, 0, n - 1)], a = P(j - 1), b = P(j), e = P(j + 1), g = P(j + 2), w0 = (1 - f) ** 3 / 6, w1 = (3 * f ** 3 - 6 * f * f + 4) / 6, w2 = (-3 * f ** 3 + 3 * f * f + 3 * f + 1) / 6, w3 = f ** 3 / 6; const q = [0, 1, 2].map((m) => a[m] * w0 + b[m] * w1 + e[m] * w2 + g[m] * w3);
    const dh = V.len(V.sub(q, J.C)); let push = 0; for (const u2 of pulses) { const g2 = (dh - u2.age * u2.sp) / 0.16; if (g2 > -2.5 && g2 < 2.5) push += u2.a * 0.055 * Math.exp(-g2 * g2); } const o2 = s * (push + 0.03 * au.bass * Math.sin(k * 0.9 - T * 9) + 0.16 * J.open * (1 - d.free)) + s * d.free * (0.8 + 0.9 * Math.sin((k / LINE) * 3.1)); o.push(V.add(q, V.mul(E, o2))); } return o;
}
// her hair: strands that hang off her head and come along late
const hair = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * 6.283 + rnd() * 0.2; hair.push({ a, r: 0.35 + rnd() * 0.65, ci: (rnd() * 10) | 0, n: null, len: 0.05 + rnd() * 0.035, cu: (rnd() - 0.5) * 2, ph: rnd() * 6.28 }); }
function hairStep(h, J, d) {
  const up = V.norm(V.sub(J.head, J.headB)), [e1, e2] = frameOf(up), K = 12;
  const hc0 = headAt(J), mv = hairStep.at ? V.mul(V.sub(hc0, hairStep.at), 0.62) : [0, 0, 0]; hairStep.at = hc0; // it goes with her head, most of the way: the rest is what swings
  for (const q of hair) { if (q.n) q.n.forEach((n, k) => { if (k) { const f = 1 - 0.45 * (k / K), m = V.mul(mv, f); n.p = V.add(n.p, m); n.o = V.add(n.o, m); } }); const hc = hc0, root = V.add(hc, V.mul(V.norm(V.add(V.add(V.mul(up, 1.05), V.mul(J.back, 0.45)), V.add(V.mul(e1, Math.cos(q.a) * 0.75 * q.r), V.mul(e2, Math.sin(q.a) * 0.75 * q.r)))), 0.128));
    if (!q.n) q.n = Array.from({ length: K }, (_, k) => ({ p: V.add(root, [0, -k * q.len, -0.01 * k]), o: V.add(root, [0, -k * q.len, -0.01 * k]) }));
    const f = Math.exp(-h * 1.15); q.n.forEach((n, k) => { if (!k) { n.p = root; n.o = root; return; } const v = V.mul(V.sub(n.p, n.o), f); n.o = n.p; const u = k / K, w = Math.sin(T * 1.9 + q.ph + k * 0.62), o = Math.cos(q.a) * 0.9 + q.cu * 1.9 * Math.sin(k * 0.8 + q.ph); n.p = [n.p[0] + v[0] + (w * 1.6 + o * J.right[0] + J.back[0] * 1.6) * h * h * (0.4 + u), n.p[1] + v[1] + (-11 + 2.5 * au.vox + 5 * au.punch * u) * h * h, n.p[2] + v[2] + (J.back[2] * 2.2 + q.cu) * h * h]; });
    for (let it = 0; it < 4; it++) for (let k = 1; k < K; k++) { const a = q.n[k - 1], b = q.n[k], dv = V.sub(b.p, a.p), l = V.len(dv) || 1e-5, c = (l - q.len) / l; if (k === 1) b.p = V.sub(b.p, V.mul(dv, c)); else { a.p = V.add(a.p, V.mul(dv, c * 0.5)); b.p = V.sub(b.p, V.mul(dv, c * 0.5)); } const o = V.sub(b.p, hc), ol = V.len(o); if (ol < 0.13) b.p = V.add(hc, V.mul(o, 0.13 / (ol || 1e-5))); } }
}
const lineHist = [[], []];
function ringAt(scale, a, ci, fast) { { const go = rings.filter((g) => !g.stay); if (go.length > 2) rings.splice(rings.indexOf(go[0]), 1); } rings.push({ age: 0, scale, a, ci, fast, at: J.C.slice(), sp: null }); }
function step(h) {
  const i = Math.min(EV.n - 1, Math.round(T * EV.F)); const pre = T; T += h;
  au.voice = EV.voice[i]; for (const k of ['tone', 'full', 'tail', 'vio']) au[k] = EV[k][i]; for (const k of ['vox', 'bass', 'hat']) au[k] = Math.pow(EV[k][i], 0.78); // the quiet end of everything counts for more
   { const e = cl(au.tail * 0.75 + au.full * 0.45 - 0.25) * (0.35 + 0.65 * Math.min(1, EV.loud[i] * 1.3)); au.echo += (e - au.echo) * (1 - Math.exp(-h / (e > au.echo ? 0.05 : 0.3))); } mlag += (EV.air[i] - mlag) * (1 - Math.exp(-h / 0.12)); au.melo = EV.wide[i]; au.air = mlag;
  hitP *= Math.exp(-h / 0.17); hitC *= Math.exp(-h / 0.17); { const k = 1 - Math.exp(-h / 0.028); au.punch += (hitP * 1.15 - au.punch) * k; au.clap += (hitC * 1.15 - au.clap) * k; } // a hit rises over a few frames, it never switches on
   au.tick *= Math.exp(-h / 0.06); flash *= Math.exp(-h / 0.24);
  D0 = dance(T); carry(T); echoK *= Math.exp(-h / 0.3); J = body(T, h, au, D0); ringGap -= h; spin += ((J.yaw - pyaw) / h - spin) * (1 - Math.exp(-h / 0.12)); pyaw = J.yaw; hairStep(h, J, D0);
  for (let k = pulses.length - 1; k >= 0; k--) { pulses[k].age += h; if (pulses[k].age > 2.2) pulses.splice(k, 1); }
  // the quiet hits at the back. each has its own height on her: low ones at her hips, the highest in her hair. in the release, its own depth
  while (evs < EV.soft.length && EV.soft[evs][0] <= T) { const [, a, b] = EV.soft[evs++], y0 = [-0.72, -0.2, 0.32, 0.72][b], ci = (b * 3 + evs) % 10; softB[b] = Math.max(softB[b], 0.35 + 0.65 * a); hoops.push({ age: 0, a: 0.4 + 0.6 * a, b, ci, ph: rnd() * 6.283 }); if (hoops.length > 9) hoops.shift();
    for (const q of sp) { if (!q.p) continue; if (q.fm > 0.5) { if (Math.abs(q.p[2] - [2, 0.6, -1, -2.8][b] - Math.sin(q.ph) * 0.5) < 0.34) { q.lit = Math.max(q.lit, 0.3 + 0.55 * a); q.lc = ci; } } else if (Math.abs(q.p[1] - J.C[1] - y0 + 0.06 * Math.sin(q.a)) < 0.1) { q.lit = Math.max(q.lit, 0.35 + 0.6 * a); q.lc = ci; } } }
  for (let k = hoops.length - 1; k >= 0; k--) { hoops[k].age += h; if (hoops[k].age > 0.75) hoops.splice(k, 1); }
  for (let b = 0; b < 4; b++) softB[b] *= Math.exp(-h / 0.14);
  // the held line. a new note plucks it, and the pluck runs out from her heart both ways
  while (evv < EV.vnote.length && EV.vnote[evv][0] <= T) { seam.n = EV.vnote[evv++][1]; seam.pluck.push(0); if (seam.pluck.length > 3) seam.pluck.shift(); } for (let k = 0; k < seam.pluck.length; k++) seam.pluck[k] += h; seam.a += (au.vio - seam.a) * (1 - Math.exp(-h / 0.06)); seam.len += ((au.vio > 0.02 ? 0.55 + 1.2 * au.vio + 2.4 * D0.free : 0.15) - seam.len) * (1 - Math.exp(-h / 0.35));
  while (evn < EV.notes.length && EV.notes[evn][0] <= T) { const [, a, n] = EV.notes[evn++]; pulses.push({ age: 0, a: 0.35 + 0.65 * a, sp: 2.3, push: 0.12, ci: n % 10, note: 1 }); if (a > 0.3 && T - lastKick > 1.6 && T - lastHue > 0.75) { lastHue = T; heart.ci = (heart.ci + 1 + (n % 3)) % 10; heart.hit = Math.max(heart.hit, 0.5); } noteHer(evn, a); }
  while (evk < EV.kicks.length && EV.kicks[evk][0] <= T) { evk++; lastKick = T; hitP = 1; kickHer(evk, 1.22); pulses.push({ age: 0, a: 1.3, sp: 3.1, push: 0.62, ci: -1 }); echoK = 1; heart.hit = 1; heart.ci = (heart.ci + 3) % 10; flash = Math.max(flash, 0.75);
    if (ringGap <= 0 && Math.abs(T - DROP) > 0.2) { ringAt(1, 0.95, heart.ci, 0); ringGap = 0.5; } lights[(evk * 5) % 9].hit = 1; }
  while (evc < EV.claps.length && EV.claps[evc] <= T) { evc++; hitC = 1; clapHer(evc, 1); echoK = Math.max(echoK, 0.6); pulses.push({ age: 0, a: 0.8, sp: 3.6, push: 0.1, ci: (evc * 3) % 10 }); lights[(evc * 7 + 2) % 9].hit = 1; lights[(evc * 7 + 5) % 9].hit = 0.7; }
  while (evt < EV.ticks.length && EV.ticks[evt][0] <= T) { const a = EV.ticks[evt][1]; evt++; au.tick = Math.max(au.tick, a); tickN++; const st = tickN % 8, up = -0.95 + (st / 7) * 1.5, an = (st / 8) * 6.283; // every tick has its own place: up her body, step by step; round the room, when she is the room
    for (const q of sp) { if (!q.p) continue; const x = q.p[0] - J.C[0], y = q.p[1] - J.C[1]; if (q.fm > 0.5) { let da = Math.abs(Math.atan2(y, x) - (an > Math.PI ? an - 6.283 : an)); if (da > Math.PI) da = 6.283 - da; if (da < 0.34) { q.lit = Math.max(q.lit, 0.5 + 0.6 * a); q.lc = (tickN * 3) % 10; } } else if (Math.abs(y - up) < 0.085) { q.lit = Math.max(q.lit, 0.55 + 0.6 * a); q.lc = (tickN * 3) % 10; } }
    if (D0.calm > 0.5 && a > 0.3 && ringGap <= 0) { ringAt(0.62, 0.5, heart.ci, 0); ringGap = 1.1; heart.hit = 0.6; heart.ci = (heart.ci + 1) % 10; } }
  heart.hit *= Math.exp(-h / 0.22);
  if (pre < DROP && T >= DROP) { slice = 1; roomOut = 1; for (let k = 0; k < 3; k++) rings.push({ age: 0, scale: 1, a: 1.2, ci: 6, stay: k + 1, at: J.C.slice() }); for (const q of sp) { if (q.k === 'X') { q.p = J.C.slice(); q.tl.length = 0; } q.boom = 0.35 + 0.5 * rnd(); q.off = 0; } }
  // the two blinds he sees with a light like that: white for a moment, then black, then the depth comes back, heart first
  blind = hump(T, DROP + 0.1, DROP + 0.27, DROP + 0.33, DROP + 0.6); dark = hump(T, DROP + 0.34, DROP + 0.6, DROP + 0.66, DROP + 1.75); slice = T > DROP ? Math.max(0, 1 - (T - DROP) / 0.36) : 0;
  const home_ = ramp(T, HOME, HOME + 2); roomOut = T > DROP ? ramp(T, DROP, DROP + 0.25) * (1 - 0.95 * home_) : 0;
  const tail = (T * HZ) % 2 < 1;
  for (const q of sp) {
    let to = null; const fm = sm(D0.free * 1.5 - Math.min(1, q.rr) * 0.5); q.fm = fm; q.born = Math.min(1, (q.born === undefined ? 1 : q.born) + h * 2.2);
    if (fm < 0.999) to = q.k === 'F' ? flow(q, J, h, au, D0) : home(q, J, h, au, D0);
    if (q.k === 'X' && fm <= 0.001) { q.p = null; q.tl.length = 0; continue; }
    if (!q.p) { q.p = to ? to.slice() : J.C.slice(); q.v = [0, 0, 0]; }
    if (q.boom > 0) { const d = [(rnd() * 2 - 1) * 1.6, (rnd() * 2 - 1) * 0.55, (rnd() * 2 - 1) * 1.25]; q.v = V.add(V.mul(q.v, 0.2), V.mul(V.norm(d), 3.5 + 5.5 * rnd())); q.v[0] *= 1.35; q.boom = 0; }
    else if (fm > 0.001) wander(q, h, au, fm * ramp(T, DROP + 0.1, DROP + 0.9) + 0.02);
    else if (!to) { const f = field(q.p[0], q.p[1], q.p[2], q, au), a = 1 - Math.exp(-h * 1.6); for (let k = 0; k < 3; k++) q.v[k] += (f[k] * 0.45 - q.v[k]) * a; }
    if (to && fm < 0.999) { const near = q.k === 'O' ? 9 + 8 * (1 - q.u) : q.k === 'F' || q.k === 'A' ? 24 : 22, w = T > HOME && T < HOME + 3.2 ? Math.min(near, 2.2 + 26 * ramp(T, HOME + 0.6, HOME + 2.6) ** 2) * (1 - fm) : near * (1 - fm), z = 0.85; const ff = q.to ? { T: 0.85, H: 0.9, G: 0.8, A: 0.7, F: 0.6 }[q.k] || 0.25 : 0, tv = q.to ? V.mul(V.sub(to, q.to), ff / h) : [0, 0, 0], tl = V.len(tv), tk = tl > 9 ? 9 / tl : 1; q.to = to; for (let k = 0; k < 3; k++) q.v[k] += (w * w * (to[k] - q.p[k]) - 2 * z * w * (q.v[k] - tv[k] * tk)) * h; } else q.to = null;
    for (let k = 0; k < 3; k++) q.p[k] += q.v[k] * h;
    q.lit *= Math.exp(-h / 0.13); if (seam.a > 0.05 && fmOf(q) > 0.5 && q.p) { const d = (q.p[0] - J.C[0]) ** 2 + (q.p[2] - J.C[2]) ** 2; if (d < 0.2) { const l = 0.75 * seam.a * Math.exp(-d * 16); if (l > q.lit) { q.lit = l; q.lc = -2; } } } if (q.p) { const dh = V.len(V.sub(q.p, J.C)); for (const u of pulses) { const g = (dh - u.age * u.sp) / (0.055 + 0.05 * fm); if (g > -2 && g < 2) { const l = 0.8 * u.a * Math.exp(-g * g) * Math.exp(-u.age * 0.9); if (l > q.lit) { q.lit = l; q.lc = u.ci; } } } }
    if (q.p && tail) { q.tl.push([q.p[0], q.p[1], q.p[2], T]); } const span = (q.k === 'F' ? 0.17 : 0.13) * (1 + 1.6 * fm); while (q.tl.length > 2 && T - q.tl[0][3] > span) q.tl.shift();
  }
  // the room: lines that leave the one point and keep going
  const want = 0.07 + 0.1 * au.voice * (1 - D0.calm) + 0.93 * roomOut;
  for (const q of room) {
    q.life += h; if (q.life > q.max || q.max === undefined) { if (q.rank < want && D0.gather < 0.2) { const a = (rnd() * 2 - 1) ** 3 * mix(1.3, 0.75, roomOut) + (rnd() - 0.5) * 0.25; { const az = rnd() * 6.283, ca = Math.cos(a); q.dir = [Math.cos(az) * ca, Math.sin(a), Math.sin(az) * ca]; } q.d = 0.25 + rnd() * 0.5 * (1 + roomOut); q.sp = 0.5 + rnd() * 0.9; q.life = 0; q.max = mix(1.1, 2.2, roomOut) * (0.7 + rnd() * 0.6); q.yo = (rnd() - 0.5) * 1.9 * roomOut; q.ci = (rnd() * 10) | 0; q.dp = 0.5 + rnd() * 0.6; } else q.life = q.max = 1e-3; }
    if (q.sp) q.d += h * q.sp * (0.5 + 0.55 * q.d) * (0.6 + 0.9 * au.punch + 0.5 * au.voice) * (0.7 + 0.8 * roomOut);
  }
  for (let k = rings.length - 1; k >= 0; k--) { const g = rings[k]; g.age += h; if (g.stay ? home_ > 0.97 : g.age > 2) rings.splice(k, 1); }
  for (const l of lights) { l.hit *= Math.exp(-h / 0.26); l.on = 0.34 + 0.22 * Math.sin(T * l.sp + l.ph) + 0.1 * Math.sin(T * l.sp * 3.7 + l.ph * 2); }
  const fz = T > END ? 0.04 : 1;
  for (const i of [0, 1]) { const t2 = lineTarget(J, i, D0); if (!lineHist[i].pts) { lineHist[i].pts = t2.map((p) => new Sp(p, 44, 0.9)); } lineHist[i].pts.forEach((q, k) => { q.step(t2[k], h * fz, 44, 0.9); }); if (tail) { lineHist[i].push(lineHist[i].pts.map((q) => q.v.slice())); if (lineHist[i].length > 26) lineHist[i].shift(); } }
}
