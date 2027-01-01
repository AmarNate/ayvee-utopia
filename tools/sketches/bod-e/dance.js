/* BOD-E · a sketch of how she moves (1 Jan 2027). Not the app.
   She hears the song (ev.json: kicks, claps, ticks, held voice), her body answers, her light follows her body, and what
   she feels leaves as a circle. Everything in seconds, stepped at 1/120. */
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647), (seed - 1) / 2147483646);
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, k) => a + (b - a) * k, sm = (v) => ((v = cl(v)), v * v * (3 - 2 * v));
const ramp = (t, a, b) => sm((t - a) / (b - a)), hump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], mix: (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], len: (a) => Math.hypot(a[0], a[1], a[2]), dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1e-6; return [a[0] / l, a[1] / l, a[2] / l]; } };
const COLS = ['#3cff6e', '#ff3b3b', '#ff8a1f', '#b45cff', '#ffd23f', '#19e6ff', '#ff2fd6', '#c6ff2e', '#ff5e8a', '#4d7bff'].map((h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)));
const BEAT = 60 / 77, BAR = BEAT * 4, T0 = 0.1, DROP = 34.37, END = 59.25;

// a spring: goes where it is asked, with weight. w how quick, z how much it settles (under 1 it swings mem and comes back)
class Sp { constructor(v, w, z) { this.v = v.slice(); this.d = v.map(() => 0); this.w = w; this.z = z; } step(to, h, w = this.w, z = this.z) { for (let i = 0; i < this.v.length; i++) { this.d[i] += (w * w * (to[i] - this.v[i]) - 2 * z * w * this.d[i]) * h; this.v[i] += this.d[i] * h; } return this.v; } hit(d) { for (let i = 0; i < d.length; i++) this.d[i] += d[i]; } }
// turning: a frame is three directions (her right, her up, her front)
const M = { id: () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]], mul: (A, B) => B.map((c) => V.add(V.add(V.mul(A[0], c[0]), V.mul(A[1], c[1])), V.mul(A[2], c[2]))), at: (A, p) => V.add(V.add(V.mul(A[0], p[0]), V.mul(A[1], p[1])), V.mul(A[2], p[2])),
  rot: (yaw, pitch, roll) => { const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), d = Math.sin(pitch), e = Math.cos(roll), f = Math.sin(roll); return [[a * e + b * d * f, c * f, -b * e + a * d * f], [-a * f + b * d * e, c * e, b * f + a * d * e], [b * c, -d, a * c]]; } };
const HOME = 54.6, TAU = Math.PI * 2;
/* THE DANCE, third round: what she means to do. only slow things live here (where the circles of her arms are, how she is turned,
   how closed she is). the song does the rest, through the rig. arms never have a place, only a path: they are always on it.
   arms: [out, up, front of the middle of the path, how wide, how high, how deep, how far apart the two are on it (0 together, .5 taking turns)] */
const ARM = {
  bump: [0.3, 0.12, 0.28, 0.1, 0.15, 0.12, 0.5], turns: [0.34, 0.36, 0.2, 0.3, 0.6, 0.18, 0.5], low: [0.42, -0.12, 0.14, 0.2, 0.26, 0.2, 0.5], roll: [0.1, 0.18, 0.34, 0.14, 0.18, 0.06, 0.5],
  hug: [0.02, 0.08, 0.28, 0.07, 0.09, 0.05, 0.3], above: [0.16, 0.74, 0.1, 0.2, 0.16, 0.12, 0.35], wings: [0.62, 0.34, 0.05, 0.26, 0.42, 0.22, 0.12], chest: [0.05, 0.04, 0.25, 0.01, 0.01, 0.01, 0.1],
};
// bar: what her arms do, how fast (turns a beat), where she faces, where she goes
const SCORE = [
  [-1, 'turns', 0.25, 0.5, 0.2, 0], [0.9, 'wings', 0.25, -0.6, -0.35, 0.35], [1.9, 'bump', 0.5, 0.4, 0.1, 0.55], [2.5, 'turns', 0.25, -0.3, 0.3, 0.1],
  [3, 'hug', 0.125, 0.3, 0, -0.1], [3.9, 'turns', 0.125, -0.7, -0.3, 0], [5.1, 'low', 0.125, 0.6, 0.15, 0.15], [5.9, 'bump', 0.5, 0.1, 0.3, 0.3], [6.5, 'turns', 0.25, -0.5, -0.1, 0.1], [7.3, 'above', 0.25, 0.2, -0.35, 0.25],
  [7.95, 'wings', 0.25, 0.7, 0, 0.45], [8.6, 'low', 0.25, -0.4, 0.35, 0.1], [9.1, 'turns', 0.5, 0.2, 0.1, 0.2], [9.9, 'above', 0.25, -0.1, 0, 0.3], [10.45, 'chest', 0.125, 0, 0, 0.1],
  [11.6, 'wings', 0.25, 0, 0, 0.1], [17.9, 'turns', 0.25, 0.5, -0.25, 0.2], [18.5, 'bump', 0.5, -0.3, 0.1, 0.5], [18.85, 'above', 0.25, 0.1, 0, 0.3],
];
const TURNS = [[1.45, 0.75, 1], [3.5, 2.3, -1], [6.45, 0.75, 1], [9.05, 0.85, -1], [17.9, 0.65, 1]];
function dance(t) {
  const b = (t - T0) / BEAT, bar = (t - T0) / BAR; let k = 0; while (k < SCORE.length - 1 && SCORE[k + 1][0] <= bar) k++; const s = SCORE[k];
  const o = { b, bar, arm: ARM[s[1]], name: s[1], rate: s[2], face: s[3], x: s[4], z: s[5], calm: hump(bar, 2.9, 3.3, 5.7, 6.1), gather: ramp(t, 32.7, 34.1) * (1 - ramp(t, 34.3, 34.37)), free: ramp(t, DROP, DROP + 0.14) * (1 - ramp(t, HOME, HOME + 2.1)), turn: 0 };
  for (const [c, l, d] of TURNS) o.turn += d * TAU * sm(cl((bar - c) / l)); o.groove = (0.56 - 0.2 * o.calm) * (1 - 0.85 * o.gather); return o;
}

/* THE RIG. anchors, each hanging off the one before it: hips, belly, chest, neck, head; chest, shoulder, elbow, hand.
   a sound lands in an anchor, and everything further out gets it later: what the hips do now, the hand does in a third of a second.
   that is one list of what she did in the last second, read at a different moment for every joint. */
const LATE = { pel: 0, waist: 0.045, chest: 0.09, neck: 0.14, head: 0.19, arm: 0.06, elbow: 0.1, hand: 0.17, knee: 0.03, foot: 0.13 };
const RIG = { arm: new Sp(ARM.turns, 4.2, 1), pos: new Sp([0, 0], 2.4, 1), face: new Sp([0], 3.2, 0.95), vox: new Sp([0], 9, 0.9), bass: new Sp([0], 14, 0.8), open: new Sp([0], 7, 0.85),
  // where the hits land. each has its own weight: the hips are heavy and quick to settle, the head and the arms swing on
  hPel: new Sp([0, 0, 0], 9.5, 0.62), hTurn: new Sp([0, 0, 0], 7.5, 0.62), hBend: new Sp([0, 0, 0], 7.6, 0.6), hHead: new Sp([0, 0, 0], 6.6, 0.58), hArm: [new Sp([0, 0, 0], 6, 0.6), new Sp([0, 0, 0], 6, 0.6)], hCh: new Sp([0], 9, 0.6) };
const mem = []; const MEMN = 90; let phase = 0, B = { pole: [null, null], arm: [null, null], leg: [null, null], tip: [new Sp([0, 0, 0], 9, 0.38), new Sp([0, 0, 0], 9, 0.38)], J: null };
function kickHer(n, a) { const s = n % 2 ? 1 : -1, v = n % 3; // the kick: her hips drop and go, and the rest is thrown after them
  RIG.hPel.hit([s * 1.7 * a, -3.1 * a, -1.5 * a]); RIG.hTurn.hit([s * 3.4 * a, 1.6 * a, s * 2.2 * a]); RIG.hBend.hit([-s * 3.2 * a, (v === 1 ? -4.2 : 5.2) * a, -s * 3.4 * a]); RIG.hHead.hit([s * 1.5 * a, (v === 1 ? -4.5 : 5.5) * a, s * 3 * a]); RIG.hCh.hit([2.6 * a]);
  RIG.hArm[0].hit([2.7 * a, (s > 0 ? 3.4 : 1.2) * a, 1.4 * a]); RIG.hArm[1].hit([2.7 * a, (s > 0 ? 1.2 : 3.4) * a, 1.4 * a]); }
function clapHer(n, a) { const s = n % 2 ? 1 : -1, i = n % 2; // the clap: a shoulder goes, and that arm cuts across and away
  RIG.hBend.hit([s * 4.6 * a, 1.2 * a, s * 1.5 * a]); RIG.hTurn.hit([s * 1.2 * a, 0, 0]); RIG.hHead.hit([s * 3.2 * a, 0, -s * 1.5 * a]); RIG.hArm[i].hit([5.2 * a, 0.6 * a, 2.2 * a]); RIG.hArm[1 - i].hit([-1.6 * a, -1 * a, 0.4 * a]); }
function noteHer(n, a) { const s = n % 2 ? 1 : -1; RIG.hBend.hit([s * 0.8 * a, -0.5 * a, s * 0.7 * a]); RIG.hCh.hit([0.6 * a]); RIG.hHead.hit([0, 0.6 * a, s * 0.7 * a]); } // a note: only the ribs and the head, lightly
function soft(store, i, joints, h, w0, w1) {
  let p = []; joints.forEach((a, k) => { if (k) for (let m = k > 1 ? 1 : 0; m <= 3; m++) p.push(V.mix(joints[k - 1], a, m / 3)); });
  for (let r = 0; r < 2; r++) p = p.map((q, k) => (k && k < p.length - 1 ? V.mix(q, V.mix(p[k - 1], p[k + 1], 0.5), 0.5) : q)); // the corner at the elbow and the knee becomes a curve
  if (!store[i]) store[i] = p.map((q, k) => new Sp(q, mix(w0, w1, k / (p.length - 1)), 0.78)); return store[i].map((s, k) => (k ? s.step(p[k], h).slice() : (s.v = p[0].slice(), p[0])));
}
function body(t, h, au, d) {
  const frz = ramp(t, END, END + 0.25), hh = h * (1 - 0.97 * frz), g = d.groove, b = d.b, P = Math.PI, sn = Math.sin, cs = Math.cos; phase += hh * (d.rate / BEAT) * (1 - d.gather * 0.9);
  const big = d.name === 'chest' ? 1 : 1 + 0.22 * RIG.vox.v[0]; RIG.arm.step(d.arm, hh, d.name === 'chest' ? 6.5 : 4.2); RIG.pos.step([d.x, d.z], hh); RIG.face.step([d.face], hh); RIG.vox.step([au.vox], hh); RIG.bass.step([au.bass], hh); RIG.open.step([d.free], hh, d.free > 0.5 ? 17 : 6);
  for (const k of ['hPel', 'hTurn', 'hBend', 'hHead']) RIG[k].step([0, 0, 0], hh); RIG.hCh.step([0], hh); for (const q of RIG.hArm) q.step([0, 0, 0], hh);
  const vx = RIG.vox.v[0], bs = RIG.bass.v[0], A = RIG.arm.v, pb = P * b, gw = (0.62 + 0.55 * bs + 0.35 * vx + 0.4 * (au.vio || 0)) * (1 - 0.25 * d.calm) * (1 - 0.8 * d.gather), sway = 0.8 + 0.5 * bs;
  const now = { // everything she is doing, this instant, as her hips know it
    pel: [RIG.pos.v[0] + 0.17 * g * sway * sn(pb) + RIG.hPel.v[0], 0.045 * g * cs(2 * pb) - 0.05 * g + 0.05 * vx - 0.14 * d.gather + RIG.hPel.v[1], RIG.pos.v[1] + 0.13 * g * cs(pb - 0.2) + RIG.hPel.v[2]],
    turn: [RIG.face.v[0] + d.turn + 0.42 * g * sn(pb - 0.5) + RIG.hTurn.v[0], 0.16 * g * cs(pb - 0.5) + 0.2 * d.gather + RIG.hTurn.v[1] * 0.6, 0.2 * g * sway * sn(pb + 0.25) + RIG.hTurn.v[2] * 0.6],
    bend: [-0.62 * g * sn(pb - 0.35) + RIG.hBend.v[0], 0.3 * g * cs(pb / 2 - 0.6) - 0.42 * vx + 0.2 * d.calm + 0.75 * d.gather + RIG.hBend.v[1], -0.3 * g * sway * sn(pb + 0.1) + RIG.hBend.v[2]],
    wave: [sn(pb / 2), cs(pb / 2), 0.1 * gw, 0.16 * gw], // the roll that runs up her spine: how far along it is, and how big, front to back and side to side
    head: [0.25 * g * sn(pb - 0.9) + RIG.hHead.v[0], 0.42 + 0.3 * d.calm + 0.3 * d.gather - 0.75 * vx + 0.24 * g * cs(pb / 2 - 1.4) + RIG.hHead.v[1], 0.3 * g * sn(pb / 2 - 1.2) + RIG.hHead.v[2]],
    arms: [0, 1].map((i) => { const q = TAU * (phase + (i ? A[6] : 0)), y = A[1] + 0.12 * vx + 0.16 * (au.vio || 0), wob = 0.05 * g * cs(2 * pb + (i ? P : 0)); return [[A[0] + A[3] * big * sn(q) + RIG.hArm[i].v[0], y - A[4] * big * cs(q) + wob + RIG.hArm[i].v[1], A[2] + A[5] * sn(q + 1.1) + RIG.hArm[i].v[2]], [1, -0.75 + 0.75 * cl(0.5 - 0.5 * cs(q)) * (A[1] + A[4] > 0.5 ? 1 : 0.3), -0.35 - 0.3 * sn(q)]]; }),
    lift: [0, 1].map((i) => Math.max(0, (i ? 1 : -1) * sn(pb)) * 0.14 * g), ch: RIG.hCh.v[0], vx, bs,
  };
  mem.push(now); if (mem.length > MEMN) mem.shift();
  const ago = (k, s, i) => { const x = cl(mem.length - 1 - s * 120, 0, mem.length - 1), a = x | 0, f = x - a, u = mem[a], w = mem[Math.min(mem.length - 1, a + 1)], r = (p, q) => (Array.isArray(p) ? p.map((e, j) => r(e, q[j])) : p + (q - p) * f); return i === undefined ? r(u[k], w[k]) : r(u[k][i], w[k][i]); };
  // up from the hips, one anchor at a time
  const spine = (late) => { // the whole of her at one moment in the mem: the arms hang off the chest she had, not the one she has
    // nine little bones from her hips to her neck. each one turns a bit on the one below it, and a bit later, so a move rolls up her
    // like a wave: when her hips are on their way left, her ribs are still on their way right
    const pel = V.add(ago('pel', late + LATE.pel), [0, -0.42, 0]), Rp = M.rot(...ago('turn', late + LATE.pel)), pts = [pel], fr = [Rp]; let R = Rp, p = pel;
    for (let n = 0; n < 9; n++) { const u = n / 8, lt = late + 0.03 + 0.034 * n, bd = ago('bend', lt), wv = ago('wave', lt), ph = 0.42 * n, c = Math.cos(ph), q = Math.sin(ph), k = (0.75 + 0.6 * u) / 9 * 1.12;
      R = M.mul(R, M.rot(bd[0] * k, bd[1] * k + wv[2] * (wv[1] * c + wv[0] * q), bd[2] * k + wv[3] * (wv[0] * c - wv[1] * q)));
      p = V.add(p, M.at(R, [0, n < 3 ? 0.09 : n < 6 ? 0.1133 : 0.0783, 0])); pts.push(p); fr.push(R); }
    const lx = (p[0] - pel[0]) * 0.38, lz = (p[2] - pel[2]) * 0.38; pts.forEach((q, n) => { pts[n] = [q[0] - lx * (n / 9), q[1] + Math.hypot(lx, lz) * 0.12 * (n / 9), q[2] - lz * (n / 9)]; }); // she keeps her balance: the curve stays, the falling over does not
    return { pel, Rp, pts: pts.reverse(), waist: pts[6], C: pts[3], Rc: fr[6], Rt: fr[9], neck: pts[0] };
  };
  const X = spine(0), hr = ago('head', LATE.neck), hr2 = ago('head', LATE.head), Rn = M.mul(X.Rt, M.rot(...V.mul(hr, 0.5))), headB = V.add(X.neck, M.at(Rn, [0, 0.12, 0.01])), Rh = M.mul(Rn, M.rot(...V.mul(hr2, 0.6))), head = V.add(headB, M.at(Rh, [0, 0.2, 0.02]));
  const J = { C: X.C, neck: X.neck, headB, head, pel: X.pel, waist: X.waist, sp: X.pts, sh: [], el: [], wr: [], tip: [], hp: [], kn: [], ft: [], Rp: X.Rp, Rc: X.Rc, Rh };
  const XE = spine(LATE.arm), XH = spine(LATE.hand * 0.75);
  for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, ah = ago('arms', LATE.hand, i), ae = ago('arms', LATE.elbow, i), up = cl(ah[0][1]);
    const sh = V.add(X.C, M.at(X.Rc, [s * (0.17 - 0.03 * d.gather), 0.165 + 0.06 * up, 0])), U2 = 0.43, F2 = 0.4, mx = (U2 + F2) * 0.985; let W = V.add(XH.C, M.at(XH.Rc, [s * ah[0][0], ah[0][1], ah[0][2]])), dv = V.sub(W, sh), L = V.len(dv);
    const Ls = L > mx * 0.8 ? mx * (0.8 + 0.2 * Math.tanh((L / mx - 0.8) / 0.2)) : Math.max(L, 0.16); dv = V.mul(dv, Ls / (L || 1e-5)); W = V.add(sh, dv); L = Ls; // the arm never snaps straight, it eases into its length
    const n = V.norm(dv), k = (U2 * U2 - F2 * F2 + L * L) / (2 * L), r = Math.sqrt(Math.max(0, U2 * U2 - k * k)); let hN = M.at(XE.Rc, [s * ae[1][0], ae[1][1], ae[1][2]]); if (B.pole[i]) hN = V.mix(B.pole[i], V.norm(hN), 1 - Math.exp(-hh / 0.07)); hN = V.norm(V.sub(hN, V.mul(n, V.dot(hN, n)))); B.pole[i] = hN;
    const E = V.add(V.add(sh, V.mul(n, k)), V.mul(hN, r)), fa = V.norm(V.sub(W, E)), rest = V.add(W, V.mul(V.norm(V.add(V.mul(fa, 0.9), [0, -0.5, 0])), 0.17)), tp = B.tip[i]; if (!B.J) tp.v = rest.slice(); tp.step(rest, hh); const td = V.mul(V.norm(V.sub(tp.v, W)), 0.17);
    J.sh[i] = sh; J.el[i] = E; J.wr[i] = W; J.tip[i] = V.add(W, td);
    // legs: they hang off her hips too. the feet come along late and hardly touch anything
    const hpj = V.add(X.pel, M.at(X.Rp, [s * 0.15, -0.03, 0])), pf = ago('pel', LATE.foot), Rf = M.rot(ago('turn', LATE.foot)[0], 0, 0), lf = ago('lift', LATE.knee, i), fx = V.add([mix(RIG.pos.v[0], pf[0], 0.45), -1.42 + lf + 0.4 * d.gather, mix(RIG.pos.v[1], pf[2], 0.45)], M.at(Rf, [s * (0.1 - lf * 0.35), 0, lf * 0.7 - 0.02 - 0.2 * d.gather]));
    let lv = V.sub(fx, hpj), LL = V.len(lv); const ml = 1.05, l2 = LL > ml * 0.85 ? ml * (0.85 + 0.15 * Math.tanh((LL / ml - 0.85) / 0.15)) : LL; lv = V.mul(lv, l2 / LL); LL = l2; const ln = V.norm(lv), lk = LL / 2, lr = Math.sqrt(Math.max(0, 0.53 * 0.53 - lk * lk)); let kn = M.at(X.Rp, [s * 0.1 - s * lf * 2.5, 0, 1]); kn = V.norm(V.sub(kn, V.mul(ln, V.dot(kn, ln))));
    J.hp[i] = hpj; J.kn[i] = V.add(V.add(hpj, V.mul(ln, lk)), V.mul(kn, lr)); J.ft[i] = V.add(hpj, lv); }
  // her arms and legs are soft: each bit follows the bit before it, a little later the further out it is. no hinges to see
  J.arm = [0, 1].map((i) => soft(B.arm, i, [J.sh[i], J.el[i], J.wr[i], J.tip[i]], hh, 34, 13)); J.leg = [0, 1].map((i) => soft(B.leg, i, [J.hp[i], J.kn[i], J.ft[i]], hh, 34, 19));
  J.right = X.Rc[0]; J.back = V.mul(Rh[2], -1); J.yaw = ago('turn', 0)[0]; J.open = RIG.open.v[0]; J.vx = vx; J.bs = bs; J.ch = now.ch; B.J = J; return J;
}
const quick = (t) => t > DROP - 0.03 && t < DROP + 0.6;
